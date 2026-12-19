import { useEffect, useRef, useState, type FormEvent } from 'react'
import {
  formatShortDate,
  isTaskDueToday,
  isTaskOverdue,
  type KanbanColumn,
  type KanbanTask,
  type TaskPriority,
} from '../../lib/kanban.ts'
import { initials } from '../../lib/user.ts'

type KanbanBoardProps = {
  columns: KanbanColumn[]
  tasksByColumn: Map<string, KanbanTask[]>
  completedColumnIds: Set<string>
  hasActiveFilters: boolean
  busy: boolean
  onQuickAddTask: (columnId: string, title: string) => Promise<void>
  onOpenCreateTask: (columnId: string) => void
  onSelectTask: (task: KanbanTask) => void
  onDuplicateTask: (task: KanbanTask) => Promise<void>
  onDeleteTask: (task: KanbanTask) => Promise<void>
  onMoveTask: (taskId: string, targetColumnId: string, beforeTaskId?: string | null) => Promise<void>
  onRenameColumn: (columnId: string, newTitle: string) => Promise<void>
  onRequestDeleteColumn: (column: KanbanColumn) => void
  onOpenCreateColumn: () => void
  onResetFilters: () => void
}

const PRIORITY_BADGE: Record<TaskPriority, { label: string; className: string; dot: string }> = {
  urgent: {
    label: 'Urgent',
    className: 'bg-[#FEF2F2] text-[#B91C1C] ring-1 ring-[#FECACA]',
    dot: 'bg-[#DC2626]',
  },
  high: {
    label: 'High',
    className: 'bg-[#FFF7ED] text-[#C2410C] ring-1 ring-[#FED7AA]',
    dot: 'bg-[#EA580C]',
  },
  medium: {
    label: 'Medium',
    className: 'bg-[#EFF6FF] text-[#1D4ED8] ring-1 ring-[#BFDBFE]',
    dot: 'bg-[#2563EB]',
  },
  low: {
    label: 'Low',
    className: 'bg-[#F3F7FF] text-[#4C5F82] ring-1 ring-[#DCE7FA]',
    dot: 'bg-[#60A5FA]',
  },
}

