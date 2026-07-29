import type { ChatResult, CompareItem, ProviderId } from '../types'
import { getFirebaseAuth, isFirebaseConfigured } from '../lib/firebase'
import { getChatUsageCount } from './chatUsage'

const VOUCHER_STORAGE_KEY = 'kpc-multi-llm-voucher'

export interface ChatOptions {
  model?: string
  systemInstruction?: string
  temperature?: number
  maxTokens?: number
  messages?: Array<{ role: 'user' | 'assistant'; content: string }>
}

export function getStoredVoucher(): string | null {
  try {
    return sessionStorage.getItem(VOUCHER_STORAGE_KEY)
  } catch {
    return null
  }
}

export function storeVoucher(code: string) {
  sessionStorage.setItem(VOUCHER_STORAGE_KEY, code)
}

export function clearStoredVoucher() {
  sessionStorage.removeItem(VOUCHER_STORAGE_KEY)
}

export function isExpectedVoucher(code: string): boolean {
  const expected = import.meta.env.VITE_VOUCHER_CODE?.trim() ?? ''
  return Boolean(expected) && code.trim() === expected
}

async function parseJson<T>(res: Response): Promise<T> {
  const text = await res.text()
  let data: unknown

  try {
    data = text ? JSON.parse(text) : null
  } catch {
    throw new Error(
      text.trim().slice(0, 200) || `HTTP ${res.status}: invalid response`,
    )
  }

  if (!res.ok) {
    const message =
      typeof data === 'object' && data && 'error' in data
        ? String((data as { error: unknown }).error)
        : `HTTP ${res.status}`
    throw new Error(message)
  }

  return data as T
}

async function getAuthPayload(): Promise<{
  headers: Record<string, string>
  voucher?: string
  chatUsage: number
}> {
  if (!isFirebaseConfigured()) {
    throw new Error('Firebase 설정이 없어 Google 로그인을 사용할 수 없습니다')
  }

  const user = getFirebaseAuth().currentUser
  if (!user) {
    throw new Error('Google 로그인이 필요합니다')
  }

  const idToken = await user.getIdToken()
  const chatUsage = getChatUsageCount(user.uid)
  const voucher = getStoredVoucher()?.trim()
  const hasValidVoucher = Boolean(voucher && isExpectedVoucher(voucher))

  return {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    chatUsage,
    ...(hasValidVoucher ? { voucher } : {}),
  }
}

export async function chat(
  provider: ProviderId,
  prompt: string,
  options: ChatOptions = {},
): Promise<ChatResult> {
  const auth = await getAuthPayload()
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: auth.headers,
    body: JSON.stringify({
      provider,
      prompt,
      chatUsage: auth.chatUsage,
      ...(auth.voucher ? { voucher: auth.voucher } : {}),
      ...options,
    }),
  })
  return parseJson<ChatResult>(res)
}

export async function compare(
  prompt: string,
  options: Omit<ChatOptions, 'messages' | 'model'> = {},
): Promise<CompareItem[]> {
  const auth = await getAuthPayload()
  const res = await fetch('/api/compare', {
    method: 'POST',
    headers: auth.headers,
    body: JSON.stringify({
      prompt,
      chatUsage: auth.chatUsage,
      ...(auth.voucher ? { voucher: auth.voucher } : {}),
      ...options,
    }),
  })
  return parseJson<CompareItem[]>(res)
}
