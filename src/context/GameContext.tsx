import { createContext, useContext, useReducer, useEffect, type ReactNode } from 'react';
import type { GameState, Tile, Drone, Resources, CropType } from '../types/game';
import { INITIAL_UNLOCKS, INITIAL_LESSONS, FARM_WIDTH, FARM_HEIGHT, CROP_DATA } from '../types/game';
import { parseCode, runProgram, simulateGrowth, spawnWeedsAndRocks } from '../utils/interpreter';
import { soundManager } from '../utils/sound';

type Action =
  | { type: 'INIT' }
  | { type: 'EXECUTE_CODE'; code: string }
  | { type: 'SET_CODE'; code: string }
  | { type: 'NEXT_DAY' }
  | { type: 'SELL_CROPS' }
  | { type: 'BUY_SEEDS'; crop: CropType; count: number }
  | { type: 'UNLOCK'; unlockId: string }
  | { type: 'COMPLETE_LESSON'; lessonId: string }
  | { type: 'NEXT_LESSON' }
  | { type: 'PREV_LESSON' }
  | { type: 'SET_GAME_SPEED'; speed: number }
  | { type: 'TOGGLE_RUNNING' }
  | { type: 'RESET_GAME' }
  | { type: 'ADD_LOG'; message: string }
  | { type: 'SET_ERROR'; error: string | null }
  | { type: 'LOAD_SAVE'; save: GameState };

function createInitialFarm(): Tile[][] {
  const farm: Tile[][] = [];
  for (let y = 0; y < FARM_HEIGHT; y++) {
    const row: Tile[] = [];
    for (let x = 0; x < FARM_WIDTH; x++) {
      row.push({
        type: 'empty',
        growth: 0,
        watered: false,
        x,
        y,
      });
    }
    farm.push(row);
  }
  // Add some initial rocks
  farm[2][3] = { ...farm[2][3], type: 'rock' };
  farm[5][6] = { ...farm[5][6], type: 'rock' };
  farm[7][10] = { ...farm[7][10], type: 'rock' };
  return farm;
}

function createInitialDrone(): Drone {
  return {
    x: 0,
    y: 0,
    direction: 'right',
    carrying: null,
    inventory: {
      wheat: 0,
      carrot: 0,
      pumpkin: 0,
      sunflower: 0,
      cactus: 0,
      rice: 0,
    },
    energy: 100,
    maxEnergy: 100,
    executing: false,
    programCounter: 0,
  };
}

function createInitialResources(): Resources {
  return {
    coins: 100,
    seeds: {
      wheat: 10,
      carrot: 0,
      pumpkin: 0,
      sunflower: 0,
      cactus: 0,
      rice: 0,
    },
    water: 50,
    fertilizer: 0,
  };
}

const initialState: GameState = {
  farm: createInitialFarm(),
  drone: createInitialDrone(),
  resources: createInitialResources(),
  unlocks: INITIAL_UNLOCKS,
  lessons: INITIAL_LESSONS,
  currentLesson: 0,
  day: 1,
  season: 'spring',
  gameSpeed: 1,
  running: false,
  logs: ['Welcome to The Farmer Was Replaced!', 'Complete lessons to learn programming.'],
};

function gameReducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'INIT': {
      soundManager.init();
      return state;
    }
    
    case 'SET_CODE': {
      return state;
    }
    
    case 'EXECUTE_CODE': {
      const commands = parseCode(action.code);
      const { drone, farm, output, error } = runProgram(commands, state.drone, state.farm);
      
      const newLogs = [...state.logs, ...output];
      if (error) {
        newLogs.push(`Error: ${error}`);
        soundManager.play('error');
      } else {
        soundManager.play('complete', 0.3);
      }
      
      // Check lesson completion
      const lesson = state.lessons[state.currentLesson];
      let newLessons = state.lessons;
      
      if (lesson && !lesson.completed) {
        // Simple check - if output contains expected actions
        const hasOutput = output.length > 0;
        if (hasOutput) {
          newLessons = state.lessons.map((l, i) => 
            i === state.currentLesson ? { ...l, completed: true } : l
          );
        }
      }
      
      return {
        ...state,
        drone,
        farm,
        logs: newLogs.slice(-50),
        lessons: newLessons,
      };
    }
    
    case 'NEXT_DAY': {
      const hasFertilizer = state.unlocks.find(u => u.id === 'fertilizer')?.unlocked || false;
      let newFarm = simulateGrowth(state.farm, hasFertilizer);
      newFarm = spawnWeedsAndRocks(newFarm, state.day);
      
      // Refill drone energy
      const newDrone = { ...state.drone, energy: state.drone.maxEnergy };
      
      // Season change
      const seasons: GameState['season'][] = ['spring', 'summer', 'autumn', 'winter'];
      const seasonIdx = seasons.indexOf(state.season);
      const newSeason = seasons[(seasonIdx + 1) % 4];
      
      return {
        ...state,
        farm: newFarm,
        drone: newDrone,
        day: state.day + 1,
        season: newSeason,
        logs: [...state.logs, `Day ${state.day + 1} - ${newSeason}`].slice(-50),
      };
    }
    
    case 'SELL_CROPS': {
      let coins = state.resources.coins;
      const newInventory = { ...state.drone.inventory };
      
      (Object.keys(newInventory) as CropType[]).forEach(crop => {
        const count = newInventory[crop];
        if (count > 0) {
          coins += count * CROP_DATA[crop].sellPrice;
          newInventory[crop] = 0;
        }
      });
      
      if (coins > state.resources.coins) {
        soundManager.play('coin');
      }
      
      return {
        ...state,
        resources: { ...state.resources, coins },
        drone: { ...state.drone, inventory: newInventory },
      };
    }
    
    case 'BUY_SEEDS': {
      const cropData = CROP_DATA[action.crop];
      const cost = cropData.seedCost * action.count;
      
      if (state.resources.coins >= cost) {
        soundManager.play('coin');
        return {
          ...state,
          resources: {
            ...state.resources,
            coins: state.resources.coins - cost,
            seeds: { ...state.resources.seeds, [action.crop]: state.resources.seeds[action.crop] + action.count },
          },
          drone: {
            ...state.drone,
            inventory: { ...state.drone.inventory, [action.crop]: state.drone.inventory[action.crop] + action.count },
          },
        };
      }
      soundManager.play('error');
      return { ...state, logs: [...state.logs, 'Not enough coins!'].slice(-50) };
    }
    
    case 'UNLOCK': {
      const unlock = state.unlocks.find(u => u.id === action.unlockId);
      if (!unlock || unlock.unlocked) return state;
      if (state.resources.coins < unlock.cost) {
        soundManager.play('error');
        return { ...state, logs: [...state.logs, 'Not enough coins!'].slice(-50) };
      }
      
      soundManager.play('unlock');
      return {
        ...state,
        resources: { ...state.resources, coins: state.resources.coins - unlock.cost },
        unlocks: state.unlocks.map(u => u.id === action.unlockId ? { ...u, unlocked: true } : u),
        logs: [...state.logs, `Unlocked: ${unlock.name}!`].slice(-50),
      };
    }
    
    case 'COMPLETE_LESSON': {
      const lesson = state.lessons.find(l => l.id === action.lessonId);
      if (!lesson || lesson.completed) return state;
      
      soundManager.play('complete');
      const newLessons = state.lessons.map(l => l.id === action.lessonId ? { ...l, completed: true } : l);
      let newCoins = state.resources.coins + lesson.reward.coins;
      let newUnlocks = state.unlocks;
      
      if (lesson.reward.unlocks) {
        newUnlocks = state.unlocks.map(u => 
          lesson.reward.unlocks?.includes(u.id) ? { ...u, unlocked: true } : u
        );
      }
      
      return {
        ...state,
        lessons: newLessons,
        resources: { ...state.resources, coins: newCoins },
        unlocks: newUnlocks,
        logs: [...state.logs, `Lesson complete! +${lesson.reward.coins} coins`].slice(-50),
      };
    }
    
    case 'NEXT_LESSON': {
      if (state.currentLesson < state.lessons.length - 1) {
        return { ...state, currentLesson: state.currentLesson + 1 };
      }
      return state;
    }
    
    case 'PREV_LESSON': {
      if (state.currentLesson > 0) {
        return { ...state, currentLesson: state.currentLesson - 1 };
      }
      return state;
    }
    
    case 'SET_GAME_SPEED': {
      return { ...state, gameSpeed: action.speed };
    }
    
    case 'TOGGLE_RUNNING': {
      return { ...state, running: !state.running };
    }
    
    case 'RESET_GAME': {
      soundManager.play('complete');
      return initialState;
    }
    
    case 'ADD_LOG': {
      return { ...state, logs: [...state.logs, action.message].slice(-50) };
    }
    
    case 'SET_ERROR': {
      return state;
    }
    
    case 'LOAD_SAVE': {
      return action.save;
    }
    
    default:
      return state;
  }
}

