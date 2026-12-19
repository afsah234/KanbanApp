import { useEffect, useState, type FormEvent } from 'react'
import {
  formatRelativeTime,
  type KanbanColumn,
  type KanbanTask,
  type TaskFormValues,
  type TaskPriority,
} from '../../lib/kanban.ts'

type TaskModalProps = {
  open: boolean
  mode: 'create' | 'edit'
  task: KanbanTask | null
  columns: KanbanColumn[]
  defaultColumnId: string
  currentUserName: string
  pending: boolean
  onClose: () => void
  onSubmit: (values: TaskFormValues) => Promise<void>
  onDuplicate?: (task: KanbanTask) => Promise<void>
  onDelete?: (task: KanbanTask) => Promise<void>
}

const PRIORITIES: { value: TaskPriority; label: string; activeClass: string }[] = [
  { value: 'low', label: 'Low', activeClass: 'border-[#93C5FD] bg-[#EFF6FF] text-[#1D4ED8]' },
  { value: 'medium', label: 'Medium', activeClass: 'border-[#60A5FA] bg-[#DBEAFE] text-[#102A56]' },
  { value: 'high', label: 'High', activeClass: 'border-[#FDBA74] bg-[#FFF7ED] text-[#C2410C]' },
  { value: 'urgent', label: 'Urgent', activeClass: 'border-[#FCA5A5] bg-[#FEF2F2] text-[#B91C1C]' },
]

const SUGGESTED_LABELS = ['Feature', 'Design', 'Frontend', 'Backend', 'Bug', 'Planning']

export function TaskModal(props: TaskModalProps) {
  if (!props.open) return null
  const formKey = props.mode === 'edit' && props.task ? `edit-${props.task.id}` : `create-${props.defaultColumnId}`
  return <TaskModalBody key={formKey} {...props} />
}

