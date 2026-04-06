import { useState, useCallback, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { ChatMessage, ChatSession } from '@/lib/providers/types';
import { sendMessage } from '@/lib/providers/adapters';
import { getApiKey } from '@/lib/security/keyStore';
import { sanitizePrompt, validateTokenLimit, validateTemperature } from '@/lib/security/sanitize';
import { estimateTokens } from '@/lib/costEstimator';

export function useChat() {
  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    try {
      const saved = localStorage.getItem('ai_playground_sessions');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingText, setStreamingText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const activeSession = sessions.find(s => s.id === activeSessionId) || null;

  const saveSessions = useCallback((updated: ChatSession[]) => {
    setSessions(updated);
    try {
      localStorage.setItem('ai_playground_sessions', JSON.stringify(updated));
    } catch {
      // Storage full or unavailable
    }
  }, []);

  const createSession = useCallback((provider: string, model: string, systemPrompt: string = '', temperature: number = 0.7, maxTokens: number = 2048) => {
    const session: ChatSession = {
      id: uuidv4(),
      title: 'New Chat',
      messages: [],
      provider,
      model,
      systemPrompt,
      temperature,
      maxTokens,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    const updated = [session, ...sessions];
    saveSessions(updated);
    setActiveSessionId(session.id);
    return session;
  }, [sessions, saveSessions]);

  const updateSession = useCallback((sessionId: string, updates: Partial<ChatSession>) => {
    const updated = sessions.map(s =>
      s.id === sessionId ? { ...s, ...updates, updatedAt: Date.now() } : s
    );
    saveSessions(updated);
  }, [sessions, saveSessions]);

  const deleteSession = useCallback((sessionId: string) => {
    const updated = sessions.filter(s => s.id !== sessionId);
    saveSessions(updated);
    if (activeSessionId === sessionId) {
      setActiveSessionId(updated[0]?.id || null);
    }
  }, [sessions, activeSessionId, saveSessions]);

  const stopStreaming = useCallback(() => {
    abortRef.current?.abort();
    setIsStreaming(false);
  }, []);

  const sendUserMessage = useCallback(async (content: string, sessionId?: string) => {
    const targetId = sessionId || activeSessionId;
    if (!targetId) return;

    const session = sessions.find(s => s.id === targetId);
    if (!session) return;

    // Sanitize input
    const { sanitized, warnings } = sanitizePrompt(content);
    if (warnings.length > 0) {
      console.warn('[Security] Prompt warnings:', warnings.map(w => w.replace(/[^\w\s]/g, '')));
    }

    // Create user message
    const userMsg: ChatMessage = {
      id: uuidv4(),
      role: 'user',
      content: sanitized,
      timestamp: Date.now(),
      tokens: estimateTokens(sanitized),
    };

    // Create assistant placeholder
    const assistantMsg: ChatMessage = {
      id: uuidv4(),
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      model: session.model,
      provider: session.provider,
    };

    const updatedMessages = [...session.messages, userMsg, assistantMsg];
    const title = session.messages.length === 0
      ? sanitized.slice(0, 50) + (sanitized.length > 50 ? '...' : '')
      : session.title;

    updateSession(targetId, { messages: updatedMessages, title });

    // Get API key
    const apiKey = await getApiKey(session.provider);
    if (!apiKey && session.provider !== 'ollama') {
      setError(`No API key configured for ${session.provider}. Please add your key in Settings.`);
      const errorMessages = updatedMessages.map(m =>
        m.id === assistantMsg.id ? { ...m, content: `⚠️ No API key configured for this provider. Please add your key in the Settings panel.` } : m
      );
      updateSession(targetId, { messages: errorMessages, title });
      return;
    }

    setIsStreaming(true);
    setStreamingText('');
    setError(null);

    const abortController = new AbortController();
    abortRef.current = abortController;

    // Build message array for API
    const apiMessages: Array<{ role: string; content: string }> = [];
    if (session.systemPrompt) {
      apiMessages.push({ role: 'system', content: session.systemPrompt });
    }
    for (const msg of updatedMessages) {
      if (msg.role === 'assistant' && msg.id === assistantMsg.id) continue;
      apiMessages.push({ role: msg.role, content: msg.content });
    }

    let finalText = '';

    try {
      await sendMessage(
        session.provider,
        apiMessages,
        {
          apiKey: apiKey || '',
          model: session.model,
          temperature: validateTemperature(session.temperature),
          maxTokens: validateTokenLimit(session.maxTokens),
          systemPrompt: session.systemPrompt,
        },
        {
          onToken: (token) => {
            finalText += token;
            setStreamingText(finalText);
          },
          onComplete: (text) => {
            finalText = text;
          },
          onError: (err) => {
            setError(err.message);
          },
        },
        abortController.signal
      );

      // Update the assistant message with final text
      const finalMessages = updatedMessages.map(m =>
        m.id === assistantMsg.id
          ? { ...m, content: finalText, tokens: estimateTokens(finalText) }
          : m
      );
      updateSession(targetId, { messages: finalMessages, title });
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Unknown error';
      if (errorMsg.includes('abort')) {
        const stoppedMessages = updatedMessages.map(m =>
          m.id === assistantMsg.id
            ? { ...m, content: finalText || '*(Generation stopped)*' }
            : m
        );
        updateSession(targetId, { messages: stoppedMessages, title });
      } else {
        setError(errorMsg);
        const errorMessages = updatedMessages.map(m =>
          m.id === assistantMsg.id
            ? { ...m, content: `⚠️ Error: ${errorMsg}` }
            : m
        );
        updateSession(targetId, { messages: errorMessages, title });
      }
    } finally {
      setIsStreaming(false);
      setStreamingText('');
      abortRef.current = null;
    }
  }, [activeSessionId, sessions, updateSession]);

  const retryLastMessage = useCallback(async () => {
    if (!activeSession || activeSession.messages.length < 2) return;

    // Remove last assistant message and resend
    const lastUserIdx = [...activeSession.messages].reverse().findIndex(m => m.role === 'user');
    if (lastUserIdx === -1) return;

    const actualIdx = activeSession.messages.length - 1 - lastUserIdx;
    const userMsg = activeSession.messages[actualIdx];
    const trimmedMessages = activeSession.messages.slice(0, actualIdx);

    updateSession(activeSession.id, { messages: trimmedMessages });

    // Wait a tick for state to update
    setTimeout(() => {
      sendUserMessage(userMsg.content, activeSession.id);
    }, 100);
  }, [activeSession, updateSession, sendUserMessage]);

  const clearChat = useCallback(() => {
    if (!activeSessionId) return;
    updateSession(activeSessionId, { messages: [] });
  }, [activeSessionId, updateSession]);

  return {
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
  };
}
