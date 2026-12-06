import { describe, expect, it } from 'vitest';
import { calc, calc_ut, constants, sidtime } from 'sweph';
import { computeObliquity, computePlanetPositions, computeRamc, toJulianDay, toJulianDayTT } from '../src/astro/ephemeris';
import { norm180, signOf } from '../src/utils/angles';
import { swephLongitude, type SwephInstant } from './sweph-ref';

const INSTANTS: SwephInstant[] = [
  { year: 1990, month: 5, day: 15, hour: 12, minute: 0, latitude: 39.9042, longitude: 116.4074 },
  { year: 1975, month: 3, day: 3, hour: 6, minute: 30, latitude: 51.5074, longitude: -0.1278 },
  { year: 2000, month: 12, day: 25, hour: 18, minute: 45, latitude: -33.8688, longitude: 151.2093 },
  { year: 1969, month: 7, day: 20, hour: 20, minute: 10, latitude: 40.7128, longitude: -74.006 },
  { year: 2024, month: 2, day: 29, hour: 13, minute: 22, latitude: 31.2304, longitude: 121.4737 },
];

const PLANETS = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];

/** 允许的最大偏差（度）。1 角分 = 0.0167°。 */
const TOLERANCE = 0.02;

describe('星体位置与 Swiss Ephemeris 对照', () => {
  it.each(INSTANTS)('应与 Swiss Ephemeris 一致：%o', (instant) => {
    const utc = new Date(
      Date.UTC(instant.year, instant.month - 1, instant.day, instant.hour, instant.minute, 0),
    );
    const positions = computePlanetPositions(utc);

    for (const planet of PLANETS) {
      const mine = positions.find((p) => p.id === planet);
      expect(mine, `缺少 ${planet}`).toBeDefined();
      const reference = swephLongitude(instant, planet);
      const diff = Math.abs(norm180((mine as { longitude: number }).longitude - reference));
      expect(diff, `${planet} 偏差 ${(diff * 60).toFixed(3)} 角分`).toBeLessThan(TOLERANCE);
    }
  });

  it('儒略日应与标准一致', () => {
    expect(toJulianDay(new Date(Date.UTC(2000, 0, 1, 12, 0, 0)))).toBeCloseTo(2451545.0, 6);
  });

  it.each(INSTANTS)('当日真黄赤交角应与 Swiss Ephemeris 一致到 1 角秒：%o', (instant) => {
    const utc = new Date(Date.UTC(instant.year, instant.month - 1, instant.day, instant.hour, instant.minute));
    const jdTT = toJulianDayTT(utc);
    const reference = calc(jdTT, constants.SE_ECL_NUT, constants.SEFLG_MOSEPH);
    expect(reference.flag, reference.error).toBeGreaterThanOrEqual(0);
    expect(Math.abs(computeObliquity(jdTT) - reference.data[0])).toBeLessThan(1 / 3600);
  });

  it.each(INSTANTS)('地方视恒星时应与 Swiss Ephemeris 一致：%o', (instant) => {
    const utc = new Date(Date.UTC(instant.year, instant.month - 1, instant.day, instant.hour, instant.minute));
    const reference = sidtime(toJulianDay(utc)) * 15 + instant.longitude;
    expect(Math.abs(norm180(computeRamc(utc, instant.longitude) - reference))).toBeLessThan(0.001);
  });

  it('将极小负角归一化时不会得到无效的星座序号', () => {
    expect(signOf(-Number.EPSILON)).toBe(0);
  });

  it('应能识别逆行', () => {
    const utc = new Date(Date.UTC(2023, 0, 15, 0, 0, 0));
    const positions = computePlanetPositions(utc);
    const mercury = positions.find((p) => p.id === 'mercury');
    expect(mercury?.retrograde).toBe(true);
    const sun = positions.find((p) => p.id === 'sun');
    expect(sun?.retrograde).toBe(false);
  });

  it.each([
    ['2024-01-02T03:06:00Z', true],
    ['2024-01-02T03:10:00Z', false],
    ['2024-11-26T02:38:00Z', false],
    ['2024-11-26T02:46:00Z', true],
  ])('水星留站附近 %s 应与 Swiss Ephemeris 的瞬时行速同号', (iso, retrograde) => {
    const date = new Date(iso);
    const reference = calc_ut(toJulianDay(date), constants.SE_MERCURY, constants.SEFLG_MOSEPH | constants.SEFLG_SPEED);
    expect(reference.data[3] < 0).toBe(retrograde);
    const mercury = computePlanetPositions(date).find((planet) => planet.id === 'mercury')!;
    expect(mercury.retrograde).toBe(retrograde);
  });
});
