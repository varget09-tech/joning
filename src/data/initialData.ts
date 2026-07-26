import { ZoneKey, ZoneInfo, FurnitureItem, CirculationPath, PresetPlan } from '../types';

export const ZONES: Record<ZoneKey, ZoneInfo> = {
  PERSONAL: {
    key: 'PERSONAL',
    name: '개인 공간',
    color: 'bg-blue-500/20 border-blue-500/60 text-blue-300',
    bgClass: 'bg-blue-950/40',
    borderClass: 'border-blue-500/50',
    textClass: 'text-blue-300',
    hexColor: '#3b82f6',
    description: '수면, 휴식, 서재, 개인 공부 등 독립성을 보장하는 생활 공간입니다.',
  },
  COMMON: {
    key: 'COMMON',
    name: '공동 공간',
    color: 'bg-amber-500/20 border-amber-500/60 text-amber-300',
    bgClass: 'bg-amber-950/40',
    borderClass: 'border-amber-500/50',
    textClass: 'text-amber-300',
    hexColor: '#f59e0b',
    description: '거실, 다이닝, 현관, 베란다 등 가족 소통 및 통행이 일어나는 개방 공간입니다.',
  },
  WORK: {
    key: 'WORK',
    name: '가사 공간',
    color: 'bg-rose-500/20 border-rose-500/60 text-rose-300',
    bgClass: 'bg-rose-950/40',
    borderClass: 'border-rose-500/50',
    textClass: 'text-rose-300',
    hexColor: '#f43f5e',
    description: '부엌/주방, 다용도실, 세탁실 등 조리 및 작업 소음이 발생하는 가사 공간입니다.',
  },
  SANITARY: {
    key: 'SANITARY',
    name: '위생 공간',
    color: 'bg-emerald-500/20 border-emerald-500/60 text-emerald-300',
    bgClass: 'bg-emerald-950/40',
    borderClass: 'border-emerald-500/50',
    textClass: 'text-emerald-300',
    hexColor: '#10b981',
    description: '욕실, 화장실, 세면실 등 청결 유지 및 세면 위생 공간입니다.',
  },
  STORAGE: {
    key: 'STORAGE',
    name: '수납 공간',
    color: 'bg-purple-500/20 border-purple-500/60 text-purple-300',
    bgClass: 'bg-purple-950/40',
    borderClass: 'border-purple-500/50',
    textClass: 'text-purple-300',
    hexColor: '#a855f7',
    description: '드레스룸, 팬트리, 창고 등 물품 보관 및 정리를 위한 수납 공간입니다.',
  },
};

// 공간 (Rooms / Zones) 데이터 정의
export const INITIAL_ITEMS: FurnitureItem[] = [
  { id: 'bedroom', name: '침실 (Bed Room)', zone: 'PERSONAL', x: 50, y: 50, w: 140, h: 140, iconName: 'Bed' },
  { id: 'study', name: '서재 (Study)', zone: 'PERSONAL', x: 210, y: 50, w: 110, h: 100, iconName: 'Laptop' },
  { id: 'living', name: '거실 (Living)', zone: 'COMMON', x: 280, y: 220, w: 180, h: 130, iconName: 'Armchair' },
  { id: 'kitchen', name: '부엌 (Kitchen)', zone: 'WORK', x: 50, y: 290, w: 130, h: 110, iconName: 'Utensils' },
  { id: 'bath', name: '욕실/화장실', zone: 'SANITARY', x: 340, y: 50, w: 120, h: 110, iconName: 'Bath' },
  { id: 'entrance', name: '현관 (Entrance)', zone: 'COMMON', x: 210, y: 390, w: 90, h: 50, iconName: 'LogIn' },
  { id: 'veranda', name: '베란다 (Balcony)', zone: 'COMMON', x: 440, y: 50, w: 50, h: 300, iconName: 'Sun' },
];

export const INITIAL_PATHS: CirculationPath[] = [
  { id: 'p1', from: 'entrance', to: 'living', label: '귀가-거실 동선', type: 'primary' },
  { id: 'p2', from: 'kitchen', to: 'living', label: '가사-거실 동선', type: 'work' },
  { id: 'p3', from: 'bedroom', to: 'bath', label: '수면-위생 동선', type: 'personal' },
  { id: 'p4', from: 'study', to: 'entrance', label: '외출-출근 동선', type: 'primary' },
];

export const FURNITURE_CATALOG: Omit<FurnitureItem, 'id' | 'x' | 'y'>[] = [
  { name: '침실 (Bedroom)', zone: 'PERSONAL', w: 140, h: 140, iconName: 'Bed' },
  { name: '서재 (Study Room)', zone: 'PERSONAL', w: 110, h: 100, iconName: 'Laptop' },
  { name: '거실 (Living Room)', zone: 'COMMON', w: 180, h: 130, iconName: 'Armchair' },
  { name: '부엌/주방 (Kitchen)', zone: 'WORK', w: 130, h: 110, iconName: 'Utensils' },
  { name: '욕실/화장실 (Bathroom)', zone: 'SANITARY', w: 120, h: 110, iconName: 'Bath' },
  { name: '현관 (Entrance)', zone: 'COMMON', w: 90, h: 50, iconName: 'LogIn' },
  { name: '베란다/발코니 (Veranda)', zone: 'COMMON', w: 160, h: 50, iconName: 'Sun' },
  { name: '다용도실/세탁실 (Utility)', zone: 'WORK', w: 90, h: 90, iconName: 'WashingMachine' },
  { name: '드레스룸/수납실 (Dressroom)', zone: 'STORAGE', w: 110, h: 90, iconName: 'Box' },
  { name: '식당/다이닝룸 (Dining Room)', zone: 'COMMON', w: 120, h: 90, iconName: 'Coffee' },
  { name: '중문/파티션 공간', zone: 'COMMON', w: 80, h: 20, iconName: 'Shield' },
];

