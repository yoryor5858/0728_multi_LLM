import type { ChatSession } from '../types/session'
import {
  createEmptySession,
  DEFAULT_MAX_TOKENS,
  DEFAULT_SYSTEM_INSTRUCTION,
  DEFAULT_TEMPERATURE,
} from '../types/session'
import { DEFAULT_MODELS, type ProviderId } from '../types'

const STORAGE_KEY = 'kpc-multi-llm-sessions-v1'

export interface SessionState {
  sessions: ChatSession[]
  activeSessionId: string
}

function normalizeSession(value: unknown): ChatSession | null {
  if (!value || typeof value !== 'object') return null
  const raw = value as Partial<ChatSession>
  if (typeof raw.id !== 'string' || typeof raw.title !== 'string') return null
  if (!Array.isArray(raw.messages)) return null

  const provider = (
    raw.provider === 'gpt' ||
    raw.provider === 'gemini' ||
    raw.provider === 'claude' ||
    raw.provider === 'perplexity'
      ? raw.provider
      : 'gpt'
  ) satisfies ProviderId

  return {
    id: raw.id,
    title: raw.title || '새 채팅',
    provider,
    model:
      typeof raw.model === 'string' && raw.model
        ? raw.model
        : DEFAULT_MODELS[provider],
    systemInstruction:
      typeof raw.systemInstruction === 'string'
        ? raw.systemInstruction
        : DEFAULT_SYSTEM_INSTRUCTION,
    temperature:
      typeof raw.temperature === 'number'
        ? raw.temperature
        : DEFAULT_TEMPERATURE,
    maxTokens:
      typeof raw.maxTokens === 'number' ? raw.maxTokens : DEFAULT_MAX_TOKENS,
    createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : Date.now(),
    updatedAt: typeof raw.updatedAt === 'number' ? raw.updatedAt : Date.now(),
    messages: raw.messages.filter(
      (m) =>
        m &&
        typeof m.id === 'string' &&
        (m.role === 'user' || m.role === 'assistant') &&
        typeof m.content === 'string',
    ),
  }
}

export function loadSessionState(): SessionState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      const session = createEmptySession()
      return { sessions: [session], activeSessionId: session.id }
    }

    const parsed = JSON.parse(raw) as Partial<SessionState>
    const sessions = Array.isArray(parsed.sessions)
      ? parsed.sessions
          .map(normalizeSession)
          .filter((s): s is ChatSession => s !== null)
      : []

    if (sessions.length === 0) {
      const session = createEmptySession()
      return { sessions: [session], activeSessionId: session.id }
    }

    const activeSessionId =
      typeof parsed.activeSessionId === 'string' &&
      sessions.some((s) => s.id === parsed.activeSessionId)
        ? parsed.activeSessionId
        : sessions[0].id

    return { sessions, activeSessionId }
  } catch {
    const session = createEmptySession()
    return { sessions: [session], activeSessionId: session.id }
  }
}

export function saveSessionState(state: SessionState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore quota / private mode errors
  }
}
