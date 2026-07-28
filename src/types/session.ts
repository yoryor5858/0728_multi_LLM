import type { ProviderId } from './index'
import { DEFAULT_MODELS } from './index'

export type MessageRole = 'user' | 'assistant'

export interface ChatMessage {
  id: string
  role: MessageRole
  content: string
  createdAt: number
  elapsed?: number
  inputTokens?: number
  outputTokens?: number
  estimatedCost?: number
  model?: string
}

export interface ChatSession {
  id: string
  title: string
  provider: ProviderId
  model: string
  systemInstruction: string
  temperature: number
  maxTokens: number
  createdAt: number
  updatedAt: number
  messages: ChatMessage[]
}

export const DEFAULT_TEMPERATURE = 0.7
export const DEFAULT_MAX_TOKENS = 1024
export const DEFAULT_SYSTEM_INSTRUCTION = ''

export function createEmptySession(
  partial?: Partial<Pick<ChatSession, 'provider' | 'model'>>,
): ChatSession {
  const now = Date.now()
  const provider = partial?.provider ?? 'gpt'
  return {
    id: crypto.randomUUID(),
    title: '새 채팅',
    provider,
    model: partial?.model ?? DEFAULT_MODELS[provider],
    systemInstruction: DEFAULT_SYSTEM_INSTRUCTION,
    temperature: DEFAULT_TEMPERATURE,
    maxTokens: DEFAULT_MAX_TOKENS,
    createdAt: now,
    updatedAt: now,
    messages: [],
  }
}

export function titleFromPrompt(prompt: string): string {
  const trimmed = prompt.trim().replace(/\s+/g, ' ')
  if (!trimmed) return '새 채팅'
  return trimmed.length > 30 ? `${trimmed.slice(0, 30)}…` : trimmed
}
