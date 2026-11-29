import {
  Search,
  Network,
  FlaskConical,
  BarChart3,
  Cpu,
  X,
} from 'lucide-react';

export const NAV_ITEMS = [
  {
    id: 'search',
    label: 'Buscador Web',
    subtitle: 'TF-IDF + PageRank',
    icon: Search,
  },
  {
    id: 'graph',
    label: 'Explorador del Grafo',
    subtitle: 'Topología & Enlaces',
    icon: Network,
  },
  {
    id: 'evaluation',
    label: 'Evaluación Experimental',
    subtitle: 'P, R, F1 y P@K',
    icon: FlaskConical,
  },
  {
    id: 'stats',
    label: 'Estadísticas & Convergencia',
    subtitle: 'Índice, PageRank & HITS',
    icon: BarChart3,
  },
];

export default function Sidebar({ activeTab, onChangeTab, isMobileOpen, setMobileOpen }) {
  return (
    <>
      {/* Backdrop en pantallas pequeñas */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 w-[250px] bg-slate-900 border-r border-slate-800 flex-shrink-0 flex flex-col z-50 transform transition-transform duration-300 ease-in-out ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Cabecera / Logo */}
        <div className="h-16 px-5 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-extrabold text-slate-100 tracking-tight flex items-center gap-1.5">
                <div className="w-9 h-9 rounded-lg bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
                    <Cpu className="w-4 h-4" />
                </div>
              <span>
                Mini<span className="text-indigo-400">Buscador</span>
              </span>
              <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                IR
              </span>
            </h1>
            <p className="text-[11px] text-slate-500 font-medium tracking-wide">
              Recuperación de Información
            </p>
          </div>

          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            aria-label="Cerrar menú"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navegación principal */}
        <nav className="flex-1 p-4 flex flex-col gap-1.5 overflow-y-auto">
          <p className="text-[10px] font-bold tracking-widest text-slate-500 uppercase px-2.5 mb-1.5">
            Módulos del Motor
          </p>

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  onChangeTab(item.id);
                  setMobileOpen(false);
                }}
                className={`flex items-center gap-3 py-2.5 px-3 rounded-xl text-left transition-all duration-200 w-full ${
                  isActive
                    ? 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/30 shadow-sm'
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200 border border-transparent'
                }`}
              >
                <div
                  className={`p-2 rounded-lg shrink-0 ${
                    isActive
                      ? 'bg-indigo-500/20 text-indigo-400'
                      : 'bg-slate-800/80 text-slate-400'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">{item.label}</div>
                  <div className="text-[11px] text-slate-500 truncate">{item.subtitle}</div>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Footer informativo del motor */}
        <div className="p-4 border-t border-slate-800">
          <div className="rounded-xl bg-slate-950/80 border border-slate-800/80 p-3 flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
              <Cpu className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-200 truncate">
                Motor Híbrido v1.0
              </p>
              <p className="text-[11px] font-mono text-slate-500 truncate">
                TF-IDF · PageRank · HITS
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
