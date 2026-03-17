// src/services/jobsService.ts

import { api } from './api'
import type {
  CreateJobDto,
  Job,
  JobFilters,
  PaginatedResponse,
  UpdateJobStageDto,
} from '../types/job'

export const jobKeys = {
  all: ['jobs'] as const,
  lists: () => [...jobKeys.all, 'list'] as const,
  list: (filters: JobFilters) => [...jobKeys.lists(), filters] as const,
  detail: (id: string) => [...jobKeys.all, 'detail', id] as const,
  detailById: (id: string) => [...jobKeys.all, 'detail', id] as const,
  byPostId: (postId: string) => [...jobKeys.lists(), 'byPostId', postId] as const,
}

export async function fetchJobs(filters: JobFilters): Promise<PaginatedResponse<Job>> {
  const { data } = await api.get('/jobs', { params: filters })
  return data
}

export async function createJob(payload: CreateJobDto): Promise<CreateJobDto> {
  const { data } = await api.post('/jobs', payload)
  return data
}

export async function updateJob(
  id: string,
  payload: Partial<Omit<Job, 'id'>>
): Promise<Job> {
  const { data } = await api.patch(`/jobs/${id}`, payload)
  return data
}

export async function deleteJob(id: string): Promise<void> {
  await api.delete(`/jobs/${id}`)
}

export async function updateJobStage(
  id: string,
  payload: UpdateJobStageDto
): Promise<Job> {
  const { data } = await api.put(`/jobs/${id}/stage`, payload)
  return data
}

export async function getJobsByPostId(postId: string): Promise<Job[]> {
  const { data } = await api.get(`/jobs/by-post/${postId}`)
  return data
}