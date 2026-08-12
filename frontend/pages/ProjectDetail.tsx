import { useState, useEffect } from 'react'
import type { Page } from '../types'
import type { ApiUser, ApiProject, ApiTask, ApiJoinRequest } from '../lib/api'
import {
  apiGetProject, apiGetTasks, apiCreateTask, apiUpdateTask,
  apiDeleteTask, apiUpdateProject, apiDeleteProject,
  apiListJoinRequests, apiReviewJoinRequest
} from '../lib/api'
import { StatusBadge, PriorityBadge, Avatar } from '../components/Badges'
import TaskModal from '../components/TaskModal'
import ConfirmDialog from '../components/ConfirmDialog'
import { useToast } from '../lib/toast'

interface Props {
  projectId: string
  initialTab: string
  onNavigate: (page: Page) => void
  currentUser: ApiUser
}

const COLUMNS = [
  { status: 'todo' as const, label: 'To Do', color: 'text-slate-600', dot: 'bg-slate-400' },
  { status: 'in-progress' as const, label: 'In Progress', color: 'text-blue-700', dot: 'bg-blue-500' },
  { status: 'done' as const, label: 'Done', color: 'text-emerald-700', dot: 'bg-emerald-500' },
]

export default function ProjectDetail({ projectId, initialTab, onNavigate, currentUser }: Props) {
  const { showToast } = useToast()
  const [tab, setTab] = useState(initialTab || 'board')
  const [project, setProject] = useState<ApiProject | null>(null)
  const [tasks, setTasks] = useState<ApiTask[]>([])
  const [loading, setLoading] = useState(true)
  const [editingTask, setEditingTask] = useState<ApiTask | null | 'new'>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const [confirmDeleteProject, setConfirmDeleteProject] = useState(false)
  const [joinRequests, setJoinRequests] = useState<ApiJoinRequest[]>([])
  const [statusFilter, setStatusFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')
  const [projectName, setProjectName] = useState('')
  const [projectDesc, setProjectDesc] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => { load() }, [projectId])

  async function load() {
    try {
      const [p, t] = await Promise.all([apiGetProject(projectId), apiGetTasks(projectId)])
      setProject(p)
      setTasks(t)
      setProjectName(p.name)
      setProjectDesc(p.description ?? '')
    } finally {
      setLoading(false)
    }
  }

  async function loadJoinRequests() {
    try {
      const reqs = await apiListJoinRequests(projectId)
      setJoinRequests(reqs)
    } catch {
      // non-owner — ignore 403
    }
  }

  const handleTabChange = (t: string) => {
    setTab(t)
    if (t === 'settings') loadJoinRequests()
  }

  const saveTask = async (data: Partial<ApiTask> & { title: string }) => {
    try {
      if (editingTask && editingTask !== 'new') {
        const updated = await apiUpdateTask(projectId, editingTask._id, data)
        setTasks((prev) => prev.map((t) => t._id === updated._id ? updated : t))
        showToast('Task updated')
      } else {
        const created = await apiCreateTask(projectId, data)
        setTasks((prev) => [...prev, created])
        showToast('Task created')
      }
      setEditingTask(null)
    } catch (err) {
      throw err // re-throw so TaskModal can display the error
    }
  }

  const deleteTask = async (id: string) => {
    await apiDeleteTask(projectId, id)
    setTasks((prev) => prev.filter((t) => t._id !== id))
    setConfirmDelete(null)
    showToast('Task deleted')
  }

  const handleReviewRequest = async (requestId: string, action: 'approve' | 'reject') => {
    try {
      await apiReviewJoinRequest(projectId, requestId, action)
      showToast(action === 'approve' ? 'Member approved' : 'Request rejected')
      // If approved, reload the project to get updated members list
      if (action === 'approve') {
        const updated = await apiGetProject(projectId)
        setProject(updated)
      }
      setJoinRequests((prev) => prev.filter((r) => r._id !== requestId))
    } catch (err: any) {
      showToast(err.message ?? 'Failed')
    }
  }

  const handleSaveProject = async () => {
    setSaving(true)
    try {
      const updated = await apiUpdateProject(projectId, { name: projectName, description: projectDesc })
      setProject(updated)
      showToast('Project saved')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteProject = async () => {
    await apiDeleteProject(projectId)
    showToast('Project deleted')
    onNavigate({ name: 'projects' })
  }

  const filteredTasks = tasks.filter((t) => {
    if (statusFilter && t.status !== statusFilter) return false
    if (priorityFilter && t.priority !== priorityFilter) return false
    return true
  })

  const today = new Date().toISOString().slice(0, 10)

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-400 text-sm">Loading…</div>
  if (!project) return <div className="text-center py-20 text-slate-400">Project not found.</div>

  const isOwner = project.owner._id === currentUser._id
  const tabs = ['board', 'tasks', 'members', ...(isOwner ? ['settings'] : [])]

  return (
    <div className="max-w-7xl mx-auto">
      {/* Project header */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold text-slate-900 truncate">{project.name}</h1>
          <p className="text-sm text-slate-500 mt-1 max-w-xl leading-relaxed">{project.description}</p>
          <div className="flex flex-wrap items-center gap-3 mt-3">
            <div className="flex -space-x-2">
              {project.members.map((m) => <Avatar key={m._id} name={m.username} color="#3b82f6" size={28} />)}
            </div>
            <span className="text-xs text-slate-400">{project.members.length} members</span>
          </div>
        </div>
        <button type="button" onClick={() => onNavigate({ name: 'statistics', projectId })}
          className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#3b82f6] bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors flex-shrink-0 self-start">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 3v18h18M7 16l4-4 4 4 4-4"/></svg>
          Statistics
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-slate-200 mb-6 -mx-1 px-1">
        {tabs.map((t) => {
          const labels: Record<string, string> = { board: 'Board', tasks: 'Task List', members: 'Members', settings: 'Settings' }
          const isActive = tab === t
          return (
            <button key={t} onClick={() => handleTabChange(t)}
              className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-all -mb-px ${
                isActive ? 'border-[#3b82f6] text-[#3b82f6]' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
              }`}>
              {labels[t]}
            </button>
          )
        })}
      </div>

      {/* BOARD */}
      {tab === 'board' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {COLUMNS.map((col) => {
            const colTasks = tasks.filter((t) => t.status === col.status)
            return (
              <div key={col.status} className="flex flex-col bg-slate-50 rounded-xl border border-slate-200 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 bg-white">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${col.dot}`} />
                    <span className={`text-sm font-semibold ${col.color}`}>{col.label}</span>
                    <span className="text-xs font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded-full">{colTasks.length}</span>
                  </div>
                  <button type="button" onClick={() => setEditingTask('new')} className="p-1 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14"/></svg>
                  </button>
                </div>
                <div className="flex-1 p-3 space-y-2.5 min-h-[240px]">
                  {colTasks.map((task) => {
                    const isOverdue = task.dueDate && task.dueDate < today && task.status !== 'done'
                    return (
                      <div key={task._id} onClick={() => setEditingTask(task)}
                        className={`bg-white rounded-lg border shadow-sm p-3.5 cursor-pointer hover:shadow-md hover:border-blue-200 hover:-translate-y-0.5 transition-all duration-150 ${isOverdue ? 'border-red-200 bg-red-50/30' : 'border-slate-200'}`}>
                        <div className="flex items-start justify-between gap-2 mb-2.5">
                          <p className="text-sm font-medium text-slate-800 leading-snug flex-1">{task.title}</p>
                          <PriorityBadge priority={task.priority} />
                        </div>
                        <div className="flex items-center justify-between">
                          {task.assignee
                            ? <div className="flex items-center gap-1.5"><Avatar name={task.assignee.username} color="#3b82f6" size={20} /><span className="text-xs text-slate-400">{task.assignee.username}</span></div>
                            : <span />
                          }
                          {task.dueDate && (
                            <div className={`flex items-center gap-1 text-xs ${isOverdue ? 'text-red-500 font-medium' : 'text-slate-400'}`}>
                              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
                              {task.dueDate.slice(0, 10)}
                            </div>
                          )}
                        </div>
                      </div>
                    )
                  })}
                  {colTasks.length === 0 && (
                    <button type="button" onClick={() => setEditingTask('new')} className="w-full border-2 border-dashed border-slate-200 rounded-lg p-4 text-center text-xs text-slate-300 hover:border-blue-200 hover:text-blue-400 hover:bg-blue-50/30 transition-all">
                      + Add first task
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* TASK LIST */}
      {tab === 'tasks' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="flex flex-wrap items-center gap-3 px-5 py-3.5 border-b border-slate-100 bg-slate-50/60">
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
              className="text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white min-w-[140px]">
              <option value="">All Statuses</option>
              <option value="todo">Todo</option>
              <option value="in-progress">In Progress</option>
              <option value="done">Done</option>
            </select>
            <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}
              className="text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white min-w-[140px]">
              <option value="">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            <div className="ml-auto">
              <button type="button" onClick={() => setEditingTask('new')}
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#3b82f6] rounded-lg hover:bg-blue-600 transition-colors">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14"/></svg>
                Add Task
              </button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide">Title</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide hidden sm:table-cell">Assignee</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide hidden md:table-cell">Priority</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide hidden lg:table-cell">Due</th>
                  <th className="px-4 py-3 w-20"></th>
                </tr>
              </thead>
              <tbody>
                {filteredTasks.map((task) => {
                  const isOverdue = task.dueDate && task.dueDate < today && task.status !== 'done'
                  return (
                    <tr key={task._id} className={`border-b border-slate-50 last:border-0 hover:bg-slate-50/60 transition-colors group ${isOverdue ? 'bg-red-50/20' : ''}`}>
                      <td className="px-5 py-3.5">
                        <button type="button" onClick={() => setEditingTask(task)} className="font-medium text-slate-800 hover:text-[#3b82f6] text-left line-clamp-1 transition-colors">{task.title}</button>
                      </td>
                      <td className="px-4 py-3.5 hidden sm:table-cell">
                        {task.assignee && <div className="flex items-center gap-2"><Avatar name={task.assignee.username} color="#3b82f6" size={22} /><span className="text-xs text-slate-500">{task.assignee.username}</span></div>}
                      </td>
                      <td className="px-4 py-3.5"><StatusBadge status={task.status} /></td>
                      <td className="px-4 py-3.5 hidden md:table-cell"><PriorityBadge priority={task.priority} /></td>
                      <td className={`px-4 py-3.5 hidden lg:table-cell text-xs ${isOverdue ? 'text-red-600 font-semibold' : 'text-slate-400'}`}>{task.dueDate?.slice(0, 10) ?? '—'}</td>
                      <td className="px-4 py-3.5">
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button type="button" onClick={() => setEditingTask(task)} className="p-1.5 rounded-md hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                          </button>
                          <button type="button" onClick={() => setConfirmDelete(task._id)} className="p-1.5 rounded-md hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6M10 11v6M14 11v6M9 6V4h6v2"/></svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
                {filteredTasks.length === 0 && (
                  <tr><td colSpan={6} className="py-14 text-center text-sm text-slate-400">No tasks found</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MEMBERS */}
      {tab === 'members' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
            <h3 className="text-sm font-semibold text-slate-900">{project.members.length} Members</h3>
          </div>
          <div className="divide-y divide-slate-50">
            {project.members.map((m) => {
              const memberTasks = tasks.filter((t) => t.assignee?._id === m._id)
              const completed = memberTasks.filter((t) => t.status === 'done').length
              const role = m._id === project.owner._id ? 'owner' : 'member'
              return (
                <div key={m._id} className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50/60 transition-colors">
                  <Avatar name={m.username} color="#3b82f6" size={42} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900">{m.username}</p>
                    <p className="text-xs text-slate-400">{m.email}</p>
                  </div>
                  <div className="text-right hidden sm:block">
                    <p className="text-xs font-semibold text-slate-700">{memberTasks.length} tasks</p>
                    <p className="text-xs text-emerald-600">{completed} done</p>
                  </div>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full flex-shrink-0 ${role === 'owner' ? 'bg-[#1e293b] text-white' : 'bg-slate-100 text-slate-600'}`}>
                    {role === 'owner' ? 'Owner' : 'Member'}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* SETTINGS */}
      {tab === 'settings' && isOwner && (
        <div className="max-w-lg space-y-5">
          {/* Project ID */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-3">
            <h3 className="text-base font-semibold text-slate-900">Project ID</h3>
            <p className="text-xs text-slate-500">Share this ID with teammates so they can request to join.</p>
            <div className="flex items-center gap-2">
              <code className="flex-1 px-3.5 py-2.5 text-sm font-mono bg-slate-50 border border-slate-200 rounded-lg text-slate-700 select-all break-all">
                {projectId}
              </code>
              <button type="button"
                onClick={() => { navigator.clipboard.writeText(projectId); showToast('Project ID copied') }}
                className="flex-shrink-0 px-3 py-2.5 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">
                Copy
              </button>
            </div>
          </div>

          {/* Join Requests */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h3 className="text-base font-semibold text-slate-900">Join Requests</h3>
              {joinRequests.length > 0 && (
                <span className="text-xs font-bold text-white bg-[#3b82f6] px-2 py-0.5 rounded-full">{joinRequests.length}</span>
              )}
            </div>
            {joinRequests.length === 0 ? (
              <p className="px-6 py-8 text-sm text-slate-400 text-center">No pending requests</p>
            ) : (
              <div className="divide-y divide-slate-50">
                {joinRequests.map((req) => (
                  <div key={req._id} className="flex items-center gap-4 px-6 py-3.5">
                    <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-600 flex-shrink-0">
                      {req.user.username.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-slate-800">{req.user.username}</p>
                      <p className="text-xs text-slate-400">{req.user.email}</p>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <button type="button" onClick={() => handleReviewRequest(req._id, 'approve')}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors">
                        Approve
                      </button>
                      <button type="button" onClick={() => handleReviewRequest(req._id, 'reject')}
                        className="px-3 py-1.5 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors">
                        Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Project details */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">Project Details</h3>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Project name</label>
              <input value={projectName} onChange={(e) => setProjectName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-400 transition-all" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
              <textarea value={projectDesc} onChange={(e) => setProjectDesc(e.target.value)} rows={3}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none transition-all" />
            </div>
            <button type="button" onClick={handleSaveProject} disabled={saving}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#3b82f6] rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-60">
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
          <div className="bg-white rounded-xl border border-red-200 shadow-sm p-6">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-red-700 mb-1">Delete Project</h3>
                <p className="text-xs text-slate-500 mb-4">This will permanently delete the project and all {tasks.length} tasks. This cannot be undone.</p>
                <button type="button" onClick={() => setConfirmDeleteProject(true)} className="px-4 py-2 text-sm font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors">
                  Delete Project
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {editingTask !== null && (
        <TaskModal
          task={editingTask === 'new' ? null : editingTask}
          projectId={projectId}
          members={project.members}
          onSave={saveTask}
          onClose={() => setEditingTask(null)}
        />
      )}
      {confirmDelete && (
        <ConfirmDialog title="Delete task?" message="This task will be permanently deleted. This action cannot be undone."
          onConfirm={() => deleteTask(confirmDelete)} onCancel={() => setConfirmDelete(null)} />
      )}
      {confirmDeleteProject && (
        <ConfirmDialog title="Delete project?" message={`"${project.name}" and all its tasks will be permanently deleted. This cannot be undone.`}
          confirmLabel="Delete Project" onConfirm={handleDeleteProject} onCancel={() => setConfirmDeleteProject(false)} />
      )}
    </div>
  )
}
