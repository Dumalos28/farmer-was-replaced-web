import { useGame } from '../context/GameContext';
import type { CropType } from '../types/game';
import { CROP_DATA } from '../types/game';

export function ResourcePanel() {
  const { state, sellCrops, buySeeds } = useGame();
  const { resources, unlocks, drone } = state;

  const totalCrops = Object.values(drone.inventory).reduce((a, b) => a + b, 0);
  const potentialEarnings = (Object.keys(drone.inventory) as CropType[]).reduce(
    (sum, crop) => sum + drone.inventory[crop] * CROP_DATA[crop].sellPrice, 0
  );

  return (
    <div className="bg-gray-900 rounded-lg border border-gray-700 overflow-hidden">
      <div className="p-4 border-b border-gray-700">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <span className="text-yellow-400">💰</span>
          Resources
        </h3>
      </div>
      
      <div className="p-4 space-y-4">
        {/* Coins */}
        <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
              <span className="text-xl">💰</span>
            </div>
            <div>
              <p className="text-sm text-gray-400">Coins</p>
              <p className="text-2xl font-bold text-yellow-300 font-mono">{resources.coins}</p>
            </div>
          </div>
          {totalCrops > 0 && (
            <button
              onClick={sellCrops}
              className="px-4 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg font-medium transition-colors flex items-center gap-2"
            >
              <span>Sell All</span>
              <span className="bg-green-400 text-gray-900 px-2 py-0.5 rounded text-sm font-mono">+{potentialEarnings}</span>
            </button>
          )}
        </div>

        {/* Inventory */}
        <div>
          <p className="text-sm text-gray-400 mb-2 flex items-center gap-2">
            <span className="text-green-400">📦</span>
            Drone Inventory ({totalCrops} items)
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {(Object.keys(drone.inventory) as CropType[]).map(crop => {
              const count = drone.inventory[crop];
              const cropData = CROP_DATA[crop];
              return (
                <div 
                  key={crop} 
                  className={`p-3 rounded-lg text-center transition-all ${
                    count > 0 ? 'bg-gray-800 border border-gray-600' : 'bg-gray-800/50 border border-gray-700 opacity-50'
                  }`}
                >
                  <p className="text-2xl mb-1">{cropData.emoji}</p>
                  <p className="text-xs text-gray-400 capitalize">{crop}</p>
                  <p className={`font-mono font-bold ${count > 0 ? 'text-white' : 'text-gray-600'}`}>
                    {count}
                  </p>
                  {count > 0 && (
                    <p className="text-xs text-green-400 font-mono">+{count * cropData.sellPrice}💰</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Seeds Shop */}
        <div className="pt-4 border-t border-gray-700">
          <p className="text-sm text-gray-400 mb-2 flex items-center gap-2">
            <span className="text-purple-400">🌱</span>
            Seed Shop
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {(Object.keys(CROP_DATA) as CropType[]).map(crop => {
              const cropData = CROP_DATA[crop];
              const unlocked = unlocks.find(u => u.id === crop)?.unlocked;
              const seedCount = resources.seeds[crop];
              return (
                <button
                  onClick={() => unlocked && buySeeds(crop, 5)}
                  disabled={!unlocked || resources.coins < cropData.seedCost * 5}
                  className={`p-3 rounded-lg text-center transition-all relative ${
                    unlocked 
                      ? 'bg-gray-800 border border-gray-600 hover:border-purple-500' 
                      : 'bg-gray-800/50 border border-gray-700 opacity-50 cursor-not-allowed'
                  }`}
                >
                  {!unlocked && (
                    <div className="absolute inset-0 bg-black/50 rounded-lg flex items-center justify-center">
                      <span className="text-xl">🔒</span>
                    </div>
                  )}
                  <p className="text-2xl mb-1 relative z-10">{cropData.emoji}</p>
                  <p className="text-xs text-gray-400 capitalize relative z-10">{crop}</p>
                  <p className={`text-xs font-mono relative z-10 ${unlocked ? 'text-green-400' : 'text-gray-600'}`}>
                    {seedCount} owned
                  </p>
                  <p className={`text-xs font-mono relative z-10 ${resources.coins >= cropData.seedCost * 5 ? 'text-yellow-300' : 'text-red-400'}`}>
                    {cropData.seedCost * 5}💰 / 5
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Water & Fertilizer */}
        <div className="grid grid-cols-2 gap-3 pt-4 border-t border-gray-700">
          <div className="p-3 bg-gray-800 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-blue-400 text-xl">💧</span>
              <span className="text-sm text-gray-400">Water</span>
            </div>
            <div className="w-full h-3 bg-gray-700 rounded overflow-hidden">
              <div 
                className="h-full bg-blue-500 transition-all duration-300"
                style={{ width: `${Math.min(100, resources.water)}%` }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-1 text-right font-mono">{resources.water}/100</p>
          </div>
          <div className="p-3 bg-gray-800 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-amber-400 text-xl">🧪</span>
              <span className="text-sm text-gray-400">Fertilizer</span>
            </div>
            <div className="w-full h-3 bg-gray-700 rounded overflow-hidden">
              <div 
                className="h-full bg-amber-500 transition-all duration-300"
                style={{ width: `${Math.min(100, resources.fertilizer * 10)}%` }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-1 text-right font-mono">{resources.fertilizer}/10</p>
          </div>
        </div>
      </div>
    </div>
  );
}