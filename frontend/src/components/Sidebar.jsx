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
    label: 'Evaluación',
    subtitle: 'P, R, F1 y P@K',
    icon: FlaskConical,
  },
  {
    id: 'stats',
    label: 'Estadísticas',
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
        className={`fixed lg:static inset-y-0 left-0 w-[250px] bg-white border-r border-[#D9D0F7] flex-shrink-0 flex flex-col z-50 transform transition-transform duration-300 ease-in-out ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Cabecera / Logo */}
        <div className="h-16 px-5 border-b border-[#D9D0F7]/70 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-extrabold text-[#1A1A3E] tracking-tight flex items-center gap-1.5">
                <div className="w-9 h-9 rounded-xl bg-[#6C4FE0] flex items-center justify-center text-white shrink-0">
                    <Cpu className="w-4 h-4" />
                </div>
              <span>
                Mini<span className="text-[#6C4FE0]">Buscador</span>
              </span>
              <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded-full bg-[#C6F998] text-[#164212] font-bold">
                IR
              </span>
            </h1>
            <p className="text-[11px] text-[#6B6B80] font-medium tracking-wide">
              Recuperación de Información
            </p>
          </div>

          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-[#6B6B80] hover:text-[#1A1A3E] hover:bg-[#F5F3FF]"
            aria-label="Cerrar menú"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navegación principal */}
        <nav className="flex-1 p-4 flex flex-col gap-1.5 overflow-y-auto">
          <p className="text-[10px] font-bold tracking-widest text-[#6B6B80] uppercase px-2.5 mb-1.5">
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
                className={`lift flex items-center gap-3 py-2.5 px-3 rounded-2xl text-left transition-all duration-200 w-full ${
                  isActive
                    ? 'bg-[#6C4FE0] text-white shadow-[0_8px_20px_rgba(108,79,224,0.25)]'
                    : 'text-[#1A1A3E] hover:bg-[#F5F3FF]'
                }`}
              >
                <div
                  className={`p-2 rounded-xl shrink-0 ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-[#F5F3FF] text-[#6C4FE0]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">{item.label}</div>
                  <div className={`text-[11px] truncate ${isActive ? 'text-white/80' : 'text-[#6B6B80]'}`}>
                    {item.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Footer informativo del motor */}
        <div className="p-4 border-t border-[#D9D0F7]/70">
          <div className="rounded-2xl bg-[#C6F998]/60 border border-[#A3F063] p-3 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#6C4FE0] flex items-center justify-center text-white shrink-0">
              <Cpu className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#164212] truncate">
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
