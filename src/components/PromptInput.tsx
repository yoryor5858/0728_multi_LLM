import { Send } from 'lucide-react'
import { PROMPT_EXAMPLES } from '../constants/promptExamples'

interface PromptInputProps {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  disabled?: boolean
  locked?: boolean
  placeholder?: string
}

export function PromptInput({
  value,
  onChange,
  onSubmit,
  disabled,
  locked,
  placeholder = '바이브코딩 입문자를 위해 OKF의 개요, 특징, 활용 방법을 설명해주겠어?',
}: PromptInputProps) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <label
          htmlFor="prompt"
          className="text-sm font-medium tracking-wide text-[var(--muted)] uppercase"
        >
          Prompt
        </label>
        {PROMPT_EXAMPLES.map((example) => {
          const selected = value === example.prompt
          return (
            <button
              key={example.id}
              type="button"
              disabled={disabled}
              title={example.prompt}
              onClick={() => onChange(example.prompt)}
              className={[
                'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium transition',
                selected
                  ? 'border-[var(--accent)] bg-sky-50 text-[var(--accent-deep)] shadow-[0_0_0_1px_var(--accent)]'
                  : 'border-[var(--line)] bg-white/80 text-[var(--muted)] hover:border-sky-300 hover:text-[var(--accent-deep)]',
                disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
              ].join(' ')}
            >
              {example.title}
            </button>
          )
        })}
      </div>
      <div className="relative">
        <textarea
          id="prompt"
          rows={4}
          value={value}
          disabled={disabled}
          placeholder={
            locked ? '바우처 인증 후 프롬프트를 입력할 수 있습니다.' : placeholder
          }
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
              e.preventDefault()
              if (!disabled) onSubmit()
            }
          }}
          className="w-full resize-y rounded-2xl border border-[var(--line)] bg-white/90 px-4 py-3 pr-14 text-base text-[var(--ink)] shadow-sm outline-none transition placeholder:text-slate-400 focus:border-[var(--accent)] focus:ring-2 focus:ring-sky-200 disabled:opacity-60"
        />
        <button
          type="button"
          onClick={onSubmit}
          disabled={disabled || !value.trim()}
          aria-label="Send prompt"
          className="absolute right-3 bottom-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-deep)] text-white transition hover:bg-[var(--accent)] disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          <Send size={18} />
        </button>
      </div>
      <p className="text-xs text-[var(--muted)]">
        {locked
          ? '바우처 코드를 인증하면 전송할 수 있습니다'
          : 'Ctrl/Cmd + Enter 로 전송'}
      </p>
    </div>
  )
}
