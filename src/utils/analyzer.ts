import { FurnitureItem, CirculationPath, DiagnosticIssue, ScoreBreakdown } from '../types';

export function getItemCenter(item: FurnitureItem) {
  return {
    x: item.x + item.w / 2,
    y: item.y + item.h / 2,
  };
}

export function getDistance(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function checkOverlap(a: FurnitureItem, b: FurnitureItem) {
  return !(
    a.x + a.w <= b.x ||
    b.x + b.w <= a.x ||
    a.y + a.h <= b.y ||
    b.y + b.h <= a.y
  );
}

export function analyzeLayout(items: FurnitureItem[], paths: CirculationPath[]) {
  const issues: DiagnosticIssue[] = [];

  const bedroom = items.find((i) => i.id === 'bedroom' || i.name.includes('침실'));
  const kitchen = items.find((i) => i.id === 'kitchen' || i.name.includes('부엌') || i.name.includes('주방') || i.zone === 'WORK');
  const entrance = items.find((i) => i.id === 'entrance' || i.name.includes('현관') || i.iconName === 'LogIn');
  const bath = items.find((i) => i.id === 'bath' || i.name.includes('욕실') || i.name.includes('화장실') || i.zone === 'SANITARY');
  const study = items.find((i) => i.id === 'study' || i.name.includes('서재'));
  const partition = items.find((i) => i.name.includes('파티션') || i.name.includes('중문') || i.name.includes('가림막'));

  let privacyDeductions = 0;
  let noiseDeductions = 0;
  let circulationDeductions = 0;
  let ergonomicsDeductions = 0;

  // 1. Check Room Space Overlaps / Spatial Collisions
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      if (checkOverlap(items[i], items[j])) {
        // Skip partition intentionally if used as border overlay
        if (items[i].name.includes('파티션') || items[j].name.includes('파티션') || items[i].name.includes('중문') || items[j].name.includes('중문')) continue;

        issues.push({
          id: `collision-${items[i].id}-${items[j].id}`,
          type: 'error',
          category: 'ergonomics',
          title: '공간 영역 중첩 충돌',
          desc: `'${items[i].name}' 영역과 '${items[j].name}' 영역이 서로 침범하여 겹쳐 배치되었습니다. 벽체 및 통로 구획 설정이 불가능합니다.`,
          affectedIds: [items[i].id, items[j].id],
          recommendation: '두 공간 영역 사이에 완충 통로나 벽면 구획을 확보하세요.',
        });
        ergonomicsDeductions += 25;
      }
    }
  }

  // 2. Entrance Line of Sight / Bedroom Privacy (현관 시선 및 침실 프라이버시 노출)
  if (bedroom && entrance) {
    const entrancePos = getItemCenter(entrance);
    const bedroomPos = getItemCenter(bedroom);
    const distEntranceBed = getDistance(entrancePos, bedroomPos);

    // Check if partition blocks sightline
    let hasPartitionInBetween = false;
    if (partition) {
      const partPos = getItemCenter(partition);
      const minX = Math.min(entrancePos.x, bedroomPos.x);
      const maxX = Math.max(entrancePos.x, bedroomPos.x);
      const minY = Math.min(entrancePos.y, bedroomPos.y);
      const maxY = Math.max(entrancePos.y, bedroomPos.y);
      if (partPos.x >= minX - 20 && partPos.x <= maxX + 20 && partPos.y >= minY - 20 && partPos.y <= maxY + 20) {
        hasPartitionInBetween = true;
      }
    }

    if (!hasPartitionInBetween) {
      if (distEntranceBed < 180) {
        issues.push({
          id: 'privacy-entrance-bedroom-close',
          type: 'error',
          category: 'privacy',
          title: '개인 침실 공간 직접 노출',
          desc: '침실 공간이 현관 입구 정면에 위치하여 외부 방문자에게 주거 생활 공간이 노출됩니다.',
          affectedIds: [entrance.id, bedroom.id],
          recommendation: '침실 위치를 안쪽으로 옮기거나 중문/파티션 공간을 현관 앞에 신설하세요.',
        });
        privacyDeductions += 35;
      } else if (distEntranceBed < 270 && Math.abs(entrancePos.x - bedroomPos.x) < 90) {
        issues.push({
          id: 'privacy-entrance-bedroom-sightline',
          type: 'warning',
          category: 'privacy',
          title: '현관-침실 직접 시선 관통',
          desc: '현관문 개폐 시 침실 내부가 일직선 시선에 들어오는 평면 레이아웃입니다.',
          affectedIds: [entrance.id, bedroom.id],
          recommendation: '침실 출입구 방향을 우회시키거나 보조 가림막 벽체를 고려하세요.',
        });
        privacyDeductions += 20;
      }
    }
  }

  // 3. Kitchen & Bedroom Noise/Odor Interference (부엌-침실 소음 및 냄새 충돌)
  if (bedroom && kitchen) {
    const bedroomPos = getItemCenter(bedroom);
    const kitchenPos = getItemCenter(kitchen);
    const distBedKitchen = getDistance(bedroomPos, kitchenPos);

    if (distBedKitchen < 140) {
      issues.push({
        id: 'noise-bedroom-kitchen-critical',
        type: 'error',
        category: 'noise',
        title: '가사(부엌) - 개인(침실) 소음 충돌',
        desc: '부엌/주방 공간과 침실 공간이 직접 접하여 조리 소음 및 배기 냄새가 휴식 공간에 직접 침투합니다.',
        affectedIds: [kitchen.id, bedroom.id],
        recommendation: '부엌 공간과 침실 공간 사이에 거실이나 복도 완충 지대를 두세요.',
      });
      noiseDeductions += 35;
    } else if (distBedKitchen < 210) {
      issues.push({
        id: 'noise-bedroom-kitchen-warning',
        type: 'warning',
        category: 'noise',
        title: '주방 가사 소음 간섭',
        desc: '주방 공간과 침실 공간이 인접하여 심야 주방 이용 시 소음 전달 가능성이 있습니다.',
        affectedIds: [kitchen.id, bedroom.id],
        recommendation: '주방과 침실 사이에 수납 공간(드레스룸/팬트리)을 벽 완충재로 배치하세요.',
      });
      noiseDeductions += 15;
    }
  }

  // Study & Kitchen Interference
  if (study && kitchen) {
    const studyPos = getItemCenter(study);
    const kitchenPos = getItemCenter(kitchen);
    if (getDistance(studyPos, kitchenPos) < 130) {
      issues.push({
        id: 'noise-study-kitchen',
        type: 'warning',
        category: 'noise',
        title: '서재 집중도 저하 공간',
        desc: '서재/작업실 공간이 부엌과 가깝게 맞닿아 주방 작업 소음으로 집중력이 저하될 수 있습니다.',
        affectedIds: [study.id, kitchen.id],
        recommendation: '서재 공간을 조용한 개인 공간 영역에 밀접하게 재배치하세요.',
      });
      noiseDeductions += 15;
    }
  }

  // 4. Nighttime Bath Circulation (야간 위생 공간 이동 동선)
  if (bedroom && bath) {
    const bedroomPos = getItemCenter(bedroom);
    const bathPos = getItemCenter(bath);
    const distBedBath = getDistance(bedroomPos, bathPos);

    if (distBedBath > 300) {
      issues.push({
        id: 'circulation-bedroom-bath-far',
        type: 'warning',
        category: 'circulation',
        title: '침실 ↔ 욕실 야간 동선과다',
        desc: '침실 공간에서 욕실/화장실 공간까지의 거리가 멀어 야간 이동 동선이 길고 불편합니다.',
        affectedIds: [bedroom.id, bath.id],
        recommendation: '욕실 공간을 침실 또는 서재 등 주요 개인 공간과 가까운 동선 상에 위치시키세요.',
      });
      circulationDeductions += 20;
    }
  }

  // 5. Entrance Door Access & Passage Clearance (현관 진출입 동선)
  if (entrance) {
    const entrancePos = getItemCenter(entrance);
    const nearbySpaces = items.filter((i) => i.id !== entrance.id);
    for (const space of nearbySpaces) {
      const spacePos = getItemCenter(space);
      if (getDistance(entrancePos, spacePos) < 70) {
        issues.push({
          id: `entrance-blocked-${space.id}`,
          type: 'error',
          category: 'ergonomics',
          title: '현관 진출입 공간 통로 압박',
          desc: `'${space.name}' 공간이 현관 입구 진출입구 구역을 직접 차단하고 있습니다.`,
          affectedIds: [entrance.id, space.id],
          recommendation: '현관 신발장 및 진출입 전용 통로 공간을 확보하세요.',
        });
        ergonomicsDeductions += 20;
      }
    }
  }

  // Check custom circulation paths
  paths.forEach((path) => {
    const fromItem = items.find((i) => i.id === path.from);
    const toItem = items.find((i) => i.id === path.to);
    if (fromItem && toItem) {
      const p1 = getItemCenter(fromItem);
      const p2 = getItemCenter(toItem);
      const len = getDistance(p1, p2);

      if (len > 390) {
        issues.push({
          id: `path-long-${path.id}`,
          type: 'info',
          category: 'circulation',
          title: `'${path.label}' 공간 연결 우회`,
          desc: `'${fromItem.name}' ↔ '${toItem.name}' 공간 연결 동선 거리가 길어 동선 에너지가 낭비됩니다 (${Math.round(len)}px).`,
          affectedIds: [fromItem.id, toItem.id],
          recommendation: '연관성이 높은 두 공간을 인접하게 재배치하세요.',
        });
        circulationDeductions += 10;
      }
    }
  });

  // Calculate scores
  const privacyScore = Math.max(0, Math.min(100, 100 - privacyDeductions));
  const noiseScore = Math.max(0, Math.min(100, 100 - noiseDeductions));
  const circulationScore = Math.max(0, Math.min(100, 100 - circulationDeductions));
  const ergonomicsScore = Math.max(0, Math.min(100, 100 - ergonomicsDeductions));

  const totalScore = Math.round(
    privacyScore * 0.25 + noiseScore * 0.25 + circulationScore * 0.25 + ergonomicsScore * 0.25
  );

  const scores: ScoreBreakdown = {
    totalScore,
    privacyScore,
    noiseScore,
    circulationScore,
    ergonomicsScore,
  };

  return { issues, scores };
}

