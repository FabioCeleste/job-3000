import { useState } from 'react'
import { useJobs, useUpdateJobStage } from '../hooks/useJobs'
import type { JobFilters, JobType, JobStage, Job } from '../types/job'
import { JobGrid } from '../components/JobGrid'
import { cn } from '../lib/cn'
import { StageModal } from '../components/StageModal'

function JobCard({
  job,
  onToggleStageModal,
}: {
  job: Job
  onToggleStageModal: () => void
}) {
  return (
    <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/60 rounded-2xl p-6 hover:border-slate-600/70 transition-all duration-200">
      {/* Header */}
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-white mb-2 line-clamp-2">
          {job.type === 'EMAIL' && job.email
            ? `📧 ${job.email}`
            : job.type === 'LINK' && job.link
            ? `🔗 ${job.link}`
            : job.type === 'PHONE' && job.number
            ? `📱 ${job.number}`
            : 'Sem detalhes'}
        </h3>
        <div className="flex gap-2 mt-2">
          <span
            className={cn(
              'px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border',
              job.type === 'EMAIL'
                ? 'bg-blue-500/10 text-blue-500 border-blue-500/20'
                : job.type === 'LINK'
                ? 'bg-cyan-500/10 text-cyan-500 border-cyan-500/20'
                : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
            )}
          >
            {job.type}
          </span>
          <span
            className={cn(
              'px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border',
              job.stage === 'DRAFT'
                ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
                : job.stage === 'SENT'
                ? 'bg-blue-500/10 text-blue-500 border-blue-500/20'
                : job.stage === 'INTERVIEW_SCHEDULED'
                ? 'bg-purple-500/10 text-purple-500 border-purple-500/20'
                : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
            )}
          >
            {job.stage.replace('_', ' ')}
          </span>
        </div>
      </div>

      {/* Contact Info */}
      <div className="mb-4">
        {job.type === 'EMAIL' && job.email && (
          <a
            href={`mailto:${job.email}`}
            className="text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-2"
          >
            <span className="text-lg">📧</span>
            <span>{job.email}</span>
          </a>
        )}
        {job.type === 'LINK' && job.link && (
          <a
            href={job.link}
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-400 hover:text-cyan-300 transition-colors break-all flex items-center gap-2"
          >
            <span className="text-lg">🔗</span>
            <span>{job.link}</span>
          </a>
        )}
        {job.type === 'PHONE' && job.number && (
          <a
            href={`tel:${job.number}`}
            className="text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-2"
          >
            <span className="text-lg">📱</span>
            <span>{job.number}</span>
          </a>
        )}
      </div>

      {/* Footer with Stage Selector */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-700/60">
        <span className="text-xs text-slate-500">
          Stage atual: <span className="text-slate-300">{job.stage.replace('_', ' ')}</span>
        </span>
        <button
          onClick={onToggleStageModal}
          className="group flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-medium rounded-xl hover:shadow-cyan-500/25 hover:shadow-lg transition-all duration-200"
        >
          <span className="text-lg group-hover:scale-110 transition-transform duration-200">
            ↻
          </span>
          <span>Alterar Stage</span>
        </button>
      </div>
    </div>
  )
}

export function JobsPage() {
  const [filters, setFilters] = useState<JobFilters>({ page: 0, limit: 5 })
  const [search, setSearch] = useState('')
  const [selectedJobId, setSelectedJobId] = useState<number | null>(null)
  const [newStage, setNewStage] = useState<JobStage>('DRAFT')

  const { data, isLoading, error, refetch } = useJobs({
    ...filters,
    type: filters.type,
    stage: filters.stage,
  })

  const updateStage = useUpdateJobStage()

  const handleSearch = () => {
    setFilters((prev) => ({
      ...prev,
      page: 0,
    }))
    refetch()
  }

  const handleFilterChange = (type: 'type' | 'stage', value: JobType | JobStage) => {
    setFilters((prev) => ({
      ...prev,
      [type]: value,
      page: 0,
    }))
    refetch()
  }

  const handleReset = () => {
    setFilters({ page: 0, limit: 10 })
    setSearch('')
    refetch()
  }

  const handleStageUpdate = (stage: JobStage) => {
    updateStage.mutate({
      id: selectedJobId!.toString(),
      payload: { stage },
    })
    setSelectedJobId(null)
    setNewStage('DRAFT')
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Meus Jobs</h1>
        <span className="text-slate-400">
          {data?.total || 0} jobs encontrados
        </span>
      </div>

      {/* Error State */}
      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400">
          {error.message}
        </div>
      )}

      {/* Controls Bar */}
      <div className="bg-slate-800/30 backdrop-blur-xl border border-slate-700/60 rounded-2xl p-4 space-y-4">
        {/* Search and Reset */}
        <div className="flex flex-col md:flex-row gap-3">
          <input
            type="text"
            placeholder="Buscar jobs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="flex-1 px-4 py-2.5 bg-slate-900/50 border border-slate-700/60 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 hover:border-slate-600 transition-all"
          />
          <button
            onClick={handleSearch}
            className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-medium rounded-xl hover:shadow-cyan-500/25 hover:shadow-lg transition-all whitespace-nowrap"
          >
            Buscar
          </button>
          <button
            onClick={handleReset}
            className="px-6 py-2.5 bg-slate-800/50 border border-slate-700/60 text-slate-300 rounded-xl hover:bg-slate-800/70 hover:text-white transition-all whitespace-nowrap"
          >
            Limpar
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <label className="block text-xs font-semibold uppercase tracking-widest text-slate-500 mb-1.5">
              Tipo
            </label>
            <select
              value={filters.type || ''}
              onChange={(e) =>
                handleFilterChange('type', e.target.value as JobType)
              }
              className="w-full px-4 py-2.5 bg-slate-900/50 border border-slate-700/60 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 hover:border-slate-600 transition-all appearance-none"
            >
              <option value="">Todos os tipos</option>
              <option value="EMAIL">EMAIL</option>
              <option value="LINK">LINK</option>
              <option value="PHONE">PHONE</option>
            </select>
          </div>
          <div className="flex-1">
            <label className="block text-xs font-semibold uppercase tracking-widest text-slate-500 mb-1.5">
              Stage
            </label>
            <select
              value={filters.stage || ''}
              onChange={(e) =>
                handleFilterChange('stage', e.target.value as JobStage)
              }
              className="w-full px-4 py-2.5 bg-slate-900/50 border border-slate-700/60 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 hover:border-slate-600 transition-all appearance-none"
            >
              <option value="">Todos os stages</option>
              <option value="DRAFT">DRAFT</option>
              <option value="SENT">SENT</option>
              <option value="INTERVIEW_SCHEDULED">INTERVIEW_SCHEDULED</option>
              <option value="APPROVED">APPROVED</option>
            </select>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && <div className="flex items-center justify-center p-12">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-slate-700 border-t-blue-500" />
      </div>}

      {/* Empty State */}
      {!isLoading && !data && (
        <div className="flex flex-col items-center justify-center p-16 text-center">
          <div className="mb-4 rounded-full p-4 bg-slate-800/30 text-slate-400">
            <svg
              className="h-12 w-12"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">
            Nenhum job encontrado
          </h3>
          <p className="text-slate-400 max-w-sm">
            Não há jobs que correspondam aos filtros atuais. Tente ajustar os filtros ou a busca.
          </p>
        </div>
      )}

      {/* Jobs Grid */}
      {!isLoading && data && data.data.length > 0 && (
        <JobGrid>
          {data.data.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onToggleStageModal={() => setSelectedJobId(job.id)}
            />
          ))}
        </JobGrid>
      )}

      {/* Stage Modal */}
      {selectedJobId && (
        <StageModal
          onClose={() => setSelectedJobId(null)}
          currentStage={newStage}
          onUpdate={handleStageUpdate}
        />
      )}
    </div>
  )
}