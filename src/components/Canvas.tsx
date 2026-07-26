import React, { useRef, useState, useCallback } from 'react';
import { FurnitureItem, CirculationPath, DiagnosticIssue } from '../types';
import { ZONES } from '../data/initialData';
import { getItemCenter } from '../utils/analyzer';
import {
  Bed,
  Laptop,
  Armchair,
  Utensils,
  Bath,
  LogIn,
  Tv,
  Box,
  Coffee,
  Refrigerator,
  Shield,
  Sun,
  WashingMachine,
  RotateCw,
  Trash2,
  Move,
  Maximize2,
} from 'lucide-react';

interface CanvasProps {
  items: FurnitureItem[];
  paths: CirculationPath[];
  selectedId: string | null;
  activeIssue: DiagnosticIssue | null;
  showGrid: boolean;
  showZoneHeatmap: boolean;
  showSightlines: boolean;
  snapToGrid: boolean;
  onSelectItem: (id: string | null) => void;
  onUpdateItemPos: (id: string, x: number, y: number) => void;
  onRotateItem: (id: string) => void;
  onDeleteItem: (id: string) => void;
}

const ICON_MAP: Record<string, React.ElementType> = {
  Bed,
  Laptop,
  Armchair,
  Utensils,
  Bath,
  LogIn,
  Tv,
  Box,
  Coffee,
  Refrigerator,
  Shield,
  Sun,
  WashingMachine,
};

export const CANVAS_WIDTH = 520;
export const CANVAS_HEIGHT = 480;
const GRID_SIZE = 10;

