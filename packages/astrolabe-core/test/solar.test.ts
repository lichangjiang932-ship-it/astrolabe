import { describe, expect, it } from 'vitest';
import {
  SOLAR_THRESHOLDS,
  analyzeSolarConditions,
  classifySolarCondition,
} from '../src/chart/solar';
import { computeNatalChart } from '../src/chart/natal';

describe('日心 / 焦伤 / 日光束下', () => {
  it('阈值边界：17′ 日心、8.5° 焦伤、15° 日光束下', () => {
    expect(SOLAR_THRESHOLDS.cazimi).toBeCloseTo(17 / 60, 12);
    expect(classifySolarCondition(0)).toBe('cazimi');
    expect(classifySolarCondition(17 / 60)).toBe('cazimi');
    expect(classifySolarCondition(17 / 60 + 0.001)).toBe('combust');
    expect(classifySolarCondition(8.5)).toBe('combust');
    expect(classifySolarCondition(8.51)).toBe('under-beams');
    expect(classifySolarCondition(15)).toBe('under-beams');
    expect(classifySolarCondition(15.01)).toBeNull();
    // 跨 0° 时取最短角距
    expect(classifySolarCondition(359.9)).toBe('cazimi');
  });

  it('只列出五颗传统非发光行星，且包含与太阳的角距', () => {
    const chart = computeNatalChart({ date: '1990-05-15', time: '12:00', cityId: 'beijing' });
    const result = analyzeSolarConditions(chart);
    expect(result.map((item) => item.planet)).toEqual(['mercury', 'venus', 'mars', 'jupiter', 'saturn']);
    const sun = chart.planets.find((planet) => planet.id === 'sun')!;
    for (const item of result) {
      const planet = chart.planets.find((p) => p.id === item.planet)!;
      const delta = Math.abs((((planet.longitude - sun.longitude) % 360) + 540) % 360 - 180);
      expect(item.separation).toBeCloseTo(delta, 9);
      expect(item.condition).toBe(classifySolarCondition(delta));
    }
  });
});
