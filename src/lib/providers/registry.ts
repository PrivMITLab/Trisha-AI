import { AIProvider } from './types';

export const PROVIDERS: AIProvider[] = [
  // ============ OPENAI ============
  {
    id: 'openai',
    name: 'OpenAI',
    icon: '🤖',
    description: 'GPT-4o, GPT-4, GPT-3.5 Turbo',
    requiresKey: true,
    baseUrl: 'https://api.openai.com/v1',
    color: '#10a37f',
    models: [
      { id: 'gpt-4o', name: 'GPT-4o', provider: 'openai', maxTokens: 16384, costPer1kInput: 0.005, costPer1kOutput: 0.015, supportsStreaming: true, supportsVision: true },
      { id: 'gpt-4o-mini', name: 'GPT-4o Mini', provider: 'openai', maxTokens: 16384, costPer1kInput: 0.00015, costPer1kOutput: 0.0006, supportsStreaming: true, supportsVision: true },
      { id: 'gpt-4-turbo', name: 'GPT-4 Turbo', provider: 'openai', maxTokens: 4096, costPer1kInput: 0.01, costPer1kOutput: 0.03, supportsStreaming: true, supportsVision: true },
      { id: 'gpt-4', name: 'GPT-4', provider: 'openai', maxTokens: 8192, costPer1kInput: 0.03, costPer1kOutput: 0.06, supportsStreaming: true },
      { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', provider: 'openai', maxTokens: 4096, costPer1kInput: 0.0005, costPer1kOutput: 0.0015, supportsStreaming: true },
    ],
  },

  // ============ GROQ ============
  {
    id: 'groq',
    name: 'Groq',
    icon: '⚡',
    description: 'Ultra-fast inference with Llama, Mixtral',
    requiresKey: true,
    baseUrl: 'https://api.groq.com/openai/v1',
    color: '#00d4aa',
    models: [
      { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B Versatile', provider: 'groq', maxTokens: 8192, costPer1kInput: 0.00059, costPer1kOutput: 0.0008, supportsStreaming: true },
      { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B Instant', provider: 'groq', maxTokens: 8192, costPer1kInput: 0.00005, costPer1kOutput: 0.00008, supportsStreaming: true },
      { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B', provider: 'groq', maxTokens: 32768, costPer1kInput: 0.00024, costPer1kOutput: 0.00024, supportsStreaming: true },
      { id: 'gemma2-9b-it', name: 'Gemma 2 9B', provider: 'groq', maxTokens: 8192, costPer1kInput: 0.0002, costPer1kOutput: 0.0002, supportsStreaming: true },
    ],
  },

  // ============ GOOGLE GEMINI ============
  {
    id: 'google',
    name: 'Google Gemini',
    icon: '💎',
    description: 'Gemini Pro, Flash, 2.0',
    requiresKey: true,
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    color: '#4285f4',
    models: [
      { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', provider: 'google', maxTokens: 8192, costPer1kInput: 0.0001, costPer1kOutput: 0.0004, supportsStreaming: true, supportsVision: true },
      { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', provider: 'google', maxTokens: 8192, costPer1kInput: 0.00125, costPer1kOutput: 0.005, supportsStreaming: true, supportsVision: true },
      { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', provider: 'google', maxTokens: 8192, costPer1kInput: 0.000075, costPer1kOutput: 0.0003, supportsStreaming: true, supportsVision: true },
      { id: 'gemini-1.5-flash-8b', name: 'Gemini 1.5 Flash 8B', provider: 'google', maxTokens: 8192, costPer1kInput: 0.0000375, costPer1kOutput: 0.00015, supportsStreaming: true, supportsVision: true },
    ],
  },

  // ============ OPENROUTER ============
  {
    id: 'openrouter',
    name: 'OpenRouter',
    icon: '🔀',
    description: 'Access 100+ models via one API',
    requiresKey: true,
    baseUrl: 'https://openrouter.ai/api/v1',
    color: '#6366f1',
    models: [
      { id: 'openai/gpt-4o', name: 'GPT-4o', provider: 'openrouter', maxTokens: 4096, supportsStreaming: true },
      { id: 'anthropic/claude-3.5-sonnet', name: 'Claude 3.5 Sonnet', provider: 'openrouter', maxTokens: 4096, supportsStreaming: true },
      { id: 'anthropic/claude-3-opus', name: 'Claude 3 Opus', provider: 'openrouter', maxTokens: 4096, supportsStreaming: true },
      { id: 'meta-llama/llama-3.1-70b-instruct', name: 'Llama 3.1 70B', provider: 'openrouter', maxTokens: 4096, supportsStreaming: true },
      { id: 'google/gemini-pro-1.5', name: 'Gemini Pro 1.5', provider: 'openrouter', maxTokens: 4096, supportsStreaming: true },
      { id: 'mistralai/mistral-large-2', name: 'Mistral Large 2', provider: 'openrouter', maxTokens: 4096, supportsStreaming: true },
    ],
  },

  // ============ DEEPSEEK ============
  {
    id: 'deepseek',
    name: 'DeepSeek',
    icon: '🔍',
    description: 'DeepSeek Chat & Coder V2',
    requiresKey: true,
    baseUrl: 'https://api.deepseek.com',
    color: '#0ea5e9',
    models: [
      { id: 'deepseek-chat', name: 'DeepSeek Chat V3', provider: 'deepseek', maxTokens: 4096, costPer1kInput: 0.00014, costPer1kOutput: 0.00028, supportsStreaming: true },
      { id: 'deepseek-coder', name: 'DeepSeek Coder V2', provider: 'deepseek', maxTokens: 4096, costPer1kInput: 0.00014, costPer1kOutput: 0.00028, supportsStreaming: true },
    ],
  },

  // ============ MISTRAL ============
  {
    id: 'mistral',
    name: 'Mistral AI',
    icon: '🌬️',
    description: 'Mistral Large, Small & Codestral',
    requiresKey: true,
    baseUrl: 'https://api.mistral.ai/v1',
    color: '#d1fae5',
    models: [
      { id: 'mistral-large-latest', name: 'Mistral Large', provider: 'mistral', maxTokens: 32768, costPer1kInput: 0.002, costPer1kOutput: 0.006, supportsStreaming: true },
      { id: 'mistral-small-latest', name: 'Mistral Small', provider: 'mistral', maxTokens: 32768, costPer1kInput: 0.0002, costPer1kOutput: 0.0006, supportsStreaming: true },
      { id: 'codestral-latest', name: 'Codestral', provider: 'mistral', maxTokens: 32768, costPer1kInput: 0.0002, costPer1kOutput: 0.0006, supportsStreaming: true },
      { id: 'open-mixtral-8x22b', name: 'Mixtral 8x22B', provider: 'mistral', maxTokens: 32768, supportsStreaming: true },
    ],
  },

  // ============ COHERE ============
  {
    id: 'cohere',
    name: 'Cohere',
    icon: '🌊',
    description: 'Command R+ & Command R',
    requiresKey: true,
    baseUrl: 'https://api.cohere.ai/v2',
    color: '#00ffff',
    models: [
      { id: 'command-r-plus-08-2024', name: 'Command R+', provider: 'cohere', maxTokens: 4096, costPer1kInput: 0.003, costPer1kOutput: 0.015, supportsStreaming: true },
      { id: 'command-r-08-2024', name: 'Command R', provider: 'cohere', maxTokens: 4096, costPer1kInput: 0.0005, costPer1kOutput: 0.0015, supportsStreaming: true },
      { id: 'command', name: 'Command', provider: 'cohere', maxTokens: 4096, costPer1kInput: 0.001, costPer1kOutput: 0.002, supportsStreaming: true },
    ],
  },

  // ============ GITHUB MODELS ============
  {
    id: 'github',
    name: 'GitHub Models',
    icon: '🐙',
    description: 'Azure AI-powered models via GitHub',
    requiresKey: true,
    baseUrl: 'https://models.inference.ai.azure.com',
    color: '#8b5cf6',
    models: [
      { id: 'gpt-4o', name: 'GPT-4o', provider: 'github', maxTokens: 16384, supportsStreaming: true, supportsVision: true },
      { id: 'gpt-4o-mini', name: 'GPT-4o Mini', provider: 'github', maxTokens: 16384, supportsStreaming: true, supportsVision: true },
      { id: 'gpt-4-turbo', name: 'GPT-4 Turbo', provider: 'github', maxTokens: 4096, supportsStreaming: true, supportsVision: true },
      { id: 'Phi-3.5-mini-instruct', name: 'Phi-3.5 Mini', provider: 'github', maxTokens: 4096, supportsStreaming: true },
      { id: 'Llama-3.1-70B-Instruct', name: 'Llama 3.1 70B', provider: 'github', maxTokens: 4096, supportsStreaming: true },
      { id: 'Mistral-Large-2', name: 'Mistral Large 2', provider: 'github', maxTokens: 4096, supportsStreaming: true },
    ],
  },

  // ============ HUGGING FACE ============
  {
    id: 'huggingface',
    name: 'Hugging Face',
    icon: '🤗',
    description: 'Open-source models on HuggingFace',
    requiresKey: true,
    baseUrl: 'https://api-inference.huggingface.co/models',
    color: '#fbbf24',
    models: [
      { id: 'meta-llama/Meta-Llama-3.1-70B-Instruct', name: 'Llama 3.1 70B', provider: 'huggingface', maxTokens: 4096, supportsStreaming: false },
      { id: 'meta-llama/Meta-Llama-3.1-8B-Instruct', name: 'Llama 3.1 8B', provider: 'huggingface', maxTokens: 4096, supportsStreaming: false },
      { id: 'mistralai/Mistral-7B-Instruct-v0.3', name: 'Mistral 7B', provider: 'huggingface', maxTokens: 4096, supportsStreaming: false },
      { id: 'microsoft/Phi-3-mini-4k-instruct', name: 'Phi-3 Mini', provider: 'huggingface', maxTokens: 4096, supportsStreaming: false },
      { id: 'Qwen/Qwen2.5-72B-Instruct', name: 'Qwen 2.5 72B', provider: 'huggingface', maxTokens: 4096, supportsStreaming: false },
    ],
  },

  // ============ CLOUDFLARE WORKERS AI ============
  {
    id: 'cloudflare',
    name: 'Cloudflare AI',
    icon: '☁️',
    description: 'Serverless AI on Cloudflare network',
    requiresKey: true,
    baseUrl: 'https://api.cloudflare.com/client/v4/accounts',
    color: '#f38020',
    models: [
      { id: '@cf/meta/llama-3.1-8b-instruct', name: 'Llama 3.1 8B', provider: 'cloudflare', maxTokens: 8192, supportsStreaming: true },
      { id: '@cf/meta/llama-3.1-70b-instruct', name: 'Llama 3.1 70B', provider: 'cloudflare', maxTokens: 16384, supportsStreaming: true },
      { id: '@cf/meta/llama-3.1-405b-instruct', name: 'Llama 3.1 405B', provider: 'cloudflare', maxTokens: 16384, supportsStreaming: true },
      { id: '@cf/mistral/mistral-7b-instruct-v0.3', name: 'Mistral 7B', provider: 'cloudflare', maxTokens: 8192, supportsStreaming: true },
      { id: '@cf/qwen/qwen2.5-7b-instruct', name: 'Qwen 2.5 7B', provider: 'cloudflare', maxTokens: 8192, supportsStreaming: true },
    ],
  },

  // ============ NVIDIA NIM ============
  {
    id: 'nvidia',
    name: 'NVIDIA NIM',
    icon: '🚀',
    description: 'Enterprise NIM microservices',
    requiresKey: true,
    baseUrl: 'https://integrate.api.nvidia.com/v1',
    color: '#76b900',
    models: [
      { id: 'meta/llama-3.1-405b-instruct', name: 'Llama 3.1 405B', provider: 'nvidia', maxTokens: 8192, supportsStreaming: true },
      { id: 'meta/llama-3.1-70b-instruct', name: 'Llama 3.1 70B', provider: 'nvidia', maxTokens: 16384, supportsStreaming: true },
      { id: 'meta/llama-3.1-8b-instruct', name: 'Llama 3.1 8B', provider: 'nvidia', maxTokens: 8192, supportsStreaming: true },
      { id: 'mistralai/mistral-large-2', name: 'Mistral Large 2', provider: 'nvidia', maxTokens: 8192, supportsStreaming: true },
      { id: 'nvidia/llama-3.1-nemotron-70b-instruct', name: 'Nemotron 70B', provider: 'nvidia', maxTokens: 16384, supportsStreaming: true },
    ],
  },

  // ============ OLLAMA (LOCAL) ============
  {
    id: 'ollama',
    name: 'Ollama (Local)',
    icon: '🦙',
    description: 'Run models locally - no API key needed',
    requiresKey: false,
    baseUrl: 'http://localhost:11434',
    color: '#22c55e',
    models: [
      { id: 'llama3.2', name: 'Llama 3.2', provider: 'ollama', maxTokens: 8192, supportsStreaming: true },
      { id: 'llama3.1', name: 'Llama 3.1', provider: 'ollama', maxTokens: 4096, supportsStreaming: true },
      { id: 'mistral', name: 'Mistral', provider: 'ollama', maxTokens: 4096, supportsStreaming: true },
      { id: 'codellama', name: 'Code Llama', provider: 'ollama', maxTokens: 4096, supportsStreaming: true },
      { id: 'phi3', name: 'Phi-3', provider: 'ollama', maxTokens: 4096, supportsStreaming: true },
      { id: 'qwen2.5', name: 'Qwen 2.5', provider: 'ollama', maxTokens: 4096, supportsStreaming: true },
      { id: 'deepseek-coder-v2', name: 'DeepSeek Coder V2', provider: 'ollama', maxTokens: 4096, supportsStreaming: true },
      { id: 'gemma2', name: 'Gemma 2', provider: 'ollama', maxTokens: 4096, supportsStreaming: true },
    ],
  },

  // ============ ANTHROPIC ============
  {
    id: 'anthropic',
    name: 'Anthropic Claude',
    icon: '🧠',
    description: 'Claude 3.5 Sonnet, Opus, Haiku',
    requiresKey: true,
    baseUrl: 'https://api.anthropic.com/v1',
    color: '#d4a574',
    models: [
      { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet', provider: 'anthropic', maxTokens: 8192, costPer1kInput: 0.003, costPer1kOutput: 0.015, supportsStreaming: true, supportsVision: true },
      { id: 'claude-3-opus-20240229', name: 'Claude 3 Opus', provider: 'anthropic', maxTokens: 4096, costPer1kInput: 0.015, costPer1kOutput: 0.075, supportsStreaming: true, supportsVision: true },
      { id: 'claude-3-haiku-20240307', name: 'Claude 3 Haiku', provider: 'anthropic', maxTokens: 4096, costPer1kInput: 0.00025, costPer1kOutput: 0.00125, supportsStreaming: true, supportsVision: true },
    ],
  },

  // ============ FIREWORKS AI ============
  {
    id: 'fireworks',
    name: 'Fireworks AI',
    icon: '🎆',
    description: 'Fast inference with Mixtral, Llama',
    requiresKey: true,
    baseUrl: 'https://api.fireworks.ai/inference/v1',
    color: '#ff6b6b',
    models: [
      { id: 'accounts/fireworks/models/llama-v3p1-70b-instruct', name: 'Llama 3.1 70B', provider: 'fireworks', maxTokens: 8192, supportsStreaming: true },
      { id: 'accounts/fireworks/models/mixtral-8x22b-instruct', name: 'Mixtral 8x22B', provider: 'fireworks', maxTokens: 8192, supportsStreaming: true },
      { id: 'accounts/fireworks/models/qwen2p5-72b-instruct', name: 'Qwen 2.5 72B', provider: 'fireworks', maxTokens: 8192, supportsStreaming: true },
    ],
  },

  // ============ REPLICATE ============
  {
    id: 'replicate',
    name: 'Replicate',
    icon: '🔮',
    description: 'Access open models via Replicate',
    requiresKey: true,
    baseUrl: 'https://api.replicate.com/v1',
    color: '#e1306c',
    models: [
      { id: 'meta/meta-llama-3-70b-instruct', name: 'Llama 3 70B', provider: 'replicate', maxTokens: 8192, supportsStreaming: false },
      { id: 'mistralai/mistral-7b-instruct-v0.3', name: 'Mistral 7B', provider: 'replicate', maxTokens: 4096, supportsStreaming: false },
      { id: 'stability-ai/stable-diffusion-3-medium', name: 'SD3 Medium', provider: 'replicate', maxTokens: 2048, supportsStreaming: false },
    ],
  },
];

export function getProvider(id: string): AIProvider | undefined {
  return PROVIDERS.find(p => p.id === id);
}

export function getModel(providerId: string, modelId: string) {
  const provider = getProvider(providerId);
  return provider?.models.find(m => m.id === modelId);
}

export const providerCategories = {
  popular: ['openai', 'groq', 'google', 'anthropic'],
  openSource: ['ollama', 'huggingface', 'cloudflare', 'nvidia'],
  apiGateways: ['openrouter', 'github'],
  coding: ['deepseek', 'mistral', 'cohere', 'fireworks'],
};
