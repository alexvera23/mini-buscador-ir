import { useEffect, useState } from 'react';
import {
  Search,
  Network,
  FlaskConical,
  BarChart3,
  Cpu,
} from 'lucide-react';
import { checkHealth } from '../services/api';

const TABS = [
  { id: 'search', label: 'Buscador Web', icon: Search },
  { id: 'graph', label: 'Explorador del Grafo', icon: Network },
  { id: 'evaluation', label: 'Evaluación Experimental', icon: FlaskConical },
  { id: 'stats', label: 'Estadísticas & Convergencia', icon: BarChart3 },
];

export default function MainLayout({ activeTab, onChangeTab, children }) {
  const [status, setStatus] = useState('checking');

  useEffect(() => {
    let mounted = true;
    checkHealth()
      .then((data) => {
        if (mounted) {
          setStatus(data?.status === 'ok' ? 'online' : 'error');
        }
      })
      .catch(() => {
        if (mounted) setStatus('offline');
      });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-slate-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400">
                <Cpu className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-base font-bold tracking-tight text-slate-100">
                  Mini Buscador RI
                </h1>
                <p className="text-xs text-slate-400">
                  TF-IDF · PageRank · HITS · Evaluación Experimental
                </p>
              </div>
            </div>

            {/* Connection badge (mobile) */}
            <div className="flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900 px-3 py-1 text-xs lg:hidden">
              <span
                className={`h-2 w-2 rounded-full ${
                  status === 'online'
                    ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                    : status === 'checking'
                      ? 'bg-amber-400 animate-pulse'
                      : 'bg-rose-500'
                }`}
              />
              <span className="text-slate-300">
                {status === 'online' ? 'API Online' : status === 'checking' ? 'Conectando...' : 'Offline'}
              </span>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex flex-wrap items-center gap-1.5" aria-label="Navegación principal">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onChangeTab(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition sm:text-sm ${
                    isActive
                      ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20'
                      : 'text-slate-400 hover:bg-slate-900 hover:text-slate-100'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Connection badge (desktop) */}
          <div className="hidden lg:flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs">
            <span
              className={`h-2 w-2 rounded-full ${
                status === 'online'
                  ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                  : status === 'checking'
                    ? 'bg-amber-400 animate-pulse'
                    : 'bg-rose-500'
              }`}
            />
            <span className="font-medium text-slate-300">
              {status === 'online'
                ? 'FastAPI Conectado'
                : status === 'checking'
                  ? 'Verificando API...'
                  : 'API Desconectada'}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">{children}</main>
    </div>
  );
}
