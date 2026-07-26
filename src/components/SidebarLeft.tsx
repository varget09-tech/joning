import React, { useState } from 'react';
import { ZoneKey, FurnitureItem, CirculationPath, PathType } from '../types';
import { ZONES, FURNITURE_CATALOG } from '../data/initialData';
import { Plus, Eye, EyeOff, Compass, Grid, Radio, Layers, PlusCircle, Trash2 } from 'lucide-react';

interface SidebarLeftProps {
  items: FurnitureItem[];
  paths: CirculationPath[];
  selectedId: string | null;
  showGrid: boolean;
  showZoneHeatmap: boolean;
  showSightlines: boolean;
  onToggleGrid: () => void;
  onToggleZoneHeatmap: () => void;
  onToggleSightlines: () => void;
  onAddFurniture: (catalogItem: Omit<FurnitureItem, 'id' | 'x' | 'y'>) => void;
  onAddPath: (fromId: string, toId: string, label: string, type: PathType) => void;
  onRemovePath: (pathId: string) => void;
  onDeleteItem: (id: string) => void;
  onSelectItem: (id: string | null) => void;
  onClearAllItems?: () => void;
}

export const SidebarLeft: React.FC<SidebarLeftProps> = ({
  items,
  paths,
  selectedId,
  showGrid,
  showZoneHeatmap,
  showSightlines,
  onToggleGrid,
  onToggleZoneHeatmap,
  onToggleSightlines,
  onAddFurniture,
  onAddPath,
  onRemovePath,
  onDeleteItem,
  onSelectItem,
  onClearAllItems,
}) => {
  const [activeTab, setActiveTab] = useState<'zones' | 'catalog' | 'manage' | 'paths'>('catalog');
  
  // Custom Space Form State
  const [customName, setCustomName] = useState('');
  const [customZone, setCustomZone] = useState<ZoneKey>('PERSONAL');
  const [customW, setCustomW] = useState(120);
  const [customH, setCustomH] = useState(100);
  const [customIcon, setCustomIcon] = useState('Bed');

  // Path Creation Form State
  const [newPathFrom, setNewPathFrom] = useState('');
  const [newPathTo, setNewPathTo] = useState('');
  const [newPathLabel, setNewPathLabel] = useState('');
  const [newPathType, setNewPathType] = useState<PathType>('primary');

  const handleCreateCustomSpace = (e: React.FormEvent) => {
    e.preventDefault();
    const name = customName.trim() || '신규 커스텀 공간';
    onAddFurniture({
      name,
      zone: customZone,
      w: Math.max(40, customW),
      h: Math.max(40, customH),
      iconName: customIcon,
    });
    setCustomName('');
  };

  const handleCreatePath = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPathFrom || !newPathTo || newPathFrom === newPathTo) return;

    const label = newPathLabel.trim() || '연결 동선';
    onAddPath(newPathFrom, newPathTo, label, newPathType);

    setNewPathFrom('');
    setNewPathTo('');
    setNewPathLabel('');
  };

  return (
    <aside className="w-full lg:w-80 bg-slate-900 border-r border-slate-800 p-5 flex flex-col justify-between shrink-0 overflow-y-auto">
      <div className="space-y-6">
        {/* Navigation Tabs */}
        <div className="grid grid-cols-2 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('catalog')}
            className={`py-1.5 px-2 rounded-lg transition text-center truncate ${
              activeTab === 'catalog'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            공간 추가 / 생성
          </button>
          <button
            onClick={() => setActiveTab('manage')}
            className={`py-1.5 px-2 rounded-lg transition text-center truncate ${
              activeTab === 'manage'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            공간 목록 ({items.length})
          </button>
          <button
            onClick={() => setActiveTab('zones')}
            className={`py-1.5 px-2 rounded-lg transition text-center truncate ${
              activeTab === 'zones'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            조닝 & 시각화
          </button>
          <button
            onClick={() => setActiveTab('paths')}
            className={`py-1.5 px-2 rounded-lg transition text-center truncate ${
              activeTab === 'paths'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            동선 관리 ({paths.length})
          </button>
        </div>

        {/* Tab 1: Space Catalog & Custom Creation */}
        {activeTab === 'catalog' && (
          <div className="space-y-5">
            {/* Custom Space Creator Form */}
            <form onSubmit={handleCreateCustomSpace} className="bg-slate-950/90 p-3.5 border border-indigo-500/40 rounded-xl space-y-3">
              <h4 className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                <PlusCircle className="w-4 h-4 text-indigo-400" /> 커스텀 공간 직접 생성
              </h4>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1">공간 이름</label>
                <input
                  type="text"
                  placeholder="예: 아이방, 게스트룸, 취미실..."
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-slate-200 text-xs"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">구역 (Zone)</label>
                  <select
                    value={customZone}
                    onChange={(e) => setCustomZone(e.target.value as ZoneKey)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-slate-200 text-xs"
                  >
                    {Object.entries(ZONES).map(([key, zone]) => (
                      <option key={key} value={key}>
                        {zone.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">대표 아이콘</label>
                  <select
                    value={customIcon}
                    onChange={(e) => setCustomIcon(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-slate-200 text-xs"
                  >
                    <option value="Bed">침대 / 침실</option>
                    <option value="Laptop">서재 / PC</option>
                    <option value="Armchair">거실 / 소파</option>
                    <option value="Utensils">부엌 / 식당</option>
                    <option value="Bath">욕실 / 화장실</option>
                    <option value="LogIn">현관 / 입구</option>
                    <option value="Tv">TV / AV룸</option>
                    <option value="Box">드레스룸 / 창고</option>
                    <option value="WashingMachine">세탁실 / 다용도</option>
                    <option value="Sun">베란다 / 발코니</option>
                    <option value="Coffee">다이닝 / 홈카페</option>
                    <option value="Shield">파티션 / 중문</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">가로 폭 (px)</label>
                  <input
                    type="number"
                    value={customW}
                    onChange={(e) => setCustomW(parseInt(e.target.value) || 100)}
                    min="40"
                    max="300"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-slate-200 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">세로 높이 (px)</label>
                  <input
                    type="number"
                    value={customH}
                    onChange={(e) => setCustomH(parseInt(e.target.value) || 100)}
                    min="40"
                    max="300"
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-slate-200 text-xs font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg text-xs transition shadow flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> 커스텀 공간 생성 및 배치
              </button>
            </form>

            {/* Standard Catalog Preset Items */}
            <div>
              <h3 className="text-xs font-bold text-slate-300 uppercase font-mono tracking-wider mb-2">
                표준 공간 라이브러리
              </h3>
              <div className="grid grid-cols-1 gap-2 max-h-60 overflow-y-auto pr-1">
                {FURNITURE_CATALOG.map((cat, idx) => {
                  const zone = ZONES[cat.zone as ZoneKey];
                  return (
                    <button
                      key={idx}
                      onClick={() => onAddFurniture(cat)}
                      className="p-2.5 bg-slate-950/70 hover:bg-indigo-950/40 border border-slate-800 hover:border-indigo-500/50 rounded-xl flex items-center justify-between text-left transition group"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-200 group-hover:text-indigo-300 transition">
                            {cat.name}
                          </span>
                          <span className={`text-[9px] px-1.5 py-0.5 rounded ${zone?.color || ''}`}>
                            {zone?.name}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-500 font-mono mt-0.5 block">
                          권장 크기: {cat.w} × {cat.h} px
                        </span>
                      </div>
                      <Plus className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 group-hover:scale-110 transition" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Manage Existing Placed Spaces */}
        {activeTab === 'manage' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-slate-300 uppercase font-mono tracking-wider">
                  현재 배치된 공간 목록
                </h3>
                <p className="text-[11px] text-slate-400">
                  개별 공간을 선택하거나 바로 삭제할 수 있습니다.
                </p>
              </div>
              {onClearAllItems && items.length > 0 && (
                <button
                  onClick={onClearAllItems}
                  className="px-2 py-1 bg-rose-950/80 hover:bg-rose-900 border border-rose-800 text-rose-300 text-[10px] font-bold rounded-lg transition flex items-center gap-1"
                  title="모든 공간 초기화"
                >
                  <Trash2 className="w-3 h-3" /> 전체 비우기
                </button>
              )}
            </div>

            {items.length === 0 ? (
              <div className="p-6 text-center border border-dashed border-slate-800 rounded-xl text-slate-500 text-xs">
                배치된 공간이 없습니다.<br />
                '공간 추가 / 생성' 탭에서 새 공간을 추가하세요.
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                {items.map((item) => {
                  const zone = ZONES[item.zone] || ZONES.COMMON;
                  const isSelected = selectedId === item.id;

                  return (
                    <div
                      key={item.id}
                      onClick={() => onSelectItem(item.id)}
                      className={`p-3 bg-slate-950/80 border rounded-xl flex items-center justify-between cursor-pointer transition ${
                        isSelected
                          ? 'border-indigo-500 ring-1 ring-indigo-500/50 bg-indigo-950/30'
                          : 'border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-100">{item.name}</span>
                          <span className={`text-[9px] px-1.5 py-0.5 rounded ${zone.color}`}>
                            {zone.name}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          크기: {item.w} × {item.h} px | 위치: ({item.x}, {item.y})
                        </div>
                      </div>

                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => onDeleteItem(item.id)}
                          className="p-1.5 bg-slate-900 hover:bg-rose-950 text-slate-400 hover:text-rose-400 border border-slate-700 hover:border-rose-800 rounded-lg transition"
                          title="이 공간 삭제"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Path Management */}
        {activeTab === 'paths' && (
          <div className="space-y-5">
            {/* Create Custom Path Form */}
            <form onSubmit={handleCreatePath} className="bg-slate-950/80 p-3.5 border border-slate-800 rounded-xl space-y-3">
              <h4 className="text-xs font-bold text-indigo-400 flex items-center gap-1.5">
                <PlusCircle className="w-4 h-4" /> 커스텀 공간 동선 추가
              </h4>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">시작 공간</label>
                  <select
                    value={newPathFrom}
                    onChange={(e) => setNewPathFrom(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-slate-200 text-xs"
                    required
                  >
                    <option value="">선택</option>
                    {items.map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">도착 공간</label>
                  <select
                    value={newPathTo}
                    onChange={(e) => setNewPathTo(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-slate-200 text-xs"
                    required
                  >
                    <option value="">선택</option>
                    {items.map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1">동선 라벨</label>
                <input
                  type="text"
                  placeholder="예: 부엌-거실 동선"
                  value={newPathLabel}
                  onChange={(e) => setNewPathLabel(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-slate-200 text-xs"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1">동선 성격</label>
                <select
                  value={newPathType}
                  onChange={(e) => setNewPathType(e.target.value as PathType)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-slate-200 text-xs"
                >
                  <option value="primary">주요 통행 동선 (보라)</option>
                  <option value="work">가사 노동 동선 (주황)</option>
                  <option value="personal">개인/위생 동선 (파랑)</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg text-xs transition shadow"
              >
                동선 라인 생성
              </button>
            </form>

            {/* Existing Paths List */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-300">현재 활성 동선 목록</h4>
              {paths.length === 0 ? (
                <p className="text-xs text-slate-500 italic">등록된 동선이 없습니다.</p>
              ) : (
                paths.map((p) => {
                  const fromItem = items.find((i) => i.id === p.from);
                  const toItem = items.find((i) => i.id === p.to);

                  return (
                    <div
                      key={p.id}
                      className="p-2.5 bg-slate-950/60 border border-slate-800 rounded-xl flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="font-bold text-slate-200">{p.label}</div>
                        <div className="text-[10px] text-slate-400">
                          {fromItem?.name || '미정'} → {toItem?.name || '미정'}
                        </div>
                      </div>
                      <button
                        onClick={() => onRemovePath(p.id)}
                        className="p-1 hover:bg-rose-950 text-rose-400 rounded transition"
                        title="동선 삭제"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
