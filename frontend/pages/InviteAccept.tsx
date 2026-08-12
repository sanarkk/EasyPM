import { useState } from 'react'
import type { Page } from '../types'
import type { ApiUser } from '../lib/api'
import { apiAcceptInvite } from '../lib/api'

interface Props {
  token: string
  currentUser: ApiUser
  onNavigate: (page: Page) => void
}

export default function InviteAccept({ token, currentUser, onNavigate }: Props) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleAccept = async () => {
    setLoading(true)
    setError('')
    try {
      const { projectId } = await apiAcceptInvite(token)
      onNavigate({ name: 'project-detail', projectId, tab: 'board' })
    } catch (err: any) {
      setError(err.message ?? 'Failed to accept invite')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] flex items-center justify-center p-4">
      <div className="w-full max-w-md text-center">
        <div className="inline-flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-[#3b82f6] rounded-xl flex items-center justify-center shadow-md">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
            </svg>
          </div>
          <span className="text-2xl font-bold text-[#1e293b] tracking-tight">EasyPM</span>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
          <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2">
              <path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M22 11l-3-3m0 0l-3 3m3-3v8"/>
            </svg>
          </div>

          <h1 className="text-xl font-semibold text-slate-900 mb-2">You have been invited!</h1>
          <p className="text-sm text-slate-500 mb-2">Signed in as <span className="font-medium text-slate-700">{currentUser.username}</span></p>
          <p className="text-sm text-slate-500 mb-6">Click below to accept the invite and join the project.</p>

          {error && (
            <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>
          )}

          <button type="button" onClick={handleAccept} disabled={loading}
            className="w-full py-2.5 text-sm font-semibold text-white bg-[#3b82f6] rounded-lg hover:bg-blue-600 transition-colors mb-3 disabled:opacity-60">
            {loading ? 'Joining…' : 'Accept & Join Project'}
          </button>

          <button type="button" onClick={() => onNavigate({ name: 'dashboard' })} className="text-sm text-slate-500 hover:text-slate-700">
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  )
}
