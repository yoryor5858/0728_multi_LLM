import { FREE_CHAT_LIMIT } from '../constants/auth'

const STORAGE_PREFIX = 'kpc-multi-llm-chat-usage:'

function storageKey(uid: string) {
  return `${STORAGE_PREFIX}${uid}`
}

export function getChatUsageCount(uid: string | undefined): number {
  if (!uid) return 0
  try {
    const raw = localStorage.getItem(storageKey(uid))
    const value = raw ? Number.parseInt(raw, 10) : 0
    return Number.isFinite(value) && value > 0 ? value : 0
  } catch {
    return 0
  }
}

export function incrementChatUsage(uid: string): number {
  const next = getChatUsageCount(uid) + 1
  try {
    localStorage.setItem(storageKey(uid), String(next))
  } catch {
    // ignore
  }
  return next
}

export function getRemainingFreeChats(uid: string | undefined): number {
  if (!uid) return 0
  return Math.max(0, FREE_CHAT_LIMIT - getChatUsageCount(uid))
}

export function isFreeQuotaExceeded(uid: string | undefined): boolean {
  if (!uid) return true
  return getChatUsageCount(uid) >= FREE_CHAT_LIMIT
}