function TaskModalBody({
  mode,
  task,
  columns,
  defaultColumnId,
  currentUserName,
  pending,
  onClose,
  onSubmit,
  onDuplicate,
  onDelete,
}: TaskModalProps) {
  const isEdit = mode === 'edit' && task !== null
  const [title, setTitle] = useState(isEdit ? task.title : '')
  const [description, setDescription] = useState(isEdit ? task.description : '')
  const [columnId, setColumnId] = useState(
    isEdit ? task.columnId : defaultColumnId || columns[0]?.id || '',
  )
  const [priority, setPriority] = useState<TaskPriority>(isEdit ? task.priority : 'medium')
  const [dueDate, setDueDate] = useState(isEdit ? (task.dueDate ?? '') : '')
  const [assignee, setAssignee] = useState(isEdit ? task.assignee : '')
  const [labels, setLabels] = useState<string[]>(isEdit ? task.labels : [])
  const [labelDraft, setLabelDraft] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !pending) onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [pending, onClose])

  function addLabel(raw: string) {
    const cleaned = raw.trim().slice(0, 24)
    if (!cleaned) return
    if (labels.some((item) => item.toLowerCase() === cleaned.toLowerCase())) {
      setLabelDraft('')
      return
    }
    if (labels.length >= 6) return
    setLabels((current) => [...current, cleaned])
    setLabelDraft('')
  }

  function removeLabel(target: string) {
    setLabels((current) => current.filter((item) => item !== target))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanTitle = title.trim()
    if (!cleanTitle) {
      setError('Task title is required.')
      return
    }
    if (cleanTitle.length > 160) {
      setError('Task title must be 160 characters or fewer.')
      return
    }
    if (!columnId) {
      setError('Please select a column.')
      return
    }

    setError(null)
    await onSubmit({
      title: cleanTitle,
      description,
      columnId,
      priority,
      dueDate: dueDate || null,
      labels,
      assignee,
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1E3F]/55 p-4 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !pending) onClose()
      }}
    >
      <div className="animate-nb-fade-up flex max-h-[90dvh] w-full max-w-[600px] flex-col overflow-hidden rounded-[24px] border border-[#DCE7FA] bg-white shadow-[0_28px_70px_rgba(11,30,63,0.3)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E8F0FC] px-6 py-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF5FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#2563EB]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#2563EB]" />
              {mode === 'create' ? 'New Task' : 'Task Details'}
            </span>
            <h2 id="task-modal-title" className="mt-1 text-lg font-bold tracking-[-0.02em] text-[#14213D]">
              {mode === 'create' ? 'Create Kanban Task' : 'Edit Task'}
            </h2>
          </div>
          <button
            type="button"
            disabled={pending}
            onClick={onClose}
            aria-label="Close modal"
            className="grid h-9 w-9 place-items-center rounded-xl text-[#64789E] transition hover:bg-[#EFF5FF] hover:text-[#102A56]"
          >
            <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" aria-hidden="true">
              <path d="M5.5 5.5L14.5 14.5M14.5 5.5L5.5 14.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-y-auto">
          <div className="space-y-4 px-6 py-5">
            {error ? (
              <div
                role="alert"
                className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] font-medium text-[#B91C1C]"
              >
                {error}
              </div>
            ) : null}

            {/* Title */}
            <div>
              <label htmlFor="task-title" className="mb-1.5 block text-[13px] font-semibold text-[#14213D]">
                Task title <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="task-title"
                type="text"
                autoFocus
                maxLength={160}
                value={title}
                disabled={pending}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g., Finalize Q4 release checklist"
                className="w-full rounded-xl border border-[#D6E3F8] bg-white px-3.5 py-2.5 text-[14.5px] text-[#14213D] outline-none transition placeholder:text-[#94A3C0] hover:border-[#93C5FD] focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/14"
              />
            </div>

            {/* Description */}
            <div>
              <label htmlFor="task-desc" className="mb-1.5 block text-[13px] font-semibold text-[#14213D]">
                Description
              </label>
              <textarea
                id="task-desc"
                rows={3}
                value={description}
                disabled={pending}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Add acceptance criteria, context, or next steps…"
                className="w-full resize-y rounded-xl border border-[#D6E3F8] bg-white px-3.5 py-2.5 text-[14px] leading-relaxed text-[#14213D] outline-none transition placeholder:text-[#94A3C0] hover:border-[#93C5FD] focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/14"
              />
            </div>

            {/* Column & Due Date */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="task-column" className="mb-1.5 block text-[13px] font-semibold text-[#14213D]">
                  Column / Status
                </label>
                <select
                  id="task-column"
                  value={columnId}
                  disabled={pending}
                  onChange={(event) => setColumnId(event.target.value)}
                  className="w-full rounded-xl border border-[#D6E3F8] bg-white px-3.5 py-2.5 text-[14px] font-medium text-[#14213D] outline-none transition hover:border-[#93C5FD] focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/14"
                >
                  {columns.map((col) => (
                    <option key={col.id} value={col.id}>
                      {col.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="task-due" className="text-[13px] font-semibold text-[#14213D]">
                    Deadline
                  </label>
                  {dueDate ? (
                    <button
                      type="button"
                      onClick={() => setDueDate('')}
                      className="text-[11.5px] font-semibold text-[#2563EB] hover:text-[#102A56]"
                    >
                      Clear
                    </button>
                  ) : null}
                </div>
                <input
                  id="task-due"
                  type="date"
                  value={dueDate}
                  disabled={pending}
                  onChange={(event) => setDueDate(event.target.value)}
                  className="w-full rounded-xl border border-[#D6E3F8] bg-white px-3.5 py-2.5 text-[14px] text-[#14213D] outline-none transition hover:border-[#93C5FD] focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/14"
                />
              </div>
            </div>

            {/* Priority */}
            <div>
              <span className="mb-1.5 block text-[13px] font-semibold text-[#14213D]">Priority</span>
              <div className="grid grid-cols-4 gap-2">
                {PRIORITIES.map((item) => {
                  const selected = priority === item.value
                  return (
                    <button
                      key={item.value}
                      type="button"
                      disabled={pending}
                      onClick={() => setPriority(item.value)}
                      className={`rounded-xl border px-2.5 py-2 text-[13px] font-semibold transition ${
                        selected
                          ? `${item.activeClass} shadow-xs`
                          : 'border-[#E2ECFC] bg-[#F8FAFF] text-[#52658A] hover:border-[#BDD3F8]'
                      }`}
                    >
                      {item.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Assignee */}
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="task-assignee" className="text-[13px] font-semibold text-[#14213D]">
                  Assignee
                </label>
                {currentUserName ? (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => setAssignee(currentUserName)}
                    className="text-[11.5px] font-semibold text-[#2563EB] hover:text-[#102A56]"
                  >
                    Assign to me
                  </button>
                ) : null}
              </div>
              <input
                id="task-assignee"
                type="text"
                maxLength={60}
                value={assignee}
                disabled={pending}
                onChange={(event) => setAssignee(event.target.value)}
                placeholder="Person responsible (optional)"
                className="w-full rounded-xl border border-[#D6E3F8] bg-white px-3.5 py-2.5 text-[14px] text-[#14213D] outline-none transition placeholder:text-[#94A3C0] hover:border-[#93C5FD] focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/14"
              />
            </div>

            {/* Labels */}
            <div>
              <label htmlFor="task-labels" className="mb-1.5 block text-[13px] font-semibold text-[#14213D]">
                Labels <span className="font-normal text-[#6C7FA3]">(up to 6)</span>
              </label>
              <div className="flex gap-2">
                <input
                  id="task-labels"
                  type="text"
                  value={labelDraft}
                  disabled={pending || labels.length >= 6}
                  onChange={(event) => setLabelDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ',') {
                      event.preventDefault()
                      addLabel(labelDraft)
                    }
                  }}
                  placeholder="Type a label and press Enter"
                  className="w-full rounded-xl border border-[#D6E3F8] bg-white px-3.5 py-2 text-[13.5px] text-[#14213D] outline-none transition placeholder:text-[#94A3C0] hover:border-[#93C5FD] focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/14"
                />
                <button
                  type="button"
                  disabled={pending || !labelDraft.trim() || labels.length >= 6}
                  onClick={() => addLabel(labelDraft)}
                  className="shrink-0 rounded-xl border border-[#D6E3F8] bg-[#F3F7FF] px-3.5 py-2 text-[13px] font-semibold text-[#102A56] transition hover:border-[#93C5FD] hover:bg-[#E7F0FF] disabled:opacity-50"
                >
                  Add
                </button>
              </div>

              {labels.length > 0 ? (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {labels.map((label) => (
                    <span
                      key={label}
                      className="inline-flex items-center gap-1 rounded-full bg-[#EFF5FF] px-2.5 py-1 text-[12px] font-semibold text-[#1D4ED8] ring-1 ring-[#BFDBFE]"
                    >
                      {label}
                      <button
                        type="button"
                        onClick={() => removeLabel(label)}
                        aria-label={`Remove ${label} label`}
                        className="ml-0.5 rounded-full text-[#2563EB] hover:text-[#102A56]"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              ) : null}

              <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-[#7C8FB3]">Quick add:</span>
                {SUGGESTED_LABELS.filter((s) => !labels.includes(s)).map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    disabled={pending || labels.length >= 6}
                    onClick={() => addLabel(suggestion)}
                    className="rounded-full border border-[#E2ECFC] bg-white px-2 py-0.5 text-[11px] font-medium text-[#52658A] transition hover:border-[#93C5FD] hover:bg-[#F3F7FF] hover:text-[#102A56] disabled:opacity-50"
                  >
                    + {suggestion}
                  </button>
                ))}
              </div>
            </div>

            {isEdit ? (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F8FAFF] px-3.5 py-2.5 text-[12px] text-[#64789E]">
                <span>Created {formatRelativeTime(task.createdAt)}</span>
                <span>Updated {formatRelativeTime(task.updatedAt)}</span>
              </div>
            ) : null}
          </div>

          {/* Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E8F0FC] bg-[#F8FAFF] px-6 py-4">
            {isEdit ? (
              <div className="flex items-center gap-2">
                {onDuplicate ? (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => void onDuplicate(task)}
                    className="rounded-xl border border-[#D6E3F8] bg-white px-3 py-2 text-[13px] font-semibold text-[#14213D] transition hover:border-[#93C5FD] hover:bg-[#EFF5FF] disabled:opacity-50"
                  >
                    Duplicate
                  </button>
                ) : null}
                {onDelete ? (
                  confirmDelete ? (
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => void onDelete(task)}
                      className="rounded-xl bg-[#DC2626] px-3 py-2 text-[13px] font-semibold text-white transition hover:bg-[#B91C1C] disabled:opacity-50"
                    >
                      Confirm Delete
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => setConfirmDelete(true)}
                      className="rounded-xl border border-[#FECACA] bg-white px-3 py-2 text-[13px] font-semibold text-[#DC2626] transition hover:bg-[#FEF2F2] disabled:opacity-50"
                    >
                      Delete
                    </button>
                  )
                ) : null}
              </div>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={pending}
                onClick={onClose}
                className="rounded-xl border border-[#D6E3F8] bg-white px-4 py-2.5 text-[13.5px] font-semibold text-[#334669] transition hover:bg-[#EFF5FF]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={pending}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-[#2563EB] to-[#1D4ED8] px-5 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_8px_20px_rgba(37,99,235,0.28)] transition hover:from-[#2B6BF3] hover:to-[#1E40AF] disabled:opacity-60"
              >
                {pending ? 'Saving…' : mode === 'create' ? 'Create Task' : 'Save Changes'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
