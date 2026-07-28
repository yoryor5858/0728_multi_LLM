export type ProviderId = 'gpt' | 'gemini' | 'claude' | 'perplexity'

export type ChatMessageRole = 'user' | 'assistant'

export interface ChatHistoryMessage {
  role: ChatMessageRole
  content: string
}

export interface GenerationOptions {
  model?: string
  systemInstruction?: string
  temperature?: number
  maxTokens?: number
  messages?: ChatHistoryMessage[]
}

export interface ChatRequest extends GenerationOptions {
  provider: ProviderId
  prompt: string
}

export interface ChatResult {
  provider: ProviderId
  model: string
  response: string
  elapsed: number
  inputTokens: number
  outputTokens: number
  estimatedCost: number
}

export interface ChatErrorResult {
  provider: ProviderId
  model: string
  error: string
  elapsed: number
}

export type CompareItem = ChatResult | ChatErrorResult

export function isChatError(item: CompareItem): item is ChatErrorResult {
  return 'error' in item
}

export const PROVIDERS: ProviderId[] = ['gpt', 'gemini', 'claude', 'perplexity']

export const DEFAULT_MODELS: Record<ProviderId, string> = {
  gpt: 'gpt-4o-mini',
  gemini: 'gemini-2.5-flash',
  claude: 'claude-haiku-4-5',
  perplexity: 'sonar',
}

export const PROVIDER_LABELS: Record<ProviderId, string> = {
  gpt: 'GPT',
  gemini: 'Gemini',
  claude: 'Claude',
  perplexity: 'Perplexity',
}

export const DEFAULT_TEMPERATURE = 0.7
export const DEFAULT_MAX_TOKENS = 1024
