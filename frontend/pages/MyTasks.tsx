import { useState, useEffect } from 'react'
import type { Page } from '../types'
import type { ApiUser, ApiProject, ApiTask } from '../lib/api'
import { apiGetProjects, apiGetTasks } from '../lib/api'
import { StatusBadge, PriorityBadge } from '../components/Badges'

interface Props {
  onNavigate: (page: Page) => void
  currentUser: ApiUser
}

export default function MyTasks({ onNavigate, currentUser }: Props) {
  const [projects, setProjects] = useState<ApiProject[]>([])
  const [tasks, setTasks] = useState<ApiTask[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [projectFilter, setProjectFilter] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const ps = await apiGetProjects()
        setProjects(ps)
        const taskArrays = await Promise.all(ps.map((p) => apiGetTasks(p._id)))
        setTasks(taskArrays.flat())
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const today = new Date().toISOString().slice(0, 10)
  const myTasks = tasks.filter((t) => t.assignee?._id === currentUser._id)

  const filtered = myTasks.filter((t) => {
    if (statusFilter && t.status !== statusFilter) return false
    if (priorityFilter && t.priority !== priorityFilter) return false
    if (projectFilter && t.project !== projectFilter) return false
    return true
  })

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-400 text-sm">Loading…</div>

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Tasks</h1>
          <p className="text-sm text-slate-500 mt-0.5">{myTasks.length} tasks assigned to you</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 mb-5">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          className="text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
          <option value="">All Statuses</option>
          <option value="todo">Todo</option>
          <option value="in-progress">In Progress</option>
          <option value="done">Done</option>
        </select>
        <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}
          className="text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
          <option value="">All Priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <select value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)}
          className="text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
          <option value="">All Projects</option>
          {projects.map((p) => <option key={p._id} value={p._id}>{p.name}</option>)}
        </select>
        {(statusFilter || priorityFilter || projectFilter) && (
          <button type="button" onClick={() => { setStatusFilter(''); setPriorityFilter(''); setProjectFilter('') }}
            className="text-sm text-slate-500 hover:text-slate-700 px-2 py-2 flex items-center gap-1">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
            Clear filters
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Task</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">Project</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden sm:table-cell">Priority</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Due Date</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((task) => {
                const project = projects.find((p) => p._id === task.project)
                const isOverdue = task.dueDate && task.dueDate < today && task.status !== 'done'
                return (
                  <tr key={task._id} className={`border-b border-slate-50 hover:bg-slate-50/60 transition-colors ${isOverdue ? 'bg-red-50/40' : ''}`}>
                    <td className="px-5 py-3.5"><span className="font-medium text-slate-800 line-clamp-1">{task.title}</span></td>
                    <td className="px-4 py-3.5 hidden md:table-cell">
                      <button type="button" onClick={() => onNavigate({ name: 'project-detail', projectId: task.project, tab: 'board' })}
                        className="text-[#3b82f6] font-medium hover:text-blue-700 text-sm">{project?.name}</button>
                    </td>
                    <td className="px-4 py-3.5"><StatusBadge status={task.status} /></td>
                    <td className="px-4 py-3.5 hidden sm:table-cell"><PriorityBadge priority={task.priority} /></td>
                    <td className={`px-4 py-3.5 text-sm ${isOverdue ? 'text-red-600 font-semibold' : 'text-slate-500'}`}>
                      {task.dueDate ?? '—'}
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={5} className="py-16 text-center text-sm text-slate-400">No tasks match your filters</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
