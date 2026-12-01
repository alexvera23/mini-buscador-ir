import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  SlidersHorizontal,
  Sparkles,
  Clock,
  FileSearch,
  Loader2,
  AlertCircle,
  ArrowUpRight,
  RotateCcw,
  X,
  Layers,
  Type,
  Network,
  Crown,
} from 'lucide-react';
import { searchDocuments } from '../services/api';

const QUICK_QUERIES = [
  'fundamentos evolucion world wide web',
  'react hooks estado componentes',
  'servidores backend nodejs express fastify',
  'bases datos relacionales sql postgresql mysql',
  'protocolo http rest graphql grpc apis',
];

const MODES = [
  { id: 'hybrid', label: 'Combinado', hint: 'Texto + PageRank', icon: Layers },
  { id: 'tfidf', label: 'TF-IDF', hint: 'Solo texto', icon: Type },
  { id: 'pagerank', label: 'PageRank', hint: 'Solo enlaces', icon: Network },
  { id: 'hits', label: 'HITS', hint: 'Texto + Authority', icon: Crown },
];

const LIMITS = [5, 10, 20, 40];
const DEFAULTS = { alpha: 0.85, limit: 10 };

/* ---------- Snippet con resaltado seguro ---------- */
function SafeSnippet({ html }) {
  if (!html) return null;
  const parts = html.split(/(<mark>.*?<\/mark>)/gi);
  return (
    <p className="line-clamp-3 text-sm leading-relaxed text-slate-400">
      {parts.map((part, idx) => {
        if (part.toLowerCase().startsWith('<mark>') && part.toLowerCase().endsWith('</mark>')) {
          return (
            <mark
              key={idx}
              className="rounded bg-emerald-400/15 px-1 font-medium text-emerald-300"
            >
              {part.slice(6, -7)}
            </mark>
          );
        }
        return <span key={idx}>{part}</span>;
      })}
    </p>
  );
}

