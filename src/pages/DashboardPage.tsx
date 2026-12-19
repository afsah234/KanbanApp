import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthBrandLogo } from '../components/auth/AuthBrandLogo.tsx'
import { AuthAlert } from '../components/auth/AuthFormControls.tsx'
import { ActivityFeed, NotificationsPopover } from '../components/dashboard/ActivityFeed.tsx'
import { CreateColumnModal, DeleteColumnModal } from '../components/dashboard/ColumnModal.tsx'
import { DashboardStats } from '../components/dashboard/DashboardStats.tsx'
import { KanbanBoard } from '../components/dashboard/KanbanBoard.tsx'
import { TaskListView } from '../components/dashboard/TaskListView.tsx'
import { TaskModal } from '../components/dashboard/TaskModal.tsx'
import { UserMenu } from '../components/dashboard/UserMenu.tsx'
import { useAuth } from '../context/AuthContext.tsx'
import {
  createActivityEntry,
  getTodayIsoDate,
  isTaskDueToday,
  isTaskOverdue,
  loadWorkspace,
  PRIORITY_WEIGHT,
  saveWorkspace,
  type KanbanColumn,
  type KanbanTask,
  type TaskFormValues,
  type TaskPriority,
  type WorkspaceState,
} from '../lib/kanban.ts'
import { greeting } from '../lib/user.ts'

type ActiveView = 'board' | 'list' | 'activity'
type StatFilter = 'all' | 'overdue' | 'pending' | 'completed'
type DueFilter = 'all' | 'overdue' | 'today' | 'upcoming' | 'none'
type SortOption = 'manual' | 'due_asc' | 'priority_desc' | 'newest' | 'title_asc'

