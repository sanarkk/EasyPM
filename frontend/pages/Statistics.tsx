import { useState, useEffect } from 'react'
import type { Page } from '../types'
import type { ApiProject, ApiTask } from '../lib/api'
import { apiGetProject, apiGetTasks } from '../lib/api'
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line,
} from 'recharts'

interface Props {
  projectId: string
  onNavigate: (page: Page) => void
}

const STATUS_COLORS = { todo: '#94a3b8', 'in-progress': '#3b82f6', done: '#10b981' }
const PRIORITY_COLORS = { low: '#10b981', medium: '#f59e0b', high: '#ef4444' }

function StatCard({ label, value, color, bg }: { label: string; value: number; color: string; bg: string }) {
  return (
    <div className={`${bg} rounded-xl p-4 border border-slate-200`}>
      <p className={`text-2xl font-bold tabular-nums ${color}`}>{value}</p>
      <p className="text-xs font-medium text-slate-500 mt-0.5">{label}</p>
    </div>
  )
}

export default function Statistics({ projectId, onNavigate }: Props) {
  const [project, setProject] = useState<ApiProject | null>(null)
  const [tasks, setTasks] = useState<ApiTask[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [p, t] = await Promise.all([apiGetProject(projectId), apiGetTasks(projectId)])
        setProject(p)
        setTasks(t)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [projectId])

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-400 text-sm">Loading…</div>
  if (!project) return <div className="text-center py-20 text-slate-400">Project not found.</div>

  const today = new Date().toISOString().slice(0, 10)
  const total = tasks.length
  const done = tasks.filter((t) => t.status === 'done').length
  const inProgress = tasks.filter((t) => t.status === 'in-progress').length
  const todo = tasks.filter((t) => t.status === 'todo').length
  const overdue = tasks.filter((t) => t.dueDate && t.dueDate < today && t.status !== 'done').length
  const pct = total > 0 ? Math.round((done / total) * 100) : 0

  const statusData = [
    { name: 'Todo', value: todo, color: STATUS_COLORS.todo },
    { name: 'In Progress', value: inProgress, color: STATUS_COLORS['in-progress'] },
    { name: 'Done', value: done, color: STATUS_COLORS.done },
  ].filter((d) => d.value > 0)

  const priorityData = [
    { name: 'Low', value: tasks.filter((t) => t.priority === 'low').length, fill: PRIORITY_COLORS.low },
    { name: 'Medium', value: tasks.filter((t) => t.priority === 'medium').length, fill: PRIORITY_COLORS.medium },
    { name: 'High', value: tasks.filter((t) => t.priority === 'high').length, fill: PRIORITY_COLORS.high },
  ]

  const memberData = project.members.map((m) => {
    const assigned = tasks.filter((t) => t.assignee?._id === m._id).length
    const completed = tasks.filter((t) => t.assignee?._id === m._id && t.status === 'done').length
    return { name: m.username, assigned, completed }
  }).sort((a, b) => b.assigned - a.assigned)

  // Build completion timeline from real task data grouped by date
  const completionMap: Record<string, number> = {}
  tasks.filter((t) => t.status === 'done' && t.updatedAt).forEach((t) => {
    const date = t.updatedAt.slice(0, 10)
    completionMap[date] = (completionMap[date] ?? 0) + 1
  })
  const completionTimeline = Object.entries(completionMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-10)
    .map(([date, completed]) => ({ date: date.slice(5), completed }))

  const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) => {
    if (active && payload?.length) {
      return (
        <div className="bg-white border border-slate-200 rounded-lg px-3 py-2 shadow-lg">
          <p className="text-xs font-semibold text-slate-700">{label}</p>
          <p className="text-sm font-bold text-[#3b82f6]">{payload[0].value} completed</p>
        </div>
      )
    }
    return null
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button type="button"
          onClick={() => onNavigate({ name: 'project-detail', projectId, tab: 'board' })}
          className="p-2 rounded-lg hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-colors"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M15 18l-6-6 6-6"/>
          </svg>
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-slate-900">{project.name}</h1>
          <p className="text-sm text-slate-400">Project analytics &amp; insights</p>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
        <StatCard label="Total Tasks" value={total} color="text-slate-800" bg="bg-white" />
        <StatCard label="Completed" value={done} color="text-emerald-700" bg="bg-emerald-50" />
        <StatCard label="In Progress" value={inProgress} color="text-blue-700" bg="bg-blue-50" />
        <StatCard label="Todo" value={todo} color="text-slate-600" bg="bg-slate-50" />
        <StatCard label="Overdue" value={overdue} color={overdue > 0 ? 'text-red-700' : 'text-slate-400'} bg={overdue > 0 ? 'bg-red-50' : 'bg-slate-50'} />
      </div>

      {/* Progress bar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 mb-6">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-slate-900">Overall Progress</h3>
          <span className="text-lg font-bold text-slate-900 tabular-nums">{pct}%</span>
        </div>
        <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
          <div className="h-full rounded-full transition-all duration-700"
            style={{ width: `${pct}%`, backgroundColor: pct === 100 ? '#10b981' : '#3b82f6' }} />
        </div>
        <p className="text-xs text-slate-400 mt-2">{done} of {total} tasks completed</p>
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
        {/* Status donut */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-sm font-semibold text-slate-900 mb-5">Task Status Distribution</h3>
          {statusData.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-10">No tasks yet</p>
          ) : (
            <div className="flex items-center gap-8">
              <ResponsiveContainer width={160} height={160}>
                <PieChart>
                  <Pie data={statusData} cx="50%" cy="50%" innerRadius={48} outerRadius={72}
                    paddingAngle={3} dataKey="value" startAngle={90} endAngle={-270}>
                    {statusData.map((entry, i) => <Cell key={i} fill={entry.color} strokeWidth={0} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-3">
                {statusData.map((d) => (
                  <div key={d.name}>
                    <div className="flex justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }} />
                        <span className="text-xs text-slate-600">{d.name}</span>
                      </div>
                      <span className="text-xs font-bold text-slate-800">{d.value}</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${total > 0 ? (d.value / total) * 100 : 0}%`, backgroundColor: d.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Priority bar */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-sm font-semibold text-slate-900 mb-5">Tasks by Priority</h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={priorityData} barSize={48} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ fontSize: 12, border: '1px solid #e2e8f0', borderRadius: 8 }} />
              <Bar dataKey="value" name="Tasks" radius={[6, 6, 0, 0]}>
                {priorityData.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Member contribution */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-sm font-semibold text-slate-900 mb-5">Member Contribution</h3>
          <div className="space-y-4">
            {memberData.map((m) => {
              const pctVal = total > 0 ? (m.assigned / total) * 100 : 0
              const completedPct = m.assigned > 0 ? (m.completed / m.assigned) * 100 : 0
              return (
                <div key={m.name}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-semibold text-slate-700">{m.name}</span>
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      <span>{m.assigned} assigned</span>
                      <span className="text-emerald-600 font-medium">{m.completed} done</span>
                    </div>
                  </div>
                  <div className="relative h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div className="absolute inset-y-0 left-0 rounded-full opacity-25 bg-[#3b82f6]" style={{ width: `${pctVal}%` }} />
                    <div className="absolute inset-y-0 left-0 rounded-full bg-[#3b82f6]" style={{ width: `${pctVal * (completedPct / 100)}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
          <p className="text-xs text-slate-400 mt-4">Lighter bar = assigned. Solid = completed.</p>
        </div>

        {/* Completions over time */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-sm font-semibold text-slate-900 mb-5">Completions Over Time</h3>
          {completionTimeline.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-10">No completed tasks yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={completionTimeline} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="completed" stroke="#3b82f6" strokeWidth={2.5}
                  dot={{ fill: '#3b82f6', r: 3, strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff' }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  )
}
