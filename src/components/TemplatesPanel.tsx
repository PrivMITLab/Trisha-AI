import React, { useState } from 'react';
import { PROMPT_TEMPLATES, getCategories } from '@/lib/templates';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (systemPrompt: string) => void;
}

export const TemplatesPanel: React.FC<Props> = ({ isOpen, onClose, onSelect }) => {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const categories = getCategories();

  const filtered = selectedCategory
    ? PROMPT_TEMPLATES.filter(t => t.category === selectedCategory)
    : PROMPT_TEMPLATES;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
            📝 Prompt Templates
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-xl">✕</button>
        </div>

        {/* Category filters */}
        <div className="flex gap-2 px-6 py-3 overflow-x-auto border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              !selectedCategory ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            All
          </button>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                selectedCategory === cat ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Templates grid */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filtered.map(template => (
              <button
                key={template.id}
                onClick={() => {
                  onSelect(template.systemPrompt);
                  onClose();
                }}
                className="text-left p-4 rounded-xl bg-gray-50 dark:bg-gray-700/50 hover:bg-blue-50 dark:hover:bg-blue-900/20 border border-transparent hover:border-blue-200 dark:hover:border-blue-700 transition-all group"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xl">{template.icon}</span>
                  <span className="font-semibold text-sm text-gray-800 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400">
                    {template.name}
                  </span>
                </div>
                <p className="text-xs text-gray-500 line-clamp-2">{template.systemPrompt}</p>
                <span className="inline-block mt-2 text-xs bg-gray-200 dark:bg-gray-600 px-2 py-0.5 rounded-full text-gray-500 dark:text-gray-400">
                  {template.category}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
