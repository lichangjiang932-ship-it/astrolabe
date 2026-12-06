import { describe, expect, it } from 'vitest';
import { computeAspects, type AspectOptions } from '../src/astro/aspects';
import { detectAspectPatterns, type AspectPatternKind } from '../src/chart/patterns';
import type { Aspect, NatalChart, PlanetId, PointId } from '../src/types';

const ids = ['sun', 'moon', 'mercury', 'venus', 'mars'] as const;
const birth: NatalChart['birth'] = {
  input: { date: '2000-01-01', time: '12:00', timezone: 'UTC' },
  utcDate: new Date('2000-01-01T12:00:00Z'),
  offsetSeconds: 0,
  offsetMinutes: 0,
  daylightSaving: false,
  location: { latitude: 0, longitude: 0, timezone: 'UTC' },
};

type PatternInput = Pick<NatalChart, 'birth' | 'aspects'>;

function chartAt(longitudes: readonly number[], options?: AspectOptions): PatternInput {
  return { birth, aspects: computeAspects(longitudes.map((longitude, index) => ({ id: ids[index], longitude })), options) };
}

function evidenceKeys(aspects: Aspect[]): string[] {
  return aspects.map(({ from, to, aspect }) =>
    from < to ? `${from}/${to}:${aspect}` : `${to}/${from}:${aspect}`,
  ).sort();
}

interface FigureCase {
  kind: AspectPatternKind;
  longitudes: number[];
  edges: string[];
  apex?: PlanetId;
}

const figures: FigureCase[] = [
  {
    kind: 'grand-trine', longitudes: [359, 119, 239],
    edges: [
      'mercury/moon:trine', 'mercury/sun:trine', 'moon/sun:trine',
    ],
  }, {
    kind: 't-square', longitudes: [359, 179, 89], apex: 'mercury',
    edges: [
      'mercury/moon:square', 'mercury/sun:square', 'moon/sun:opposition',
    ],
  }, {
    kind: 'grand-cross', longitudes: [359, 179, 89, 269],
    edges: [
      'mercury/moon:square', 'mercury/sun:square', 'mercury/venus:opposition',
      'moon/sun:opposition', 'moon/venus:square', 'sun/venus:square',
    ],
  }, {
    kind: 'kite', longitudes: [359, 119, 239, 179], apex: 'venus',
    edges: [
      'mercury/moon:trine', 'mercury/sun:trine', 'mercury/venus:sextile',
      'moon/sun:trine', 'moon/venus:sextile', 'sun/venus:opposition',
    ],
  }, {
    kind: 'yod', longitudes: [329, 29, 179], apex: 'mercury',
    edges: [
      'mercury/moon:quincunx', 'mercury/sun:quincunx', 'moon/sun:sextile',
    ],
  }, {
    kind: 'mystic-rectangle', longitudes: [359, 179, 59, 239],
    edges: [
      'mercury/moon:trine', 'mercury/sun:sextile', 'mercury/venus:opposition',
      'moon/sun:opposition', 'moon/venus:sextile', 'sun/venus:trine',
    ],
  },
];

const points: PointId[] = ['ascendant', 'midheaven', 'descendant', 'imum-coeli', 'north-node', 'south-node'];

