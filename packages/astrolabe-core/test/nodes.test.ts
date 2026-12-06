/**
 * 交点（平交点 / 真交点）与 Swiss Ephemeris 对照。
 */
import { describe, expect, it } from 'vitest';
import { calc, constants, utc_to_jd } from 'sweph';
import { computeNatalChart } from '../src/chart/natal';
import { computeNorthNode, computeTrueNode, toJulianDayTT } from '../src/astro/ephemeris';
import { norm180 } from '../src/utils/angles';

const INSTANTS: [number, number, number, number, number][] = [
  [1990, 5, 15, 3, 0],
  [2000, 12, 25, 18, 45],
  [1975, 3, 3, 6, 30],
  [2024, 2, 29, 13, 22],
];

function swephNode(
  instant: [number, number, number, number, number],
  trueNode: boolean,
): number {
  const [y, m, d, h, mi] = instant;
  const jd = utc_to_jd(y, m, d, h, mi, 0, constants.SE_GREG_CAL);
  const id = trueNode ? constants.SE_TRUE_NODE : constants.SE_MEAN_NODE;
  const result = calc(jd.data[0], id, constants.SEFLG_MOSEPH);
  if (result.flag < 0) throw new Error(String(result.error));
  return result.data[0];
}

describe('平交点与 Swiss Ephemeris 对照', () => {
  it.each(INSTANTS)('应一致：%i-%i-%i', (y, m, d, h, mi) => {
    const instant: [number, number, number, number, number] = [y, m, d, h, mi];
    const date = new Date(Date.UTC(y, m - 1, d, h, mi, 0));
    const mine = computeNorthNode(toJulianDayTT(date));
    const reference = swephNode(instant, false);
    const diff = Math.abs(norm180(mine - reference));
    expect(diff, `偏差 ${(diff * 3600).toFixed(1)} 角秒`).toBeLessThan(0.02);
  });
});

describe('真交点与 Swiss Ephemeris 对照', () => {
  it.each(INSTANTS)('应一致：%i-%i-%i', (y, m, d, h, mi) => {
    const instant: [number, number, number, number, number] = [y, m, d, h, mi];
    const date = new Date(Date.UTC(y, m - 1, d, h, mi, 0));
    const mine = computeTrueNode(date);
    const reference = swephNode(instant, true);
    const diff = Math.abs(norm180(mine - reference));
    expect(diff, `偏差 ${(diff * 3600).toFixed(1)} 角秒`).toBeLessThan(0.02);
  });

  it('真交点与平交点应不同，但差距在合理范围内', () => {
    const date = new Date(Date.UTC(1990, 4, 15, 3, 0, 0));
    const mean = computeNorthNode(toJulianDayTT(date));
    const trueNode = computeTrueNode(date);
    const gap = Math.abs(norm180(trueNode - mean));
    expect(gap).toBeGreaterThan(0.01);
    // 真交点围绕平交点摆动，最大约 1.7°
    expect(gap).toBeLessThan(2.5);
  });
});

describe('盘面中的交点选项', () => {
  const birth = { date: '1990-05-15', time: '12:00', cityId: 'beijing' };

  it('默认使用平交点', () => {
    const chart = computeNatalChart(birth);
    const northNode = chart.points.find((p) => p.id === 'north-node')!;
    const expected = computeNorthNode(toJulianDayTT(chart.birth.utcDate));
    expect(northNode.longitude).toBeCloseTo(expected, 9);
  });

  it('nodeType: true 时使用真交点', () => {
    const chart = computeNatalChart(birth, { nodeType: 'true' });
    const northNode = chart.points.find((p) => p.id === 'north-node')!;
    const expected = computeTrueNode(chart.birth.utcDate);
    expect(northNode.longitude).toBeCloseTo(expected, 9);
  });

  it('南交点应与北交点相差 180 度', () => {
    for (const nodeType of ['mean', 'true'] as const) {
      const chart = computeNatalChart(birth, { nodeType });
      const north = chart.points.find((p) => p.id === 'north-node')!.longitude;
      const south = chart.points.find((p) => p.id === 'south-node')!.longitude;
      expect(Math.abs(norm180(south - north - 180))).toBeLessThan(1e-9);
    }
  });

  it('交点类型不应影响星体与宫位', () => {
    const mean = computeNatalChart(birth, { nodeType: 'mean' });
    const trueChart = computeNatalChart(birth, { nodeType: 'true' });
    expect(trueChart.angles.ascendant).toBeCloseTo(mean.angles.ascendant, 9);
    expect(trueChart.cusps[10]).toBeCloseTo(mean.cusps[10], 9);
    for (let i = 0; i < 10; i++) {
      expect(trueChart.planets[i].longitude).toBeCloseTo(mean.planets[i].longitude, 9);
    }
  });
});
