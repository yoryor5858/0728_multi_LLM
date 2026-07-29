import { getBearerToken, verifyFirebaseIdToken } from './firebaseAuth.js'
import { isValidVoucher, getExpectedVoucher } from './voucher.js'

const FREE_CHAT_LIMIT = 3

function parseChatUsage(value: unknown): number {
  if (typeof value !== 'number' || Number.isNaN(value)) return 0
  return Math.max(0, Math.floor(value))
}

/**
 * Google login is required. First FREE_CHAT_LIMIT chats may use token only;
 * from chat FREE_CHAT_LIMIT + 1 onward, a valid voucher is also required.
 */
export async function authError(input: {
  authorization?: unknown
  voucher?: unknown
  chatUsage?: unknown
}): Promise<string | null> {
  const token = getBearerToken(input.authorization)
  const chatUsage = parseChatUsage(input.chatUsage)
  const hasVoucher = isValidVoucher(input.voucher)

  if (hasVoucher) {
    return null
  }

  if (token) {
    const verified = await verifyFirebaseIdToken(token)
    if (!verified) {
      return '유효하지 않은 Google 로그인 토큰입니다'
    }
    if (chatUsage < FREE_CHAT_LIMIT) {
      return null
    }
    return `무료 ${FREE_CHAT_LIMIT}회 사용 후 바우처 코드가 필요합니다`
  }

  if (!getExpectedVoucher()) {
    return 'Google 로그인이 필요합니다'
  }

  return 'Google 로그인이 필요합니다'
}
