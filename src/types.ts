export type ZoneKey = 'PERSONAL' | 'COMMON' | 'WORK' | 'SANITARY' | 'STORAGE';

export interface ZoneInfo {
  key: ZoneKey;
  name: string;
  color: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
  hexColor: string;
  description: string;
}

export interface FurnitureItem {
  id: string;
  name: string;
  zone: ZoneKey;
  x: number;
  y: number;
  w: number;
  h: number;
  rotation?: number; // 0, 90, 180, 270
  iconName?: string;
  customLabel?: string;
}

export type PathType = 'primary' | 'work' | 'personal' | 'common';

export interface CirculationPath {
  id: string;
  from: string;
  to: string;
  label: string;
  type: PathType;
  custom?: boolean;
}

export interface DiagnosticIssue {
  id: string;
  type: 'error' | 'warning' | 'info' | 'success';
  title: string;
  desc: string;
  category: 'privacy' | 'noise' | 'circulation' | 'ergonomics';
  affectedIds: string[];
  recommendation?: string;
}

export interface ScoreBreakdown {
  totalScore: number;
  privacyScore: number;
  noiseScore: number;
  circulationScore: number;
  ergonomicsScore: number;
}

export interface PresetPlan {
  id: string;
  name: string;
  badge: string;
  description: string;
  items: FurnitureItem[];
  paths: CirculationPath[];
}
