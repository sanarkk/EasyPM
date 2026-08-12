import { useState, useEffect } from 'react'
import type { Page } from '../types'
import type { ApiUser, ApiProject, ApiTask } from '../lib/api'
import { apiGetProjects, apiGetTasks } from '../lib/api'
import { StatusBadge, PriorityBadge, Avatar } from '../components/Badges'

interface Props {
  onNavigate: (page: Page) => void
  currentUser: ApiUser
}

export default function Dashboard({ onNavigate, currentUser }: Props) {
  const [projects, setProjects] = useState<ApiProject[]>([])
  const [allTasks, setAllTasks] = useState<ApiTask[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const ps = await apiGetProjects()
        setProjects(ps)
        const taskArrays = await Promise.all(ps.map((p) => apiGetTasks(p._id)))
        setAllTasks(taskArrays.flat())
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const today = new Date().toISOString().slice(0, 10)
  const myTasks = allTasks.filter((t) => t.assignee?._id === currentUser._id)
  const completedTasks = myTasks.filter((t) => t.status === 'done')
  const overdueTasks = myTasks.filter((t) => t.dueDate && t.dueDate < today && t.status !== 'done')
  const recentTasks = [...myTasks].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5)

  const stats = [
    { label: 'Projects', value: projects.length, sub: `${projects.filter(p => p.owner._id === currentUser._id).length} owned`, iconBg: 'bg-blue-50', iconColor: 'text-blue-500', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg> },
    { label: 'Total Tasks', value: myTasks.length, sub: `${myTasks.filter(t => t.status === 'in-progress').length} in progress`, iconBg: 'bg-violet-50', iconColor: 'text-violet-500', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/></svg> },
    { label: 'Completed', value: completedTasks.length, sub: `${myTasks.length > 0 ? Math.round((completedTasks.length / myTasks.length) * 100) : 0}% completion rate`, iconBg: 'bg-emerald-50', iconColor: 'text-emerald-500', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg> },
    { label: 'Overdue', value: overdueTasks.length, sub: overdueTasks.length > 0 ? 'Needs attention' : 'All on schedule', iconBg: overdueTasks.length > 0 ? 'bg-red-50' : 'bg-emerald-50', iconColor: overdueTasks.length > 0 ? 'text-red-500' : 'text-emerald-500', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg> },
  ]

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-400 text-sm">Loading…</div>

  return (
    <div className="max-w-7xl mx-auto space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Welcome back, <span className="text-[#3b82f6]">{currentUser.username}</span> 👋
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
        </div>
        <button
          onClick={() => onNavigate({ name: 'projects' })}
          className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#3b82f6] rounded-lg hover:bg-blue-600 transition-colors shadow-sm flex-shrink-0 self-start sm:self-auto"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14"/></svg>
          New Project
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div className={`${s.iconBg} ${s.iconColor} p-2.5 rounded-lg`}>{s.icon}</div>
            </div>
            <p className="text-3xl font-bold text-slate-900 tabular-nums">{s.value}</p>
            <p className="text-sm font-medium text-slate-600 mt-0.5">{s.label}</p>
            <p className="text-xs text-slate-400 mt-0.5">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Recent Tasks */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <h2 className="text-sm font-semibold text-slate-900">My Recent Tasks</h2>
            <span className="text-xs font-medium text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{recentTasks.length}</span>
          </div>
          <button type="button" onClick={() => onNavigate({ name: 'my-tasks' })} className="text-xs font-semibold text-[#3b82f6] hover:text-blue-700 transition-colors">View all →</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60">
                <th className="text-left px-6 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide">Task</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide hidden md:table-cell">Project</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide hidden sm:table-cell">Priority</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide hidden lg:table-cell">Due Date</th>
              </tr>
            </thead>
            <tbody>
              {recentTasks.length === 0 ? (
                <tr><td colSpan={5} className="py-10 text-center text-sm text-slate-400">No tasks assigned to you yet</td></tr>
              ) : recentTasks.map((task) => {
                const project = projects.find((p) => p._id === task.project)
                const isOverdue = task.dueDate && task.dueDate < today && task.status !== 'done'
                return (
                  <tr key={task._id} className={`border-b border-slate-50 last:border-0 hover:bg-slate-50/80 transition-colors cursor-pointer ${isOverdue ? 'bg-red-50/30' : ''}`}
                    onClick={() => onNavigate({ name: 'project-detail', projectId: task.project, tab: 'tasks' })}>
                    <td className="px-6 py-3.5"><span className="font-medium text-slate-800 line-clamp-1">{task.title}</span></td>
                    <td className="px-4 py-3.5 hidden md:table-cell"><span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-md">{project?.name}</span></td>
                    <td className="px-4 py-3.5"><StatusBadge status={task.status} /></td>
                    <td className="px-4 py-3.5 hidden sm:table-cell"><PriorityBadge priority={task.priority} /></td>
                    <td className={`px-4 py-3.5 hidden lg:table-cell text-xs font-medium ${isOverdue ? 'text-red-600' : 'text-slate-400'}`}>{task.dueDate ?? '—'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* My Projects */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-slate-900">My Projects</h2>
          <button type="button" onClick={() => onNavigate({ name: 'projects' })} className="text-xs font-semibold text-[#3b82f6] hover:text-blue-700 transition-colors">View all →</button>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-3 -mx-1 px-1">
          {projects.map((project) => {
            const projectTasks = allTasks.filter((t) => t.project === project._id)
            const done = projectTasks.filter((t) => t.status === 'done').length
            const total = projectTasks.length
            const pct = total > 0 ? Math.round((done / total) * 100) : 0
            return (
              <div key={project._id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex-shrink-0 w-72 hover:shadow-md hover:border-blue-200 transition-all cursor-pointer group"
                onClick={() => onNavigate({ name: 'project-detail', projectId: project._id, tab: 'board' })}>
                <h3 className="font-semibold text-slate-900 text-sm leading-snug group-hover:text-[#3b82f6] transition-colors line-clamp-1 mb-1">{project.name}</h3>
                <p className="text-xs text-slate-500 mb-4 line-clamp-2">{project.description}</p>
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex -space-x-2">
                    {project.members.slice(0, 4).map((m) => <Avatar key={m._id} name={m.username} color="#3b82f6" size={24} />)}
                  </div>
                  <span className="text-xs text-slate-400 ml-auto">{total} tasks</span>
                </div>
                <div>
                  <div className="flex justify-between text-xs text-slate-400 mb-1"><span>{done}/{total} done</span><span className="font-semibold text-slate-600">{pct}%</span></div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: pct === 100 ? '#10b981' : '#3b82f6' }} />
                  </div>
                </div>
              </div>
            )
          })}
          <button type="button" onClick={() => onNavigate({ name: 'projects' })}
            className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl p-5 flex-shrink-0 w-56 flex flex-col items-center justify-center gap-2 hover:border-blue-300 hover:bg-blue-50/30 transition-all group">
            <div className="w-9 h-9 bg-slate-100 group-hover:bg-blue-100 rounded-xl flex items-center justify-center transition-colors">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2.5" className="group-hover:stroke-[#3b82f6] transition-colors"><path d="M12 5v14M5 12h14"/></svg>
            </div>
            <span className="text-xs font-semibold text-slate-400 group-hover:text-[#3b82f6] transition-colors text-center">Create new project</span>
          </button>
        </div>
      </div>
    </div>
  )
}
