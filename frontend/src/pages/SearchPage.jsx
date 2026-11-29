import { useEffect, useState } from 'react';
import {
  Search,
  Sliders,
  Sparkles,
  Clock,
  FileSearch,
  Loader2,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { searchDocuments } from '../services/api';
import ScoreBadge from '../components/ScoreBadge';

const QUICK_QUERIES = [
  'fundamentos evolucion world wide web',
  'react hooks estado componentes',
  'servidores backend nodejs express fastify',
  'bases datos relacionales sql postgresql mysql',
  'protocolo http rest graphql grpc apis',
];

const MODES = [
  { id: 'hybrid', label: 'Combinado (Texto + PageRank)' },
  { id: 'tfidf', label: 'Textual (TF-IDF)' },
  { id: 'pagerank', label: 'Solo PageRank' },
  { id: 'hits', label: 'HITS (Texto + Authority)' },
];

function SafeSnippet({ html }) {
  if (!html) return null;
  const parts = html.split(/(<mark>.*?<\/mark>)/gi);
  return (
    <p className="text-sm leading-relaxed text-slate-300">
      {parts.map((part, idx) => {
        if (part.toLowerCase().startsWith('<mark>') && part.toLowerCase().endsWith('</mark>')) {
          const text = part.slice(6, -7);
          return (
            <mark
              key={idx}
              className="rounded bg-emerald-400/20 px-1 py-0.5 font-medium text-emerald-300"
            >
              {text}
            </mark>
          );
        }
        return <span key={idx}>{part}</span>;
      })}
    </p>
  );
}

export default function SearchPage({ onOpenDoc }) {
  const [query, setQuery] = useState('react hooks estado componentes');
  const [mode, setMode] = useState('hybrid');
  const [alpha, setAlpha] = useState(0.85);
  const [limit, setLimit] = useState(10);

  const [data, setData] = useState(null);
  const [elapsedMs, setElapsedMs] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const executeSearch = async (qValue = query, modeValue = mode, alphaValue = alpha) => {
    setLoading(true);
    setError(null);
    const t0 = performance.now();
    try {
      const res = await searchDocuments({
        q: qValue,
        mode: modeValue,
        alpha: alphaValue,
        limit,
      });
      setData(res);
      setElapsedMs(Math.round(performance.now() - t0));
    } catch (err) {
      setError(err.message || 'Error ejecutando la búsqueda');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    executeSearch(query, mode, alpha);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, alpha, limit]);

  const handleSubmit = (e) => {
    e.preventDefault();
    executeSearch(query, mode, alpha);
  };

  const handleSuggestion = (suggestion) => {
    setQuery(suggestion);
    executeSearch(suggestion, mode, alpha);
  };

  return (
    <div className="space-y-6">
      {/* Search Box & Controls */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-xl sm:p-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar conceptos de desarrollo web (ej. react hooks, sql joins, http rest)..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 py-3 pl-10 pr-4 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-400 disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            <span>Buscar</span>
          </button>
        </form>

        {/* Quick suggestions */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            Consultas sugeridas:
          </span>
          {QUICK_QUERIES.map((qText) => (
            <button
              key={qText}
              type="button"
              onClick={() => handleSuggestion(qText)}
              className={`rounded-full border px-3 py-1 text-xs transition ${
                query === qText
                  ? 'border-indigo-500/50 bg-indigo-500/15 text-indigo-300'
                  : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              {qText}
            </button>
          ))}
        </div>

        {/* Ranking mode & alpha slider */}
        <div className="mt-5 grid gap-4 border-t border-slate-800/80 pt-5 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
              Modo de Ranking
            </span>
            <div className="flex flex-wrap gap-2">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    mode === m.id
                      ? 'border-indigo-500 bg-indigo-500/20 text-indigo-200'
                      : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {(mode === 'hybrid' || mode === 'hits') && (
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 lg:col-span-5">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium text-slate-300">
                  <Sliders className="h-3.5 w-3.5 text-indigo-400" />
                  Peso Textual (α)
                </span>
                <span className="font-mono font-semibold text-emerald-400">
                  α = {alpha.toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={alpha}
                onChange={(e) => setAlpha(parseFloat(e.target.value))}
                className="mt-2 w-full accent-indigo-500"
              />
              <p className="mt-1.5 font-mono text-[11px] text-slate-400">
                Score = {alpha.toFixed(2)} · TF-IDF + {(1 - alpha).toFixed(2)} ·{' '}
                {mode === 'hits' ? 'Authority' : 'PR'}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Status / Error */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Results Header */}
      {data && !error && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="flex items-center gap-2 text-sm text-slate-300">
            <FileSearch className="h-4 w-4 text-indigo-400" />
            <span>
              <strong className="text-slate-100">{data.total_results}</strong> documentos
              recuperados
              {data.total_results > data.results.length && (
                <span className="text-slate-500"> (mostrando top {data.results.length})</span>
              )}
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-400">
            {elapsedMs !== null && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-emerald-400" />
                {elapsedMs} ms
              </span>
            )}
            <label className="inline-flex items-center gap-2">
              <span>Límite:</span>
              <select
                value={limit}
                onChange={(e) => setLimit(Number(e.target.value))}
                className="rounded-md border border-slate-800 bg-slate-900 px-2 py-1 text-xs text-slate-200 outline-none"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={40}>40</option>
              </select>
            </label>
          </div>
        </div>
      )}

      {/* Results List */}
      {loading && !data && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-36 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/60"
            />
          ))}
        </div>
      )}

      {data && data.results.length === 0 && !loading && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-10 text-center">
          <FileSearch className="mx-auto h-10 w-10 text-slate-600" />
          <h3 className="mt-3 text-base font-semibold text-slate-200">
            Sin documentos coincidentes
          </h3>
          <p className="mt-1 text-sm text-slate-400">
            Prueba con otros términos técnicos o selecciona una consulta sugerida.
          </p>
        </div>
      )}

      {data && data.results.length > 0 && (
        <div className="space-y-4">
          {data.results.map((item, idx) => (
            <article
              key={item.doc_id}
              className="group rounded-2xl border border-slate-800 bg-slate-900/75 p-5 transition hover:border-indigo-500/40 hover:bg-slate-900"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-indigo-500/20 px-2 py-0.5 font-mono text-xs font-bold text-indigo-300">
                      #{idx + 1}
                    </span>
                    <span className="rounded-md border border-slate-700 bg-slate-950 px-2 py-0.5 font-mono text-xs text-slate-300">
                      {item.doc_id}
                    </span>
                    <span className="rounded-md bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
                      {item.category}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenDoc(item.doc_id)}
                    className="mt-2 inline-flex items-center gap-2 text-left text-lg font-semibold text-slate-100 transition group-hover:text-indigo-300"
                  >
                    <span>{item.title}</span>
                    <ExternalLink className="h-4 w-4 shrink-0 opacity-0 transition group-hover:opacity-100" />
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <ScoreBadge label="Combined" value={item.combined_score} variant="combined" />
                  <ScoreBadge label="TF-IDF" value={item.tfidf_score} variant="tfidf" />
                  <ScoreBadge
                    label="PageRank"
                    value={item.pagerank_score}
                    variant="pagerank"
                    precision={5}
                  />
                </div>
              </div>

              <div className="mt-3">
                <SafeSnippet html={item.snippet} />
              </div>

              {/* Matched terms & score bars */}
              <div className="mt-4 flex flex-col gap-3 border-t border-slate-800/70 pt-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] uppercase tracking-wider text-slate-500">
                    Términos:
                  </span>
                  {item.matched_terms.length === 0 ? (
                    <span className="text-xs text-slate-500">—</span>
                  ) : (
                    item.matched_terms.map((t) => (
                      <span
                        key={t}
                        className="rounded bg-slate-950 px-2 py-0.5 font-mono text-xs text-indigo-300 border border-slate-800"
                      >
                        {t}
                      </span>
                    ))
                  )}
                </div>

                {/* Comparative mini bars */}
                <div className="flex items-center gap-4 text-[11px] text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <span>TF-IDF</span>
                    <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-indigo-500"
                        style={{ width: `${Math.min(100, item.tfidf_score * 100)}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span>Score</span>
                    <div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-emerald-400"
                        style={{ width: `${Math.min(100, item.combined_score * 100)}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
