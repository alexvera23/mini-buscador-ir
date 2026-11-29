import { useEffect, useState } from 'react';
import {
  X,
  FileText,
  ArrowDownLeft,
  ArrowUpRight,
  Hash,
  FolderOpen,
  Loader2,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { getDocumentDetail } from '../services/api';
import ScoreBadge from './ScoreBadge';

export default function DocumentModal({ docId, onClose, onSelectDoc }) {
  const [doc, setDoc] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!docId) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    getDocumentDetail(docId)
      .then((data) => {
        if (!cancelled) {
          setDoc(data);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || 'No se pudo cargar el documento');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [docId]);

  useEffect(() => {
    if (!docId) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [docId, onClose]);

  if (!docId) return null;

  const rawDocumentUrl = `/api/documents/${encodeURIComponent(docId)}/raw`;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <aside
        className="relative flex h-full w-full max-w-2xl flex-col border-l border-slate-800 bg-slate-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 px-6 py-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded bg-indigo-500/15 px-2 py-0.5 font-mono text-xs font-semibold text-indigo-300">
                <Hash className="h-3 w-3" />
                {docId}
              </span>
              {doc?.category && (
                <span className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-0.5 text-xs text-slate-300">
                  <FolderOpen className="h-3 w-3 text-emerald-400" />
                  {doc.category}
                </span>
              )}
            </div>
            <h2 className="mt-2 text-lg font-bold leading-snug text-slate-100">
              {loading ? 'Cargando documento...' : doc?.title || docId}
            </h2>
            {doc?.path && (
              <p className="mt-1 truncate font-mono text-xs text-slate-500">{doc.path}</p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={rawDocumentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3 py-2 text-xs font-semibold text-indigo-300 transition hover:bg-indigo-500/25 hover:text-white"
              title="Abrir archivo HTML completo en una pestaña nueva"
            >
              <span>Leer completo</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-800 bg-slate-950 p-2 text-slate-400 transition hover:border-slate-700 hover:text-slate-100"
              aria-label="Cerrar modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading && (
            <div className="flex flex-col items-center justify-center py-16 text-slate-400">
              <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
              <p className="mt-3 text-sm">Obteniendo detalles del índice y grafo...</p>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {!loading && !error && doc && (
            <>
              {/* Métricas rápidas */}
              <div className="flex flex-wrap gap-2">
                <ScoreBadge label="PageRank" value={doc.pagerank} variant="pagerank" precision={6} />
                <ScoreBadge label="In-Degree" value={doc.in_degree} variant="authority" precision={0} />
                <ScoreBadge label="Out-Degree" value={doc.out_degree} variant="hub" precision={0} />
                <ScoreBadge label="Tokens" value={doc.word_count} variant="tfidf" precision={0} />
              </div>

              {/* Vista previa */}
              <section className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                    <FileText className="h-3.5 w-3.5 text-indigo-400" />
                    Extracto del Contenido
                  </h3>
                  <a
                    href={rawDocumentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-400 hover:text-indigo-300"
                  >
                    <span>Ver HTML completo</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <p className="text-sm leading-relaxed text-slate-300">{doc.content_preview}</p>
              </section>

              {/* Top términos TF-IDF */}
              <section>
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Términos más representativos (TF-IDF)
                </h3>
                <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/50">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-800 bg-slate-900/80 text-slate-400">
                      <tr>
                        <th className="px-3 py-2 font-medium">Término</th>
                        <th className="px-3 py-2 font-medium text-right">TF-IDF</th>
                        <th className="px-3 py-2 font-medium text-right">TF</th>
                        <th className="px-3 py-2 font-medium text-right">IDF</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {doc.top_terms.map((t) => (
                        <tr key={t.term} className="hover:bg-slate-800/30">
                          <td className="px-3 py-1.5 font-mono text-indigo-300">{t.term}</td>
                          <td className="px-3 py-1.5 text-right font-mono text-emerald-300">
                            {t.tfidf.toFixed(4)}
                          </td>
                          <td className="px-3 py-1.5 text-right font-mono text-slate-400">
                            {t.tf.toFixed(4)}
                          </td>
                          <td className="px-3 py-1.5 text-right font-mono text-slate-400">
                            {t.idf.toFixed(4)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Enlaces entrantes y salientes */}
              <div className="grid gap-4 sm:grid-cols-2">
                <section className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
                  <h3 className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-400">
                    <ArrowDownLeft className="h-3.5 w-3.5" />
                    Enlaces Entrantes ({doc.in_links.length})
                  </h3>
                  {doc.in_links.length === 0 ? (
                    <p className="text-xs text-slate-500">Sin enlaces entrantes registrados.</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {doc.in_links.map((link) => (
                        <li key={link.doc_id}>
                          <button
                            type="button"
                            onClick={() => onSelectDoc(link.doc_id)}
                            className="w-full rounded-lg border border-slate-800/80 bg-slate-900/60 px-2.5 py-1.5 text-left transition hover:border-emerald-500/40 hover:bg-slate-800"
                          >
                            <span className="font-mono text-xs font-semibold text-emerald-300">
                              {link.doc_id}
                            </span>
                            <p className="truncate text-xs text-slate-300">{link.title}</p>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <section className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
                  <h3 className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-400">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                    Enlaces Salientes ({doc.out_links.length})
                  </h3>
                  {doc.out_links.length === 0 ? (
                    <p className="text-xs text-slate-500">Sin enlaces salientes (dangling node).</p>
                  ) : (
                    <ul className="space-y-1.5">
                      {doc.out_links.map((link) => (
                        <li key={link.doc_id}>
                          <button
                            type="button"
                            onClick={() => onSelectDoc(link.doc_id)}
                            className="w-full rounded-lg border border-slate-800/80 bg-slate-900/60 px-2.5 py-1.5 text-left transition hover:border-amber-500/40 hover:bg-slate-800"
                          >
                            <span className="font-mono text-xs font-semibold text-amber-300">
                              {link.doc_id}
                            </span>
                            <p className="truncate text-xs text-slate-300">{link.title}</p>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  );
}