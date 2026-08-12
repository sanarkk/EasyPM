import { useState } from 'react'
import type { Page } from '../types'
import type { ApiUser } from '../lib/api'
import { apiRegister, apiLogin } from '../lib/api'

interface Props {
  onNavigate: (page: Page) => void
  onLogin: (token: string, user: ApiUser) => void
}

export default function Register({ onNavigate, onLogin }: Props) {
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await apiRegister(form.username, form.email, form.password)
      // Auto-login after register
      const { token } = await apiLogin(form.username, form.password)
      const user: ApiUser = { _id: '', username: form.username, email: form.email }
      onLogin(token, user)
    } catch (err: any) {
      setError(err.message ?? 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] flex">
      {/* Left panel */}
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
          <p className="text-2xl font-bold text-white leading-snug mb-4">
            Stop chasing<br />teammates.<br />
            <span className="text-blue-400">Let AI handle it.</span>
          </p>
          <p className="text-sm text-slate-400 leading-relaxed">
            EasyPM automates follow-ups, sends smart reminders, and keeps your whole team aligned — without a dedicated project manager.
          </p>
          <div className="mt-8 flex items-center gap-3">
            <div className="flex -space-x-2">
              {['#3b82f6','#8b5cf6','#10b981','#f59e0b'].map((c) => (
                <div key={c} className="w-7 h-7 rounded-full border-2 border-[#1e293b]" style={{ backgroundColor: c }} />
              ))}
            </div>
            <p className="text-xs text-slate-400">Join 12,000+ students and teams</p>
          </div>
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

          <h1 className="text-2xl font-bold text-slate-900 mb-1">Create account</h1>
          <p className="text-sm text-slate-500 mb-8">Free forever for small teams and students.</p>

          {error && (
            <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Username</label>
              <input type="text" required value={form.username} onChange={set('username')} placeholder="e.g. alex_chen"
                className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-400 transition-all bg-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
              <input type="email" required value={form.email} onChange={set('email')} placeholder="you@university.edu"
                className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-400 transition-all bg-white" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
              <input type="password" required value={form.password} onChange={set('password')} placeholder="At least 8 characters"
                className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-400 transition-all bg-white" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-2.5 text-sm font-semibold text-white bg-[#3b82f6] rounded-lg hover:bg-blue-600 active:scale-[0.98] transition-all shadow-sm mt-1 disabled:opacity-60 disabled:cursor-not-allowed">
              {loading ? 'Creating account…' : 'Create my account'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-500 mt-6">
            Already have an account?{' '}
            <button type="button" onClick={() => onNavigate({ name: 'login' })} className="text-[#3b82f6] font-semibold hover:text-blue-700 transition-colors">
              Sign in
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}
