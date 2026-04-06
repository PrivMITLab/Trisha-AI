import React, { useEffect, useRef } from 'react';
import { ChatInput } from './ChatInput';
import { ChatMessage } from './ChatMessage';
import { ModelSelector } from './ModelSelector';
import { ChatSession } from '../lib/providers/types';
import { getProvider } from '../lib/providers/registry';

interface Props {
  session: ChatSession;
  isStreaming: boolean;
  streamingText: string;
  error: string | null;
  onSend: (message: string) => void;
  onStop: () => void;
  onRetry: () => void;
  onUpdateSession: (updates: Partial<ChatSession>) => void;
  onClearChat: () => void;
  onDismissError: () => void;
}

export const ChatView: React.FC<Props> = ({
  session,
  isStreaming,
  streamingText,
  error,
  onSend,
  onStop,
  onRetry,
  onUpdateSession,
  onClearChat,
  onDismissError,
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const provider = getProvider(session.provider);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [session.messages, streamingText]);

  // Auto-dismiss error after 10 seconds
  useEffect(() => {
    if (error) {
      const timer = setTimeout(onDismissError, 10000);
      return () => clearTimeout(timer);
    }
  }, [error, onDismissError]);

  const handleExport = () => {
    const content = session.messages
      .map(m => `${m.role.toUpperCase()}:\n${m.content}\n`)
      .join('\n---\n\n');
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chat-${session.title.slice(0, 20)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      {/* Chat header with model selector */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <span className="text-xl flex-shrink-0">{provider?.icon || '🤖'}</span>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">
              {session.title}
            </h2>
            <p className="text-xs text-gray-400 truncate">
              {provider?.name} • {provider?.models.find(m => m.id === session.model)?.name || session.model}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <ModelSelector
            provider={session.provider}
            model={session.model}
            onChange={(providerId, modelId) => {
              onUpdateSession({ provider: providerId, model: modelId });
            }}
          />
          <button
            onClick={handleExport}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            title="Export chat"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
          </button>
          <button
            onClick={() => {
              if (confirm('Clear all messages in this chat?')) {
                onClearChat();
              }
            }}
            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
            title="Clear chat"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div className="mx-4 mt-4 p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-xl">
          <div className="flex items-start gap-3">
            <span className="text-xl">⚠️</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-red-800 dark:text-red-300">
                Error
              </p>
              <p className="text-sm text-red-600 dark:text-red-400 mt-1 break-words">
                {error}
              </p>
            </div>
            <button
              onClick={onDismissError}
              className="flex-shrink-0 p-1 text-red-400 hover:text-red-600 dark:hover:text-red-300"
            >
              ✕
            </button>
          </div>
          <button
            onClick={onRetry}
            className="mt-3 w-full sm:w-auto text-sm px-4 py-2 bg-red-100 dark:bg-red-900/50 hover:bg-red-200 dark:hover:bg-red-900/70 text-red-700 dark:text-red-300 rounded-lg transition-colors"
          >
            🔄 Retry
          </button>
        </div>
      )}

      {/* Messages */}
      <div 
        ref={containerRef}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-4"
      >
        {session.messages.length === 0 && !isStreaming && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">{provider?.icon || '🤖'}</div>
            <h3 className="text-lg font-medium text-gray-700 dark:text-gray-300 mb-2">
              Start a conversation
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto">
              Using <span className="font-medium">{provider?.name}</span> • {' '}
              <span className="font-medium">{provider?.models.find(m => m.id === session.model)?.name}</span>
            </p>
            {provider?.description && (
              <p className="text-xs text-gray-400 mt-2">
                {provider.description}
              </p>
            )}
          </div>
        )}

        {session.messages.map((message, index) => {
          const isLastAssistant = message.role === 'assistant' && 
            index === session.messages.length - 1 && 
            isStreaming;
          
          return (
            <ChatMessage
              key={message.id}
              message={message}
              streamingContent={isLastAssistant ? streamingText : undefined}
            />
          );
        })}
        
        {isStreaming && !streamingText && session.messages[session.messages.length - 1]?.role !== 'assistant' && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm flex-shrink-0">
              {provider?.icon || '🤖'}
            </div>
            <div className="flex-1">
              <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl rounded-tl-sm px-4 py-3">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                  <span className="text-xs text-gray-400">Thinking...</span>
                </div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Settings bar */}
      <div className="px-4 py-2 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/50">
        <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
          <div className="flex items-center gap-2">
            <label className="text-gray-400">Temperature:</label>
            <input
              type="range"
              min="0"
              max="2"
              step="0.1"
              value={session.temperature}
              onChange={(e) => onUpdateSession({ temperature: parseFloat(e.target.value) })}
              className="w-20 accent-blue-500"
            />
            <span className="w-8 text-gray-600 dark:text-gray-400">{session.temperature.toFixed(1)}</span>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-gray-400">Max tokens:</label>
            <input
              type="range"
              min="256"
              max="8192"
              step="256"
              value={session.maxTokens}
              onChange={(e) => onUpdateSession({ maxTokens: parseInt(e.target.value) })}
              className="w-20 accent-blue-500"
            />
            <span className="w-12 text-gray-600 dark:text-gray-400">{session.maxTokens}</span>
          </div>
          {session.systemPrompt && (
            <div className="flex items-center gap-1 text-blue-500">
              <span>✓</span>
              <span>System prompt</span>
            </div>
          )}
        </div>
      </div>

      {/* Input */}
      <ChatInput
        onSend={onSend}
        isStreaming={isStreaming}
        onStop={onStop}
        disabled={false}
      />
    </div>
  );
};
