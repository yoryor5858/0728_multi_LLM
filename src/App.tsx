import { useMemo, useState } from 'react'
import { GitCompareArrows, MessageSquare, MessageSquarePlus } from 'lucide-react'
import { AuthGate } from './components/AuthGate'
import { ChatThread } from './components/ChatThread'
import { CompareView } from './components/CompareView'
import { GenerationSettings } from './components/GenerationSettings'
import { PromptInput } from './components/PromptInput'
import { Sidebar, SidebarToggle } from './components/Sidebar'
import { useChatSessions } from './hooks/useChatSessions'
import { useFirebaseAuth } from './hooks/useFirebaseAuth'
import {
  chat,
  clearStoredVoucher,
  compare,
  getStoredVoucher,
  isExpectedVoucher,
  storeVoucher,
} from './services/api'
import {
  getRemainingFreeChats,
  incrementChatUsage,
  isFreeQuotaExceeded,
} from './services/chatUsage'
import type { CompareItem } from './types'
import {
  DEFAULT_MAX_TOKENS,
  DEFAULT_SYSTEM_INSTRUCTION,
  DEFAULT_TEMPERATURE,
} from './types/session'

type Mode = 'chat' | 'compare'

export default function App() {
  const [mode, setMode] = useState<Mode>('chat')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [prompt, setPrompt] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [compareItems, setCompareItems] = useState<CompareItem[] | null>(null)
  const [comparePrompt, setComparePrompt] = useState('')
  const [compareSystem, setCompareSystem] = useState(DEFAULT_SYSTEM_INSTRUCTION)
  const [compareTemperature, setCompareTemperature] =
    useState(DEFAULT_TEMPERATURE)
  const [compareMaxTokens, setCompareMaxTokens] = useState(DEFAULT_MAX_TOKENS)
  const [voucherUnlocked, setVoucherUnlocked] = useState(() => {
    const stored = getStoredVoucher()
    return Boolean(stored && isExpectedVoucher(stored))
  })
  const [usageTick, setUsageTick] = useState(0)

  const {
    user,
    ready: authReady,
    error: googleError,
    configured: firebaseConfigured,
    signInWithGoogle,
    logOut,
  } = useFirebaseAuth()

  const quotaExceeded = useMemo(
    () => isFreeQuotaExceeded(user?.uid),
    [user?.uid, usageTick],
  )
  const remainingFreeChats = useMemo(
    () => getRemainingFreeChats(user?.uid),
    [user?.uid, usageTick],
  )
  const unlocked = Boolean(user) && (!quotaExceeded || voucherUnlocked)

  const {
    sessions,
    activeSessionId,
    activeSession,
    createSession,
    selectSession,
    deleteSession,
    updateActiveSession,
    setProvider,
    appendTurn,
  } = useChatSessions()

  const historyMessages = useMemo(
    () =>
      (activeSession?.messages ?? []).map((m) => ({
        role: m.role,
        content: m.content,
      })),
    [activeSession?.messages],
  )

  function handleUnlock(code: string) {
    if (!isExpectedVoucher(code)) return false
    storeVoucher(code.trim())
    setVoucherUnlocked(true)
    setError(null)
    return true
  }

  function handleLock() {
    clearStoredVoucher()
    setVoucherUnlocked(false)
  }

  async function handleSubmit() {
    const trimmed = prompt.trim()
    if (!trimmed || loading || !unlocked) return

    setLoading(true)
    setError(null)

    try {
      if (mode === 'chat') {
        if (!activeSession) return
        const result = await chat(activeSession.provider, trimmed, {
          model: activeSession.model,
          systemInstruction: activeSession.systemInstruction,
          temperature: activeSession.temperature,
          maxTokens: activeSession.maxTokens,
          messages: historyMessages,
        })
        appendTurn(trimmed, {
          content: result.response,
          elapsed: result.elapsed,
          inputTokens: result.inputTokens,
          outputTokens: result.outputTokens,
          estimatedCost: result.estimatedCost,
          model: result.model,
        })
        if (user) {
          incrementChatUsage(user.uid)
          setUsageTick((n) => n + 1)
        }
        setPrompt('')
      } else {
        const items = await compare(trimmed, {
          systemInstruction: compareSystem,
          temperature: compareTemperature,
          maxTokens: compareMaxTokens,
        })
        setCompareItems(items)
        setComparePrompt(trimmed)
        if (user) {
          incrementChatUsage(user.uid)
          setUsageTick((n) => n + 1)
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-svh">
      <Sidebar
        open={sidebarOpen}
        sessions={sessions}
        activeSessionId={activeSessionId}
        onClose={() => setSidebarOpen(false)}
        onSelect={selectSession}
        onCreate={() => {
          createSession()
          setMode('chat')
          setError(null)
          setPrompt('')
        }}
        onDelete={deleteSession}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 py-6 sm:px-6 sm:py-10">
          <header className="mb-6 text-left">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              {!sidebarOpen && (
                <SidebarToggle onClick={() => setSidebarOpen(true)} />
              )}
              <button
                type="button"
                onClick={() => {
                  createSession()
                  setMode('chat')
                  setError(null)
                  setPrompt('')
                  setSidebarOpen(true)
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--line)] bg-white/80 px-3 py-2 text-sm font-medium text-[var(--ink)] shadow-sm transition hover:border-sky-300"
              >
                <MessageSquarePlus size={16} />
                새 채팅
              </button>
            </div>
            <p className="mb-2 font-[family-name:var(--mono)] text-xs tracking-[0.2em] text-[var(--accent-deep)] uppercase">
              KPC · AI Gateway Lab
            </p>
            <h1 className="font-[family-name:var(--display)] text-4xl font-bold tracking-tight text-[var(--ink)] sm:text-5xl">
              Multi LLM Router
            </h1>
            <p className="mt-3 max-w-2xl text-base text-[var(--muted)] sm:text-lg">
              GPT, Gemini, Claude, Perplexity를 하나의 게이트웨이에서 호출하고
              속도·비용·품질을 비교합니다.
            </p>
          </header>

          <div className="mb-6 inline-flex w-fit rounded-xl border border-[var(--line)] bg-white/80 p-1 shadow-sm">
            <button
              type="button"
              onClick={() => {
                setMode('chat')
                setError(null)
              }}
              className={[
                'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition',
                mode === 'chat'
                  ? 'bg-[var(--accent-deep)] text-white'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]',
              ].join(' ')}
            >
              <MessageSquare size={16} />
              Chat
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('compare')
                setError(null)
              }}
              className={[
                'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition',
                mode === 'compare'
                  ? 'bg-[var(--accent-deep)] text-white'
                  : 'text-[var(--muted)] hover:text-[var(--ink)]',
              ].join(' ')}
            >
              <GitCompareArrows size={16} />
              Compare
            </button>
          </div>

          <main className="space-y-6 rounded-[28px] border border-white/70 bg-white/55 p-5 shadow-[0_20px_60px_-40px_rgba(3,105,161,0.45)] backdrop-blur-sm sm:p-8">
            <AuthGate
              user={user}
              voucherUnlocked={voucherUnlocked}
              remainingFreeChats={remainingFreeChats}
              quotaExceeded={quotaExceeded}
              authReady={authReady}
              firebaseConfigured={firebaseConfigured}
              googleError={googleError}
              onGoogleSignIn={signInWithGoogle}
              onGoogleSignOut={logOut}
              onVoucherUnlock={handleUnlock}
              onVoucherLock={handleLock}
            />

            {mode === 'chat' && activeSession ? (
              <GenerationSettings
                provider={activeSession.provider}
                model={activeSession.model}
                systemInstruction={activeSession.systemInstruction}
                temperature={activeSession.temperature}
                maxTokens={activeSession.maxTokens}
                disabled={loading || !unlocked}
                onProviderChange={setProvider}
                onModelChange={(model) => updateActiveSession({ model })}
                onSystemInstructionChange={(systemInstruction) =>
                  updateActiveSession({ systemInstruction })
                }
                onTemperatureChange={(temperature) =>
                  updateActiveSession({ temperature })
                }
                onMaxTokensChange={(maxTokens) =>
                  updateActiveSession({ maxTokens })
                }
              />
            ) : (
              <GenerationSettings
                provider="gpt"
                model="gpt-4o-mini"
                systemInstruction={compareSystem}
                temperature={compareTemperature}
                maxTokens={compareMaxTokens}
                disabled={loading || !unlocked}
                showProvider={false}
                onProviderChange={() => {}}
                onModelChange={() => {}}
                onSystemInstructionChange={setCompareSystem}
                onTemperatureChange={setCompareTemperature}
                onMaxTokensChange={setCompareMaxTokens}
              />
            )}

            <PromptInput
              value={prompt}
              onChange={setPrompt}
              onSubmit={handleSubmit}
              disabled={loading || !unlocked}
              locked={!user || !unlocked}
            />

            {mode === 'chat' ? (
              <ChatThread
                messages={activeSession?.messages ?? []}
                loading={loading}
                error={error}
              />
            ) : (
              <CompareView
                prompt={comparePrompt}
                items={compareItems}
                loading={loading}
                error={error}
              />
            )}
          </main>

          <footer className="mt-8 space-y-1.5 text-center text-xs text-[var(--muted)]">
            <p>
              API keys stay on the server · USD × 1400 ≈ KRW · Sessions in
              localStorage · Auth: Google + voucher after 3 chats
            </p>
            <p>
              Developed by JUN ·{' '}
              <a
                href="https://nextplatform.net"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[var(--line)] underline-offset-2 transition hover:text-[var(--accent-deep)] hover:decoration-[var(--accent)]"
              >
                NextPlatform
              </a>{' '}
              | React · Vite · TypeScript · Vercel
            </p>
            <p>
              Built with Cursor · Claude Code · Codex · ChatGPT | Version 1.2.0
              · © 2026
            </p>
          </footer>
        </div>
      </div>
    </div>
  )
}
