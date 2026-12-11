import { useGame } from '../context/GameContext';

export function LessonPanel() {
  const { state, nextLesson, prevLesson } = useGame();
  const lesson = state.lessons[state.currentLesson];

  if (!lesson) return null;

  const progress = ((state.currentLesson + 1) / state.lessons.length) * 100;
  const completedCount = state.lessons.filter(l => l.completed).length;

  return (
    <div className="bg-gray-900 rounded-lg border border-gray-700 overflow-hidden">
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <span className="text-blue-400">📚</span>
            Lessons
          </h3>
          <span className="text-sm text-gray-400 font-mono">
            {completedCount}/{state.lessons.length}
          </span>
        </div>
        
        <div className="w-full h-2 bg-gray-800 rounded overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-xs text-gray-500 mt-1 text-right">Lesson {state.currentLesson + 1} of {state.lessons.length}</p>
      </div>

      <div className="p-4 space-y-4">
        {/* Current Lesson */}
        <div className={`p-4 rounded-lg border-2 transition-all ${
          lesson.completed 
            ? 'bg-green-500/10 border-green-500/30' 
            : 'bg-blue-500/10 border-blue-500/30'
        }`}>
          <div className="flex items-start gap-3">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 ${
              lesson.completed 
                ? 'bg-green-500/20 text-green-400' 
                : 'bg-blue-500/20 text-blue-400'
            }`}>
              {lesson.completed ? '✓' : state.currentLesson + 1}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-white">{lesson.title}</p>
              <p className="text-sm text-gray-400 mt-1">{lesson.description}</p>
              
              <div className="mt-3 space-y-1">
                {lesson.objectives.map((obj, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <span className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 ${
                      lesson.completed 
                        ? 'border-green-500 text-green-400 bg-green-500/10' 
                        : 'border-gray-600 text-gray-500'
                    }`}>
                      {lesson.completed ? '✓' : ''}
                    </span>
                    <span className={`truncate ${lesson.completed ? 'text-green-300' : 'text-gray-300'}`}>
                      {obj}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          
          {lesson.completed && (
            <div className="mt-3 p-3 bg-green-500/10 border border-green-500/30 rounded-lg flex items-center gap-3">
              <span className="text-green-400 text-xl">🎉</span>
              <div>
                <p className="font-medium text-green-300">Lesson Complete!</p>
                <p className="text-sm text-gray-400">Reward: +{lesson.reward.coins} coins</p>
              </div>
            </div>
          )}
        </div>

        {/* Lesson Navigation */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-700">
          <button
            onClick={prevLesson}
            disabled={state.currentLesson === 0}
            className="px-4 py-2 bg-gray-800 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/>
            </svg>
            Previous
          </button>
          
          <div className="flex-1 text-center">
            <p className="text-xs text-gray-500">Lesson {state.currentLesson + 1} of {state.lessons.length}</p>
          </div>
          
          <button
            onClick={nextLesson}
            disabled={state.currentLesson >= state.lessons.length - 1}
            className="px-4 py-2 bg-gray-800 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
          >
            Next
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/>
            </svg>
          </button>
        </div>

        {/* All Lessons Overview */}
        <details className="group">
          <summary className="cursor-pointer flex items-center justify-between text-sm text-gray-400 hover:text-white">
            <span>All Lessons</span>
            <svg className="w-4 h-4 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/>
            </svg>
          </summary>
          <div className="mt-3 space-y-2 max-h-60 overflow-y-auto">
            {state.lessons.map((l, i) => (
              <button
                key={l.id}
                onClick={() => { 
                  // Navigate to lesson - would need to add action
                }}
                className={`w-full text-left p-3 rounded-lg transition-all flex items-center gap-3 ${
                  i === state.currentLesson
                    ? 'bg-blue-500/20 border border-blue-500/30'
                    : l.completed
                    ? 'bg-green-500/10 border border-green-500/20 hover:bg-green-500/20'
                    : 'bg-gray-800/50 border border-gray-700 hover:bg-gray-800'
                }`}
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                  l.completed 
                    ? 'bg-green-500 text-white' 
                    : i === state.currentLesson
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-700 text-gray-400'
                }`}>
                  {l.completed ? '✓' : i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`font-medium truncate ${l.completed ? 'text-green-300' : 'text-white'}`}>
                    {l.title}
                  </p>
                  <p className="text-xs text-gray-500 truncate">{l.description}</p>
                </div>
                {l.completed && <span className="text-green-400 text-sm">✓</span>}
              </button>
            ))}
          </div>
        </details>
      </div>
    </div>
  );
}