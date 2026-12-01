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
      className="fixed inset-0 z-50 flex justify-end bg-[#0a0a0a]/45 backdrop-blur-sm"
      onClick={onClose}
    >
      <aside
        className="relative flex h-full w-full max-w-2xl flex-col border-l border-[#0a0a0a]/15 bg-[#f4f0e8] text-[#0a0a0a] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#0a0a0a]/12 bg-[#ede9df] px-6 py-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 bg-[#0a0a0a] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#f4f0e8]">
                <Hash className="h-3 w-3 text-[#e63946]" />
                {docId}
              </span>
              {doc?.category && (
                <span className="inline-flex items-center gap-1 border border-[#c9a84c]/50 bg-[#c9a84c]/15 px-2.5 py-0.5 text-xs font-medium text-[#7a5b14]">
                  <FolderOpen className="h-3 w-3 text-[#7a5b14]" />
                  {doc.category}
                </span>
              )}
            </div>
            <h2 className="mt-2 text-lg font-bold leading-snug text-[#0a0a0a]">
              {loading ? 'Cargando documento...' : doc?.title || docId}
            </h2>
            {doc?.path && (
              <p className="mt-1 truncate font-mono text-xs text-[#7a7065]">{doc.path}</p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={rawDocumentUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="lift inline-flex items-center gap-1.5 bg-[#0a0a0a] px-3.5 py-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#f4f0e8] transition hover:bg-[#e63946]"
              title="Abrir archivo HTML completo en una pestaña nueva"
            >
              <span>Leer completo</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={onClose}
              className="border border-[#0a0a0a] bg-transparent p-2 text-[#0a0a0a] transition hover:border-[#e63946] hover:text-[#e63946]"
              aria-label="Cerrar modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading && (
            <div className="flex flex-col items-center justify-center py-16 text-[#7a7065]">
              <Loader2 className="h-8 w-8 animate-spin text-[#e63946]" />
              <p className="mt-3 text-sm">Obteniendo detalles del índice y grafo...</p>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-3 border border-[#e63946] bg-[#e63946]/10 p-4 text-sm text-[#8b0f06]">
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
              <section className="border border-[#0a0a0a]/12 bg-[#ede9df] p-4">
                <div className="mb-2 flex items-center justify-between gap-2 bg-[#0a0a0a] px-4 py-2.5 text-[#f4f0e8]">
                  <h3 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#f4f0e8]">
                    <FileText className="h-3.5 w-3.5 text-[#c9a84c]" />
                    Extracto del Contenido
                  </h3>
                  <a
                    href={rawDocumentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[#c9a84c] hover:text-[#e63946]"
                  >
                    <span>Ver HTML completo</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <p className="border border-[#0a0a0a]/10 bg-white p-4 text-sm leading-relaxed text-[#0a0a0a]/85">{doc.content_preview}</p>
              </section>

              {/* Top términos TF-IDF */}
              <section>
                <h3 className="mb-3 font-mono text-xs font-semibold uppercase tracking-wider text-[#7a7065]">
                  Términos más representativos (TF-IDF)
                </h3>
                <div className="overflow-hidden border border-[#0a0a0a]/12 bg-white">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#0a0a0a]/12 bg-[#ede9df] font-mono text-[#7a7065]">
                      <tr>
                        <th className="px-3 py-2 font-medium">Término</th>
                        <th className="px-3 py-2 font-medium text-right">TF-IDF</th>
                        <th className="px-3 py-2 font-medium text-right">TF</th>
                        <th className="px-3 py-2 font-medium text-right">IDF</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#0a0a0a]/10">
                      {doc.top_terms.map((t) => (
                        <tr key={t.term} className="hover:bg-[#f4f0e8]">
                          <td className="px-3 py-1.5 font-mono font-medium text-[#0a0a0a]">{t.term}</td>
                          <td className="px-3 py-1.5 text-right font-mono font-semibold text-[#e63946]">
                            {t.tfidf.toFixed(4)}
                          </td>
                          <td className="px-3 py-1.5 text-right font-mono text-[#7a7065]">
                            {t.tf.toFixed(4)}
                          </td>
                          <td className="px-3 py-1.5 text-right font-mono text-[#7a7065]">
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
                <section className="border border-[#0a0a0a]/12 bg-[#ede9df] p-4">
                  <h3 className="mb-3 flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#1d6fa4]">
                    <ArrowDownLeft className="h-3.5 w-3.5" />
                    Enlaces Entrantes ({doc.in_links.length})
                  </h3>
                  {doc.in_links.length === 0 ? (
                    <p className="text-xs text-[#7a7065]">Sin enlaces entrantes registrados.</p>
                  ) : (
                    <ul className="space-y-2">
                      {doc.in_links.map((link) => (
                        <li key={link.doc_id}>
                          <button
                            type="button"
                            onClick={() => onSelectDoc(link.doc_id)}
                            className="lift w-full border border-[#0a0a0a]/12 bg-white px-3 py-2 text-left transition hover:border-[#1d6fa4] hover:bg-[#f4f0e8]"
                          >
                            <span className="font-mono text-xs font-bold text-[#1d6fa4]">
                              {link.doc_id}
                            </span>
                            <p className="truncate text-xs text-[#0a0a0a]">{link.title}</p>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <section className="border border-[#0a0a0a]/12 bg-[#ede9df] p-4">
                  <h3 className="mb-3 flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#8b0f06]">
                    <ArrowUpRight className="h-3.5 w-3.5" />
                    Enlaces Salientes ({doc.out_links.length})
                  </h3>
                  {doc.out_links.length === 0 ? (
                    <p className="text-xs text-[#7a7065]">Sin enlaces salientes (dangling node).</p>
                  ) : (
                    <ul className="space-y-2">
                      {doc.out_links.map((link) => (
                        <li key={link.doc_id}>
                          <button
                            type="button"
                            onClick={() => onSelectDoc(link.doc_id)}
                            className="lift w-full border border-[#0a0a0a]/12 bg-white px-3 py-2 text-left transition hover:border-[#e63946] hover:bg-[#f4f0e8]"
                          >
                            <span className="font-mono text-xs font-bold text-[#e63946]">
                              {link.doc_id}
                            </span>
                            <p className="truncate text-xs text-[#0a0a0a]">{link.title}</p>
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
