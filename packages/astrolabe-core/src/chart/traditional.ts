import { SIGNS } from '../constants';
import type { NatalChart, PlanetId, PlanetPosition } from '../types';
import { houseOf } from '../astro/houses';
import { DEG, RAD, norm360, signOf } from '../utils/angles';

export interface TraditionalLot {
  id: 'fortune' | 'spirit';
  longitude: number;
  /** 星座序号 0–11。 */
  sign: number;
  /** 宫序 1–12。 */
  house: number;
}

export interface TraditionalChartAnalysis {
  sect: 'day' | 'night';
  /** 地心太阳中心的几何地平高度（度），不含折射。 */
  sunAltitude: number;
  ruler: PlanetId;
  /** 从传统命主星起，按实际落座追踪定位星，不重复列出星体。 */
  chain: PlanetId[];
  /** 链尾再次指向的星体；自守护时即为链尾本身。 */
  closesTo: PlanetId;
  lots: TraditionalLot[];
}

function traditionalRulerOf(longitude: number): PlanetId {
  const sign = SIGNS[signOf(longitude)];
  return sign.traditionalRuler ?? sign.ruler;
}

function geometricSolarAltitude(chart: NatalChart, sun: PlanetPosition): number {
  const longitude = sun.longitude * DEG;
  const latitude = sun.latitude * DEG;
  const obliquity = chart.obliquity * DEG;
  const x = Math.cos(latitude) * Math.cos(longitude);
  const y = Math.cos(latitude) * Math.sin(longitude);
  const z = Math.sin(latitude);
  const equatorialY = y * Math.cos(obliquity) - z * Math.sin(obliquity);
  const equatorialZ = y * Math.sin(obliquity) + z * Math.cos(obliquity);
  const rightAscension = Math.atan2(equatorialY, x);
  const declination = Math.atan2(equatorialZ, Math.hypot(x, equatorialY));
  const hourAngle = chart.ramc * DEG - rightAscension;
  const observerLatitude = chart.birth.location.latitude * DEG;
  const sinAltitude = Math.sin(observerLatitude) * Math.sin(declination)
    + Math.cos(observerLatitude) * Math.cos(declination) * Math.cos(hourAngle);
  return Math.asin(Math.max(-1, Math.min(1, sinAltitude))) * RAD;
}

/** 传统命主只采用七曜守护体系，不同于本命盘 chartRuler 所用的现代守护体系。 */
export function analyzeTraditionalChart(chart: NatalChart): TraditionalChartAnalysis | null {
  if (chart.birth.input.timeUnknown) return null;

  const sun = chart.planets.find((planet) => planet.id === 'sun')!;
  const moon = chart.planets.find((planet) => planet.id === 'moon')!;
  const sunAltitude = geometricSolarAltitude(chart, sun);
  // 恰在几何地平线上的太阳归入夜盘。
  const sect = sunAltitude > 0 ? 'day' : 'night';
  const ascendant = chart.angles.ascendant;
  const ruler = traditionalRulerOf(ascendant);
  const chain: PlanetId[] = [];
  let closesTo = ruler;
  while (!chain.includes(closesTo)) {
    chain.push(closesTo);
    const position = chart.planets.find((planet) => planet.id === closesTo)!;
    closesTo = traditionalRulerOf(position.longitude);
  }

  const fortuneOffset = sect === 'day' ? moon.longitude - sun.longitude : sun.longitude - moon.longitude;
  const lotAt = (id: TraditionalLot['id'], offset: number): TraditionalLot => {
    const longitude = norm360(ascendant + offset);
    return { id, longitude, sign: signOf(longitude), house: houseOf(longitude, chart.cusps) };
  };
  const lots = [lotAt('fortune', fortuneOffset), lotAt('spirit', -fortuneOffset)];
  return { sect, sunAltitude, ruler, chain, closesTo, lots };
}