/* ---------- Métrica con barra ---------- */
function Metric({ label, value, percent, color, precision = 3 }) {
  return (
    <div className="min-w-0 flex-1">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          {label}
        </span>
        <span className="font-mono text-xs text-slate-200">
          {Number(value ?? 0).toFixed(precision)}
        </span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${Math.max(2, Math.min(100, percent))}%` }}
        />
      </div>
    </div>
  );
}

/* ---------- Tarjeta de documento ---------- */
function ResultCard({ item, rank, maxPr, onOpen }) {
  const isTop = rank === 1;
  const prPercent = maxPr > 0 ? (item.pagerank_score / maxPr) * 100 : 0;

  return (
    <article
      className={`lift group relative flex flex-col overflow-hidden rounded-3xl p-5 shadow-[0_8px_30px_rgba(108,79,224,0.10)] transition duration-300 ${
        isTop
          ? 'bg-gradient-to-br from-[#8B6DF2] to-[#6C4FE0] text-white'
          : 'bg-white text-[#1A1A3E] border border-[#D9D0F7]/60'
      }`}
    >
      {/* Cabecera */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`grid h-8 w-8 place-items-center rounded-xl font-mono text-sm font-bold ${
              isTop ? 'bg-[#1E1B4B] text-white' : 'bg-[#F5F3FF] text-[#6C4FE0]'
            }`}
          >
            {rank}
          </span>
          <span
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              isTop ? 'bg-white/20 text-white' : 'bg-[#D9D0F7]/60 text-[#1E1B4B]'
            }`}
          >
            {item.category}
          </span>
          <span
            className={`font-mono text-[11px] ${
              isTop ? 'text-white/75' : 'text-[#6B6B80]'
            }`}
          >
            {item.doc_id}
          </span>
        </div>

        <div className="text-right">
          <div
            className={`font-mono text-xl font-bold leading-none ${
              isTop ? 'text-white' : 'text-[#6C4FE0]'
            }`}
          >
            {Number(item.combined_score ?? 0).toFixed(3)}
          </div>
          <div
            className={`mt-1 text-[10px] uppercase tracking-wider ${
              isTop ? 'text-white/75' : 'text-[#6B6B80]'
            }`}
          >
            Score
          </div>
        </div>
      </div>

      {/* Título */}
      <button
        type="button"
        onClick={() => onOpen(item.doc_id)}
        className={`mt-4 flex items-start gap-1.5 text-left text-lg font-semibold leading-snug transition ${
          isTop
            ? 'text-white group-hover:text-[#1E1B4B] focus:text-[#1E1B4B]'
            : 'text-[#8B6DF2] group-hover:text-[#4F3FB0] focus:text-[#4F3FB0]'
        }`}
      >
        <span>{item.title}</span>
        <ArrowUpRight
          className={`mt-1 h-4 w-4 shrink-0 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
            isTop
              ? 'text-white/80 group-hover:text-[#1E1B4B]'
              : 'text-[#8B6DF2] group-hover:text-[#4F3FB0]'
          }`}
        />
      </button>

      {/* Snippet */}
      <div className="mt-2 flex-1">
        <SafeSnippet html={item.snippet} />
      </div>

      {/* Términos */}
      {item.matched_terms.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {item.matched_terms.map((t) => (
            <span
              key={t}
              className="rounded-md border border-slate-800 bg-slate-950 px-2 py-0.5 font-mono text-[11px] text-indigo-300"
            >
              {t}
            </span>
          ))}
        </div>
      )}

      {/* Métricas */}
      <div className="mt-4 flex gap-4 border-t border-slate-800/80 pt-4">
        <Metric
          label="Combined"
          value={item.combined_score}
          percent={item.combined_score * 100}
          color="bg-emerald-400"
        />
        <Metric
          label="TF-IDF"
          value={item.tfidf_score}
          percent={item.tfidf_score * 100}
          color="bg-indigo-400"
        />
        <Metric
          label="PageRank"
          value={item.pagerank_score}
          percent={prPercent}
          color="bg-amber-400"
          precision={5}
        />
      </div>
    </article>
  );
}

