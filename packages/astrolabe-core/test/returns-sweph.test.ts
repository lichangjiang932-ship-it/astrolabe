/**
 * 用 Swiss Ephemeris 独立校验返照与推运。
 *
 * 用 sweph 独立比较出生与返照的星体黄经，并用历日或过零区间核对返照周期。
 */
import { describe, expect, it } from 'vitest';
import { computeNatalChart } from '../src/chart/natal';
import {
  computeLunarReturn,
  computeProgressions,
  computeSolarReturn,
} from '../src/chart/returns';
import { norm180 } from '../src/utils/angles';
import { swephLongitudeAt } from './sweph-ref';

const A = computeNatalChart({ date: '1990-05-15', time: '12:00', cityId: 'beijing' });
const birthUtc = A.birth.utcDate;

describe('太阳返照 —— Swiss Ephemeris 独立校验', () => {
  it.each([2026, 2027, 2030, 2050])('%i 年：返照时刻的太阳应回到本命黄经', (year) => {
    const result = computeSolarReturn(A, year);

    // 基准：本命太阳黄经（sweph）
    const natalSunSweph = swephLongitudeAt(birthUtc, 'sun');
    // 在本项目求出的返照时刻，用 sweph 独立算太阳
    const returnSunSweph = swephLongitudeAt(result.date, 'sun');

    const diff = Math.abs(norm180(returnSunSweph - natalSunSweph));
    // 允许 0.001°（3.6 角秒），主要是 sweph 与 astronomy-engine 的历算差异
    expect(diff, `返照时刻太阳偏差 ${(diff * 60 * 60).toFixed(2)} 角秒`).toBeLessThan(0.001);
  });

  it.each([
    {
      date: '2000-01-01', time: '00:30', cityId: 'beijing',
      anniversary: '2026-01-01T00:30:00+08:00', returnLocalYear: '2025',
    },
    {
      date: '2000-12-31', time: '22:00', cityId: 'los-angeles',
      anniversary: '2026-12-31T22:00:00-08:00', returnLocalYear: '2027',
    },
    {
      date: '2000-02-29', time: '12:00', cityId: 'beijing',
      anniversary: '2026-03-01T12:00:00+08:00', returnLocalYear: '2026',
    },
  ])('$cityId $date：应以当地出生日期附近的周年为准', ({ date, time, cityId, anniversary, returnLocalYear }) => {
    const natal = computeNatalChart({ date, time, cityId });
    const result = computeSolarReturn(natal, 2026);
    const daysFromAnniversary = Math.abs(result.date.getTime() - Date.parse(anniversary)) / 86400000;
    expect(daysFromAnniversary).toBeLessThan(2);
    expect(result.chart.birth.input.date.slice(0, 4)).toBe(returnLocalYear);

    const natalSun = swephLongitudeAt(natal.birth.utcDate, 'sun');
    const returnSun = swephLongitudeAt(result.date, 'sun');
    expect(Math.abs(norm180(returnSun - natalSun))).toBeLessThan(0.002);
  });

  it('相邻年份的返照间隔应约为一年', () => {
    const r1 = computeSolarReturn(A, 2026);
    const r2 = computeSolarReturn(A, 2027);
    const days = (r2.date.getTime() - r1.date.getTime()) / 86400000;
    expect(days).toBeGreaterThan(364);
    expect(days).toBeLessThan(367);
  });
});

describe('月亮返照 —— Swiss Ephemeris 独立校验', () => {
  it('返照时刻的月亮应回到本命黄经', () => {
    const result = computeLunarReturn(A, new Date('2026-06-01T00:00:00Z'));
    const natalMoonSweph = swephLongitudeAt(birthUtc, 'moon');
    const returnMoonSweph = swephLongitudeAt(result.date, 'moon');

    const diff = Math.abs(norm180(returnMoonSweph - natalMoonSweph));
    // 月亮运动快（约 13°/日），0.001° 的偏差对应约 6 秒时间
    expect(diff, `返照时刻月亮偏差 ${(diff * 60 * 60).toFixed(2)} 角秒`).toBeLessThan(0.001);
  });

  it.each([10, 11, 13])('2025-01-%i 后的首次返照应落在 Swiss Ephemeris 独立确定的区间', (day) => {
    const from = new Date(`2025-01-${day}T00:00:00Z`);
    const before = new Date('2025-01-28T06:00:00Z');
    const after = new Date('2025-01-28T07:00:00Z');
    const natalMoon = swephLongitudeAt(birthUtc, 'moon');
    const moonDelta = (time: Date) => norm180(swephLongitudeAt(time, 'moon') - natalMoon);

    expect(moonDelta(before)).toBeLessThan(0);
    expect(moonDelta(after)).toBeGreaterThan(0);
    const result = computeLunarReturn(A, from);
    expect(result.date.getTime()).toBeGreaterThan(before.getTime());
    expect(result.date.getTime()).toBeLessThan(after.getTime());
    expect(Math.abs(moonDelta(result.date))).toBeLessThan(0.002);
  });

  it('连续两次月亮返照间隔应约为一个恒星月（27.3 天）', () => {
    const from = new Date('2026-06-01T00:00:00Z');
    const r1 = computeLunarReturn(A, from);
    const r2 = computeLunarReturn(A, r1.date);
    const days = (r2.date.getTime() - r1.date.getTime()) / 86400000;
    expect(days).toBeGreaterThan(26);
    expect(days).toBeLessThan(29);
  });
});

describe('次级推运 —— 独立校验', () => {
  it('推运日期应等于出生时刻加上「年龄天数」', () => {
    const target = new Date('2020-05-15T12:00:00Z');
    const result = computeProgressions(A, target);

    const elapsedDays = (target.getTime() - birthUtc.getTime()) / 86400000;
    const expectedAge = elapsedDays / 365.2422;

    expect(result.ageYears).toBeCloseTo(expectedAge, 9);
    // Date 只精确到毫秒，允许 2ms 的取整误差
    const expectedMs = birthUtc.getTime() + expectedAge * 86400000;
    expect(Math.abs(result.date.getTime() - expectedMs)).toBeLessThan(2);
  });

  it('推运盘星体位置应与 sweph 在推运时刻的结果一致', () => {
    const result = computeProgressions(A, new Date('2026-12-06T12:00:00Z'));
    for (const planet of ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn']) {
      const mine = result.chart.planets.find((p) => p.id === planet)!.longitude;
      const reference = swephLongitudeAt(result.date, planet);
      const diff = Math.abs(norm180(mine - reference));
      expect(diff, `${planet} 偏差 ${(diff * 60).toFixed(3)} 角分`).toBeLessThan(0.02);
    }
  });
});
