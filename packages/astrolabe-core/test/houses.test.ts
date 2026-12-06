import { describe, expect, it } from 'vitest';
import { constants, houses_armc_ex2 } from 'sweph';
import { computeHouses, houseOf } from '../src/astro/houses';
import { computeObliquity, computePoints, computeRamc, toJulianDayTT } from '../src/astro/ephemeris';
import { computeNatalChart } from '../src/chart/natal';
import { norm180, norm360 } from '../src/utils/angles';
import { swephHouses, swephPlacidus, SWEPH_HOUSE_SYSTEMS, type SwephInstant } from './sweph-ref';

const INSTANTS: SwephInstant[] = [
  { year: 1990, month: 5, day: 15, hour: 3, minute: 0, latitude: 39.9042, longitude: 116.4074 },
  { year: 1975, month: 3, day: 3, hour: 6, minute: 30, latitude: 51.5074, longitude: -0.1278 },
  { year: 2000, month: 12, day: 25, hour: 18, minute: 45, latitude: -33.8688, longitude: 151.2093 },
  { year: 1969, month: 7, day: 20, hour: 20, minute: 10, latitude: 40.7128, longitude: -74.006 },
  { year: 1988, month: 11, day: 8, hour: 3, minute: 5, latitude: 64.1466, longitude: -21.9426 },
  { year: 1955, month: 9, day: 30, hour: 14, minute: 22, latitude: 1.3521, longitude: 103.8198 },
  { year: 2024, month: 4, day: 9, hour: 8, minute: 30, latitude: -54.8019, longitude: -68.303, },
];

const TOLERANCE = 0.02;

function compute(instant: SwephInstant) {
  const utc = new Date(
    Date.UTC(instant.year, instant.month - 1, instant.day, instant.hour, instant.minute, 0),
  );
  const obliquity = computeObliquity(toJulianDayTT(utc));
  const ramc = computeRamc(utc, instant.longitude);
  return computeHouses({
    ramc,
    latitude: instant.latitude,
    obliquity,
    system: 'placidus',
  });
}

describe('Placidus 宫位与 Swiss Ephemeris 对照', () => {
  it.each(INSTANTS)('十二宫宫头应一致：%o', (instant) => {
    const mine = compute(instant);
    const reference = swephPlacidus(instant);

    expect(Math.abs(norm180(mine.ascendant - reference.ascendant))).toBeLessThan(TOLERANCE);
    expect(Math.abs(norm180(mine.midheaven - reference.midheaven))).toBeLessThan(TOLERANCE);

    for (let i = 0; i < 12; i++) {
      const diff = Math.abs(norm180(mine.cusps[i] - reference.cusps[i]));
      expect(diff, `第 ${i + 1} 宫偏差 ${(diff * 60).toFixed(2)} 角分`).toBeLessThan(TOLERANCE);
    }
  });

  it('对宫宫头应相差 180 度', () => {
    const mine = compute(INSTANTS[0]);
    for (let i = 0; i < 6; i++) {
      const diff = Math.abs(norm180(mine.cusps[i + 6] - mine.cusps[i] - 180));
      expect(diff).toBeLessThan(1e-6);
    }
  });

  it('北京出生盘的上升点与天顶点应与 Swiss Ephemeris 一致', () => {
    const { latitude, longitude } = INSTANTS[0];
    const chart = computeNatalChart({
      date: '1990-05-15', time: '03:00', latitude, longitude, timezone: 'UTC',
    });
    const reference = swephPlacidus(INSTANTS[0]);
    expect(Math.abs(norm180(chart.angles.ascendant - reference.ascendant))).toBeLessThan(TOLERANCE);
    expect(Math.abs(norm180(chart.angles.midheaven - reference.midheaven))).toBeLessThan(TOLERANCE);
  });
});

