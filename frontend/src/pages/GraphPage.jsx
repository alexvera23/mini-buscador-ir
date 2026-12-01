import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Network,
  Search,
  Filter,
  Loader2,
  AlertCircle,
  CheckCircle2,
  GitCompare,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Crosshair,
} from 'lucide-react';
import { getGraph } from '../services/api';
import ScoreBadge from '../components/ScoreBadge';

const CATEGORY_COLORS = {
  'Fundamentos de la web': '#6366f1',
  Frontend: '#10b981',
  Backend: '#06b6d4',
  'Bases de datos': '#f59e0b',
  Herramientas: '#ec4899',
  'APIs y protocolos': '#ec4899',
  'Arquitectura de software': '#8b5cf6',
  'Testing y calidad': '#3b82f6',
  'Seguridad web': '#ef4444',
  'DevOps e infraestructura': '#14b8a6',
  'Ecosistema web y tendencias': '#a855f7',
};

function getCategoryColor(category) {
  return CATEGORY_COLORS[category] || '#94a3b8';
}

function computeForceLayout(nodes, edges, width = 920, height = 560) {
  if (!nodes.length) return {};

  const categories = [...new Set(nodes.map((n) => n.category))];
  const catAngles = {};
  categories.forEach((cat, idx) => {
    catAngles[cat] = (2 * Math.PI * idx) / Math.max(1, categories.length);
  });

  const pos = {};
  nodes.forEach((n, i) => {
    const angle = catAngles[n.category] ?? 0;
    const jitterAngle = angle + ((i % 7) - 3) * 0.14;
    const radius = 150 + (i % 5) * 26;
    pos[n.id] = {
      x: width / 2 + Math.cos(jitterAngle) * radius,
      y: height / 2 + Math.sin(jitterAngle) * radius,
    };
  });

  const iterations = 110;
  const kRepel = 2600;
  const kAttract = 0.015;
  const kCenter = 0.012;

  for (let iter = 0; iter < iterations; iter++) {
    const disp = {};
    for (const n of nodes) {
      disp[n.id] = { dx: 0, dy: 0 };
    }

    // Repulsión entre pares
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i].id;
        const b = nodes[j].id;
        let dx = pos[a].x - pos[b].x;
        let dy = pos[a].y - pos[b].y;
        let distSq = dx * dx + dy * dy;
        if (distSq < 1) distSq = 1;
        const dist = Math.sqrt(distSq);
        const force = kRepel / distSq;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;
        disp[a].dx += fx;
        disp[a].dy += fy;
        disp[b].dx -= fx;
        disp[b].dy -= fy;
      }
    }

    // Atracción por aristas
    for (const e of edges) {
      if (!pos[e.source] || !pos[e.target]) continue;
      const dx = pos[e.target].x - pos[e.source].x;
      const dy = pos[e.target].y - pos[e.source].y;
      const fx = dx * kAttract;
      const fy = dy * kAttract;
      disp[e.source].dx += fx;
      disp[e.source].dy += fy;
      disp[e.target].dx -= fx;
      disp[e.target].dy -= fy;
    }

    // Gravedad suave al centro
    for (const n of nodes) {
      disp[n.id].dx += (width / 2 - pos[n.id].x) * kCenter;
      disp[n.id].dy += (height / 2 - pos[n.id].y) * kCenter;
    }

    const damping = 0.85 * (1 - iter / (iterations * 1.4));
    for (const n of nodes) {
      pos[n.id].x = Math.max(36, Math.min(width - 36, pos[n.id].x + disp[n.id].dx * damping));
      pos[n.id].y = Math.max(36, Math.min(height - 36, pos[n.id].y + disp[n.id].dy * damping));
    }
  }

  return pos;
}