export function getScoreGrade(score: number): { grade: string; colorClass: string; label: string } {
  if (score >= 90) return { grade: 'S', colorClass: 'text-emerald-400 bg-emerald-950/60 border-emerald-500', label: '완벽한 공간 조닝' };
  if (score >= 80) return { grade: 'A', colorClass: 'text-indigo-400 bg-indigo-950/60 border-indigo-500', label: '우수한 공간 배치' };
  if (score >= 70) return { grade: 'B', colorClass: 'text-amber-400 bg-amber-950/60 border-amber-500', label: '보통 평면 구조' };
  if (score >= 60) return { grade: 'C', colorClass: 'text-orange-400 bg-orange-950/60 border-orange-500', label: '개선 필요' };
  return { grade: 'F', colorClass: 'text-rose-400 bg-rose-950/60 border-rose-500', label: '평면 구조 재설계' };
}

export function generateAutoPathsForNewItem(
  newItem: FurnitureItem,
  existingItems: FurnitureItem[]
): CirculationPath[] {
  if (!existingItems || existingItems.length === 0) return [];

  const newPaths: CirculationPath[] = [];

  const living = existingItems.find((i) => i.id === 'living' || i.name.includes('거실') || i.zone === 'COMMON');
  const entrance = existingItems.find((i) => i.id === 'entrance' || i.name.includes('현관'));
  const bath = existingItems.find((i) => i.id === 'bath' || i.name.includes('욕실') || i.name.includes('화장실') || i.zone === 'SANITARY');
  const kitchen = existingItems.find((i) => i.id === 'kitchen' || i.name.includes('부엌') || i.name.includes('주방') || i.zone === 'WORK');

  const addPath = (target: FurnitureItem, label: string, type: 'primary' | 'work' | 'personal' | 'common') => {
    newPaths.push({
      id: `auto-path-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      from: newItem.id,
      to: target.id,
      label,
      type,
    });
  };

  const mainHub = living || entrance || existingItems[0];
  const shortName = newItem.name.split(' ')[0].split('(')[0];

  if (newItem.zone === 'PERSONAL') {
    if (mainHub && mainHub.id !== newItem.id) {
      addPath(mainHub, `${shortName}-공동 이동 동선`, 'primary');
    }
    if (bath && bath.id !== newItem.id) {
      addPath(bath, `${shortName}-위생 동선`, 'personal');
    }
  } else if (newItem.zone === 'WORK') {
    if (mainHub && mainHub.id !== newItem.id) {
      addPath(mainHub, `${shortName}-거실 가사 동선`, 'work');
    }
    if (kitchen && kitchen.id !== newItem.id && mainHub?.id !== kitchen.id) {
      addPath(kitchen, `주방 가사 연계 동선`, 'work');
    }
  } else if (newItem.zone === 'SANITARY') {
    const bedroom = existingItems.find((i) => i.zone === 'PERSONAL');
    if (bedroom && bedroom.id !== newItem.id) {
      addPath(bedroom, `수면-위생 동선`, 'personal');
    } else if (mainHub && mainHub.id !== newItem.id) {
      addPath(mainHub, `위생-공동 이동 동선`, 'primary');
    }
  } else if (newItem.zone === 'STORAGE') {
    if (mainHub && mainHub.id !== newItem.id) {
      addPath(mainHub, `수납-생활 동선`, 'primary');
    }
  } else {
    if (mainHub && mainHub.id !== newItem.id) {
      addPath(mainHub, `${shortName}-통행 동선`, 'primary');
    }
  }

  // Fallback: If no paths generated, link to nearest existing item
  if (newPaths.length === 0 && existingItems.length > 0) {
    const centerNew = getItemCenter(newItem);
    let nearest = existingItems[0];
    let minDist = getDistance(centerNew, getItemCenter(nearest));

    for (const item of existingItems) {
      const dist = getDistance(centerNew, getItemCenter(item));
      if (dist < minDist) {
        minDist = dist;
        nearest = item;
      }
    }

    const nearestShort = nearest.name.split(' ')[0].split('(')[0];
    addPath(nearest, `${shortName} ↔ ${nearestShort} 동선`, 'primary');
  }

  return newPaths;
}

