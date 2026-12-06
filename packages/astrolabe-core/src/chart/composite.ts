import { PLANETS, SIGNS } from '../constants';
import type { Aspect, NatalChart, PlanetId } from '../types';
import { computeAspects } from '../astro/aspects';
import { angleDistance, norm360, signOf, splitDegree } from '../utils/angles';
import { computeSynastry } from './synastry';

/** 一颗中点星体：双方同名星体的黄经中点。 */
export interface CompositePoint {
  id: PlanetId;
  /** 中点黄经（度） */
  longitude: number;
  /** 双方黄经（便于核对） */
  a: number;
  b: number;
  /** 双方黄经差（取短弧，度） */
  separation: number;
}

export interface CompositeChart {
  a: NatalChart;
  b: NatalChart;
  /** 中点星体 */
  points: CompositePoint[];
  /** 中点上升点与天顶点 */
  angles: { ascendant: number; midheaven: number };
  /** 中点盘内部的相位 */
  aspects: Aspect[];
  /** 关系评分（0-100）与分项 */
  score: RelationshipScore;
}

export interface RelationshipScore {
  /** 总分 0-100 */
  total: number;
  /** 分项 */
  parts: { label: string; value: number; detail: string }[];
  /** 一句话结论 */
  verdict: string;
}

export interface CompositeOptions {
  includeMinorAspects?: boolean;
  orbs?: Record<string, number>;
  /** 可复用按同一设置算出的交叉相位（包含轴点），避免重复排盘。 */
  crossAspects?: readonly Aspect[];
}

/** 沿短弧取中点。正好相隔 180° 时两弧等长，约定取较小黄经至较大黄经一侧。 */
function midpoint(a: number, b: number): number {
  const first = norm360(a);
  const second = norm360(b);
  return norm360((first + second + (Math.abs(first - second) > 180 ? 360 : 0)) / 2);
}

/**
 * 关系评分（0-100）。
 *
 * 做法参考 Kerykeion 的合盘评分思路：按相位性质加权计分，
 * 重点看日月（情感与自我）与金火（吸引与行动），并按容许度衰减。
 * 这是象征性的参考分，不是「合不合适」的结论。
 */
export function computeRelationshipScore(aspects: readonly Aspect[]): RelationshipScore {
  const weights: Record<string, number> = {
    sun: 3,
    moon: 3,
    venus: 2.5,
    mars: 2,
    mercury: 1.5,
    jupiter: 1.5,
    saturn: 1.5,
    ascendant: 1.5,
    midheaven: 1,
    uranus: 0.8,
    neptune: 0.8,
    pluto: 0.8,
  };
  /** 相位性质得分：和谐相位加分、紧张相位扣分、合相略加分 */
  const natureScore: Record<string, number> = {
    conjunction: 0.35,
    sextile: 0.7,
    trine: 1,
    square: -0.6,
    opposition: -0.35,
    semisextile: 0.3,
    semisquare: -0.3,
    quincunx: -0.25,
  };

  let positive = 0;
  let negative = 0;
  let totalWeight = 0;
  const parts: { label: string; value: number; detail: string }[] = [];

  for (const aspect of aspects) {
    const wFrom = weights[String(aspect.from)] ?? 1;
    const wTo = weights[String(aspect.to)] ?? 1;
    const weight = (wFrom + wTo) / 2;
    const nature = natureScore[aspect.aspect] ?? 0;
    // 容许度衰减：越紧密贡献越大
    const tightness = Math.max(0, 1 - aspect.orb / 8);
    const contribution = weight * nature * (0.35 + 0.65 * tightness);
    totalWeight += weight;
    if (contribution > 0) positive += contribution;
    else negative -= contribution;
  }

  // 用全部相位的权重归一化，避免只有紧张相位时分母骤降。没有相位记为中性。
  const total = Math.round(50 + 50 * (totalWeight ? (positive - negative) / totalWeight : 0));

  const luminary = aspects.filter(
    (x) => ['sun', 'moon'].includes(String(x.from)) && ['sun', 'moon'].includes(String(x.to)),
  );
  const luminaryPositive = luminary.filter((x) => (natureScore[x.aspect] ?? 0) > 0).length;
  parts.push({
    label: '日月互动',
    value: luminary.length === 0 ? 50 : Math.round((luminaryPositive / luminary.length) * 100),
    detail:
      luminary.length === 0
        ? '双方日月之间没有相位'
        : `${luminary.length} 个日月相位，其中 ${luminaryPositive} 个和谐`,
  });

  const attraction = aspects.filter(
    (x) =>
      ['venus', 'mars'].includes(String(x.from)) || ['venus', 'mars'].includes(String(x.to)),
  );
  const attractionPositive = attraction.filter((x) => (natureScore[x.aspect] ?? 0) > 0).length;
  parts.push({
    label: '吸引与情感',
    value: attraction.length === 0 ? 50 : Math.round((attractionPositive / attraction.length) * 100),
    detail:
      attraction.length === 0
        ? '没有涉及金星或火星的交叉相位'
        : `${attraction.length} 个涉及金火的相位，其中 ${attractionPositive} 个和谐`,
  });

  parts.push({
    label: '整体相位',
    value: total,
    detail: `共 ${aspects.length} 个交叉相位，和谐成分 ${positive.toFixed(1)}、紧张成分 ${negative.toFixed(1)}`,
  });

  const verdict =
    aspects.length === 0
      ? '当前设置下没有交叉相位，50 仅为中性基准。'
      : total >= 60
        ? '按本项目的权重，和谐相位成分偏多。'
        : total <= 40
          ? '按本项目的权重，紧张相位成分偏多。'
          : '按本项目的权重，和谐与紧张成分没有明显偏向。';

  return { total, parts, verdict };
}

