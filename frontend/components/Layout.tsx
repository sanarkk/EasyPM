import { useState } from 'react'
import type { Page } from '../types'
import type { ApiUser } from '../lib/api'
import { Avatar } from './Badges'
import JoinProjectModal from './JoinProjectModal'

interface Props {
  page: Page
  onNavigate: (page: Page) => void
  currentUser: ApiUser
  onLogout: () => void
  children: React.ReactNode
}

interface NavItem {
  label: string
  pageName: Page['name']
  icon: React.ReactNode
  navigate: () => Page
}

export default function Layout({ page, onNavigate, currentUser, onLogout, children }: Props) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const activePage = page.name

  const navItems: NavItem[] = [
    {
      label: 'Dashboard',
      pageName: 'dashboard',
      navigate: () => ({ name: 'dashboard' }),
      icon: (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="7" height="7" rx="1.5"/>
          <rect x="14" y="3" width="7" height="7" rx="1.5"/>
          <rect x="3" y="14" width="7" height="7" rx="1.5"/>
          <rect x="14" y="14" width="7" height="7" rx="1.5"/>
        </svg>
      ),
    },
    {
      label: 'My Projects',
      pageName: 'projects',
      navigate: () => ({ name: 'projects' }),
      icon: (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 6h18M3 12h18M3 18h18"/>
        </svg>
      ),
    },
    {
      label: 'My Tasks',
      pageName: 'my-tasks',
      navigate: () => ({ name: 'my-tasks' }),
      icon: (
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 11l3 3L22 4"/>
          <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
        </svg>
      ),
    },
  ]

  const [joinModalOpen, setJoinModalOpen] = useState(false)

  const close = () => setSidebarOpen(false)

  const initials = currentUser.username.slice(0, 2).toUpperCase()

  return (
    <div className="min-h-screen bg-[#f8fafc]">
      {sidebarOpen && (
        <div className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm lg:hidden" onClick={close} />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-60 bg-[#1e293b] z-40 flex flex-col transition-transform duration-300 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 flex items-center px-5 border-b border-white/[0.08]">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-[#3b82f6] rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                <path d="M9 11l3 3L22 4"/>
                <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
              </svg>
            </div>
            <div>
              <span className="text-white font-bold text-base tracking-tight leading-none block">EasyPM</span>
              <span className="text-[10px] text-blue-400/80 font-medium tracking-wide">AI-powered</span>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 overflow-y-auto">
          <p className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Main</p>
          <div className="space-y-0.5 mb-6">
            {navItems.map((item) => {
              const isActive = activePage === item.pageName
              return (
                <button
                  key={item.pageName}
                  onClick={() => { onNavigate(item.navigate()); close() }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all relative ${
                    isActive
                      ? 'bg-[#3b82f6] text-white shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.07]'
                  }`}
                >
                  {item.icon}
                  {item.label}
                  {isActive && <span className="ml-auto w-1 h-1 rounded-full bg-white/60" />}
                </button>
              )
            })}
          </div>

          <p className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2">Teams</p>
          <div className="space-y-0.5 mb-6">
            <button
              type="button"
              onClick={() => { setJoinModalOpen(true); close() }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:text-white hover:bg-white/[0.07] transition-all"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <path d="M19 8v6M22 11h-6"/>
              </svg>
              Join Project
            </button>
          </div>
        </nav>

        <div className="px-3 py-4 border-t border-white/[0.08]">
          <div className="flex items-center gap-3 px-2.5 py-2.5 rounded-lg hover:bg-white/[0.07] transition-colors">
            <Avatar name={currentUser.username} color="#3b82f6" size={32} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{currentUser.username}</p>
              <p className="text-[11px] text-slate-400 truncate">{currentUser.email}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Topbar */}
      <header className="fixed top-0 left-0 right-0 lg:left-60 h-16 bg-white border-b border-slate-200 z-20 flex items-center px-4 lg:px-6 gap-4">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="lg:hidden p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors"
        >
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 12h18M3 6h18M3 18h18"/>
          </svg>
        </button>

        <div className="flex-1 min-w-0">
          <BreadcrumbTitle page={page} />
        </div>

        <div className="flex items-center gap-1">
          <div className="relative">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2.5 pl-1 pr-3 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <Avatar name={currentUser.username} color="#3b82f6" size={30} />
              <span className="text-sm font-medium text-slate-700 hidden sm:block">{currentUser.username}</span>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-slate-400 hidden sm:block">
                <path d="M6 9l6 6 6-6"/>
              </svg>
            </button>

            {userMenuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setUserMenuOpen(false)} />
                <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl shadow-xl border border-slate-100 z-20 py-1.5 overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-100">
                    <p className="text-sm font-semibold text-slate-900">{currentUser.username}</p>
                    <p className="text-xs text-slate-500">{currentUser.email}</p>
                  </div>
                  <div className="h-px bg-slate-100 mx-2 my-1" />
                  <button
                    onClick={() => { setUserMenuOpen(false); onLogout() }}
                    className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2.5"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>
                    Sign out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="lg:ml-60 pt-16 min-h-screen">
        <div className="p-5 lg:p-8">{children}</div>
      </main>

      {joinModalOpen && <JoinProjectModal onClose={() => setJoinModalOpen(false)} />}
    </div>
  )
}

function BreadcrumbTitle({ page }: { page: Page }) {
  if (page.name === 'dashboard') return (
    <div className="flex items-center gap-2">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
      <span className="text-sm font-semibold text-slate-900">Dashboard</span>
    </div>
  )
  if (page.name === 'projects') return (
    <div className="flex items-center gap-2">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
      <span className="text-sm font-semibold text-slate-900">My Projects</span>
    </div>
  )
  if (page.name === 'my-tasks') return (
    <div className="flex items-center gap-2">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>
      <span className="text-sm font-semibold text-slate-900">My Tasks</span>
    </div>
  )
  if (page.name === 'project-detail' || page.name === 'statistics') return (
    <div className="flex items-center gap-2 min-w-0">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" className="flex-shrink-0"><path d="M3 6h18M3 12h18M3 18h18"/></svg>
      <span className="text-xs text-slate-400 hidden sm:block">Projects</span>
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" strokeWidth="2.5" className="hidden sm:block flex-shrink-0"><path d="M9 18l6-6-6-6"/></svg>
      <span className="text-sm font-semibold text-slate-900 truncate">{'projectId' in page ? page.projectId : ''}</span>
    </div>
  )
  return null
}