describe('极区处理', () => {
  it.each([
    { obliquity: 23.43, fallback: false },
    { obliquity: 23.44, fallback: true },
    { obliquity: 23.45, fallback: true },
  ])('按当日黄赤交角 $obliquity° 确定 Placidus 极圈边界', ({ obliquity, fallback }) => {
    const ramc = 0;
    const latitude = 66.56;
    const reference = houses_armc_ex2(ramc, latitude, obliquity, 'P');
    const mine = computeHouses({ ramc, latitude, obliquity, system: 'placidus' });
    expect(reference.flag).toBe(fallback ? constants.ERR : constants.OK);
    expect(mine.houseSystem).toBe(fallback ? 'porphyry' : 'placidus');
    if (fallback) {
      expect(reference.error).toContain('polar');
      expect(mine.warnings[0]).toContain('Porphyry');
    } else {
      expect(mine.warnings).toHaveLength(0);
    }
  });

  it('极区退回后仍应与 Swiss Ephemeris 的处理一致', () => {
    const mine = computeNatalChart({
      date: '1990-06-15', time: '12:00', latitude: 70, longitude: -120, timezone: 'UTC',
    }, { houseSystem: 'placidus' });
    const reference = swephPlacidus({
      year: 1990,
      month: 6,
      day: 15,
      hour: 12,
      minute: 0,
      latitude: 70,
      longitude: -120,
    });
    // Swiss Ephemeris 同样会切换到 Porphyry
    expect(reference.note).toContain('polar');
    expect(mine.houseSystem).toBe('porphyry');
    for (let i = 0; i < 12; i++) {
      expect(Math.abs(norm180(mine.cusps[i] - reference.cusps[i]))).toBeLessThan(0.02);
    }
  });

  it.each([
    { latitude: 78, ramc: 240, polar: true },
    { latitude: -75, ramc: 75, polar: true },
    { latitude: 68, ramc: 0, polar: true },
    { latitude: 65, ramc: 270, polar: false }, // 上升点恰位于白羊座 0°
  ])('纬度 $latitude°、RAMC $ramc° 时四种宫位制应与 Swiss Ephemeris 一致', ({ latitude, ramc, polar }) => {
    const obliquity = 23.44;
    const points = computePoints(ramc, obliquity, 0, latitude);
    const pointAsc = points.find(({ id }) => id === 'ascendant')!.longitude;
    const pointMc = points.find(({ id }) => id === 'midheaven')!.longitude;
    for (const system of ['placidus', 'porphyry', 'whole-sign', 'equal'] as const) {
      const reference = houses_armc_ex2(ramc, latitude, obliquity, SWEPH_HOUSE_SYSTEMS[system]);
      const mine = computeHouses({ ramc, latitude, obliquity, system });
      const fallback = system === 'placidus' && polar;
      expect(reference.flag).toBe(fallback ? constants.ERR : constants.OK);
      expect(mine.houseSystem).toBe(fallback ? 'porphyry' : system);
      expect(mine.warnings).toHaveLength(fallback ? 1 : 0);
      const [referenceAsc, referenceMc] = reference.data.points;
      expect(Math.abs(norm180(mine.ascendant - referenceAsc))).toBeLessThan(1e-6);
      expect(Math.abs(norm180(mine.midheaven - referenceMc))).toBeLessThan(1e-6);
      expect(Math.abs(norm180(pointAsc - referenceAsc))).toBeLessThan(1e-6);
      expect(Math.abs(norm180(pointMc - referenceMc))).toBeLessThan(1e-6);

      const spans = mine.cusps.map((cusp, i) => {
        const difference = Math.abs(norm180(cusp - reference.data.houses[i]));
        expect(difference, `${system} 第 ${i + 1} 宫`).toBeLessThan(1e-6);
        return norm360(mine.cusps[(i + 1) % 12] - cusp);
      });
      expect(Math.min(...spans)).toBeGreaterThan(0);
      expect(spans.reduce((total, span) => total + span, 0)).toBeCloseTo(360, 8);
    }
  });

  it.each([
    { latitude: 90, ramc: 0 },
    { latitude: -90, ramc: 0 },
    { latitude: 66.56, ramc: 270 },
    { latitude: -66.56, ramc: 90 },
  ])('纬度 $latitude°、RAMC $ramc° 时不应在升落无定义处给出虚假上升点', ({ latitude, ramc }) => {
    const obliquity = 23.44;
    expect(() => computePoints(ramc, obliquity, 0, latitude)).toThrow(RangeError);
    expect(() => computeHouses({ ramc, latitude, obliquity, system: 'placidus' })).toThrow(RangeError);
  });
});

