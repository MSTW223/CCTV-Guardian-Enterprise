import React, { useMemo, useRef, useState } from 'react';
import { Maximize2, RefreshCw, ZoomIn, ZoomOut } from 'lucide-react';
import { RiskBreakdown, SurveillanceDevice } from '../types/cctv';

interface TopologyViewProps {
  devices: SurveillanceDevice[];
  riskByDevice: Record<string, RiskBreakdown>;
  onSelectDevice: (device: SurveillanceDevice) => void;
}

interface PositionedNode {
  id: string;
  label: string;
  sublabel: string;
  tier: number;
  x: number;
  y: number;
  riskScore?: number;
  device?: SurveillanceDevice;
  isInternet?: boolean;
}

export const TopologyView: React.FC<TopologyViewProps> = ({
  devices,
  riskByDevice,
  onSelectDevice,
}) => {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [layoutMode, setLayoutMode] = useState<'hierarchical' | 'radial'>('hierarchical');
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });

  const { nodes, edges } = useMemo(() => {
    const tierOrder: Record<string, number> = {
      Firewall: 1,
      Router: 2,
      Switch: 3,
      VMS: 4,
      NVR: 4,
      DVR: 4,
      Camera: 5,
    };

    const grouped: Record<number, SurveillanceDevice[]> = { 1: [], 2: [], 3: [], 4: [], 5: [] };
    devices.forEach((d) => {
      const t = tierOrder[d.deviceType] || 5;
      grouped[t].push(d);
    });

    const positioned: PositionedNode[] = [];
    const width = 1040;

    if (layoutMode === 'hierarchical') {
      positioned.push({
        id: 'INTERNET',
        label: 'Internet / WAN',
        sublabel: 'Untrusted Perimeter',
        tier: 0,
        x: width / 2,
        y: 55,
        isInternet: true,
      });

      [1, 2, 3, 4, 5].forEach((tier) => {
        const list = grouped[tier];
        const y = 55 + tier * 105;
        list.forEach((dev, idx) => {
          const x = ((idx + 1) / (list.length + 1)) * width;
          positioned.push({
            id: dev.id,
            label: dev.name,
            sublabel: `${dev.deviceType} · ${dev.ip}`,
            tier,
            x,
            y,
            riskScore: riskByDevice[dev.id]?.totalScore || 0,
            device: dev,
          });
        });
      });
    } else {
      // Radial Auto Layout centered around Core Firewall/Router
      const cx = width / 2;
      const cy = 330;
      positioned.push({
        id: 'INTERNET',
        label: 'Internet / WAN',
        sublabel: 'Perimeter',
        tier: 0,
        x: cx,
        y: 50,
        isInternet: true,
      });

      [1, 2, 3, 4, 5].forEach((tier) => {
        const list = grouped[tier];
        const radius = tier * 62;
        list.forEach((dev, idx) => {
          const angle = (idx / Math.max(1, list.length)) * Math.PI * 2 - Math.PI / 2;
          positioned.push({
            id: dev.id,
            label: dev.name,
            sublabel: `${dev.deviceType} · ${dev.ip}`,
            tier,
            x: cx + Math.cos(angle) * radius,
            y: cy + Math.sin(angle) * radius * 0.8,
            riskScore: riskByDevice[dev.id]?.totalScore || 0,
            device: dev,
          });
        });
      });
    }

    const nodeMap = Object.fromEntries(positioned.map((n) => [n.id, n]));
    const computedEdges: { from: PositionedNode; to: PositionedNode; exposed?: boolean }[] = [];

    // Connect Internet -> Firewalls
    grouped[1].forEach((fw) => {
      if (nodeMap['INTERNET'] && nodeMap[fw.id]) {
        computedEdges.push({ from: nodeMap['INTERNET'], to: nodeMap[fw.id] });
      }
    });

    // Connect parent -> child
    devices.forEach((dev) => {
      const child = nodeMap[dev.id];
      const parent = dev.parentNodeId ? nodeMap[dev.parentNodeId] : undefined;
      if (child && parent) {
        computedEdges.push({ from: parent, to: child, exposed: dev.security.internetExposed });
      } else if (child && dev.deviceType !== 'Firewall' && grouped[1][0] && nodeMap[grouped[1][0].id]) {
        computedEdges.push({ from: nodeMap[grouped[1][0].id], to: child, exposed: dev.security.internetExposed });
      }
      if (dev.security.internetExposed && child && nodeMap['INTERNET']) {
        computedEdges.push({ from: nodeMap['INTERNET'], to: child, exposed: true });
      }
    });

    return { nodes: positioned, edges: computedEdges };
  }, [devices, riskByDevice, layoutMode]);

  const handlePointerDown = (e: React.PointerEvent) => {
    setDragging(true);
    dragStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    setPan({ x: e.clientX - dragStart.current.x, y: e.clientY - dragStart.current.y });
  };

  const handlePointerUp = () => setDragging(false);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
            Interactive Network Topology
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Drag to pan · Zoom controls · Click any device node to inspect security &amp; CVEs
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setLayoutMode('hierarchical')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md ${
                layoutMode === 'hierarchical'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-500'
              }`}
            >
              Hierarchical
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('radial')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md ${
                layoutMode === 'radial'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-500'
              }`}
            >
              Radial Auto Layout
            </button>
          </div>

          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.8, +(z + 0.15).toFixed(2)))}
            aria-label="Zoom in"
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.55, +(z - 0.15).toFixed(2)))}
            aria-label="Zoom out"
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setPan({ x: 0, y: 0 });
            }}
            aria-label="Reset view"
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setLayoutMode((m) => (m === 'hierarchical' ? 'radial' : 'hierarchical'))}
            className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Auto Layout</span>
          </button>
        </div>
      </div>

      {/* Topology Canvas */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="w-full h-[640px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden cursor-grab active:cursor-grabbing relative select-none"
      >
        <div className="absolute top-3 start-4 z-10 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums pointer-events-none">
          Zoom: {Math.round(zoom * 100)}% · Nodes: {nodes.length} · Dashed Red = Direct Internet Exposure
        </div>

        <svg viewBox="0 0 1040 640" className="w-full h-full">
          <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
            {/* Edges */}
            {edges.map((edge, idx) => (
              <line
                key={`${edge.from.id}-${edge.to.id}-${idx}`}
                x1={edge.from.x}
                y1={edge.from.y}
                x2={edge.to.x}
                y2={edge.to.y}
                stroke={edge.exposed ? '#e11d48' : '#64748b'}
                strokeOpacity={edge.exposed ? 0.85 : 0.35}
                strokeWidth={edge.exposed ? 2 : 1.5}
                strokeDasharray={edge.exposed ? '5 4' : undefined}
              />
            ))}

            {/* Nodes */}
            {nodes.map((node) => {
              const riskColor = node.isInternet
                ? '#0284c7'
                : (node.riskScore || 0) >= 80
                ? '#e11d48'
                : (node.riskScore || 0) >= 60
                ? '#d97706'
                : '#10b981';

              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (node.device) onSelectDevice(node.device);
                  }}
                  className={node.device ? 'cursor-pointer' : undefined}
                >
                  <rect
                    x={-84}
                    y={-24}
                    width={168}
                    height={48}
                    rx={8}
                    className="fill-white dark:fill-slate-950 stroke-slate-300 dark:stroke-slate-700"
                    strokeWidth={1.5}
                  />
                  <rect x={-84} y={-24} width={168} height={4} rx={2} fill={riskColor} />
                  <text
                    x={0}
                    y={-2}
                    textAnchor="middle"
                    className="fill-slate-900 dark:fill-slate-100 text-[11px] font-semibold"
                  >
                    {node.label.length > 21 ? `${node.label.slice(0, 20)}…` : node.label}
                  </text>
                  <text
                    x={0}
                    y={14}
                    textAnchor="middle"
                    className="fill-slate-500 dark:fill-slate-400 text-[9px] font-mono"
                  >
                    {node.sublabel}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>
    </div>
  );
};
