import { ELEMENT_NAMES, MODALITY_NAMES, PLANETS, SIGNS, type Element, type Modality } from '../constants';
import type { Distribution, NatalChart, PlanetId } from '../types';
import { DEG, RAD, signOf } from '../utils/angles';

/** 统计口径：十星现代盘，或只计日、月、水、金、火、木、土的传统七曜。 */
export type BalanceScope = 'ten' | 'seven';

export const BALANCE_SCOPE_LABELS: Record<BalanceScope, string> = {
  ten: '十星',
  seven: '七曜',
};

const TRADITIONAL_SEVEN: readonly PlanetId[] = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'];

/** 元素 / 模式分布中的一项。 */
export interface BalanceSlice<T extends string> {
  id: T;
  name: string;
  count: number;
  /** 占比（%），保留一位小数；按全体行星数计算。 */
  percent: number;
  /** 在组内的名次（1 为最多；同数并列）。 */
  rank: number;
}

/** 单颗行星的赤纬与出界判定。 */
export interface PlanetDeclination {
  planet: PlanetId;
  name: string;
  /** 赤纬（度），范围 −90…+90，北正南负。 */
  declination: number;
  /** 该盘时刻的黄赤交角（度）。 */
  obliquity: number;
  /** |赤纬| > 黄赤交角即「出界」（out of bounds）。 */
  outOfBounds: boolean;
}

export interface ChartBalance {
  /** 本次统计采用的口径。 */
  scope: BalanceScope;
  /** 参与统计的行星总数（通常为 10：日、月、水、金、火、木、土、天、海、冥）。 */
  total: number;
  elements: BalanceSlice<Element>[];
  modalities: BalanceSlice<Modality>[];
  /** 数量最多的元素；并列时按 火 → 土 → 风 → 水 的顺序取前者。 */
  dominantElement: BalanceSlice<Element>;
  dominantModality: BalanceSlice<Modality>;
  /** 数量为 0 的元素 / 模式。 */
  missingElements: Element[];
  missingModalities: Modality[];
  /** 星体在盘面四个半区的落点计数。 */
  hemispheres: {
    /** 东半球：第 10、11、12、1、2、3 宫（上升侧）。 */
    east: number;
    /** 西半球：第 4、5、6、7、8、9 宫。 */
    west: number;
    /** 地平线上：第 7–12 宫。 */
    above: number;
    /** 地平线下：第 1–6 宫。 */
    below: number;
  };
  /** 十颗行星的赤纬，按 PLANETS 顺序。 */
  declinations: PlanetDeclination[];
  /** 出界的行星（|赤纬| > 黄赤交角）。 */
  outOfBounds: PlanetDeclination[];
}

const ELEMENT_ORDER: readonly Element[] = ['fire', 'earth', 'air', 'water'];
const MODALITY_ORDER: readonly Modality[] = ['cardinal', 'fixed', 'mutable'];

/**
 * 黄道坐标 → 赤纬。
 *
 * sin δ = sin β·cos ε + cos β·sin ε·sin λ
 * （λ 黄经、β 黄纬、ε 黄赤交角，均为度）。
 * 行星的黄纬最大可达 7°（冥王星），忽略黄纬会给月亮带来约 1° 的赤纬误差，
 * 足以把「接近出界」的行星判反，因此这里必须带上黄纬。
 */
export function equatorialDeclination(longitude: number, latitude: number, obliquity: number): number {
  const l = longitude * DEG;
  const b = latitude * DEG;
  const e = obliquity * DEG;
  return Math.asin(Math.sin(b) * Math.cos(e) + Math.cos(b) * Math.sin(e) * Math.sin(l)) * RAD;
}

function slices<T extends string>(
  order: readonly T[],
  names: Record<T, string>,
  counts: Record<T, number>,
  total: number,
): BalanceSlice<T>[] {
  const raw = order.map((id) => ({ id, name: names[id], count: counts[id] }));
  return raw.map((item) => ({
    ...item,
    percent: total > 0 ? Math.round((item.count / total) * 1000) / 10 : 0,
    rank: 1 + raw.filter((other) => other.count > item.count).length,
  }));
}

/**
 * 盘面平衡分析：元素与模式占比、半球分布、赤纬与出界。
 *
 * 默认统计口径与 core 的 distribution 一致（只计十颗行星，不计上升、天顶与交点）；
 * 传入 scope = 'seven' 时只计七曜，重新按所选行星计算元素、模式、半球与赤纬；
 * 半球分布需要宫位落点，只有时间盘才有意义，日期盘的四个计数均为 0。
 */
export function analyzeBalance(chart: NatalChart, scope: BalanceScope = 'ten'): ChartBalance {
  const selected = scope === 'seven'
    ? chart.planets.filter((planet) => TRADITIONAL_SEVEN.includes(planet.id))
    : chart.planets;
  const selectedIds = new Set(selected.map((planet) => planet.id));
  const distribution: Distribution = { fire: 0, earth: 0, air: 0, water: 0, cardinal: 0, fixed: 0, mutable: 0 };
  for (const planet of selected) {
    const sign = SIGNS[signOf(planet.longitude)];
    distribution[sign.element] += 1;
    distribution[sign.modality] += 1;
  }
  const total = selected.length;

  const elements = slices(ELEMENT_ORDER, ELEMENT_NAMES, distribution, total);
  const modalities = slices(MODALITY_ORDER, MODALITY_NAMES, distribution, total);

  const pick = <T extends string>(list: BalanceSlice<T>[]): BalanceSlice<T> =>
    list.reduce((best, item) => (item.count > best.count ? item : best), list[0]);

  const hemispheres = { east: 0, west: 0, above: 0, below: 0 };
  for (const placement of chart.placements ?? []) {
    if (!selectedIds.has(placement.planet)) continue;
    const { house } = placement;
    if (!house || house < 1 || house > 12) continue;
    if (house >= 10 || house <= 3) hemispheres.east += 1;
    else hemispheres.west += 1;
    if (house >= 7) hemispheres.above += 1;
    else hemispheres.below += 1;
  }

  const declinations: PlanetDeclination[] = [];
  for (const planet of selected) {
    const declination = equatorialDeclination(planet.longitude, planet.latitude ?? 0, chart.obliquity);
    const name = PLANETS.find((def) => def.id === planet.id)?.name ?? planet.id;
    declinations.push({
      planet: planet.id,
      name,
      declination,
      obliquity: chart.obliquity,
      // 严格大于：恰好等于黄赤交角的月亮仍视为界内
      outOfBounds: Math.abs(declination) > chart.obliquity + 1e-9,
    });
  }

  return {
    scope,
    total,
    elements,
    modalities,
    dominantElement: pick(elements),
    dominantModality: pick(modalities),
    missingElements: elements.filter((item) => item.count === 0).map((item) => item.id),
    missingModalities: modalities.filter((item) => item.count === 0).map((item) => item.id),
    hemispheres,
    declinations,
    outOfBounds: declinations.filter((item) => item.outOfBounds),
  };
}
