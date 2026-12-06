import { PLANETS } from '../constants';
import type { Aspect, AspectBody, NatalChart, PlanetId } from '../types';
import { computeAspects } from '../astro/aspects';
import { houseOf } from '../astro/houses';

export interface HouseOverlay {
  /** 星体 */
  planet: PlanetId;
  /** 该星体落在对方盘的第几宫 */
  house: number;
  /** 星体在自身盘中的黄经 */
  longitude: number;
}

export interface SynastryChart {
  /** A 方（本命盘 1） */
  a: NatalChart;
  /** B 方（本命盘 2） */
  b: NatalChart;
  /** 交叉相位：A 的星体/轴点 vs B 的星体/轴点 */
  aspects: Aspect[];
  /** A 的星体落在 B 的宫位 */
  aInB: HouseOverlay[];
  /** B 的星体落在 A 的宫位 */
  bInA: HouseOverlay[];
  /** 关系要点摘要 */
  highlights: { title: string; text: string }[];
}

export interface SynastryOptions {
  includeMinorAspects?: boolean;
  orbs?: Record<string, number>;
  /** 交叉相位是否包含上升点与天顶点 */
  includeAngles?: boolean;
}

const NAME = new Map(PLANETS.map((p) => [p.id, p.name]));

function bodyName(id: AspectBody): string {
  switch (id) {
    case 'ascendant':
      return '上升点';
    case 'midheaven':
      return '天顶点';
    default:
      return NAME.get(id as PlanetId) ?? String(id);
  }
}

function bodiesOf(chart: NatalChart, includeAngles: boolean) {
  const list = chart.planets.map((p) => ({
    id: p.id as AspectBody,
    longitude: p.longitude,
    speed: p.speed,
  }));
  if (includeAngles) {
    list.push({
      id: 'ascendant' as AspectBody,
      longitude: chart.angles.ascendant,
      speed: chart.angleSpeeds.ascendant,
    });
    list.push({
      id: 'midheaven' as AspectBody,
      longitude: chart.angles.midheaven,
      speed: chart.angleSpeeds.midheaven,
    });
  }
  return list;
}

/**
 * 合盘（synastry）。
 *
 * 计算两张本命盘之间的交叉相位，以及双方星体落入对方宫位的情况。
 * 交叉相位逐对计算，避免同名星体（双方的太阳等）混淆归属。
 */
export function computeSynastry(
  a: NatalChart,
  b: NatalChart,
  options: SynastryOptions = {},
): SynastryChart {
  const includeAngles = options.includeAngles ?? true;
  const bodiesA = bodiesOf(a, includeAngles);
  const bodiesB = bodiesOf(b, includeAngles);

  const aspects: Aspect[] = [];
  for (const from of bodiesA) {
    for (const to of bodiesB) {
      const hits = computeAspects(
        [
          { id: from.id, longitude: from.longitude, speed: from.speed },
          { id: to.id, longitude: to.longitude, speed: to.speed },
        ],
        { includeMinor: options.includeMinorAspects, orbs: options.orbs },
      );
      for (const hit of hits) {
        aspects.push({ ...hit, from: from.id, to: to.id });
      }
    }
  }
  aspects.sort((x, y) => x.orb - y.orb);

  const aInB: HouseOverlay[] = a.planets.map((planet) => ({
    planet: planet.id,
    house: houseOf(planet.longitude, b.cusps),
    longitude: planet.longitude,
  }));

  const bInA: HouseOverlay[] = b.planets.map((planet) => ({
    planet: planet.id,
    house: houseOf(planet.longitude, a.cusps),
    longitude: planet.longitude,
  }));

  // 关系要点：取最紧密的若干相位 + 双方的日月组合
  const highlights: { title: string; text: string }[] = [];

  const luminaryHits = aspects.filter(
    (aspect) =>
      aspect.from === 'sun' ||
      aspect.to === 'sun' ||
      aspect.from === 'moon' ||
      aspect.to === 'moon',
  );
  if (luminaryHits.length > 0) {
    const top = luminaryHits.slice(0, 3);
    highlights.push({
      title: '日月互动',
      text: top
        .map(
          (aspect) =>
            `${bodyName(aspect.from)}与${bodyName(aspect.to)}${aspect.name}（容许度 ${aspect.orb.toFixed(
              1,
            )}°）`,
        )
        .join('、'),
    });
  }

  const venusMars = aspects.filter(
    (aspect) =>
      ['venus', 'mars'].includes(String(aspect.from)) ||
      ['venus', 'mars'].includes(String(aspect.to)),
  );
  if (venusMars.length > 0) {
    highlights.push({
      title: '情感与吸引',
      text: venusMars
        .slice(0, 3)
        .map(
          (aspect) =>
            `${bodyName(aspect.from)}${aspect.name}${bodyName(aspect.to)}（${aspect.orb.toFixed(1)}°）`,
        )
        .join('、'),
    });
  }

  const overlays = [
    ...aInB.filter((item) => item.house === 1 || item.house === 7),
    ...bInA.filter((item) => item.house === 1 || item.house === 7),
  ];
  if (overlays.length > 0) {
    highlights.push({
      title: '命宫 / 夫妻宫落位',
      text: overlays
        .map((item) => `${bodyName(item.planet)}落对方第 ${item.house} 宫`)
        .join('、'),
    });
  }

  return { a, b, aspects, aInB, bInA, highlights };
}
