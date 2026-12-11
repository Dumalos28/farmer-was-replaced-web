import { useState, useEffect } from 'react';
import { GameProvider, useGame } from './context/GameContext';
import { CodeEditor } from './components/CodeEditor';
import { FarmGrid } from './components/FarmGrid';
import { ResourcePanel } from './components/ResourcePanel';
import { UnlockPanel } from './components/UnlockPanel';
import { LessonPanel } from './components/LessonPanel';
import { LogPanel } from './components/LogPanel';
import { ControlPanel } from './components/ControlPanel';
import { soundManager } from './utils/sound';

function GameLayout() {
  const { state } = useGame();
  const [sidebarTab, setSidebarTab] = useState<'resources' | 'unlocks' | 'lessons'>('resources');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [mobileLogOpen, setMobileLogOpen] = useState(false);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F1') {
        e.preventDefault();
        setSidebarTab('lessons');
        setMobileSidebarOpen(true);
      }
      if (e.key === 'F2') {
        e.preventDefault();
        setSidebarTab('unlocks');
        setMobileSidebarOpen(true);
      }
      if (e.key === 'F3') {
        e.preventDefault();
        setSidebarTab('resources');
        setMobileSidebarOpen(true);
      }
      if (e.key === '`') {
        e.preventDefault();
        setMobileLogOpen(!mobileLogOpen);
      }
      if (e.ctrlKey && e.key === 'Enter') {
        e.preventDefault();
        // Run code - handled by CodeEditor
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileLogOpen]);

  // Initialize audio on first interaction
  useEffect(() => {
    const initAudio = () => {
      soundManager.init();
      document.removeEventListener('click', initAudio);
      document.removeEventListener('keydown', initAudio);
    };
    document.addEventListener('click', initAudio);
    document.addEventListener('keydown', initAudio);
    return () => {
      document.removeEventListener('click', initAudio);
      document.removeEventListener('keydown', initAudio);
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">
      {/* Top Bar */}
      <header className="bg-gray-900/90 backdrop-blur border-b border-gray-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
              className="lg:hidden p-2 bg-gray-800 rounded-lg text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16"/>
              </svg>
            </button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
                <span className="text-xl">🚁</span>
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                  The Farmer Was Replaced
                </h1>
                <p className="text-xs text-gray-500">Program your drone. Automate your farm.</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Coins Display */}
            <div className="hidden sm:flex items-center gap-2 px-4 py-2 bg-gray-800 rounded-lg border border-gray-700">
              <span className="text-yellow-400">💰</span>
              <span className="font-mono text-lg text-yellow-300">{state.resources.coins}</span>
            </div>
            
            {/* Day/Season */}
            <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-gray-800 rounded-lg border border-gray-700 text-center">
              <div>
                <p className="text-xs text-gray-500">Day</p>
                <p className="font-mono text-white">{state.day}</p>
              </div>
              <div className="mx-2 border-l border-gray-700 h-8"></div>
              <div>
                <p className="text-xs text-gray-500">Season</p>
                <p className="font-mono text-purple-300 capitalize">{state.season}</p>
              </div>
            </div>
            
            {/* Drone Energy */}
            <div className="hidden lg:flex items-center gap-2 px-4 py-2 bg-gray-800 rounded-lg border border-gray-700">
              <span className="text-green-400">⚡</span>
              <div className="w-24 h-2 bg-gray-700 rounded overflow-hidden">
                <div 
                  className="h-full bg-green-500 transition-all duration-300"
                  style={{ width: `${state.drone.energy}%` }}
                />
              </div>
              <span className="font-mono text-green-300 min-w-[35px]">{state.drone.energy}%</span>
            </div>
            
            {/* Mobile Log Toggle */}
            <button
              onClick={() => setMobileLogOpen(!mobileLogOpen)}
              className={`p-2 rounded-lg transition-colors ${
                mobileLogOpen 
                  ? 'bg-purple-600 text-white' 
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
              } lg:hidden`}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-4 flex flex-col lg:flex-row gap-4 overflow-hidden">
        {/* Left Panel - Farm & Code */}
        <div className="flex-1 flex flex-col gap-4 min-w-0 lg:max-w-3xl">
          {/* Farm Grid */}
          <div className="flex-1 min-h-0">
            <FarmGrid />
          </div>
          
          {/* Code Editor */}
          <div className="h-96 lg:h-[500px] min-h-0">
            <CodeEditor />
          </div>
        </div>

        {/* Right Sidebar - Resources, Unlocks, Lessons */}
        <aside className={`lg:w-80 flex-shrink-0 transition-transform duration-300 z-30 ${
          mobileSidebarOpen ? 'translate-x-0' : 'lg:translate-x-0 -translate-x-full'
        }`}>
          <div className="bg-gray-900 rounded-lg border border-gray-700 overflow-hidden flex flex-col h-full">
            {/* Tab Bar */}
            <div className="flex border-b border-gray-700 bg-gray-800/50">
              {[
                { id: 'resources', label: 'Resources', icon: '💰' },
                { id: 'unlocks', label: 'Unlocks', icon: '🔓' },
                { id: 'lessons', label: 'Lessons', icon: '📚' },
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => { setSidebarTab(tab.id as any); setMobileSidebarOpen(false); }}
                  className={`flex-1 flex items-center justify-center gap-1 px-3 py-2 text-sm font-medium transition-colors ${
                    sidebarTab === tab.id
                      ? 'text-purple-300 border-b-2 border-purple-500 bg-gray-900'
                      : 'text-gray-500 hover:text-gray-200 hover:bg-gray-800/50'
                  }`}
                >
                  <span>{tab.icon}</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              ))}
            </div>
            
            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto">
              {sidebarTab === 'resources' && <ResourcePanel />}
              {sidebarTab === 'unlocks' && <UnlockPanel />}
              {sidebarTab === 'lessons' && <LessonPanel />}
            </div>
          </div>
          
          {/* Control Panel */}
          <ControlPanel />
        </aside>
      </main>

      {/* Bottom Log Panel */}
      <div className={`fixed bottom-0 left-0 right-0 z-50 transition-transform duration-300 ${
        mobileLogOpen ? 'translate-y-0' : 'translate-y-full lg:translate-y-0'
      }`}>
        <div className="max-w-7xl mx-auto px-4">
          <LogPanel />
        </div>
        {mobileLogOpen && (
          <button
            onClick={() => setMobileLogOpen(false)}
            className="absolute top-2 right-4 z-60 p-2 bg-gray-900 rounded-lg text-gray-400 hover:text-white"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        )}
      </div>

      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Keyboard Shortcuts Hint */}
      <div className="hidden lg:block px-4 pb-4 max-w-7xl mx-auto">
        <details className="group">
          <summary className="cursor-pointer text-xs text-gray-500 hover:text-gray-400 flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"/>
            </svg>
            Keyboard Shortcuts
          </summary>
          <div className="mt-2 p-3 bg-gray-900/50 rounded-lg border border-gray-700 grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
            <div className="flex items-center gap-2"><kbd className="px-2 py-1 bg-gray-800 rounded text-purple-300">Ctrl+Enter</kbd><span>Run Code</span></div>
            <div className="flex items-center gap-2"><kbd className="px-2 py-1 bg-gray-800 rounded text-purple-300">Tab</kbd><span>Indent</span></div>
            <div className="flex items-center gap-2"><kbd className="px-2 py-1 bg-gray-800 rounded text-purple-300">Ctrl+Space</kbd><span>Suggestions</span></div>
            <div className="flex items-center gap-2"><kbd className="px-2 py-1 bg-gray-800 rounded text-purple-300">F1</kbd><span>Lessons</span></div>
            <div className="flex items-center gap-2"><kbd className="px-2 py-1 bg-gray-800 rounded text-purple-300">F2</kbd><span>Unlocks</span></div>
            <div className="flex items-center gap-2"><kbd className="px-2 py-1 bg-gray-800 rounded text-purple-300">F3</kbd><span>Resources</span></div>
            <div className="flex items-center gap-2"><kbd className="px-2 py-1 bg-gray-800 rounded text-purple-300">`</kbd><span>Toggle Console</span></div>
            <div className="flex items-center gap-2"><kbd className="px-2 py-1 bg-gray-800 rounded text-purple-300">Esc</kbd><span>Close Suggestions</span></div>
          </div>
        </details>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <GameProvider>
      <GameLayout />
    </GameProvider>
  );
}