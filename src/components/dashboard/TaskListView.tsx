import {
  formatShortDate,
  isTaskOverdue,
  type KanbanColumn,
  type KanbanTask,
} from '../../lib/kanban.ts'

type TaskListViewProps = {
  columns: KanbanColumn[]
  tasks: KanbanTask[]
  completedColumnIds: Set<string>
  onSelectTask: (task: KanbanTask) => void
  onMoveTask: (taskId: string, targetColumnId: string) => Promise<void>
  onDuplicateTask: (task: KanbanTask) => Promise<void>
  onDeleteTask: (task: KanbanTask) => Promise<void>
  onCreateTask: () => void
}

export function TaskListView({
  columns,
  tasks,
  completedColumnIds,
  onSelectTask,
  onMoveTask,
  onDuplicateTask,
  onDeleteTask,
  onCreateTask,
}: TaskListViewProps) {
  return (
    <section className="overflow-hidden rounded-[22px] border border-[#DCE7FA] bg-white shadow-[0_14px_34px_rgba(16,42,86,0.05)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDF3FF] px-5 py-4">
        <div>
          <h2 className="text-[16px] font-bold text-[#14213D]">All Tasks ({tasks.length})</h2>
          <p className="text-[12.5px] text-[#52658A]">Click any row to edit details or switch columns inline.</p>
        </div>
        <button
          type="button"
          onClick={onCreateTask}
          className="rounded-xl bg-[#2563EB] px-3.5 py-2 text-[13px] font-semibold text-white transition hover:bg-[#1D4ED8]"
        >
          + New Task
        </button>
      </div>

      {tasks.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-semibold text-[#14213D]">No tasks to display</p>
          <p className="mt-1 text-[13px] text-[#64789E]">Create a task or adjust your active filters.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-[#EDF3FF] bg-[#F8FAFF] text-[11.5px] font-bold tracking-wider text-[#52658A] uppercase">
                <th className="px-5 py-3">Task</th>
                <th className="px-4 py-3">Column</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Deadline</th>
                <th className="px-4 py-3">Assignee</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0F5FF]">
              {tasks.map((task) => {
                const overdue = isTaskOverdue(task, completedColumnIds)
                return (
                  <tr key={task.id} className="transition hover:bg-[#F7FAFF]">
                    <td className="max-w-[320px] px-5 py-3.5">
                      <button
                        type="button"
                        onClick={() => onSelectTask(task)}
                        className="block text-left font-semibold text-[#14213D] hover:text-[#2563EB]"
                      >
                        {task.title}
                      </button>
                      {task.labels.length > 0 ? (
                        <div className="mt-1 flex flex-wrap gap-1">
                          {task.labels.slice(0, 3).map((label) => (
                            <span
                              key={label}
                              className="rounded bg-[#EFF5FF] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#2563EB]"
                            >
                              {label}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        aria-label={`Change column for ${task.title}`}
                        value={task.columnId}
                        onChange={(event) => void onMoveTask(task.id, event.target.value)}
                        className="rounded-lg border border-[#D6E3F8] bg-white px-2.5 py-1.5 text-[12.5px] font-semibold text-[#14213D] outline-none focus:border-[#2563EB]"
                      >
                        {columns.map((col) => (
                          <option key={col.id} value={col.id}>
                            {col.title}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-full bg-[#EFF5FF] px-2.5 py-1 text-[11.5px] font-semibold text-[#1D4ED8] capitalize">
                        {task.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      {task.dueDate ? (
                        <span className={`text-[12.5px] font-semibold ${overdue ? 'text-[#DC2626]' : 'text-[#334669]'}`}>
                          {overdue ? 'Overdue · ' : ''}
                          {formatShortDate(task.dueDate)}
                        </span>
                      ) : (
                        <span className="text-[#94A3C0]">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-[12.5px] text-[#334669]">{task.assignee || '—'}</td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSelectTask(task)}
                          className="rounded-lg border border-[#DCE7FA] px-2.5 py-1 text-[12px] font-semibold text-[#14213D] hover:bg-[#EFF5FF]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void onDuplicateTask(task)}
                          className="rounded-lg border border-[#DCE7FA] px-2.5 py-1 text-[12px] font-semibold text-[#2563EB] hover:bg-[#EFF5FF]"
                        >
                          Duplicate
                        </button>
                        <button
                          type="button"
                          onClick={() => void onDeleteTask(task)}
                          className="rounded-lg border border-[#FECACA] px-2.5 py-1 text-[12px] font-semibold text-[#DC2626] hover:bg-[#FEF2F2]"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