export const Canvas: React.FC<CanvasProps> = ({
  items,
  paths,
  selectedId,
  activeIssue,
  showGrid,
  showZoneHeatmap,
  showSightlines,
  snapToGrid,
  onSelectItem,
  onUpdateItemPos,
  onRotateItem,
  onDeleteItem,
}) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [dragState, setDragState] = useState<{
    itemId: string;
    startMouseX: number;
    startMouseY: number;
    startItemX: number;
    startItemY: number;
  } | null>(null);

  // Pointer down handler for smooth drag with pointer capture
  const handlePointerDown = (item: FurnitureItem, e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    onSelectItem(item.id);

    (e.target as HTMLElement).setPointerCapture(e.pointerId);

    setDragState({
      itemId: item.id,
      startMouseX: e.clientX,
      startMouseY: e.clientY,
      startItemX: item.x,
      startItemY: item.y,
    });
  };

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragState) return;

      const deltaX = e.clientX - dragState.startMouseX;
      const deltaY = e.clientY - dragState.startMouseY;

      let newX = dragState.startItemX + deltaX;
      let newY = dragState.startItemY + deltaY;

      const item = items.find((i) => i.id === dragState.itemId);
      if (!item) return;

      // Constrain within canvas boundaries
      newX = Math.max(0, Math.min(newX, CANVAS_WIDTH - item.w));
      newY = Math.max(0, Math.min(newY, CANVAS_HEIGHT - item.h));

      // Snap to grid if enabled
      if (snapToGrid) {
        newX = Math.round(newX / GRID_SIZE) * GRID_SIZE;
        newY = Math.round(newY / GRID_SIZE) * GRID_SIZE;
      }

      onUpdateItemPos(dragState.itemId, newX, newY);
    },
    [dragState, items, snapToGrid, onUpdateItemPos]
  );

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragState) {
      try {
        (e.target as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {
        // Ignore fallback
      }
      setDragState(null);
    }
  };

  const entrance = items.find((i) => i.id === 'entrance' || i.name.includes('현관'));
  const bedroom = items.find((i) => i.id === 'bedroom' || i.name.includes('침실'));

  return (
    <div className="relative flex flex-col items-center">
      {/* Blueprint Canvas Container */}
      <div
        ref={canvasRef}
        onClick={() => onSelectItem(null)}
        style={{ width: `${CANVAS_WIDTH}px`, height: `${CANVAS_HEIGHT}px` }}
        className="relative bg-slate-950 border-2 border-slate-800 rounded-2xl overflow-hidden shadow-2xl select-none group touch-none cursor-crosshair"
      >
        {/* Architectural Grid Background */}
        {showGrid && (
          <div
            className="absolute inset-0 pointer-events-none opacity-20"
            style={{
              backgroundImage: `
                linear-gradient(to right, rgba(99, 102, 241, 0.25) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(99, 102, 241, 0.25) 1px, transparent 1px)
              `,
              backgroundSize: '20px 20px',
            }}
          />
        )}

        {/* Blueprint Outer Wall Border */}
        <div className="absolute inset-1 border border-indigo-500/20 rounded-xl pointer-events-none" />
        <div className="absolute top-3 left-4 text-[10px] font-mono tracking-widest text-slate-500 uppercase pointer-events-none">
          FLOORPLAN SPATIAL STAGE (5.2m × 4.8m)
        </div>

        {/* Zone Buffer Heatmaps Layer */}
        {showZoneHeatmap && (
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
            {items.map((item) => {
              const center = getItemCenter(item);
              const zone = ZONES[item.zone];
              return (
                <circle
                  key={`zone-bg-${item.id}`}
                  cx={center.x}
                  cy={center.y}
                  r={Math.max(item.w, item.h) * 0.9}
                  fill={zone?.hexColor || '#ffffff'}
                  fillOpacity="0.08"
                  stroke={zone?.hexColor || '#ffffff'}
                  strokeOpacity="0.25"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                />
              );
            })}
          </svg>
        )}

        {/* Privacy Ray-Casting Line-of-Sight Overlay */}
        {showSightlines && entrance && bedroom && (
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
            <defs>
              <linearGradient id="sightGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.1" />
              </linearGradient>
            </defs>
            {(() => {
              const entranceCenter = getItemCenter(entrance);
              const bedCenter = getItemCenter(bedroom);
              return (
                <g className="animate-pulse">
                  <line
                    x1={entranceCenter.x}
                    y1={entranceCenter.y}
                    x2={bedCenter.x}
                    y2={bedCenter.y}
                    stroke="url(#sightGradient)"
                    strokeWidth="3"
                    strokeDasharray="6 4"
                  />
                  <circle cx={entranceCenter.x} cy={entranceCenter.y} r="6" fill="#f43f5e" />
                  <circle cx={bedCenter.x} cy={bedCenter.y} r="8" fill="none" stroke="#f43f5e" strokeWidth="2" />
                </g>
              );
            })()}
          </svg>
        )}

        {/* Dynamic SVG Circulation Lines Layer */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-15">
          <defs>
            <marker
              id="arrow-primary"
              viewBox="0 0 10 10"
              refX="6"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#818cf8" />
            </marker>
            <marker
              id="arrow-work"
              viewBox="0 0 10 10"
              refX="6"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#f59e0b" />
            </marker>
            <marker
              id="arrow-personal"
              viewBox="0 0 10 10"
              refX="6"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#3b82f6" />
            </marker>
          </defs>

          {paths.map((p) => {
            const fromItem = items.find((i) => i.id === p.from);
            const toItem = items.find((i) => i.id === p.to);

            if (!fromItem || !toItem) return null;

            const start = getItemCenter(fromItem);
            const end = getItemCenter(toItem);

            const strokeColor =
              p.type === 'primary' ? '#818cf8' : p.type === 'work' ? '#f59e0b' : '#3b82f6';
            const markerId =
              p.type === 'primary'
                ? 'url(#arrow-primary)'
                : p.type === 'work'
                ? 'url(#arrow-work)'
                : 'url(#arrow-personal)';

            const midX = (start.x + end.x) / 2;
            const midY = (start.y + end.y) / 2;

            return (
              <g key={p.id}>
                {/* Flow Line */}
                <line
                  x1={start.x}
                  y1={start.y}
                  x2={end.x}
                  y2={end.y}
                  stroke={strokeColor}
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                  markerEnd={markerId}
                  className="transition-all duration-200"
                />
                {/* Node Endpoints */}
                <circle cx={start.x} cy={start.y} r="4" fill={strokeColor} />
                <circle cx={end.x} cy={end.y} r="4" fill={strokeColor} />

                {/* Path Label Badge */}
                <foreignObject
                  x={midX - 50}
                  y={midY - 12}
                  width="100"
                  height="24"
                  className="overflow-visible"
                >
                  <div className="flex items-center justify-center">
                    <span className="px-2 py-0.5 text-[9px] font-medium bg-slate-900/90 text-slate-200 border border-slate-700/80 rounded-full shadow-md backdrop-blur-sm whitespace-nowrap">
                      {p.label}
                    </span>
                  </div>
                </foreignObject>
              </g>
            );
          })}
        </svg>

        {/* Room Architectural Spatial Blocks */}
        {items.map((item) => {
          const zone = ZONES[item.zone] || ZONES.COMMON;
          const isSelected = selectedId === item.id;
          const isAffectedByIssue = activeIssue?.affectedIds.includes(item.id);
          const IconComponent = item.iconName ? ICON_MAP[item.iconName] || Move : Move;

          return (
            <div
              key={item.id}
              onPointerDown={(e) => handlePointerDown(item, e)}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              style={{
                left: `${item.x}px`,
                top: `${item.y}px`,
                width: `${item.w}px`,
                height: `${item.h}px`,
                transform: `rotate(${item.rotation || 0}deg)`,
              }}
              className={`absolute cursor-grab active:cursor-grabbing rounded-xl border-2 p-2 flex flex-col items-center justify-center transition-all duration-150 z-20 shadow-lg ${
                zone.color
              } ${
                isSelected
                  ? 'ring-4 ring-indigo-500 ring-offset-2 ring-offset-slate-950 scale-[1.02] z-30 shadow-indigo-500/30'
                  : ''
              } ${
                isAffectedByIssue
                  ? 'ring-4 ring-rose-500 ring-offset-2 ring-offset-slate-950 animate-bounce'
                  : ''
              } hover:border-indigo-400`}
            >
              <div className="flex items-center gap-1.5 text-xs font-extrabold tracking-tight text-center truncate">
                <IconComponent className="w-4 h-4 shrink-0 text-indigo-300" />
                <span className="truncate">{item.name}</span>
              </div>
              <span className="text-[9px] opacity-80 uppercase tracking-wider font-mono mt-1">
                {zone.name}
              </span>

              {/* Quick Inline Actions when selected */}
              {isSelected && (
                <div
                  className="absolute -top-10 left-1/2 -translate-x-1/2 flex items-center gap-1 bg-slate-900 border border-slate-700 rounded-lg p-1 shadow-xl z-40"
                  onPointerDown={(e) => e.stopPropagation()}
                >
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onRotateItem(item.id);
                    }}
                    title="90도 회전"
                    className="p-1 hover:bg-slate-800 text-slate-300 rounded transition"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteItem(item.id);
                    }}
                    title="공간 삭제"
                    className="p-1 hover:bg-rose-950 text-rose-400 rounded transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Canvas Controls Footer */}
      <div className="flex items-center justify-between w-full max-w-[520px] mt-3 px-2 text-xs text-slate-400 font-mono">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <Maximize2 className="w-3.5 h-3.5 text-indigo-400" /> {CANVAS_WIDTH} × {CANVAS_HEIGHT} px
          </span>
          <span>배치 공간 수: {items.length}개 구역</span>
        </div>
        {selectedId && (
          <span className="text-indigo-400 font-sans font-semibold">
            선택된 공간: {items.find((i) => i.id === selectedId)?.name}
          </span>
        )}
      </div>
    </div>
  );
};
