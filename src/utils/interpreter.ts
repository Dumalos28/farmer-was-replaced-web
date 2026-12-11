import type { Drone, Tile, CropType } from '../types/game';
import { CROP_DATA } from '../types/game';

export type Command = 
  | { type: 'move_forward' }
  | { type: 'turn_left' }
  | { type: 'turn_right' }
  | { type: 'turn_around' }
  | { type: 'till' }
  | { type: 'plant'; crop: CropType }
  | { type: 'water' }
  | { type: 'harvest' }
  | { type: 'wait'; ticks: number }
  | { type: 'repeat'; count: number; body: Command[] }
  | { type: 'if'; condition: string; thenBody: Command[]; elseBody?: Command[] }
  | { type: 'function_def'; name: string; params: string[]; body: Command[] }
  | { type: 'function_call'; name: string; args: any[] }
  | { type: 'assign'; variable: string; value: any }
  | { type: 'do_a_flip' };

export interface InterpreterState {
  drone: Drone;
  farm: Tile[][];
  variables: Record<string, any>;
  functions: Record<string, { params: string[]; body: Command[] }>;
  callStack: { functionName: string; returnPC: number; localVars: Record<string, any> }[];
  pc: number;
  commands: Command[];
  waiting: number;
  output: string[];
  error: string | null;
  stepCount: number;
  maxSteps: number;
}

export function parseCode(code: string): Command[] {
  const lines = code.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'));
  return parseCommands(lines, 0).commands;
}

