import type { HouseSystem } from '../types';
import { DEG, RAD, norm360 } from '../utils/angles';
import { ascendantLongitude, midheavenLongitude } from './ephemeris';

export interface HouseComputation {
  /** 实际采用的宫位制（包括极区退化） */
  houseSystem: HouseSystem;
  /** 十二宫宫头黄经，索引 0 对应第一宫 */
  cusps: number[];
  ascendant: number;
  midheaven: number;
  /** 宫位制退化或近似处理提示 */
  warnings: string[];
}

/** 黄经 -> 赤经（当日真赤道真春分点）。 */
export function eclipticToRa(longitude: number, obliquity: number): number {
  const l = longitude * DEG;
  const e = obliquity * DEG;
  return norm360(Math.atan2(Math.sin(l) * Math.cos(e), Math.cos(l)) * RAD);
}

/** 黄经 -> 赤纬。 */
export function declinationOf(longitude: number, obliquity: number): number {
  const l = longitude * DEG;
  const e = obliquity * DEG;
  return Math.asin(Math.sin(l) * Math.sin(e)) * RAD;
}

/** 赤经 -> 黄经（tan λ = tan α / cos ε）。 */
export function raToEcliptic(ra: number, obliquity: number): number {
  const a = ra * DEG;
  return norm360(Math.atan2(Math.sin(a), Math.cos(a) * Math.cos(obliquity * DEG)) * RAD);
}

/** 从中天到升落点的半昼弧（度）。 */
export function ascensionalDifference(latitude: number, declination: number): number {
  return semiDiurnalArc(-Math.tan(latitude * DEG) * Math.tan(declination * DEG));
}

function semiDiurnalArc(cosHourAngle: number): number {
  return Math.acos(Math.max(-1, Math.min(1, cosHourAngle))) * RAD;
}

/** 在中天东侧（+1）或西侧（−1）求半昼弧指定比例处的黄经。 */
function placidusCusp(
  ramc: number,
  obliquity: number,
  horizonFactor: number,
  direction: 1 | -1,
  fraction: number,
): number {
  // 黄道上 tan δ = tan ε · sin α；极圈外半昼弧随赤经的变化率绝对值小于 1，故根唯一。
  let lo = 0;
  let hi = 180;
  for (let i = 0; i < 48; i++) {
    const arc = (lo + hi) / 2;
    const ra = ramc + direction * arc;
    const semiArc = semiDiurnalArc(-horizonFactor * Math.sin(ra * DEG));
    if (arc < fraction * semiArc) lo = arc;
    else hi = arc;
  }
  return raToEcliptic(ramc + (direction * (lo + hi)) / 2, obliquity);
}

/** 古典的 Porphyry 宫位制（每个象限三等分），作为退化时的兜底。 */
function porphyryCusps(ascendant: number, midheaven: number): number[] {
  const ic = norm360(midheaven + 180);
  const dsc = norm360(ascendant + 180);
  const step = (from: number, to: number, index: number) =>
    norm360(from + (norm360(to - from) * index) / 3);
  return [
    ascendant,
    step(ascendant, ic, 1),
    step(ascendant, ic, 2),
    ic,
    step(ic, dsc, 1),
    step(ic, dsc, 2),
    dsc,
    step(dsc, midheaven, 1),
    step(dsc, midheaven, 2),
    midheaven,
    step(midheaven, ascendant, 1),
    step(midheaven, ascendant, 2),
  ];
}

/**
 * 计算十二宫宫头。
 *
 * - `placidus`：按时间三等分「天底→地平线」与「地平线→天顶」两条路径（西方占星主流）。
 * - `porphyry`：把每个象限三等分（最古老的象限宫位制）。
 * - `whole-sign`：以命宫所在星座为第一宫，整宫制（古典/印度占星常用）。
 * - `equal`：以上升点为起点，每宫 30°。
 */
export function computeHouses(params: {
  ramc: number;
  latitude: number;
  obliquity: number;
  system: HouseSystem;
}): HouseComputation {
  const { ramc, latitude, obliquity, system } = params;
  const ascendant = ascendantLongitude(ramc, obliquity, latitude);
  const midheaven = midheavenLongitude(ramc, obliquity);
  const warnings: string[] = [];

  if (system === 'whole-sign') {
    const start = Math.floor(ascendant / 30);
    const cusps = Array.from({ length: 12 }, (_, i) => norm360((start + i) * 30));
    return { houseSystem: system, cusps, ascendant, midheaven, warnings };
  }

  if (system === 'equal') {
    const cusps = Array.from({ length: 12 }, (_, i) => norm360(ascendant + i * 30));
    return { houseSystem: system, cusps, ascendant, midheaven, warnings };
  }

  if (system === 'porphyry') {
    return { houseSystem: system, cusps: porphyryCusps(ascendant, midheaven), ascendant, midheaven, warnings };
  }

  // 极圈内黄道有永不升起或永不落下的弧段，Placidus 不适用。
  if (Math.abs(latitude) >= 90 - obliquity) {
    warnings.push('出生地点位于极圈内或极圈上，无法使用 Placidus 宫位制，已改用 Porphyry 宫位制');
    return {
      houseSystem: 'porphyry',
      cusps: porphyryCusps(ascendant, midheaven),
      ascendant,
      midheaven,
      warnings,
    };
  }

  const horizonFactor = Math.tan(latitude * DEG) * Math.tan(obliquity * DEG);
  const c8 = placidusCusp(ramc, obliquity, horizonFactor, -1, 2 / 3);
  const c9 = placidusCusp(ramc, obliquity, horizonFactor, -1, 1 / 3);
  const c11 = placidusCusp(ramc, obliquity, horizonFactor, 1, 1 / 3);
  const c12 = placidusCusp(ramc, obliquity, horizonFactor, 1, 2 / 3);

  const cusps: number[] = [
    ascendant,
    norm360(c8 + 180),
    norm360(c9 + 180),
    norm360(midheaven + 180),
    norm360(c11 + 180),
    norm360(c12 + 180),
    norm360(ascendant + 180),
    c8,
    c9,
    midheaven,
    c11,
    c12,
  ];

  return { houseSystem: 'placidus', cusps, ascendant, midheaven, warnings };
}

/** 判断某个黄经落在第几宫（宫头为起点，逆时针递增）。 */
export function houseOf(longitude: number, cusps: number[]): number {
  for (let i = 0; i < 12; i++) {
    const start = cusps[i];
    const end = cusps[(i + 1) % 12];
    const span = norm360(end - start);
    const offset = norm360(longitude - start);
    if (offset < span) return i + 1;
  }
  return 1;
}
