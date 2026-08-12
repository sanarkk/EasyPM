import { useState } from 'react'
import { apiRequestJoin } from '../lib/api'
import { useToast } from '../lib/toast'

interface Props {
  onClose: () => void
}

export default function JoinProjectModal({ onClose }: Props) {
  const { showToast } = useToast()
  const [projectId, setProjectId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async () => {
    const id = projectId.trim()
    if (!id) return
    setLoading(true)
    setError('')
    try {
      const res = await apiRequestJoin(id)
      showToast(res.message ?? 'Join request sent!')
      onClose()
    } catch (err: any) {
      setError(err.message ?? 'Failed to send request')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-semibold text-slate-900">Join a Project</h2>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>

        <p className="text-sm text-slate-500 mb-4">
          Enter the Project ID shared by the project owner. Your request will be sent for approval.
        </p>

        <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Project ID</label>
        <input
          className="w-full px-3 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
          placeholder="e.g. 6650c3f2a1b2c3d4e5f60001"
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          autoFocus
        />

        {error && (
          <div className="mt-3 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>
        )}

        <div className="flex gap-3 mt-5">
          <button type="button" onClick={onClose} disabled={loading}
            className="flex-1 px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors disabled:opacity-60">
            Cancel
          </button>
          <button type="button" onClick={handleSubmit} disabled={loading || !projectId.trim()}
            className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-[#3b82f6] rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-60">
            {loading ? 'Sending…' : 'Send Request'}
          </button>
        </div>
      </div>
    </div>
  )
}
