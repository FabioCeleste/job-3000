// src/hooks/useJobs.ts

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  fetchJobs,
  createJob,
  updateJob,
  deleteJob,
  updateJobStage,
  getJobsByPostId,
  jobKeys,
} from '../services/jobsService'
import type { JobFilters, UpdateJobStageDto, Job } from '../types/job'

export function useJobs(filters: JobFilters) {
  return useQuery({
    queryKey: jobKeys.list(filters),
    queryFn: () => fetchJobs(filters),
    staleTime: 1000 * 60 * 5,
    retry: 3,
    retryDelay: 1000,
  })
}

export function useCreateJob() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createJob,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: jobKeys.lists() })
    },
  })
}

export function useUpdateJob() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: Partial<Omit<Job, 'id'>> }) =>
      updateJob(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: jobKeys.lists() })
    },
  })
}

export function useDeleteJob() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteJob,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: jobKeys.lists() })
    },
  })
}

export function useUpdateJobStage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: UpdateJobStageDto }) =>
      updateJobStage(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: jobKeys.lists() })
    },
  })
}

export function useJobsByPostId(postId: string) {
  return useQuery({
    queryKey: jobKeys.byPostId(postId),
    queryFn: () => getJobsByPostId(postId),
    enabled: !!postId,
    staleTime: 1000 * 60 * 2,
  })
}

export function useJob(id: string) {
  return useQuery({
    queryKey: jobKeys.detailById(id),
    queryFn: () => fetchJobs({ limit: 1, page: 0 })
      .then((data) => data.data.find((job) => job.id === Number(id)) || null),
    enabled: !!id,
  })
}

export { jobKeys }
export type { Job, JobType, JobStage } from '../types/job'