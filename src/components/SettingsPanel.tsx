import React, { useState, useEffect } from 'react';
import { PROVIDERS } from '@/lib/providers/registry';
import { storeApiKey, getApiKey, removeApiKey, clearAllKeys, setStorageMode, getStorageMode, type StorageMode } from '@/lib/security/keyStore';
import { maskApiKey } from '@/lib/security/crypto';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsPanel: React.FC<Props> = ({ isOpen, onClose }) => {
  const [keys, setKeys] = useState<Record<string, string>>({});
  const [masked, setMasked] = useState<Record<string, string>>({});
  const [showKey, setShowKey] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState<string | null>(null);
  const [storageMode, setStorageModeState] = useState<StorageMode>(getStorageMode());
  const [activeTab, setActiveTab] = useState<'keys' | 'security' | 'about'>('keys');

  useEffect(() => {
    if (isOpen) {
      loadKeys();
    }
  }, [isOpen]);

  async function loadKeys() {
    const loadedMasked: Record<string, string> = {};
    for (const provider of PROVIDERS) {
      if (!provider.requiresKey) continue;
      const key = await getApiKey(provider.id);
      if (key) {
        loadedMasked[provider.id] = maskApiKey(key);
      }
    }
    setMasked(loadedMasked);
  }

  async function handleSaveKey(providerId: string) {
    const key = keys[providerId]?.trim();
    if (!key) return;

    setSaving(providerId);
    try {
      await storeApiKey(providerId, key);
      setMasked(prev => ({ ...prev, [providerId]: maskApiKey(key) }));
      setKeys(prev => ({ ...prev, [providerId]: '' }));
    } catch (err) {
      console.error('Failed to save key');
    }
    setSaving(null);
  }

  function handleRemoveKey(providerId: string) {
    removeApiKey(providerId);
    setMasked(prev => {
      const next = { ...prev };
      delete next[providerId];
      return next;
    });
  }

  function handleClearAll() {
    if (confirm('Are you sure you want to remove all API keys?')) {
      clearAllKeys();
      setMasked({});
      setKeys({});
    }
  }

  function handleStorageModeChange(mode: StorageMode) {
    setStorageMode(mode);
    setStorageModeState(mode);
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
            ⚙️ Settings
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-xl">✕</button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 dark:border-gray-700 px-6">
          {(['keys', 'security', 'about'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab
                  ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              {tab === 'keys' && '🔑 API Keys'}
              {tab === 'security' && '🔐 Security'}
              {tab === 'about' && 'ℹ️ About'}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'keys' && (
            <div className="space-y-4">
              <div className="bg-blue-50 dark:bg-blue-900/30 rounded-xl p-4 text-sm text-blue-700 dark:text-blue-300">
                <p className="font-semibold mb-1">🔒 Privacy First</p>
                <p>Your API keys are encrypted using AES-256-GCM and stored only in your browser. They are never sent to any server other than the AI provider you choose.</p>
              </div>

              {PROVIDERS.filter(p => p.requiresKey).map(provider => (
                <div key={provider.id} className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xl">{provider.icon}</span>
                    <div>
                      <h3 className="font-semibold text-gray-800 dark:text-white text-sm">{provider.name}</h3>
                      <p className="text-xs text-gray-400">{provider.description}</p>
                    </div>
                    {masked[provider.id] && (
                      <span className="ml-auto text-xs bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400 px-2 py-1 rounded-full font-medium">
                        ✓ Configured
                      </span>
                    )}
                  </div>

                  {masked[provider.id] ? (
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-white dark:bg-gray-600 rounded-lg px-3 py-2 text-sm text-gray-500 dark:text-gray-400 font-mono">
                        {showKey[provider.id] ? masked[provider.id] : '••••••••••••••••'}
                      </div>
                      <button
                        onClick={() => setShowKey(prev => ({ ...prev, [provider.id]: !prev[provider.id] }))}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-sm px-2"
                        title={showKey[provider.id] ? 'Hide' : 'Show'}
                      >
                        {showKey[provider.id] ? '🙈' : '👁️'}
                      </button>
                      <button
                        onClick={() => handleRemoveKey(provider.id)}
                        className="text-red-400 hover:text-red-600 text-sm px-2"
                        title="Remove"
                      >
                        🗑️
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <input
                        type="password"
                        value={keys[provider.id] || ''}
                        onChange={(e) => setKeys(prev => ({ ...prev, [provider.id]: e.target.value }))}
                        placeholder={`Enter your ${provider.name} API key`}
                        className="flex-1 bg-white dark:bg-gray-600 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500/50 text-gray-800 dark:text-gray-200 placeholder-gray-400 border border-gray-200 dark:border-gray-500"
                        onKeyDown={(e) => e.key === 'Enter' && handleSaveKey(provider.id)}
                      />
                      <button
                        onClick={() => handleSaveKey(provider.id)}
                        disabled={!keys[provider.id]?.trim() || saving === provider.id}
                        className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 dark:disabled:bg-gray-600 text-white rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed"
                      >
                        {saving === provider.id ? '...' : 'Save'}
                      </button>
                    </div>
                  )}
                </div>
              ))}

              {/* Ollama */}
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xl">🦙</span>
                  <div>
                    <h3 className="font-semibold text-gray-800 dark:text-white text-sm">Ollama (Local)</h3>
                    <p className="text-xs text-gray-400">No API key needed - runs on your machine</p>
                  </div>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Make sure Ollama is running on <code className="bg-gray-200 dark:bg-gray-600 px-1 rounded">localhost:11434</code>.
                  Install from <a href="https://ollama.ai" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">ollama.ai</a>
                </p>
              </div>

              <button
                onClick={handleClearAll}
                className="w-full text-red-500 hover:text-red-600 text-sm py-2 transition-colors"
              >
                🗑️ Clear All API Keys
              </button>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold text-gray-800 dark:text-white mb-3">Key Storage Mode</h3>
                <div className="space-y-2">
                  <label className={`flex items-start gap-3 p-3 rounded-xl cursor-pointer transition-colors ${
                    storageMode === 'session_memory' ? 'bg-blue-50 dark:bg-blue-900/30 ring-2 ring-blue-500' : 'bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}>
                    <input
                      type="radio"
                      name="storageMode"
                      checked={storageMode === 'session_memory'}
                      onChange={() => handleStorageModeChange('session_memory')}
                      className="mt-1"
                    />
                    <div>
                      <p className="font-medium text-sm text-gray-800 dark:text-white">🧠 Session Memory Only</p>
                      <p className="text-xs text-gray-500 mt-1">Keys exist only in RAM. Cleared when tab closes. Maximum security.</p>
                    </div>
                  </label>
                  <label className={`flex items-start gap-3 p-3 rounded-xl cursor-pointer transition-colors ${
                    storageMode === 'encrypted_local' ? 'bg-blue-50 dark:bg-blue-900/30 ring-2 ring-blue-500' : 'bg-gray-50 dark:bg-gray-700/50 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}>
                    <input
                      type="radio"
                      name="storageMode"
                      checked={storageMode === 'encrypted_local'}
                      onChange={() => handleStorageModeChange('encrypted_local')}
                      className="mt-1"
                    />
                    <div>
                      <p className="font-medium text-sm text-gray-800 dark:text-white">🔐 Encrypted localStorage</p>
                      <p className="text-xs text-gray-500 mt-1">AES-256-GCM encrypted. Persists across reloads but auto-expires when browser session ends (encryption key is in memory only).</p>
                    </div>
                  </label>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-800 dark:text-white mb-3">Security Features</h3>
                <div className="space-y-2">
                  {[
                    ['🔒', 'AES-256-GCM Encryption', 'API keys encrypted before any storage'],
                    ['🧠', 'Session-Only Keys', 'Encryption key lives only in memory'],
                    ['🛡️', 'Prompt Sanitization', 'Injection attempts are detected and blocked'],
                    ['📊', 'Token Limits', 'Prevents excessive API usage'],
                    ['🚫', 'No Logging', 'Sensitive data is never logged or transmitted'],
                    ['🔄', 'Auto-Clear', 'Keys cleared when browser tab closes'],
                  ].map(([icon, title, desc]) => (
                    <div key={title} className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                      <span className="text-lg">{icon}</span>
                      <div>
                        <p className="font-medium text-sm text-gray-800 dark:text-white">{title}</p>
                        <p className="text-xs text-gray-500">{desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'about' && (
            <div className="space-y-4">
              <div className="text-center py-6">
                <h3 className="text-3xl mb-2">⚡</h3>
                <h3 className="text-xl font-bold text-gray-800 dark:text-white">AI Playground</h3>
                <p className="text-sm text-gray-400 mt-1">Privacy-First AI Chat Platform</p>
                <p className="text-xs text-gray-400 mt-1">v1.0.0</p>
              </div>

              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
                <h4 className="font-semibold text-sm text-gray-800 dark:text-white mb-2">Supported Providers</h4>
                <div className="grid grid-cols-2 gap-2">
                  {PROVIDERS.map(p => (
                    <div key={p.id} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <span>{p.icon}</span> {p.name}
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
                <h4 className="font-semibold text-sm text-gray-800 dark:text-white mb-2">Features</h4>
                <ul className="text-xs text-gray-500 space-y-1">
                  <li>✅ Multi-provider AI chat with streaming</li>
                  <li>✅ AES-256-GCM encrypted key storage</li>
                  <li>✅ Prompt templates & system prompts</li>
                  <li>✅ Markdown & code syntax highlighting</li>
                  <li>✅ Chat history with search</li>
                  <li>✅ Export conversations</li>
                  <li>✅ Dark mode</li>
                  <li>✅ Cost estimation</li>
                  <li>✅ Prompt injection detection</li>
                  <li>✅ Offline mode with Ollama</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
