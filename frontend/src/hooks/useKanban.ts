import { useState, useMemo, useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useJobs } from './useJobs'
import { useUpdateJobStage, jobKeys } from './useJobs'
import type { DragStartEvent, DragEndEvent } from '@dnd-kit/core'
import type { Job, JobType, JobStage } from './useJobs'

interface UseKanbanOptions {
  search?: string
  type?: JobType | ''
  stageFilter?: JobStage | ''
  limit?: number
}

export function useKanban({ search, type, stageFilter, limit = 20 }: UseKanbanOptions) {
  const queryClient = useQueryClient()
  const [activeJob, setActiveJob] = useState<Job | null>(null)

  const { data, isLoading } = useJobs({ page: 0, limit: limit || 20, type: type as JobType })
  const updateStage = useUpdateJobStage()

  const jobs = useMemo(() => data?.data ?? [], [data])

  const filteredJobs = useMemo(() => jobs.filter((job: Job) => {
    const matchSearch = !search || (job.email ?? '').toLowerCase().includes(search.toLowerCase())
    const matchStage = !stageFilter || job.stage === stageFilter
    return matchSearch && matchStage
  }), [jobs, search, stageFilter])

  const jobsByStage = useMemo(() => {
    return filteredJobs.reduce((acc: Record<JobStage, Job[]>, job: Job) => {
      if (!acc[job.stage]) acc[job.stage] = []
      acc[job.stage].push(job)
      return acc
    }, {} as Record<JobStage, Job[]>)
  }, [filteredJobs])

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const jobId = Number(event.active.id)
    const job = jobs.find((j: Job) => j.id === jobId)
    console.log('🎯 DRAG START:', {
      activeId: event.active.id,
      jobId: jobId,
      job: job?.stage
    })
    setActiveJob(job ?? null)
  }, [jobs])

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event
    console.log('🎯 DRAG END:', {
      activeId: active.id,
      overId: over?.id,
      overData: over?.data.current,
      hasOver: !!over
    })
    setActiveJob(null)

    if (!over) {
      console.log('⚠️ No drop target - returning')
      return
    }

    const jobId = Number(active.id)
    const job = jobs.find((j: Job) => j.id === jobId)

    if (!job) {
      console.log('⚠️ Job not found - returning')
      return
    }

    const oldStage = job.stage
    let newStage: JobStage | null = null

    console.log('📍 Current job:', { jobId, id: active.id, oldStage })
    console.log('📍 Drop target:', { overId: over.id, overData: over.data.current })

    // DETECÇÃO:
    // 1. Se over.id for um stage string = drop na coluna
    // 2. Se over.id for número = drop no card = pegar stage do card
    const validStages = ['DRAFT', 'SENT', 'INTERVIEW_SCHEDULED', 'APPROVED']
    
    if (typeof over.id === 'string' && validStages.includes(over.id)) {
      newStage = over.id as JobStage
      console.log('✅ Valid drop detected (column):', { oldStage, newStage })
    } else if (typeof over.id === 'number') {
      // Dropou sobre um card - pegar o stage do card
      const cardJob = jobs.find((j: Job) => j.id === over.id)
      if (cardJob) {
        newStage = cardJob.stage
        console.log('✅ Valid drop detected (card):', { oldStage, newStage })
      } else {
        console.log('⚠️ Card not found for over.id:', over.id)
      }
    } else {
      console.log('❌ Invalid drop target:', {
        overId: over.id,
        overIdType: typeof over.id
      })
    }
    // Se não for stage válido, é um card - ignoramos (não permitimos reordenar)

    if (!newStage || newStage === oldStage) {
      console.log('⚠️ No stage change - returning')
      return
    }

    // Optimistic update
    queryClient.setQueryData(jobKeys.list({ page: 0, limit: 20 }), (old: any) => {
      if (!old?.data) return old
      const updatedJobs = old.data.map((j: Job) => 
        j.id === jobId ? { ...j, stage: newStage } : j
      )
      return { ...old, data: updatedJobs }
    })

    updateStage.mutate({ 
      id: jobId.toString(), 
      payload: { stage: newStage } 
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: jobKeys.list({ page: 0, limit: 20 }) })
      },
      onError: (error) => {
        console.error('❌ MUTATION ERROR:', error)
        queryClient.setQueryData(jobKeys.list({ page: 0, limit: 20 }), (old: any) => {
          if (!old?.data) return old
          return { ...old, data: old.data.map((j: Job) => 
            j.id === jobId ? { ...j, stage: oldStage } : j
          )}
        })
      }
    })
  }, [jobs, updateStage, queryClient])

  return {
    jobsByStage,
    activeJob,
    isLoading,
    total: data?.total ?? 0,
    handleDragStart,
    handleDragEnd,
  }
}