export default function GraphPage({ onOpenDoc }) {
  const [graph, setGraph] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [sizeMetric, setSizeMetric] = useState('pagerank');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [nodeSearch, setNodeSearch] = useState('');
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [hoveredNodeId, setHoveredNodeId] = useState(null);

  // Estado de cámara (zoom y desplazamiento) y posiciones arrastradas manualmente
  const [transform, setTransform] = useState({ x: 0, y: 0, scale: 1 });
  const [customPositions, setCustomPositions] = useState({});
  const [isPanning, setIsPanning] = useState(false);

  const svgRef = useRef(null);
  const interactionRef = useRef({
    mode: null, // 'pan' | 'node'
    nodeId: null,
    startClientX: 0,
    startClientY: 0,
    startTransformX: 0,
    startTransformY: 0,
    startNodeX: 0,
    startNodeY: 0,
    moved: false,
  });

  const MIN_SCALE = 0.25;
  const MAX_SCALE = 4;

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    getGraph()
      .then((data) => {
        if (mounted) {
          setGraph(data);
        }
      })
      .catch((err) => {
        if (mounted) setError(err.message || 'Error al cargar el grafo');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const categories = useMemo(() => {
    if (!graph) return [];
    return [...new Set(graph.nodes.map((n) => n.category))];
  }, [graph]);

  const basePositions = useMemo(() => {
    if (!graph) return {};
    return computeForceLayout(graph.nodes, graph.edges, 920, 560);
  }, [graph]);

  const positions = useMemo(() => {
    if (!Object.keys(customPositions).length) return basePositions;
    return { ...basePositions, ...customPositions };
  }, [basePositions, customPositions]);

  const activeNodeId = hoveredNodeId || selectedNodeId;

  const zoomBy = useCallback((factor) => {
    setTransform((prev) => {
      const nextScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, prev.scale * factor));
      const ratio = nextScale / prev.scale;
      const cx = 460;
      const cy = 280;
      return {
        scale: nextScale,
        x: cx - (cx - prev.x) * ratio,
        y: cy - (cy - prev.y) * ratio,
      };
    });
  }, []);

  const resetView = useCallback(() => {
    setTransform({ x: 0, y: 0, scale: 1 });
  }, []);

  const centerOnNode = useCallback(
    (nodeId) => {
      const p = positions[nodeId];
      if (!p) return;
      const targetScale = Math.max(transform.scale, 1.6);
      setTransform({
        scale: Math.min(MAX_SCALE, targetScale),
        x: 460 - p.x * Math.min(MAX_SCALE, targetScale),
        y: 280 - p.y * Math.min(MAX_SCALE, targetScale),
      });
    },
    [positions, transform.scale]
  );

  // Convierte coordenadas de pantalla a coordenadas del viewBox (920x560)
  const getSvgPoint = useCallback((clientX, clientY) => {
    const svg = svgRef.current;
    if (!svg) return { x: 460, y: 280 };
    const rect = svg.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * 920,
      y: ((clientY - rect.top) / rect.height) * 560,
    };
  }, []);

  const handleWheel = useCallback(
    (e) => {
      e.preventDefault();
      const pt = getSvgPoint(e.clientX, e.clientY);
      const factor = e.deltaY < 0 ? 1.14 : 0.88;
      setTransform((prev) => {
        const nextScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, prev.scale * factor));
        const ratio = nextScale / prev.scale;
        return {
          scale: nextScale,
          x: pt.x - (pt.x - prev.x) * ratio,
          y: pt.y - (pt.y - prev.y) * ratio,
        };
      });
    },
    [getSvgPoint]
  );

  const handleCanvasPointerDown = useCallback(
    (e) => {
      if (e.button !== 0) return;
      interactionRef.current = {
        mode: 'pan',
        nodeId: null,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startTransformX: transform.x,
        startTransformY: transform.y,
        startNodeX: 0,
        startNodeY: 0,
        moved: false,
      };
      setIsPanning(true);
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    [transform.x, transform.y]
  );

  const handleNodePointerDown = useCallback(
    (e, nodeId) => {
      e.stopPropagation();
      if (e.button !== 0) return;
      const p = positions[nodeId];
      if (!p) return;
      interactionRef.current = {
        mode: 'node',
        nodeId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startTransformX: transform.x,
        startTransformY: transform.y,
        startNodeX: p.x,
        startNodeY: p.y,
        moved: false,
      };
    },
    [positions, transform.x, transform.y]
  );

  const handlePointerMove = useCallback(
    (e) => {
      const state = interactionRef.current;
      if (!state.mode) return;

      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const dxSvg = ((e.clientX - state.startClientX) / rect.width) * 920;
      const dySvg = ((e.clientY - state.startClientY) / rect.height) * 560;

      if (Math.abs(dxSvg) > 2 || Math.abs(dySvg) > 2) {
        state.moved = true;
      }

      if (state.mode === 'pan') {
        setTransform((prev) => ({
          ...prev,
          x: state.startTransformX + dxSvg,
          y: state.startTransformY + dySvg,
        }));
      } else if (state.mode === 'node' && state.nodeId) {
        setCustomPositions((prev) => ({
          ...prev,
          [state.nodeId]: {
            x: state.startNodeX + dxSvg / transform.scale,
            y: state.startNodeY + dySvg / transform.scale,
          },
        }));
      }
    },
    [transform.scale]
  );

  const handlePointerUp = useCallback(() => {
    interactionRef.current.mode = null;
    setIsPanning(false);
  }, []);

  const maxMetric = useMemo(() => {
    if (!graph || !graph.nodes.length) return 1;
    return Math.max(...graph.nodes.map((n) => n[sizeMetric] || 0), 0.0001);
  }, [graph, sizeMetric]);

  const visibleNodeIds = useMemo(() => {
    if (!graph) return new Set();
    const q = nodeSearch.trim().toLowerCase();
    return new Set(
      graph.nodes
        .filter((n) => {
          const catOk = selectedCategory === 'ALL' || n.category === selectedCategory;
          const searchOk =
            !q || n.id.toLowerCase().includes(q) || n.title.toLowerCase().includes(q);
          return catOk && searchOk;
        })
        .map((n) => n.id)
    );
  }, [graph, selectedCategory, nodeSearch]);

  const selectedNode = useMemo(() => {
    if (!graph || !selectedNodeId) return null;
    return graph.nodes.find((n) => n.id === selectedNodeId) || null;
  }, [graph, selectedNodeId]);

  const selectedRelations = useMemo(() => {
    if (!graph || !activeNodeId) return { inSet: new Set(), outSet: new Set() };
    const inSet = new Set();
    const outSet = new Set();
    for (const e of graph.edges) {
      if (e.target === activeNodeId) inSet.add(e.source);
      if (e.source === activeNodeId) outSet.add(e.target);
    }
    return { inSet, outSet };
  }, [graph, activeNodeId]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-slate-400">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
        <p className="mt-3 text-sm">Calculando topología del grafo y métricas...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
        <AlertCircle className="h-5 w-5 shrink-0" />
        <span>{error}</span>
      </div>
    );
  }

  const val = graph.validation;

  return (
    <div className="space-y-6">
      {/* Topology Audit Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lift rounded-3xl bg-white p-4 shadow-[0_8px_30px_rgba(108,79,224,0.08)]">
          <p className="text-xs text-[#6B6B80]">Nodos |V|</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#1A1A3E]">{graph.nodes.length}</p>
        </div>
        <div className="lift rounded-3xl bg-white p-4 shadow-[0_8px_30px_rgba(108,79,224,0.08)]">
          <p className="text-xs text-[#6B6B80]">Aristas HTML |E|</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#6C4FE0]">
            {val.extracted_edges_count}
          </p>
        </div>
        <div className="lift rounded-3xl bg-white p-4 shadow-[0_8px_30px_rgba(108,79,224,0.08)]">
          <p className="text-xs text-[#6B6B80]">Planificadas (links.json)</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#1A1A3E]">
            {val.planned_edges_count}
          </p>
        </div>
        <div className="lift rounded-3xl bg-white p-4 shadow-[0_8px_30px_rgba(108,79,224,0.08)]">
          <p className="flex items-center gap-1 text-xs text-emerald-600">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Coincidentes
          </p>
          <p className="mt-1 font-mono text-2xl font-bold text-emerald-600">
            {val.matching_edges_count}
          </p>
        </div>
        <div className="lift rounded-3xl bg-white p-4 shadow-[0_8px_30px_rgba(108,79,224,0.08)]">
          <p className="flex items-center gap-1 text-xs text-[#6C4FE0]">
            <GitCompare className="h-3.5 w-3.5" />
            Faltantes / Extra
          </p>
          <p className="mt-1 font-mono text-xl font-bold text-[#1A1A3E]">
            {val.missing_edges_count} <span className="text-[#C8C8D0]">/</span>{' '}
            {val.extra_edges_count}
          </p>
        </div>
      </section>

      {/* Controls */}
      <section className="lift flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-4 shadow-[0_8px_30px_rgba(108,79,224,0.08)]">
        <div className="flex flex-wrap items-center gap-3">
          <div className="lift relative rounded-full">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6B6B80]" />
            <input
              type="text"
              value={nodeSearch}
              onChange={(e) => setNodeSearch(e.target.value)}
              placeholder="Filtrar nodo (ej. D001, React)..."
              className="rounded-full bg-[#F5F3FF] py-1.5 pl-8 pr-4 text-xs text-[#1A1A3E] placeholder-[#6B6B80] outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-200 outline-none"
            >
              <option value="ALL">Todas las categorías ({graph.nodes.length})</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400">Tamaño por:</span>
          {[
            { id: 'pagerank', label: 'PageRank' },
            { id: 'authority_score', label: 'HITS Authority' },
            { id: 'hub_score', label: 'HITS Hub' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSizeMetric(m.id)}
              className={`rounded-lg border px-2.5 py-1 font-medium transition ${
                sizeMetric === m.id
                  ? 'border-indigo-500 bg-indigo-500/20 text-indigo-200'
                  : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-200'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </section>

      {/* Graph Canvas + Inspector */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="relative rounded-3xl border border-[#D9D0F7] bg-[#F5F3FF] p-3 shadow-[0_8px_30px_rgba(108,79,224,0.08)] lg:col-span-8">
          {/* Controles flotantes de Zoom y Vista */}
          <div className="absolute right-5 top-5 z-10 flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/90 p-1.5 shadow-lg backdrop-blur">
            <button
              type="button"
              onClick={() => zoomBy(1.25)}
              title="Acercar (Zoom In)"
              className="rounded-lg p-1.5 text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => zoomBy(0.8)}
              title="Alejar (Zoom Out)"
              className="rounded-lg p-1.5 text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={resetView}
              title="Restablecer vista (Fit to screen)"
              className="rounded-lg p-1.5 text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              <Maximize2 className="h-4 w-4" />
            </button>
            <span className="px-1.5 font-mono text-[11px] text-slate-400">
              {Math.round(transform.scale * 100)}%
            </span>
          </div>

          <svg
            ref={svgRef}
            viewBox="0 0 920 560"
            onWheel={handleWheel}
            onPointerDown={handleCanvasPointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className={`h-[460px] w-full touch-none rounded-xl bg-slate-950 sm:h-[540px] ${
              isPanning ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            <defs>
              <marker
                id="arrow-default"
                viewBox="0 0 10 10"
                refX="18"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
              </marker>
              <marker
                id="arrow-in"
                viewBox="0 0 10 10"
                refX="18"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#34d399" />
              </marker>
              <marker
                id="arrow-out"
                viewBox="0 0 10 10"
                refX="18"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#fbbf24" />
              </marker>
            </defs>

            <g transform={`translate(${transform.x}, ${transform.y}) scale(${transform.scale})`}>
            {/* Edges */}
            {graph.edges.map((e, i) => {
              const p1 = positions[e.source];
              const p2 = positions[e.target];
              if (!p1 || !p2) return null;

              const isVisible =
                visibleNodeIds.has(e.source) && visibleNodeIds.has(e.target);
              const isIncoming = activeNodeId && e.target === activeNodeId;
              const isOutgoing = activeNodeId && e.source === activeNodeId;

              let stroke = '#334155';
              let opacity = isVisible ? 0.4 : 0.07;
              let width = 1;
              let marker = 'url(#arrow-default)';

              if (activeNodeId) {
                if (isIncoming) {
                  stroke = '#34d399';
                  opacity = 0.9;
                  width = 2;
                  marker = 'url(#arrow-in)';
                } else if (isOutgoing) {
                  stroke = '#fbbf24';
                  opacity = 0.9;
                  width = 2;
                  marker = 'url(#arrow-out)';
                } else {
                  opacity = 0.08;
                }
              }

              return (
                <line
                  key={`${e.source}-${e.target}-${i}`}
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={stroke}
                  strokeOpacity={opacity}
                  strokeWidth={width}
                  markerEnd={marker}
                />
              );
            })}

            {/* Nodes */}
            {graph.nodes.map((n) => {
              const p = positions[n.id];
              if (!p) return null;
              const isVisible = visibleNodeIds.has(n.id);
              const isSelected = selectedNodeId === n.id;
              const isHovered = hoveredNodeId === n.id;
              const isActive = activeNodeId === n.id;
              const isConnected =
                selectedRelations.inSet.has(n.id) || selectedRelations.outSet.has(n.id);
              const ratio = (n[sizeMetric] || 0) / maxMetric;
              const radius = 6 + ratio * 14;
              const dimmed =
                !isVisible || (activeNodeId && !isActive && !isConnected);
              const showLabel =
                transform.scale >= 0.6 || isActive || isConnected || graph.nodes.length <= 120;

              return (
                <g
                  key={n.id}
                  transform={`translate(${p.x}, ${p.y})`}
                  onPointerDown={(e) => handleNodePointerDown(e, n.id)}
                  onMouseEnter={() => setHoveredNodeId(n.id)}
                  onMouseLeave={() => setHoveredNodeId(null)}
                  onClick={() => {
                    if (interactionRef.current.moved) return;
                    setSelectedNodeId(isSelected ? null : n.id);
                  }}
                  className="cursor-pointer"
                  opacity={dimmed ? 0.18 : 1}
                >
                  <circle
                    r={radius}
                    fill={getCategoryColor(n.category)}
                    stroke={isSelected || isHovered ? '#ffffff' : '#0f172a'}
                    strokeWidth={isSelected || isHovered ? 2.5 : 1.5}
                  />
                  {showLabel && (
                    <text
                      y={radius + 11}
                      textAnchor="middle"
                      className="fill-slate-300 font-mono text-[9px] select-none"
                    >
                      {n.id}
                    </text>
                  )}
                  <title>{`${n.id}: ${n.title} (${n.category})`}</title>
                </g>
              );
            })}
            </g>
          </svg>

          {/* Category Legend */}
          <div className="mt-3 flex flex-wrap gap-3 px-2">
            {categories.map((cat) => (
              <div key={cat} className="flex items-center gap-1.5 text-xs font-medium text-[#1A1A3E]">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: getCategoryColor(cat) }}
                />
                <span>{cat}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Node Inspector */}
        <aside className="lift rounded-3xl border border-[#D9D0F7] bg-[#F5F3FF] p-5 shadow-[0_8px_30px_rgba(108,79,224,0.08)] lg:col-span-4">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-[#1A1A3E]">
            <Network className="h-4 w-4 text-[#6C4FE0]" />
            Inspector de Nodo
          </h3>

          {!selectedNode ? (
            <p className="mt-4 text-sm text-[#6B6B80]">
              Haz clic sobre cualquier nodo del grafo para resaltar sus enlaces entrantes (
              <span className="text-emerald-400">verde</span>) y salientes (
              <span className="text-amber-400">ámbar</span>) y consultar sus métricas.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-indigo-500/20 px-2 py-0.5 font-mono text-xs font-bold text-indigo-300">
                    {selectedNode.id}
                  </span>
                  <span className="text-xs text-slate-400">{selectedNode.category}</span>
                </div>
                <h4 className="mt-2 text-base font-semibold text-slate-100">
                  {selectedNode.title}
                </h4>
              </div>

              <div className="flex flex-wrap gap-2">
                <ScoreBadge
                  label="PageRank"
                  value={selectedNode.pagerank}
                  variant="pagerank"
                  precision={6}
                />
                <ScoreBadge
                  label="Authority"
                  value={selectedNode.authority_score}
                  variant="authority"
                  precision={6}
                />
                <ScoreBadge
                  label="Hub"
                  value={selectedNode.hub_score}
                  variant="hub"
                  precision={6}
                />
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs">
                <div>
                  <span className="text-slate-400">Grado Entrada</span>
                  <p className="mt-0.5 font-mono text-lg font-bold text-emerald-400">
                    {selectedNode.in_degree}
                  </p>
                </div>
                <div>
                  <span className="text-slate-400">Grado Salida</span>
                  <p className="mt-0.5 font-mono text-lg font-bold text-amber-400">
                    {selectedNode.out_degree}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => centerOnNode(selectedNode.id)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-700"
                >
                  <Crosshair className="h-3.5 w-3.5 text-indigo-400" />
                  <span>Centrar cámara en este nodo</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenDoc(selectedNode.id)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-400"
                >
                  <span>Ver detalle completo del documento</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