describe('Porphyry 宫位与 Swiss Ephemeris 对照', () => {
  it.each(INSTANTS)('十二宫宫头应一致：%o', (instant) => {
    const utc = new Date(
      Date.UTC(instant.year, instant.month - 1, instant.day, instant.hour, instant.minute, 0),
    );
    const obliquity = computeObliquity(toJulianDayTT(utc));
    const ramc = computeRamc(utc, instant.longitude);
    const mine = computeHouses({
      ramc,
      latitude: instant.latitude,
      obliquity,
      system: 'porphyry',
    });
    const reference = swephHouses(instant, 'porphyry');

    for (let i = 0; i < 12; i++) {
      const diff = Math.abs(norm180(mine.cusps[i] - reference.cusps[i]));
      expect(diff, `第 ${i + 1} 宫偏差 ${(diff * 3600).toFixed(2)} 角秒`).toBeLessThan(0.02);
    }
  });

  it('每个象限应被三等分', () => {
    const utc = new Date(Date.UTC(1990, 4, 15, 3, 0, 0));
    const obliquity = computeObliquity(toJulianDayTT(utc));
    const ramc = computeRamc(utc, 116.4074);
    const { cusps, ascendant, midheaven } = computeHouses({
      ramc,
      latitude: 39.9042,
      obliquity,
      system: 'porphyry',
    });
    const ic = norm180(cusps[3] - midheaven - 180);
    expect(Math.abs(ic)).toBeLessThan(1e-6);

    const span1 = norm180(cusps[3] - ascendant);
    const span2 = norm180(cusps[6] - cusps[3]);
    const span3 = norm180(cusps[9] - cusps[6]);
    const span4 = norm180(ascendant - cusps[9]);
    // 每个象限内的两个中间宫头应把象限三等分
    expect(Math.abs(norm180(cusps[1] - ascendant) - span1 / 3)).toBeLessThan(1e-6);
    expect(Math.abs(norm180(cusps[2] - cusps[1]) - span1 / 3)).toBeLessThan(1e-6);
    expect(Math.abs(norm180(cusps[4] - cusps[3]) - span2 / 3)).toBeLessThan(1e-6);
    expect(Math.abs(norm180(cusps[5] - cusps[4]) - span2 / 3)).toBeLessThan(1e-6);
    expect(Math.abs(norm180(cusps[7] - cusps[6]) - span3 / 3)).toBeLessThan(1e-6);
    expect(Math.abs(norm180(cusps[8] - cusps[7]) - span3 / 3)).toBeLessThan(1e-6);
    expect(Math.abs(norm180(cusps[10] - cusps[9]) - span4 / 3)).toBeLessThan(1e-6);
    expect(Math.abs(norm180(cusps[11] - cusps[10]) - span4 / 3)).toBeLessThan(1e-6);
  });
});

describe('其他宫位制', () => {
  const instant = INSTANTS[0];

  it('整宫制应从命宫所在星座起算', () => {
    const utc = new Date(Date.UTC(instant.year, instant.month - 1, instant.day, instant.hour, instant.minute));
    const obliquity = computeObliquity(toJulianDayTT(utc));
    const ramc = computeRamc(utc, instant.longitude);
    const whole = computeHouses({ ramc, latitude: instant.latitude, obliquity, system: 'whole-sign' });
    expect(whole.cusps[0] % 30).toBeCloseTo(0, 6);
    for (let i = 0; i < 12; i++) {
      expect(whole.cusps[i]).toBeCloseTo((whole.cusps[0] + i * 30) % 360, 6);
    }
  });

  it('等宫制应从上升点起算', () => {
    const utc = new Date(Date.UTC(instant.year, instant.month - 1, instant.day, instant.hour, instant.minute));
    const obliquity = computeObliquity(toJulianDayTT(utc));
    const ramc = computeRamc(utc, instant.longitude);
    const equal = computeHouses({ ramc, latitude: instant.latitude, obliquity, system: 'equal' });
    for (let i = 0; i < 12; i++) {
      expect(equal.cusps[i]).toBeCloseTo((equal.ascendant + i * 30) % 360, 6);
    }
  });
});

describe('宫位归属', () => {
  it('星体应落在正确的宫', () => {
    const mine = compute(INSTANTS[0]);
    for (let i = 0; i < 12; i++) {
      const cusp = mine.cusps[i];
      const next = mine.cusps[(i + 1) % 12];
      const inside = (next - cusp + 360) % 360;
      const probe = (cusp + inside / 2) % 360;
      expect(houseOf(probe, mine.cusps)).toBe(i + 1);
    }
  });
});
