import { useState } from 'react'
import type { Page } from '../types'
import type { ApiUser } from '../lib/api'
import { apiLogin, apiGetProjects } from '../lib/api'

interface Props {
  onNavigate: (page: Page) => void
  onLogin: (token: string, user: ApiUser) => void
}

export default function Login({ onNavigate, onLogin }: Props) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { token } = await apiLogin(username, password)
      // Decode JWT payload to get the real userId (no crypto verification needed client-side)
      const payload = JSON.parse(atob(token.split('.')[1]))
      const userId: string = payload.userId
      // Store token so the projects call is authenticated
      localStorage.setItem('token', token)
      const projects = await apiGetProjects()
      // Find the current user's full record anywhere in the projects (owner or member)
      let found: ApiUser | undefined
      for (const p of projects) {
        if (p.owner._id === userId) { found = p.owner; break }
        const m = p.members.find((m) => m._id === userId)
        if (m) { found = m; break }
      }
      const user: ApiUser = found ?? { _id: userId, username, email: '' }
      localStorage.removeItem('token') // let App.handleLogin set it properly
      onLogin(token, user)
    } catch (err: any) {
      setError(err.message ?? 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] flex">
      {/* Left panel — hidden on mobile */}
      <div className="hidden lg:flex flex-col justify-between w-[420px] bg-[#1e293b] p-12 flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-[#3b82f6] rounded-lg flex items-center justify-center">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
            </svg>
          </div>
          <span className="text-white font-bold text-lg tracking-tight">EasyPM</span>
        </div>
        <div>
          <div className="space-y-4 mb-10">
            {[
              { icon: '🤖', title: 'AI-powered follow-ups', desc: 'Automatic reminders and status updates so nothing slips.' },
              { icon: '⚡', title: 'Works for any team', desc: 'Student groups, startup squads, or class projects.' },
              { icon: '📊', title: 'Instant insights', desc: 'Burndown charts and member contribution in one click.' },
            ].map((f) => (
              <div key={f.title} className="flex items-start gap-3.5">
                <div className="text-lg mt-0.5">{f.icon}</div>
                <div>
                  <p className="text-sm font-semibold text-white">{f.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500">Trusted by 2,400+ student teams at 180+ universities.</p>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 bg-[#3b82f6] rounded-lg flex items-center justify-center">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
              </svg>
            </div>
            <span className="font-bold text-lg text-slate-900">EasyPM</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-900 mb-1">Sign in</h1>
          <p className="text-sm text-slate-500 mb-8">Welcome back. Enter your credentials to continue.</p>

          {error && (
            <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Username</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="your_username"
                className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-400 transition-all bg-white"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 block mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 pr-10 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-400 transition-all bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPwd
                    ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24M1 1l22 22"/></svg>
                    : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  }
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 text-sm font-semibold text-white bg-[#3b82f6] rounded-lg hover:bg-blue-600 active:scale-[0.98] transition-all shadow-sm mt-1 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'Signing in…' : 'Sign in to EasyPM'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            No account?{' '}
            <button type="button" onClick={() => onNavigate({ name: 'register' })} className="text-[#3b82f6] font-semibold hover:text-blue-700 transition-colors">
              Create one free
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}