export function KanbanBoard({
  columns,
  tasksByColumn,
  completedColumnIds,
  hasActiveFilters,
  busy,
  onQuickAddTask,
  onOpenCreateTask,
  onSelectTask,
  onDuplicateTask,
  onDeleteTask,
  onMoveTask,
  onRenameColumn,
  onRequestDeleteColumn,
  onOpenCreateColumn,
  onResetFilters,
}: KanbanBoardProps) {
  const [draggingId, setDraggingId] = useState<string | null>(null)
  const [overColumnId, setOverColumnId] = useState<string | null>(null)
  const [overTaskId, setOverTaskId] = useState<string | null>(null)
  const [quickAddColumnId, setQuickAddColumnId] = useState<string | null>(null)
  const [quickAddTitle, setQuickAddTitle] = useState('')
  const [editingColumnId, setEditingColumnId] = useState<string | null>(null)
  const [editingColumnTitle, setEditingColumnTitle] = useState('')
  const [openColumnMenuId, setOpenColumnMenuId] = useState<string | null>(null)
  const [openTaskMenuId, setOpenTaskMenuId] = useState<string | null>(null)
  const boardRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!openColumnMenuId && !openTaskMenuId) return
    function onPointerDown(event: MouseEvent) {
      const target = event.target as HTMLElement | null
      if (!target?.closest('[data-menu-root="true"]')) {
        setOpenColumnMenuId(null)
        setOpenTaskMenuId(null)
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [openColumnMenuId, openTaskMenuId])

  async function submitQuickAdd(event: FormEvent<HTMLFormElement>, columnId: string) {
    event.preventDefault()
    const trimmed = quickAddTitle.trim()
    if (!trimmed) return
    setQuickAddTitle('')
    setQuickAddColumnId(null)
    await onQuickAddTask(columnId, trimmed)
  }

  async function commitRename(column: KanbanColumn) {
    const trimmed = editingColumnTitle.trim()
    setEditingColumnId(null)
    if (!trimmed || trimmed === column.title) return
    await onRenameColumn(column.id, trimmed)
  }

  function handleDropOnColumn(columnId: string, beforeTaskId: string | null, rawTransferId: string) {
    const taskId = draggingId || rawTransferId
    setDraggingId(null)
    setOverColumnId(null)
    setOverTaskId(null)
    if (!taskId) return
    if (taskId === beforeTaskId) return
    void onMoveTask(taskId, columnId, beforeTaskId)
  }

  const totalVisibleTasks = columns.reduce((sum, col) => sum + (tasksByColumn.get(col.id)?.length ?? 0), 0)

  return (
    <div ref={boardRef}>
      {hasActiveFilters && totalVisibleTasks === 0 ? (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF] px-4 py-3 text-[13.5px] text-[#102A56]">
          <span>No tasks match your current search or filter settings.</span>
          <button
            type="button"
            onClick={onResetFilters}
            className="rounded-lg bg-[#2563EB] px-3 py-1.5 text-[12.5px] font-semibold text-white transition hover:bg-[#1D4ED8]"
          >
            Reset filters
          </button>
        </div>
      ) : null}

      <div className="flex items-start gap-4 overflow-x-auto pb-6">
        {columns.map((column) => {
          const columnTasks = tasksByColumn.get(column.id) ?? []
          const isDropTarget = overColumnId === column.id && draggingId !== null
          const isRenaming = editingColumnId === column.id

          return (
            <section
              key={column.id}
              aria-label={`${column.title} column`}
              onDragOver={(event) => {
                event.preventDefault()
                event.dataTransfer.dropEffect = 'move'
                if (overColumnId !== column.id) setOverColumnId(column.id)
              }}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  setOverColumnId((current) => (current === column.id ? null : current))
                  setOverTaskId(null)
                }
              }}
              onDrop={(event) => {
                event.preventDefault()
                handleDropOnColumn(column.id, overTaskId, event.dataTransfer.getData('text/plain'))
              }}
              className={`flex w-[312px] shrink-0 flex-col rounded-[22px] border p-3.5 transition-all duration-200 ${
                isDropTarget
                  ? 'border-[#2563EB] bg-[#E8F1FF] shadow-[0_14px_34px_rgba(37,99,235,0.16)] ring-2 ring-[#2563EB]/20'
                  : 'border-[#DCE7FA] bg-[#EAF2FF]/75 shadow-[0_8px_24px_rgba(16,42,86,0.035)]'
              }`}
            >
              {/* Column Header */}
              <div className="mb-3 flex items-center justify-between gap-2 px-1">
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full ring-2 ring-white"
                    style={{ backgroundColor: column.color }}
                    aria-hidden="true"
                  />
                  {isRenaming ? (
                    <input
                      type="text"
                      autoFocus
                      maxLength={60}
                      value={editingColumnTitle}
                      onChange={(event) => setEditingColumnTitle(event.target.value)}
                      onBlur={() => void commitRename(column)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter') void commitRename(column)
                        if (event.key === 'Escape') setEditingColumnId(null)
                      }}
                      className="w-full rounded-lg border border-[#2563EB] bg-white px-2 py-0.5 text-[14px] font-bold text-[#14213D] outline-none ring-2 ring-[#2563EB]/20"
                    />
                  ) : (
                    <h2 className="truncate text-[14.5px] font-bold tracking-[-0.015em] text-[#14213D]">
                      {column.title}
                    </h2>
                  )}
                  <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[11.5px] font-bold text-[#2563EB] ring-1 ring-[#DCE7FA]">
                    {columnTasks.length}
                  </span>
                </div>

                <div className="relative flex items-center gap-1" data-menu-root="true">
                  <button
                    type="button"
                    aria-label={`Add task to ${column.title}`}
                    onClick={() => onOpenCreateTask(column.id)}
                    className="grid h-7 w-7 place-items-center rounded-lg text-[#52658A] transition hover:bg-white hover:text-[#2563EB]"
                  >
                    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden="true">
                      <path d="M8 3.2V12.8M3.2 8H12.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                  </button>

                  <button
                    type="button"
                    aria-label={`Column options for ${column.title}`}
                    aria-expanded={openColumnMenuId === column.id}
                    onClick={() =>
                      setOpenColumnMenuId((current) => (current === column.id ? null : column.id))
                    }
                    className="grid h-7 w-7 place-items-center rounded-lg text-[#52658A] transition hover:bg-white hover:text-[#102A56]"
                  >
                    <svg viewBox="0 0 16 16" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                      <circle cx="3.5" cy="8" r="1.25" />
                      <circle cx="8" cy="8" r="1.25" />
                      <circle cx="12.5" cy="8" r="1.25" />
                    </svg>
                  </button>

                  {openColumnMenuId === column.id ? (
                    <div className="animate-nb-fade-up absolute top-8 right-0 z-20 w-44 overflow-hidden rounded-xl border border-[#DCE7FA] bg-white p-1.5 shadow-[0_16px_38px_rgba(16,42,86,0.16)]">
                      <button
                        type="button"
                        onClick={() => {
                          setOpenColumnMenuId(null)
                          setEditingColumnTitle(column.title)
                          setEditingColumnId(column.id)
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium text-[#14213D] transition hover:bg-[#F3F7FF]"
                      >
                        Rename column
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setOpenColumnMenuId(null)
                          onOpenCreateTask(column.id)
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium text-[#14213D] transition hover:bg-[#F3F7FF]"
                      >
                        Add detailed task
                      </button>
                      <div className="my-1 border-t border-[#EDF3FF]" />
                      <button
                        type="button"
                        disabled={columns.length <= 1}
                        onClick={() => {
                          setOpenColumnMenuId(null)
                          onRequestDeleteColumn(column)
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium text-[#DC2626] transition hover:bg-[#FEF2F2] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        Delete column
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>

              {/* Tasks Stack */}
              <div className="min-h-[72px] space-y-2.5">
                {columnTasks.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#C7D9F6] bg-white/60 px-4 py-8 text-center">
                    <p className="text-[12.5px] font-semibold text-[#52658A]">
                      {isDropTarget ? 'Release to drop task here' : 'No tasks in this column'}
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-[#7C8FB3]">
                      Drag a card here or add a new task below.
                    </p>
                  </div>
                ) : null}

                {columnTasks.map((task) => {
                  const priority = PRIORITY_BADGE[task.priority]
                  const overdue = isTaskOverdue(task, completedColumnIds)
                  const dueToday = isTaskDueToday(task, completedColumnIds)
                  const isCompleted = completedColumnIds.has(task.columnId)
                  const isBeingDragged = draggingId === task.id
                  const isInsertTarget = overTaskId === task.id && draggingId !== null && draggingId !== task.id

                  return (
                    <article
                      key={task.id}
                      draggable={!busy}
                      onDragStart={(event) => {
                        event.dataTransfer.setData('text/plain', task.id)
                        event.dataTransfer.effectAllowed = 'move'
                        setDraggingId(task.id)
                        setOpenTaskMenuId(null)
                      }}
                      onDragOver={(event) => {
                        event.preventDefault()
                        event.stopPropagation()
                        if (overColumnId !== column.id) setOverColumnId(column.id)
                        if (overTaskId !== task.id) setOverTaskId(task.id)
                      }}
                      onDrop={(event) => {
                        event.preventDefault()
                        event.stopPropagation()
                        handleDropOnColumn(column.id, task.id, event.dataTransfer.getData('text/plain'))
                      }}
                      onDragEnd={() => {
                        setDraggingId(null)
                        setOverColumnId(null)
                        setOverTaskId(null)
                      }}
                      className={`group relative cursor-grab rounded-2xl border bg-white p-3.5 shadow-[0_6px_18px_rgba(16,42,86,0.045)] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#93C5FD] hover:shadow-[0_12px_26px_rgba(16,42,86,0.09)] active:cursor-grabbing ${
                        isBeingDragged
                          ? 'scale-[0.98] border-[#2563EB] opacity-45'
                          : isInsertTarget
                            ? 'border-t-2 border-t-[#2563EB] border-[#DCE7FA]'
                            : 'border-[#E0EAFB]'
                      }`}
                    >
                      {/* Top row: Priority + Card Menu */}
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${priority.className}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${priority.dot}`} aria-hidden="true" />
                          {priority.label}
                        </span>

                        <div className="relative" data-menu-root="true">
                          <button
                            type="button"
                            aria-label={`Actions for ${task.title}`}
                            aria-expanded={openTaskMenuId === task.id}
                            onClick={(event) => {
                              event.stopPropagation()
                              setOpenTaskMenuId((current) => (current === task.id ? null : task.id))
                            }}
                            className="grid h-6 w-6 place-items-center rounded-lg text-[#7C8FB3] transition hover:bg-[#EFF5FF] hover:text-[#102A56]"
                          >
                            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor" aria-hidden="true">
                              <circle cx="3.5" cy="8" r="1.2" />
                              <circle cx="8" cy="8" r="1.2" />
                              <circle cx="12.5" cy="8" r="1.2" />
                            </svg>
                          </button>

                          {openTaskMenuId === task.id ? (
                            <div
                              onClick={(event) => event.stopPropagation()}
                              className="animate-nb-fade-up absolute top-7 right-0 z-30 w-48 overflow-hidden rounded-xl border border-[#DCE7FA] bg-white p-1.5 shadow-[0_18px_42px_rgba(16,42,86,0.18)]"
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenTaskMenuId(null)
                                  onSelectTask(task)
                                }}
                                className="flex w-full items-center rounded-lg px-2.5 py-1.5 text-left text-[12.5px] font-medium text-[#14213D] hover:bg-[#F3F7FF]"
                              >
                                Open details / Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenTaskMenuId(null)
                                  void onDuplicateTask(task)
                                }}
                                className="flex w-full items-center rounded-lg px-2.5 py-1.5 text-left text-[12.5px] font-medium text-[#14213D] hover:bg-[#F3F7FF]"
                              >
                                Duplicate task
                              </button>

                              {columns.length > 1 ? (
                                <>
                                  <div className="my-1 border-t border-[#EDF3FF]" />
                                  <p className="px-2.5 py-1 text-[10.5px] font-semibold tracking-wider text-[#7C8FB3] uppercase">
                                    Move to
                                  </p>
                                  {columns
                                    .filter((col) => col.id !== task.columnId)
                                    .map((targetCol) => (
                                      <button
                                        key={targetCol.id}
                                        type="button"
                                        onClick={() => {
                                          setOpenTaskMenuId(null)
                                          void onMoveTask(task.id, targetCol.id, null)
                                        }}
                                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12.5px] font-medium text-[#334669] hover:bg-[#F3F7FF] hover:text-[#102A56]"
                                      >
                                        <span
                                          className="h-2 w-2 shrink-0 rounded-full"
                                          style={{ backgroundColor: targetCol.color }}
                                        />
                                        <span className="truncate">{targetCol.title}</span>
                                      </button>
                                    ))}
                                </>
                              ) : null}

                              <div className="my-1 border-t border-[#EDF3FF]" />
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenTaskMenuId(null)
                                  void onDeleteTask(task)
                                }}
                                className="flex w-full items-center rounded-lg px-2.5 py-1.5 text-left text-[12.5px] font-medium text-[#DC2626] hover:bg-[#FEF2F2]"
                              >
                                Delete task
                              </button>
                            </div>
                          ) : null}
                        </div>
                      </div>

                      {/* Clickable Task Body */}
                      <button
                        type="button"
                        onClick={() => onSelectTask(task)}
                        className="mt-2 block w-full text-left focus-visible:outline-2 focus-visible:outline-[#2563EB]"
                      >
                        <h3
                          className={`text-[14px] leading-snug font-bold tracking-[-0.01em] transition group-hover:text-[#2563EB] ${
                            isCompleted ? 'text-[#52658A] line-through decoration-[#93C5FD]' : 'text-[#14213D]'
                          }`}
                        >
                          {task.title}
                        </h3>
                        {task.description ? (
                          <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-[#52658A]">
                            {task.description}
                          </p>
                        ) : null}
                      </button>

                      {/* Labels */}
                      {task.labels.length > 0 ? (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {task.labels.slice(0, 3).map((label) => (
                            <span
                              key={label}
                              className="rounded-md bg-[#F3F7FF] px-2 py-0.5 text-[10.5px] font-semibold text-[#2563EB] ring-1 ring-[#DCE7FA]"
                            >
                              {label}
                            </span>
                          ))}
                          {task.labels.length > 3 ? (
                            <span className="rounded-md bg-[#F3F7FF] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#64789E]">
                              +{task.labels.length - 3}
                            </span>
                          ) : null}
                        </div>
                      ) : null}

                      {/* Footer: Due date + Assignee */}
                      {task.dueDate || task.assignee ? (
                        <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#F0F5FF] pt-2.5">
                          {task.dueDate ? (
                            <span
                              className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-semibold ${
                                overdue
                                  ? 'bg-[#FEF2F2] text-[#DC2626]'
                                  : dueToday
                                    ? 'bg-[#FFFBEB] text-[#B45309]'
                                    : 'bg-[#F3F7FF] text-[#52658A]'
                              }`}
                            >
                              <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
                                <rect x="2.2" y="3.2" width="11.6" height="10.4" rx="2" stroke="currentColor" strokeWidth="1.4" />
                                <path d="M5.2 2V4.2M10.8 2V4.2M2.5 6.6H13.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                              </svg>
                              {overdue ? 'Overdue · ' : dueToday ? 'Today · ' : ''}
                              {formatShortDate(task.dueDate)}
                            </span>
                          ) : (
                            <span />
                          )}

                          {task.assignee ? (
                            <span
                              title={`Assigned to ${task.assignee}`}
                              className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-[#52658A]"
                            >
                              <span className="grid h-6 w-6 place-items-center rounded-full bg-[#102A56] text-[10px] font-bold text-white">
                                {initials(task.assignee, null)}
                              </span>
                              <span className="max-w-[92px] truncate">{task.assignee}</span>
                            </span>
                          ) : null}
                        </div>
                      ) : null}
                    </article>
                  )
                })}
              </div>

              {/* Per-column Quick Add */}
              <div className="mt-3">
                {quickAddColumnId === column.id ? (
                  <form
                    onSubmit={(event) => void submitQuickAdd(event, column.id)}
                    className="rounded-2xl border border-[#93C5FD] bg-white p-2.5 shadow-[0_8px_20px_rgba(37,99,235,0.12)]"
                  >
                    <input
                      type="text"
                      autoFocus
                      maxLength={160}
                      value={quickAddTitle}
                      onChange={(event) => setQuickAddTitle(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Escape') {
                          setQuickAddColumnId(null)
                          setQuickAddTitle('')
                        }
                      }}
                      placeholder={`Add a task to ${column.title}…`}
                      className="w-full rounded-lg border border-[#E2ECFC] px-2.5 py-2 text-[13px] text-[#14213D] outline-none placeholder:text-[#94A3C0] focus:border-[#2563EB]"
                    />
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setQuickAddColumnId(null)
                          setQuickAddTitle('')
                          onOpenCreateTask(column.id)
                        }}
                        className="text-[11.5px] font-semibold text-[#2563EB] hover:text-[#102A56]"
                      >
                        Full details
                      </button>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setQuickAddColumnId(null)
                            setQuickAddTitle('')
                          }}
                          className="rounded-lg px-2.5 py-1 text-[12px] font-semibold text-[#52658A] hover:bg-[#F3F7FF]"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={!quickAddTitle.trim() || busy}
                          className="rounded-lg bg-[#2563EB] px-3 py-1 text-[12px] font-semibold text-white transition hover:bg-[#1D4ED8] disabled:opacity-50"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setQuickAddColumnId(column.id)
                      setQuickAddTitle('')
                    }}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-transparent py-2 text-[13px] font-semibold text-[#3B5580] transition hover:border-[#CBE0FD] hover:bg-white hover:text-[#2563EB]"
                  >
                    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
                      <path d="M8 3.2V12.8M3.2 8H12.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                    Add task
                  </button>
                )}
              </div>
            </section>
          )
        })}

        {/* Add Custom Column Tile */}
        <button
          type="button"
          onClick={onOpenCreateColumn}
          className="flex w-[264px] shrink-0 flex-col items-center justify-center gap-2 rounded-[22px] border-2 border-dashed border-[#C7D9F6] bg-white/55 px-5 py-10 text-center text-[#3B5580] transition hover:border-[#2563EB] hover:bg-white hover:text-[#2563EB]"
        >
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#EFF5FF] text-[#2563EB]">
            <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" aria-hidden="true">
              <path d="M10 4.5V15.5M4.5 10H15.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </span>
          <span className="text-[13.5px] font-bold">Add Custom Column</span>
          <span className="text-[12px] text-[#6C7FA3]">Organize your workflow stages</span>
        </button>
      </div>
    </div>
  )
}
