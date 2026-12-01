import { useEffect, useState, Fragment } from 'react';
import { BarChart3, CheckCircle2, ChevronDown, ChevronRight, Sliders } from 'lucide-react';
import { evaluateEngine } from '../services/api';

export default function EvaluationPage() {
  const [alpha, setAlpha] = useState(0.85);
  const [beta, setBeta] = useState(1.0);
  const [k, setK] = useState(5);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedQuery, setExpandedQuery] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    evaluateEngine({ alpha, beta, k })
      .then((json) => {
        if (active) setData(json);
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
  }, [alpha, beta, k]);

  const metricsConfig = [
    { key: 'macro_precision', label: 'Precisión Macro (P)' },
    { key: 'macro_recall', label: 'Recall Macro (R)' },
    { key: 'macro_f1', label: 'Medida F1' },
    { key: 'macro_f_beta', label: `Medida Fβ (β=${beta})` },
    { key: 'macro_precision_at_k', label: `Precision@${k} (P@${k})` },
  ];

  return (
    <div className="space-y-6">
      <header className="border-b border-[#0a0a0a]/12 pb-4">
        <h1 className="font-display text-3xl tracking-wider text-[#0a0a0a] flex items-center gap-2 sm:text-4xl">
          <BarChart3 className="w-6 h-6 text-[#e63946]" />
          Evaluación Experimental: <span className="text-[#e63946]">Textual vs. Híbrido</span>
        </h1>
        <p className="text-sm text-[#7a7065] mt-1">
          Comparación sobre {data?.total_queries ?? 10} consultas curadas y {data?.corpus_size ?? 40} documentos mediante matrices de contingencia.
        </p>
      </header>

      <section className="bg-[#ede9df] border border-[#0a0a0a]/15 p-5 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-[#0a0a0a] font-medium flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-[#e63946]" /> Peso Textual (α)
            </span>
            <span className="font-mono text-[#e63946] font-semibold">{alpha.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={alpha}
            onChange={(e) => setAlpha(parseFloat(e.target.value))}
            className="w-full accent-[#e63946] cursor-pointer"
          />
          <p className="text-xs font-mono text-[#7a7065] mt-1">
            {Math.round(alpha * 100)}% TF-IDF + {Math.round((1 - alpha) * 100)}% PageRank
          </p>
        </div>

        <div>
          <label className="block text-sm text-[#0a0a0a] font-medium mb-2">Corte Top-K (P@K)</label>
          <div className="flex gap-2">
            {[1, 3, 5, 10].map((val) => (
              <button
                key={val}
                onClick={() => setK(val)}
                className={`px-3 py-1.5 border text-xs font-mono font-semibold transition ${
                  k === val
                    ? 'border-[#0a0a0a] bg-[#0a0a0a] text-[#f4f0e8]'
                    : 'border-[#0a0a0a]/15 bg-[#f4f0e8] text-[#7a7065] hover:border-[#c9a84c] hover:text-[#0a0a0a]'
                }`}
              >
                K={val}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm text-[#0a0a0a] font-medium mb-2">Factor β (F-Measure)</label>
          <div className="flex gap-2">
            {[0.5, 1.0, 2.0].map((val) => (
              <button
                key={val}
                onClick={() => setBeta(val)}
                className={`px-3 py-1.5 border text-xs font-mono font-semibold transition ${
                  beta === val
                    ? 'border-[#e63946] bg-[#e63946] text-white'
                    : 'border-[#0a0a0a]/15 bg-[#f4f0e8] text-[#7a7065] hover:border-[#c9a84c] hover:text-[#0a0a0a]'
                }`}
              >
                β={val}
              </button>
            ))}
          </div>
        </div>
      </section>

      {error && (
        <div className="bg-[#e63946]/10 border border-[#e63946] text-[#8b0f06] p-4 text-sm">
          Error al evaluar: {error}
        </div>
      )}

      {loading && !data ? (
        <div className="text-center py-12 text-[#7a7065] font-mono text-sm">Calculando métricas...</div>
      ) : (
        data && (
          <>
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 border border-[#0a0a0a]/12 bg-[#0a0a0a]/12 gap-px">
              {metricsConfig.map(({ key, label }) => {
                const tfidfVal = data.tfidf[key] ?? 0;
                const hybridVal = data.hybrid[key] ?? 0;
                const delta = hybridVal - tfidfVal;
                const deltaPct = (delta * 100).toFixed(2);

                return (
                  <div key={key} className="bg-[#f4f0e8] p-4 flex flex-col justify-between transition hover:bg-[#ede9df]">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#7a7065]">{label}</span>
                    <div className="mt-3 space-y-1.5">
                      <div className="flex justify-between items-baseline">
                        <span className="text-xs text-[#7a7065]">TF-IDF:</span>
                        <span className="font-mono text-sm text-[#0a0a0a]">{(tfidfVal * 100).toFixed(2)}%</span>
                      </div>
                      <div className="flex justify-between items-baseline">
                        <span className="text-xs font-medium text-[#1d6fa4]">Híbrido:</span>
                        <span className="font-mono text-base font-bold text-[#1d6fa4]">{(hybridVal * 100).toFixed(2)}%</span>
                      </div>
                    </div>
                    <div className="mt-3 pt-2 border-t border-[#0a0a0a]/10 flex justify-between items-center text-xs font-mono">
                      <span className="text-[#7a7065]">Δ Híbrido:</span>
                      <span className={delta > 0.0001 ? 'font-semibold text-emerald-700' : delta < -0.0001 ? 'font-semibold text-[#e63946]' : 'text-[#7a7065]'}>
                        {delta > 0 ? `+${deltaPct}%` : `${deltaPct}%`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </section>

            <section className="bg-white border border-[#0a0a0a]/15 overflow-hidden">
              <div className="p-5 border-b border-[#0a0a0a]/12 bg-[#ede9df]">
                <h2 className="font-mono text-xs uppercase tracking-widest font-semibold text-[#0a0a0a] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#1d6fa4]" />
                  Desglose por Consulta y Matriz de Contingencia (Haz clic para expandir)
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#f4f0e8] border-b border-[#0a0a0a]/12 text-[#7a7065] font-mono text-xs uppercase">
                    <tr>
                      <th className="py-3 px-4">ID</th>
                      <th className="py-3 px-4">Consulta</th>
                      <th className="py-3 px-4 text-center">Relevantes</th>
                      <th className="py-3 px-4 text-right">F1 (TF-IDF)</th>
                      <th className="py-3 px-4 text-right">F1 (Híbrido)</th>
                      <th className="py-3 px-4 text-right">P@{k} (Híbrido)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#0a0a0a]/10">
                    {data.hybrid.per_query.map((hq, idx) => {
                      const tq = data.tfidf.per_query[idx];
                      const isOpen = expandedQuery === hq.query_id;

                      return (
                        <Fragment key={hq.query_id}>
                          <tr
                            onClick={() => setExpandedQuery(isOpen ? null : hq.query_id)}
                            className="hover:bg-[#ede9df]/60 cursor-pointer transition"
                          >
                            <td className="py-3 px-4 font-mono font-semibold text-[#e63946] flex items-center gap-1.5">
                              {isOpen ? <ChevronDown className="w-4 h-4 text-[#0a0a0a]" /> : <ChevronRight className="w-4 h-4 text-[#7a7065]" />}
                              {hq.query_id}
                            </td>
                            <td className="py-3 px-4 text-[#0a0a0a] font-medium">{hq.query}</td>
                            <td className="py-3 px-4 text-center font-mono text-[#7a7065]">{hq.relevant_count}</td>
                            <td className="py-3 px-4 text-right font-mono text-[#0a0a0a]">{(tq.f1 * 100).toFixed(1)}%</td>
                            <td className="py-3 px-4 text-right font-mono font-semibold text-[#1d6fa4]">{(hq.f1 * 100).toFixed(1)}%</td>
                            <td className="py-3 px-4 text-right font-mono text-emerald-700">{(hq.precision_at_k * 100).toFixed(1)}%</td>
                          </tr>
                          {isOpen && (
                            <tr className="bg-[#f4f0e8]">
                              <td colSpan={6} className="p-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                                  <div className="bg-white border border-[#0a0a0a]/12 p-3">
                                    <p className="font-mono text-[11px] uppercase tracking-wider font-semibold text-[#0a0a0a] mb-2">Matriz de Contingencia — Solo TF-IDF</p>
                                    <div className="grid grid-cols-4 gap-2 text-center font-mono">
                                      <div className="bg-emerald-50 border border-emerald-200 p-2 text-emerald-800 font-bold">VP: {tq.contingency.tp}</div>
                                      <div className="bg-amber-50 border border-amber-200 p-2 text-amber-800 font-bold">FP: {tq.contingency.fp}</div>
                                      <div className="bg-rose-50 border border-rose-200 p-2 text-[#8b0f06] font-bold">FN: {tq.contingency.fn}</div>
                                      <div className="bg-[#ede9df] border border-[#0a0a0a]/10 p-2 text-[#0a0a0a] font-bold">VN: {tq.contingency.tn}</div>
                                    </div>
                                  </div>
                                  <div className="bg-white border border-[#0a0a0a]/12 p-3">
                                    <p className="font-mono text-[11px] uppercase tracking-wider font-semibold text-[#1d6fa4] mb-2">Matriz de Contingencia — Ranking Híbrido</p>
                                    <div className="grid grid-cols-4 gap-2 text-center font-mono">
                                      <div className="bg-emerald-50 border border-emerald-200 p-2 text-emerald-800 font-bold">VP: {hq.contingency.tp}</div>
                                      <div className="bg-amber-50 border border-amber-200 p-2 text-amber-800 font-bold">FP: {hq.contingency.fp}</div>
                                      <div className="bg-rose-50 border border-rose-200 p-2 text-[#8b0f06] font-bold">FN: {hq.contingency.fn}</div>
                                      <div className="bg-[#ede9df] border border-[#0a0a0a]/10 p-2 text-[#0a0a0a] font-bold">VN: {hq.contingency.tn}</div>
                                    </div>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )
      )}
    </div>
  );
}
