import { describe, expect, it } from 'vitest';
import { computeNatalChart } from '../src/chart/natal';
import { analyzeTraditionalChart } from '../src/chart/traditional';
import type { NatalChart, PlanetId } from '../src/types';

const birth = { date: '2000-03-20', time: '12:00', latitude: 0, longitude: 0, timezone: 'UTC' };
const base = computeNatalChart(birth);

function geometry(ramc: number, longitudes: Partial<Record<PlanetId, number>> = {}): NatalChart {
  const positions: Partial<Record<PlanetId, number>> = { sun: 90, moon: 310, venus: 190, ...longitudes };
  return {
    ...base,
    ramc,
    obliquity: 30,
    angles: { ...base.angles, ascendant: 190 },
    cusps: [190, 220, 250, 280, 310, 325, 10, 55, 70, 100, 130, 145],
    planets: base.planets.map((planet) => ({
      ...planet,
      longitude: positions[planet.id] ?? planet.longitude,
      latitude: planet.id === 'sun' ? 10 : planet.latitude,
    })),
  };
}

describe('传统本命盘分析', () => {
  it('以赤道上的上中天与下中天验证太阳高度，并按昼夜交换两点', () => {
    // 黄经 90° 时，黄纬 10° 加上黄赤交角 30° 得到赤纬 40°。
    // 在赤道上，太阳上、下中天的高度分别是 +50°、−50°。
    const noon = analyzeTraditionalChart(geometry(90))!;
    const midnight = analyzeTraditionalChart(geometry(270))!;
    expect(noon.sunAltitude).toBeCloseTo(50, 10);
    expect(midnight.sunAltitude).toBeCloseTo(-50, 10);
    expect(noon.sect).toBe('day');
    expect(midnight.sect).toBe('night');
    // 410° 与 −30° 归一化；实际宫头不同于等宫制和整宫制。
    expect(noon.lots).toEqual([
      { id: 'fortune', longitude: 50, sign: 1, house: 7 },
      { id: 'spirit', longitude: 330, sign: 11, house: 6 },
    ]);
    expect(midnight.lots).toEqual([
      { id: 'fortune', longitude: 330, sign: 11, house: 6 },
      { id: 'spirit', longitude: 50, sign: 1, house: 7 },
    ]);
  });

  it('使用出生纬度，而不是将所有太阳高度都视为赤道观测值', () => {
    const chart = geometry(90);
    chart.birth = { ...chart.birth, location: { ...chart.birth.location, latitude: -30 } };
    // 上中天时，天顶与赤纬 40° 的太阳相距 70°。
    expect(analyzeTraditionalChart(chart)?.sunAltitude).toBeCloseTo(20, 10);
  });

  it('天秤上升以金星为传统命主，金星在天秤时定位链自闭合', () => {
    expect(analyzeTraditionalChart(geometry(90))).toMatchObject({
      ruler: 'venus', chain: ['venus'], closesTo: 'venus',
    });
  });

  it('沿实际落座追踪七曜，并在链中已有的星体处闭合', () => {
    const chart = geometry(90, { venus: 220, mars: 280, saturn: 5 });
    expect(analyzeTraditionalChart(chart)).toMatchObject({
      ruler: 'venus', chain: ['venus', 'mars', 'saturn'], closesTo: 'mars',
    });
  });

  it('旧版未知时间的完整盘不产生传统分析', () => {
    const unknown = computeNatalChart({ ...birth, time: '23:59', timeUnknown: true });
    expect(analyzeTraditionalChart(unknown)).toBeNull();
  });
});
