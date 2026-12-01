
import { useEffect, useState } from 'react';
import { Menu, Database, ExternalLink } from 'lucide-react';
import { checkHealth, getStats } from '../services/api';
import Sidebar, { NAV_ITEMS } from '../components/Sidebar';

export default function MainLayout({ activeTab, onChangeTab, children }) {
  const [status, setStatus] = useState('checking');
  const [corpusSummary, setCorpusSummary] = useState(null);
  const [isMobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let mounted = true;

    checkHealth()
      .then((data) => {
        if (mounted) {
          setStatus(data?.status === 'ok' ? 'connected' : 'error');
        }
      })
      .catch(() => {
        if (mounted) setStatus('error');
      });

    getStats()
      .then((data) => {
        if (mounted && data) {
          setCorpusSummary({
            docs: data.total_documents,
            edges: data.total_edges,
          });
        }
      })
      .catch(() => {
        // Silencioso si aún está cargando
      });

    return () => {
      mounted = false;
    };
  }, []);

  const currentItem = NAV_ITEMS.find((item) => item.id === activeTab) || NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-[#f4f0e8] text-[#0a0a0a] flex">
      <Sidebar
        activeTab={activeTab}
        onChangeTab={onChangeTab}
        isMobileOpen={isMobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Navbar superior editorial */}
        <header className="h-16 bg-[#f4f0e8]/90 backdrop-blur-md border-b border-[#0a0a0a]/12 px-4 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lift lg:hidden p-2 bg-[#0a0a0a] text-[#f4f0e8] hover:bg-[#e63946]"
              aria-label="Abrir menú"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2 font-mono text-xs text-[#7a7065]">
                <span>MiniBuscador IR</span>
                <span>/</span>
                <span className="text-[#e63946] font-semibold truncate">
                  {currentItem.label}
                </span>
              </div>
              <p className="text-xs text-[#7a7065] hidden sm:block truncate">
                {currentItem.subtitle}
              </p>
            </div>
          </div>

          {/* Indicadores derechos del Navbar */}
          <div className="flex items-center gap-3 shrink-0">
            {corpusSummary && (
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-[#ede9df] border border-[#0a0a0a]/15 text-xs font-mono text-[#0a0a0a]">
                <Database className="w-3.5 h-3.5 text-[#c9a84c]" />
                <span>{corpusSummary.docs} docs</span>
                <span className="opacity-40">·</span>
                <span>{corpusSummary.edges} enlaces</span>
              </div>
            )}

            <a
              href={`http://${window.location.hostname}:8000/docs`}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#ede9df] hover:bg-[#0a0a0a] hover:text-[#f4f0e8] border border-[#0a0a0a]/15 text-xs font-mono uppercase tracking-wider text-[#0a0a0a] transition"
              title="Abrir documentación OpenAPI / Swagger"
            >
              <span>API Docs</span>
              <ExternalLink className="w-3 h-3" />
            </a>

            {/* Estado FastAPI */}
            <div
              className={`flex items-center gap-2 px-3 py-1.5 border font-mono text-xs font-medium ${
                status === 'connected'
                  ? 'bg-[#ede9df] border-emerald-700/30 text-emerald-800'
                  : status === 'checking'
                  ? 'bg-[#ede9df] border-[#c9a84c] text-[#7a5b14]'
                  : 'bg-[#e63946]/10 border-[#e63946] text-[#8b0f06]'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  status === 'connected'
                    ? 'bg-emerald-600 animate-pulse'
                    : status === 'checking'
                    ? 'bg-[#c9a84c]'
                    : 'bg-[#e63946]'
                }`}
              />
              <span>
                {status === 'connected'
                  ? 'FastAPI Conectado'
                  : status === 'checking'
                  ? 'Conectando...'
                  : 'FastAPI Desconectado'}
              </span>
            </div>
          </div>
        </header>

        {/* Contenido principal */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
