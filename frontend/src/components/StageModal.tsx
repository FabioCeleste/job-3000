import { useState } from 'react'
import { cn } from '../lib/cn'
import type { JobStage } from '../types/job'

export function StageModal({
  onClose,
  currentStage,
  onUpdate,
}: {
  onClose: () => void
  currentStage: JobStage
  onUpdate: (stage: JobStage) => void
}) {
  const [selectedStage, setSelectedStage] = useState<JobStage>(currentStage)

  const stages: { value: JobStage; label: string; color: string }[] = [
    { value: 'DRAFT', label: 'Rascunho', color: 'yellow' },
    { value: 'SENT', label: 'Enviado', color: 'blue' },
    { value: 'INTERVIEW_SCHEDULED', label: 'Entrevista Agendada', color: 'purple' },
    { value: 'APPROVED', label: 'Aprovado', color: 'emerald' },
  ]

  const handleSelect = (stage: JobStage) => {
    setSelectedStage(stage)
  }

  const handleSave = () => {
    onUpdate(selectedStage)
  }

  const stageColors: Record<JobStage, string> = {
    DRAFT: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
    SENT: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
    INTERVIEW_SCHEDULED: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
    APPROVED: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  }

  const stageBgColors: Record<JobStage, string> = {
    DRAFT: 'bg-yellow-500/10',
    SENT: 'bg-blue-500/10',
    INTERVIEW_SCHEDULED: 'bg-purple-500/10',
    APPROVED: 'bg-emerald-500/10',
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-slate-800/90 backdrop-blur-xl border border-slate-700/60 rounded-2xl w-full max-w-md p-6 shadow-2xl shadow-blue-500/10">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-xl font-bold text-white mb-1">Alterar Stage</h2>
          <p className="text-slate-400 text-sm">
            Selecione o novo stage para este job
          </p>
        </div>

        {/* Stages Grid */}
        <div className="space-y-3 mb-6">
          {stages.map((stage) => (
            <button
              key={stage.value}
              onClick={() => handleSelect(stage.value)}
              className={cn(
                'w-full p-4 rounded-xl border text-left transition-all duration-200',
                selectedStage === stage.value
                  ? `${stageColors[stage.value]} ${stageBgColors[stage.value]} border-current`
                  : 'bg-slate-900/50 border-slate-700/60 text-slate-300 hover:border-slate-600/70 hover:bg-slate-800/70'
              )}
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold">{stage.label}</span>
                {selectedStage === stage.value && (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </div>
            </button>
          ))}
        </div>

        {/* Footer */}
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 bg-slate-900/50 border border-slate-700/60 text-slate-300 rounded-xl hover:bg-slate-900/70 hover:text-white transition-all font-medium"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-xl hover:shadow-cyan-500/25 hover:shadow-lg transition-all font-medium"
          >
            Salvar
          </button>
        </div>
      </div>
    </div>
  )
}