import { useState } from 'react'

type AuthKanbanVisualProps = {
  variant: 'login' | 'signup'
}

export function AuthKanbanVisual({ variant }: AuthKanbanVisualProps) {
  return variant === 'login' ? <LoginKanbanScene /> : <SignUpWorkflowScene />
}

const LOGIN_COLUMNS = [
  {
    id: 'todo',
    label: 'To Do',
    count: 3,
    dot: 'bg-[#60A5FA]',
    cards: [
      { id: 'c1', title: 'Audit Q4 metrics', tag: 'Strategy', meta: '2d' },
      { id: 'c2', title: 'Update API docs', tag: 'Docs', meta: '4d' },
    ],
  },
  {
    id: 'progress',
    label: 'In Progress',
    count: 2,
    dot: 'bg-[#2563EB]',
    cards: [
      { id: 'c3', title: 'Sprint board sync', tag: 'Core', meta: '78%', active: true },
      { id: 'c4', title: 'Team permissions', tag: 'Auth', meta: '45%' },
    ],
  },
  {
    id: 'done',
    label: 'Completed',
    count: 5,
    dot: 'bg-[#38BDF8]',
    cards: [
      { id: 'c5', title: 'Release v2.4', tag: 'Shipped', done: true },
      { id: 'c6', title: 'Design tokens', tag: 'UI', done: true },
    ],
  },
] as const

