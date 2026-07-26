import React from 'react';
import { RefreshCw, LayoutGrid, Sparkles, Download, Layers } from 'lucide-react';
import { PRESET_PLANS } from '../data/initialData';
import { ScoreBreakdown } from '../types';
import { getScoreGrade } from '../utils/analyzer';

interface HeaderBarProps {
  scores: ScoreBreakdown;
  activePresetId: string;
  snapToGrid: boolean;
  onSelectPreset: (presetId: string) => void;
  onReset: () => void;
  onToggleSnap: () => void;
  onSaveSnapshot: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  scores,
  activePresetId,
  snapToGrid,
  onSelectPreset,
  onReset,
  onToggleSnap,
  onSaveSnapshot,
}) => {
  const gradeInfo = getScoreGrade(scores.totalScore);

  return (
    <header className="bg-slate-900/90 border-b border-slate-800 sticky top-0 z-50 backdrop-blur-md px-4 lg:px-8 py-3.5 flex flex-col md:flex-row items-center justify-between gap-4">
      {/* Brand Title */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
          <Layers className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-extrabold text-white tracking-tight">
              주거 공간 조닝 & 동선 시뮬레이터
            </h1>
            <span className="px-2 py-0.5 text-[10px] font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 rounded-full">
              v2.0 Pro
            </span>
          </div>
          <p className="text-xs text-slate-400">
            실시간 영역 충돌 · 시선 프라이버시 · 가사 동선 효율 종합 진단
          </p>
        </div>
      </div>

      {/* Center/Right Score & Preset Controls */}
      <div className="flex items-center flex-wrap gap-3">
        {/* Overall Score Badge */}
        <div
          className={`flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl border ${gradeInfo.colorClass} shadow-md transition-all`}
        >
          <div className="flex flex-col">
            <span className="text-[10px] uppercase font-mono tracking-wider opacity-80">
              조닝 종합 점수
            </span>
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-black">{scores.totalScore}</span>
              <span className="text-xs font-bold text-slate-300">/ 100점</span>
            </div>
          </div>
          <div className="pl-2 border-l border-white/20 text-center">
            <span className="text-xl font-black block leading-none">{gradeInfo.grade}</span>
            <span className="text-[9px] font-medium opacity-90">{gradeInfo.label}</span>
          </div>
        </div>

        {/* Preset Selector */}
        <div className="flex items-center gap-1.5 bg-slate-950/80 border border-slate-800 rounded-xl p-1">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400 ml-1.5" />
          <select
            value={activePresetId}
            onChange={(e) => onSelectPreset(e.target.value)}
            className="bg-transparent text-xs font-medium text-slate-200 outline-none cursor-pointer pr-2 py-1"
          >
            {PRESET_PLANS.map((preset) => (
              <option key={preset.id} value={preset.id} className="bg-slate-900 text-slate-100">
                {preset.name} ({preset.badge})
              </option>
            ))}
          </select>
        </div>

        {/* Quick Toggles */}
        <button
          onClick={onToggleSnap}
          className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 transition ${
            snapToGrid
              ? 'bg-indigo-600/20 text-indigo-300 border-indigo-500/50'
              : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-slate-200'
          }`}
          title="스냅 격자 (10px Grid Snap)"
        >
          <LayoutGrid className="w-3.5 h-3.5" />
          <span>격자 스냅</span>
        </button>

        <button
          onClick={onReset}
          className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg text-xs font-medium flex items-center gap-1.5 transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>초기화</span>
        </button>

        <button
          onClick={onSaveSnapshot}
          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-lg shadow-indigo-600/30 transition"
        >
          <Download className="w-3.5 h-3.5" />
          <span>저장</span>
        </button>
      </div>
    </header>
  );
};
