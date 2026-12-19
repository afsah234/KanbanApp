import { useState, type FormEvent } from 'react'
import type { KanbanColumn } from '../../lib/kanban.ts'

const COLUMN_COLORS = [
  { hex: '#60A5FA', label: 'Sky Blue' },
  { hex: '#2563EB', label: 'Electric Blue' },
  { hex: '#102A56', label: 'Deep Navy' },
  { hex: '#0EA5E9', label: 'Azure' },
  { hex: '#6366F1', label: 'Indigo' },
  { hex: '#10B981', label: 'Emerald' },
  { hex: '#F59E0B', label: 'Amber' },
]

type CreateColumnModalProps = {
  open: boolean
  pending: boolean
  onClose: () => void
  onSubmit: (input: { title: string; color: string; isCompleted: boolean }) => Promise<void>
}

export function CreateColumnModal(props: CreateColumnModalProps) {
  if (!props.open) return null
  return <CreateColumnModalBody {...props} />
}

function CreateColumnModalBody({ pending, onClose, onSubmit }: CreateColumnModalProps) {
  const [title, setTitle] = useState('')
  const [color, setColor] = useState('#2563EB')
  const [isCompleted, setIsCompleted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) {
      setError('Column name is required.')
      return
    }
    if (trimmed.length > 60) {
      setError('Column name must be 60 characters or fewer.')
      return
    }
    setError(null)
    await onSubmit({ title: trimmed, color, isCompleted })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1E3F]/55 p-4 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-col-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !pending) onClose()
      }}
    >
      <div className="animate-nb-fade-up w-full max-w-[440px] overflow-hidden rounded-[24px] border border-[#DCE7FA] bg-white shadow-[0_28px_70px_rgba(11,30,63,0.3)]">
        <div className="flex items-center justify-between border-b border-[#E8F0FC] px-6 py-4">
          <h2 id="create-col-title" className="text-lg font-bold tracking-[-0.02em] text-[#14213D]">
            Add Custom Column
          </h2>
          <button
            type="button"
            disabled={pending}
            onClick={onClose}
            aria-label="Close modal"
            className="grid h-8 w-8 place-items-center rounded-lg text-[#64789E] hover:bg-[#EFF5FF] hover:text-[#102A56]"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 px-6 py-5">
            {error ? (
              <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] font-medium text-[#B91C1C]">
                {error}
              </div>
            ) : null}

            <div>
              <label htmlFor="new-col-name" className="mb-1.5 block text-[13px] font-semibold text-[#14213D]">
                Column name
              </label>
              <input
                id="new-col-name"
                type="text"
                autoFocus
                maxLength={60}
                value={title}
                disabled={pending}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g., QA Review, Blocked, Backlog"
                className="w-full rounded-xl border border-[#D6E3F8] bg-white px-3.5 py-2.5 text-[14.5px] text-[#14213D] outline-none transition placeholder:text-[#94A3C0] focus:border-[#2563EB] focus:ring-4 focus:ring-[#2563EB]/14"
              />
            </div>

            <div>
              <span className="mb-2 block text-[13px] font-semibold text-[#14213D]">Accent color</span>
              <div className="flex flex-wrap gap-2.5">
                {COLUMN_COLORS.map((swatch) => (
                  <button
                    key={swatch.hex}
                    type="button"
                    aria-label={swatch.label}
                    onClick={() => setColor(swatch.hex)}
                    className={`grid h-8 w-8 place-items-center rounded-full transition ${
                      color === swatch.hex ? 'ring-2 ring-[#2563EB] ring-offset-2' : 'opacity-80 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  >
                    {color === swatch.hex ? <span className="h-2.5 w-2.5 rounded-full bg-white" /> : null}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#E5EEFC] bg-[#F8FAFF] p-3">
              <input
                type="checkbox"
                checked={isCompleted}
                disabled={pending}
                onChange={(event) => setIsCompleted(event.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[#2563EB]"
              />
              <span>
                <span className="block text-[13px] font-semibold text-[#14213D]">Completion column</span>
                <span className="block text-[12px] text-[#64789E]">
                  Tasks placed here count as completed in dashboard stats.
                </span>
              </span>
            </label>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-[#E8F0FC] bg-[#F8FAFF] px-6 py-4">
            <button
              type="button"
              disabled={pending}
              onClick={onClose}
              className="rounded-xl border border-[#D6E3F8] bg-white px-4 py-2 text-[13.5px] font-semibold text-[#334669] hover:bg-[#EFF5FF]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={pending}
              className="rounded-xl bg-gradient-to-b from-[#2563EB] to-[#1D4ED8] px-4 py-2 text-[13.5px] font-semibold text-white shadow-[0_8px_18px_rgba(37,99,235,0.28)] hover:from-[#2B6BF3] hover:to-[#1E40AF] disabled:opacity-60"
            >
              {pending ? 'Creating…' : 'Create Column'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

type DeleteColumnModalProps = {
  column: KanbanColumn | null
  otherColumns: KanbanColumn[]
  taskCount: number
  pending: boolean
  onClose: () => void
  onConfirm: (reassignColumnId: string | null) => Promise<void>
}

export function DeleteColumnModal(props: DeleteColumnModalProps) {
  if (!props.column) return null
  return <DeleteColumnModalBody key={props.column.id} {...props} column={props.column} />
}

function DeleteColumnModalBody({
  column,
  otherColumns,
  taskCount,
  pending,
  onClose,
  onConfirm,
}: Omit<DeleteColumnModalProps, 'column'> & { column: KanbanColumn }) {
  const [strategy, setStrategy] = useState<'move' | 'delete'>(otherColumns.length > 0 ? 'move' : 'delete')
  const [targetId, setTargetId] = useState(otherColumns[0]?.id ?? '')

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1E3F]/55 p-4 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-col-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !pending) onClose()
      }}
    >
      <div className="animate-nb-fade-up w-full max-w-[440px] overflow-hidden rounded-[24px] border border-[#DCE7FA] bg-white shadow-[0_28px_70px_rgba(11,30,63,0.3)]">
        <div className="border-b border-[#E8F0FC] px-6 py-4">
          <h2 id="delete-col-title" className="text-lg font-bold tracking-[-0.02em] text-[#14213D]">
            Delete “{column.title}”?
          </h2>
          <p className="mt-1 text-[13.5px] text-[#52658A]">
            {taskCount === 0
              ? 'This column is empty and will be permanently removed.'
              : `This column currently holds ${taskCount} ${taskCount === 1 ? 'task' : 'tasks'}.`}
          </p>
        </div>

        {taskCount > 0 ? (
          <div className="space-y-3 px-6 py-5">
            {otherColumns.length > 0 ? (
              <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#DCE7FA] bg-[#F8FAFF] p-3">
                <input
                  type="radio"
                  name="delete-col-strategy"
                  checked={strategy === 'move'}
                  onChange={() => setStrategy('move')}
                  className="mt-1 accent-[#2563EB]"
                />
                <div className="w-full">
                  <span className="block text-[13.5px] font-semibold text-[#14213D]">Move tasks to another column</span>
                  <select
                    value={targetId}
                    disabled={strategy !== 'move' || pending}
                    onChange={(event) => setTargetId(event.target.value)}
                    className="mt-2 w-full rounded-lg border border-[#D6E3F8] bg-white px-2.5 py-2 text-[13px] text-[#14213D] outline-none focus:border-[#2563EB]"
                  >
                    {otherColumns.map((col) => (
                      <option key={col.id} value={col.id}>
                        {col.title}
                      </option>
                    ))}
                  </select>
                </div>
              </label>
            ) : null}

            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2]/60 p-3">
              <input
                type="radio"
                name="delete-col-strategy"
                checked={strategy === 'delete'}
                onChange={() => setStrategy('delete')}
                className="mt-1 accent-[#DC2626]"
              />
              <div>
                <span className="block text-[13.5px] font-semibold text-[#B91C1C]">Delete column and its tasks</span>
                <span className="block text-[12px] text-[#991B1B]/80">This action cannot be undone.</span>
              </div>
            </label>
          </div>
        ) : null}

        <div className="flex items-center justify-end gap-2.5 border-t border-[#E8F0FC] bg-[#F8FAFF] px-6 py-4">
          <button
            type="button"
            disabled={pending}
            onClick={onClose}
            className="rounded-xl border border-[#D6E3F8] bg-white px-4 py-2 text-[13.5px] font-semibold text-[#334669] hover:bg-[#EFF5FF]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => void onConfirm(taskCount > 0 && strategy === 'move' ? targetId : null)}
            className="rounded-xl bg-[#DC2626] px-4 py-2 text-[13.5px] font-semibold text-white transition hover:bg-[#B91C1C] disabled:opacity-60"
          >
            {pending ? 'Deleting…' : 'Delete Column'}
          </button>
        </div>
      </div>
    </div>
  )
}
