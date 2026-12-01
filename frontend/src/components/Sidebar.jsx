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
          className="fixed inset-0 bg-[#0a0a0a]/50 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 w-[250px] bg-[#f4f0e8] border-r border-[#0a0a0a]/12 flex-shrink-0 flex flex-col z-50 transform transition-transform duration-300 ease-in-out ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Cabecera / Logo */}
        <div className="h-16 px-5 border-b border-[#0a0a0a]/12 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-extrabold text-[#0a0a0a] tracking-tight flex items-center gap-1.5">
                <div className="w-9 h-9 bg-[#0a0a0a] flex items-center justify-center text-[#f4f0e8] shrink-0">
                    <Cpu className="w-4 h-4 text-[#e63946]" />
                </div>
              <span>
                Mini<span className="text-[#e63946]">Buscador</span>
              </span>
              <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 bg-[#ede9df] border border-[#0a0a0a]/15 text-[#0a0a0a] font-bold">
                IR
              </span>
            </h1>
            <p className="text-[11px] text-[#7a7065] font-medium tracking-wide">
              Recuperación de Información
            </p>
          </div>

          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 text-[#7a7065] hover:text-[#0a0a0a] hover:bg-[#ede9df]"
            aria-label="Cerrar menú"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navegación principal */}
        <nav className="flex-1 p-4 flex flex-col gap-1.5 overflow-y-auto">
          <p className="text-[10px] font-mono font-bold tracking-widest text-[#7a7065] uppercase px-2.5 mb-1.5">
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
                className={`lift flex items-center gap-3 py-2.5 px-3 text-left transition-all duration-200 w-full border-l-3 ${
                  isActive
                    ? 'bg-[#0a0a0a] text-[#f4f0e8] border-[#e63946]'
                    : 'border-transparent text-[#0a0a0a] hover:bg-[#ede9df] hover:border-[#c9a84c]'
                }`}
              >
                <div
                  className={`p-2 shrink-0 ${
                    isActive
                      ? 'bg-[#e63946] text-white'
                      : 'bg-[#ede9df] text-[#0a0a0a]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">{item.label}</div>
                  <div className={`text-[11px] truncate ${isActive ? 'text-[#f4f0e8]/75' : 'text-[#7a7065]'}`}>
                    {item.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Footer informativo del motor */}
        <div className="p-4 border-t border-[#0a0a0a]/12">
          <div className="bg-[#ede9df] border border-[#0a0a0a]/12 p-3 flex items-center gap-3">
            <div className="w-9 h-9 bg-[#0a0a0a] flex items-center justify-center text-[#f4f0e8] shrink-0">
              <Cpu className="w-4 h-4 text-[#c9a84c]" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#0a0a0a] truncate">
                Motor Híbrido v1.0
              </p>
              <p className="text-[11px] font-mono text-[#7a7065] truncate">
                TF-IDF · PageRank · HITS
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
