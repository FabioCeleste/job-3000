import { Linkedin, Clock, Search, MoreHorizontal, Link, ChevronLeft, ChevronRight } from 'lucide-react'
import { usePosts } from '../hooks/usePosts'
import { useState } from 'react'

export function PostPage() {
  const [page, setPage] = useState(0)
  const [limit, setLimit] = useState(10)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const { data: posts, isLoading, isError } = usePosts({
    page,
    limit,
    status: statusFilter,
    author: searchQuery,
  })

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      APPROVED: { color: 'emerald', bg: 'emerald-400/10', border: 'emerald-400/20' },
      AWAITING_ANALYSIS: { color: 'blue', bg: 'blue-400/10', border: 'blue-400/20' },
      REJECTED: { color: 'slate', bg: 'slate-400/10', border: 'slate-400/20' },
    }
    return statusConfig[status as keyof typeof statusConfig]
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-zinc-900 to-slate-950 flex items-center justify-center py-8">
      <div className="w-full max-w-5xl mx-auto px-6">
        {/* Header */}
        <div className="flex flex-col gap-0.5 mb-6">
          <h1 className="text-2xl font-bold text-white leading-tight">
            Posts
          </h1>
          <p className="text-sm text-slate-400">
            Gerencie suas postagens e vagas
          </p>
        </div>

        {/* Filters Bar */}
        <div className="rounded-2xl bg-slate-800/50 border border-slate-700/60 backdrop-blur-xl p-4 mb-6">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-50">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" strokeWidth={2} />
              <input
                type="text"
                placeholder="Buscar posts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/70 border border-slate-700/60 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/40 transition-colors"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2.5 rounded-xl bg-slate-900/70 border border-slate-700/60 text-sm text-slate-300 focus:outline-none focus:border-blue-500/40 transition-colors"
            >
              <option value="">Todos os status</option>
              <option value="APPROVED">Approved</option>
              <option value="AWAITING_ANALYSIS">Awaiting Analysis</option>
              <option value="REJECTED">Rejected</option>
            </select>
            <button className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900/70 border border-slate-700/60 hover:border-blue-500/40 transition-all duration-200 text-sm text-slate-300">
              <Clock className="w-4 h-4" strokeWidth={2} />
              <span>Recentes</span>
            </button>
          </div>
        </div>

        {/* Posts Grid */}
        <div className="grid gap-4">
          {isLoading ? (
            <div className="text-center py-12 text-slate-500">Carregando...</div>
          ) : isError ? (
            <div className="text-center py-12 text-red-400">Erro ao carregar posts</div>
          ) : posts?.data ? (
            posts.data.map((post) => (
              <div
                key={post.id}
                className="group rounded-2xl bg-slate-800/50 border border-slate-700/60 backdrop-blur-xl overflow-hidden hover:border-slate-700/80 transition-all duration-200"
              >
                {/* Card Header */}
                <div className="px-6 pt-5 pb-3 flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-linear-to-br from-blue-500 to-cyan-500 flex items-center justify-center shrink-0 shadow-md shadow-blue-500/20">
                      <Linkedin className="w-5 h-5 text-white" strokeWidth={2} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold text-white truncate">{post.author}</h3>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-${getStatusBadge(post.status).bg} border border-${getStatusBadge(post.status).border} ${getStatusBadge(post.status).color}-400`}>
                      <span className={`w-1.5 h-1.5 rounded-full bg-${getStatusBadge(post.status).color} ${post.status === 'APPROVED' ? 'animate-pulse' : ''}`} />
                      {post.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                </div>

                {/* Card Content */}
                <div className="px-6 pb-5">
                  <p className="text-sm text-slate-300 leading-relaxed mb-4">
                    {post.content}
                  </p>
                  {post.status === 'APPROVED' && post.decisionReason && (
                    <div className="rounded-xl bg-emerald-400/10 border border-emerald-400/20 px-4 py-3 mb-3">
                      <p className="text-xs text-emerald-400 leading-relaxed">
                        {post.decisionReason}
                      </p>
                    </div>
                  )}
                  {post.status === 'REJECTED' && post.decisionReason && (
                    <div className="rounded-xl bg-slate-700/30 border border-slate-700/40 px-4 py-3 mb-3">
                      <p className="text-xs text-slate-400 leading-relaxed">
                        {post.decisionReason}
                      </p>
                    </div>
                  )}
                  <a
                    href={post.postUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    <Link className="w-3.5 h-3.5" strokeWidth={2} />
                    Ver post original
                  </a>
                </div>

                {/* Card Footer */}
                <div className="px-6 py-3 border-t border-slate-700/40 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-slate-500 font-mono">
                      #{post.id.toString().padStart(4, '0')}
                    </span>
                  </div>
                  <button className="p-2 rounded-xl hover:bg-slate-700/40 transition-colors text-slate-500 hover:text-slate-300">
                    <MoreHorizontal className="w-4 h-4" strokeWidth={2} />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 text-slate-500">Nenhum post encontrado</div>
          )}
        </div>

        {/* Pagination Controls */}
        <div className="flex items-center justify-between mt-6">
          <div className="text-sm text-slate-400">
            {posts?.total} posts encontrados
          </div>
          
          <div className="flex items-center gap-4">
            {/* Limit selector */}
            <select 
              value={limit}
              onChange={(e) => { 
                setLimit(Number(e.target.value)) 
                setPage(0) 
              }}
              className="px-3 py-2 rounded-xl bg-slate-900/70 border border-slate-700/60 text-sm text-slate-300 focus:outline-none focus:border-blue-500/40 transition-colors"
            >
              <option value={10}>10 por página</option>
              <option value={20}>20 por página</option>
              <option value={50}>50 por página</option>
            </select>

            {/* Page info */}
            <div className="text-sm text-slate-400">
              Página {page + 1} de {posts?.totalPages || 1}
            </div>

            {/* Previous button */}
            <button
              onClick={() => setPage(p => Math.max(0, p - 1))}
              disabled={page === 0}
              className="p-2 rounded-xl bg-slate-900/70 border border-slate-700/60 
                          disabled:opacity-50 hover:border-blue-500/40 transition-all 
                          disabled:cursor-not-allowed"
              title="Página anterior"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={2} />
            </button>

            {/* Next button */}
            <button
              onClick={() => setPage(p => p + 1)}
              disabled={posts?.totalPages ? page >= posts.totalPages - 1 : true}
              className="p-2 rounded-xl bg-slate-900/70 border border-slate-700/60 
                          disabled:opacity-50 hover:border-blue-500/40 transition-all 
                          disabled:cursor-not-allowed"
              title="Próxima página"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={2} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
