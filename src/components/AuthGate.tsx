import { useState } from 'react'
import { KeyRound, Lock, LogOut, Unlock } from 'lucide-react'
import type { User } from 'firebase/auth'
import { FREE_CHAT_LIMIT } from '../constants/auth'

interface AuthGateProps {
  user: User | null
  voucherUnlocked: boolean
  remainingFreeChats: number
  quotaExceeded: boolean
  authReady?: boolean
  firebaseConfigured?: boolean
  googleError?: string | null
  onGoogleSignIn: () => void | Promise<void>
  onGoogleSignOut: () => void | Promise<void>
  onVoucherUnlock: (code: string) => boolean
  onVoucherLock: () => void
}

export function AuthGate({
  user,
  voucherUnlocked,
  remainingFreeChats,
  quotaExceeded,
  authReady = true,
  firebaseConfigured = true,
  googleError,
  onGoogleSignIn,
  onGoogleSignOut,
  onVoucherUnlock,
  onVoucherLock,
}: AuthGateProps) {
  const [code, setCode] = useState('')
  const [voucherError, setVoucherError] = useState<string | null>(null)
  const [googleLoading, setGoogleLoading] = useState(false)

  const canChat = Boolean(user) && (!quotaExceeded || voucherUnlocked)

  async function handleGoogle() {
    setGoogleLoading(true)
    try {
      await onGoogleSignIn()
    } finally {
      setGoogleLoading(false)
    }
  }

  function handleVoucherUnlock() {
    const ok = onVoucherUnlock(code)
    if (ok) {
      setVoucherError(null)
      setCode('')
      return
    }
    setVoucherError('바우처 코드가 올바르지 않습니다')
  }

  async function handleLock() {
    if (user) {
      await onGoogleSignOut()
    }
    if (voucherUnlocked) {
      onVoucherLock()
    }
  }

  if (!user) {
    return (
      <div className="space-y-4 rounded-2xl border border-[var(--line)] bg-white/90 p-4 shadow-sm">
        <div className="flex items-center gap-2 text-sm font-medium text-[var(--muted)]">
          <Lock size={16} />
          <span className="tracking-wide uppercase">Auth</span>
        </div>
        <p className="text-sm text-[var(--muted)]">
          먼저 Google 로그인을 해주세요. 로그인 후 무료 {FREE_CHAT_LIMIT}회까지
          채팅할 수 있습니다.
        </p>

        <button
          type="button"
          onClick={() => void handleGoogle()}
          disabled={!authReady || !firebaseConfigured || googleLoading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-white px-4 py-2.5 text-sm font-medium text-[var(--ink)] transition hover:border-sky-300 hover:bg-sky-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <GoogleMark />
          {googleLoading ? '로그인 중…' : 'Google로 로그인'}
        </button>
        {!firebaseConfigured && (
          <p className="text-xs text-[var(--muted)]">
            Firebase 환경 변수가 없어 Google 로그인을 사용할 수 없습니다.
          </p>
        )}
        {googleError && (
          <p className="text-sm text-[var(--danger)]">{googleError}</p>
        )}
      </div>
    )
  }

  if (canChat) {
    const label = voucherUnlocked
      ? `바우처 인증 완료 · ${user.displayName || user.email || '사용자'}`
      : quotaExceeded
        ? `Google 로그인 완료 · ${user.displayName || user.email || '사용자'}`
        : `Google 로그인 완료 · 무료 ${remainingFreeChats}회 남음`

    return (
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2 text-sm text-[var(--ok)]">
          <Unlock size={16} className="shrink-0" />
          <span className="truncate font-medium">{label}</span>
        </div>
        <button
          type="button"
          onClick={() => void handleLock()}
          className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[var(--muted)] underline-offset-2 hover:text-[var(--ink)] hover:underline"
        >
          <LogOut size={12} />
          로그아웃
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-4 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2 text-sm text-amber-900">
          <Lock size={16} className="shrink-0" />
          <span className="font-medium">
            무료 {FREE_CHAT_LIMIT}회 사용 완료 · 바우처 코드가 필요합니다
          </span>
        </div>
        <button
          type="button"
          onClick={() => void handleLock()}
          className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[var(--muted)] underline-offset-2 hover:text-[var(--ink)] hover:underline"
        >
          <LogOut size={12} />
          로그아웃
        </button>
      </div>
      <p className="text-sm text-amber-900/80">
        {user.displayName || user.email} 님, 계속 사용하려면 바우처 코드를
        입력해주세요.
      </p>

      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <KeyRound
            size={16}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--muted)]"
          />
          <input
            type="text"
            value={code}
            onChange={(e) => {
              setCode(e.target.value)
              if (voucherError) setVoucherError(null)
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handleVoucherUnlock()
              }
            }}
            placeholder="바우처 코드 입력"
            autoComplete="off"
            spellCheck={false}
            className="w-full rounded-xl border border-[var(--line)] bg-white py-2.5 pr-3 pl-10 text-sm text-[var(--ink)] outline-none transition placeholder:text-slate-400 focus:border-[var(--accent)] focus:ring-2 focus:ring-sky-200"
          />
        </div>
        <button
          type="button"
          onClick={handleVoucherUnlock}
          disabled={!code.trim()}
          className="inline-flex items-center justify-center rounded-xl bg-[var(--accent-deep)] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[var(--accent)] disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          인증
        </button>
      </div>
      {voucherError && (
        <p className="text-sm text-[var(--danger)]">{voucherError}</p>
      )}
    </div>
  )
}

function GoogleMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden>
      <path
        fill="#FFC107"
        d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.2 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.7-.4-3.9z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 16.1 19 13 24 13c3.1 0 5.8 1.2 8 3l5.7-5.7C34.2 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.3 35.3 26.8 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.6 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.5l.1.1 6.2 5.2C39.2 36.9 44 32 44 24c0-1.3-.1-2.7-.4-3.9z"
      />
    </svg>
  )
}
