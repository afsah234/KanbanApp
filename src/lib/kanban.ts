export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'

export type KanbanColumn = {
  id: string
  userId: string
  title: string
  color: string
  isCompleted: boolean
  position: number
  createdAt: string
  updatedAt: string
}

export type KanbanTask = {
  id: string
  userId: string
  columnId: string
  title: string
  description: string
  priority: TaskPriority
  dueDate: string | null
  labels: string[]
  assignee: string
  position: number
  completedAt: string | null
  createdAt: string
  updatedAt: string
}

export type KanbanActivity = {
  id: string
  userId: string
  taskId: string | null
  action: string
  details: string
  createdAt: string
}

export type TaskFormValues = {
  title: string
  description: string
  columnId: string
  priority: TaskPriority
  dueDate: string | null
  labels: string[]
  assignee: string
}

export type WorkspaceState = {
  columns: KanbanColumn[]
  tasks: KanbanTask[]
  activity: KanbanActivity[]
}

const STORAGE_PREFIX = 'kanban-app-workspace:'

export const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  urgent: 4,
  high: 3,
  medium: 2,
  low: 1,
}

function createDefaultColumns(userId: string): KanbanColumn[] {
  const now = new Date().toISOString()
  return [
    {
      id: crypto.randomUUID(),
      userId,
      title: 'To Do',
      color: '#60A5FA',
      isCompleted: false,
      position: 0,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: crypto.randomUUID(),
      userId,
      title: 'In Progress',
      color: '#2563EB',
      isCompleted: false,
      position: 1,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: crypto.randomUUID(),
      userId,
      title: 'Completed',
      color: '#10B981',
      isCompleted: true,
      position: 2,
      createdAt: now,
      updatedAt: now,
    },
  ]
}

function storageKey(userId: string): string {
  return `${STORAGE_PREFIX}${userId}`
}

function normalizePriority(value: unknown): TaskPriority {
  if (value === 'low' || value === 'medium' || value === 'high' || value === 'urgent') {
    return value
  }
  return 'medium'
}

export function loadWorkspace(userId: string): WorkspaceState {
  if (typeof localStorage === 'undefined') {
    return { columns: createDefaultColumns(userId), tasks: [], activity: [] }
  }

  try {
    const raw = localStorage.getItem(storageKey(userId))
    if (!raw) {
      const initial: WorkspaceState = {
        columns: createDefaultColumns(userId),
        tasks: [],
        activity: [],
      }
      saveWorkspace(userId, initial)
      return initial
    }

    const parsed = JSON.parse(raw) as Partial<WorkspaceState>
    const columns = Array.isArray(parsed.columns)
      ? parsed.columns
          .filter((col): col is KanbanColumn => Boolean(col && typeof col.id === 'string' && typeof col.title === 'string'))
          .sort((a, b) => a.position - b.position)
      : []

    const safeColumns = columns.length > 0 ? columns : createDefaultColumns(userId)
    const validColIds = new Set(safeColumns.map((col) => col.id))

    const tasks = Array.isArray(parsed.tasks)
      ? parsed.tasks
          .filter(
            (task): task is KanbanTask =>
              Boolean(
                task &&
                  typeof task.id === 'string' &&
                  typeof task.title === 'string' &&
                  typeof task.columnId === 'string' &&
                  validColIds.has(task.columnId),
              ),
          )
          .map((task) => ({
            ...task,
            description: typeof task.description === 'string' ? task.description : '',
            priority: normalizePriority(task.priority),
            dueDate: typeof task.dueDate === 'string' && task.dueDate ? task.dueDate : null,
            labels: Array.isArray(task.labels)
              ? task.labels.filter((item): item is string => typeof item === 'string')
              : [],
            assignee: typeof task.assignee === 'string' ? task.assignee : '',
            position: typeof task.position === 'number' ? task.position : 0,
            completedAt: typeof task.completedAt === 'string' ? task.completedAt : null,
          }))
      : []

    const activity = Array.isArray(parsed.activity)
      ? parsed.activity.filter(
          (item): item is KanbanActivity =>
            Boolean(item && typeof item.id === 'string' && typeof item.details === 'string'),
        )
      : []

    return { columns: safeColumns, tasks, activity }
  } catch {
    const fallback: WorkspaceState = {
      columns: createDefaultColumns(userId),
      tasks: [],
      activity: [],
    }
    saveWorkspace(userId, fallback)
    return fallback
  }
}

export function saveWorkspace(userId: string, state: WorkspaceState): void {
  if (typeof localStorage === 'undefined' || !userId) return
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(state))
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function createActivityEntry(
  userId: string,
  action: string,
  details: string,
  taskId: string | null = null,
): KanbanActivity {
  return {
    id: crypto.randomUUID(),
    userId,
    taskId,
    action,
    details,
    createdAt: new Date().toISOString(),
  }
}

export function getTodayIsoDate(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function isTaskCompleted(task: KanbanTask, completedColumnIds: Set<string>): boolean {
  return completedColumnIds.has(task.columnId)
}

export function isTaskOverdue(task: KanbanTask, completedColumnIds: Set<string>): boolean {
  if (!task.dueDate) return false
  if (isTaskCompleted(task, completedColumnIds)) return false
  return task.dueDate < getTodayIsoDate()
}

export function isTaskDueToday(task: KanbanTask, completedColumnIds: Set<string>): boolean {
  if (!task.dueDate) return false
  if (isTaskCompleted(task, completedColumnIds)) return false
  return task.dueDate === getTodayIsoDate()
}

export function formatShortDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  if (!year || !month || !day) return isoDate
  const date = new Date(year, month - 1, day)
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function formatRelativeTime(isoTimestamp: string): string {
  const time = new Date(isoTimestamp).getTime()
  if (Number.isNaN(time)) return ''
  const diffSeconds = Math.max(0, Math.floor((Date.now() - time) / 1000))
  if (diffSeconds < 45) return 'Just now'
  const diffMinutes = Math.floor(diffSeconds / 60)
  if (diffMinutes < 60) return `${diffMinutes}m ago`
  const diffHours = Math.floor(diffMinutes / 60)
  if (diffHours < 24) return `${diffHours}h ago`
  const diffDays = Math.floor(diffHours / 24)
  if (diffDays < 7) return `${diffDays}d ago`
  return new Date(isoTimestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}
