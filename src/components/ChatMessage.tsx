import React from 'react';
import { ChatMessage as ChatMessageType } from '../lib/providers/types';
import { MarkdownRenderer } from './MarkdownRenderer';

interface Props {
  message: ChatMessageType;
  streamingContent?: string;
}

export const ChatMessage: React.FC<Props> = ({ message, streamingContent }) => {
  const isUser = message.role === 'user';
  const isSystem = message.role === 'system';
  const displayContent = streamingContent !== undefined ? streamingContent : message.content;

  if (isSystem) return null;

  return (
    <div className={`flex gap-3 sm:gap-4 ${isUser ? 'bg-transparent' : 'bg-transparent'} ${
      isUser ? 'pl-4 sm:pl-12' : ''
    }`}>
      {/* Avatar */}
      <div className={`flex-shrink-0 w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-sm ${
        isUser 
          ? 'bg-gradient-to-br from-blue-500 to-purple-600 text-white' 
          : 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white'
      }`}>
        {isUser ? '👤' : '🤖'}
      </div>
      
      {/* Content */}
      <div className="flex-1 min-w-0 overflow-hidden">
        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
          <span className="font-semibold text-sm text-gray-700 dark:text-gray-300">
            {isUser ? 'You' : 'AI Assistant'}
          </span>
          {message.model && (
            <span className="text-[10px] sm:text-xs text-gray-400 bg-gray-100 dark:bg-gray-700 px-1.5 sm:px-2 py-0.5 rounded-full">
              {message.model}
            </span>
          )}
          {message.tokens && (
            <span className="text-[10px] sm:text-xs text-gray-400">
              ~{message.tokens} tokens
            </span>
          )}
        </div>
        
        {/* Message body */}
        <div className="prose dark:prose-invert max-w-none text-gray-800 dark:text-gray-200 text-sm sm:text-base leading-relaxed">
          {isUser ? (
            <p className="whitespace-pre-wrap break-words">{displayContent}</p>
          ) : (
            <div className="relative">
              <MarkdownRenderer content={displayContent} />
              {streamingContent !== undefined && (
                <span className="inline-block w-2 h-4 sm:h-5 bg-blue-500 animate-pulse ml-0.5 rounded" />
              )}
            </div>
          )}
        </div>
        
        {/* Actions */}
        {!isUser && !streamingContent && displayContent && (
          <div className="flex items-center gap-3 mt-3">
            <button
              onClick={() => navigator.clipboard.writeText(displayContent)}
              className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 flex items-center gap-1 transition-colors"
              title="Copy response"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              Copy
            </button>
            <button
              onClick={() => {
                const textarea = document.createElement('textarea');
                textarea.value = displayContent;
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
              }}
              className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 flex items-center gap-1 transition-colors"
              title="Copy code"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
              Code
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
