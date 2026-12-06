import { describe, expect, it } from 'vitest';
import { computeNatalChart } from '../src/chart/natal';
import { computeSynastry } from '../src/chart/synastry';
import {
  chartAtUtc,
  computeLunarReturn,
  computeProgressions,
  computeSolarReturn,
} from '../src/chart/returns';
import { norm180 } from '../src/utils/angles';

const A = computeNatalChart({ date: '1990-05-15', time: '12:00', cityId: 'beijing' });
const B = computeNatalChart({ date: '1992-11-08', time: '08:30', cityId: 'shanghai' });

describe('合盘', () => {
  const synastry = computeSynastry(A, B);

  it('交叉相位应只包含 A 与 B 之间的组合', () => {
    expect(synastry.aspects.length).toBeGreaterThan(0);
    const idsA = new Set([...A.planets.map((p) => p.id), 'ascendant', 'midheaven']);
    const idsB = new Set([...B.planets.map((p) => p.id), 'ascendant', 'midheaven']);
    for (const aspect of synastry.aspects) {
      // from 必须来自 A，to 必须来自 B
      expect(idsA.has(aspect.from as string), `from ${aspect.from}`).toBe(true);
      expect(idsB.has(aspect.to as string), `to ${aspect.to}`).toBe(true);
    }
  });

  it('角距应由 A 的位置与 B 的位置算出', () => {
    const lonA = new Map<string, number>([
      ...A.planets.map((p) => [p.id, p.longitude] as [string, number]),
      ['ascendant', A.angles.ascendant],
      ['midheaven', A.angles.midheaven],
    ]);
    const lonB = new Map<string, number>([
      ...B.planets.map((p) => [p.id, p.longitude] as [string, number]),
      ['ascendant', B.angles.ascendant],
      ['midheaven', B.angles.midheaven],
    ]);
    for (const aspect of synastry.aspects) {
      const a = lonA.get(aspect.from);
      const b = lonB.get(aspect.to);
      expect(a).toBeDefined();
      expect(b).toBeDefined();
      const separation = Math.abs(norm180((b as number) - (a as number)));
      expect(Math.abs(separation - aspect.angle)).toBeLessThan(1e-6);
    }
  });

  it('双方星体都应给出落入对方宫位', () => {
    expect(synastry.aInB).toHaveLength(10);
    expect(synastry.bInA).toHaveLength(10);
    for (const item of [...synastry.aInB, ...synastry.bInA]) {
      expect(item.house).toBeGreaterThanOrEqual(1);
      expect(item.house).toBeLessThanOrEqual(12);
    }
  });

  it('应给出关系要点', () => {
    expect(synastry.highlights.length).toBeGreaterThan(0);
    for (const item of synastry.highlights) {
      expect(item.title.length).toBeGreaterThan(0);
      expect(item.text.length).toBeGreaterThan(0);
    }
  });

  it('同一张盘与自身合盘应产生大量相位（自洽性检查）', () => {
    const self = computeSynastry(A, A);
    expect(self.aspects.length).toBeGreaterThan(0);
    // 自身合盘时，太阳对太阳必然是合相
    const sunSun = self.aspects.find((x) => x.from === 'sun' && x.to === 'sun');
    expect(sunSun?.aspect).toBe('conjunction');
    expect(sunSun?.orb).toBeCloseTo(0, 6);
  });
});

