import React from 'react';
import { DiagnosticIssue, ScoreBreakdown, FurnitureItem, ZoneKey } from '../types';
import { ZONES } from '../data/initialData';
import {
  Eye,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Info,
  ShieldCheck,
  Volume2,
  Activity,
  Sliders,
  RotateCw,
  Trash2,
  Compass,
} from 'lucide-react';

interface SidebarRightProps {
  issues: DiagnosticIssue[];
  scores: ScoreBreakdown;
  selectedItem: FurnitureItem | null;
  activeIssue: DiagnosticIssue | null;
  onSelectIssue: (issue: DiagnosticIssue | null) => void;
  onUpdateItem: (updated: FurnitureItem) => void;
  onRotateItem: (id: string) => void;
  onDeleteItem: (id: string) => void;
}

export const SidebarRight: React.FC<SidebarRightProps> = ({
  issues,
  scores,
  selectedItem,
  activeIssue,
  onSelectIssue,
  onUpdateItem,
  onRotateItem,
  onDeleteItem,
}) => {
  return (
    <aside className="w-full lg:w-80 bg-slate-900 border-l border-slate-800 p-5 flex flex-col justify-between shrink-0 overflow-y-auto">
      <div className="space-y-6">
        {/* Category Meters */}
        <div>
          <h3 className="text-xs font-bold text-slate-300 uppercase font-mono tracking-wider mb-3 flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-indigo-400" /> 영역별 공간 진단 평점
          </h3>
          <div className="space-y-2.5 bg-slate-950/80 p-3.5 border border-slate-800 rounded-xl">
            {/* Privacy Score */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300 font-medium flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" /> 프라이버시 보호
                </span>
                <span className="font-mono font-bold text-indigo-300">{scores.privacyScore}점</span>
              </div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-indigo-500 h-full transition-all duration-300"
                  style={{ width: `${scores.privacyScore}%` }}
                />
              </div>
            </div>

            {/* Noise Score */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300 font-medium flex items-center gap-1">
                  <Volume2 className="w-3.5 h-3.5 text-amber-400" /> 소음/냄새 차단
                </span>
                <span className="font-mono font-bold text-amber-300">{scores.noiseScore}점</span>
              </div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-amber-500 h-full transition-all duration-300"
                  style={{ width: `${scores.noiseScore}%` }}
                />
              </div>
            </div>

            {/* Circulation Score */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300 font-medium flex items-center gap-1">
                  <Compass className="w-3.5 h-3.5 text-blue-400" /> 동선 이동 효율
                </span>
                <span className="font-mono font-bold text-blue-300">{scores.circulationScore}점</span>
              </div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-blue-500 h-full transition-all duration-300"
                  style={{ width: `${scores.circulationScore}%` }}
                />
              </div>
            </div>

            {/* Ergonomics Score */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300 font-medium flex items-center gap-1">
                  <Sliders className="w-3.5 h-3.5 text-emerald-400" /> 공간 점유 및 유격
                </span>
                <span className="font-mono font-bold text-emerald-300">{scores.ergonomicsScore}점</span>
              </div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-500 h-full transition-all duration-300"
                  style={{ width: `${scores.ergonomicsScore}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Selected Space Inspector */}
        {selectedItem && (
          <div className="bg-indigo-950/40 border border-indigo-500/40 p-4 rounded-xl space-y-3">
            <div className="flex items-center justify-between border-b border-indigo-500/20 pb-2">
              <h3 className="text-xs font-extrabold text-indigo-300 flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-indigo-400" /> 공간 영역 속성 설정
              </h3>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => onRotateItem(selectedItem.id)}
                  className="p-1 hover:bg-slate-800 text-slate-300 rounded transition"
                  title="90도 회전"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onDeleteItem(selectedItem.id)}
                  className="p-1 hover:bg-rose-950 text-rose-400 rounded transition"
                  title="공간 삭제"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">공간 영역명</label>
                <input
                  type="text"
                  value={selectedItem.name}
                  onChange={(e) => onUpdateItem({ ...selectedItem, name: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-slate-200 font-bold"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 block mb-1">소속 구역 (Zone)</label>
                <select
                  value={selectedItem.zone}
                  onChange={(e) =>
                    onUpdateItem({ ...selectedItem, zone: e.target.value as ZoneKey })
                  }
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-slate-200"
                >
                  {Object.entries(ZONES).map(([key, zone]) => (
                    <option key={key} value={key}>
                      {zone.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">가로 면적 (px)</label>
                  <input
                    type="number"
                    value={selectedItem.w}
                    onChange={(e) =>
                      onUpdateItem({
                        ...selectedItem,
                        w: Math.max(30, parseInt(e.target.value) || 30),
                      })
                    }
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-slate-200 font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-1">세로 면적 (px)</label>
                  <input
                    type="number"
                    value={selectedItem.h}
                    onChange={(e) =>
                      onUpdateItem({
                        ...selectedItem,
                        h: Math.max(30, parseInt(e.target.value) || 30),
                      })
                    }
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-slate-200 font-mono"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Real-time Diagnostics Issues Report */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-extrabold text-slate-100 flex items-center gap-2">
              <Eye className="w-4 h-4 text-indigo-400" /> 실시간 공간 동선 진단
            </h2>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
              이슈 {issues.length}건
            </span>
          </div>

          {issues.length === 0 ? (
            <div className="bg-emerald-950/40 border border-emerald-800/80 p-4 rounded-xl text-emerald-300 text-xs space-y-2">
              <div className="flex items-center gap-2 font-bold text-emerald-200">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>최적의 공간 조닝 완료!</span>
              </div>
              <p className="text-[11px] opacity-90 leading-relaxed">
                공간 영역 간 충돌이 없고 시선 프라이버시가 완벽히 보호되며 동선이 매우 효율적입니다.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {issues.map((issue) => {
                const isActive = activeIssue?.id === issue.id;

                return (
                  <div
                    key={issue.id}
                    onClick={() => onSelectIssue(isActive ? null : issue)}
                    className={`p-3.5 rounded-xl border text-xs space-y-2 cursor-pointer transition-all ${
                      issue.type === 'error'
                        ? 'bg-rose-950/40 border-rose-800/80 hover:border-rose-500 text-rose-200'
                        : issue.type === 'warning'
                        ? 'bg-amber-950/40 border-amber-800/80 hover:border-amber-500 text-amber-200'
                        : 'bg-blue-950/40 border-blue-800/80 hover:border-blue-500 text-blue-200'
                    } ${isActive ? 'ring-2 ring-indigo-400 shadow-lg' : ''}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 font-bold">
                        {issue.type === 'error' ? (
                          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                        ) : issue.type === 'warning' ? (
                          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                        ) : (
                          <Info className="w-4 h-4 text-blue-400 shrink-0" />
                        )}
                        <span>{issue.title}</span>
                      </div>
                      <span
                        className={`text-[9px] px-1.5 py-0.5 rounded font-mono uppercase font-bold ${
                          issue.type === 'error'
                            ? 'bg-rose-900/60 text-rose-300'
                            : issue.type === 'warning'
                            ? 'bg-amber-900/60 text-amber-300'
                            : 'bg-blue-900/60 text-blue-300'
                        }`}
                      >
                        {issue.category}
                      </span>
                    </div>

                    <p className="text-[11px] opacity-90 leading-relaxed">{issue.desc}</p>

                    {issue.recommendation && (
                      <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800 text-[10px] text-slate-300">
                        <span className="font-bold text-indigo-400">개선 팁:</span>{' '}
                        {issue.recommendation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};

