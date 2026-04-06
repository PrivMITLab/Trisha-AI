/**
 * Provider Adapters - Unified interface to all AI providers
 * All API calls happen directly from the client using the user's own key.
 * Keys are NEVER logged or transmitted to any third-party server.
 */

import { ProviderConfig, StreamCallbacks } from './types';

interface ChatMsg {
  role: string;
  content: string;
}

// ===== OpenAI-compatible adapter (OpenAI, OpenRouter, DeepSeek, Groq, Mistral, etc.) =====
async function streamOpenAICompatible(
  baseUrl: string,
  messages: ChatMsg[],
  config: ProviderConfig,
  callbacks: StreamCallbacks,
  extraHeaders?: Record<string, string>,
  signal?: AbortSignal
): Promise<void> {
  const body: Record<string, unknown> = {
    model: config.model,
    messages,
    temperature: config.temperature,
    max_tokens: config.maxTokens,
    stream: true,
  };

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${config.apiKey}`,
    ...extraHeaders,
  };

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
    signal,
  });

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`API Error (${response.status}): ${errBody}`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response stream');

  const decoder = new TextDecoder();
  let fullText = '';
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed === 'data: [DONE]') continue;
        if (!trimmed.startsWith('data: ')) continue;

        try {
          const json = JSON.parse(trimmed.slice(6));
          const delta = json.choices?.[0]?.delta?.content;
          if (delta) {
            fullText += delta;
            callbacks.onToken(delta);
          }
        } catch {
          // Skip malformed JSON chunks
        }
      }
    }
  } finally {
    reader.releaseLock();
  }

  callbacks.onComplete(fullText);
}

// ===== Google Gemini adapter =====
async function streamGemini(
  messages: ChatMsg[],
  config: ProviderConfig,
  callbacks: StreamCallbacks,
  signal?: AbortSignal
): Promise<void> {
  const geminiMessages = messages.map(m => ({
    role: m.role === 'assistant' ? 'model' : m.role === 'system' ? 'user' : 'user',
    parts: [{ text: m.content }],
  }));

  // Merge consecutive same-role messages
  const merged: typeof geminiMessages = [];
  for (const msg of geminiMessages) {
    if (merged.length > 0 && merged[merged.length - 1].role === msg.role) {
      merged[merged.length - 1].parts.push(...msg.parts);
    } else {
      merged.push(msg);
    }
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${config.model}:streamGenerateContent?alt=sse&key=${config.apiKey}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: merged,
      generationConfig: {
        temperature: config.temperature,
        maxOutputTokens: config.maxTokens,
      },
    }),
    signal,
  });

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`Gemini API Error (${response.status}): ${errBody}`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response stream');

  const decoder = new TextDecoder();
  let fullText = '';
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith('data: ')) continue;
        try {
          const json = JSON.parse(trimmed.slice(6));
          const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) {
            fullText += text;
            callbacks.onToken(text);
          }
        } catch {
          // Skip
        }
      }
    }
  } finally {
    reader.releaseLock();
  }

  callbacks.onComplete(fullText);
}

// ===== Hugging Face adapter =====
async function callHuggingFace(
  messages: ChatMsg[],
  config: ProviderConfig,
  callbacks: StreamCallbacks,
  signal?: AbortSignal
): Promise<void> {
  const prompt = messages.map(m => {
    if (m.role === 'system') return `[INST] <<SYS>>\n${m.content}\n<</SYS>> [/INST]`;
    if (m.role === 'user') return `[INST] ${m.content} [/INST]`;
    return m.content;
  }).join('\n');

  const response = await fetch(`https://api-inference.huggingface.co/models/${config.model}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      inputs: prompt,
      parameters: {
        max_new_tokens: config.maxTokens,
        temperature: config.temperature,
        return_full_text: false,
      },
    }),
    signal,
  });

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`HuggingFace API Error (${response.status}): ${errBody}`);
  }

  const data = await response.json();
  const text = Array.isArray(data) ? data[0]?.generated_text || '' : data.generated_text || '';

  callbacks.onToken(text);
  callbacks.onComplete(text);
}

