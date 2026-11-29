import { useEffect, useState } from 'react';
import {
  Activity,
  BookOpen,
  GitBranch,
  Hash,
  Award,
  Compass,
  TrendingDown,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { getStats } from '../services/api';

function ConvergenceChart({ title, subtitle, values, iterations, strokeColor }) {
  if (!values || values.length === 0) return null;

  const width = 460;
  const height = 160;
  const padX = 36;
  const padY = 20;
  const maxVal = Math.max(...values, 1e-6);

  const points = values
    .map((v, i) => {
      const x =
        padX +
        (values.length === 1
          ? (width - padX * 2) / 2
          : (i / (values.length - 1)) * (width - padX * 2));
      const y = height - padY - (v / maxVal) * (height - padY * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <TrendingDown className="w-4 h-4 text-indigo-400" />
            {title}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
        </div>
        <span className="px-2.5 py-1 rounded-md bg-slate-800 text-xs font-mono text-emerald-400">
          {iterations} iteraciones
        </span>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-40 overflow-visible">
        <line
          x1={padX}
          y1={height - padY}
          x2={width - padX}
          y2={height - padY}
          stroke="#334155"
          strokeWidth="1"
        />
        <line
          x1={padX}
          y1={padY}
          x2={padX}
          y2={height - padY}
          stroke="#334155"
          strokeWidth="1"
        />
        <polyline
          fill="none"
          stroke={strokeColor}
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
          points={points}
        />
        {values.map((v, i) => {
          const x =
            padX +
            (values.length === 1
              ? (width - padX * 2) / 2
              : (i / (values.length - 1)) * (width - padX * 2));
          const y = height - padY - (v / maxVal) * (height - padY * 2);
          return <circle key={i} cx={x} cy={y} r="2.5" fill={strokeColor} />;
        })}
        <text x={padX - 6} y={padY + 4} textAnchor="end" className="fill-slate-500 text-[10px] font-mono">
          {maxVal.toExponential(1)}
        </text>
        <text x={padX - 6} y={height - padY} textAnchor="end" className="fill-slate-500 text-[10px] font-mono">
          0
        </text>
        <text x={padX} y={height - 4} textAnchor="start" className="fill-slate-500 text-[10px] font-mono">
          Iter 1
        </text>
        <text x={width - padX} y={height - 4} textAnchor="end" className="fill-slate-500 text-[10px] font-mono">
          Iter {values.length}
        </text>
      </svg>
    </div>
  );
}

export default function StatsPage({ onOpenDoc }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    getStats()
      .then((data) => {
        if (active) setStats(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-400 gap-2 text-sm">
        <Loader2 className="w-5 h-5 animate-spin text-indigo-400" />
        Cargando estadísticas del motor IR...
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-rose-950/50 border border-rose-800 text-rose-300 p-4 rounded-xl text-sm flex items-center gap-2">
        <AlertCircle className="w-4 h-4 shrink-0" />
        Error al cargar estadísticas: {error}
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
          <Activity className="w-6 h-6 text-indigo-400" />
          Estadísticas del Índice y Convergencia
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Métricas globales del índice invertido TF-IDF, estabilidad numérica de PageRank y clasificación HITS.
        </p>
      </header>

      {/* KPIs principales */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Documentos Indexados (N)</span>
            <BookOpen className="w-4 h-4 text-indigo-400" />
          </div>
          <p className="text-2xl font-bold font-mono text-white mt-2">{stats.total_documents}</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Vocabulario Único (|V|)</span>
            <Hash className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-bold font-mono text-white mt-2">
            {stats.vocabulary_size.toLocaleString()}
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Aristas del Grafo (|E|)</span>
            <GitBranch className="w-4 h-4 text-cyan-400" />
          </div>
          <p className="text-2xl font-bold font-mono text-white mt-2">{stats.total_edges}</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Suma Total PageRank</span>
            <Award className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-bold font-mono text-emerald-400 mt-2">
            {Number(stats.pagerank_sum).toFixed(6)}
          </p>
          <p className="text-[11px] text-slate-500 font-mono mt-0.5">
            d={stats.pagerank_damping} | ε={stats.pagerank_epsilon}
          </p>
        </div>
      </section>

      {/* Gráficas de Convergencia */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ConvergenceChart
          title="Convergencia PageRank (Error L1)"
          subtitle="Diferencia acumulada entre iteraciones consecutivas"
          values={stats.convergence_history}
          iterations={stats.pagerank_iterations}
          strokeColor="#6366f1"
        />
        <ConvergenceChart
          title="Convergencia HITS (Error L1)"
          subtitle="Estabilización de vectores Authority y Hub normalizados (L2)"
          values={stats.hits_convergence_history}
          iterations={stats.hits_iterations}
          strokeColor="#10b981"
        />
      </section>

      {/* Top 10 PageRank y Términos */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-800">
            <h2 className="text-sm font-semibold text-slate-200">Top 10 Documentos por PageRank</h2>
          </div>
          <div className="divide-y divide-slate-800">
            {stats.top_pagerank.map((item, i) => (
              <button
                key={item.doc_id}
                onClick={() => onOpenDoc?.(item.doc_id)}
                className="w-full text-left px-4 py-3 hover:bg-slate-800/50 transition flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-slate-500">#{i + 1}</span>
                    <span className="text-xs font-mono text-indigo-400">{item.doc_id}</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                      {item.category}
                    </span>
                  </div>
                  <p className="text-sm text-slate-200 truncate mt-0.5">{item.title}</p>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-mono text-sm font-semibold text-indigo-300">
                    {item.pagerank.toFixed(4)}
                  </span>
                  <p className="text-[11px] font-mono text-slate-500">
                    in:{item.in_degree} / out:{item.out_degree}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-800">
            <h2 className="text-sm font-semibold text-slate-200">Términos Más Frecuentes en el Corpus</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-950/60 text-xs text-slate-400 uppercase">
                <tr>
                  <th className="py-2.5 px-4">Término</th>
                  <th className="py-2.5 px-4 text-right">Doc. Freq (df)</th>
                  <th className="py-2.5 px-4 text-right">Frec. Total (TF)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {stats.top_terms.map((t) => (
                  <tr key={t.term} className="hover:bg-slate-800/40">
                    <td className="py-2.5 px-4 font-mono text-indigo-300">{t.term}</td>
                    <td className="py-2.5 px-4 text-right font-mono text-slate-300">{t.df}</td>
                    <td className="py-2.5 px-4 text-right font-mono text-slate-400">{t.total_tf}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Top 10 HITS Authorities vs Hubs */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-800">
            <h2 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <Award className="w-4 h-4 text-emerald-400" />
              Top 10 Authorities (HITS)
            </h2>
          </div>
          <div className="divide-y divide-slate-800">
            {stats.top_authorities.map((item, i) => (
              <button
                key={item.doc_id}
                onClick={() => onOpenDoc?.(item.doc_id)}
                className="w-full text-left px-4 py-3 hover:bg-slate-800/50 transition flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-slate-500">#{i + 1}</span>
                    <span className="text-xs font-mono text-emerald-400">{item.doc_id}</span>
                    <span className="text-xs text-slate-500">{item.category}</span>
                  </div>
                  <p className="text-sm text-slate-200 truncate mt-0.5">{item.title}</p>
                </div>
                <span className="font-mono text-sm font-semibold text-emerald-300 shrink-0">
                  {item.authority_score.toFixed(4)}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-800">
            <h2 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <Compass className="w-4 h-4 text-cyan-400" />
              Top 10 Hubs / Concentradores (HITS)
            </h2>
          </div>
          <div className="divide-y divide-slate-800">
            {stats.top_hubs.map((item, i) => (
              <button
                key={item.doc_id}
                onClick={() => onOpenDoc?.(item.doc_id)}
                className="w-full text-left px-4 py-3 hover:bg-slate-800/50 transition flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-slate-500">#{i + 1}</span>
                    <span className="text-xs font-mono text-cyan-400">{item.doc_id}</span>
                    <span className="text-xs text-slate-500">{item.category}</span>
                  </div>
                  <p className="text-sm text-slate-200 truncate mt-0.5">{item.title}</p>
                </div>
                <span className="font-mono text-sm font-semibold text-cyan-300 shrink-0">
                  {item.hub_score.toFixed(4)}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
