const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:3000'

function getToken(): string | null {
  return localStorage.getItem('token')
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {}),
    },
  })

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body.message ?? `Request failed: ${res.status}`)
  }

  return res.json()
}

// ─── Auth ────────────────────────────────────────────────────────────────────

export function apiRegister(username: string, email: string, password: string) {
  return request<{ id: string; message: string }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({ username, email, password }),
  })
}

export function apiLogin(username: string, password: string) {
  return request<{ token: string }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  })
}

// ─── Projects ────────────────────────────────────────────────────────────────

export function apiGetProjects() {
  return request<ApiProject[]>('/api/projects')
}

export function apiCreateProject(name: string, description: string) {
  return request<ApiProject>('/api/projects', {
    method: 'POST',
    body: JSON.stringify({ name, description }),
  })
}

export function apiGetProject(id: string) {
  return request<ApiProject>(`/api/projects/${id}`)
}

export function apiUpdateProject(id: string, data: { name?: string; description?: string }) {
  return request<ApiProject>(`/api/projects/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  })
}

export function apiDeleteProject(id: string) {
  return request<{ message: string }>(`/api/projects/${id}`, { method: 'DELETE' })
}

// ─── Tasks ───────────────────────────────────────────────────────────────────

export function apiGetTasks(projectId: string) {
  return request<ApiTask[]>(`/api/projects/${projectId}/tasks`)
}

export function apiCreateTask(projectId: string, data: CreateTaskPayload) {
  return request<ApiTask>(`/api/projects/${projectId}/tasks`, {
    method: 'POST',
    body: JSON.stringify(data),
  })
}

export function apiUpdateTask(projectId: string, taskId: string, data: UpdateTaskPayload) {
  return request<ApiTask>(`/api/projects/${projectId}/tasks/${taskId}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  })
}

export function apiDeleteTask(projectId: string, taskId: string) {
  return request<{ message: string }>(`/api/projects/${projectId}/tasks/${taskId}`, {
    method: 'DELETE',
  })
}

// ─── Join Requests ────────────────────────────────────────────────────────────

export function apiRequestJoin(projectId: string) {
  return request<{ message: string }>(`/api/projects/${projectId}/join-requests`, {
    method: 'POST',
  })
}

export function apiListJoinRequests(projectId: string) {
  return request<ApiJoinRequest[]>(`/api/projects/${projectId}/join-requests`)
}

export function apiReviewJoinRequest(projectId: string, requestId: string, action: 'approve' | 'reject') {
  return request<{ message: string }>(`/api/projects/${projectId}/join-requests/${requestId}`, {
    method: 'PATCH',
    body: JSON.stringify({ action }),
  })
}

// ─── Invites ─────────────────────────────────────────────────────────────────

export function apiAcceptInvite(token: string) {
  return request<{ message: string; projectId: string }>(`/api/invites/${token}/accept`, {
    method: 'POST',
  })
}

// ─── API Types ────────────────────────────────────────────────────────────────

export interface ApiUser {
  _id: string
  username: string
  email: string
}

export interface ApiProject {
  _id: string
  name: string
  description?: string
  owner: ApiUser
  members: ApiUser[]
  createdAt: string
  updatedAt: string
}

export interface ApiTask {
  _id: string
  title: string
  description?: string
  project: string
  assignee?: ApiUser
  createdBy: ApiUser
  status: 'todo' | 'in-progress' | 'done'
  priority: 'low' | 'medium' | 'high'
  dueDate?: string
  createdAt: string
  updatedAt: string
}

export interface CreateTaskPayload {
  title: string
  description?: string
  assignee?: string
  priority?: 'low' | 'medium' | 'high'
  dueDate?: string
}

export interface UpdateTaskPayload {
  title?: string
  description?: string
  assignee?: string
  status?: 'todo' | 'in-progress' | 'done'
  priority?: 'low' | 'medium' | 'high'
  dueDate?: string
}

export interface ApiJoinRequest {
  _id: string
  project: string
  user: ApiUser
  status: 'pending' | 'approved' | 'rejected'
  createdAt: string
}
