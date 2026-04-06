import React, { useState } from 'react';
import { ChatSession } from '../lib/providers/types';
import { PROVIDERS } from '../lib/providers/registry';

interface Props {
  sessions: ChatSession[];
  activeSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession: (id: string) => void;
  onOpenSettings: () => void;
  onOpenTemplates: () => void;
  isDark: boolean;
  onToggleDark: () => void;
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<Props> = ({
  sessions,
  activeSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  onOpenSettings,
  onOpenTemplates,
  isDark,
  onToggleDark,
  isOpen,
  onClose,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showProviderFilter, setShowProviderFilter] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);

  const filteredSessions = sessions.filter(s => {
    const matchesSearch = s.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesProvider = !selectedProvider || s.provider === selectedProvider;
    return matchesSearch && matchesProvider;
  });

  const getProviderIcon = (providerId: string) => {
    return PROVIDERS.find(p => p.id === providerId)?.icon || '🤖';
  };

  const getProviderColor = (providerId: string) => {
    return PROVIDERS.find(p => p.id === providerId)?.color || '#6366f1';
  };

  const formatDate = (ts: number) => {
    const d = new Date(ts);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return d.toLocaleDateString();
  };

  // Group sessions by date
  const grouped = filteredSessions.reduce((acc, s) => {
    const label = formatDate(s.updatedAt);
    if (!acc[label]) acc[label] = [];
    acc[label].push(s);
    return acc;
  }, {} as Record<string, ChatSession[]>);

  return (
    <>
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm" 
          onClick={onClose} 
        />
      )}
      <div 
        className={`fixed lg:static inset-y-0 left-0 z-50 w-72 sm:w-80 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 flex flex-col transition-transform duration-300 ease-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Header */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-3">
            <h1 className="text-lg font-bold bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent flex items-center gap-2">
              ⚡ AI Playground
            </h1>
            <button 
              onClick={onClose} 
              className="lg:hidden p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <button
            onClick={onNewChat}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl px-4 py-2.5 text-sm font-medium transition-all shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Chat
          </button>
        </div>

        {/* Search & Filter */}
        <div className="p-3 space-y-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="🔍 Search chats..."
            className="w-full bg-gray-100 dark:bg-gray-800 border border-transparent focus:border-blue-500 rounded-lg px-3 py-2 text-sm outline-none transition-colors text-gray-800 dark:text-gray-200 placeholder-gray-400"
          />
          <div className="flex gap-1">
            <button
              onClick={() => setShowProviderFilter(!showProviderFilter)}
              className={`flex-1 text-xs px-2 py-1.5 rounded-lg flex items-center justify-center gap-1 transition-colors ${
                selectedProvider 
                  ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400' 
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <span>{selectedProvider ? getProviderIcon(selectedProvider) : '🔽'}</span>
              <span className="hidden sm:inline">{selectedProvider ? PROVIDERS.find(p => p.id === selectedProvider)?.name : 'Filter'}</span>
            </button>
            {selectedProvider && (
              <button
                onClick={() => setSelectedProvider(null)}
                className="text-xs px-2 py-1.5 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              >
                ✕
              </button>
            )}
          </div>
          
          {/* Provider filter dropdown */}
          {showProviderFilter && (
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-lg p-2 max-h-48 overflow-y-auto">
              {PROVIDERS.slice(0, 12).map(provider => (
                <button
                  key={provider.id}
                  onClick={() => {
                    setSelectedProvider(provider.id);
                    setShowProviderFilter(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 transition-colors"
                >
                  <span>{provider.icon}</span>
                  <span className="text-sm text-gray-700 dark:text-gray-300">{provider.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Sessions list */}
        <div className="flex-1 overflow-y-auto px-3 pb-3">
          {filteredSessions.length === 0 ? (
            <div className="text-center py-8 text-gray-400 dark:text-gray-500">
              <p className="text-4xl mb-2">💬</p>
              <p className="text-sm">No chats yet</p>
              <p className="text-xs mt-1">Start a new conversation!</p>
            </div>
          ) : (
            Object.entries(grouped).map(([date, sessionGroup]) => (
              <div key={date} className="mb-4">
                <p className="text-xs font-medium text-gray-400 dark:text-gray-500 uppercase tracking-wider px-2 mb-2">
                  {date}
                </p>
                <div className="space-y-1">
                  {sessionGroup.map(session => (
                    <div
                      key={session.id}
                      className={`group relative rounded-xl p-3 cursor-pointer transition-all ${
                        session.id === activeSessionId
                          ? 'bg-blue-100 dark:bg-blue-900/40 border border-blue-200 dark:border-blue-800'
                          : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                      }`}
                      onClick={() => onSelectSession(session.id)}
                    >
                      <div className="flex items-start gap-2">
                        <span 
                          className="text-base flex-shrink-0 mt-0.5"
                          style={{ opacity: 0.8 }}
                        >
                          {getProviderIcon(session.provider)}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">
                            {session.title}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <span 
                              className="text-[10px] px-1.5 py-0.5 rounded-full"
                              style={{ 
                                backgroundColor: `${getProviderColor(session.provider)}20`,
                                color: getProviderColor(session.provider)
                              }}
                            >
                              {PROVIDERS.find(p => p.id === session.provider)?.name}
                            </span>
                            <span className="text-[10px] text-gray-400">
                              {session.messages.length} msgs
                            </span>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm('Delete this chat?')) {
                            onDeleteSession(session.id);
                          }
                        }}
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 text-red-500 transition-all"
                        title="Delete chat"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-gray-200 dark:border-gray-700">
          <div className="flex gap-2">
            <button
              onClick={onOpenSettings}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              <span>⚙️</span>
              <span className="hidden sm:inline">Settings</span>
            </button>
            <button
              onClick={onOpenTemplates}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              <span>📋</span>
              <span className="hidden sm:inline">Templates</span>
            </button>
            <button
              onClick={onToggleDark}
              className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              title={isDark ? 'Light mode' : 'Dark mode'}
            >
              {isDark ? '🌙' : '☀️'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
