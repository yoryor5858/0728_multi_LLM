import type { ProviderId } from '../types'
import { DEFAULT_MODELS } from '../types'

export const MODEL_OPTIONS: Record<ProviderId, string[]> = {
  gpt: ['gpt-4o-mini', 'gpt-4o', 'gpt-4.1-mini', 'gpt-4.1'],
  gemini: ['gemini-2.5-flash', 'gemini-2.5-pro'],
  claude: ['claude-haiku-4-5', 'claude-sonnet-4-5'],
  perplexity: ['sonar', 'sonar-pro'],
}

export function modelsFor(provider: ProviderId): string[] {
  const options = MODEL_OPTIONS[provider]
  const fallback = DEFAULT_MODELS[provider]
  return options.includes(fallback) ? options : [fallback, ...options]
}