export function DashboardPage() {
  const { session, profile, signOut } = useAuth()
  const navigate = useNavigate()

  const userId = session?.user.id ?? ''
  const fullName = profile?.fullName || 'Member'
  const email = session?.user.email || profile?.email || ''
  const firstName = fullName.split(' ')[0] || fullName

  // Layout & navigation state
  const [activeView, setActiveView] = useState<ActiveView>('board')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [logoutPending, setLogoutPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  // Per-user local workspace state (columns, tasks, activity)
  const [workspace, setWorkspace] = useState<WorkspaceState>(() =>
    userId ? loadWorkspace(userId) : { columns: [], tasks: [], activity: [] },
  )

  const { columns, tasks, activity } = workspace

  // Search, filter & sort state
  const [search, setSearch] = useState('')
  const [statFilter, setStatFilter] = useState<StatFilter>('all')
  const [priorityFilter, setPriorityFilter] = useState<'all' | TaskPriority>('all')
  const [labelFilter, setLabelFilter] = useState<string>('all')
  const [dueFilter, setDueFilter] = useState<DueFilter>('all')
  const [sortBy, setSortBy] = useState<SortOption>('manual')

  // Modal state
  const [taskModalState, setTaskModalState] = useState<{
    open: boolean
    mode: 'create' | 'edit'
    task: KanbanTask | null
    defaultColumnId: string
  }>({ open: false, mode: 'create', task: null, defaultColumnId: '' })
  const [createColumnOpen, setCreateColumnOpen] = useState(false)
  const [deletingColumn, setDeletingColumn] = useState<KanbanColumn | null>(null)

  const toastTimerRef = useRef<number | null>(null)

  const showToast = useCallback((message: string) => {
    setToast(message)
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3000)
  }, [])

  // Persist workspace to localStorage whenever it changes
  useEffect(() => {
    if (!userId) return
    saveWorkspace(userId, workspace)
  }, [userId, workspace])

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
    }
  }, [])

  const completedColumnIds = useMemo(
    () => new Set(columns.filter((col) => col.isCompleted).map((col) => col.id)),
    [columns],
  )

  const columnTitleMap = useMemo(() => new Map(columns.map((col) => [col.id, col.title])), [columns])

  const stats = useMemo(() => {
    const total = tasks.length
    const completed = tasks.filter((task) => completedColumnIds.has(task.columnId)).length
    const pending = total - completed
    const overdueTasks = tasks.filter((task) => isTaskOverdue(task, completedColumnIds))
    const dueTodayTasks = tasks.filter((task) => isTaskDueToday(task, completedColumnIds))
    return {
      total,
      completed,
      pending,
      overdue: overdueTasks.length,
      overdueTasks,
      dueTodayTasks,
    }
  }, [tasks, completedColumnIds])

  const availableLabels = useMemo(() => {
    const set = new Set<string>()
    for (const task of tasks) {
      for (const label of task.labels) set.add(label)
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [tasks])

  const hasActiveFilters =
    search.trim().length > 0 ||
    statFilter !== 'all' ||
    priorityFilter !== 'all' ||
    labelFilter !== 'all' ||
    dueFilter !== 'all'

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase()
    const today = getTodayIsoDate()

    const list = tasks.filter((task) => {
      const completed = completedColumnIds.has(task.columnId)
      const overdue = isTaskOverdue(task, completedColumnIds)
      const dueToday = isTaskDueToday(task, completedColumnIds)

      if (statFilter === 'completed' && !completed) return false
      if (statFilter === 'pending' && completed) return false
      if (statFilter === 'overdue' && !overdue) return false

      if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false
      if (labelFilter !== 'all' && !task.labels.includes(labelFilter)) return false

      if (dueFilter === 'overdue' && !overdue) return false
      if (dueFilter === 'today' && !dueToday) return false
      if (dueFilter === 'upcoming' && (!task.dueDate || task.dueDate <= today || completed)) return false
      if (dueFilter === 'none' && task.dueDate !== null) return false

      if (query) {
        const haystack = [task.title, task.description, task.assignee, task.priority, ...task.labels]
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(query)) return false
      }

      return true
    })

    const sorted = [...list]
    sorted.sort((a, b) => {
      if (sortBy === 'due_asc') {
        if (!a.dueDate && !b.dueDate) return a.position - b.position
        if (!a.dueDate) return 1
        if (!b.dueDate) return -1
        return a.dueDate.localeCompare(b.dueDate)
      }
      if (sortBy === 'priority_desc') {
        const diff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority]
        return diff !== 0 ? diff : a.position - b.position
      }
      if (sortBy === 'newest') {
        return b.createdAt.localeCompare(a.createdAt)
      }
      if (sortBy === 'title_asc') {
        return a.title.localeCompare(b.title)
      }
      return a.position - b.position || a.createdAt.localeCompare(b.createdAt)
    })

    return sorted
  }, [tasks, search, statFilter, priorityFilter, labelFilter, dueFilter, sortBy, completedColumnIds])

  const tasksByColumn = useMemo(() => {
    const map = new Map<string, KanbanTask[]>()
    for (const col of columns) map.set(col.id, [])
    for (const task of filteredTasks) {
      const bucket = map.get(task.columnId)
      if (bucket) bucket.push(task)
    }
    return map
  }, [columns, filteredTasks])

  if (!session) return null

  function resetFilters() {
    setSearch('')
    setStatFilter('all')
    setPriorityFilter('all')
    setLabelFilter('all')
    setDueFilter('all')
    setSortBy('manual')
  }

  async function handleLogout() {
    setLogoutPending(true)
    const message = await signOut()
    setLogoutPending(false)
    if (message) {
      setError(message)
      return
    }
    navigate('/login', { replace: true })
  }

  async function handleCreateTask(values: TaskFormValues) {
    const now = new Date().toISOString()
    const colTasks = tasks.filter((t) => t.columnId === values.columnId)
    const nextPosition = colTasks.length > 0 ? Math.max(...colTasks.map((t) => t.position)) + 1 : 0
    const isCompletedCol = completedColumnIds.has(values.columnId)

    const nextTask: KanbanTask = {
      id: crypto.randomUUID(),
      userId,
      columnId: values.columnId,
      title: values.title.trim(),
      description: values.description.trim(),
      priority: values.priority,
      dueDate: values.dueDate || null,
      labels: values.labels,
      assignee: values.assignee.trim(),
      position: nextPosition,
      completedAt: isCompletedCol ? now : null,
      createdAt: now,
      updatedAt: now,
    }

    const colName = columnTitleMap.get(nextTask.columnId) ?? 'board'
    const entry = createActivityEntry(userId, 'task_created', `Created task "${nextTask.title}" in ${colName}`, nextTask.id)

    setWorkspace((current) => ({
      ...current,
      tasks: [...current.tasks, nextTask],
      activity: [entry, ...current.activity].slice(0, 50),
    }))
    setTaskModalState((prev) => ({ ...prev, open: false }))
    showToast(`Created "${nextTask.title}"`)
  }

  async function handleQuickAddTask(columnId: string, title: string) {
    await handleCreateTask({
      title,
      description: '',
      columnId,
      priority: 'medium',
      dueDate: null,
      labels: [],
      assignee: '',
    })
  }

  async function handleUpdateTask(values: TaskFormValues) {
    const target = taskModalState.task
    if (!target) return

    const now = new Date().toISOString()
    const isCompletedCol = completedColumnIds.has(values.columnId)
    const nextCompletedAt = isCompletedCol ? target.completedAt ?? now : null
    const moved = target.columnId !== values.columnId
    const targetColName = columnTitleMap.get(values.columnId) ?? 'column'

    const updatedTask: KanbanTask = {
      ...target,
      columnId: values.columnId,
      title: values.title.trim(),
      description: values.description.trim(),
      priority: values.priority,
      dueDate: values.dueDate || null,
      labels: values.labels,
      assignee: values.assignee.trim(),
      completedAt: nextCompletedAt,
      updatedAt: now,
    }

    const entry = createActivityEntry(
      userId,
      moved ? 'task_moved' : 'task_updated',
      moved
        ? `Updated & moved "${updatedTask.title}" to ${targetColName}`
        : `Updated task "${updatedTask.title}"`,
      updatedTask.id,
    )

    setWorkspace((current) => ({
      ...current,
      tasks: current.tasks.map((item) => (item.id === updatedTask.id ? updatedTask : item)),
      activity: [entry, ...current.activity].slice(0, 50),
    }))
    setTaskModalState((prev) => ({ ...prev, open: false }))
    showToast(`Saved changes to "${updatedTask.title}"`)
  }

  async function handleDuplicateTask(task: KanbanTask) {
    const now = new Date().toISOString()
    const colTasks = tasks.filter((t) => t.columnId === task.columnId)
    const nextPosition = colTasks.length > 0 ? Math.max(...colTasks.map((t) => t.position)) + 1 : 0
    const isCompletedCol = completedColumnIds.has(task.columnId)

    const duplicated: KanbanTask = {
      ...task,
      id: crypto.randomUUID(),
      title: `${task.title} (Copy)`.slice(0, 160),
      labels: [...task.labels],
      position: nextPosition,
      completedAt: isCompletedCol ? now : null,
      createdAt: now,
      updatedAt: now,
    }

    const entry = createActivityEntry(userId, 'task_duplicated', `Duplicated task "${task.title}"`, duplicated.id)

    setWorkspace((current) => ({
      ...current,
      tasks: [...current.tasks, duplicated],
      activity: [entry, ...current.activity].slice(0, 50),
    }))
    setTaskModalState((prev) => ({ ...prev, open: false }))
    showToast(`Duplicated "${task.title}"`)
  }

  async function handleDeleteTask(task: KanbanTask) {
    const entry = createActivityEntry(userId, 'task_deleted', `Deleted task "${task.title}"`, null)

    setWorkspace((current) => ({
      ...current,
      tasks: current.tasks.filter((item) => item.id !== task.id),
      activity: [entry, ...current.activity].slice(0, 50),
    }))
    setTaskModalState((prev) => ({ ...prev, open: false }))
    showToast(`Deleted "${task.title}"`)
  }

  async function handleMoveTask(taskId: string, targetColumnId: string, beforeTaskId: string | null = null) {
    const movingTask = tasks.find((t) => t.id === taskId)
    if (!movingTask) return

    const sourceColumnId = movingTask.columnId
    const now = new Date().toISOString()
    const targetIsCompleted = completedColumnIds.has(targetColumnId)
    const nextCompletedAt = targetIsCompleted ? movingTask.completedAt ?? now : null

    const targetList = tasks
      .filter((t) => t.columnId === targetColumnId && t.id !== taskId)
      .sort((a, b) => a.position - b.position)

    let insertIndex = targetList.length
    if (beforeTaskId) {
      const idx = targetList.findIndex((t) => t.id === beforeTaskId)
      if (idx !== -1) insertIndex = idx
    }

    const updatedMoving: KanbanTask = {
      ...movingTask,
      columnId: targetColumnId,
      completedAt: nextCompletedAt,
      updatedAt: now,
    }
    targetList.splice(insertIndex, 0, updatedMoving)

    const reindexedTarget = targetList.map((t, index) => ({ ...t, position: index }))
    const reindexedSource =
      sourceColumnId === targetColumnId
        ? []
        : tasks
            .filter((t) => t.columnId === sourceColumnId && t.id !== taskId)
            .sort((a, b) => a.position - b.position)
            .map((t, index) => ({ ...t, position: index }))

    const changedMap = new Map<string, KanbanTask>()
    for (const item of reindexedTarget) changedMap.set(item.id, item)
    for (const item of reindexedSource) changedMap.set(item.id, item)

    const targetName = columnTitleMap.get(targetColumnId) ?? 'column'
    const entry =
      sourceColumnId !== targetColumnId
        ? createActivityEntry(userId, 'task_moved', `Moved "${movingTask.title}" to ${targetName}`, movingTask.id)
        : null

    setWorkspace((current) => ({
      ...current,
      tasks: current.tasks.map((item) => changedMap.get(item.id) ?? item),
      activity: entry ? [entry, ...current.activity].slice(0, 50) : current.activity,
    }))

    if (sourceColumnId !== targetColumnId) {
      showToast(`Moved "${movingTask.title}" to ${targetName}`)
    }
  }

  async function handleCreateColumn(input: { title: string; color: string; isCompleted: boolean }) {
    const now = new Date().toISOString()
    const nextPosition = columns.length > 0 ? Math.max(...columns.map((c) => c.position)) + 1 : 0

    const nextColumn: KanbanColumn = {
      id: crypto.randomUUID(),
      userId,
      title: input.title.trim(),
      color: input.color,
      isCompleted: input.isCompleted,
      position: nextPosition,
      createdAt: now,
      updatedAt: now,
    }

    const entry = createActivityEntry(userId, 'column_created', `Created custom column "${nextColumn.title}"`, null)

    setWorkspace((current) => ({
      ...current,
      columns: [...current.columns, nextColumn],
      activity: [entry, ...current.activity].slice(0, 50),
    }))
    setCreateColumnOpen(false)
    showToast(`Added column "${nextColumn.title}"`)
  }

  async function handleRenameColumn(columnId: string, newTitle: string) {
    const now = new Date().toISOString()
    const trimmed = newTitle.trim()
    if (!trimmed) return

    const entry = createActivityEntry(userId, 'column_renamed', `Renamed column to "${trimmed}"`, null)

    setWorkspace((current) => ({
      ...current,
      columns: current.columns.map((col) =>
        col.id === columnId ? { ...col, title: trimmed, updatedAt: now } : col,
      ),
      activity: [entry, ...current.activity].slice(0, 50),
    }))
    showToast(`Renamed column to "${trimmed}"`)
  }

  async function handleConfirmDeleteColumn(reassignColumnId: string | null) {
    if (!deletingColumn) return
    const now = new Date().toISOString()
    const deletedTitle = deletingColumn.title
    const deletedId = deletingColumn.id

    const targetCol = reassignColumnId ? columns.find((c) => c.id === reassignColumnId) : undefined
    const entry = createActivityEntry(userId, 'column_deleted', `Deleted column "${deletedTitle}"`, null)

    setWorkspace((current) => {
      const nextColumns = current.columns.filter((col) => col.id !== deletedId)
      let nextTasks: KanbanTask[]

      if (targetCol) {
        const existingTargetTasks = current.tasks.filter((t) => t.columnId === targetCol.id)
        let nextPos =
          existingTargetTasks.length > 0 ? Math.max(...existingTargetTasks.map((t) => t.position)) + 1 : 0

        nextTasks = current.tasks.map((task) => {
          if (task.columnId !== deletedId) return task
          const moved: KanbanTask = {
            ...task,
            columnId: targetCol.id,
            position: nextPos,
            completedAt: targetCol.isCompleted ? task.completedAt ?? now : null,
            updatedAt: now,
          }
          nextPos += 1
          return moved
        })
      } else {
        nextTasks = current.tasks.filter((task) => task.columnId !== deletedId)
      }

      return {
        columns: nextColumns,
        tasks: nextTasks,
        activity: [entry, ...current.activity].slice(0, 50),
      }
    })

    setDeletingColumn(null)
    showToast(`Deleted column "${deletedTitle}"`)
  }

  const completionPct = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0

  return (
    <div className="auth-scope min-h-dvh bg-[#F3F7FF] text-[#14213D]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen ? (
        <div
          className="fixed inset-0 z-40 bg-[#0B1E3F]/55 backdrop-blur-[2px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      {/* Modern Deep Navy Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col justify-between overflow-hidden bg-gradient-to-b from-[#0B1E3F] via-[#102A56] to-[#13356E] px-4 py-5 text-white shadow-[8px_0_32px_rgba(11,30,63,0.2)] transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="auth-grid-pattern pointer-events-none absolute inset-0 opacity-35" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -top-24 -left-16 h-60 w-60 rounded-full bg-[#2563EB]/30 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <div className="flex items-center justify-between px-1.5">
            <AuthBrandLogo variant="dark" size="md" />
            <button
              type="button"
              aria-label="Close sidebar"
              onClick={() => setSidebarOpen(false)}
              className="grid h-8 w-8 place-items-center rounded-lg text-[#BFDBFE] hover:bg-white/10 lg:hidden"
            >
              ×
            </button>
          </div>

          <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2.5">
            <p className="text-[10.5px] font-semibold tracking-[0.14em] text-[#93C5FD] uppercase">Workspace</p>
            <p className="mt-0.5 truncate text-[13.5px] font-semibold text-white">{firstName}&apos;s Board</p>
          </div>

          <nav aria-label="Dashboard navigation" className="mt-6 space-y-1.5">
            <SidebarNavItem
              active={activeView === 'board'}
              label="Kanban Board"
              badge={stats.total}
              onClick={() => {
                setActiveView('board')
                setSidebarOpen(false)
              }}
              icon={
                <svg viewBox="0 0 20 20" className="h-[18px] w-[18px]" fill="none" aria-hidden="true">
                  <rect x="2.75" y="3.5" width="4" height="13" rx="1.2" stroke="currentColor" strokeWidth="1.6" />
                  <rect x="8" y="3.5" width="4" height="9" rx="1.2" stroke="currentColor" strokeWidth="1.6" />
                  <rect x="13.25" y="3.5" width="4" height="11" rx="1.2" stroke="currentColor" strokeWidth="1.6" />
                </svg>
              }
            />
            <SidebarNavItem
              active={activeView === 'list'}
              label="List View"
              badge={stats.pending}
              onClick={() => {
                setActiveView('list')
                setSidebarOpen(false)
              }}
              icon={
                <svg viewBox="0 0 20 20" className="h-[18px] w-[18px]" fill="none" aria-hidden="true">
                  <path d="M7 5.5H16.5M7 10H16.5M7 14.5H16.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  <circle cx="4" cy="5.5" r="1" fill="currentColor" />
                  <circle cx="4" cy="10" r="1" fill="currentColor" />
                  <circle cx="4" cy="14.5" r="1" fill="currentColor" />
                </svg>
              }
            />
            <SidebarNavItem
              active={activeView === 'activity'}
              label="Activity History"
              badge={activity.length}
              onClick={() => {
                setActiveView('activity')
                setSidebarOpen(false)
              }}
              icon={
                <svg viewBox="0 0 20 20" className="h-[18px] w-[18px]" fill="none" aria-hidden="true">
                  <circle cx="10" cy="10" r="7.2" stroke="currentColor" strokeWidth="1.6" />
                  <path d="M10 6.2V10.2L12.8 11.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              }
            />
          </nav>

          {columns.length > 0 ? (
            <div className="mt-7 px-1.5">
              <p className="mb-2 text-[10.5px] font-semibold tracking-[0.14em] text-[#93C5FD]/80 uppercase">
                Columns ({columns.length})
              </p>
              <ul className="space-y-1.5">
                {columns.map((col) => {
                  const count = tasks.filter((t) => t.columnId === col.id).length
                  return (
                    <li
                      key={col.id}
                      className="flex items-center justify-between rounded-lg px-2 py-1 text-[12.5px] text-[#DCE8FA]"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: col.color }}
                        />
                        <span className="truncate">{col.title}</span>
                      </span>
                      <span className="text-[11.5px] font-semibold text-[#93C5FD]">{count}</span>
                    </li>
                  )
                })}
              </ul>
            </div>
          ) : null}
        </div>

        {/* Sidebar Bottom Progress Card */}
        <div className="relative z-10 rounded-2xl border border-white/12 bg-white/[0.06] p-3.5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-[12px]">
            <span className="font-semibold text-white">Progress</span>
            <span className="font-bold text-[#93C5FD]">{completionPct}%</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/12">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#60A5FA] transition-all duration-500"
              style={{ width: `${completionPct}%` }}
            />
          </div>
          <p className="mt-2 text-[11.5px] text-[#CBD9F2]">
            {stats.completed} of {stats.total} {stats.total === 1 ? 'task' : 'tasks'} completed
          </p>
          <button
            type="button"
            disabled={columns.length === 0}
            onClick={() => {
              setSidebarOpen(false)
              setTaskModalState({
                open: true,
                mode: 'create',
                task: null,
                defaultColumnId: columns[0]?.id ?? '',
              })
            }}
            className="mt-3 w-full rounded-xl bg-gradient-to-b from-[#2563EB] to-[#1D4ED8] py-2 text-[12.5px] font-semibold text-white shadow-[0_8px_18px_rgba(37,99,235,0.35)] transition hover:from-[#2B6BF3] hover:to-[#1E40AF] disabled:opacity-50"
          >
            + New Task
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-h-dvh flex-col lg:pl-64">
        {/* Sticky Top Navigation Bar */}
        <header className="sticky top-0 z-30 border-b border-[#DCE7FA] bg-white/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Open navigation menu"
                onClick={() => setSidebarOpen(true)}
                className="grid h-10 w-10 place-items-center rounded-xl border border-[#DCE7FA] bg-white text-[#102A56] hover:bg-[#F3F7FF] lg:hidden"
              >
                <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" aria-hidden="true">
                  <path d="M3.5 5.5H16.5M3.5 10H16.5M3.5 14.5H16.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                </svg>
              </button>

              <div className="lg:hidden">
                <AuthBrandLogo variant="light" size="md" />
              </div>

              <div className="relative hidden sm:block sm:w-64 md:w-80 xl:w-96">
                <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#7C8FB3]">
                  <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
                    <circle cx="9" cy="9" r="5.8" stroke="currentColor" strokeWidth="1.7" />
                    <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                  </svg>
                </span>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search tasks, labels, assignees…"
                  aria-label="Search tasks"
                  className="w-full rounded-xl border border-[#DCE7FA] bg-[#F8FAFF] py-2 pr-3 pl-9 text-[13.5px] text-[#14213D] outline-none transition placeholder:text-[#8A9BB8] focus:border-[#2563EB] focus:bg-white focus:ring-4 focus:ring-[#2563EB]/12"
                />
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <NotificationsPopover
                overdueTasks={stats.overdueTasks}
                dueTodayTasks={stats.dueTodayTasks}
                recentActivity={activity}
                onSelectTask={(task) =>
                  setTaskModalState({ open: true, mode: 'edit', task, defaultColumnId: task.columnId })
                }
                onViewAllActivity={() => setActiveView('activity')}
              />

              <button
                type="button"
                disabled={columns.length === 0}
                onClick={() =>
                  setTaskModalState({
                    open: true,
                    mode: 'create',
                    task: null,
                    defaultColumnId: columns[0]?.id ?? '',
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-b from-[#2563EB] to-[#1D4ED8] px-3.5 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_8px_20px_rgba(37,99,235,0.28)] transition hover:-translate-y-0.5 hover:from-[#2B6BF3] hover:to-[#1E40AF] active:translate-y-0 disabled:opacity-50"
              >
                <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden="true">
                  <path d="M8 3.2V12.8M3.2 8H12.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <span className="hidden sm:inline">New Task</span>
              </button>

              <UserMenu
                fullName={fullName}
                email={email}
                avatarUrl={profile?.avatarUrl ?? null}
                pending={logoutPending}
                onLogout={() => void handleLogout()}
              />
            </div>
          </div>
        </header>

        {/* Main Workspace Canvas */}
        <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-6 sm:py-7">
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF5FF] px-3 py-1 text-[11.5px] font-semibold text-[#2563EB] ring-1 ring-[#DBEAFE]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
                  {greeting()}, {firstName}
                </span>
              </div>
              <h1 className="mt-2 text-[1.75rem] leading-tight font-bold tracking-[-0.03em] text-[#14213D] sm:text-[2rem]">
                {activeView === 'board'
                  ? 'Workspace Board'
                  : activeView === 'list'
                    ? 'Task Directory'
                    : 'Activity History'}
              </h1>
              <p className="mt-1 text-[14px] text-[#52658A]">
                Organize tasks across columns, track deadlines, and keep your projects moving forward.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setCreateColumnOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE7FA] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#102A56] transition hover:border-[#93C5FD] hover:bg-[#EFF5FF]"
              >
                + Add Column
              </button>
            </div>
          </div>

          {/* Mobile Search */}
          <div className="mb-4 sm:hidden">
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search tasks, labels, assignees…"
              aria-label="Search tasks"
              className="w-full rounded-xl border border-[#DCE7FA] bg-white px-3.5 py-2.5 text-[14px] text-[#14213D] outline-none focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/12"
            />
          </div>

          {toast ? (
            <div className="mb-4 animate-nb-fade-up">
              <AuthAlert tone="success">{toast}</AuthAlert>
            </div>
          ) : null}

          {error ? (
            <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-[13.5px] font-medium text-[#B91C1C]">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => setError(null)}
                className="rounded-lg px-2 py-1 text-[12px] font-bold hover:bg-white/60"
              >
                Dismiss
              </button>
            </div>
          ) : null}

          <div className="space-y-5">
            <DashboardStats
              total={stats.total}
              completed={stats.completed}
              pending={stats.pending}
              overdue={stats.overdue}
              activeFilter={statFilter}
              onSelectFilter={setStatFilter}
            />

            {activeView !== 'activity' ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCE7FA] bg-white px-4 py-3 shadow-[0_8px_22px_rgba(16,42,86,0.035)]">
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Filter by priority"
                    value={priorityFilter}
                    onChange={(event) => setPriorityFilter(event.target.value as 'all' | TaskPriority)}
                    className="rounded-xl border border-[#DCE7FA] bg-[#F8FAFF] px-3 py-1.5 text-[12.5px] font-semibold text-[#14213D] outline-none focus:border-[#2563EB]"
                  >
                    <option value="all">All priorities</option>
                    <option value="urgent">Urgent</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>

                  <select
                    aria-label="Filter by label"
                    value={labelFilter}
                    onChange={(event) => setLabelFilter(event.target.value)}
                    className="rounded-xl border border-[#DCE7FA] bg-[#F8FAFF] px-3 py-1.5 text-[12.5px] font-semibold text-[#14213D] outline-none focus:border-[#2563EB]"
                  >
                    <option value="all">All labels</option>
                    {availableLabels.map((label) => (
                      <option key={label} value={label}>
                        {label}
                      </option>
                    ))}
                  </select>

                  <select
                    aria-label="Filter by deadline"
                    value={dueFilter}
                    onChange={(event) => setDueFilter(event.target.value as DueFilter)}
                    className="rounded-xl border border-[#DCE7FA] bg-[#F8FAFF] px-3 py-1.5 text-[12.5px] font-semibold text-[#14213D] outline-none focus:border-[#2563EB]"
                  >
                    <option value="all">All deadlines</option>
                    <option value="overdue">Overdue</option>
                    <option value="today">Due today</option>
                    <option value="upcoming">Upcoming</option>
                    <option value="none">No deadline</option>
                  </select>

                  {hasActiveFilters ? (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="rounded-xl bg-[#EFF5FF] px-3 py-1.5 text-[12.5px] font-semibold text-[#2563EB] transition hover:bg-[#DBEAFE]"
                    >
                      Clear filters
                    </button>
                  ) : null}
                </div>

                <div className="flex items-center gap-2">
                  <label htmlFor="sort-tasks" className="text-[12px] font-semibold text-[#64789E]">
                    Sort:
                  </label>
                  <select
                    id="sort-tasks"
                    value={sortBy}
                    onChange={(event) => setSortBy(event.target.value as SortOption)}
                    className="rounded-xl border border-[#DCE7FA] bg-[#F8FAFF] px-3 py-1.5 text-[12.5px] font-semibold text-[#14213D] outline-none focus:border-[#2563EB]"
                  >
                    <option value="manual">Manual order</option>
                    <option value="due_asc">Deadline (soonest)</option>
                    <option value="priority_desc">Priority (highest)</option>
                    <option value="newest">Newest first</option>
                    <option value="title_asc">Title (A–Z)</option>
                  </select>
                </div>
              </div>
            ) : null}

            {activeView === 'board' ? (
              <KanbanBoard
                columns={columns}
                tasksByColumn={tasksByColumn}
                completedColumnIds={completedColumnIds}
                hasActiveFilters={hasActiveFilters}
                busy={false}
                onQuickAddTask={handleQuickAddTask}
                onOpenCreateTask={(columnId) =>
                  setTaskModalState({ open: true, mode: 'create', task: null, defaultColumnId: columnId })
                }
                onSelectTask={(task) =>
                  setTaskModalState({ open: true, mode: 'edit', task, defaultColumnId: task.columnId })
                }
                onDuplicateTask={handleDuplicateTask}
                onDeleteTask={handleDeleteTask}
                onMoveTask={handleMoveTask}
                onRenameColumn={handleRenameColumn}
                onRequestDeleteColumn={(col) => setDeletingColumn(col)}
                onOpenCreateColumn={() => setCreateColumnOpen(true)}
                onResetFilters={resetFilters}
              />
            ) : activeView === 'list' ? (
              <TaskListView
                columns={columns}
                tasks={filteredTasks}
                completedColumnIds={completedColumnIds}
                onSelectTask={(task) =>
                  setTaskModalState({ open: true, mode: 'edit', task, defaultColumnId: task.columnId })
                }
                onMoveTask={(taskId, targetColumnId) => handleMoveTask(taskId, targetColumnId, null)}
                onDuplicateTask={handleDuplicateTask}
                onDeleteTask={handleDeleteTask}
                onCreateTask={() =>
                  setTaskModalState({
                    open: true,
                    mode: 'create',
                    task: null,
                    defaultColumnId: columns[0]?.id ?? '',
                  })
                }
              />
            ) : (
              <ActivityFeed items={activity} />
            )}
          </div>
        </main>
      </div>

      {/* Task Create / Edit Modal */}
      <TaskModal
        open={taskModalState.open}
        mode={taskModalState.mode}
        task={taskModalState.task}
        columns={columns}
        defaultColumnId={taskModalState.defaultColumnId}
        currentUserName={fullName}
        pending={false}
        onClose={() => setTaskModalState((prev) => ({ ...prev, open: false }))}
        onSubmit={taskModalState.mode === 'create' ? handleCreateTask : handleUpdateTask}
        onDuplicate={handleDuplicateTask}
        onDelete={handleDeleteTask}
      />

      {/* Custom Column Modals */}
      <CreateColumnModal
        open={createColumnOpen}
        pending={false}
        onClose={() => setCreateColumnOpen(false)}
        onSubmit={handleCreateColumn}
      />

      <DeleteColumnModal
        column={deletingColumn}
        otherColumns={columns.filter((c) => c.id !== deletingColumn?.id)}
        taskCount={deletingColumn ? tasks.filter((t) => t.columnId === deletingColumn.id).length : 0}
        pending={false}
        onClose={() => setDeletingColumn(null)}
        onConfirm={handleConfirmDeleteColumn}
      />
    </div>
  )
}

function SidebarNavItem({
  active,
  label,
  badge,
  icon,
  onClick,
}: {
  active: boolean
  label: string
  badge: number
  icon: React.ReactNode
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-[13.5px] font-semibold transition ${
        active
          ? 'bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] text-white shadow-[0_8px_20px_rgba(37,99,235,0.38)]'
          : 'text-[#CBD9F2] hover:bg-white/[0.08] hover:text-white'
      }`}
    >
      <span className="flex items-center gap-2.5">
        {icon}
        <span>{label}</span>
      </span>
      <span
        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
          active ? 'bg-white/20 text-white' : 'bg-white/10 text-[#93C5FD]'
        }`}
      >
        {badge}
      </span>
    </button>
  )
}
