import React from 'react';
import { PROVIDERS, providerCategories } from '../lib/providers/registry';

interface Props {
  onNewChat: (providerId: string, modelId: string) => void;
  onOpenSettings: () => void;
}

export const WelcomeScreen: React.FC<Props> = ({ onNewChat, onOpenSettings }) => {
  const popularProviders = providerCategories.popular.map(id => PROVIDERS.find(p => p.id === id)).filter(Boolean);
  const freeProviders = PROVIDERS.filter(p => !p.requiresKey);

  return (
    <div className="flex-1 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div className="max-w-3xl w-full">
        {/* Hero */}
        <div className="text-center mb-8 sm:mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 text-3xl sm:text-4xl mb-4 sm:mb-5 shadow-2xl shadow-purple-500/30">
            ⚡
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 bg-clip-text text-transparent mb-2 sm:mb-3">
            AI Playground
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm sm:text-base md:text-lg">
            Privacy-first AI chat with 15+ providers
          </p>
          <div className="flex items-center justify-center gap-2 sm:gap-4 mt-4 flex-wrap">
            <span className="flex items-center gap-1 text-[10px] sm:text-xs text-green-500 bg-green-50 dark:bg-green-900/30 px-2 sm:px-3 py-1 rounded-full font-medium">
              🔒 Encrypted Keys
            </span>
            <span className="flex items-center gap-1 text-[10px] sm:text-xs text-blue-500 bg-blue-50 dark:bg-blue-900/30 px-2 sm:px-3 py-1 rounded-full font-medium">
              🌊 Streaming
            </span>
            <span className="flex items-center gap-1 text-[10px] sm:text-xs text-purple-500 bg-purple-50 dark:bg-purple-900/30 px-2 sm:px-3 py-1 rounded-full font-medium">
              🧠 15+ Models
            </span>
          </div>
        </div>

        {/* Popular Providers */}
        <h3 className="text-xs sm:text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 text-center">
          ⚡ Popular — Start chatting instantly
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mb-6">
          {popularProviders.map(provider => provider && (
            <button
              key={provider.id}
              onClick={() => onNewChat(provider.id, provider.models[0]?.id || '')}
              className="group p-3 sm:p-4 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-lg hover:shadow-blue-500/10 transition-all text-left"
            >
              <span className="text-xl sm:text-2xl block mb-1.5 sm:mb-2">{provider.icon}</span>
              <h4 className="font-semibold text-xs sm:text-sm text-gray-800 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                {provider.name}
              </h4>
              <p className="text-[10px] sm:text-xs text-gray-400 mt-0.5 line-clamp-2">{provider.models[0]?.name}</p>
            </button>
          ))}
        </div>

        {/* Free / No API Key needed */}
        {freeProviders.length > 0 && (
          <>
            <h3 className="text-xs sm:text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 text-center">
              🦙 Free — No API Key Required
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mb-6">
              {freeProviders.map(provider => (
                <button
                  key={provider.id}
                  onClick={() => onNewChat(provider.id, provider.models[0]?.id || '')}
                  className="group p-3 sm:p-4 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 hover:border-green-400 dark:hover:border-green-600 hover:shadow-lg hover:shadow-green-500/10 transition-all text-left"
                >
                  <span className="text-xl sm:text-2xl block mb-1.5 sm:mb-2">{provider.icon}</span>
                  <h4 className="font-semibold text-xs sm:text-sm text-green-700 dark:text-green-400 group-hover:text-green-600 dark:group-hover:text-green-300 transition-colors">
                    {provider.name}
                  </h4>
                  <p className="text-[10px] sm:text-xs text-green-600 dark:text-green-500 mt-0.5">Free Local</p>
                </button>
              ))}
            </div>
          </>
        )}

        {/* All Providers */}
        <h3 className="text-xs sm:text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 text-center">
          📦 All Providers ({PROVIDERS.length})
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-3 mb-6">
          {PROVIDERS.map(provider => (
            <button
              key={provider.id}
              onClick={() => onNewChat(provider.id, provider.models[0]?.id || '')}
              className="group p-2.5 sm:p-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-md transition-all text-left"
              title={provider.description}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg sm:text-xl">{provider.icon}</span>
                <span className="font-medium text-[10px] sm:text-xs text-gray-700 dark:text-gray-300 truncate">
                  {provider.name}
                </span>
              </div>
              <p className="text-[9px] sm:text-[10px] text-gray-400 truncate">
                {provider.models[0]?.name}
              </p>
              {!provider.requiresKey && (
                <span className="inline-block mt-1 text-[8px] sm:text-[10px] text-green-500 bg-green-50 dark:bg-green-900/30 px-1.5 py-0.5 rounded-full">
                  FREE
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Setup hint */}
        <div className="text-center">
          <button
            onClick={onOpenSettings}
            className="inline-flex items-center gap-2 text-xs sm:text-sm text-blue-500 hover:text-blue-600 transition-colors px-4 py-2 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Configure API Keys to unlock all providers
          </button>
        </div>

        {/* Security info */}
        <div className="mt-6 sm:mt-8 grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
          {[
            { icon: '🔐', title: 'Zero Trust', desc: 'Keys encrypted AES-256, browser only' },
            { icon: '🚫', title: 'No Tracking', desc: 'No analytics, logs, or data collection' },
            { icon: '💨', title: 'Auto-Purge', desc: 'Keys cleared on tab close' },
          ].map(item => (
            <div key={item.title} className="p-2.5 sm:p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 text-center">
              <span className="text-lg sm:text-xl block mb-1">{item.icon}</span>
              <h5 className="text-[10px] sm:text-xs font-semibold text-gray-700 dark:text-gray-300">{item.title}</h5>
              <p className="text-[9px] sm:text-[10px] text-gray-400 mt-0.5">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