function parseCommands(lines: string[], start: number): { commands: Command[]; nextIndex: number } {
  const commands: Command[] = [];
  let i = start;
  
  while (i < lines.length) {
    const line = lines[i];
    // const indent = line.match(/^(\s*)/)?.[1].length || 0;
    
    if (line.startsWith('repeat(')) {
      const match = line.match(/repeat\((\d+)\)\s*\{?/);
      if (match) {
        const count = parseInt(match[1]);
        let bodyLines: string[] = [];
        let braceCount = line.includes('{') ? 1 : 0;
        i++;
        
        if (braceCount === 0) {
          // Single line repeat
          bodyLines = [lines[i]];
          i++;
        } else {
          while (i < lines.length && braceCount > 0) {
            const l = lines[i];
            if (l.includes('{')) braceCount++;
            if (l.includes('}')) braceCount--;
            if (braceCount > 0) bodyLines.push(l);
            i++;
          }
        }
        const { commands: body } = parseCommands(bodyLines, 0);
        commands.push({ type: 'repeat', count, body });
        continue;
      }
    }
    
    if (line.startsWith('if(') || line.startsWith('if (')) {
      const match = line.match(/if\s*\((.+)\)\s*\{?/);
      if (match) {
        const condition = match[1].trim();
        let thenLines: string[] = [];
        let elseLines: string[] = [];
        let braceCount = line.includes('{') ? 1 : 0;
        let inElse = false;
        i++;
        
        if (braceCount === 0) {
          thenLines = [lines[i]];
          i++;
        } else {
          while (i < lines.length && braceCount > 0) {
            const l = lines[i];
            if (l.includes('else')) {
              inElse = true;
              i++;
              continue;
            }
            if (l.includes('{')) braceCount++;
            if (l.includes('}')) braceCount--;
            if (braceCount > 0) {
              if (inElse) elseLines.push(l);
              else thenLines.push(l);
            }
            i++;
          }
        }
        const { commands: thenBody } = parseCommands(thenLines, 0);
        const { commands: elseBody } = parseCommands(elseLines, 0);
        commands.push({ type: 'if', condition, thenBody, elseBody: elseBody.length > 0 ? elseBody : undefined });
        continue;
      }
    }
    
    if (line.startsWith('function ') || line.startsWith('def ')) {
      const match = line.match(/(?:function|def)\s+(\w+)\s*\(([^)]*)\)\s*\{?/);
      if (match) {
        const name = match[1];
        const params = match[2].split(',').map(p => p.trim()).filter(p => p);
        let bodyLines: string[] = [];
        let braceCount = line.includes('{') ? 1 : 0;
        i++;
        
        if (braceCount === 0) {
          bodyLines = [lines[i]];
          i++;
        } else {
          while (i < lines.length && braceCount > 0) {
            const l = lines[i];
            if (l.includes('{')) braceCount++;
            if (l.includes('}')) braceCount--;
            if (braceCount > 0) bodyLines.push(l);
            i++;
          }
        }
        const { commands: body } = parseCommands(bodyLines, 0);
        commands.push({ type: 'function_def', name, params, body });
        continue;
      }
    }
    
    // Simple commands
    const cmd = parseSimpleCommand(line);
    if (cmd) {
      commands.push(cmd);
    }
    
    i++;
  }
  
  return { commands, nextIndex: i };
}

function parseSimpleCommand(line: string): Command | null {
  const lower = line.toLowerCase();
  
  if (lower === 'move_forward()' || lower === 'move()') return { type: 'move_forward' };
  if (lower === 'turn_left()' || lower === 'left()') return { type: 'turn_left' };
  if (lower === 'turn_right()' || lower === 'right()') return { type: 'turn_right' };
  if (lower === 'turn_around()' || lower === 'turnaround()') return { type: 'turn_around' };
  if (lower === 'till()') return { type: 'till' };
  if (lower === 'water()') return { type: 'water' };
  if (lower === 'harvest()') return { type: 'harvest' };
  if (lower === 'do_a_flip()' || lower === 'flip()') return { type: 'do_a_flip' };
  
  const plantMatch = line.match(/plant\s*\(\s*["'](\w+)["']\s*\)/i);
  if (plantMatch) return { type: 'plant', crop: plantMatch[1] as CropType };
  
  const waitMatch = line.match(/wait\s*\(\s*(\d+)\s*\)/i);
  if (waitMatch) return { type: 'wait', ticks: parseInt(waitMatch[1]) };
  
  const funcCallMatch = line.match(/(\w+)\s*\(([^)]*)\)/);
  if (funcCallMatch && !['plant', 'wait', 'repeat', 'if', 'function', 'def'].includes(funcCallMatch[1].toLowerCase())) {
    const name = funcCallMatch[1];
    const argsStr = funcCallMatch[2].trim();
    const args = argsStr ? argsStr.split(',').map(a => a.trim().replace(/^["']|["']$/g, '')) : [];
    return { type: 'function_call', name, args };
  }
  
  const assignMatch = line.match(/(\w+)\s*=\s*(.+)/);
  if (assignMatch) {
    const variable = assignMatch[1];
    let value: any = assignMatch[2].trim();
    if (value.match(/^["'].*["']$/)) value = value.slice(1, -1);
    else if (value.match(/^\d+$/)) value = parseInt(value);
    else if (value.match(/^\[\s*.*\s*\]$/)) {
      try { value = JSON.parse(value); } catch { value = value; }
    }
    return { type: 'assign', variable, value };
  }
  
  return null;
}

export function createInterpreterState(drone: Drone, farm: Tile[][]): InterpreterState {
  return {
    drone: { ...drone },
    farm: farm.map(row => row.map(t => ({ ...t }))),
    variables: {},
    functions: {},
    callStack: [],
    pc: 0,
    commands: [],
    waiting: 0,
    output: [],
    error: null,
    stepCount: 0,
    maxSteps: 10000,
  };
}

export function executeStep(state: InterpreterState): { done: boolean; state: InterpreterState } {
  if (state.error) return { done: true, state };
  if (state.stepCount >= state.maxSteps) {
    state.error = 'Max execution steps exceeded (infinite loop?)';
    return { done: true, state };
  }
  
  if (state.waiting > 0) {
    state.waiting--;
    state.stepCount++;
    return { done: false, state };
  }
  
  if (state.pc >= state.commands.length) {
    if (state.callStack.length > 0) {
      const frame = state.callStack.pop()!;
      state.pc = frame.returnPC;
      state.variables = { ...state.variables, ...frame.localVars };
      state.stepCount++;
      return { done: false, state };
    }
    return { done: true, state };
  }
  
  const cmd = state.commands[state.pc];
  state.pc++;
  state.stepCount++;
  
  try {
    executeCommand(cmd, state);
  } catch (e) {
    state.error = e instanceof Error ? e.message : 'Unknown error';
    return { done: true, state };
  }
  
  return { done: false, state };
}

function executeCommand(cmd: Command, state: InterpreterState) {
  const { drone, farm, variables, functions, output } = state;
  const { x, y } = drone;
  const tile = farm[y]?.[x];
  
  const getTileAhead = () => {
    let nx = x, ny = y;
    switch (drone.direction) {
      case 'up': ny--; break;
      case 'down': ny++; break;
      case 'left': nx--; break;
      case 'right': nx++; break;
    }
    return farm[ny]?.[nx];
  };
  
  const evalCondition = (cond: string): boolean => {
    const vars = { ...variables };
    const tileAhead = getTileAhead();
    vars.tile_ahead = tileAhead ? tileAhead.type : 'wall';
    vars.tile_here = tile?.type || 'wall';
    vars.carrying = drone.carrying;
    vars.energy = drone.energy;
    
    try {
      // Simple condition evaluation
      const expr = cond
        .replace(/==/g, '===')
        .replace(/!=/g, '!==')
        .replace(/(\w+)/g, (m) => vars.hasOwnProperty(m) ? `vars.${m}` : m);
      return eval(`(function(vars){ return ${expr} })(vars)`);
    } catch {
      return false;
    }
  };
  
  switch (cmd.type) {
    case 'move_forward': {
      let nx = x, ny = y;
      switch (drone.direction) {
        case 'up': ny--; break;
        case 'down': ny++; break;
        case 'left': nx--; break;
        case 'right': nx++; break;
      }
      if (nx >= 0 && nx < farm[0].length && ny >= 0 && ny < farm.length) {
        const targetTile = farm[ny][nx];
        if (targetTile.type !== 'rock') {
          drone.x = nx;
          drone.y = ny;
          drone.energy = Math.max(0, drone.energy - 1);
        } else {
          output.push('Blocked by rock!');
        }
      } else {
        output.push('Edge of farm!');
      }
      break;
    }
    case 'turn_left': {
      const dirs: Drone['direction'][] = ['up', 'left', 'down', 'right'];
      const idx = dirs.indexOf(drone.direction);
      drone.direction = dirs[(idx + 1) % 4];
      break;
    }
    case 'turn_right': {
      const dirs: Drone['direction'][] = ['up', 'right', 'down', 'left'];
      const idx = dirs.indexOf(drone.direction);
      drone.direction = dirs[(idx + 1) % 4];
      break;
    }
    case 'turn_around': {
      const dirs: Drone['direction'][] = ['up', 'right', 'down', 'left'];
      const idx = dirs.indexOf(drone.direction);
      drone.direction = dirs[(idx + 2) % 4];
      break;
    }
    case 'till': {
      if (tile && tile.type === 'empty') {
        tile.type = 'tilled';
        output.push('Soil tilled');
      } else if (tile && tile.type === 'weed') {
        tile.type = 'tilled';
        output.push('Weed removed, soil tilled');
      } else {
        output.push('Cannot till here');
      }
      drone.energy = Math.max(0, drone.energy - 1);
      break;
    }
    case 'plant': {
      if (tile && (tile.type === 'tilled' || tile.type === 'empty')) {
        const cropData = CROP_DATA[cmd.crop];
        if (cropData && drone.inventory[cmd.crop] > 0) {
          tile.type = 'planted';
          tile.crop = cmd.crop;
          tile.growth = 0;
          tile.watered = false;
          drone.inventory[cmd.crop]--;
          output.push(`Planted ${cropData.name}`);
        } else {
          output.push(`No ${cmd.crop} seeds!`);
        }
      } else {
        output.push('Cannot plant here');
      }
      drone.energy = Math.max(0, drone.energy - 1);
      break;
    }
    case 'water': {
      if (tile && (tile.type === 'planted' || tile.type === 'growing')) {
        tile.watered = true;
        tile.type = 'watered';
        output.push('Watered crop');
      } else {
        output.push('Nothing to water here');
      }
      drone.energy = Math.max(0, drone.energy - 1);
      break;
    }
    case 'harvest': {
      if (tile && tile.type === 'ready' && tile.crop) {
        const cropData = CROP_DATA[tile.crop];
        drone.inventory[tile.crop]++;
        tile.type = 'empty';
        tile.crop = undefined;
        tile.growth = 0;
        tile.watered = false;
        output.push(`Harvested ${cropData.name}!`);
      } else {
        output.push('Nothing ready to harvest');
      }
      drone.energy = Math.max(0, drone.energy - 1);
      break;
    }
    case 'wait': {
      state.waiting = cmd.ticks;
      break;
    }
    case 'repeat': {
      // Push current state to repeat
      for (let i = cmd.count - 1; i >= 0; i--) {
        state.commands.splice(state.pc, 0, ...cmd.body.map((c, idx) => 
          idx === cmd.body.length - 1 && i > 0 ? { ...c, _repeatIndex: i } : c
        ));
      }
      break;
    }
    case 'if': {
      if (evalCondition(cmd.condition)) {
        state.commands.splice(state.pc, 0, ...cmd.thenBody);
      } else if (cmd.elseBody) {
        state.commands.splice(state.pc, 0, ...cmd.elseBody);
      }
      break;
    }
    case 'function_def': {
      functions[cmd.name] = { params: cmd.params, body: cmd.body };
      break;
    }
    case 'function_call': {
      const func = functions[cmd.name];
      if (func) {
        const localVars: Record<string, any> = {};
        func.params.forEach((param, idx) => {
          localVars[param] = cmd.args[idx];
        });
        state.callStack.push({
          functionName: cmd.name,
          returnPC: state.pc,
          localVars: { ...variables }
        });
        state.variables = { ...variables, ...localVars };
        state.commands.splice(state.pc, 0, ...func.body);
      } else {
        output.push(`Unknown function: ${cmd.name}`);
      }
      break;
    }
    case 'assign': {
      variables[cmd.variable] = cmd.value;
      break;
    }
    case 'do_a_flip': {
      output.push('🎉 *does a flip* 🎉');
      break;
    }
  }
}

export function runProgram(commands: Command[], drone: Drone, farm: Tile[][]): { drone: Drone; farm: Tile[][]; output: string[]; error: string | null } {
  const state = createInterpreterState(drone, farm);
  state.commands = commands;
  
  while (true) {
    const result = executeStep(state);
    if (result.done) break;
    state.pc = result.state.pc;
    state.waiting = result.state.waiting;
  }
  
  return {
    drone: state.drone,
    farm: state.farm,
    output: state.output,
    error: state.error,
  };
}

export function simulateGrowth(farm: Tile[][], hasFertilizer: boolean = false): Tile[][] {
  return farm.map(row => row.map(tile => {
    if (tile.type === 'watered' && tile.crop) {
      const cropData = CROP_DATA[tile.crop];
      const growthRate = hasFertilizer ? 2 : 1;
      tile.growth += growthRate;
      tile.watered = false;
      
      if (tile.growth >= cropData.growTime) {
        tile.type = 'ready';
      } else {
        tile.type = 'growing';
      }
    } else if (tile.type === 'growing' && tile.crop) {
      // Crops dry out without water
      if (Math.random() < 0.1) {
        tile.type = 'planted';
      }
    }
    return tile;
  }));
}

export function spawnWeedsAndRocks(farm: Tile[][], day: number): Tile[][] {
  return farm.map(row => row.map(tile => {
    if (tile.type === 'empty' && Math.random() < 0.02 * day) {
      return { ...tile, type: Math.random() < 0.7 ? 'weed' : 'rock' };
    }
    return tile;
  }));
}