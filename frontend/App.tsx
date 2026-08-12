import { useState } from 'react'
import type { Page } from './types'
import type { ApiUser } from './lib/api'
import Layout from './components/Layout'
import Login from './pages/Login'
import Register from './pages/Register'
import InviteAccept from './pages/InviteAccept'
import Dashboard from './pages/Dashboard'
import Projects from './pages/Projects'
import ProjectDetail from './pages/ProjectDetail'
import MyTasks from './pages/MyTasks'
import Statistics from './pages/Statistics'

export default function App() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'))
  const [currentUser, setCurrentUser] = useState<ApiUser | null>(() => {
    const stored = localStorage.getItem('user')
    return stored ? JSON.parse(stored) : null
  })
  const [page, setPage] = useState<Page>(() => {
    // If already authenticated, start on dashboard instead of login
    const hasToken = !!localStorage.getItem('token')
    const hasUser = !!localStorage.getItem('user')
    return hasToken && hasUser ? { name: 'dashboard' } : { name: 'login' }
  })

  const navigate = (next: Page) => setPage(next)

  const handleLogin = (newToken: string, user: ApiUser) => {
    localStorage.setItem('token', newToken)
    localStorage.setItem('user', JSON.stringify(user))
    setToken(newToken)
    setCurrentUser(user)
    setPage({ name: 'dashboard' })
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setCurrentUser(null)
    setPage({ name: 'login' })
  }

  // Auth pages — no shell
  if (!token || !currentUser) {
    if (page.name === 'register') return <Register onNavigate={navigate} onLogin={handleLogin} />
    if (page.name === 'invite') return <Login onNavigate={navigate} onLogin={handleLogin} />
    return <Login onNavigate={navigate} onLogin={handleLogin} />
  }

  // Invite accept — no shell but needs auth
  if (page.name === 'invite') {
    return <InviteAccept token={page.projectId} currentUser={currentUser} onNavigate={navigate} />
  }

  // Protected pages — wrapped in shell
  return (
    <Layout page={page} onNavigate={navigate} currentUser={currentUser} onLogout={handleLogout}>
      {page.name === 'dashboard' && <Dashboard onNavigate={navigate} currentUser={currentUser} />}
      {page.name === 'projects' && <Projects onNavigate={navigate} />}
      {page.name === 'project-detail' && (
        <ProjectDetail projectId={page.projectId} initialTab={page.tab} onNavigate={navigate} currentUser={currentUser} />
      )}
      {page.name === 'my-tasks' && <MyTasks onNavigate={navigate} currentUser={currentUser} />}
      {page.name === 'statistics' && (
        <Statistics projectId={page.projectId} onNavigate={navigate} />
      )}
    </Layout>
  )
}
