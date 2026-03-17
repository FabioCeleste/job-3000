import { useLocation } from '@tanstack/react-router'
import { Linkedin, Download, Zap, CheckCircle2, MapPin } from 'lucide-react'

export function LinkedinIntegrationPage() {
  const location = useLocation()

  const handleScrape = () => {
    console.log('Iniciar scraping do LinkedIn...')
  }

  const handleProcessItems = () => {
    console.log('Processando itens...')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-zinc-900 to-slate-950 flex items-center justify-center">
      <div className="w-full max-w-xl mx-auto px-6 py-10 flex flex-col gap-6">

        {/* Header */}
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/30 shrink-0">
            <Linkedin className="w-6 h-6 text-white" strokeWidth={2} />
          </div>
          <div className="flex flex-col gap-0.5">
            <h1 className="text-xl font-bold text-white leading-tight">
              Integração LinkedIn
            </h1>
            <p className="text-sm text-slate-400">
              Coleta e processamento de dados de perfis
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2 text-xs font-medium text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 px-3 py-1.5 rounded-full shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Ativo
          </div>
        </div>

        {/* Actions Card */}
        <div className="rounded-2xl bg-slate-800/50 border border-slate-700/60 backdrop-blur-xl overflow-hidden">
          {/* Label */}
          <div className="px-6 pt-5 pb-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">
              Operações
            </p>
          </div>

          {/* Buttons Grid */}
          <div className="px-6 pb-6 grid grid-cols-2 gap-3">

            {/* Scraping */}
            <button
              onClick={handleScrape}
              type="button"
              className="group cursor-pointer flex flex-col gap-4 p-5 rounded-xl bg-slate-900/70 border border-slate-700/60 hover:border-blue-500/40 hover:bg-blue-500/5 transition-all duration-200 text-left"
            >
              <div className="w-10 h-10 rounded-xl bg-linear-to-br from-blue-600 to-cyan-600 flex items-center justify-center shadow-md shadow-blue-500/20 group-hover:scale-110 transition-transform duration-200">
                <Download className="w-5 h-5 text-white" strokeWidth={2} />
              </div>
              <div className="flex flex-col gap-1">
                <p className="text-sm font-semibold text-white">Iniciar Scraping</p>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Coleta dados de perfis e conexões
                </p>
              </div>
            </button>

            {/* Processar */}
            <button
              onClick={handleProcessItems}
              type="button"
              className="group flex flex-col gap-4 p-5 rounded-xl bg-slate-900/70 border border-slate-700/60 hover:border-emerald-500/40 hover:bg-emerald-500/5 transition-all duration-200 text-left"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 flex items-center justify-center shadow-md shadow-emerald-500/20 group-hover:scale-110 transition-transform duration-200">
                <Zap className="w-5 h-5 text-white" strokeWidth={2} />
              </div>
              <div className="flex flex-col gap-1">
                <p className="text-sm font-semibold text-white">Processar Itens</p>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Analisa e organiza os dados coletados
                </p>
              </div>
            </button>

          </div>
        </div>

        {/* Footer */}
        <div className="rounded-xl bg-slate-800/30 border border-slate-700/40 px-5 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-500 min-w-0">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-600" strokeWidth={1.5} />
            <span className="truncate font-mono">{location.pathname}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-emerald-400 shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={2} />
            Sistema pronto
          </div>
        </div>

      </div>
    </div>
  )
}
