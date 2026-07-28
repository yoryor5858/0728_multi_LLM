import type {
  ChatHistoryMessage,
  GenerationOptions,
} from './types.js'
import { DEFAULT_MAX_TOKENS, DEFAULT_TEMPERATURE } from './types.js'

export function clampTemperature(value: number | undefined): number {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return DEFAULT_TEMPERATURE
  }
  return Math.min(2, Math.max(0, value))
}

export function resolveMaxTokens(value: number | undefined): number {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return DEFAULT_MAX_TOKENS
  }
  return Math.min(8192, Math.max(16, Math.floor(value)))
}

export function buildOpenAIStyleMessages(
  prompt: string,
  options?: GenerationOptions,
): Array<{ role: 'system' | 'user' | 'assistant'; content: string }> {
  const messages: Array<{
    role: 'system' | 'user' | 'assistant'
    content: string
  }> = []

  const system = options?.systemInstruction?.trim()
  if (system) {
    messages.push({ role: 'system', content: system })
  }

  const history = options?.messages ?? []
  for (const item of history) {
    if (!item?.content?.trim()) continue
    if (item.role !== 'user' && item.role !== 'assistant') continue
    messages.push({ role: item.role, content: item.content })
  }

  messages.push({ role: 'user', content: prompt })
  return messages
}

export function toGeminiContents(
  prompt: string,
  history: ChatHistoryMessage[] = [],
): Array<{ role: string; parts: Array<{ text: string }> }> {
  const contents: Array<{ role: string; parts: Array<{ text: string }> }> = []

  for (const item of history) {
    if (!item?.content?.trim()) continue
    contents.push({
      role: item.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: item.content }],
    })
  }

  contents.push({ role: 'user', parts: [{ text: prompt }] })
  return contents
}

export function parseGenerationOptions(body: unknown): GenerationOptions {
  const raw = body && typeof body === 'object' ? (body as Record<string, unknown>) : {}
  const model = typeof raw.model === 'string' ? raw.model : undefined
  const systemInstruction =
    typeof raw.systemInstruction === 'string' ? raw.systemInstruction : undefined
  const temperature =
    typeof raw.temperature === 'number' ? raw.temperature : undefined
  const maxTokens =
    typeof raw.maxTokens === 'number' ? raw.maxTokens : undefined

  let messages: ChatHistoryMessage[] | undefined
  if (Array.isArray(raw.messages)) {
    messages = raw.messages
      .filter(
        (m): m is ChatHistoryMessage =>
          !!m &&
          typeof m === 'object' &&
          (m as ChatHistoryMessage).role !== undefined &&
          typeof (m as ChatHistoryMessage).content === 'string' &&
          ((m as ChatHistoryMessage).role === 'user' ||
            (m as ChatHistoryMessage).role === 'assistant'),
      )
      .map((m) => ({ role: m.role, content: m.content }))
  }

  return { model, systemInstruction, temperature, maxTokens, messages }
}
