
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
    <div className="min-h-screen bg-gradient-to-br from-[#F0EFF8] to-[#F7F4F2] text-[#1A1A3E] flex">
      <Sidebar
        activeTab={activeTab}
        onChangeTab={onChangeTab}
        isMobileOpen={isMobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Navbar superior luminosa en píldora */}
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-[#6C4FE0]/10 px-4 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lift lg:hidden p-2 rounded-xl bg-[#6C4FE0] text-white hover:bg-[#8B6DF2]"
              aria-label="Abrir menú"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>MiniBuscador IR</span>
                <span>/</span>
                <span className="text-indigo-400 font-medium truncate">
                  {currentItem.label}
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block truncate">
                {currentItem.subtitle}
              </p>
            </div>
          </div>

          {/* Indicadores derechos del Navbar */}
          <div className="flex items-center gap-3 shrink-0">
            {corpusSummary && (
              <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#C6F998]/80 border border-[#A3F063] text-xs font-mono text-[#164212]">
                <Database className="w-3.5 h-3.5 text-[#164212]" />
                <span>{corpusSummary.docs} docs</span>
                <span className="opacity-40">·</span>
                <span>{corpusSummary.edges} enlaces</span>
              </div>
            )}

            <a
              href={`http://${window.location.hostname}:8000/docs`}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#C6F998]/80 hover:bg-[#A3F063] border border-[#A3F063] text-xs font-medium text-[#164212] transition"
              title="Abrir documentación OpenAPI / Swagger"
            >
              <span>API Docs</span>
              <ExternalLink className="w-3 h-3 text-[#164212]" />
            </a>

            {/* Estado FastAPI */}
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium ${
                status === 'connected'
                  ? 'bg-emerald-950/60 border-emerald-800/70 text-emerald-300'
                  : status === 'checking'
                  ? 'bg-amber-950/60 border-amber-800/70 text-amber-300'
                  : 'bg-rose-950/60 border-rose-800/70 text-rose-300'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  status === 'connected'
                    ? 'bg-emerald-400 animate-pulse'
                    : status === 'checking'
                    ? 'bg-amber-400'
                    : 'bg-rose-400'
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