describe('由 UTC 时刻直接排盘', () => {
  const NEW_YORK = {
    latitude: 40.7128,
    longitude: -74.006,
    timezone: 'America/New_York',
    name: 'NY',
  };

  it('夏令时结束当天重复的钟点不应被压到较早的一次（回归）', () => {
    // 2021-11-07 纽约夏令时结束，01:30 出现两次：
    // 01:30 EDT = 05:30Z；01:30 EST = 06:30Z。
    // 旧实现经「UTC→本地时间→UTC」往返，会把 06:30Z 错误压成 05:30Z。
    const cases: [string, number, boolean][] = [
      ['2021-11-07T05:30:00Z', -240, true],
      ['2021-11-07T06:30:00Z', -300, false],
      ['2021-11-07T07:30:00Z', -300, false],
    ];
    for (const [iso, offset, dst] of cases) {
      const utc = new Date(iso);
      const chart = chartAtUtc(utc, NEW_YORK);
      expect(chart.birth.utcDate.getTime(), `${iso} 时刻被改变`).toBe(utc.getTime());
      expect(chart.birth.offsetMinutes).toBe(offset);
      expect(chart.birth.daylightSaving).toBe(dst);
    }
  });

  it('夏令时开始当天不存在的钟点也不应出错', () => {
    // 2021-03-14 纽约 02:30 不存在；给出对应的 UTC 时刻应原样排盘
    const utc = new Date('2021-03-14T07:30:00Z');
    const chart = chartAtUtc(utc, NEW_YORK);
    expect(chart.birth.utcDate.getTime()).toBe(utc.getTime());
    expect(chart.birth.offsetMinutes).toBe(-240);
  });

  it('任意时刻都应原样保留（不做时区往返）', () => {
    const instants = [
      '1990-05-15T03:00:00Z',
      '2000-01-01T00:00:00Z',
      '2026-06-15T12:34:56Z',
      '1975-03-03T06:30:00Z',
    ];
    for (const iso of instants) {
      const utc = new Date(iso);
      const chart = chartAtUtc(utc, NEW_YORK);
      expect(chart.birth.utcDate.getTime(), `${iso}`).toBe(utc.getTime());
      expect(chart.planets).toHaveLength(10);
      expect(chart.cusps).toHaveLength(12);
    }
  });

  it('显示用的本地钟表时间应按偏移换算（回归：曾直接显示 UTC）', () => {
    const BEIJING = {
      latitude: 39.9042,
      longitude: 116.4074,
      timezone: 'Asia/Shanghai',
      name: '北京',
    };
    // 2026-05-14 20:04 UTC = 北京 2026-05-15 04:04（跨本地午夜）
    const utc = new Date('2026-05-14T20:04:00Z');
    const chart = chartAtUtc(utc, BEIJING);
    expect(chart.birth.utcDate.getTime()).toBe(utc.getTime());
    expect(chart.birth.input.date).toBe('2026-05-15');
    expect(chart.birth.input.time).toBe('04:04');
    expect(chart.birth.offsetMinutes).toBe(480);
  });

  it('历史秒级时差不应使显示时间进位到下一分钟', () => {
    // 纽约标准时采用前：05:00:00.123Z − 04:56:02 = 当地 00:03:58.123。
    const utc = new Date('1880-01-01T05:00:00.123Z');
    const chart = chartAtUtc(utc, NEW_YORK);
    expect(chart.birth.utcDate.getTime()).toBe(utc.getTime());
    expect(chart.birth.offsetSeconds).toBe(-17762);
    expect(chart.birth.input.date).toBe('1880-01-01');
    expect(chart.birth.input.time).toBe('00:03');
  });

  it('返照盘的本地显示时间应与真实本地时间一致', () => {
    const natal = computeNatalChart({ date: '1990-05-15', time: '12:00', cityId: 'beijing' });
    for (const year of [2026, 2027, 2030]) {
      const result = computeSolarReturn(natal, year);
      // 用 formatToParts 取真实本地时间，避免不同 locale 的分隔符差异
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Shanghai',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      }).formatToParts(result.date);
      const map: Record<string, string> = {};
      for (const part of parts) map[part.type] = part.value;
      const pad = (n: number) => String(n).padStart(2, '0');
      const localDate = `${map.year}-${pad(Number(map.month))}-${pad(Number(map.day))}`;
      const localTime = `${pad(Number(map.hour) % 24)}:${pad(Number(map.minute))}`;

      expect(result.chart.birth.input.date, `${year} 年返照日期`).toBe(localDate);
      expect(result.chart.birth.input.time, `${year} 年返照时间`).toBe(localTime);
    }
  });
});

describe('太阳返照', () => {
  it('返照时刻的太阳应回到本命位置', () => {
    const result = computeSolarReturn(A, 2026);
    const natalSun = A.planets.find((p) => p.id === 'sun')!.longitude;
    const returnSun = result.chart.planets.find((p) => p.id === 'sun')!.longitude;
    expect(Math.abs(norm180(returnSun - natalSun))).toBeLessThan(0.001);
    expect(result.deviation).toBeLessThan(0.001);
  });

  it('返照应发生在指定年份、生日附近', () => {
    const result = computeSolarReturn(A, 2026);
    expect(result.date.getUTCFullYear()).toBe(2026);
    const birth = A.birth.utcDate;
    expect(result.date.getUTCMonth()).toBe(birth.getUTCMonth());
    const dayDiff = Math.abs(result.date.getUTCDate() - birth.getUTCDate());
    expect(dayDiff).toBeLessThanOrEqual(1);
  });

  it('不同年份的返照时刻应不同', () => {
    const r1 = computeSolarReturn(A, 2026);
    const r2 = computeSolarReturn(A, 2027);
    expect(r1.date.getTime()).not.toBe(r2.date.getTime());
    // 返照盘是一个完整的本命盘结构
    expect(r1.chart.planets).toHaveLength(10);
    expect(r1.chart.cusps).toHaveLength(12);
  });

  it('改变返照地点只改变本地显示与轴点，不改变时刻', () => {
    const original = computeSolarReturn(A, 2026);
    const result = computeSolarReturn(A, 2026, {
      location: { latitude: 34.0522, longitude: -118.2437, timezone: 'America/Los_Angeles' },
    });
    expect(result.date.getTime()).toBe(original.date.getTime());
    expect(result.chart.birth.input.time).not.toBe(original.chart.birth.input.time);
    expect(result.chart.angles.ascendant).not.toBeCloseTo(original.chart.angles.ascendant);
    expect(result.deviation).toBeLessThan(0.001);
  });

  it('公元两位数年份不应被当作 1900 年代', () => {
    const natal = computeNatalChart({
      date: '0020-04-15', time: '12:00', latitude: 0, longitude: 0, timezone: 'UTC',
    });
    const result = computeSolarReturn(natal, 26);
    expect(Math.abs(result.date.getTime() - Date.parse('0026-04-15T12:00:00Z'))).toBeLessThan(2 * 86400000);
    expect(result.chart.birth.input.date).toMatch(/^0026-/);
  });
});

