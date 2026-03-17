import { useState, useMemo } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { cn } from '../lib/cn'
import type { Job, JobType, JobStage } from '../types/job'
import { useJobs } from '../hooks/useJobs'
import { useUpdateJobStage, jobKeys } from '../hooks/useJobs'

export function KanbanPage() {
  const updateStage = useUpdateJobStage()
  const queryClient = useQueryClient()
  const [draggedJobId, setDraggedJobId] = useState<number | null>(null)
  const [draggedColumnId, setDraggedColumnId] = useState<JobStage | null>(null)

  const [search, setSearch] = useState('')
  const [selectedType, setSelectedType] = useState<JobType | ''>('')

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value)
  }

  const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedType(e.target.value as JobType | '')
  }

  const { data: jobsData, isLoading } = useJobs({
    page: 0,
    limit: 100,
    type: selectedType as JobType,
    search,
  })

  const jobs = jobsData?.data || []

  const filteredJobs = useMemo(() => {
    if (!search && !selectedType) return jobs
    return jobs.filter((job) => {
      const matchSearch = !search || (job.email || '').toLowerCase().includes(search.toLowerCase())
      const matchType = !selectedType || job.type === selectedType
      return matchSearch && matchType
    })
  }, [jobs, search, selectedType])

  const jobsByStage = useMemo(() => {
    return filteredJobs.reduce((acc: Record<string, Job[]>, job: Job) => {
      if (!acc[job.stage]) acc[job.stage] = []
      acc[job.stage].push(job)
      return acc
    }, {} as Record<string, Job[]>)
  }, [filteredJobs])

  const columns = useMemo(() => {
    return [
      { stage: 'DRAFT', title: 'Rascunho', icon: '✏️', color: 'yellow' },
      { stage: 'SENT', title: 'Enviado', icon: '📤', color: 'blue' },
      { stage: 'INTERVIEW_SCHEDULED', title: 'Entrevista', icon: '📅', color: 'purple' },
      { stage: 'APPROVED', title: 'Aprovado', icon: '✅', color: 'emerald' },
    ]
  }, [])

  const handleDragStart = (e: React.DragEvent, jobId: number, fromStage: JobStage) => {
    setDraggedJobId(jobId)
    setDraggedColumnId(fromStage)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/plain', JSON.stringify({ jobId, fromStage }))
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = async (e: React.DragEvent, toStage: JobStage) => {
    e.preventDefault()
    e.stopPropagation()

    if (!draggedJobId || !draggedColumnId) return

    const jobId = draggedJobId
    const fromStage = draggedColumnId

    if (fromStage === toStage) {
      setDraggedJobId(null)
      setDraggedColumnId(null)
      return
    }

    queryClient.setQueriesData(
      { queryKey: jobKeys.lists() },
      (old: any) => {
        if (!old?.data) return old
        const updatedJobs = old.data.map((job: Job) =>
          job.id === jobId ? { ...job, stage: toStage } : job
        )
        return { ...old, data: updatedJobs }
      }
    )

    try {
      await updateStage.mutateAsync({
        id: jobId.toString(),
        payload: { stage: toStage },
      })
    } catch (error) {
      console.error('Failed to update stage:', error)
      queryClient.setQueriesData(
        { queryKey: jobKeys.all },
        (old: any) => {
          if (!old?.data) return old
          const updatedJobs = old.data.map((job: Job) =>
            job.id === jobId ? { ...job, stage: fromStage } : job
          )
          return { ...old, data: updatedJobs }
        }
      )
    } finally {
      setDraggedJobId(null)
      setDraggedColumnId(null)
    }
  }

  const handleDragEnd = () => {
    setDraggedJobId(null)
    setDraggedColumnId(null)
  }

  const columnColors: Record<string, string> = {
    DRAFT: 'bg-gradient-to-b from-yellow-500/10 to-yellow-600/10 border-yellow-500/20',
    SENT: 'bg-gradient-to-b from-blue-500/10 to-blue-600/10 border-blue-500/20',
    INTERVIEW_SCHEDULED: 'bg-gradient-to-b from-purple-500/10 to-purple-600/10 border-purple-500/20',
    APPROVED: 'bg-gradient-to-b from-emerald-500/10 to-emerald-600/10 border-emerald-500/20',
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white text-lg">Carregando...</div>
      </div>
    )
  }

  const emptyColumns = columns.filter((col) => !jobsByStage[col.stage])

  return (
    <div className="min-h-screen bg-slate-900 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-white mb-2">Kanban</h1>
              <p className="text-slate-400">
                {emptyColumns.length > 0 ? 'Arraste os cards para mover entre as colunas' : 'Todas as colunas têm jobs'}
              </p>
            </div>
            <div className="flex gap-3 flex-wrap">
              <select
                value={selectedType || ''}
                onChange={handleTypeChange}
                className="px-3 py-2 bg-slate-800/50 border border-slate-700/60 text-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              >
                <option value="">Todos Tipos</option>
                <option value="EMAIL">Email</option>
                <option value="LINK">Link</option>
                <option value="PHONE">Telefone</option>
              </select>
              <input
                type="text"
                placeholder="Buscar por email..."
                value={search}
                onChange={handleSearchChange}
                className="px-3 py-2 bg-slate-800/50 border border-slate-700/60 text-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 min-w-[200px]"
              />
            </div>
          </div>
        </div>

        <div className="flex gap-4 md:gap-6 overflow-x-auto pb-4">
          {columns.map((col) => {
            const stageJobs = jobsByStage[col.stage] || []

            return (
              <div
                key={col.stage}
                className={`flex-shrink-0 w-72 md:w-80 flex flex-col ${columnColors[col.stage]}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, col.stage as JobStage)}
              >
                <div className={`p-3 md:p-4 rounded-xl border ${columnColors[col.stage].split(' ')[2]} bg-black/20 backdrop-blur-sm mb-3`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{col.icon}</span>
                      <h2 className="font-semibold text-white">{col.title}</h2>
                    </div>
                    <span className="px-2 py-1 bg-black/30 rounded-lg text-sm text-slate-300 font-medium">
                      {stageJobs.length}
                    </span>
                  </div>
                </div>

                <div className="flex-1 min-h-[200px]">
                  {stageJobs.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center p-4 border-2 border-dashed border-slate-700/40 rounded-xl">
                      <p className="text-slate-500 text-sm">Nenhum job</p>
                    </div>
                  ) : (
                    <div className="space-y-2 p-2">
                      {stageJobs.map((job: Job) => (
                        <div
                          key={job.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, job.id, job.stage as JobStage)}
                          onDragEnd={handleDragEnd}
                          className={cn(
                            'p-3 bg-slate-800/50 backdrop-blur-xl border border-slate-700/60 rounded-xl cursor-move hover:border-slate-600/70 transition-all',
                            draggedJobId === job.id && 'opacity-50'
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs font-medium text-slate-400">
                                  {job.type === 'EMAIL' ? '📧' : job.type === 'LINK' ? '🔗' : '📞'}
                                </span>
                                <span className="text-xs text-slate-500">{job.id}</span>
                              </div>
                              <Link
                                to="/jobs"
                                className="text-sm text-slate-300 hover:text-white truncate block"
                              >
                                Job #{job.id}
                              </Link>
                              {job.email && (
                                <p className="text-xs text-slate-500 truncate mt-1">{job.email}</p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}