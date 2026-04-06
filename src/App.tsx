import { useState, useCallback, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { ChatView } from './components/ChatView';
import { WelcomeScreen } from './components/WelcomeScreen';
import { SettingsPanel } from './components/SettingsPanel';
import { TemplatesPanel } from './components/TemplatesPanel';
import { useChat } from './hooks/useChat';
import { useDarkMode } from './hooks/useDarkMode';
import { PROVIDERS } from './lib/providers/registry';
import { ChatSession } from './lib/providers/types';

export default function App() {
  const { isDark, toggle: toggleDark } = useDarkMode();
  const {
    sessions,
    activeSession,
    activeSessionId,
    setActiveSessionId,
    createSession,
    updateSession,
    deleteSession,
    sendUserMessage,
    isStreaming,
    streamingText,
    error,
    setError,
    stopStreaming,
    retryLastMessage,
    clearChat,
  } = useChat();

  const [showSettings, setShowSettings] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pendingSystemPrompt, setPendingSystemPrompt] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleNewChat = useCallback((providerId?: string, modelId?: string) => {
    const provider = providerId
      ? PROVIDERS.find(p => p.id === providerId)
      : PROVIDERS[0];
    if (!provider) return;

    const model = modelId || provider.models[0]?.id || '';
    createSession(provider.id, model, pendingSystemPrompt || '', 0.7, 2048);
    setPendingSystemPrompt(null);
    setSidebarOpen(false);
  }, [createSession, pendingSystemPrompt]);

  const handleTemplateSelect = useCallback((systemPrompt: string) => {
    if (activeSession) {
      updateSession(activeSession.id, { systemPrompt });
    } else {
      setPendingSystemPrompt(systemPrompt);
      handleNewChat();
    }
  }, [activeSession, updateSession, handleNewChat]);

  const handleUpdateSession = useCallback((updates: Partial<ChatSession>) => {
    if (activeSessionId) {
      updateSession(activeSessionId, updates);
    }
  }, [activeSessionId, updateSession]);

  // Close sidebar on mobile when selecting a session
  const handleSelectSession = useCallback((id: string) => {
    setActiveSessionId(id);
    if (isMobile) {
      setSidebarOpen(false);
    }
  }, [setActiveSessionId, isMobile]);

  return (
    <div className={`h-screen flex bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 ${isDark ? 'dark' : ''}`}>
      <Sidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={handleSelectSession}
        onNewChat={() => handleNewChat()}
        onDeleteSession={deleteSession}
        onOpenSettings={() => setShowSettings(true)}
        onOpenTemplates={() => setShowTemplates(true)}
        isDark={isDark}
        onToggleDark={toggleDark}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 h-full">
        {/* Mobile header */}
        <div className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 z-10">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 -ml-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <h1 className="text-base font-bold bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
            ⚡ AI Playground
          </h1>
          <button
            onClick={() => setShowSettings(true)}
            className="p-2 -mr-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
        </div>

        {activeSession ? (
          <ChatView
            session={activeSession}
            isStreaming={isStreaming}
            streamingText={streamingText}
            error={error}
            onSend={sendUserMessage}
            onStop={stopStreaming}
            onRetry={retryLastMessage}
            onUpdateSession={handleUpdateSession}
            onClearChat={clearChat}
            onDismissError={() => setError(null)}
          />
        ) : (
          <WelcomeScreen
            onNewChat={handleNewChat}
            onOpenSettings={() => setShowSettings(true)}
          />
        )}
      </div>

      {/* Modals */}
      <SettingsPanel isOpen={showSettings} onClose={() => setShowSettings(false)} />
      <TemplatesPanel
        isOpen={showTemplates}
        onClose={() => setShowTemplates(false)}
        onSelect={handleTemplateSelect}
      />
    </div>
  );
}