/* ---------- Página ---------- */
export default function SearchPage({ onOpenDoc }) {
  const [query, setQuery] = useState('react hooks estado componentes');
  const [mode, setMode] = useState('hybrid');
  const [alpha, setAlpha] = useState(DEFAULTS.alpha);
  const [limit, setLimit] = useState(DEFAULTS.limit);

  const [data, setData] = useState(null);
  const [elapsedMs, setElapsedMs] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsRef = useRef(null);

  const usesAlpha = mode === 'hybrid' || mode === 'hits';
  const secondary = mode === 'hits' ? 'Authority' : 'PR';
  const activeMode = MODES.find((m) => m.id === mode);
  const customized = alpha !== DEFAULTS.alpha || limit !== DEFAULTS.limit;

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

  // Cerrar el panel de ajustes al hacer clic fuera o con Escape
  useEffect(() => {
    if (!settingsOpen) return undefined;
    const onClick = (e) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target)) setSettingsOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setSettingsOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [settingsOpen]);

  const maxPr = useMemo(
    () => (data?.results ? Math.max(0, ...data.results.map((r) => r.pagerank_score || 0)) : 0),
    [data]
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    executeSearch(query, mode, alpha);
  };

  const handleSuggestion = (suggestion) => {
    setQuery(suggestion);
    executeSearch(suggestion, mode, alpha);
  };

  const resetSettings = () => {
    setAlpha(DEFAULTS.alpha);
    setLimit(DEFAULTS.limit);
  };

  return (
    <div className="space-y-8">
      {/* ============ HERO: BUSCADOR ============ */}
      <section className="lift relative rounded-3xl bg-white px-5 py-8 shadow-[0_8px_30px_rgba(108,79,224,0.08)] sm:px-10 sm:py-10">
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl">
          <div className="absolute -top-24 left-1/2 h-48 w-[34rem] -translate-x-1/2 rounded-full bg-[#D9D0F7]/50 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-3xl">
          <div className="mb-5 text-center">
            <h1 className="text-2xl font-bold tracking-tight text-[#1A1A3E] sm:text-3xl">
              Motor de búsqueda{' '}
              <span className="text-[#6C4FE0]">de desarrollo web</span>
            </h1>
          </div>

          {/* Barra de búsqueda + ajustes */}
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <div className="lift relative flex-1 rounded-full">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#6B6B80]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Busca react hooks, sql joins, http rest..."
                className="w-full rounded-full bg-[#F5F3FF] py-4 pl-12 pr-28 text-base text-[#1A1A3E] placeholder-[#6B6B80] outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                className="absolute right-2 top-1/2 inline-flex -translate-y-1/2 items-center gap-2 rounded-full bg-[#6C4FE0] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#8B6DF2] disabled:opacity-60"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                <span className="hidden sm:inline">Buscar</span>
              </button>
            </div>

            {/* Botón de ajustes + popover */}
            <div className="relative" ref={settingsRef}>
              <button
                type="button"
                onClick={() => setSettingsOpen((v) => !v)}
                aria-expanded={settingsOpen}
                aria-label="Ajustes de ranking"
                className={`relative grid h-[58px] w-[58px] place-items-center rounded-2xl border transition ${
                  settingsOpen
                    ? 'border-indigo-500 bg-indigo-500/15 text-indigo-300'
                    : 'border-slate-700 bg-slate-950/90 text-slate-300 hover:border-slate-600 hover:text-white'
                }`}
              >
                <SlidersHorizontal className="h-5 w-5" />
                {customized && (
                  <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-slate-950" />
                )}
              </button>

              {settingsOpen && (
                <div className="absolute right-0 top-[66px] z-30 w-[min(22rem,calc(100vw-2.5rem))] rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-2xl shadow-black/50">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-slate-100">Ajustes de ranking</h3>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={resetSettings}
                        disabled={!customized}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-slate-400 transition hover:text-slate-100 disabled:opacity-40"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Restablecer
                      </button>
                      <button
                        type="button"
                        onClick={() => setSettingsOpen(false)}
                        aria-label="Cerrar"
                        className="rounded-md p-1 text-slate-500 transition hover:text-slate-100"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Alpha */}
                  <div className={`mt-5 ${usesAlpha ? '' : 'opacity-40'}`}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-300">Peso textual (α)</span>
                      <span className="rounded-md bg-emerald-400/10 px-2 py-0.5 font-mono font-semibold text-emerald-300">
                        {alpha.toFixed(2)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={alpha}
                      disabled={!usesAlpha}
                      onChange={(e) => setAlpha(parseFloat(e.target.value))}
                      className="mt-3 w-full accent-indigo-500"
                    />
                    <div className="mt-1 flex justify-between text-[10px] uppercase tracking-wider text-slate-500">
                      <span>{secondary}</span>
                      <span>Texto</span>
                    </div>

                    {/* Fórmula visual */}
                    <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="bg-indigo-500 transition-all"
                        style={{ width: `${alpha * 100}%` }}
                      />
                      <div className="flex-1 bg-amber-400" />
                    </div>
                    <p className="mt-2 font-mono text-[11px] text-slate-400">
                      Score = {alpha.toFixed(2)}·TF-IDF + {(1 - alpha).toFixed(2)}·{secondary}
                    </p>
                    {!usesAlpha && (
                      <p className="mt-2 text-[11px] text-slate-500">
                        Solo aplica en los modos Combinado y HITS.
                      </p>
                    )}
                  </div>

                  {/* Límite */}
                  <div className="mt-5 border-t border-slate-800 pt-4">
                    <span className="text-xs font-medium text-slate-300">Resultados a mostrar</span>
                    <div className="mt-2 grid grid-cols-4 gap-1.5 rounded-xl bg-slate-950 p-1">
                      {LIMITS.map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setLimit(n)}
                          className={`rounded-lg py-1.5 text-xs font-semibold transition ${
                            limit === n
                              ? 'bg-indigo-500 text-white shadow'
                              : 'text-slate-400 hover:text-slate-100'
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </form>

          {/* Modos de ranking (segmented control) */}
          <div className="mt-5 grid grid-cols-2 gap-1.5 rounded-2xl border border-[#A3F063]/60 bg-[#A3F063]/35 p-1.5 sm:grid-cols-4">
            {MODES.map((m) => {
              const Icon = m.icon;
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-left transition ${
                    active
                      ? 'bg-[#6C4FE0] text-white shadow-lg shadow-[#6C4FE0]/25'
                      : 'text-[#164212] hover:bg-[#C6F998]/80'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="min-w-0 leading-tight">
                    <span className="block text-sm font-semibold">{m.label}</span>
                    <span
                      className={`block truncate text-[10px] ${
                        active ? 'text-white/80' : 'text-[#164212]/70'
                      }`}
                    >
                      {m.hint}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* Consultas sugeridas */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#164212]">
              <Sparkles className="h-3.5 w-3.5 text-[#6C4FE0]" />
              Prueba con:
            </span>
            {QUICK_QUERIES.map((qText) => (
              <button
                key={qText}
                type="button"
                onClick={() => handleSuggestion(qText)}
                className={`lift rounded-full border px-3 py-1 text-xs font-medium transition ${
                  query === qText
                    ? 'border-[#6C4FE0] bg-[#6C4FE0] text-white'
                    : 'border-[#A3F063] bg-[#C6F998]/70 text-[#164212] hover:bg-[#A3F063]'
                }`}
              >
                {qText}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ============ ERROR ============ */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* ============ BARRA DE RESULTADOS ============ */}
      {data && !error && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="flex flex-wrap items-center gap-2 text-sm text-slate-300">
            <FileSearch className="h-4 w-4 text-indigo-400" />
            <span>
              <strong className="text-slate-100">{data.total_results}</strong> documentos
              recuperados
              {data.total_results > data.results.length && (
                <span className="text-slate-500"> · mostrando top {data.results.length}</span>
              )}
            </span>
            <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-0.5 text-[11px] font-medium text-indigo-300">
              {activeMode?.label}
              {usesAlpha && ` · α ${alpha.toFixed(2)}`}
            </span>
          </div>

          {elapsedMs !== null && (
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              <Clock className="h-3.5 w-3.5 text-emerald-400" />
              {elapsedMs} ms
            </span>
          )}
        </div>
      )}

      {/* ============ SKELETONS ============ */}
      {loading && !data && (
        <div className="grid gap-4 lg:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-56 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/60"
            />
          ))}
        </div>
      )}

      {/* ============ SIN RESULTADOS ============ */}
      {data && data.results.length === 0 && !loading && (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-12 text-center">
          <FileSearch className="mx-auto h-10 w-10 text-slate-600" />
          <h3 className="mt-3 text-base font-semibold text-slate-200">
            Sin documentos coincidentes
          </h3>
          <p className="mt-1 text-sm text-slate-400">
            Prueba con otros términos técnicos o selecciona una consulta sugerida.
          </p>
        </div>
      )}

      {/* ============ GRID DE CARDS ============ */}
      {data && data.results.length > 0 && (
        <div
          className={`grid gap-4 transition-opacity lg:grid-cols-2 ${
            loading ? 'opacity-60' : 'opacity-100'
          }`}
        >
          {data.results.map((item, idx) => (
            <ResultCard
              key={item.doc_id}
              item={item}
              rank={idx + 1}
              maxPr={maxPr}
              onOpen={onOpenDoc}
            />
          ))}
        </div>
      )}
    </div>
  );
}