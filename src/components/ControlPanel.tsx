import { useGame } from '../context/GameContext';

export function ControlPanel() {
  const { state, nextDay, setGameSpeed, toggleRunning, resetGame } = useGame();

  return (
    <div className="bg-gray-900 rounded-lg border border-gray-700 overflow-hidden p-4">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <span className="text-purple-400">⚙️</span>
        Controls
      </h3>
      
      <div className="space-y-4">
        {/* Day Control */}
        <div>
          <label className="block text-sm text-gray-400 mb-2">Day Control</label>
          <div className="flex items-center gap-3">
            <button
              onClick={nextDay}
              className="flex-1 py-3 bg-green-600 hover:bg-green-500 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7"/>
              </svg>
              Next Day ({state.day} → {state.day + 1})
            </button>
            <div className="px-4 py-2 bg-gray-800 rounded-lg text-center min-w-[100px]">
              <p className="text-xs text-gray-500">Current Season</p>
              <p className="font-mono text-lg text-purple-300 capitalize">{state.season}</p>
            </div>
          </div>
        </div>

        {/* Game Speed */}
        <div>
          <label className="block text-sm text-gray-400 mb-2">Simulation Speed</label>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min="0.5"
              max="3"
              step="0.5"
              value={state.gameSpeed}
              onChange={(e) => setGameSpeed(parseFloat(e.target.value))}
              className="flex-1 accent-purple-500"
            />
            <span className="font-mono text-purple-300 min-w-[50px] text-right">
              {state.gameSpeed}x
            </span>
          </div>
        </div>

        {/* Auto Run Toggle */}
        <div>
          <label className="block text-sm text-gray-400 mb-2">Auto Run</label>
          <button
            onClick={toggleRunning}
            className={`w-full py-3 rounded-lg font-semibold transition-colors flex items-center justify-center gap-2 ${
              state.running
                ? 'bg-red-600 hover:bg-red-500 text-white'
                : 'bg-gray-800 hover:bg-gray-700 text-white'
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {state.running ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/>
              )}
            </svg>
            {state.running ? 'STOP AUTO' : 'START AUTO'}
          </button>
        </div>

        {/* Drone Stats */}
        <div className="pt-4 border-t border-gray-700">
          <label className="block text-sm text-gray-400 mb-2">Drone Status</label>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-800 rounded-lg p-3">
              <p className="text-xs text-gray-500">Energy</p>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2 bg-gray-700 rounded overflow-hidden">
                  <div 
                    className="h-full transition-all duration-300 ${
                      state.drone.energy > 50 ? 'bg-green-500' : state.drone.energy > 20 ? 'bg-yellow-500' : 'bg-red-500'
                    }"
                    style={{ width: `${state.drone.energy}%` }}
                  />
                </div>
                <span className="font-mono text-white">{state.drone.energy}%</span>
              </div>
            </div>
            <div className="bg-gray-800 rounded-lg p-3">
              <p className="text-xs text-gray-500">Position</p>
              <p className="font-mono text-white">({state.drone.x}, {state.drone.y})</p>
            </div>
            <div className="bg-gray-800 rounded-lg p-3">
              <p className="text-xs text-gray-500">Direction</p>
              <p className="font-mono text-white capitalize">{state.drone.direction}</p>
            </div>
            <div className="bg-gray-800 rounded-lg p-3">
              <p className="text-xs text-gray-500">Carrying</p>
              <p className="font-mono text-white">
                {state.drone.carrying ? state.drone.carrying : 'Nothing'}
              </p>
            </div>
          </div>
        </div>

        {/* Reset Game */}
        <div className="pt-4 border-t border-gray-700">
          <button
            onClick={resetGame}
            className="w-full py-3 bg-gray-800 hover:bg-gray-700 border border-gray-600 text-red-400 hover:text-red-300 rounded-lg font-medium transition-colors"
          >
            Reset Game Progress
          </button>
        </div>
      </div>
    </div>
  );
}