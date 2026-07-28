import { ChevronDown, Settings2 } from 'lucide-react'
import { useState } from 'react'
import { modelsFor } from '../constants/models'
import type { ProviderId } from '../types'
import { PROVIDER_LABELS } from '../types'

interface GenerationSettingsProps {
  provider: ProviderId
  model: string
  systemInstruction: string
  temperature: number
  maxTokens: number
  disabled?: boolean
  onProviderChange: (provider: ProviderId) => void
  onModelChange: (model: string) => void
  onSystemInstructionChange: (value: string) => void
  onTemperatureChange: (value: number) => void
  onMaxTokensChange: (value: number) => void
  showProvider?: boolean
}

export function GenerationSettings({
  provider,
  model,
  systemInstruction,
  temperature,
  maxTokens,
  disabled,
  onProviderChange,
  onModelChange,
  onSystemInstructionChange,
  onTemperatureChange,
  onMaxTokensChange,
  showProvider = true,
}: GenerationSettingsProps) {
  const [open, setOpen] = useState(false)
  const models = modelsFor(provider)
  const summary = showProvider
    ? `${model} · temp ${temperature.toFixed(1)} · max ${maxTokens}`
    : `temp ${temperature.toFixed(1)} · max ${maxTokens}`

  return (
    <div className="rounded-2xl border border-[var(--line)] bg-white/70">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <span className="inline-flex items-center gap-2 text-sm font-medium text-[var(--ink)]">
          <Settings2 size={16} className="text-[var(--accent-deep)]" />
          Generation settings
          <span className="font-[family-name:var(--mono)] text-xs font-normal text-[var(--muted)]">
            {summary}
          </span>
        </span>
        <ChevronDown
          size={16}
          className={[
            'text-[var(--muted)] transition',
            open ? 'rotate-180' : '',
          ].join(' ')}
        />
      </button>

      {open && (
        <div className="space-y-4 border-t border-[var(--line)] px-4 py-4">
          {showProvider && (
            <label className="block space-y-1.5">
              <span className="text-xs font-medium tracking-wide text-[var(--muted)] uppercase">
                Provider
              </span>
              <select
                value={provider}
                disabled={disabled}
                onChange={(e) => onProviderChange(e.target.value as ProviderId)}
                className="w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-sky-200 disabled:opacity-60"
              >
                {(Object.keys(PROVIDER_LABELS) as ProviderId[]).map((id) => (
                  <option key={id} value={id}>
                    {PROVIDER_LABELS[id]}
                  </option>
                ))}
              </select>
            </label>
          )}

          {showProvider && (
            <label className="block space-y-1.5">
              <span className="text-xs font-medium tracking-wide text-[var(--muted)] uppercase">
                Model
              </span>
              <select
                value={model}
                disabled={disabled}
                onChange={(e) => onModelChange(e.target.value)}
                className="w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2 font-[family-name:var(--mono)] text-sm outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-sky-200 disabled:opacity-60"
              >
                {models.map((id) => (
                  <option key={id} value={id}>
                    {id}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="block space-y-1.5">
            <span className="text-xs font-medium tracking-wide text-[var(--muted)] uppercase">
              System instructions
            </span>
            <textarea
              rows={3}
              value={systemInstruction}
              disabled={disabled}
              placeholder="예: 당신은 기업 HR 업무비서입니다. 간결하고 실무적으로 답하세요."
              onChange={(e) => onSystemInstructionChange(e.target.value)}
              className="w-full resize-y rounded-xl border border-[var(--line)] bg-white px-3 py-2 text-sm outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-sky-200 disabled:opacity-60"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="flex items-center justify-between text-xs font-medium tracking-wide text-[var(--muted)] uppercase">
                Temperature
                <span className="font-[family-name:var(--mono)] normal-case">
                  {temperature.toFixed(1)}
                </span>
              </span>
              <input
                type="range"
                min={0}
                max={2}
                step={0.1}
                value={temperature}
                disabled={disabled}
                onChange={(e) => onTemperatureChange(Number(e.target.value))}
                className="w-full accent-[var(--accent-deep)] disabled:opacity-60"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium tracking-wide text-[var(--muted)] uppercase">
                Max tokens
              </span>
              <input
                type="number"
                min={16}
                max={8192}
                step={16}
                value={maxTokens}
                disabled={disabled}
                onChange={(e) =>
                  onMaxTokensChange(Number(e.target.value) || 1024)
                }
                className="w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2 font-[family-name:var(--mono)] text-sm outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-sky-200 disabled:opacity-60"
              />
            </label>
          </div>
        </div>
      )}
    </div>
  )
}
