import type { User, Project, Task } from '../types'

export const CURRENT_USER_ID = 'u1'

export const users: User[] = [
  { id: 'u1', username: 'alex_chen', email: 'alex@uni.edu', avatarColor: '#3b82f6' },
  { id: 'u2', username: 'priya_k', email: 'priya@uni.edu', avatarColor: '#8b5cf6' },
  { id: 'u3', username: 'james_w', email: 'james@uni.edu', avatarColor: '#10b981' },
  { id: 'u4', username: 'sofia_r', email: 'sofia@uni.edu', avatarColor: '#f59e0b' },
  { id: 'u5', username: 'marcus_l', email: 'marcus@uni.edu', avatarColor: '#ef4444' },
]

export const projects: Project[] = [
  {
    id: 'p1',
    name: 'CS Senior Capstone',
    description: 'Full-stack web application for local food bank inventory management.',
    ownerId: 'u1',
    members: [
      { userId: 'u1', role: 'owner' },
      { userId: 'u2', role: 'member' },
      { userId: 'u3', role: 'member' },
      { userId: 'u4', role: 'member' },
    ],
    createdAt: '2026-02-10',
  },
  {
    id: 'p2',
    name: 'Marketing Research Group',
    description: 'Consumer behavior analysis project for MKTG 420 final presentation.',
    ownerId: 'u1',
    members: [
      { userId: 'u1', role: 'owner' },
      { userId: 'u5', role: 'member' },
      { userId: 'u2', role: 'member' },
    ],
    createdAt: '2026-03-01',
  },
  {
    id: 'p3',
    name: 'Hackathon Team Alpha',
    description: 'AI-powered mental health chatbot for the Spring 2026 HackMIT competition.',
    ownerId: 'u3',
    members: [
      { userId: 'u3', role: 'owner' },
      { userId: 'u1', role: 'member' },
      { userId: 'u4', role: 'member' },
      { userId: 'u5', role: 'member' },
    ],
    createdAt: '2026-03-15',
  },
]