// ===== Ollama adapter =====
async function streamOllama(
  messages: ChatMsg[],
  config: ProviderConfig,
  callbacks: StreamCallbacks,
  signal?: AbortSignal
): Promise<void> {
  const baseUrl = config.baseUrl || 'http://localhost:11434';
  
  const ollamaMessages = messages.map(m => ({
    role: m.role === 'system' ? 'system' : m.role === 'user' ? 'user' : 'assistant',
    content: m.content,
  }));

  const response = await fetch(`${baseUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: config.model || 'llama3.1',
      messages: ollamaMessages,
      stream: true,
      options: {
        temperature: config.temperature,
        num_predict: config.maxTokens,
      },
    }),
    signal,
  });

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`Ollama API Error (${response.status}): ${errBody}`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response stream');

  const decoder = new TextDecoder();
  let fullText = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          const json = JSON.parse(line);
          const content = json.message?.content;
          if (content) {
            fullText += content;
            callbacks.onToken(content);
          }
          if (json.done) break;
        } catch {
          // Skip
        }
      }
    }
  } finally {
    reader.releaseLock();
  }

  callbacks.onComplete(fullText);
}

// ===== Cloudflare adapter =====
async function streamCloudflare(
  messages: ChatMsg[],
  config: ProviderConfig,
  callbacks: StreamCallbacks,
  signal?: AbortSignal
): Promise<void> {
  const account_id = config.accountId || '';
  const api_token = config.apiKey || '';
  const model = config.model || '@cf/meta/llama-3.1-8b-instruct';

  if (!account_id || !api_token) {
    throw new Error('Cloudflare requires account_id and api_token in options');
  }

  const prompt = messages.map(msg => `${msg.role}: ${msg.content}`).join('\n');

  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account_id}/ai/run/${model}`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${api_token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      prompt,
      temperature: config.temperature || 0.7,
      max_tokens: config.maxTokens || 1024,
    }),
    signal,
  });

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`Cloudflare API Error (${response.status}): ${errBody}`);
  }

  const data = await response.json();
  
  if (!data.result?.response) {
    throw new Error('Invalid Cloudflare API response');
  }

  callbacks.onToken(data.result.response);
  callbacks.onComplete(data.result.response);
}

// ===== NVIDIA NIM adapter =====
async function streamNvidia(
  messages: ChatMsg[],
  config: ProviderConfig,
  callbacks: StreamCallbacks,
  signal?: AbortSignal
): Promise<void> {
  const nim_url = config.baseUrl || 'https://integrate.api.nvidia.com/v1';
  const api_key = config.apiKey || '';
  const model = config.model || 'meta/llama-3.1-8b-instruct';

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${api_key}`,
  };

  const response = await fetch(`${nim_url}/chat/completions`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model,
      messages,
      temperature: config.temperature || 0.7,
      max_tokens: config.maxTokens || 1024,
      stream: true,
    }),
    signal,
  });

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`NVIDIA NIM API Error (${response.status}): ${errBody}`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response stream');

  const decoder = new TextDecoder();
  let fullText = '';
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || !trimmed.startsWith('data: ')) continue;
        try {
          const json = JSON.parse(trimmed.slice(6));
          const delta = json.choices?.[0]?.delta?.content;
          if (delta) {
            fullText += delta;
            callbacks.onToken(delta);
          }
        } catch {
          // Skip malformed JSON chunks
        }
      }
    }
  } finally {
    reader.releaseLock();
  }

  callbacks.onComplete(fullText);
}

// ===== Cohere adapter (v2) =====
async function streamCohere(
  messages: ChatMsg[],
  config: ProviderConfig,
  callbacks: StreamCallbacks,
  signal?: AbortSignal
): Promise<void> {
  const baseUrl = 'https://api.cohere.ai/v2';
  const apiKey = config.apiKey || '';

  // Convert messages to Cohere format
  const chatHistory = messages
    .filter(m => m.role !== 'system')
    .map(m => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      message: m.content,
    }));

  const systemPrompt = messages.find(m => m.role === 'system')?.content || '';

  const response = await fetch(`${baseUrl}/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'X-Client-Name': 'AI-Playground',
    },
    body: JSON.stringify({
      model: config.model || 'command-r-plus-08-2024',
      chat_history: chatHistory,
      message: messages[messages.length - 1]?.content || '',
      preview: false,
      stream: true,
      temperature: config.temperature,
      max_tokens: config.maxTokens,
      ...(systemPrompt && { system_prompt: systemPrompt }),
    }),
    signal,
  });

  if (!response.ok) {
    const errBody = await response.text();
    throw new Error(`Cohere API Error (${response.status}): ${errBody}`);
  }

  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response stream');

  const decoder = new TextDecoder();
  let fullText = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n');

      for (const line of lines) {
        if (!line.trim() || !line.startsWith('data: ')) continue;
        try {
          const json = JSON.parse(line.slice(6));
          if (json.type === 'content_block' && json.content_block?.text) {
            fullText += json.content_block.text;
            callbacks.onToken(json.content_block.text);
          } else if (json.type === 'text' && json.text) {
            fullText += json.text;
            callbacks.onToken(json.text);
          }
        } catch {
          // Skip
        }
      }
    }
  } finally {
    reader.releaseLock();
  }

  callbacks.onComplete(fullText);
}

// ===== Fireworks AI adapter =====
async function streamFireworks(
  messages: ChatMsg[],
  config: ProviderConfig,
  callbacks: StreamCallbacks,
  signal?: AbortSignal
): Promise<void> {
  return streamOpenAICompatible(
    'https://api.fireworks.ai/inference/v1',
    messages,
    config,
    callbacks,
    undefined,
    signal
  );
}

