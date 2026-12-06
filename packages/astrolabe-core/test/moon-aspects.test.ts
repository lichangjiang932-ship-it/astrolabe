import { describe, expect, it } from 'vitest';
import { computeAspects } from '../src/astro/aspects';
import { computeMoonPhase } from '../src/astro/moon';
import { computeNatalChart } from '../src/chart/natal';
import { norm180 } from '../src/utils/angles';

const DEG = Math.PI / 180;
/** 恒星日对应的赤经变化率（度/日） */
const SIDEREAL_RATE = 360.9856;

describe('月相', () => {
  it('应覆盖全部 8 个阶段且不越界', () => {
    for (let elongation = 0; elongation < 360; elongation += 1) {
      const phase = computeMoonPhase(0, elongation);
      expect(phase.index).toBeGreaterThanOrEqual(0);
      expect(phase.index).toBeLessThan(8);
      expect(phase.name).toBeTruthy();
      expect(phase.nameEn).toBeTruthy();
      expect(phase.illumination).toBeGreaterThanOrEqual(0);
      expect(phase.illumination).toBeLessThanOrEqual(1);
    }
  });

  it('跨 180° 边界时不应出现负数下标（回归：norm180 会给出负数）', () => {
    // 太阳 0°、月亮 270°：elongation 应为 270°，不是 -90°
    const phase = computeMoonPhase(0, 270);
    expect(phase.elongation).toBeCloseTo(270, 9);
    expect(phase.index).toBe(6);
    expect(phase.name).toBe('下弦月');
  });

  it('新月、弦月与满月的被照亮比例', () => {
    // 日月黄经差 0° → 新月
    expect(computeMoonPhase(0, 0).illumination).toBeCloseTo(0, 9);
    expect(computeMoonPhase(200, 200).illumination).toBeCloseTo(0, 9);
    // 日月黄经差 180° → 满月
    expect(computeMoonPhase(0, 180).illumination).toBeCloseTo(1, 9);
    expect(computeMoonPhase(100, 280).illumination).toBeCloseTo(1, 9);
    // 日月黄经差 90° / 270° → 弦月，被照亮一半
    expect(computeMoonPhase(100, 190).illumination).toBeCloseTo(0.5, 9);
    expect(computeMoonPhase(200, 110).illumination).toBeCloseTo(0.5, 9);
  });

  it('实际星盘应给出合理月相', () => {
    const chart = computeNatalChart({ date: '1990-05-15', time: '12:00', cityId: 'beijing' });
    const sun = chart.planets.find((p) => p.id === 'sun')!;
    const moon = chart.planets.find((p) => p.id === 'moon')!;
    const phase = computeMoonPhase(sun.longitude, moon.longitude);
    expect(phase.elongation).toBeGreaterThanOrEqual(0);
    expect(phase.elongation).toBeLessThan(360);
    expect(phase.name).toBeTruthy();
  });
});

describe('相位的入相位 / 分离判定', () => {
  it('正向与反向的拱相都应判为同一相位', () => {
    const forward = computeAspects([
      { id: 'sun', longitude: 0, speed: 1 },
      { id: 'moon', longitude: 120, speed: 13 },
    ]);
    const backward = computeAspects([
      { id: 'sun', longitude: 0, speed: 1 },
      { id: 'moon', longitude: 240, speed: 13 }, // 即 -120°
    ]);
    expect(forward[0].aspect).toBe('trine');
    expect(backward[0].aspect).toBe('trine');
    expect(forward[0].orb).toBeCloseTo(0, 9);
    expect(backward[0].orb).toBeCloseTo(0, 9);
  });

  it('反向近拱相的入相位判定应正确（回归：旧实现对负向角度算错误差符号）', () => {
    // 月亮在 235°（相对太阳 -125°），精确拱相在 -120°（即 240°）。
    // 月亮比太阳快，正朝 240° 逼近 → 入相位。
    const closing = computeAspects([
      { id: 'sun', longitude: 0, speed: 1 },
      { id: 'moon', longitude: 235, speed: 13 },
    ]);
    expect(closing[0].aspect).toBe('trine');
    expect(closing[0].orb).toBeCloseTo(5, 9);
    expect(closing[0].applying).toBe(true);

    // 正向对应：月亮在 125°，精确拱相在 120°，正在远离 → 分离
    const separating = computeAspects([
      { id: 'sun', longitude: 0, speed: 1 },
      { id: 'moon', longitude: 125, speed: 13 },
    ]);
    expect(separating[0].applying).toBe(false);
  });

  it('刑相与对分相同样适用', () => {
    const square = computeAspects([
      { id: 'sun', longitude: 10, speed: 1 },
      { id: 'mars', longitude: 280, speed: 0.5 }, // 相对 -90°
    ]);
    expect(square[0].aspect).toBe('square');
    expect(square[0].orb).toBeCloseTo(0, 9);

    const opposition = computeAspects([
      { id: 'sun', longitude: 10, speed: 1 },
      { id: 'saturn', longitude: 190, speed: 0.1 },
    ]);
    expect(opposition[0].aspect).toBe('opposition');
    expect(opposition[0].orb).toBeCloseTo(0, 9);
  });

  it('没有行速时应退化为不判定入相位', () => {
    const result = computeAspects([
      { id: 'ascendant', longitude: 0 },
      { id: 'midheaven', longitude: 90 },
    ]);
    expect(result[0].applying).toBe(false);
  });
});

describe('轴点角速度', () => {
  it('天顶点角速度应与解析导数一致（回归：曾偏大 2 倍）', () => {
    const chart = computeNatalChart({ date: '1990-05-15', time: '12:00', cityId: 'beijing' });
    // 由 tan λ = tan α / cos ε 推得 dλ/dα = cos²λ / (cos ε · cos²α)
    const mc = chart.angles.midheaven;
    const ramc = chart.ramc;
    const eps = chart.obliquity;
    const dLambdaDAlpha =
      Math.cos(mc * DEG) ** 2 / (Math.cos(eps * DEG) * Math.cos(ramc * DEG) ** 2);
    const expected = dLambdaDAlpha * SIDEREAL_RATE;

    expect(chart.angleSpeeds.midheaven).toBeCloseTo(expected, 0);
    // 旧实现的 2 倍错误会落在 700+ ，这里明确排除
    expect(Math.abs(chart.angleSpeeds.midheaven - expected)).toBeLessThan(1);
  });

  it('上升点角速度应在合理范围内（回归：曾偏大 2 倍）', () => {
    const chart = computeNatalChart({ date: '1990-05-15', time: '12:00', cityId: 'beijing' });
    // 上升点一天绕行一圈，速率随纬度与上升星座在 150–750 °/日 之间
    expect(chart.angleSpeeds.ascendant).toBeGreaterThan(150);
    expect(chart.angleSpeeds.ascendant).toBeLessThan(750);
  });

  it('上升速度应匹配短时间内由星历得出的变化，而非两小时平均值', () => {
    const before = computeNatalChart({ date: '1990-05-15', time: '11:59:50', cityId: 'beijing' });
    const after = computeNatalChart({ date: '1990-05-15', time: '12:00:10', cityId: 'beijing' });
    const chart = computeNatalChart({ date: '1990-05-15', time: '12:00', cityId: 'beijing' });
    const expected = norm180(after.angles.ascendant - before.angles.ascendant) * 4320;
    expect(chart.angleSpeeds.ascendant).toBeCloseTo(expected, 1);
  });
});
