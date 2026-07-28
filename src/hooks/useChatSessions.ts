import { useCallback, useState } from 'react'
import type { ProviderId } from '../types'
import { DEFAULT_MODELS } from '../types'
import type { ChatMessage, ChatSession } from '../types/session'
import { createEmptySession, titleFromPrompt } from '../types/session'
import { loadSessionState, saveSessionState } from '../services/sessionStore'

function persist(sessions: ChatSession[], activeSessionId: string) {
  saveSessionState({ sessions, activeSessionId })
}

export function useChatSessions() {
  const initial = loadSessionState()
  const [sessions, setSessions] = useState<ChatSession[]>(initial.sessions)
  const [activeSessionId, setActiveSessionId] = useState(initial.activeSessionId)

  const activeSession =
    sessions.find((s) => s.id === activeSessionId) ?? sessions[0] ?? null

  const createSession = useCallback(() => {
    const session = createEmptySession()
    setSessions((prev) => {
      const next = [session, ...prev]
      persist(next, session.id)
      return next
    })
    setActiveSessionId(session.id)
    return session
  }, [])

  const selectSession = useCallback((id: string) => {
    setActiveSessionId(id)
    setSessions((prev) => {
      persist(prev, id)
      return prev
    })
  }, [])

  const deleteSession = useCallback((id: string) => {
    setSessions((prev) => {
      let next = prev.filter((s) => s.id !== id)
      if (next.length === 0) {
        next = [createEmptySession()]
      }
      const nextActive =
        id === activeSessionId ? next[0].id : activeSessionId
      setActiveSessionId(nextActive)
      persist(next, nextActive)
      return next
    })
  }, [activeSessionId])

  const updateActiveSession = useCallback(
    (patch: Partial<ChatSession>) => {
      setSessions((prev) => {
        const next = prev.map((s) =>
          s.id === activeSessionId
            ? { ...s, ...patch, updatedAt: Date.now() }
            : s,
        )
        persist(next, activeSessionId)
        return next
      })
    },
    [activeSessionId],
  )

  const setProvider = useCallback(
    (provider: ProviderId) => {
      updateActiveSession({
        provider,
        model: DEFAULT_MODELS[provider],
      })
    },
    [updateActiveSession],
  )

  const appendTurn = useCallback(
    (userContent: string, assistant: Omit<ChatMessage, 'id' | 'role' | 'createdAt'> & { content: string }) => {
      setSessions((prev) => {
        const next = prev.map((s) => {
          if (s.id !== activeSessionId) return s
          const now = Date.now()
          const userMessage: ChatMessage = {
            id: crypto.randomUUID(),
            role: 'user',
            content: userContent,
            createdAt: now,
          }
          const assistantMessage: ChatMessage = {
            id: crypto.randomUUID(),
            role: 'assistant',
            content: assistant.content,
            createdAt: now + 1,
            elapsed: assistant.elapsed,
            inputTokens: assistant.inputTokens,
            outputTokens: assistant.outputTokens,
            estimatedCost: assistant.estimatedCost,
            model: assistant.model,
          }
          const title =
            s.messages.length === 0 ? titleFromPrompt(userContent) : s.title
          return {
            ...s,
            title,
            messages: [...s.messages, userMessage, assistantMessage],
            updatedAt: now + 1,
          }
        })
        persist(next, activeSessionId)
        return next
      })
    },
    [activeSessionId],
  )

  return {
    sessions,
    activeSessionId,
    activeSession,
    createSession,
    selectSession,
    deleteSession,
    updateActiveSession,
    setProvider,
    appendTurn,
  }
}
