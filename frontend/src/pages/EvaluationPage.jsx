import { useEffect, useState } from 'react'
import { BarChart3, CheckCircle2, ChevronDown, ChevronRight, Sliders } from 'lucide-react'

const API_BASE = 'http://localhost:8000'

export default function EvaluationPage() {
  const [alpha, setAlpha] = useState(0.85)
  const [beta, setBeta] = useState(1.0)
  const [k, setK] = useState(5)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [expandedQuery, setExpandedQuery] = useState(null)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)

    fetch(`${API_BASE}/api/evaluate?alpha=${alpha}&beta=${beta}&k=${k}`)
      .then((res) => {
        if (!res.ok) throw new Error(`Error HTTP ${res.status}`)
        return res.json()
      })
      .then((json) => {
        if (active) setData(json)
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [alpha, beta, k])

  const metricsConfig = [
    { key: 'macro_precision', label: 'Precisión Macro (P)' },
    { key: 'macro_recall', label: 'Recall Macro (R)' },
    { key: 'macro_f1', label: 'Medida F1' },
    { key: 'macro_f_beta', label: `Medida Fβ (β=${beta})` },
    { key: 'macro_precision_at_k', label: `Precision@${k} (P@${k})` },
  ]

  return (
    <div className="space-y-6">
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-indigo-400" />
            Evaluación Experimental: Textual vs. Híbrido
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Comparación sobre {data?.total_queries ?? 10} consultas curadas y {data?.corpus_size ?? 40} documentos mediante matrices de contingencia.
          </p>
        </div>
      </header>

      {/* Panel de hiperparámetros */}
      <section className="bg-slate-900 border border-slate-800 rounded-xl p-5 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-slate-300 font-medium flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-indigo-400" /> Peso Textual (α)
            </span>
            <span className="font-mono text-indigo-400 font-semibold">{alpha.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={alpha}
            onChange={(e) => setAlpha(parseFloat(e.target.value))}
            className="w-full accent-indigo-500 cursor-pointer"
          />
          <p className="text-xs text-slate-500 mt-1">
            {Math.round(alpha * 100)}% TF-IDF + {Math.round((1 - alpha) * 100)}% PageRank
          </p>
        </div>

        <div>
          <label className="block text-sm text-slate-300 font-medium mb-2">
            Corte Top-K (P@K)
          </label>
          <div className="flex gap-2">
            {[1, 3, 5, 10].map((val) => (
              <button
                key={val}
                onClick={() => setK(val)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition ${
                  k === val
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                }`}
              >
                K={val}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm text-slate-300 font-medium mb-2">
            Factor β (F-Measure)
          </label>
          <div className="flex gap-2">
            {[0.5, 1.0, 2.0].map((val) => (
              <button
                key={val}
                onClick={() => setBeta(val)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition ${
                  beta === val
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                }`}
              >
                β={val}
              </button>
            ))}
          </div>
        </div>
      </section>

      {error && (
        <div className="bg-rose-950/50 border border-rose-800 text-rose-300 p-4 rounded-xl text-sm">
          Error al evaluar: {error}
        </div>
      )}

      {loading && !data ? (
        <div className="text-center py-12 text-slate-400 text-sm">Calculando métricas...</div>
      ) : (
        data && (
          <>
            {/* Tarjetas comparativas Macro */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {metricsConfig.map(({ key, label }) => {
                const tfidfVal = data.tfidf[key] ?? 0
                const hybridVal = data.hybrid[key] ?? 0
                const delta = hybridVal - tfidfVal
                const deltaPct = (delta * 100).toFixed(2)

                return (
                  <div
                    key={key}
                    className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between"
                  >
                    <span className="text-xs font-medium text-slate-400">{label}</span>
                    <div className="mt-3 space-y-1.5">
                      <div className="flex justify-between items-baseline">
                        <span className="text-xs text-slate-500">TF-IDF:</span>
                        <span className="font-mono text-sm text-slate-200">
                          {(tfidfVal * 100).toFixed(2)}%
                        </span>
                      </div>
                      <div className="flex justify-between items-baseline">
                        <span className="text-xs text-indigo-400">Híbrido:</span>
                        <span className="font-mono text-base font-bold text-white">
                          {(hybridVal * 100).toFixed(2)}%
                        </span>
                      </div>
                    </div>
                    <div className="mt-3 pt-2 border-t border-slate-800 flex justify-between items-center text-xs font-mono">
                      <span className="text-slate-500">Δ Híbrido:</span>
                      <span
                        className={
                          delta > 0.0001
                            ? 'text-emerald-400'
                            : delta < -0.0001
                            ? 'text-amber-400'
                            : 'text-slate-400'
                        }
                      >
                        {delta > 0 ? `+${deltaPct}%` : `${deltaPct}%`}
                      </span>
                    </div>
                  </div>
                )
              })}
            </section>

            {/* Barras visuales comparativas */}
            <section className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <h2 className="text-sm font-semibold text-slate-200">
                Comparativa Visual de Rendimiento Macro
              </h2>
              <div className="space-y-4">
                {metricsConfig.map(({ key, label }) => {
                  const tVal = (data.tfidf[key] ?? 0) * 100
                  const hVal = (data.hybrid[key] ?? 0) * 100
                  return (
                    <div key={key} className="space-y-1.5">
                      <div className="flex justify-between text-xs text-slate-400">
                        <span>{label}</span>
                        <span className="font-mono">
                          TF-IDF {tVal.toFixed(1)}% vs Híbrido {hVal.toFixed(1)}%
                        </span>
                      </div>
                      <div className="space-y-1">
                        <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-slate-400 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${Math.min(100, tVal)}%` }}
                          />
                        </div>
                        <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                          <div
                            className="bg-indigo-500 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${Math.min(100, hVal)}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
              <div className="flex gap-6 text-xs text-slate-400 pt-2">
                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-sm bg-slate-400 inline-block" /> Solo Textual (TF-IDF)
                </span>
                <span className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-sm bg-indigo-500 inline-block" /> Combinado (TF-IDF + PageRank)
                </span>
              </div>
            </section>

            {/* Tabla por consulta con Matriz de Contingencia */}
            <section className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
              <div className="p-5 border-b border-slate-800">
                <h2 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Desglose por Consulta y Matriz de Contingencia (Haz clic para expandir)
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-950/60 text-slate-400 text-xs uppercase">
                    <tr>
                      <th className="py-3 px-4">ID</th>
                      <th className="py-3 px-4">Consulta</th>
                      <th className="py-3 px-4 text-center">Relevantes</th>
                      <th className="py-3 px-4 text-right">F1 (TF-IDF)</th>
                      <th className="py-3 px-4 text-right">F1 (Híbrido)</th>
                      <th className="py-3 px-4 text-right">P@{k} (Híbrido)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {data.hybrid.per_query.map((hq, idx) => {
                      const tq = data.tfidf.per_query[idx]
                      const isOpen = expandedQuery === hq.query_id

                      return (
                        <>
                          <tr
                            key={hq.query_id}
                            onClick={() => setExpandedQuery(isOpen ? null : hq.query_id)}
                            className="hover:bg-slate-800/50 cursor-pointer transition"
                          >
                            <td className="py-3 px-4 font-mono text-indigo-400 flex items-center gap-1.5">
                              {isOpen ? (
                                <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ChevronRight className="w-4 h-4" />
                              )}
                              {hq.query_id}
                            </td>
                            <td className="py-3 px-4 text-slate-200 font-medium">{hq.query}</td>
                            <td className="py-3 px-4 text-center font-mono text-slate-400">
                              {hq.relevant_count}
                            </td>
                            <td className="py-3 px-4 text-right font-mono text-slate-300">
                              {(tq.f1 * 100).toFixed(1)}%
                            </td>
                            <td className="py-3 px-4 text-right font-mono font-semibold text-white">
                              {(hq.f1 * 100).toFixed(1)}%
                            </td>
                            <td className="py-3 px-4 text-right font-mono text-emerald-400">
                              {(hq.precision_at_k * 100).toFixed(1)}%
                            </td>
                          </tr>
                          {isOpen && (
                            <tr className="bg-slate-950/70">
                              <td colSpan={6} className="p-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                                  <div className="bg-slate-900 border border-slate-800 rounded-lg p-3">
                                    <p className="font-semibold text-slate-300 mb-2">
                                      Matriz de Contingencia — Solo TF-IDF
                                    </p>
                                    <div className="grid grid-cols-4 gap-2 text-center font-mono">
                                      <div className="bg-emerald-950/60 border border-emerald-800/60 p-2 rounded">
                                        <div className="text-emerald-400 font-bold">VP: {tq.contingency.tp}</div>
                                      </div>
                                      <div className="bg-amber-950/60 border border-amber-800/60 p-2 rounded">
                                        <div className="text-amber-400 font-bold">FP: {tq.contingency.fp}</div>
                                      </div>
                                      <div className="bg-rose-950/60 border border-rose-800/60 p-2 rounded">
                                        <div className="text-rose-400 font-bold">FN: {tq.contingency.fn}</div>
                                      </div>
                                      <div className="bg-slate-800 p-2 rounded">
                                        <div className="text-slate-300 font-bold">VN: {tq.contingency.tn}</div>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="bg-slate-900 border border-slate-800 rounded-lg p-3">
                                    <p className="font-semibold text-indigo-300 mb-2">
                                      Matriz de Contingencia — Ranking Híbrido
                                    </p>
                                    <div className="grid grid-cols-4 gap-2 text-center font-mono">
                                      <div className="bg-emerald-950/60 border border-emerald-800/60 p-2 rounded">
                                        <div className="text-emerald-400 font-bold">VP: {hq.contingency.tp}</div>
                                      </div>
                                      <div className="bg-amber-950/60 border border-amber-800/60 p-2 rounded">
                                        <div className="text-amber-400 font-bold">FP: {hq.contingency.fp}</div>
                                      </div>
                                      <div className="bg-rose-950/60 border border-rose-800/60 p-2 rounded">
                                        <div className="text-rose-400 font-bold">FN: {hq.contingency.fn}</div>
                                      </div>
                                      <div className="bg-slate-800 p-2 rounded">
                                        <div className="text-slate-300 font-bold">VN: {hq.contingency.tn}</div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )
      )}
    </div>
  )
}