export const tasks: Task[] = [
  // p1 tasks
  { id: 't1', title: 'Design database schema', description: 'Define tables for inventory, donations, and users. Consider normalization and indexing.', assigneeId: 'u1', projectId: 'p1', status: 'done', priority: 'high', dueDate: '2026-03-01', createdBy: 'u1', createdAt: '2026-02-11' },
  { id: 't2', title: 'Set up Express API boilerplate', description: 'Initialize Express project with TypeScript, middleware, and folder structure.', assigneeId: 'u1', projectId: 'p1', status: 'done', priority: 'high', dueDate: '2026-03-05', createdBy: 'u1', createdAt: '2026-02-12' },
  { id: 't3', title: 'Implement authentication endpoints', description: 'JWT-based login, register, and token refresh routes.', assigneeId: 'u2', projectId: 'p1', status: 'done', priority: 'high', dueDate: '2026-03-10', createdBy: 'u1', createdAt: '2026-02-13' },
  { id: 't4', title: 'Build inventory CRUD API', description: 'REST endpoints for creating, reading, updating, and deleting inventory items.', assigneeId: 'u3', projectId: 'p1', status: 'in-progress', priority: 'high', dueDate: '2026-03-20', createdBy: 'u1', createdAt: '2026-02-15' },
  { id: 't5', title: 'Frontend dashboard wireframes', description: 'Create Figma wireframes for the main dashboard and inventory views.', assigneeId: 'u4', projectId: 'p1', status: 'done', priority: 'medium', dueDate: '2026-03-08', createdBy: 'u1', createdAt: '2026-02-16' },
  { id: 't6', title: 'React component library setup', description: 'Configure Tailwind, shared components, and theming.', assigneeId: 'u2', projectId: 'p1', status: 'in-progress', priority: 'medium', dueDate: '2026-03-25', createdBy: 'u2', createdAt: '2026-02-20' },
  { id: 't7', title: 'Write unit tests for auth module', description: 'Jest tests covering login, register, and token validation.', assigneeId: 'u1', projectId: 'p1', status: 'todo', priority: 'medium', dueDate: '2026-04-01', createdBy: 'u1', createdAt: '2026-02-22' },
  { id: 't8', title: 'Deploy to Render staging', description: 'Set up CI/CD pipeline and deploy backend + frontend to staging environment.', assigneeId: 'u3', projectId: 'p1', status: 'todo', priority: 'low', dueDate: '2026-04-10', createdBy: 'u1', createdAt: '2026-02-25' },
  { id: 't9', title: 'Donation intake form', description: 'Build multi-step form for recording incoming donations with validation.', assigneeId: 'u4', projectId: 'p1', status: 'todo', priority: 'medium', dueDate: '2026-04-05', createdBy: 'u4', createdAt: '2026-03-01' },

  // p2 tasks
  { id: 't10', title: 'Survey design and distribution', description: 'Create 20-question survey on Qualtrics and distribute to 150 participants.', assigneeId: 'u1', projectId: 'p2', status: 'done', priority: 'high', dueDate: '2026-03-12', createdBy: 'u1', createdAt: '2026-03-02' },
  { id: 't11', title: 'Qualitative interview transcription', description: 'Transcribe 8 recorded interviews from the focus group sessions.', assigneeId: 'u5', projectId: 'p2', status: 'in-progress', priority: 'medium', dueDate: '2026-03-28', createdBy: 'u1', createdAt: '2026-03-05' },
  { id: 't12', title: 'Statistical analysis in R', description: 'Run regression analysis and visualize findings with ggplot2.', assigneeId: 'u2', projectId: 'p2', status: 'todo', priority: 'high', dueDate: '2026-04-08', createdBy: 'u1', createdAt: '2026-03-08' },
  { id: 't13', title: 'Slide deck draft', description: 'Create initial 20-slide deck for the MKTG 420 final presentation.', assigneeId: 'u1', projectId: 'p2', status: 'todo', priority: 'medium', dueDate: '2026-04-15', createdBy: 'u5', createdAt: '2026-03-10' },

  // p3 tasks
  { id: 't14', title: 'Define chatbot conversation flows', description: 'Map out decision trees for crisis detection and supportive response scenarios.', assigneeId: 'u1', projectId: 'p3', status: 'done', priority: 'high', dueDate: '2026-03-18', createdBy: 'u3', createdAt: '2026-03-15' },
  { id: 't15', title: 'Integrate Claude API', description: 'Wire up Anthropic Claude API for natural language understanding and response generation.', assigneeId: 'u3', projectId: 'p3', status: 'in-progress', priority: 'high', dueDate: '2026-03-30', createdBy: 'u3', createdAt: '2026-03-16' },
  { id: 't16', title: 'Build React chat interface', description: 'Implement real-time messaging UI with streaming responses.', assigneeId: 'u4', projectId: 'p3', status: 'in-progress', priority: 'high', dueDate: '2026-03-30', createdBy: 'u3', createdAt: '2026-03-16' },
  { id: 't17', title: 'Pitch deck for judges', description: 'Prepare 5-minute pitch deck with demo video and technical architecture slide.', assigneeId: 'u1', projectId: 'p3', status: 'todo', priority: 'medium', dueDate: '2026-04-02', createdBy: 'u1', createdAt: '2026-03-20' },
  { id: 't18', title: 'Safety filter implementation', description: 'Build rule-based safety layer to detect and escalate crisis language.', assigneeId: 'u5', projectId: 'p3', status: 'todo', priority: 'high', dueDate: '2026-03-28', createdBy: 'u3', createdAt: '2026-03-17' },
]

export const completionTimeline = [
  { date: 'Mar 1', completed: 1 },
  { date: 'Mar 5', completed: 1 },
  { date: 'Mar 8', completed: 1 },
  { date: 'Mar 10', completed: 2 },
  { date: 'Mar 12', completed: 1 },
  { date: 'Mar 15', completed: 0 },
  { date: 'Mar 18', completed: 1 },
  { date: 'Mar 20', completed: 0 },
  { date: 'Mar 25', completed: 0 },
  { date: 'Mar 28', completed: 1 },
]

export function getUser(id: string): User | undefined {
  return users.find((u) => u.id === id)
}

export function getProject(id: string): Project | undefined {
  return projects.find((p) => p.id === id)
}

export function getProjectTasks(projectId: string): Task[] {
  return tasks.filter((t) => t.projectId === projectId)
}

export function getUserTasks(userId: string): Task[] {
  return tasks.filter((t) => t.assigneeId === userId)
}
