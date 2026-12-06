import { describe, expect, it } from 'vitest';
import {
  formatInTimezone,
  getTimezoneOffsetMinutes,
  parseLocalDateTime,
  zonedTimeToUtc,
} from '../src/time/timezone';

describe('历史时区偏移（离线，基于 tzdata）', () => {
  it('中国标准时间 1990 年冬令时应为 +08:00', () => {
    const utc = new Date(Date.UTC(1990, 0, 15, 4, 0, 0));
    expect(getTimezoneOffsetMinutes(utc, 'Asia/Shanghai')).toBe(480);
  });

  it('中国 1990 年夏令时期间应为 +09:00', () => {
    const utc = new Date(Date.UTC(1990, 5, 15, 3, 0, 0));
    expect(getTimezoneOffsetMinutes(utc, 'Asia/Shanghai')).toBe(540);
  });

  it('中国 1985 年不应有夏令时', () => {
    const utc = new Date(Date.UTC(1985, 5, 15, 4, 0, 0));
    expect(getTimezoneOffsetMinutes(utc, 'Asia/Shanghai')).toBe(480);
  });

  it('英国 1970 年夏令时为 +01:00', () => {
    const utc = new Date(Date.UTC(1970, 5, 1, 0, 0, 0));
    expect(getTimezoneOffsetMinutes(utc, 'Europe/London')).toBe(60);
  });

  it('印度 1950 年已是 +05:30', () => {
    const utc = new Date(Date.UTC(1950, 0, 1, 0, 0, 0));
    expect(getTimezoneOffsetMinutes(utc, 'Asia/Kolkata')).toBe(330);
  });
});

describe('当地时间转换为 UTC', () => {
  it('北京 1990-05-15 12:00 应落在 UTC 03:00（当年 4–9 月为夏令时 +09:00）', () => {
    const local = parseLocalDateTime('1990-05-15', '12:00');
    const resolved = zonedTimeToUtc(local, 'Asia/Shanghai');
    expect(resolved.utcDate.toISOString()).toBe('1990-05-15T03:00:00.000Z');
    expect(resolved.offsetMinutes).toBe(540);
    expect(resolved.daylightSaving).toBe(true);
  });

  it('纽约 2021 年 7 月应为夏令时 -04:00', () => {
    const local = parseLocalDateTime('2021-07-04', '09:30');
    const resolved = zonedTimeToUtc(local, 'America/New_York');
    expect(resolved.utcDate.toISOString()).toBe('2021-07-04T13:30:00.000Z');
    expect(resolved.offsetMinutes).toBe(-240);
    expect(resolved.daylightSaving).toBe(true);
  });

  it('夏令时跳过的钟点应被标记为不存在并顺延', () => {
    // 2021-03-14 02:30 在纽约并不存在
    const local = parseLocalDateTime('2021-03-14', '02:30');
    const resolved = zonedTimeToUtc(local, 'America/New_York');
    expect(resolved.nonexistent).toBe(true);
    expect(resolved.note).toContain('不存在');
    expect(resolved.utcDate.toISOString()).toBe('2021-03-14T07:30:00.000Z');
  });

  it('夏令时重复的钟点应标记为重复并取较早一次', () => {
    // 2021-11-07 01:30 在纽约出现两次
    const local = parseLocalDateTime('2021-11-07', '01:30');
    const resolved = zonedTimeToUtc(local, 'America/New_York');
    expect(resolved.ambiguous).toBe(true);
    expect(resolved.note).toContain('两次');
    // 较早的一次仍处于夏令时（-04:00）
    expect(resolved.utcDate.toISOString()).toBe('2021-11-07T05:30:00.000Z');
    expect(resolved.offsetMinutes).toBe(-240);
  });

  it('格式化为本地时间应正确', () => {
    const utc = new Date('1990-05-15T03:00:00.000Z');
    expect(formatInTimezone(utc, 'Asia/Shanghai')).toBe('1990-05-15 12:00');
    expect(formatInTimezone(utc, 'America/New_York')).toBe('1990-05-14 23:00');
  });

  it('非法输入应抛出明确错误', () => {
    expect(() => parseLocalDateTime('1990/05/15', '12:00')).toThrow(/日期/);
    expect(() => parseLocalDateTime('1990-05-15', '25:00')).toThrow(/时间/);
    expect(() => parseLocalDateTime('1900-02-29', '12:00')).toThrow(/有效的公历日期/);
    expect(() => parseLocalDateTime('2024-04-31', '12:00')).toThrow(/有效的公历日期/);
    expect(() => parseLocalDateTime('2024-01-00', '12:00')).toThrow(/有效的公历日期/);
    expect(() => parseLocalDateTime('2000-02-29', '12:00:60')).toThrow(/秒.*0–59/);
  });

  it('直接传入日期字段时也不能把非法公历日期滚到次月', () => {
    const local = parseLocalDateTime('2000-02-29', '12:00:59');
    expect(zonedTimeToUtc(local, 'UTC').utcDate.toISOString()).toBe('2000-02-29T12:00:59.000Z');
    expect(() => zonedTimeToUtc({ ...local, day: 30 }, 'UTC')).toThrow(/有效的公历日期/);
  });

  it('四位数的早期公历年份不能误判为二十世纪', () => {
    const local = parseLocalDateTime('0099-01-01', '12:34');
    expect(zonedTimeToUtc(local, 'UTC').utcDate.toISOString()).toBe('0099-01-01T12:34:00.000Z');
  });
});
