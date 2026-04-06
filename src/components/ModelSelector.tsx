import React, { useState } from 'react';
import { PROVIDERS } from '../lib/providers/registry';

interface Props {
  provider: string;
  model: string;
  onChange: (providerId: string, modelId: string) => void;
}

export const ModelSelector: React.FC<Props> = ({ provider, model, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  const currentProvider = PROVIDERS.find(p => p.id === provider);
  const currentModel = currentProvider?.models.find(m => m.id === model);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-2.5 py-1.5 text-xs bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors max-w-[140px] sm:max-w-[200px]"
      >
        <span className="text-sm">{currentProvider?.icon || '🤖'}</span>
        <span className="truncate text-gray-700 dark:text-gray-300">
          {currentModel?.name || model}
        </span>
        <svg className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      
      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsOpen(false)} 
          />
          <div className="absolute right-0 top-full mt-2 w-64 sm:w-72 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 z-50 max-h-80 overflow-hidden flex flex-col">
            <div className="p-2 border-b border-gray-200 dark:border-gray-700">
              <p className="text-xs font-medium text-gray-400 uppercase tracking-wider px-2">
                Select Provider & Model
              </p>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              {PROVIDERS.map(p => (
                <div key={p.id} className="mb-2 last:mb-0">
                  <button
                    onClick={() => {
                      onChange(p.id, p.models[0]?.id || '');
                      setIsOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg flex items-center gap-2 transition-colors ${
                      p.id === provider 
                        ? 'bg-blue-100 dark:bg-blue-900/40 border border-blue-200 dark:border-blue-800' 
                        : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <span className="text-lg">{p.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">
                        {p.name}
                      </p>
                      <p className="text-[10px] text-gray-400 truncate">
                        {p.description}
                      </p>
                    </div>
                    {p.id === provider && (
                      <span className="text-xs text-blue-500">✓</span>
                    )}
                  </button>
                  
                  {/* Show models for selected provider */}
                  {p.id === provider && (
                    <div className="ml-8 mt-1 space-y-0.5">
                      {p.models.slice(0, 6).map(m => (
                        <button
                          key={m.id}
                          onClick={() => {
                            onChange(p.id, m.id);
                            setIsOpen(false);
                          }}
                          className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition-colors ${
                            m.id === model 
                              ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' 
                              : 'hover:bg-gray-50 dark:hover:bg-gray-700/50 text-gray-600 dark:text-gray-400'
                          }`}
                        >
                          <span className="flex items-center justify-between">
                            <span className="truncate">{m.name}</span>
                            {m.supportsStreaming && (
                              <span className="text-[8px] bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400 px-1 py-0.5 rounded">
                                STREAM
                              </span>
                            )}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
