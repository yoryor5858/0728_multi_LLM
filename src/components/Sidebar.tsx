import { Menu, MessageSquarePlus, PanelLeftClose, Trash2, X } from 'lucide-react'
import type { ChatSession } from '../types/session'
import { PROVIDER_LABELS } from '../types'

interface SidebarProps {
  open: boolean
  sessions: ChatSession[]
  activeSessionId: string
  onClose: () => void
  onSelect: (id: string) => void
  onCreate: () => void
  onDelete: (id: string) => void
}

export function Sidebar({
  open,
  sessions,
  activeSessionId,
  onClose,
  onSelect,
  onCreate,
  onDelete,
}: SidebarProps) {
  return (
    <>
      <div
        className={[
          'fixed inset-0 z-40 bg-slate-900/30 transition-opacity lg:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        ].join(' ')}
        onClick={onClose}
        aria-hidden={!open}
      />

      <aside
        className={[
          'fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-[var(--line)] bg-white/95 shadow-xl backdrop-blur-sm transition-transform lg:static lg:z-0 lg:shadow-none',
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
          open ? 'lg:w-[280px]' : 'lg:w-0 lg:overflow-hidden lg:border-0',
        ].join(' ')}
      >
        <div className="flex items-center justify-between gap-2 border-b border-[var(--line)] px-4 py-3">
          <div>
            <p className="font-[family-name:var(--mono)] text-[10px] tracking-[0.18em] text-[var(--accent-deep)] uppercase">
              Sessions
            </p>
            <h2 className="font-[family-name:var(--display)] text-lg font-semibold text-[var(--ink)]">
              채팅 목록
            </h2>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onCreate}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--accent-deep)] transition hover:bg-sky-50"
              aria-label="새 채팅"
              title="새 채팅"
            >
              <MessageSquarePlus size={18} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--muted)] transition hover:bg-slate-100 lg:hidden"
              aria-label="사이드바 닫기"
            >
              <X size={18} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="hidden h-9 w-9 items-center justify-center rounded-lg text-[var(--muted)] transition hover:bg-slate-100 lg:inline-flex"
              aria-label="사이드바 접기"
            >
              <PanelLeftClose size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          {sessions.map((session) => {
            const active = session.id === activeSessionId
            return (
              <div
                key={session.id}
                className={[
                  'group mb-1 flex items-start gap-1 rounded-xl border px-2 py-2 transition',
                  active
                    ? 'border-sky-200 bg-sky-50'
                    : 'border-transparent hover:border-[var(--line)] hover:bg-slate-50',
                ].join(' ')}
              >
                <button
                  type="button"
                  onClick={() => onSelect(session.id)}
                  className="min-w-0 flex-1 text-left"
                >
                  <div className="truncate text-sm font-medium text-[var(--ink)]">
                    {session.title}
                  </div>
                  <div className="mt-0.5 font-[family-name:var(--mono)] text-[11px] text-[var(--muted)]">
                    {PROVIDER_LABELS[session.provider]} · {session.messages.length} msgs
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(session.id)}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--muted)] opacity-0 transition group-hover:opacity-100 hover:bg-red-50 hover:text-red-600"
                  aria-label="세션 삭제"
                  title="삭제"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            )
          })}
        </div>
      </aside>
    </>
  )
}

interface SidebarToggleProps {
  onClick: () => void
}

export function SidebarToggle({ onClick }: SidebarToggleProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--line)] bg-white/80 text-[var(--ink)] shadow-sm transition hover:border-sky-300"
      aria-label="채팅 목록 열기"
      title="채팅 목록"
    >
      <Menu size={18} />
    </button>
  )
}
