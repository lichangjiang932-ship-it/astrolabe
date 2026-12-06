import { PLANETS } from '../constants';
import type { Aspect, AspectBody, NatalChart, PlanetId, TransitChart } from '../types';
import { computePlanetPositions } from '../astro/ephemeris';
import { computeAspects } from '../astro/aspects';
import { houseOf } from '../astro/houses';

const PLANET_NAME = new Map<AspectBody, string>(PLANETS.map((p) => [p.id, p.name]));

export interface TransitOptions {
  includeMinorAspects?: boolean;
  orbs?: Record<string, number>;
}

/**
 * 计算行运盘：某个时刻的行运星体位置，以及行运星与本命盘的相位。
 *
 * @param natal 本命盘
 * @param at 行运时刻（UTC）
 */
export function computeTransitChart(
  natal: NatalChart,
  at: Date,
  options: TransitOptions = {},
): TransitChart {
  const transiting = computePlanetPositions(at);

  const natalBodies = [
    ...natal.planets.map((p) => ({ id: p.id, longitude: p.longitude })),
    { id: 'ascendant' as const, longitude: natal.angles.ascendant },
    { id: 'midheaven' as const, longitude: natal.angles.midheaven },
  ];

  const aspects: Aspect[] = [];
  const aspectOptions = { includeMinor: options.includeMinorAspects, orbs: options.orbs };
  for (const transitingPlanet of transiting) {
    for (const natalBody of natalBodies) {
      // 第一项是移动的行运星，第二项是固定的本命星或轴点；两者可以同名。
      aspects.push(...computeAspects([transitingPlanet, natalBody], aspectOptions));
    }
  }

  // 汇总到本命星体的变化提示
  const highlights: TransitChart['highlights'] = [];
  for (const { planet } of natal.placements) {
    const natalName = PLANET_NAME.get(planet) ?? planet;
    const hits: string[] = [];
    for (const aspect of aspects) {
      if (aspect.to === planet) {
        hits.push(`${PLANET_NAME.get(aspect.from) ?? aspect.from}${aspect.name}本命${natalName}`);
      }
    }
    if (hits.length > 0) highlights.push({ planet, text: hits.join('、') });
  }

  return { date: at, planets: transiting, aspects, highlights };
}

/** 行运星体当前落在本命盘的哪一宫。 */
export function transitHouseOf(transit: TransitChart, natal: NatalChart, planet: PlanetId): number {
  const position = transit.planets.find((p) => p.id === planet);
  if (!position) return 0;
  return houseOf(position.longitude, natal.cusps);
}