function LoginKanbanScene() {
  const [selectedColumn, setSelectedColumn] = useState<string>('progress')

  return (
    <div className="relative mx-auto w-full max-w-[540px] pt-11 pb-11 select-none">
      {/* Subtle ambient glow behind board */}
      <div
        className="pointer-events-none absolute inset-x-8 top-12 bottom-8 rounded-[28px] bg-[#2563EB]/25 blur-3xl animate-nb-pulse-glow"
        aria-hidden="true"
      />

      {/* Floating elevated card — Top Right (In Progress) */}
      <div className="animate-nb-float-slow absolute -top-2 -right-2 z-20 hidden w-[196px] rounded-2xl border border-[#60A5FA]/35 bg-[#123166]/95 p-3 shadow-[0_18px_40px_rgba(5,16,40,0.52),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-md transition duration-300 hover:border-[#60A5FA]/70 sm:block">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2563EB]/30 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#93C5FD] ring-1 ring-[#60A5FA]/30">
            <span className="h-1.5 w-1.5 rounded-full bg-[#60A5FA]" />
            In Progress
          </span>
          <span className="text-[10px] font-semibold text-white/65">78%</span>
        </div>
        <p className="mt-2 text-[12px] font-semibold text-white">Workspace sync engine</p>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-[78%] rounded-full bg-gradient-to-r from-[#2563EB] to-[#60A5FA]" />
        </div>
      </div>

      {/* Main Frosted Kanban Board Canvas */}
      <div className="relative z-10 overflow-hidden rounded-[22px] border border-white/14 bg-[#0D234A]/88 p-3.5 shadow-[0_26px_60px_rgba(4,14,34,0.55),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl xl:p-4">
        {/* Board top bar */}
        <div className="mb-3.5 flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#60A5FA]/60" />
            </div>
            <span className="text-[11.5px] font-semibold tracking-tight text-white/90">
              Kanban App · Sprint Board
            </span>
          </div>
          <span className="rounded-full border border-[#60A5FA]/25 bg-[#2563EB]/20 px-2.5 py-0.5 text-[10px] font-semibold text-[#BFDBFE] sm:mr-28">
            Sprint 14 · Live
          </span>
        </div>

        {/* Three Kanban Columns */}
        <div className="grid grid-cols-3 gap-2 xl:gap-2.5">
          {LOGIN_COLUMNS.map((column) => {
            const isHighlighted = selectedColumn === column.id
            return (
              <button
                key={column.id}
                type="button"
                onMouseEnter={() => setSelectedColumn(column.id)}
                onFocus={() => setSelectedColumn(column.id)}
                onClick={() => setSelectedColumn(column.id)}
                className={`group min-w-0 rounded-2xl border p-2 text-left transition-all duration-300 focus-visible:outline-2 focus-visible:outline-[#60A5FA] xl:p-2.5 ${
                  isHighlighted
                    ? 'border-[#60A5FA]/45 bg-[#15356B]/85 shadow-[0_12px_24px_rgba(12,34,74,0.38)]'
                    : 'border-white/8 bg-white/[0.035] hover:border-white/18 hover:bg-white/[0.06]'
                }`}
              >
                <div className="mb-2.5 flex items-center justify-between gap-1">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${column.dot}`} />
                    <span className="truncate text-[10px] font-semibold tracking-wide text-white/90 xl:text-[10.5px]">
                      {column.label}
                    </span>
                  </div>
                  <span className="shrink-0 rounded-md bg-white/8 px-1.5 py-0.5 text-[9.5px] font-semibold text-[#93C5FD]">
                    {column.count}
                  </span>
                </div>

                <div className="space-y-2">
                  {column.cards.map((card) => (
                    <div
                      key={card.id}
                      className={`rounded-xl border p-2.5 transition-transform duration-300 group-hover:-translate-y-0.5 ${
                        'active' in card && card.active
                          ? 'border-[#60A5FA]/50 bg-gradient-to-br from-[#2563EB]/45 to-[#1D4ED8]/25 shadow-[0_8px_18px_rgba(37,99,235,0.28)]'
                          : 'border-white/10 bg-[#0B1E40]/85'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[9px] font-semibold text-[#BFDBFE]">
                          {card.tag}
                        </span>
                        {'done' in card && card.done ? (
                          <span className="grid h-4 w-4 place-items-center rounded-full bg-[#38BDF8]/20 text-[#7DD3FC]">
                            <svg viewBox="0 0 16 16" className="h-2.5 w-2.5" fill="none" aria-hidden="true">
                              <path
                                d="M3.5 8.2L6.4 11L12.5 5"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </span>
                        ) : (
                          <span className="text-[9.5px] font-medium text-white/55">
                            {'meta' in card ? card.meta : ''}
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-[11px] leading-snug font-medium text-white/92">
                        {card.title}
                      </p>
                      <div className="mt-2 flex items-center gap-1" aria-hidden="true">
                        <span className="h-1 flex-1 rounded-full bg-white/10">
                          <span
                            className={`block h-full rounded-full ${
                              'done' in card && card.done
                                ? 'w-full bg-[#60A5FA]'
                                : 'active' in card && card.active
                                  ? 'w-3/4 bg-white'
                                  : 'w-2/5 bg-[#60A5FA]/55'
                            }`}
                          />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Floating elevated card — Bottom Left (Completed) */}
      <div className="animate-nb-float-delayed absolute -bottom-2 -left-2 z-20 hidden items-center gap-3 rounded-2xl border border-white/18 bg-[#123166]/95 px-3.5 py-2.5 shadow-[0_18px_38px_rgba(4,14,34,0.52),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-md transition duration-300 hover:border-[#60A5FA]/60 sm:flex">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#2563EB] to-[#60A5FA] text-white shadow-[0_6px_16px_rgba(37,99,235,0.45)]">
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
            <path
              d="M4.5 10.3L8.2 14L15.5 6.5"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <div>
          <div className="flex items-center gap-1.5">
            <span className="text-[11.5px] font-semibold text-white">Completed</span>
            <span className="text-[10px] text-[#93C5FD]">· Just now</span>
          </div>
          <p className="text-[11px] text-white/70">Design system shipped to prod</p>
        </div>
      </div>
    </div>
  )
}

const WORKFLOW_STAGES = [
  {
    id: 'plan',
    step: '01',
    stage: 'Planning',
    title: 'Capture & prioritize',
    detail: 'Scope milestones & assign owners',
    badge: 'To Do',
    progress: 'w-1/3',
  },
  {
    id: 'build',
    step: '02',
    stage: 'In Progress',
    title: 'Move work with clarity',
    detail: 'Focused sprints & live status updates',
    badge: 'Active',
    progress: 'w-2/3',
  },
  {
    id: 'ship',
    step: '03',
    stage: 'Completed',
    title: 'Deliver every milestone',
    detail: 'Track velocity & celebrate wins',
    badge: 'Done',
    progress: 'w-full',
  },
] as const

function SignUpWorkflowScene() {
  const [activeStage, setActiveStage] = useState<string>('build')

  return (
    <div className="relative mx-auto w-full max-w-[540px] pt-4 pb-12 select-none">
      {/* Ambient blue light halo */}
      <div
        className="pointer-events-none absolute inset-x-10 top-8 bottom-8 rounded-full bg-[#2563EB]/25 blur-3xl animate-nb-pulse-glow"
        aria-hidden="true"
      />

      {/* Main workflow canvas */}
      <div className="relative z-10 overflow-hidden rounded-[22px] border border-white/14 bg-[#0D234A]/88 p-5 shadow-[0_26px_60px_rgba(4,14,34,0.55),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl">
        {/* Top workflow header */}
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-[10.5px] font-semibold tracking-[0.14em] text-[#93C5FD] uppercase">
              Kanban App Workflow
            </p>
            <p className="mt-0.5 text-[13px] font-semibold text-white">From first idea to shipped launch</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#60A5FA]/30 bg-[#2563EB]/25 px-2.5 py-1 text-[10px] font-semibold text-[#DBEAFE]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#60A5FA]" />
            3-Stage Flow
          </span>
        </div>

        {/* Animated flow connector ribbon */}
        <div className="relative mb-3 px-6" aria-hidden="true">
          <svg viewBox="0 0 420 26" className="h-6 w-full overflow-visible" fill="none">
            <path
              d="M12 13 H408"
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M12 13 H408"
              stroke="url(#nbFlowGrad)"
              strokeWidth="2.5"
              strokeLinecap="round"
              className="animate-nb-flow-dash"
            />
            <circle cx="16" cy="13" r="5" fill="#102A56" stroke="#60A5FA" strokeWidth="2.2" />
            <circle cx="210" cy="13" r="6" fill="#2563EB" stroke="#BFDBFE" strokeWidth="2.2" />
            <circle cx="404" cy="13" r="5" fill="#60A5FA" stroke="#FFFFFF" strokeWidth="2" />
            <defs>
              <linearGradient id="nbFlowGrad" x1="12" y1="13" x2="408" y2="13" gradientUnits="userSpaceOnUse">
                <stop stopColor="#60A5FA" />
                <stop offset="0.5" stopColor="#2563EB" />
                <stop offset="1" stopColor="#93C5FD" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        {/* 3 Progressive Kanban Stage Cards */}
        <div className="grid grid-cols-3 gap-2 xl:gap-2.5">
          {WORKFLOW_STAGES.map((item) => {
            const isActive = activeStage === item.id
            return (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setActiveStage(item.id)}
                onFocus={() => setActiveStage(item.id)}
                onClick={() => setActiveStage(item.id)}
                className={`group flex min-w-0 flex-col justify-between rounded-2xl border p-2.5 text-left transition-all duration-300 focus-visible:outline-2 focus-visible:outline-[#60A5FA] xl:p-3 ${
                  isActive
                    ? '-translate-y-1 border-[#60A5FA]/55 bg-gradient-to-b from-[#1A3F7F]/95 to-[#122E60]/95 shadow-[0_14px_28px_rgba(37,99,235,0.32)]'
                    : 'border-white/10 bg-white/[0.04] hover:border-white/22 hover:bg-white/[0.07]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-bold tracking-wider text-[#60A5FA]">{item.step}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[9.5px] font-semibold ${
                        isActive
                          ? 'bg-[#2563EB] text-white shadow-[0_4px_12px_rgba(37,99,235,0.45)]'
                          : 'bg-white/10 text-[#BFDBFE]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  </div>
                  <p className="mt-2.5 text-[11.5px] font-semibold text-white">{item.stage}</p>
                  <p className="mt-1 text-[10.5px] leading-relaxed text-white/68">{item.detail}</p>
                </div>

                <div className="mt-3.5">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${item.progress} ${
                        isActive
                          ? 'bg-gradient-to-r from-[#2563EB] via-[#60A5FA] to-white'
                          : 'bg-[#60A5FA]/55'
                      }`}
                    />
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Floating Momentum Pill — Bottom Right */}
      <div className="animate-nb-float-slow absolute -right-2 -bottom-2 z-20 hidden items-center gap-3 rounded-2xl border border-[#60A5FA]/35 bg-[#123166]/95 px-4 py-2.5 shadow-[0_18px_38px_rgba(4,14,34,0.52),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-md sm:flex">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[#2563EB]/30 text-[#93C5FD] ring-1 ring-[#60A5FA]/40">
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
            <path
              d="M3.5 13.5L8 9L11 12L16.5 6.5M16.5 6.5H12.5M16.5 6.5V10.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <div>
          <p className="text-[11.5px] font-semibold text-white">Ready in seconds</p>
          <p className="text-[10.5px] text-[#93C5FD]">Your workspace syncs automatically</p>
        </div>
      </div>
    </div>
  )
}
