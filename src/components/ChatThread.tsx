import type { ChatMessage } from '../types/session'
import { formatElapsed, formatKrw, formatUsd } from '../utils/format'

interface ChatThreadProps {
  messages: ChatMessage[]
  loading?: boolean
  error?: string | null
}

export function ChatThread({ messages, loading, error }: ChatThreadProps) {
  if (!messages.length && !loading && !error) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--line)] bg-white/50 px-5 py-10 text-center text-[var(--muted)]">
        프롬프트를 입력하고 대화를 시작해 보세요.
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {messages.map((message) => {
        const isUser = message.role === 'user'
        return (
          <div
            key={message.id}
            className={['flex', isUser ? 'justify-end' : 'justify-start'].join(
              ' ',
            )}
          >
            <div
              className={[
                'max-w-[92%] rounded-2xl border px-4 py-3 shadow-sm sm:max-w-[80%]',
                isUser
                  ? 'border-sky-200 bg-sky-50 text-[var(--ink)]'
                  : 'border-[var(--line)] bg-white/90 text-slate-800',
              ].join(' ')}
            >
              <div className="mb-1 font-[family-name:var(--mono)] text-[10px] tracking-wide text-[var(--muted)] uppercase">
                {isUser ? 'You' : 'Assistant'}
                {message.model ? ` · ${message.model}` : ''}
              </div>
              <div className="whitespace-pre-wrap text-[15px] leading-relaxed">
                {message.content}
              </div>
              {!isUser &&
                (message.elapsed != null || message.estimatedCost != null) && (
                  <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-[family-name:var(--mono)] text-[11px] text-[var(--muted)]">
                    {message.elapsed != null && (
                      <span>{formatElapsed(message.elapsed)}</span>
                    )}
                    {message.inputTokens != null &&
                      message.outputTokens != null && (
                        <span>
                          {message.inputTokens}→{message.outputTokens} tok
                        </span>
                      )}
                    {message.estimatedCost != null && (
                      <span>
                        {formatUsd(message.estimatedCost)}{' '}
                        {formatKrw(message.estimatedCost)}
                      </span>
                    )}
                  </div>
                )}
            </div>
          </div>
        )
      })}

      {loading && (
        <div className="rounded-2xl border border-dashed border-sky-300 bg-sky-50/60 px-5 py-6 text-center text-[var(--muted)]">
          모델을 호출하는 중…
        </div>
      )}

      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-left text-red-700">
          {error}
        </div>
      )}
    </div>
  )
}
