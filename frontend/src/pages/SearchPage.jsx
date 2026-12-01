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
function SafeSnippet({ html, isTop = false }) {
  if (!html) return null;
  const parts = html.split(/(<mark>.*?<\/mark>)/gi);
  return (
    <p className={`line-clamp-3 text-sm leading-relaxed ${isTop ? 'text-[#f4f0e8]/85' : 'text-[#7a7065]'}`}>
      {parts.map((part, idx) => {
        if (part.toLowerCase().startsWith('<mark>') && part.toLowerCase().endsWith('</mark>')) {
          return (
            <mark
              key={idx}
              className={`px-1 font-medium ${
                isTop
                  ? 'bg-[#e63946] text-white'
                  : 'bg-[#e63946]/15 text-[#8b0f06]'
              }`}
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
function Metric({ label, value, percent, color, precision = 3, isTop = false }) {
  return (
    <div className="min-w-0 flex-1">
      <div className="flex items-baseline justify-between gap-2">
        <span className={`text-[10px] font-mono font-semibold uppercase tracking-wider ${isTop ? 'text-[#f4f0e8]/65' : 'text-[#7a7065]'}`}>
          {label}
        </span>
        <span className={`font-mono text-xs ${isTop ? 'text-[#f4f0e8]' : 'text-[#0a0a0a]'}`}>
          {Number(value ?? 0).toFixed(precision)}
        </span>
      </div>
      <div className={`mt-1.5 h-1.5 overflow-hidden ${isTop ? 'bg-[#f4f0e8]/15' : 'bg-[#ede9df]'}`}>
        <div
          className={`h-full transition-all duration-500 ${color}`}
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
      className={`lift group relative flex flex-col overflow-hidden p-5 border transition duration-300 ${
        isTop
          ? 'bg-[#0a0a0a] text-[#f4f0e8] border-[#0a0a0a]'
          : 'bg-white text-[#0a0a0a] border-[#0a0a0a]/15'
      }`}
    >
      {/* Cabecera */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`grid h-8 w-8 place-items-center font-mono text-sm font-bold ${
              isTop ? 'bg-[#e63946] text-white' : 'bg-[#ede9df] text-[#0a0a0a]'
            }`}
          >
            {rank}
          </span>
          <span
            className={`px-2.5 py-1 text-[11px] font-mono font-semibold uppercase tracking-wider ${
              isTop ? 'bg-[#f4f0e8]/15 text-[#f4f0e8]' : 'bg-[#c9a84c]/20 text-[#7a5b14]'
            }`}
          >
            {item.category}
          </span>
          <span
            className={`font-mono text-[11px] ${
              isTop ? 'text-[#f4f0e8]/70' : 'text-[#7a7065]'
            }`}
          >
            {item.doc_id}
          </span>
        </div>

        <div className="text-right">
          <div
            className={`font-mono text-xl font-bold leading-none ${
              isTop ? 'text-[#c9a84c]' : 'text-[#e63946]'
            }`}
          >
            {Number(item.combined_score ?? 0).toFixed(3)}
          </div>
          <div
            className={`mt-1 text-[10px] font-mono uppercase tracking-wider ${
              isTop ? 'text-[#f4f0e8]/65' : 'text-[#7a7065]'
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
            ? 'text-[#f4f0e8] group-hover:text-[#c9a84c] focus:text-[#c9a84c]'
            : 'text-[#0a0a0a] group-hover:text-[#e63946] focus:text-[#e63946]'
        }`}
      >
        <span>{item.title}</span>
        <ArrowUpRight
          className={`mt-1 h-4 w-4 shrink-0 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
            isTop
              ? 'text-[#c9a84c]'
              : 'text-[#e63946]'
          }`}
        />
      </button>

      {/* Snippet */}
      <div className="mt-2 flex-1">
        <SafeSnippet html={item.snippet} isTop={isTop} />
      </div>

      {/* Términos */}
      {item.matched_terms.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-1.5">
          {item.matched_terms.map((t) => (
            <span
              key={t}
              className={`border px-2 py-0.5 font-mono text-[11px] ${
                isTop
                  ? 'border-[#f4f0e8]/20 bg-[#f4f0e8]/10 text-[#f4f0e8]'
                  : 'border-[#0a0a0a]/15 bg-[#f4f0e8] text-[#0a0a0a]'
              }`}
            >
              {t}
            </span>
          ))}
        </div>
      )}

      {/* Métricas */}
      <div className={`mt-4 flex gap-4 border-t pt-4 ${isTop ? 'border-[#f4f0e8]/15' : 'border-[#0a0a0a]/10'}`}>
        <Metric
          label="Combined"
          value={item.combined_score}
          percent={item.combined_score * 100}
          color={isTop ? 'bg-[#e63946]' : 'bg-[#0a0a0a]'}
          isTop={isTop}
        />
        <Metric
          label="TF-IDF"
          value={item.tfidf_score}
          percent={item.tfidf_score * 100}
          color={isTop ? 'bg-[#f4f0e8]' : 'bg-[#e63946]'}
          isTop={isTop}
        />
        <Metric
          label="PageRank"
          value={item.pagerank_score}
          percent={prPercent}
          color="bg-[#c9a84c]"
          precision={5}
          isTop={isTop}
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
      <section className="lift relative border border-[#0a0a0a]/15 bg-[#ede9df] px-5 py-8 sm:px-10 sm:py-10">
        <div className="relative mx-auto max-w-3xl">
          <div className="mb-5 text-center">
            <h1 className="font-display text-3xl tracking-wider text-[#0a0a0a] sm:text-4xl">
              MOTOR DE BÚSQUEDA{' '}
              <span className="text-[#e63946]">DE DESARROLLO WEB</span>
            </h1>
          </div>

          {/* Barra de búsqueda + ajustes */}
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <div className="lift relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#7a7065]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Busca react hooks, sql joins, http rest..."
                className="w-full border border-[#0a0a0a]/20 bg-white py-4 pl-12 pr-28 text-base text-[#0a0a0a] placeholder-[#7a7065] outline-none focus:border-[#0a0a0a]"
              />
              <button
                type="submit"
                disabled={loading}
                className="absolute right-2 top-1/2 inline-flex -translate-y-1/2 items-center gap-2 bg-[#0a0a0a] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#f4f0e8] transition hover:bg-[#e63946] disabled:opacity-60"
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
                className={`relative grid h-[58px] w-[58px] place-items-center border transition ${
                  settingsOpen
                    ? 'border-[#e63946] bg-[#0a0a0a] text-[#f4f0e8]'
                    : 'border-[#0a0a0a]/20 bg-white text-[#0a0a0a] hover:border-[#0a0a0a] hover:bg-[#f4f0e8]'
                }`}
              >
                <SlidersHorizontal className="h-5 w-5" />
                {customized && (
                  <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#e63946] ring-2 ring-[#f4f0e8]" />
                )}
              </button>

              {settingsOpen && (
                <div className="absolute right-0 top-[66px] z-30 w-[min(22rem,calc(100vw-2.5rem))] border border-[#0a0a0a]/20 bg-[#f4f0e8] p-5 shadow-2xl">
                  <div className="flex items-center justify-between">
                    <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-[#0a0a0a]">
                      Ajustes de ranking
                    </h3>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={resetSettings}
                        disabled={!customized}
                        className="inline-flex items-center gap-1 px-2 py-1 text-xs text-[#7a7065] transition hover:text-[#e63946] disabled:opacity-40"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Restablecer
                      </button>
                      <button
                        type="button"
                        onClick={() => setSettingsOpen(false)}
                        aria-label="Cerrar"
                        className="p-1 text-[#7a7065] transition hover:text-[#0a0a0a]"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Alpha */}
                  <div className={`mt-5 ${usesAlpha ? '' : 'opacity-40'}`}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#0a0a0a]">Peso textual (α)</span>
                      <span className="bg-[#e63946]/10 px-2 py-0.5 font-mono font-semibold text-[#e63946]">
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
                      className="mt-3 w-full accent-[#e63946]"
                    />
                    <div className="mt-1 flex justify-between font-mono text-[10px] uppercase tracking-wider text-[#7a7065]">
                      <span>{secondary}</span>
                      <span>Texto</span>
                    </div>

                    {/* Fórmula visual */}
                    <div className="mt-3 flex h-2 overflow-hidden bg-[#ede9df] border border-[#0a0a0a]/10">
                      <div
                        className="bg-[#0a0a0a] transition-all"
                        style={{ width: `${alpha * 100}%` }}
                      />
                      <div className="flex-1 bg-[#c9a84c]" />
                    </div>
                    <p className="mt-2 font-mono text-[11px] text-[#7a7065]">
                      Score = {alpha.toFixed(2)}·TF-IDF + {(1 - alpha).toFixed(2)}·{secondary}
                    </p>
                    {!usesAlpha && (
                      <p className="mt-2 text-[11px] text-[#7a7065]">
                        Solo aplica en los modos Combinado y HITS.
                      </p>
                    )}
                  </div>

                  {/* Límite */}
                  <div className="mt-5 border-t border-[#0a0a0a]/12 pt-4">
                    <span className="text-xs font-medium text-[#0a0a0a]">Resultados a mostrar</span>
                    <div className="mt-2 grid grid-cols-4 gap-1.5 bg-[#ede9df] p-1 border border-[#0a0a0a]/10">
                      {LIMITS.map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setLimit(n)}
                          className={`py-1.5 font-mono text-xs font-semibold transition ${
                            limit === n
                              ? 'bg-[#0a0a0a] text-[#f4f0e8]'
                              : 'text-[#7a7065] hover:text-[#0a0a0a]'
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
          <div className="mt-5 grid grid-cols-2 gap-1.5 border border-[#0a0a0a]/15 bg-[#f4f0e8] p-1.5 sm:grid-cols-4">
            {MODES.map((m) => {
              const Icon = m.icon;
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 text-left transition ${
                    active
                      ? 'bg-[#0a0a0a] text-[#f4f0e8]'
                      : 'text-[#0a0a0a] hover:bg-[#ede9df]'
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#e63946]' : 'text-[#7a7065]'}`} />
                  <span className="min-w-0 leading-tight">
                    <span className="block text-sm font-semibold">{m.label}</span>
                    <span
                      className={`block truncate text-[10px] ${
                        active ? 'text-[#f4f0e8]/75' : 'text-[#7a7065]'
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
            <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[#7a7065]">
              <Sparkles className="h-3.5 w-3.5 text-[#c9a84c]" />
              Prueba con:
            </span>
            {QUICK_QUERIES.map((qText) => (
              <button
                key={qText}
                type="button"
                onClick={() => handleSuggestion(qText)}
                className={`lift border px-3 py-1 font-mono text-xs font-medium transition ${
                  query === qText
                    ? 'border-[#e63946] bg-[#e63946] text-white'
                    : 'border-[#0a0a0a]/15 bg-white text-[#0a0a0a] hover:border-[#c9a84c] hover:bg-[#f4f0e8]'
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
        <div className="flex items-center gap-3 border border-[#e63946] bg-[#e63946]/10 p-4 text-sm text-[#8b0f06]">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* ============ BARRA DE RESULTADOS ============ */}
      {data && !error && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="flex flex-wrap items-center gap-2 text-sm text-[#7a7065]">
            <FileSearch className="h-4 w-4 text-[#e63946]" />
            <span>
              <strong className="font-mono text-[#0a0a0a]">{data.total_results}</strong> documentos
              recuperados
              {data.total_results > data.results.length && (
                <span className="text-[#7a7065]"> · mostrando top {data.results.length}</span>
              )}
            </span>
            <span className="border border-[#c9a84c]/50 bg-[#c9a84c]/15 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#7a5b14]">
              {activeMode?.label}
              {usesAlpha && ` · α ${alpha.toFixed(2)}`}
            </span>
          </div>

          {elapsedMs !== null && (
            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#7a7065]">
              <Clock className="h-3.5 w-3.5 text-[#c9a84c]" />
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
              className="h-56 animate-pulse border border-[#0a0a0a]/12 bg-[#ede9df]"
            />
          ))}
        </div>
      )}

      {/* ============ SIN RESULTADOS ============ */}
      {data && data.results.length === 0 && !loading && (
        <div className="border border-dashed border-[#0a0a0a]/20 bg-[#ede9df] p-12 text-center">
          <FileSearch className="mx-auto h-10 w-10 text-[#7a7065]" />
          <h3 className="mt-3 text-base font-semibold text-[#0a0a0a]">
            Sin documentos coincidentes
          </h3>
          <p className="mt-1 text-sm text-[#7a7065]">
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