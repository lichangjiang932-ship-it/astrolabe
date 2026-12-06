import { describe, expect, it } from 'vitest';
import {
  computeDateOnlyChart,
  computeNatalChart,
  formatUtcOffset,
  getLocalTimeCandidates,
  getZonedParts,
  norm180,
  parseLocalDateTime,
  type BirthInput,
} from '../src';
import { swephHouses, swephLongitudeAt } from './sweph-ref';

const beijing: BirthInput = { date: '1990-05-15', time: '12:00', cityId: 'beijing' };
const newYork = { latitude: 40.7128, longitude: -74.006, timezone: 'America/New_York' };

function compareToSwiss(input: BirthInput, expectedUtc: string) {
  const chart = computeNatalChart(input);
  const date = new Date(expectedUtc);
  expect(chart.birth.utcDate).toEqual(date);
  const { latitude, longitude } = chart.birth.location;
  const houses = swephHouses({
    year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate(),
    hour: date.getUTCHours(), minute: date.getUTCMinutes(), latitude, longitude,
  }, 'placidus');
  expect(Math.abs(norm180(chart.angles.ascendant - houses.ascendant))).toBeLessThan(0.01);
  expect(Math.abs(norm180(chart.angles.midheaven - houses.midheaven))).toBeLessThan(0.01);
  for (const [index, cusp] of chart.cusps.entries()) {
    expect(Math.abs(norm180(cusp - houses.cusps[index])), `宫头 ${index + 1}`).toBeLessThan(0.01);
  }
  for (const planet of chart.planets) {
    expect(Math.abs(norm180(planet.longitude - swephLongitudeAt(date, planet.id))), planet.id).toBeLessThan(0.02);
  }
  return chart;
}

describe('用明确的出生时刻对照 Swiss Ephemeris', () => {
  it('北京当地钟表时间和记录注明的东八区不能混为一张盘', () => {
    const automatic = compareToSwiss(beijing, '1990-05-15T03:00:00Z');
    const fixed = compareToSwiss({ ...beijing, utcOffset: '+08:00' }, '1990-05-15T04:00:00Z');
    expect(automatic.birth.offsetSeconds).toBe(9 * 3600);
    expect(fixed.birth.offsetSeconds).toBe(8 * 3600);
    expect(fixed.birth.daylightSaving).toBe(false);
    expect(fixed.angles.ascendant - automatic.angles.ascendant).toBeCloseTo(11.84, 1);
  });

  it('纽约重复钟点两次独立校验，不确定时不出盘', () => {
    const input = { ...newYork, date: '2021-11-07', time: '01:30' };
    expect(() => computeNatalChart(input)).toThrow(/出现两次/);
    const early = compareToSwiss({ ...input, timeDisambiguation: 'earlier' }, '2021-11-07T05:30:00Z');
    const late = compareToSwiss({ ...input, timeDisambiguation: 'later' }, '2021-11-07T06:30:00Z');
    expect(Math.abs(norm180(early.angles.ascendant - late.angles.ascendant))).toBeGreaterThan(10);
  });

  it('半小时跳时、夏令时跳时和整日跳过都不偷偷换钟点', () => {
    expect(() => computeNatalChart({ ...newYork, date: '2021-03-14', time: '02:30' })).toThrow(/不存在/);
    expect(() => computeNatalChart({ latitude: -31.55, longitude: 159.08, timezone: 'Australia/Lord_Howe', date: '2021-10-03', time: '02:15' })).toThrow(/不存在/);
    expect(() => computeNatalChart({ latitude: -13.83, longitude: -171.77, timezone: 'Pacific/Apia', date: '2011-12-30', time: '12:00' })).toThrow(/不存在/);
  });

  it.each([
    ['Asia/Shanghai', '1900-01-02T03:54:17Z', 'UTC+08:05:43'],
    ['Asia/Kathmandu', '1900-01-02T06:18:44Z', 'UTC+05:41:16'],
  ])('保留 %s 的历史非整分钟偏移', (timezone, expectedUtc, expectedOffset) => {
    const local = parseLocalDateTime('1900-01-02', '12:00:00');
    const candidates = getLocalTimeCandidates(local, timezone);
    expect(candidates.map(({ utcDate }) => utcDate)).toEqual([new Date(expectedUtc)]);
    const chart = computeNatalChart({ date: '1900-01-02', time: '12:00:00', timezone, latitude: 30, longitude: 90 });
    expect(chart.birth.utcDate).toEqual(new Date(expectedUtc));
    expect(getZonedParts(chart.birth.utcDate, timezone)).toEqual(local);
    expect(formatUtcOffset(chart.birth.offsetSeconds)).toBe(expectedOffset);
  });

  it('明确使用 UTC+08:00 的日期盘也取对应的日界，而非历史夏令时日界', () => {
    const chart = computeDateOnlyChart({ ...beijing, timeUnknown: true, utcOffset: '+08:00' });
    expect(chart.birth.utcDate).toEqual(new Date('1990-05-15T04:00:00Z'));
    expect(chart.moonRange.start).toBeCloseTo(swephLongitudeAt(new Date('1990-05-14T16:00:00Z'), 'moon'), 2);
    expect(chart.moonRange.end).toBeCloseTo(swephLongitudeAt(new Date('1990-05-15T15:59:59.999Z'), 'moon'), 2);
  });
});
