// src/types/job.ts

export type JobType = 'EMAIL' | 'LINK' | 'PHONE'

export interface KanbanColumn {
  stage: JobStage
  title: string
  icon: string
  color: string
  bgGradient: string
  border: string
  shadow: string
}

export const kanbanColumns: KanbanColumn[] = [
  {
    stage: 'DRAFT',
    title: 'Rascunho',
    icon: '✏️',
    color: 'yellow',
    bgGradient: 'from-yellow-500/10 to-yellow-600/10',
    border: 'border-yellow-500/20',
    shadow: 'shadow-yellow-500/20',
  },
  {
    stage: 'SENT',
    title: 'Enviado',
    icon: '📤',
    color: 'blue',
    bgGradient: 'from-blue-500/10 to-blue-600/10',
    border: 'border-blue-500/20',
    shadow: 'shadow-blue-500/20',
  },
  {
    stage: 'INTERVIEW_SCHEDULED',
    title: 'Entrevista',
    icon: '📅',
    color: 'purple',
    bgGradient: 'from-purple-500/10 to-purple-600/10',
    border: 'border-purple-500/20',
    shadow: 'shadow-purple-500/20',
  },
  {
    stage: 'APPROVED',
    title: 'Aprovado',
    icon: '✅',
    color: 'emerald',
    bgGradient: 'from-emerald-500/10 to-emerald-600/10',
    border: 'border-emerald-500/20',
    shadow: 'shadow-emerald-500/20',
  },
]

export type JobStage = 'DRAFT' | 'SENT' | 'INTERVIEW_SCHEDULED' | 'APPROVED'

export type PostStatus = 'AWAITING_ANALYSIS' | 'APPROVED' | 'REJECTED'

export interface CreateJobDto {
  postId: number
  type: JobType
  email?: string
  link?: string
  number?: string
  stage?: JobStage
}

export interface Job {
  id: number
  postId: number
  type: JobType
  stage: JobStage
  email?: string
  link?: string
  number?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  page: number
  limit: number
  total: number
  pageTotal: number
}

export interface JobFilters {
  status?: PostStatus
  type?: JobType
  stage?: JobStage
  page?: number
  limit?: number
  search?: string
}

export interface UpdateJobStageDto {
  stage: JobStage
}