/**
 * 合盘中点盘（composite chart）。
 *
 * 取双方同名星体黄经的短弧中点，得到一张「关系本身」的盘；
 * 中点盘的上升点取双方上升点的中点。中点盘只做本命式的相位分析，
 * 不涉及宫位（关系没有「出生地」）。
 */
export function computeComposite(
  a: NatalChart,
  b: NatalChart,
  options: CompositeOptions = {},
): CompositeChart {
  const byIdB = new Map(b.planets.map((p) => [p.id, p]));
  const points: CompositePoint[] = [];

  for (const pa of a.planets) {
    const pb = byIdB.get(pa.id);
    if (!pb) continue;
    const separation = angleDistance(pa.longitude, pb.longitude);
    points.push({
      id: pa.id,
      longitude: midpoint(pa.longitude, pb.longitude),
      a: pa.longitude,
      b: pb.longitude,
      separation,
    });
  }

  const angles = {
    ascendant: midpoint(a.angles.ascendant, b.angles.ascendant),
    midheaven: midpoint(a.angles.midheaven, b.angles.midheaven),
  };

  // 中点盘内部相位：把中点星体当作一张普通盘来算
  const bodies = points.map((p) => ({ id: p.id, longitude: p.longitude, speed: 0 }));
  const aspects = computeAspects(bodies, {
    includeMinor: options.includeMinorAspects,
    orbs: options.orbs,
  });

  // 评分的输入与合盘互动的交叉相位表一致；不使用中点盘的内部相位。
  const cross = options.crossAspects ?? computeSynastry(a, b, options).aspects;

  return {
    a,
    b,
    points,
    angles,
    aspects,
    score: computeRelationshipScore(cross),
  };
}

/** 中点星体的名称与星座，便于界面展示。 */
export function describeCompositePoint(point: CompositePoint): {
  name: string;
  symbol: string;
  sign: string;
  signSymbol: string;
  degree: number;
  minute: number;
} {
  const planet = PLANETS.find((p) => p.id === point.id);
  const sign = SIGNS[signOf(point.longitude)];
  const { degree, minute } = splitDegree(point.longitude);
  return {
    name: planet?.name ?? point.id,
    symbol: planet?.symbol ?? '?',
    sign: sign.name,
    signSymbol: sign.symbol,
    degree,
    minute,
  };
}

/** 中点盘相位端点的名称。 */
export function compositeAspectLabel(aspect: Aspect): string {
  const name = (id: string) => PLANETS.find((p) => p.id === id)?.name ?? id;
  return `${name(String(aspect.from))}${aspect.name}${name(String(aspect.to))}`;
}
