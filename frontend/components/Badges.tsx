import type { Status, Priority } from '../types'

export function StatusBadge({ status }: { status: Status }) {
  const config = {
    todo: { label: 'Todo', className: 'bg-slate-100 text-slate-600' },
    'in-progress': { label: 'In Progress', className: 'bg-blue-100 text-blue-700' },
    done: { label: 'Done', className: 'bg-emerald-100 text-emerald-700' },
  }
  const { label, className } = config[status]
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${className}`}>
      {label}
    </span>
  )
}

export function PriorityBadge({ priority }: { priority: Priority }) {
  const config = {
    low: { label: 'Low', className: 'bg-emerald-100 text-emerald-700' },
    medium: { label: 'Medium', className: 'bg-amber-100 text-amber-700' },
    high: { label: 'High', className: 'bg-red-100 text-red-700' },
  }
  const { label, className } = config[priority]
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${className}`}>
      {label}
    </span>
  )
}

export function Avatar({ name, color, size = 32 }: { name: string; color: string; size?: number }) {
  const initials = name.slice(0, 2).toUpperCase()
  return (
    <div
      className="flex items-center justify-center rounded-full text-white font-semibold flex-shrink-0"
      style={{ width: size, height: size, backgroundColor: color, fontSize: size * 0.38 }}
      title={name}
    >
      {initials}
    </div>
  )
}
