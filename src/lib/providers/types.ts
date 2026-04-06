export interface AIProvider {
  id: string;
  name: string;
  icon: string;
  description: string;
  requiresKey: boolean;
  baseUrl: string;
  models: AIModel[];
  color: string;
}

export interface AIModel {
  id: string;
  name: string;
  provider: string;
  maxTokens: number;
  costPer1kInput?: number;
  costPer1kOutput?: number;
  supportsStreaming: boolean;
  supportsVision?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'system' | 'user' | 'assistant';
  content: string;
  timestamp: number;
  model?: string;
  provider?: string;
  tokens?: number;
  cost?: number;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  provider: string;
  model: string;
  systemPrompt: string;
  temperature: number;
  maxTokens: number;
  createdAt: number;
  updatedAt: number;
}

export interface StreamCallbacks {
  onToken: (token: string) => void;
  onComplete: (fullText: string) => void;
  onError: (error: Error) => void;
}

export interface ProviderConfig {
  apiKey: string;
  baseUrl?: string;
  model: string;
  temperature: number;
  maxTokens: number;
  systemPrompt?: string;
  [key: string]: any; // Allow additional provider-specific options
}

export interface CompletionRequest {
  messages: Array<{ role: string; content: string }>;
  config: ProviderConfig;
  stream?: boolean;
}
