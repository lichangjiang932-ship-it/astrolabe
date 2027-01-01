import { describe, expect, it } from 'vitest';
import { analyzeBalance, equatorialDeclination } from '../src/chart/balance';
import { computeNatalChart } from '../src/chart/natal';

const EPS = 23.4392911; // J2000 黄赤交角

describe('赤纬换算', () => {
  it('黄纬为 0 时退化为 sin δ = sin ε · sin λ', () => {
    expect(equatorialDeclination(90, 0, EPS)).toBeCloseTo(EPS, 6); // 夏至点
    expect(equatorialDeclination(270, 0, EPS)).toBeCloseTo(-EPS, 6); // 冬至点
    expect(equatorialDeclination(0, 0, EPS)).toBeCloseTo(0, 9);
    expect(equatorialDeclination(180, 0, EPS)).toBeCloseTo(0, 9);
  });

  it('正黄纬抬高赤纬，负黄纬压低赤纬', () => {
    const north = equatorialDeclination(120, 5, EPS);
    const flat = equatorialDeclination(120, 0, EPS);
    const south = equatorialDeclination(120, -5, EPS);
    expect(north).toBeGreaterThan(flat);
    expect(south).toBeLessThan(flat);
    // 反正弦的非线性很小：±5° 黄纬对称抬压，均值仍贴近无纬值
    expect((north + south) / 2).toBeCloseTo(flat, 1);
  });

  it('月亮赤纬的极值可达约 ±28.7°（黄纬 ±5.1° 叠加黄赤交角）', () => {
    expect(equatorialDeclination(90, 5.145, EPS)).toBeCloseTo(28.58, 1);
    expect(equatorialDeclination(270, -5.145, EPS)).toBeCloseTo(-28.58, 1);
  });
});

describe('盘面平衡', () => {
  const chart = computeNatalChart({ date: '1990-05-15', time: '12:00', cityId: 'beijing' });
  const balance = analyzeBalance(chart);

  it('元素与模式的计数、占比与 distribution 一致', () => {
    expect(balance.total).toBe(10);
    const elementSum = balance.elements.reduce((sum, item) => sum + item.count, 0);
    const modalitySum = balance.modalities.reduce((sum, item) => sum + item.count, 0);
    expect(elementSum).toBe(10);
    expect(modalitySum).toBe(10);
    for (const item of balance.elements) {
      expect(item.count).toBe(chart.distribution[item.id]);
      expect(item.percent).toBeCloseTo(item.count * 10, 5);
    }
    expect(balance.elements.reduce((sum, item) => sum + item.percent, 0)).toBeCloseTo(100, 5);
    expect(balance.modalities.reduce((sum, item) => sum + item.percent, 0)).toBeCloseTo(100, 5);
    expect(balance.dominantElement.count).toBe(Math.max(...balance.elements.map((item) => item.count)));
    expect(balance.dominantModality.count).toBe(Math.max(...balance.modalities.map((item) => item.count)));
  });

  it('名次按数量降序，缺失项只列出计数为 0 的组', () => {
    const sorted = [...balance.elements].sort((a, b) => b.count - a.count);
    expect(sorted[0].rank).toBe(1);
    for (const item of balance.elements) {
      expect(item.rank).toBe(1 + balance.elements.filter((other) => other.count > item.count).length);
    }
    expect(balance.missingElements).toEqual(balance.elements.filter((item) => item.count === 0).map((item) => item.id));
    expect(balance.missingModalities).toEqual(balance.modalities.filter((item) => item.count === 0).map((item) => item.id));
  });

  it('半球分布：东西、上下各自合计为 10', () => {
    const { east, west, above, below } = balance.hemispheres;
    expect(east + west).toBe(10);
    expect(above + below).toBe(10);
    expect(east).toBeGreaterThan(0);
    expect(above).toBeGreaterThan(0);
  });

  it('十颗行星都有赤纬；太阳永不出界', () => {
    expect(balance.declinations).toHaveLength(10);
    expect(balance.declinations.map((item) => item.planet)).toEqual(chart.planets.map((planet) => planet.id));
    for (const item of balance.declinations) {
      expect(Math.abs(item.declination)).toBeLessThanOrEqual(30);
      expect(item.obliquity).toBeCloseTo(chart.obliquity, 9);
      expect(item.outOfBounds).toBe(Math.abs(item.declination) > chart.obliquity);
    }
    const sun = balance.declinations.find((item) => item.planet === 'sun')!;
    expect(sun.outOfBounds).toBe(false);
    expect(Math.abs(sun.declination)).toBeLessThanOrEqual(chart.obliquity + 0.0001);
  });

  it('扫描两年周期：月亮会出现出界，且出界只可能发生在月亮与行星上', () => {
    let found: { date: string; planet: string; declination: number } | null = null;
    for (let month = 0; month < 24 && !found; month++) {
      const date = new Date(Date.UTC(2024, month, 1, 4)).toISOString().slice(0, 10);
      const probe = computeNatalChart({ date, time: '12:00', cityId: 'beijing' });
      const result = analyzeBalance(probe);
      const moon = result.declinations.find((item) => item.planet === 'moon')!;
      if (moon.outOfBounds && Math.abs(moon.declination) > probe.obliquity + 1) {
        found = { date, planet: moon.planet, declination: moon.declination };
      }
      for (const item of result.outOfBounds) {
        expect(item.planet).not.toBe('sun');
        expect(Math.abs(item.declination)).toBeGreaterThan(probe.obliquity);
      }
    }
    expect(found).not.toBeNull();
    expect(found!.planet).toBe('moon');
  });

  it('七曜口径只计日月与五颗传统行星，并按该范围重算占比与半球', () => {
    const seven = analyzeBalance(chart, 'seven');
    expect(seven.scope).toBe('seven');
    expect(seven.total).toBe(7);
    expect(seven.declinations.map((item) => item.planet)).toEqual([
      'sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn',
    ]);
    expect(seven.elements.reduce((sum, item) => sum + item.count, 0)).toBe(7);
    expect(seven.modalities.reduce((sum, item) => sum + item.count, 0)).toBe(7);
    expect(seven.elements.reduce((sum, item) => sum + item.percent, 0)).toBeCloseTo(100, 5);
    expect(seven.hemispheres.east + seven.hemispheres.west).toBe(7);
    expect(seven.hemispheres.above + seven.hemispheres.below).toBe(7);
    const three = chart.planets.filter((p) => ['uranus', 'neptune', 'pluto'].includes(p.id));
    expect(three).toHaveLength(3);
    expect(seven.total).toBe(balance.total - three.length);
  });
});
