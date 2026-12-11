import { useRef, useEffect } from 'react';
import { useGame } from '../context/GameContext';

export function LogPanel() {
  const { state } = useGame();
  const logsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.logs]);

  const getLogStyle = (log: string) => {
    if (log.startsWith('Error:')) return 'text-red-400';
    if (log.includes('Harvested') || log.includes('Planted') || log.includes('Unlocked')) return 'text-green-400';
    if (log.includes('coins') || log.includes('💰')) return 'text-yellow-300';
    if (log.includes('Lesson') || log.includes('complete')) return 'text-blue-400';
    if (log.includes('Day') || log.includes('Season')) return 'text-purple-400';
    if (log.includes('flip')) return 'text-pink-400';
    return 'text-gray-300';
  };

  return (
    <div className="bg-gray-900 rounded-lg border border-gray-700 overflow-hidden flex flex-col h-full">
      <div className="p-3 border-b border-gray-700 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <span className="text-gray-400">📜</span>
          Console
        </h3>
        <div className="flex items-center gap-2">
          <button className="px-2 py-1 text-xs bg-gray-800 hover:bg-gray-700 rounded text-gray-400 hover:text-white transition-colors">
            Clear
          </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-3 space-y-1 font-mono text-sm">
        {state.logs.map((log, i) => (
          <div 
            key={i} 
            className={`py-0.5 px-2 rounded transition-colors ${getLogStyle(log)}`}
            style={{ animationDelay: `${i * 10}ms` }}
          >
            <span className="text-gray-500 mr-2">›</span>
            {log}
          </div>
        ))}
        <div ref={logsEndRef} />
      </div>
    </div>
  );
}