import { useEffect, useRef, useState } from 'react'
import {
  formatRelativeTime,
  formatShortDate,
  type KanbanActivity,
  type KanbanTask,
} from '../../lib/kanban.ts'

type ActivityFeedProps = {
  items: KanbanActivity[]
}

export function ActivityFeed({ items }: ActivityFeedProps) {
  return (
    <section className="rounded-[22px] border border-[#DCE7FA] bg-white p-5 shadow-[0_14px_34px_rgba(16,42,86,0.05)] sm:p-6">
      <div className="mb-5 flex items-center justify-between border-b border-[#EDF3FF] pb-4">
        <div>
          <h2 className="text-lg font-bold tracking-[-0.02em] text-[#14213D]">Workspace Activity</h2>
          <p className="mt-0.5 text-[13.5px] text-[#52658A]">
            Chronological log of recent task and column changes in your workspace.
          </p>
        </div>
        <span className="rounded-full bg-[#EFF5FF] px-3 py-1 text-[12px] font-semibold text-[#2563EB]">
          {items.length} {items.length === 1 ? 'event' : 'events'}
        </span>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D3E1FA] bg-[#F8FAFF] px-6 py-12 text-center">
          <p className="text-sm font-semibold text-[#14213D]">No activity recorded yet</p>
          <p className="mt-1 text-[13px] text-[#64789E]">
            Create, edit, move, or duplicate a task and every update will appear here.
          </p>
        </div>
      ) : (
        <ol className="space-y-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-start gap-3.5 rounded-2xl border border-[#EEF4FF] bg-[#FBFDFF] px-4 py-3.5 transition hover:border-[#D6E4FB] hover:bg-[#F5F9FF]"
            >
              <ActionBadge action={item.action} />
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] leading-snug font-medium text-[#14213D]">{item.details}</p>
                <p className="mt-1 text-[11.5px] font-medium text-[#7386A8]">
                  {formatRelativeTime(item.createdAt)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

function ActionBadge({ action }: { action: string }) {
  const tone =
    action.includes('delete')
      ? 'bg-[#FEF2F2] text-[#DC2626] ring-[#FECACA]'
      : action.includes('move')
        ? 'bg-[#EFF6FF] text-[#2563EB] ring-[#BFDBFE]'
        : action.includes('create') || action.includes('duplicate')
          ? 'bg-[#ECFDF5] text-[#059669] ring-[#A7F3D0]'
          : 'bg-[#F3F7FF] text-[#102A56] ring-[#D6E3F8]'

  return (
    <span className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl ring-1 ${tone}`}>
      <span className="text-[11px] font-bold uppercase">{action.slice(0, 2)}</span>
    </span>
  )
}

type NotificationsPopoverProps = {
  overdueTasks: KanbanTask[]
  dueTodayTasks: KanbanTask[]
  recentActivity: KanbanActivity[]
  onSelectTask: (task: KanbanTask) => void
  onViewAllActivity: () => void
}

export function NotificationsPopover({
  overdueTasks,
  dueTodayTasks,
  recentActivity,
  onSelectTask,
  onViewAllActivity,
}: NotificationsPopoverProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const alertCount = overdueTasks.length + dueTodayTasks.length

  useEffect(() => {
    if (!open) return
    function onPointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false)
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        aria-label="Notifications"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="relative grid h-10 w-10 place-items-center rounded-xl border border-[#DCE7FA] bg-white text-[#334669] transition hover:border-[#93C5FD] hover:bg-[#F3F7FF] hover:text-[#102A56] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
      >
        <svg viewBox="0 0 20 20" className="h-[18px] w-[18px]" fill="none" aria-hidden="true">
          <path
            d="M15.2 13.5H4.8C5.6 12.6 6.1 11.4 6.1 10V8.2C6.1 6 7.8 4.2 10 4.2C12.2 4.2 13.9 6 13.9 8.2V10C13.9 11.4 14.4 12.6 15.2 13.5Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M8.4 15.8C8.8 16.5 9.3 16.9 10 16.9C10.7 16.9 11.2 16.5 11.6 15.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        {alertCount > 0 ? (
          <span className="absolute -top-1 -right-1 grid min-w-[18px] place-items-center rounded-full bg-[#2563EB] px-1 text-[10px] font-bold text-white ring-2 ring-white">
            {alertCount > 9 ? '9+' : alertCount}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="animate-nb-fade-up absolute right-0 z-30 mt-2.5 w-[330px] overflow-hidden rounded-2xl border border-[#DCE7FA] bg-white shadow-[0_22px_54px_rgba(16,42,86,0.16)] sm:w-[360px]">
          <div className="flex items-center justify-between border-b border-[#EDF3FF] px-4 py-3">
            <span className="text-[13.5px] font-bold text-[#14213D]">Notifications</span>
            <span className="rounded-full bg-[#EFF5FF] px-2 py-0.5 text-[11px] font-semibold text-[#2563EB]">
              {alertCount > 0 ? `${alertCount} attention` : 'All clear'}
            </span>
          </div>

          <div className="max-h-[360px] divide-y divide-[#F0F5FF] overflow-y-auto">
            {overdueTasks.map((task) => (
              <button
                key={`over-${task.id}`}
                type="button"
                onClick={() => {
                  setOpen(false)
                  onSelectTask(task)
                }}
                className="flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-[#FEF2F2]/60"
              >
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#DC2626]" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-[#14213D]">{task.title}</p>
                  <p className="mt-0.5 text-[11.5px] font-medium text-[#DC2626]">
                    Overdue · Due {task.dueDate ? formatShortDate(task.dueDate) : ''}
                  </p>
                </div>
              </button>
            ))}

            {dueTodayTasks.map((task) => (
              <button
                key={`today-${task.id}`}
                type="button"
                onClick={() => {
                  setOpen(false)
                  onSelectTask(task)
                }}
                className="flex w-full items-start gap-3 px-4 py-3 text-left transition hover:bg-[#FFFBEB]"
              >
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#F59E0B]" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-[#14213D]">{task.title}</p>
                  <p className="mt-0.5 text-[11.5px] font-medium text-[#B45309]">Due today</p>
                </div>
              </button>
            ))}

            {recentActivity.slice(0, 4).map((entry) => (
              <div key={entry.id} className="flex items-start gap-3 px-4 py-3">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[#60A5FA]" />
                <div className="min-w-0 flex-1">
                  <p className="text-[12.5px] leading-snug text-[#334669]">{entry.details}</p>
                  <p className="mt-0.5 text-[11px] text-[#7C8FB3]">{formatRelativeTime(entry.createdAt)}</p>
                </div>
              </div>
            ))}

            {overdueTasks.length === 0 && dueTodayTasks.length === 0 && recentActivity.length === 0 ? (
              <div className="px-4 py-8 text-center text-[13px] text-[#64789E]">
                No notifications yet. Deadlines and board updates appear here.
              </div>
            ) : null}
          </div>

          <div className="border-t border-[#EDF3FF] bg-[#F8FAFF] px-4 py-2.5 text-center">
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                onViewAllActivity()
              }}
              className="text-[12.5px] font-semibold text-[#2563EB] hover:text-[#102A56]"
            >
              View full activity history →
            </button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
