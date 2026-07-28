import type { ChatResult, GenerationOptions, ProviderId } from './types.js'
import { DEFAULT_MODELS } from './types.js'
import { callOpenAI } from './providers/openai.js'
import { callGemini } from './providers/gemini.js'
import { callAnthropic } from './providers/anthropic.js'
import { callPerplexity } from './providers/perplexity.js'

const adapters: Record<
  ProviderId,
  (prompt: string, options?: GenerationOptions) => Promise<ChatResult>
> = {
  gpt: callOpenAI,
  gemini: callGemini,
  claude: callAnthropic,
  perplexity: callPerplexity,
}

export function isProviderId(value: unknown): value is ProviderId {
  return (
    value === 'gpt' ||
    value === 'gemini' ||
    value === 'claude' ||
    value === 'perplexity'
  )
}

export async function routeChat(
  provider: ProviderId,
  prompt: string,
  options?: GenerationOptions,
): Promise<ChatResult> {
  const adapter = adapters[provider]
  return adapter(prompt, options)
}

export function defaultModel(provider: ProviderId): string {
  return DEFAULT_MODELS[provider]
}