export const PRESET_PLANS: PresetPlan[] = [
  {
    id: 'default',
    name: '표준 20평형 평면 공간',
    badge: '표준 구조',
    description: '침실, 서재, 거실, 부엌, 욕실, 현관, 베란다가 합리적으로 격리된 기본 아파트 평면입니다.',
    items: INITIAL_ITEMS,
    paths: INITIAL_PATHS,
  },
  {
    id: 'bad_zoning',
    name: '공간 노출 & 부엌-침실 충돌',
    badge: '문제 구조',
    description: '침실이 현관 정면에 배치되어 프라이버시가 파괴되고 부엌 소음/냄새가 침실로 직통되는 나쁜 구조입니다.',
    items: [
      { id: 'bedroom', name: '침실 (Bed Room)', zone: 'PERSONAL', x: 190, y: 260, w: 140, h: 120 },
      { id: 'study', name: '서재 (Study)', zone: 'PERSONAL', x: 350, y: 260, w: 110, h: 100 },
      { id: 'living', name: '거실 (Living)', zone: 'COMMON', x: 50, y: 50, w: 160, h: 120 },
      { id: 'kitchen', name: '부엌 (Kitchen)', zone: 'WORK', x: 190, y: 130, w: 130, h: 100 },
      { id: 'bath', name: '욕실/화장실', zone: 'SANITARY', x: 350, y: 50, w: 110, h: 100 },
      { id: 'entrance', name: '현관 (Entrance)', zone: 'COMMON', x: 215, y: 410, w: 90, h: 50 },
    ],
    paths: [
      { id: 'p1', from: 'entrance', to: 'bedroom', label: '현관 시선 직접 관통', type: 'primary' },
      { id: 'p2', from: 'kitchen', to: 'bedroom', label: '소음/냄새 전파', type: 'work' },
      { id: 'p3', from: 'bedroom', to: 'bath', label: '야간 장거리 우회', type: 'personal' },
    ],
  },
  {
    id: 'optimized',
    name: '프라이버시 분리 최적 공간',
    badge: '추천 구조',
    description: '현관 직시를 차단하고, 부엌과 침실을 대각선 반대편으로 격리하여 소음과 시선을 차단했습니다.',
    items: [
      { id: 'bedroom', name: '침실 (Bed Room)', zone: 'PERSONAL', x: 320, y: 40, w: 140, h: 130 },
      { id: 'study', name: '서재 (Study)', zone: 'PERSONAL', x: 320, y: 190, w: 110, h: 100 },
      { id: 'partition', name: '중문/파티션 공간', zone: 'COMMON', x: 180, y: 320, w: 12, h: 120 },
      { id: 'living', name: '거실 (Living)', zone: 'COMMON', x: 50, y: 180, w: 150, h: 120 },
      { id: 'kitchen', name: '부엌 (Kitchen)', zone: 'WORK', x: 50, y: 40, w: 130, h: 110 },
      { id: 'bath', name: '욕실/화장실', zone: 'SANITARY', x: 190, y: 40, w: 110, h: 100 },
      { id: 'entrance', name: '현관 (Entrance)', zone: 'COMMON', x: 50, y: 380, w: 90, h: 50 },
      { id: 'veranda', name: '베란다 (Balcony)', zone: 'COMMON', x: 440, y: 190, w: 50, h: 180 },
    ],
    paths: [
      { id: 'p1', from: 'entrance', to: 'living', label: '귀가-거실 우회', type: 'primary' },
      { id: 'p2', from: 'kitchen', to: 'bath', label: '가사-위생 연계', type: 'work' },
      { id: 'p3', from: 'bedroom', to: 'bath', label: '짧은 동선', type: 'personal' },
    ],
  },
  {
    id: 'home_office',
    name: '서재/작업 공간 강조형',
    badge: '집중형 구조',
    description: '서재/작업 공간의 독립성을 극대화하여 거실 및 주방 소음으로부터 차단한 배치입니다.',
    items: [
      { id: 'bedroom', name: '침실 (Bed Room)', zone: 'PERSONAL', x: 50, y: 50, w: 130, h: 130 },
      { id: 'study', name: '서재 (Study)', zone: 'PERSONAL', x: 320, y: 220, w: 130, h: 120 },
      { id: 'living', name: '거실 (Living)', zone: 'COMMON', x: 200, y: 50, w: 110, h: 120 },
      { id: 'kitchen', name: '부엌 (Kitchen)', zone: 'WORK', x: 50, y: 300, w: 120, h: 110 },
      { id: 'bath', name: '욕실/화장실', zone: 'SANITARY', x: 320, y: 50, w: 110, h: 110 },
      { id: 'entrance', name: '현관 (Entrance)', zone: 'COMMON', x: 200, y: 390, w: 90, h: 50 },
    ],
    paths: [
      { id: 'p1', from: 'entrance', to: 'study', label: '외출-서재 동선', type: 'primary' },
      { id: 'p2', from: 'bedroom', to: 'study', label: '휴식-작업 동선', type: 'personal' },
      { id: 'p3', from: 'kitchen', to: 'living', label: '가사-거실 동선', type: 'work' },
    ],
  },
];
