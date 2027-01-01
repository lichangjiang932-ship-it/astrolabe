import { PLANETS } from '../constants';
import type { NatalChart, PlanetId } from '../types';
import { angleDistance } from '../utils/angles';

/** 传统日心 / 焦伤 / 日光束下状态。 */
export type SolarCondition = 'cazimi' | 'combust' | 'under-beams';

/** 参与判定的五颗传统非发光行星（水、金、火、木、土）。 */
export const SOLAR_CONDITION_BODIES: readonly PlanetId[] = [
  'mercury',
  'venus',
  'mars',
  'jupiter',
  'saturn',
];

/**
 * 判定阈值（与太阳的角距离，单位：度）。
 * 日心 17′、焦伤 8.5°、日光束下 15° 为常见古典取值，不同流派略有出入。
 */
export const SOLAR_THRESHOLDS = {
  /** 17′，即 17 / 60 度。 */
  cazimi: 17 / 60,
  combust: 8.5,
  underBeams: 15,
} as const;

export const SOLAR_CONDITION_LABELS: Record<SolarCondition, string> = {
  cazimi: '日心',
  combust: '焦伤',
  'under-beams': '日光束下',
};

export const SOLAR_CONDITION_HINTS: Record<SolarCondition, string> = {
  cazimi: '与太阳相距 17′ 以内，传统视为「入日心」，是被太阳托举的强旺位置。',
  combust: '与太阳相距 8.5° 以内，传统视为「焦伤」，星体的自主表达容易被太阳的意志盖过。',
  'under-beams': '与太阳相距 15° 以内、已出焦伤，传统视为「日光束下」，力量仍在但尚未完全显形。',
};

export interface PlanetSolarCondition {
  planet: PlanetId;
  name: string;
  /** 与太阳的黄经角距（度），0–180。 */
  separation: number;
  /** 未落入上述区间时为 null（传统称「自由」）。 */
  condition: SolarCondition | null;
}

/** 按角距分类：≤17′ 日心，≤8.5° 焦伤，≤15° 日光束下，其余为 null。 */
export function classifySolarCondition(separation: number): SolarCondition | null {
  // 既接受 0–180 的角距，也容错传入跨 0° 的原始黄经差（如 359.9）。
  const distance = angleDistance(0, separation);
  if (distance <= SOLAR_THRESHOLDS.cazimi + 1e-9) return 'cazimi';
  if (distance <= SOLAR_THRESHOLDS.combust + 1e-9) return 'combust';
  if (distance <= SOLAR_THRESHOLDS.underBeams + 1e-9) return 'under-beams';
  return null;
}

/**
 * 分析五颗传统行星相对太阳的状态。
 *
 * 太阳与月亮不参与（发光体不作焦伤判定），天王、海王、冥王也不在传统七曜口径内。
 */
export function analyzeSolarConditions(chart: NatalChart): PlanetSolarCondition[] {
  const sun = chart.planets.find((planet) => planet.id === 'sun');
  if (!sun) return [];
  return SOLAR_CONDITION_BODIES.flatMap((id) => {
    const planet = chart.planets.find((item) => item.id === id);
    if (!planet) return [];
    const separation = angleDistance(sun.longitude, planet.longitude);
    return [{
      planet: id,
      name: PLANETS.find((def) => def.id === id)?.name ?? id,
      separation,
      condition: classifySolarCondition(separation),
    }];
  });
}
