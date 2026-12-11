import { useEffect, useRef, useState } from 'react';
import { useGame } from '../context/GameContext';
import type { TileType, CropType } from '../types/game';
import { CROP_DATA, FARM_WIDTH, FARM_HEIGHT } from '../types/game';

const TILE_SIZE = 48;

const TILE_COLORS: Record<TileType, string> = {
  empty: '#2d3a2d',
  tilled: '#4a3728',
  planted: '#3d4a2d',
  watered: '#2d4a4a',
  growing: '#3d5a2d',
  ready: '#5a6a2d',
  rock: '#4a4a4a',
  weed: '#2d4a1a',
};

const CROP_EMOJIS: Record<CropType, string> = {
  wheat: '🌾', carrot: '🥕', pumpkin: '🎃', 
  sunflower: '🌻', cactus: '🌵', rice: '🌾'
};

export function FarmGrid() {
  const { state } = useGame();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const [propellerAngle, setPropellerAngle] = useState(0);
  const [droneOffset, setDroneOffset] = useState({ x: 0, y: 0 });
  const [lastDronePos, setLastDronePos] = useState({ x: state.drone.x, y: state.drone.y });

  // Animate propellers
  useEffect(() => {
    const animate = () => {
      setPropellerAngle(a => (a + 15) % 360);
      animationRef.current = requestAnimationFrame(animate);
    };
    animate();
    return () => cancelAnimationFrame(animationRef.current);
  }, []);

  // Animate drone movement
  useEffect(() => {
    if (state.drone.x !== lastDronePos.x || state.drone.y !== lastDronePos.y) {
      setDroneOffset({ x: 0, y: 0 });
      const startX = (lastDronePos.x - state.drone.x) * TILE_SIZE;
      const startY = (lastDronePos.y - state.drone.y) * TILE_SIZE;
      setDroneOffset({ x: startX, y: startY });
      
      const start = performance.now();
      const duration = 300;
      
      const animateMove = (now: number) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setDroneOffset({ 
          x: startX * (1 - eased), 
          y: startY * (1 - eased) 
        });
        if (progress < 1) {
          requestAnimationFrame(animateMove);
        } else {
          setLastDronePos({ x: state.drone.x, y: state.drone.y });
          setDroneOffset({ x: 0, y: 0 });
        }
      };
      requestAnimationFrame(animateMove);
    }
  }, [state.drone.x, state.drone.y]);

  const drawFarm = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = FARM_WIDTH * TILE_SIZE;
    const height = FARM_HEIGHT * TILE_SIZE;
    canvas.width = width;
    canvas.height = height;

    // Clear
    ctx.clearRect(0, 0, width, height);

    // Draw grid background
    ctx.fillStyle = '#1a2a1a';
    ctx.fillRect(0, 0, width, height);

    // Draw tiles
    state.farm.forEach((row, y) => {
      row.forEach((tile, x) => {
        const px = x * TILE_SIZE;
        const py = y * TILE_SIZE;
        const padding = 1;

        // Tile background
        ctx.fillStyle = TILE_COLORS[tile.type] || '#2d3a2d';
        ctx.fillRect(px + padding, py + padding, TILE_SIZE - padding * 2, TILE_SIZE - padding * 2);

        // Tile details
        switch (tile.type) {
          case 'tilled': {
            // Tilled soil lines
            ctx.strokeStyle = '#3d2f1f';
            ctx.lineWidth = 1;
            for (let i = 0; i < 4; i++) {
              const py2 = py + padding + 8 + i * 8;
              ctx.beginPath();
              ctx.moveTo(px + padding, py2);
              ctx.lineTo(px + TILE_SIZE - padding, py2);
              ctx.stroke();
            }
            break;
          }
          case 'planted': {
            // Small seedling
            ctx.fillStyle = '#4ade80';
            ctx.beginPath();
            ctx.arc(px + TILE_SIZE/2, py + TILE_SIZE/2, 4, 0, Math.PI * 2);
            ctx.fill();
            break;
          }
          case 'watered': {
            // Water droplets
            ctx.fillStyle = '#3b82f6';
            for (let i = 0; i < 3; i++) {
              const angle = (i / 3) * Math.PI * 2 + Date.now() / 500;
              const r = 8 + Math.sin(Date.now() / 200 + i) * 2;
              ctx.beginPath();
              ctx.arc(px + TILE_SIZE/2 + Math.cos(angle) * r, py + TILE_SIZE/2 + Math.sin(angle) * r, 3, 0, Math.PI * 2);
              ctx.fill();
            }
            break;
          }
          case 'growing': {
            // Growing plant
            const crop = tile.crop || 'wheat';
            const cropData = CROP_DATA[crop];
            const progress = tile.growth / cropData.growTime;
            const height = 8 + progress * 16;
            
            // Stem
            ctx.strokeStyle = cropData.color;
            ctx.lineWidth = 3;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(px + TILE_SIZE/2, py + TILE_SIZE - padding - 2);
            ctx.lineTo(px + TILE_SIZE/2, py + TILE_SIZE - padding - 2 - height);
            ctx.stroke();
            
            // Leaves
            ctx.fillStyle = cropData.color;
            for (let i = 0; i < 3; i++) {
              const leafY = py + TILE_SIZE - padding - 4 - (i * height / 3);
              ctx.beginPath();
              ctx.ellipse(px + TILE_SIZE/2 - 6, leafY, 5, 3, -0.5, 0, Math.PI * 2);
              ctx.fill();
              ctx.beginPath();
              ctx.ellipse(px + TILE_SIZE/2 + 6, leafY, 5, 3, 0.5, 0, Math.PI * 2);
              ctx.fill();
            }
            break;
          }
          case 'ready': {
            // Ready to harvest - show crop emoji
            const crop = tile.crop || 'wheat';
            ctx.font = '24px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(CROP_EMOJIS[crop], px + TILE_SIZE/2, py + TILE_SIZE/2 + 2);
            
            // Sparkle effect
            const time = Date.now() / 300;
            for (let i = 0; i < 4; i++) {
              const angle = time + (i / 4) * Math.PI * 2;
              const r = 16 + Math.sin(time * 2 + i) * 3;
              ctx.fillStyle = '#fbbf24';
              ctx.beginPath();
              ctx.arc(px + TILE_SIZE/2 + Math.cos(angle) * r, py + TILE_SIZE/2 + Math.sin(angle) * r, 2, 0, Math.PI * 2);
              ctx.fill();
            }
            break;
          }
          case 'rock': {
            // Rock
            ctx.fillStyle = '#64748b';
            ctx.beginPath();
            ctx.moveTo(px + TILE_SIZE/2, py + padding + 4);
            ctx.lineTo(px + TILE_SIZE - padding - 4, py + TILE_SIZE/2);
            ctx.lineTo(px + TILE_SIZE/2, py + TILE_SIZE - padding - 4);
            ctx.lineTo(px + padding + 4, py + TILE_SIZE/2);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#475569';
            ctx.lineWidth = 1;
            ctx.stroke();
            break;
          }
          case 'weed': {
            // Weed
            ctx.strokeStyle = '#22c55e';
            ctx.lineWidth = 2;
            ctx.lineCap = 'round';
            for (let i = 0; i < 4; i++) {
              const angle = (i / 4) * Math.PI * 2;
              const len = 6 + Math.sin(Date.now() / 300 + i) * 2;
              ctx.beginPath();
              ctx.moveTo(px + TILE_SIZE/2, py + TILE_SIZE/2);
              ctx.lineTo(px + TILE_SIZE/2 + Math.cos(angle) * len, py + TILE_SIZE/2 + Math.sin(angle) * len);
              ctx.stroke();
            }
            break;
          }
        }

        // Grid lines
        ctx.strokeStyle = '#1e2e1e';
        ctx.lineWidth = 0.5;
        ctx.strokeRect(px + padding, py + padding, TILE_SIZE - padding * 2, TILE_SIZE - padding * 2);
      });
    });

    // Draw drone
    const drone = state.drone;
    const droneX = drone.x * TILE_SIZE + TILE_SIZE/2 + droneOffset.x;
    const droneY = drone.y * TILE_SIZE + TILE_SIZE/2 + droneOffset.y;

    ctx.save();
    ctx.translate(droneX, droneY);
    
    // Rotate based on direction
    const rotation = {
      up: -Math.PI/2,
      right: 0,
      down: Math.PI/2,
      left: Math.PI
    }[drone.direction];
    ctx.rotate(rotation);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 14, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Drone body
    const gradient = ctx.createRadialGradient(-4, -4, 0, 0, 0, 16);
    gradient.addColorStop(0, '#60a5fa');
    gradient.addColorStop(1, '#2563eb');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1e40af';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Propellers
    const propellerPositions = [
      { x: -12, y: -8 },
      { x: 12, y: -8 },
      { x: -12, y: 8 },
      { x: 12, y: 8 },
    ];

    propellerPositions.forEach((pos, i) => {
      ctx.save();
      ctx.translate(pos.x, pos.y);
      
      // Motor
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();

      // Blades
      const bladeAngle = (propellerAngle + i * 90) * Math.PI / 180;
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      
      for (let b = 0; b < 2; b++) {
        const a = bladeAngle + b * Math.PI;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 2, Math.sin(a) * 2);
        ctx.lineTo(Math.cos(a) * 10, Math.sin(a) * 10);
        ctx.stroke();
      }
      ctx.restore();
    });

    // Camera
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, 2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath();
    ctx.arc(0, 2, 2, 0, Math.PI * 2);
    ctx.fill();

    // Direction arrow
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(-5, -8);
    ctx.lineTo(5, -8);
    ctx.closePath();
    ctx.fill();

    // Carrying indicator
    if (drone.carrying) {
      ctx.font = '16px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(CROP_EMOJIS[drone.carrying], 0, 18);
    }

    ctx.restore();
  };

  useEffect(() => {
    drawFarm();
  }, [state.farm, state.drone.x, state.drone.y, state.drone.direction, propellerAngle, droneOffset]);

  return (
    <div className="bg-gray-900 rounded-lg border border-gray-700 overflow-hidden relative">
      <canvas
        ref={canvasRef}
        className="block"
        style={{ 
          width: FARM_WIDTH * TILE_SIZE, 
          height: FARM_HEIGHT * TILE_SIZE,
          touchAction: 'none'
        }}
      />
      
      {/* Drone Status Overlay */}
      <div className="absolute top-2 left-2 right-2 flex justify-between">
        <div className="bg-gray-900/80 backdrop-blur px-3 py-1 rounded-lg flex items-center gap-2 text-sm">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <span>Drone Online</span>
          <span className="text-gray-500">|</span>
          <span className="font-mono text-purple-400">{state.drone.direction.toUpperCase()}</span>
        </div>
        <div className="bg-gray-900/80 backdrop-blur px-3 py-1 rounded-lg flex items-center gap-2 text-sm">
          <span className="font-mono text-yellow-400">{state.drone.energy}%</span>
          <div className="w-20 h-2 bg-gray-700 rounded overflow-hidden">
            <div 
              className="h-full bg-green-500 transition-all duration-300"
              style={{ width: `${state.drone.energy}%` }}
            />
          </div>
        </div>
      </div>

      {/* Day/Season indicator */}
      <div className="absolute bottom-2 left-2 right-2 flex justify-between">
        <div className="bg-gray-900/80 backdrop-blur px-3 py-1 rounded-lg text-sm">
          <span className="text-gray-400">Day </span>
          <span className="font-mono text-white">{state.day}</span>
          <span className="text-gray-400 ml-2 capitalize">{state.season}</span>
        </div>
        <div className="bg-gray-900/80 backdrop-blur px-3 py-1 rounded-lg text-sm flex items-center gap-2">
          <span className="text-yellow-400">💰</span>
          <span className="font-mono text-yellow-300">{state.resources.coins}</span>
        </div>
      </div>
    </div>
  );
}