describe('月亮返照', () => {
  it('返照时刻的月亮应回到本命位置', () => {
    const result = computeLunarReturn(A, new Date('2026-06-01T00:00:00Z'));
    const natalMoon = A.planets.find((p) => p.id === 'moon')!.longitude;
    const returnMoon = result.chart.planets.find((p) => p.id === 'moon')!.longitude;
    expect(Math.abs(norm180(returnMoon - natalMoon))).toBeLessThan(0.01);
  });

  it('应落在起始时刻之后约一个月内', () => {
    const from = new Date('2026-06-01T00:00:00Z');
    const result = computeLunarReturn(A, from);
    expect(result.date.getTime()).toBeGreaterThan(from.getTime());
    const days = (result.date.getTime() - from.getTime()) / 86400000;
    expect(days).toBeLessThan(30);
  });

  it('起点仅早于返照一毫秒时不应跳过这次返照', () => {
    const first = computeLunarReturn(A, new Date('2025-01-10T00:00:00Z'));
    const justBefore = new Date(first.date.getTime() - 1);
    expect(computeLunarReturn(A, justBefore).date.getTime()).toBe(first.date.getTime());
  });
});

describe('次级推运', () => {
  it('推运日期应等于出生时刻加上「一年对应一天」', () => {
    const target = new Date('2020-05-15T12:00:00Z');
    const result = computeProgressions(A, target);
    const elapsedDays = (target.getTime() - A.birth.utcDate.getTime()) / 86400000;
    const expectedAge = elapsedDays / 365.2422;
    expect(result.ageYears).toBeCloseTo(expectedAge, 6);
    // 推运日期 = 出生 + 年龄（天）
    expect(result.date.getTime()).toBeCloseTo(
      A.birth.utcDate.getTime() + expectedAge * 86400000,
      -3,
    );
  });

  it('推运太阳一年只移动约 1°', () => {
    const r1 = computeProgressions(A, new Date('2020-05-15T12:00:00Z'));
    const r2 = computeProgressions(A, new Date('2021-05-15T12:00:00Z'));
    const sun1 = r1.chart.planets.find((p) => p.id === 'sun')!.longitude;
    const sun2 = r2.chart.planets.find((p) => p.id === 'sun')!.longitude;
    const moved = Math.abs(norm180(sun2 - sun1));
    expect(moved).toBeGreaterThan(0.9);
    expect(moved).toBeLessThan(1.1);
  });

  it('推运相位应只包含推运星与本命天体', () => {
    const result = computeProgressions(A, new Date('2026-06-01T00:00:00Z'));
    const progressedLon = new Map(result.chart.planets.map((p) => [p.id, p.longitude]));
    const natalLon = new Map<string, number>([
      ...A.planets.map((p) => [p.id, p.longitude] as [string, number]),
      ['ascendant', A.angles.ascendant],
      ['midheaven', A.angles.midheaven],
    ]);
    for (const aspect of result.aspects) {
      const from = progressedLon.get(aspect.from as never);
      const to = natalLon.get(aspect.to);
      expect(from, `推运相位起点 ${aspect.from}`).toBeDefined();
      expect(to, `推运相位终点 ${aspect.to}`).toBeDefined();
      const separation = Math.abs(norm180((to as number) - (from as number)));
      expect(Math.abs(separation - aspect.angle)).toBeLessThan(1e-6);
    }
  });

  it('推运太阳远离固定的本命太阳时应为出相', () => {
    const earlier = computeProgressions(A, new Date('1996-05-15T12:00:00Z'));
    const later = computeProgressions(A, new Date('1997-05-15T12:00:00Z'));
    const earlierConjunction = earlier.aspects.find((a) => a.from === 'sun' && a.to === 'sun')!;
    const laterConjunction = later.aspects.find((a) => a.from === 'sun' && a.to === 'sun')!;
    expect(laterConjunction).toMatchObject({ aspect: 'conjunction', applying: false });
    expect(laterConjunction.orb).toBeGreaterThan(earlierConjunction.orb);
  });

  it('推运时刻早于出生应报错', () => {
    expect(() => computeProgressions(A, new Date('1980-01-01T00:00:00Z'))).toThrow();
  });
});