describe('本命盘相位图形', () => {
  it.each(figures)('识别跨越 0° 的 $kind，并返回准确的星体、相位与顶点', ({ kind, longitudes, edges, apex }) => {
    const chart = chartAt(longitudes, { includeMinor: true });
    const found = detectAspectPatterns(chart);
    expect(found.map((item) => item.kind)).toEqual([kind]);
    const [figure] = found;
    expect(figure.planets).toEqual(ids.slice(0, longitudes.length).sort());
    expect(figure.apex).toBe(apex);
    expect(figure.meanOrb).toBe(0);
    expect(evidenceKeys(figure.aspects)).toEqual(edges);
  });

  it.each(figures)('$kind 缺少任一组成相位便不能成立', ({ kind, longitudes }) => {
    const chart = chartAt(longitudes, { includeMinor: true });
    for (const removed of chart.aspects) {
      const remaining = chart.aspects.filter((aspect) => aspect !== removed);
      expect(detectAspectPatterns({ ...chart, aspects: remaining }).map((item) => item.kind)).not.toContain(kind);
    }
  });

  it('沿用排盘的自定义容许度，并用所有组成相位求平均偏差', () => {
    const positions = [359, 179, 98];
    expect(detectAspectPatterns(chartAt(positions, { orbs: { square: 8.5 } }))).toEqual([]);
    const found = detectAspectPatterns(chartAt(positions, { orbs: { square: 9 } }));
    expect(found.map(({ kind, meanOrb }) => ({ kind, meanOrb }))).toEqual([{ kind: 't-square', meanOrb: 6 }]);
  });

  it('不在关闭次要相位时推算梅花相', () => {
    expect(detectAspectPatterns(chartAt([329, 29, 179], { includeMinor: false }))).toEqual([]);
  });

  it.each(points)('不把 %s 当作图形中的行星', (id) => {
    const aspects = computeAspects([
      { id: 'sun', longitude: 359 },
      { id: 'moon', longitude: 179 },
      { id, longitude: 89 },
    ]);
    expect(detectAspectPatterns({ birth, aspects })).toEqual([]);
  });

  it('拒绝旧接口以正午代替未知出生时间的星盘', () => {
    const chart = chartAt([359, 179, 89]);
    expect(detectAspectPatterns({
      ...chart,
      birth: { ...chart.birth, input: { ...chart.birth.input, timeUnknown: true } },
    })).toEqual([]);
  });

  it('只抑制大十字内的 T 三角，不抑制与它重叠的其他 T 三角', () => {
    const chart = chartAt([359, 179, 89, 269, 95], { orbs: { opposition: 3 } });
    const found = detectAspectPatterns(chart);
    expect(found.map((item) => item.kind)).toEqual(['grand-cross', 't-square']);
    expect(found[1].apex).toBe('mars');
    expect(evidenceKeys(found[1].aspects)).toEqual([
      'mars/moon:square', 'mars/sun:square', 'moon/sun:opposition',
    ]);
  });

  it('只抑制风筝内的大三角，不抑制与它重叠的其他大三角', () => {
    const chart = chartAt([359, 119, 239, 179, 125], { orbs: { sextile: 5 } });
    const found = detectAspectPatterns(chart);
    expect(found.map((item) => item.kind)).toEqual(['kite', 'grand-trine']);
    expect(evidenceKeys(found[1].aspects)).toEqual([
      'mars/mercury:trine', 'mars/sun:trine', 'mercury/sun:trine',
    ]);
  });

  it('神秘矩形的拱相与六合必须沿四边交替，而不只是数量相同', () => {
    const chart = chartAt([359, 179, 59, 239]);
    // 交换水星的两条和谐相位的另一端，使两条拱相同接太阳、两条六合同接月亮。
    const aspects = chart.aspects.map((aspect): Aspect => {
      if (aspect.to !== 'mercury') return aspect;
      if (aspect.from === 'sun') return { ...aspect, from: 'moon' };
      if (aspect.from === 'moon') return { ...aspect, from: 'sun' };
      return aspect;
    });
    expect(detectAspectPatterns({ ...chart, aspects })).toEqual([]);
  });

  it('先按平均偏差排序，再以稳定 ID 排序；倒序、端点反向与重复相位不改变结果标识', () => {
    const chart = chartAt([359, 119, 239, 239, 240]);
    const reversed = chart.aspects.map((aspect) => ({ ...aspect, from: aspect.to, to: aspect.from })).reverse();
    const [baseline, mirrored, duplicated] = [chart.aspects, reversed, [...reversed, ...chart.aspects, ...reversed]]
      .map((aspects) => detectAspectPatterns({ ...chart, aspects }).map(({ aspects: evidence, ...figure }) => ({
        ...figure, evidence: evidenceKeys(evidence),
      })));
    expect(baseline.map(({ meanOrb }) => meanOrb)).toEqual([0, 0, 2 / 3]);
    expect(baseline[0].id.localeCompare(baseline[1].id)).toBeLessThan(0);
    expect(new Set(baseline.map(({ id }) => id)).size).toBe(3);
    expect(mirrored).toEqual(baseline);
    expect(duplicated).toEqual(baseline);
  });
});
