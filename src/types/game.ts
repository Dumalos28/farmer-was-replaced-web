export type TileType = 
  | 'empty' 
  | 'tilled' 
  | 'planted' 
  | 'watered' 
  | 'growing' 
  | 'ready' 
  | 'rock' 
  | 'weed';

export type CropType = 'wheat' | 'carrot' | 'pumpkin' | 'sunflower' | 'cactus' | 'rice';

export interface Tile {
  type: TileType;
  crop?: CropType;
  growth: number;
  watered: boolean;
  x: number;
  y: number;
}

export interface Drone {
  x: number;
  y: number;
  direction: 'up' | 'down' | 'left' | 'right';
  carrying: CropType | null;
  inventory: Record<CropType, number>;
  energy: number;
  maxEnergy: number;
  executing: boolean;
  programCounter: number;
}

export interface Resources {
  coins: number;
  seeds: Record<CropType, number>;
  water: number;
  fertilizer: number;
}

export interface Unlock {
  id: string;
  name: string;
  description: string;
  cost: number;
  unlocked: boolean;
  category: 'crop' | 'tool' | 'drone' | 'area';
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  code: string;
  objectives: string[];
  completed: boolean;
  reward: { coins: number; unlocks?: string[] };
}

export interface GameState {
  farm: Tile[][];
  drone: Drone;
  resources: Resources;
  unlocks: Unlock[];
  lessons: Lesson[];
  currentLesson: number;
  day: number;
  season: 'spring' | 'summer' | 'autumn' | 'winter';
  gameSpeed: number;
  running: boolean;
  logs: string[];
}

export const CROP_DATA: Record<CropType, { 
  name: string; 
  growTime: number; 
  sellPrice: number; 
  seedCost: number;
  color: string;
  emoji: string;
}> = {
  wheat: { name: 'Wheat', growTime: 60, sellPrice: 10, seedCost: 5, color: '#F5DEB3', emoji: '🌾' },
  carrot: { name: 'Carrot', growTime: 90, sellPrice: 20, seedCost: 10, color: '#FF8C00', emoji: '🥕' },
  pumpkin: { name: 'Pumpkin', growTime: 180, sellPrice: 50, seedCost: 25, color: '#FF7518', emoji: '🎃' },
  sunflower: { name: 'Sunflower', growTime: 240, sellPrice: 80, seedCost: 40, color: '#FFD700', emoji: '🌻' },
  cactus: { name: 'Cactus', growTime: 300, sellPrice: 120, seedCost: 60, color: '#2E8B57', emoji: '🌵' },
  rice: { name: 'Rice', growTime: 120, sellPrice: 30, seedCost: 15, color: '#8FBC8F', emoji: '🌾' },
};

export const INITIAL_UNLOCKS: Unlock[] = [
  { id: 'wheat', name: 'Wheat Seeds', description: 'Basic crop, grows fast', cost: 0, unlocked: true, category: 'crop' },
  { id: 'carrot', name: 'Carrot Seeds', description: 'Better profit than wheat', cost: 100, unlocked: false, category: 'crop' },
  { id: 'pumpkin', name: 'Pumpkin Seeds', description: 'High value seasonal crop', cost: 300, unlocked: false, category: 'crop' },
  { id: 'sunflower', name: 'Sunflower Seeds', description: 'Premium flower crop', cost: 600, unlocked: false, category: 'crop' },
  { id: 'cactus', name: 'Cactus Seeds', description: 'Desert crop, very valuable', cost: 1200, unlocked: false, category: 'crop' },
  { id: 'rice', name: 'Rice Seeds', description: 'Water-loving crop', cost: 200, unlocked: false, category: 'crop' },
  { id: 'water_tank', name: 'Water Tank', description: 'Increases water capacity', cost: 150, unlocked: false, category: 'tool' },
  { id: 'fertilizer', name: 'Fertilizer', description: 'Speeds up growth', cost: 250, unlocked: false, category: 'tool' },
  { id: 'drone_speed', name: 'Speed Upgrade', description: 'Drone moves faster', cost: 500, unlocked: false, category: 'drone' },
  { id: 'drone_capacity', name: 'Capacity Upgrade', description: 'Drone carries more', cost: 400, unlocked: false, category: 'drone' },
  { id: 'expand_farm', name: 'Farm Expansion', description: 'Increase farm size', cost: 1000, unlocked: false, category: 'area' },
];

