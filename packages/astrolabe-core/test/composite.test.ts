import { describe, expect, it } from 'vitest';
import {
  computeComposite,
  computeNatalChart,
  computeRelationshipScore,
  computeSynastry,
  describeCompositePoint,
  type Aspect,
} from '../src';
import { norm180, norm360 } from '../src/utils/angles';

const a = computeNatalChart({
  date: '1990-05-15',
  time: '12:00',
  cityId: 'beijing',
});
const b = computeNatalChart({
  date: '1992-11-08',
  time: '08:30',
  cityId: 'shanghai',
});

describe('合盘中点盘', () => {
  const composite = computeComposite(a, b);

  it('每颗星体都应给出中点，且等于双方短弧中点', () => {
    expect(composite.points).toHaveLength(a.planets.length);
    for (const point of composite.points) {
      const expected = norm360(point.a + norm180(point.b - point.a) / 2);
      expect(point.longitude).toBeCloseTo(expected, 9);
      // 中点应落在两人的短弧之间
      const toA = Math.abs(norm180(point.longitude - point.a));
      const toB = Math.abs(norm180(point.longitude - point.b));
      expect(toA).toBeCloseTo(toB, 9);
      expect(point.separation).toBeLessThanOrEqual(180);
    }
  });

  it('跨越 0° 的两颗星体也应取到正确的中点', () => {
    // 构造一个跨越 0° 的例子：350° 与 10° 的中点应为 0°
    const fake = computeComposite(
      { ...a, planets: [{ ...a.planets[0], id: 'sun', longitude: 350 }] },
      { ...b, planets: [{ ...b.planets[0], id: 'sun', longitude: 10 }] },
    );
    const sun = fake.points.find((p) => p.id === 'sun');
    expect(sun).toBeDefined();
    expect(norm180(sun!.longitude)).toBeCloseTo(0, 9);
    expect(sun!.separation).toBeCloseTo(20, 9);
  });

  it('正好相隔 180° 时，交换 A/B 不会让中点跳到对面', () => {
    const first = { ...a, planets: [{ ...a.planets[0], id: 'sun' as const, longitude: 10 }] };
    const second = { ...b, planets: [{ ...b.planets[0], id: 'sun' as const, longitude: 190 }] };
    expect(computeComposite(first, second).points[0].longitude).toBe(100);
    expect(computeComposite(second, first).points[0].longitude).toBe(100);
  });

  it('参考评分复用交叉相位，含轴点且与合盘互动表一致', () => {
    const options = { includeMinorAspects: true, orbs: { conjunction: 4 } };
    const { aspects } = computeSynastry(a, b, options);
    expect(aspects.some(({ from, to }) => from === 'ascendant' || to === 'ascendant')).toBe(true);
    const expectedScore = computeRelationshipScore(aspects);
    expect(computeComposite(a, b, options).score).toEqual(expectedScore);
    expect(computeComposite(a, b, { ...options, crossAspects: aspects }).score).toEqual(expectedScore);
  });

  it('中点上升点与天顶点同样是双方中点', () => {
    const ascExpected = norm360(
      a.angles.ascendant + norm180(b.angles.ascendant - a.angles.ascendant) / 2,
    );
    const mcExpected = norm360(
      a.angles.midheaven + norm180(b.angles.midheaven - a.angles.midheaven) / 2,
    );
    expect(composite.angles.ascendant).toBeCloseTo(ascExpected, 9);
    expect(composite.angles.midheaven).toBeCloseTo(mcExpected, 9);
  });

  it('中点盘内部相位不应出现跨盘混淆（两端都来自中点星体）', () => {
    const ids = new Set(composite.points.map((p) => p.id));
    for (const aspect of composite.aspects) {
      expect(ids.has(aspect.from as never)).toBe(true);
      expect(ids.has(aspect.to as never)).toBe(true);
    }
  });

  it('中点星的描述应给出星座与度分', () => {
    const sun = composite.points.find((p) => p.id === 'sun')!;
    const d = describeCompositePoint(sun);
    expect(d.name).toBe('太阳');
    expect(d.degree).toBeGreaterThanOrEqual(0);
    expect(d.degree).toBeLessThan(30);
    expect(d.minute).toBeGreaterThanOrEqual(0);
    expect(d.minute).toBeLessThan(60);
    // 星座序号应与黄经一致
    expect(Math.floor(norm360(sun.longitude) / 30) % 12).toBe(
      ['白羊座', '金牛座', '双子座', '巨蟹座', '狮子座', '处女座', '天秤座', '天蝎座', '射手座', '摩羯座', '水瓶座', '双鱼座'].indexOf(d.sign),
    );
  });

  it('同名星体缺失时不应崩溃', () => {
    const partial = computeComposite(
      { ...a, planets: a.planets.slice(0, 3) },
      { ...b, planets: b.planets.slice(0, 1) },
    );
    expect(partial.points.length).toBe(1);
    expect(partial.aspects.length).toBe(0);
  });
});

describe('关系评分', () => {
  const mk = (aspect: string, from: string, to: string, orb: number): Aspect =>
    ({
      from,
      to,
      aspect,
      name: aspect,
      orb,
      applying: false,
      angle: 0,
      exact: 0,
      deviation: 0,
    }) as unknown as Aspect;

  it('全是和谐相位时应高分，全是紧张相位应低分', () => {
    const harmonious = computeRelationshipScore([
      mk('trine', 'sun', 'moon', 0.5),
      mk('sextile', 'venus', 'mars', 1),
      mk('trine', 'moon', 'venus', 2),
    ]);
    const tense = computeRelationshipScore([
      mk('square', 'sun', 'moon', 0.5),
      mk('square', 'venus', 'mars', 1),
      mk('opposition', 'moon', 'venus', 2),
    ]);
    expect(harmonious.total).toBeGreaterThan(tense.total);
    expect(harmonious.total).toBeGreaterThan(60);
    expect(tense.total).toBeLessThan(50);
  });

  it('容许度越紧贡献越大', () => {
    const tight = computeRelationshipScore([mk('trine', 'sun', 'moon', 0.2)]);
    const loose = computeRelationshipScore([mk('trine', 'sun', 'moon', 7)]);
    expect(tight.total).toBeGreaterThan(loose.total);
  });

  it('没有相位时不应崩溃，且给中性分', () => {
    const empty = computeRelationshipScore([]);
    expect(empty.total).toBeGreaterThanOrEqual(0);
    expect(empty.total).toBeLessThanOrEqual(100);
    expect(empty.parts.length).toBeGreaterThan(0);
  });

  it('总分始终在 0-100 之间', () => {
    const many = Array.from({ length: 60 }, (_, i) =>
      mk(i % 2 === 0 ? 'trine' : 'square', 'sun', 'moon', i % 8),
    );
    const score = computeRelationshipScore(many);
    expect(score.total).toBeGreaterThanOrEqual(0);
    expect(score.total).toBeLessThanOrEqual(100);
  });

  it('应给出分项与一句话结论', () => {
    const score = computeComposite(a, b).score;
    expect(score.parts.length).toBe(3);
    expect(score.verdict.length).toBeGreaterThan(0);
    for (const part of score.parts) {
      expect(part.value).toBeGreaterThanOrEqual(0);
      expect(part.value).toBeLessThanOrEqual(100);
    }
  });
});
