import { useState } from 'react';
import { useGame } from '../context/GameContext';
import type { Unlock } from '../types/game';

const CATEGORY_ICONS: Record<Unlock['category'], string> = {
  crop: '🌱',
  tool: '🔧',
  drone: '🤖',
  area: '🗺️',
};

const CATEGORY_COLORS: Record<Unlock['category'], string> = {
  crop: 'text-green-400',
  tool: 'text-blue-400',
  drone: 'text-purple-400',
  area: 'text-amber-400',
};

export function UnlockPanel() {
  const { state, unlock } = useGame();
  const [filter, setFilter] = useState<Unlock['category'] | 'all'>('all');
  const [expanded, setExpanded] = useState<string | null>(null);

  const filteredUnlocks = state.unlocks.filter(u => 
    filter === 'all' || u.category === filter
  );

  const categories: (Unlock['category'] | 'all')[] = ['all', 'crop', 'tool', 'drone', 'area'];

  return (
    <div className="bg-gray-900 rounded-lg border border-gray-700 overflow-hidden">
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <span className="text-purple-400">🔓</span>
            Unlocks
          </h3>
          <span className="text-sm text-gray-400 font-mono">
            {state.unlocks.filter(u => u.unlocked).length}/{state.unlocks.length}
          </span>
        </div>
        
        <div className="flex gap-1 overflow-x-auto pb-2">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-3 py-1 text-xs rounded-full whitespace-nowrap transition-all ${
                filter === cat
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:text-white hover:bg-gray-700'
              }`}
            >
              {cat === 'all' ? 'All' : cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 space-y-2 max-h-96 overflow-y-auto">
        {filteredUnlocks.map(unlockItem => (
          <UnlockCard 
            key={unlockItem.id} 
            unlock={unlockItem} 
            onUnlock={unlock}
            expanded={expanded === unlockItem.id}
            onToggleExpand={() => setExpanded(expanded === unlockItem.id ? null : unlockItem.id)}
          />
        ))}
      </div>
    </div>
  );
}

function UnlockCard({ unlock, onUnlock, expanded, onToggleExpand }: { 
  unlock: Unlock; 
  onUnlock: (id: string) => void;
  expanded: boolean;
  onToggleExpand: () => void;
}) {
  const { state } = useGame();
  const canAfford = state.resources.coins >= unlock.cost;
  const Icon = CATEGORY_ICONS[unlock.category];
  const colorClass = CATEGORY_COLORS[unlock.category];

  if (unlock.unlocked) {
    return (
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-3 opacity-70">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{Icon}</span>
          <div className="flex-1">
            <p className="font-medium text-gray-300">{unlock.name}</p>
            <p className="text-xs text-gray-500">{unlock.description}</p>
          </div>
          <span className="px-2 py-1 text-xs bg-green-500/20 text-green-400 rounded">UNLOCKED</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 border border-gray-700 rounded-lg p-3 transition-all hover:border-gray-600">
      <div className="flex items-start gap-3" onClick={onToggleExpand}>
        <span className={`text-3xl ${colorClass}`}>{Icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <p className="font-semibold text-white truncate">{unlock.name}</p>
            <span className="px-2 py-0.5 text-xs rounded bg-gray-700 text-gray-400 capitalize">{unlock.category}</span>
          </div>
          <p className="text-sm text-gray-400 mt-1">{unlock.description}</p>
          
          {expanded && (
            <div className="mt-2 pt-2 border-t border-gray-700 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Cost</span>
                <span className={`font-mono font-bold ${canAfford ? 'text-yellow-300' : 'text-red-400'}`}>
                  {unlock.cost} 💰
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Your Coins</span>
                <span className="font-mono text-yellow-300">{state.resources.coins} 💰</span>
              </div>
              <button
                onClick={() => onUnlock(unlock.id)}
                disabled={!canAfford}
                className={`w-full py-2 rounded-lg font-medium transition-colors ${
                  canAfford
                    ? 'bg-purple-600 hover:bg-purple-500 text-white'
                    : 'bg-gray-700 text-gray-500 cursor-not-allowed'
                }`}
              >
                {canAfford ? 'UNLOCK' : 'INSUFFICIENT FUNDS'}
              </button>
            </div>
          )}
        </div>
        <button
          onClick={onToggleExpand}
          className="text-gray-500 hover:text-white transition-colors p-1"
        >
          {expanded ? '▲' : '▼'}
        </button>
      </div>
    </div>
  );
}