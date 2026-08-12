import { useState } from 'react'
import type { ApiTask, ApiUser, CreateTaskPayload, UpdateTaskPayload } from '../lib/api'
import { Avatar } from './Badges'

interface Props {
  task: ApiTask | null
  projectId: string
  members: ApiUser[]
  onSave: (data: CreateTaskPayload | UpdateTaskPayload & { title: string }) => Promise<void>
  onClose: () => void
}

type Status = 'todo' | 'in-progress' | 'done'
type Priority = 'low' | 'medium' | 'high'

const STATUSES: Status[] = ['todo', 'in-progress', 'done']
const PRIORITIES: Priority[] = ['low', 'medium', 'high']
const statusLabels: Record<Status, string> = { todo: 'Todo', 'in-progress': 'In Progress', done: 'Done' }
const priorityLabels: Record<Priority, string> = { low: 'Low', medium: 'Medium', high: 'High' }

export default function TaskModal({ task, projectId, members, onSave, onClose }: Props) {
  const isNew = !task
  const [form, setForm] = useState({
    title: task?.title ?? '',
    description: task?.description ?? '',
    assigneeId: task?.assignee?._id ?? '',
    status: (task?.status ?? 'todo') as Status,
    priority: (task?.priority ?? 'medium') as Priority,
    dueDate: task?.dueDate?.slice(0, 10) ?? '',
  })

  const set = (field: keyof typeof form, value: string) => setForm((f) => ({ ...f, [field]: value }))

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleSave = async () => {
    if (!form.title.trim()) return
    setSaving(true)
    setError('')
    try {
      await onSave({
        title: form.title,
        description: form.description,
        assignee: form.assigneeId || undefined,
        status: form.status,
        priority: form.priority,
        dueDate: form.dueDate || undefined,
      })
    } catch (err: any) {
      setError(err.message ?? 'Failed to save task')
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white h-full w-full max-w-lg shadow-2xl flex flex-col overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="text-lg font-semibold text-slate-900">{isNew ? 'New Task' : 'Edit Task'}</h2>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>

        <div className="flex-1 p-6 space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Title</label>
            <input className="w-full px-3 py-2.5 text-slate-900 font-medium border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Task title..." value={form.title} onChange={(e) => set('title', e.target.value)} />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Description</label>
            <textarea className="w-full px-3 py-2.5 text-slate-700 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              rows={4} placeholder="Add details, context, or acceptance criteria..." value={form.description} onChange={(e) => set('description', e.target.value)} />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Assignee</label>
            <select className="w-full px-3 py-2.5 text-slate-700 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={form.assigneeId} onChange={(e) => set('assigneeId', e.target.value)}>
              <option value="">Unassigned</option>
              {members.map((m) => <option key={m._id} value={m._id}>{m.username}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Status</label>
            <div className="flex gap-2">
              {STATUSES.map((s) => (
                <button type="button" key={s} onClick={() => set('status', s)}
                  className={`flex-1 py-2 text-sm font-medium rounded-lg border transition-all ${form.status === s ? 'bg-[#1e293b] text-white border-[#1e293b]' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'}`}>
                  {statusLabels[s]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Priority</label>
            <div className="flex gap-2">
              {PRIORITIES.map((p) => {
                const colors = {
                  low: form.priority === p ? 'bg-emerald-600 text-white border-emerald-600' : 'text-slate-600 border-slate-200 hover:border-slate-300',
                  medium: form.priority === p ? 'bg-amber-500 text-white border-amber-500' : 'text-slate-600 border-slate-200 hover:border-slate-300',
                  high: form.priority === p ? 'bg-red-600 text-white border-red-600' : 'text-slate-600 border-slate-200 hover:border-slate-300',
                }
                return (
                  <button type="button" key={p} onClick={() => set('priority', p)}
                    className={`flex-1 py-2 text-sm font-medium rounded-lg border bg-white transition-all ${colors[p]}`}>
                    {priorityLabels[p]}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Due Date</label>
            <input type="date" className="w-full px-3 py-2.5 text-slate-700 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={form.dueDate} onChange={(e) => set('dueDate', e.target.value)} />
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-100 space-y-4">
          {error && (
            <div className="px-4 py-2.5 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>
          )}
          {!isNew && task.createdBy && (
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <Avatar name={task.createdBy.username} color="#3b82f6" size={20} />
              <span>Created by {task.createdBy.username} on {task.createdAt?.slice(0, 10)}</span>
            </div>
          )}
          <div className="flex gap-3">
            <button type="button" onClick={onClose} disabled={saving} className="flex-1 px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors disabled:opacity-60">Cancel</button>
            <button type="button" onClick={handleSave} disabled={saving} className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-[#3b82f6] rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-60">
              {saving ? 'Saving…' : isNew ? 'Create Task' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
