type StatFilter = 'all' | 'overdue' | 'pending' | 'completed'

type DashboardStatsProps = {
  total: number
  completed: number
  pending: number
  overdue: number
  activeFilter: StatFilter
  onSelectFilter: (filter: StatFilter) => void
}

export function DashboardStats({
  total,
  completed,
  pending,
  overdue,
  activeFilter,
  onSelectFilter,
}: DashboardStatsProps) {
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0

  return (
    <section aria-label="Workspace statistics" className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
      <StatCard
        label="Total Tasks"
        value={total}
        subtext={total === 1 ? '1 task in workspace' : `${total} tasks in workspace`}
        active={activeFilter === 'all'}
        onClick={() => onSelectFilter('all')}
        iconBg="bg-[#EFF5FF] text-[#2563EB]"
        icon={
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
            <rect x="3" y="3.5" width="4" height="13" rx="1.2" stroke="currentColor" strokeWidth="1.6" />
            <rect x="8.25" y="3.5" width="4" height="9" rx="1.2" stroke="currentColor" strokeWidth="1.6" />
            <rect x="13.5" y="3.5" width="4" height="11" rx="1.2" stroke="currentColor" strokeWidth="1.6" />
          </svg>
        }
      />

      <StatCard
        label="Completed"
        value={completed}
        subtext={`${completionRate}% completion rate`}
        active={activeFilter === 'completed'}
        onClick={() => onSelectFilter(activeFilter === 'completed' ? 'all' : 'completed')}
        iconBg="bg-[#ECFDF5] text-[#059669]"
        progress={completionRate}
        icon={
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
            <circle cx="10" cy="10" r="7.25" stroke="currentColor" strokeWidth="1.6" />
            <path
              d="M6.8 10.2L9 12.4L13.5 7.8"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        }
      />

      <StatCard
        label="Pending"
        value={pending}
        subtext={pending === 0 ? 'All tasks wrapped up' : 'Active across columns'}
        active={activeFilter === 'pending'}
        onClick={() => onSelectFilter(activeFilter === 'pending' ? 'all' : 'pending')}
        iconBg="bg-[#EFF6FF] text-[#1D4ED8]"
        icon={
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
            <circle cx="10" cy="10" r="7.25" stroke="currentColor" strokeWidth="1.6" />
            <path d="M10 6.2V10.2L12.8 12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        }
      />

      <StatCard
        label="Overdue"
        value={overdue}
        subtext={overdue === 0 ? 'Everything on schedule' : 'Past due deadline'}
        active={activeFilter === 'overdue'}
        onClick={() => onSelectFilter(activeFilter === 'overdue' ? 'all' : 'overdue')}
        iconBg={overdue > 0 ? 'bg-[#FEF2F2] text-[#DC2626]' : 'bg-[#F3F7FF] text-[#64789E]'}
        alert={overdue > 0}
        icon={
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
            <path
              d="M10 3.2L17.2 15.8H2.8L10 3.2Z"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path d="M10 8V11.2M10 13.7H10.01" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          </svg>
        }
      />
    </section>
  )
}

type StatCardProps = {
  label: string
  value: number
  subtext: string
  active: boolean
  onClick: () => void
  iconBg: string
  icon: React.ReactNode
  progress?: number
  alert?: boolean
}

function StatCard({ label, value, subtext, active, onClick, iconBg, icon, progress, alert }: StatCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex flex-col justify-between rounded-2xl border bg-white p-4 text-left transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] sm:p-5 ${
        active
          ? 'border-[#2563EB] shadow-[0_14px_32px_rgba(37,99,235,0.14)] ring-2 ring-[#2563EB]/15'
          : 'border-[#DCE7FA] shadow-[0_10px_28px_rgba(16,42,86,0.045)] hover:border-[#93C5FD] hover:shadow-[0_14px_30px_rgba(16,42,86,0.08)]'
      }`}
    >
      <div className="flex w-full items-center justify-between gap-2">
        <span className="text-[12.5px] font-semibold tracking-wide text-[#52658A]">{label}</span>
        <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl ${iconBg}`}>{icon}</span>
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-2">
        <span
          className={`text-[1.85rem] leading-none font-bold tracking-[-0.03em] ${
            alert ? 'text-[#DC2626]' : 'text-[#14213D]'
          }`}
        >
          {value}
        </span>
        {progress !== undefined ? (
          <span className="rounded-full bg-[#EFF6FF] px-2 py-0.5 text-[11px] font-semibold text-[#2563EB]">
            {progress}%
          </span>
        ) : null}
      </div>

      {progress !== undefined ? (
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#EDF3FF]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#60A5FA] transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      ) : (
        <p className="mt-2.5 truncate text-[12px] font-medium text-[#6C7FA3]">{subtext}</p>
      )}
    </button>
  )
}
