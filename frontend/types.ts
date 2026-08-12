export type Status = 'todo' | 'in-progress' | 'done'
export type Priority = 'low' | 'medium' | 'high'
export type Role = 'owner' | 'member'
export type Page =
  | { name: 'login' }
  | { name: 'register' }
  | { name: 'invite'; projectId: string }
  | { name: 'dashboard' }
  | { name: 'projects' }
  | { name: 'project-detail'; projectId: string; tab: string }
  | { name: 'my-tasks' }
  | { name: 'statistics'; projectId: string }

export interface User {
  id: string
  username: string
  email: string
  avatarColor: string
}

export interface Task {
  id: string
  title: string
  description: string
  assigneeId: string
  projectId: string
  status: Status
  priority: Priority
  dueDate: string
  createdBy: string
  createdAt: string
}

export interface Member {
  userId: string
  role: Role
}

export interface Project {
  id: string
  name: string
  description: string
  ownerId: string
  members: Member[]
  createdAt: string
}
