import { useState, useEffect } from 'react'
import type { Page } from '../types'
import type { ApiProject } from '../lib/api'
import { apiGetProjects, apiCreateProject, apiDeleteProject, apiGetTasks } from '../lib/api'
import { Avatar } from '../components/Badges'
import ConfirmDialog from '../components/ConfirmDialog'
import { useToast } from '../lib/toast'

interface Props {
  onNavigate: (page: Page) => void
}

export default function Projects({ onNavigate }: Props) {
  const { showToast } = useToast()
  const [projects, setProjects] = useState<ApiProject[]>([])
  const [taskCounts, setTaskCounts] = useState<Record<string, { done: number; total: number }>>({})
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState<ApiProject | null>(null)

  useEffect(() => {
    load()
  }, [])

  async function load() {
    try {
      const ps = await apiGetProjects()
      setProjects(ps)
      const counts: Record<string, { done: number; total: number }> = {}
      await Promise.all(ps.map(async (p) => {
        const tasks = await apiGetTasks(p._id)
        counts[p._id] = { done: tasks.filter(t => t.status === 'done').length, total: tasks.length }
      }))
      setTaskCounts(counts)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    setCreating(true)
    setError('')
    try {
      await apiCreateProject(newName, newDesc)
      setNewName('')
      setNewDesc('')
      setShowCreate(false)
      showToast('Project created')
      load()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setCreating(false)
    }
  }

  const handleDelete = async () => {
    if (!confirmDelete) return
    try {
      await apiDeleteProject(confirmDelete._id)
      setConfirmDelete(null)
      showToast('Project deleted')
      load()
    } catch {}
  }

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-400 text-sm">Loading…</div>

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Projects</h1>
          <p className="text-sm text-slate-500 mt-0.5">{projects.length} active projects</p>
        </div>
        <button type="button" onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#3b82f6] rounded-lg hover:bg-blue-600 transition-colors shadow-sm">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14"/></svg>
          Create Project
        </button>
      </div>

      {/* Create modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowCreate(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold text-slate-900 mb-4">New Project</h3>
            {error && <p className="text-sm text-red-600 mb-3">{error}</p>}
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Project name</label>
                <input autoFocus value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. CS Final Project"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
                <textarea value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="What is this project about?" rows={3}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setShowCreate(false)} className="flex-1 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors">Cancel</button>
                <button type="submit" disabled={creating} className="flex-1 py-2.5 text-sm font-semibold text-white bg-[#3b82f6] rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-60">
                  {creating ? 'Creating…' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {projects.length === 0 ? (
        <EmptyProjects onCreateClick={() => setShowCreate(true)} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {projects.map((project) => {
            const counts = taskCounts[project._id] ?? { done: 0, total: 0 }
            const pct = counts.total > 0 ? Math.round((counts.done / counts.total) * 100) : 0
            const storedUser = localStorage.getItem('user')
            const me = storedUser ? JSON.parse(storedUser) : null
            const isOwner = project.owner._id === me?._id

            return (
              <div key={project._id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col hover:shadow-md transition-shadow">
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-slate-900 text-base leading-snug">{project.name}</h3>
                    {isOwner
                      ? <span className="text-xs font-medium text-[#3b82f6] bg-blue-50 px-2 py-0.5 rounded-full flex-shrink-0 ml-2">Owner</span>
                      : <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full flex-shrink-0 ml-2">Member</span>
                    }
                  </div>
                  <p className="text-sm text-slate-500 mb-4 line-clamp-2">{project.description || 'No description'}</p>
                  <div className="flex items-center gap-2 mb-4">
                    <div className="flex -space-x-2">
                      {project.members.slice(0, 4).map((m) => <Avatar key={m._id} name={m.username} color="#3b82f6" size={28} />)}
                      {project.members.length > 4 && (
                        <div className="w-7 h-7 rounded-full bg-slate-200 border-2 border-white flex items-center justify-center text-xs font-semibold text-slate-600">+{project.members.length - 4}</div>
                      )}
                    </div>
                    <span className="text-xs text-slate-400 ml-1">by {project.owner.username}</span>
                  </div>
                  <div className="mb-4">
                    <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                      <span>{counts.done} of {counts.total} tasks completed</span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-[#3b82f6] rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  <p className="text-xs text-slate-400">Created {project.createdAt.slice(0, 10)}</p>
                </div>
                <div className="flex gap-2 mt-5">
                  <button type="button" onClick={() => onNavigate({ name: 'project-detail', projectId: project._id, tab: 'board' })}
                    className="flex-1 py-2.5 text-sm font-semibold text-[#3b82f6] bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
                    Open Project
                  </button>
                  {isOwner && (
                    <button type="button" onClick={() => setConfirmDelete(project)}
                      className="px-3 py-2.5 text-sm text-red-500 bg-red-50 rounded-lg hover:bg-red-100 transition-colors">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6M10 11v6M14 11v6M9 6V4h6v2"/></svg>
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {confirmDelete && (
        <ConfirmDialog
          title="Delete project?"
          message={`"${confirmDelete.name}" and all its tasks will be permanently deleted. This cannot be undone.`}
          confirmLabel="Delete Project"
          onConfirm={handleDelete}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  )
}

function EmptyProjects({ onCreateClick }: { onCreateClick: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-20 h-20 bg-blue-50 rounded-2xl flex items-center justify-center mb-5">
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="1.5">
          <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
          <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
        </svg>
      </div>
      <h3 className="text-lg font-semibold text-slate-900 mb-2">No projects yet</h3>
      <p className="text-sm text-slate-500 mb-6 max-w-xs">Create your first project to start organizing tasks and collaborating with your team.</p>
      <button type="button" onClick={onCreateClick} className="px-5 py-2.5 text-sm font-semibold text-white bg-[#3b82f6] rounded-lg hover:bg-blue-600 transition-colors">
        Create your first project
      </button>
    </div>
  )
}
