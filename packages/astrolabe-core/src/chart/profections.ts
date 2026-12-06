import { SIGNS } from '../constants';
import type { NatalChart, PlanetId } from '../types';
import { houseOf } from '../astro/houses';
import { norm360, signOf } from '../utils/angles';

export interface Profection {
  /** 年龄（周岁） */
  age: number;
  /** 对应年份 */
  year: number;
  /** 流年命宫所在星座序号 */
  ascendantSign: number;
  /** 流年命宫落入本命第几宫 */
  activatedHouse: number;
  /** 流年命宫守护星 */
  ruler: PlanetId;
  /** 守护星在本命盘中的落位 */
  rulerSign: number;
  rulerHouse: number;
  /** 各星体的流年位置（宫位） */
  planets: { planet: PlanetId; sign: number; house: number }[];
}

/**
 * 年度流年（Profections）。
 *
 * 传统规则：每过一年，流年盘的所有位置沿黄道前进 30°（即一个星座），
 * 命宫因此逐年推进，流年命宫的守护星即当年的「主星」。
 */
export function computeProfections(
  chart: NatalChart,
  options: { fromAge?: number; toAge?: number } = {},
): Profection[] {
  const fromAge = options.fromAge ?? 1;
  const toAge = options.toAge ?? 90;
  const birthYear = Number(chart.birth.input.date.split('-', 1)[0]);
  const natalAscendant = chart.angles.ascendant;

  const result: Profection[] = [];
  for (let age = fromAge; age <= toAge; age++) {
    const shift = 30 * age;
    const profectedAscendant = norm360(natalAscendant + shift);
    const ascendantSign = signOf(profectedAscendant);
    const rulerId = SIGNS[ascendantSign].ruler;

    const rulerPosition = chart.planets.find((p) => p.id === rulerId);
    const rulerLongitude = (rulerPosition?.longitude ?? 0) + shift;

    result.push({
      age,
      year: birthYear + age,
      ascendantSign,
      activatedHouse: houseOf(profectedAscendant, chart.cusps),
      ruler: rulerId,
      rulerSign: signOf(rulerLongitude),
      rulerHouse: houseOf(rulerLongitude, chart.cusps),
      planets: chart.planets.map((planet) => {
        const longitude = norm360(planet.longitude + shift);
        return {
          planet: planet.id,
          sign: signOf(longitude),
          house: houseOf(longitude, chart.cusps),
        };
      }),
    });
  }

  return result;
}
