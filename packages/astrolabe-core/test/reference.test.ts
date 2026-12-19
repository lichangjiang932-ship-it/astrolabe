import { describe, expect, it } from 'vitest';
import { REFERENCE_SAMPLES, verifyKernel } from '../src/reference/verify';

describe('Swiss Ephemeris 基准自检', () => {
  it('样本覆盖 1900–2100 年与南北半球', () => {
    expect(REFERENCE_SAMPLES.length).toBeGreaterThanOrEqual(24);
    const years = REFERENCE_SAMPLES.map((sample) => Number(sample.utc.slice(0, 4)));
    expect(Math.min(...years)).toBeLessThan(1950);
    expect(Math.max(...years)).toBeGreaterThan(2050);
    expect(REFERENCE_SAMPLES.some((sample) => sample.latitude < 0)).toBe(true);
    expect(REFERENCE_SAMPLES.some((sample) => sample.latitude > 0)).toBe(true);
  });

  it('当前内核与基准的偏差全部在阈值内', () => {
    const result = verifyKernel();
    const failed = result.rows.filter((row) => !row.passed);
    expect(failed.map((row) => `${row.label} ${row.maxArcseconds.toFixed(2)}″ > ${row.thresholdArcseconds}″`)).toEqual([]);
    expect(result.passed).toBe(true);
    // 十星与交点的公开口径是 0.02°。
    expect(result.maxArcseconds).toBeLessThanOrEqual(72);
  });
});