export const INITIAL_LESSONS: Lesson[] = [
  {
    id: 'lesson1',
    title: 'Lesson 1: Move Your Drone',
    description: 'Learn to move your drone around the farm using basic commands.',
    code: `move_forward()
turn_right()
move_forward()
turn_left()`,
    objectives: ['Move drone to the tilled soil', 'Face the correct direction'],
    completed: false,
    reward: { coins: 50 }
  },
  {
    id: 'lesson2',
    title: 'Lesson 2: Till and Plant',
    description: 'Till the soil and plant your first wheat seeds.',
    code: `till()
plant("wheat")
move_forward()
till()
plant("wheat")`,
    objectives: ['Till 2 tiles', 'Plant wheat seeds'],
    completed: false,
    reward: { coins: 100, unlocks: ['carrot'] }
  },
  {
    id: 'lesson3',
    title: 'Lesson 3: Water Your Crops',
    description: 'Crops need water to grow. Use the water command.',
    code: `water()
move_forward()
water()
move_forward()
water()`,
    objectives: ['Water all planted crops'],
    completed: false,
    reward: { coins: 150, unlocks: ['water_tank'] }
  },
  {
    id: 'lesson4',
    title: 'Lesson 4: Wait and Harvest',
    description: 'Use wait() to let crops grow, then harvest them.',
    code: `wait(10)
harvest()
move_forward()
wait(10)
harvest()`,
    objectives: ['Wait for crops to mature', 'Harvest 2 wheat'],
    completed: false,
    reward: { coins: 200, unlocks: ['fertilizer'] }
  },
  {
    id: 'lesson5',
    title: 'Lesson 5: Loops',
    description: 'Use loops to automate repetitive tasks.',
    code: `repeat(5) {
  till()
  plant("wheat")
  water()
  move_forward()
}`,
    objectives: ['Use repeat loop', 'Plant 5 wheat in a row'],
    completed: false,
    reward: { coins: 300, unlocks: ['pumpkin'] }
  },
  {
    id: 'lesson6',
    title: 'Lesson 6: Functions',
    description: 'Create reusable functions for common tasks.',
    code: `function plantRow(crop, count) {
  repeat(count) {
    till()
    plant(crop)
    water()
    move_forward()
  }
}

plantRow("carrot", 3)`,
    objectives: ['Define a function', 'Call function with parameters'],
    completed: false,
    reward: { coins: 400, unlocks: ['drone_speed'] }
  },
  {
    id: 'lesson7',
    title: 'Lesson 7: Conditionals',
    description: 'Use if statements to make smart decisions.',
    code: `repeat(10) {
  if (tile_ahead() == "empty") {
    till()
    plant("wheat")
    water()
  }
  move_forward()
}`,
    objectives: ['Use if condition', 'Only plant on empty tiles'],
    completed: false,
    reward: { coins: 500, unlocks: ['sunflower'] }
  },
  {
    id: 'lesson8',
    title: 'Lesson 8: Variables & Lists',
    description: 'Store data in variables and use lists for crop planning.',
    code: `crops = ["wheat", "carrot", "pumpkin", "sunflower"]
i = 0

repeat(4) {
  till()
  plant(crops[i])
  water()
  move_forward()
  i = i + 1
}`,
    objectives: ['Use a list', 'Access list elements by index'],
    completed: false,
    reward: { coins: 600, unlocks: ['cactus', 'rice'] }
  },
];

export const FARM_WIDTH = 12;
export const FARM_HEIGHT = 8;