interface GameContextType {
  state: GameState;
  dispatch: React.Dispatch<Action>;
  executeCode: (code: string) => void;
  nextDay: () => void;
  sellCrops: () => void;
  buySeeds: (crop: CropType, count: number) => void;
  unlock: (unlockId: string) => void;
  completeLesson: (lessonId: string) => void;
  nextLesson: () => void;
  prevLesson: () => void;
  setGameSpeed: (speed: number) => void;
  toggleRunning: () => void;
  resetGame: () => void;
  saveGame: () => string;
  loadGame: (saveString: string) => void;
}

const GameContext = createContext<GameContextType | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  
  useEffect(() => {
    dispatch({ type: 'INIT' });
    // Load save from localStorage
    const saved = localStorage.getItem('farmer-was-replaced-save');
    if (saved) {
      try {
        dispatch({ type: 'LOAD_SAVE', save: JSON.parse(saved) });
      } catch (e) {
        console.error('Failed to load save:', e);
      }
    }
  }, []);
  
  // Auto-save
  useEffect(() => {
    localStorage.setItem('farmer-was-replaced-save', JSON.stringify(state));
  }, [state]);
  
  const executeCode = (code: string) => dispatch({ type: 'EXECUTE_CODE', code });
  const nextDay = () => dispatch({ type: 'NEXT_DAY' });
  const sellCrops = () => dispatch({ type: 'SELL_CROPS' });
  const buySeeds = (crop: CropType, count: number) => dispatch({ type: 'BUY_SEEDS', crop, count });
  const unlock = (unlockId: string) => dispatch({ type: 'UNLOCK', unlockId });
  const completeLesson = (lessonId: string) => dispatch({ type: 'COMPLETE_LESSON', lessonId });
  const nextLesson = () => dispatch({ type: 'NEXT_LESSON' });
  const prevLesson = () => dispatch({ type: 'PREV_LESSON' });
  const setGameSpeed = (speed: number) => dispatch({ type: 'SET_GAME_SPEED', speed });
  const toggleRunning = () => dispatch({ type: 'TOGGLE_RUNNING' });
  const resetGame = () => dispatch({ type: 'RESET_GAME' });
  
  const saveGame = () => JSON.stringify(state);
  const loadGame = (saveString: string) => {
    try {
      dispatch({ type: 'LOAD_SAVE', save: JSON.parse(saveString) });
    } catch (e) {
      console.error('Failed to load save:', e);
    }
  };
  
  return (
    <GameContext.Provider value={{
      state,
      dispatch,
      executeCode,
      nextDay,
      sellCrops,
      buySeeds,
      unlock,
      completeLesson,
      nextLesson,
      prevLesson,
      setGameSpeed,
      toggleRunning,
      resetGame,
      saveGame,
      loadGame,
    }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) throw new Error('useGame must be used within GameProvider');
  return context;
}