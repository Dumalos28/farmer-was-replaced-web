import { useRef, useEffect, useState } from 'react';
import { useGame } from '../context/GameContext';

const KEYWORDS = ['repeat', 'if', 'else', 'function', 'def', 'return', 'wait', 'plant', 'move_forward', 'move', 'turn_left', 'turn_right', 'turn_around', 'till', 'water', 'harvest', 'do_a_flip', 'true', 'false'];
const FUNCTIONS = ['tile_ahead', 'tile_here', 'energy', 'carrying'];

export function CodeEditor() {
  const { state, executeCode, nextLesson, prevLesson, completeLesson } = useGame();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [code, setCode] = useState(state.lessons[state.currentLesson]?.code || '');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestionIndex, setSuggestionIndex] = useState(0);
  
  const lesson = state.lessons[state.currentLesson];
  const allSuggestions = [...KEYWORDS, ...FUNCTIONS, ...Object.keys(state.unlocks.filter(u => u.unlocked && u.category === 'crop').map(u => u.id))];

  useEffect(() => {
    if (lesson) {
      setCode(lesson.code);
    }
  }, [state.currentLesson]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newCode = e.target.value;
    setCode(newCode);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const textarea = textareaRef.current;
      if (textarea) {
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        setCode(prev => prev.substring(0, start) + '  ' + prev.substring(end));
        setTimeout(() => {
          textarea.selectionStart = textarea.selectionEnd = start + 2;
        }, 0);
      }
    }
    
    if (e.key === 'Enter') {
      // Auto-indent
      const textarea = textareaRef.current;
      if (textarea) {
        const start = textarea.selectionStart;
        const lines = code.substring(0, start).split('\n');
        const lastLine = lines[lines.length - 1];
        const indentMatch = lastLine.match(/^(\s*)/);
        const indent = indentMatch ? indentMatch[1] : '';
        const extraIndent = lastLine.trim().endsWith('{') || lastLine.trim().endsWith(':') ? '  ' : '';
        
        e.preventDefault();
        setCode(prev => prev.substring(0, start) + '\n' + indent + extraIndent + prev.substring(textarea.selectionEnd));
        setTimeout(() => {
          textarea.selectionStart = textarea.selectionEnd = start + 1 + indent.length + extraIndent.length;
        }, 0);
      }
    }
    
    // Trigger suggestions on Ctrl+Space
    if (e.ctrlKey && e.key === ' ') {
      e.preventDefault();
      setShowSuggestions(true);
      setSuggestionIndex(0);
    }
    
    // Navigate suggestions
    if (showSuggestions) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSuggestionIndex(i => (i + 1) % getFilteredSuggestions().length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSuggestionIndex(i => (i - 1 + getFilteredSuggestions().length) % getFilteredSuggestions().length);
      } else if (e.key === 'Tab' || e.key === 'Enter') {
        e.preventDefault();
        applySuggestion(getFilteredSuggestions()[suggestionIndex]);
      } else if (e.key === 'Escape') {
        setShowSuggestions(false);
      }
    }
  };

  const getFilteredSuggestions = () => {
    const textarea = textareaRef.current;
    if (!textarea) return [];
    const textBeforeCursor = code.substring(0, textarea.selectionStart);
    const lastWord = textBeforeCursor.match(/(\w+)$/);
    const prefix = lastWord ? lastWord[1].toLowerCase() : '';
    return allSuggestions.filter(s => s.toLowerCase().startsWith(prefix));
  };

  const applySuggestion = (suggestion: string) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const textBeforeCursor = code.substring(0, start);
    const lastWordMatch = textBeforeCursor.match(/(\w+)$/);
    const replaceStart = lastWordMatch ? start - lastWordMatch[1].length : start;
    
    let newCode = code.substring(0, replaceStart) + suggestion + code.substring(start);
    if (suggestion === 'repeat' || suggestion === 'if' || suggestion === 'function' || suggestion === 'def') {
      newCode += '() {\n\n}';
    } else if (suggestion === 'plant') {
      newCode += '("wheat")';
    } else if (suggestion === 'wait') {
      newCode += '(10)';
    } else {
      newCode += '()';
    }
    
    setCode(newCode);
    setShowSuggestions(false);
    setTimeout(() => {
      textarea.focus();
      const newPos = replaceStart + suggestion.length + (suggestion === 'plant' ? 8 : suggestion === 'wait' ? 4 : 2);
      textarea.selectionStart = textarea.selectionEnd = newPos;
    }, 0);
  };

  const handleRun = () => {
    executeCode(code);
    if (lesson && !lesson.completed) {
      setTimeout(() => completeLesson(lesson.id), 500);
    }
  };

  return (
    <div className="bg-gray-900 rounded-lg border border-gray-700 overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-gray-700 bg-gray-800">
        <div className="flex items-center gap-2">
          <div className="flex gap-1">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
          </div>
          <span className="text-gray-400 text-sm font-mono">drone_code.py</span>
          {lesson && !lesson.completed && (
            <span className="px-2 py-0.5 text-xs bg-yellow-500/20 text-yellow-400 rounded">Lesson {state.currentLesson + 1}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={prevLesson}
            disabled={state.currentLesson === 0}
            className="px-3 py-1 text-sm bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed rounded transition-colors"
          >
            ← Prev
          </button>
          <button
            onClick={nextLesson}
            disabled={state.currentLesson >= state.lessons.length - 1}
            className="px-3 py-1 text-sm bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed rounded transition-colors"
          >
            Next →
          </button>
        </div>
      </div>

      {/* Lesson Objectives */}
      {lesson && !lesson.completed && (
        <div className="p-3 border-b border-gray-700 bg-gray-800/50">
          <p className="text-xs text-gray-400 mb-1">{lesson.description}</p>
          <div className="flex flex-wrap gap-2">
            {lesson.objectives.map((obj, i) => (
              <span key={i} className="px-2 py-0.5 text-xs bg-gray-700 rounded border border-gray-600">
                {obj}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Editor */}
      <div className="flex-1 relative overflow-hidden">
        <div className="absolute inset-0 flex">
          {/* Line numbers */}
          <div className="w-10 bg-gray-950 border-r border-gray-800 text-right text-xs text-gray-500 py-2 px-2 select-none overflow-hidden">
            {code.split('\n').map((_, i) => (
              <div key={i} className="h-5 leading-5">
                {i + 1}
              </div>
            ))}
          </div>
          
          {/* Textarea */}
          <textarea
            ref={textareaRef}
            value={code}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onClick={() => { }}
            className="flex-1 bg-transparent text-gray-100 font-mono text-sm leading-5 p-2 resize-none outline-none caret-purple-400"
            spellCheck={false}
            placeholder="// Write your drone program here..."
          />
        </div>

        {/* Suggestions */}
        {showSuggestions && getFilteredSuggestions().length > 0 && (
          <div className="absolute bottom-full left-10 right-2 mb-1 bg-gray-800 border border-gray-600 rounded shadow-lg z-10 max-h-40 overflow-auto">
            {getFilteredSuggestions().map((s, i) => (
              <div
                key={s}
                className={`px-3 py-1.5 text-sm font-mono cursor-pointer ${i === suggestionIndex ? 'bg-gray-700 text-purple-300' : 'text-gray-300 hover:bg-gray-700'}`}
                onClick={() => applySuggestion(s)}
              >
                {s}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Run Button */}
      <div className="p-3 border-t border-gray-700 bg-gray-800">
        <button
          onClick={handleRun}
          className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
          Run Program
        </button>
        <p className="text-xs text-gray-500 text-center mt-2">Ctrl+Space for suggestions • Tab for indent</p>
      </div>
    </div>
  );
}