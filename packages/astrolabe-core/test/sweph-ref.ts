/**
 * Swiss Ephemeris（业界标准）作为测试基准。
 * 使用 Moshier 星历，无需下载星历文件，精度约 1 角秒。
 */
import { calc, constants, houses_ex2, utc_to_jd } from 'sweph';

export const SWEPH_PLANET_IDS: Record<string, number> = {
  sun: constants.SE_SUN,
  moon: constants.SE_MOON,
  mercury: constants.SE_MERCURY,
  venus: constants.SE_VENUS,
  mars: constants.SE_MARS,
  jupiter: constants.SE_JUPITER,
  saturn: constants.SE_SATURN,
  uranus: constants.SE_URANUS,
  neptune: constants.SE_NEPTUNE,
  pluto: constants.SE_PLUTO,
};

export interface SwephInstant {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  latitude: number;
  longitude: number;
}

export function swephLongitude(instant: SwephInstant, planet: string): number {
  const jd = utc_to_jd(
    instant.year,
    instant.month,
    instant.day,
    instant.hour,
    instant.minute,
    0,
    constants.SE_GREG_CAL,
  );
  const flags = constants.SEFLG_MOSEPH | constants.SEFLG_SPEED;
  const result = calc(jd.data[0], SWEPH_PLANET_IDS[planet], flags);
  if (result.flag < 0) throw new Error(String(result.error));
  return result.data[0];
}

export interface SwephHouses {
  cusps: number[];
  ascendant: number;
  midheaven: number;
  armc: number;
  /** Swiss Ephemeris 的提示信息（例如极区时提示已切换到 Porphyry） */
  note?: string;
}

/**
 * 用 Swiss Ephemeris 计算任意 UTC 时刻（精确到秒）的星体黄经。
 *
 * 用于独立校验「太阳返照 / 月亮返照」求出的时刻是否正确：
 * 若本项目算出的返照时刻无误，则该时刻 sweph 给出的黄经应等于本命黄经。
 */
export function swephLongitudeAt(date: Date, planet: string): number {
  const jd = utc_to_jd(
    date.getUTCFullYear(),
    date.getUTCMonth() + 1,
    date.getUTCDate(),
    date.getUTCHours(),
    date.getUTCMinutes(),
    date.getUTCSeconds() + date.getUTCMilliseconds() / 1000,
    constants.SE_GREG_CAL,
  );
  const flags = constants.SEFLG_MOSEPH | constants.SEFLG_SPEED;
  const result = calc(jd.data[0], SWEPH_PLANET_IDS[planet], flags);
  if (result.flag < 0) throw new Error(String(result.error));
  return result.data[0];
}

/** Swiss Ephemeris 宫位制代码映射。 */
export const SWEPH_HOUSE_SYSTEMS: Record<string, string> = {
  placidus: 'P',
  porphyry: 'O',
  'whole-sign': 'W',
  equal: 'E',
};

/**
 * 用 Swiss Ephemeris 计算指定宫位制的十二宫宫头。
 *
 * @param system 本项目的宫位制名
 */
export function swephHouses(instant: SwephInstant, system: string): SwephHouses {
  const code = SWEPH_HOUSE_SYSTEMS[system];
  if (!code) throw new Error(`未映射的宫位制：${system}`);
  const jd = utc_to_jd(
    instant.year,
    instant.month,
    instant.day,
    instant.hour,
    instant.minute,
    0,
    constants.SE_GREG_CAL,
  );
  const result = houses_ex2(jd.data[1], 0, instant.latitude, instant.longitude, code);
  // 极区时 Swiss Ephemeris 自行切换到 Porphyry，并用 error 字段提示（数据仍然有效）
  const note = result.flag !== constants.OK ? String(result.error) : undefined;
  if (result.flag !== constants.OK && !note?.includes('polar')) {
    throw new Error(note);
  }
  return {
    cusps: result.data.houses,
    ascendant: result.data.points[0],
    midheaven: result.data.points[1],
    armc: result.data.points[2],
    note,
  };
}

export function swephPlacidus(instant: SwephInstant): SwephHouses {
  return swephHouses(instant, 'placidus');
}