// ===== Unified send function =====
export async function sendMessage(
  provider: string,
  messages: ChatMsg[],
  config: ProviderConfig,
  callbacks: StreamCallbacks,
  signal?: AbortSignal
): Promise<void> {
  switch (provider) {
    // OpenAI-compatible providers
    case 'openai':
      return streamOpenAICompatible('https://api.openai.com/v1', messages, config, callbacks, undefined, signal);

    case 'groq':
      return streamOpenAICompatible('https://api.groq.com/openai/v1', messages, config, callbacks, {
        'X-Request-Id': crypto.randomUUID(),
      }, signal);

    case 'deepseek':
      return streamOpenAICompatible('https://api.deepseek.com', messages, config, callbacks, undefined, signal);

    case 'openrouter':
      return streamOpenAICompatible('https://openrouter.ai/api/v1', messages, config, callbacks, {
        'HTTP-Referer': typeof window !== 'undefined' ? window.location.origin : '',
        'X-Title': 'AI Playground',
      }, signal);

    case 'mistral':
      return streamOpenAICompatible('https://api.mistral.ai/v1', messages, config, callbacks, undefined, signal);

    case 'github':
      return streamOpenAICompatible('https://models.inference.ai.azure.com', messages, config, callbacks, {
        'X-Request-Id': crypto.randomUUID(),
      }, signal);

    case 'fireworks':
      return streamFireworks(messages, config, callbacks, signal);

    // Google
    case 'google':
      return streamGemini(messages, config, callbacks, signal);

    // Hugging Face
    case 'huggingface':
      return callHuggingFace(messages, config, callbacks, signal);

    // Ollama (local)
    case 'ollama':
      return streamOllama(messages, config, callbacks, signal);

    // Cloudflare
    case 'cloudflare':
      return streamCloudflare(messages, config, callbacks, signal);

    // NVIDIA NIM
    case 'nvidia':
      return streamNvidia(messages, config, callbacks, signal);

    // Cohere
    case 'cohere':
      return streamCohere(messages, config, callbacks, signal);

    // Anthropic (separate API)
    case 'anthropic':
      // Anthropic uses a different API format
      const anthropicMessages = messages.filter(m => m.role !== 'system');
      const systemPrompt = messages.find(m => m.role === 'system')?.content || '';
      
      const anthropicResponse = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': config.apiKey || '',
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: config.model || 'claude-3-5-sonnet-20241022',
          messages: anthropicMessages.map(m => ({ role: m.role, content: m.content })),
          stream: true,
          max_tokens: config.maxTokens || 4096,
          temperature: config.temperature,
          ...(systemPrompt && { system: { type: 'text', text: systemPrompt } }),
        }),
        signal,
      });

      if (!anthropicResponse.ok) {
        const errBody = await anthropicResponse.text();
        throw new Error(`Anthropic API Error (${anthropicResponse.status}): ${errBody}`);
      }

      const anthropicReader = anthropicResponse.body?.getReader();
      if (!anthropicReader) throw new Error('No response stream');

      const anthropicDecoder = new TextDecoder();
      let fullText = '';
      let buffer = '';

      try {
        while (true) {
          const { done, value } = await anthropicReader.read();
          if (done) break;

          buffer += anthropicDecoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed || !trimmed.startsWith('data: ')) continue;
            try {
              const json = JSON.parse(trimmed.slice(6));
              if (json.type === 'content_block_delta') {
                const delta = json.delta?.text || '';
                if (delta) {
                  fullText += delta;
                  callbacks.onToken(delta);
                }
              }
            } catch {
              // Skip
            }
          }
        }
      } finally {
        anthropicReader.releaseLock();
      }
      callbacks.onComplete(fullText);
      return;

    // Replicate (async, non-streaming)
    case 'replicate':
      const replicateResponse = await fetch('https://api.replicate.com/v1/predictions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Token ${config.apiKey}`,
        },
        body: JSON.stringify({
          version: config.model,
          input: {
            prompt: messages[messages.length - 1]?.content || '',
            max_tokens: config.maxTokens,
            temperature: config.temperature,
          },
        }),
        signal,
      });

      if (!replicateResponse.ok) {
        const errBody = await replicateResponse.text();
        throw new Error(`Replicate API Error (${replicateResponse.status}): ${errBody}`);
      }

      // Poll for completion
      let prediction = await replicateResponse.json();
      while (prediction.status !== 'succeeded' && prediction.status !== 'failed') {
        await new Promise(r => setTimeout(r, 1000));
        const pollResponse = await fetch(`https://api.replicate.com/v1/predictions/${prediction.id}`, {
          headers: { 'Authorization': `Token ${config.apiKey}` },
          signal,
        });
        prediction = await pollResponse.json();
      }

      if (prediction.status === 'failed') {
        throw new Error(`Replicate prediction failed: ${prediction.error}`);
      }

      const output = Array.isArray(prediction.output) ? prediction.output.join('') : prediction.output;
      callbacks.onToken(String(output));
      callbacks.onComplete(String(output));
      return;

    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}
