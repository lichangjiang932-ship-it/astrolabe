import * as Astronomy from 'astronomy-engine';
import type { Aspect, AspectBody, GeoLocation, HouseSystem, NatalChart, ResolvedBirth } from '../types';
import { computeChartFromResolved, type ChartOptions } from './natal';
import { computeAspects } from '../astro/aspects';
import { getTimezoneOffsetSeconds, getZonedParts, isDaylightSaving } from '../time/timezone';
import { norm180 } from '../utils/angles';

const DAY_MS = 86_400_000;

/**
 * 由给定的 UTC 时刻与地点直接排一张盘。
 *
 * 关键：不经过「UTC → 本地钟表时间 → UTC」的往返。
 * 夏令时结束当天有一个钟点出现两次，往返转换会一律取较早的一次，
 * 使真实时刻偏早 1 小时；返照与推运都依赖精确时刻，因此必须直接用 UTC。
 *
 * `input.date` / `input.time` 这里只填**本地钟表时间用于显示**，
 * 真实时刻始终以 `utcDate` 为准（不会再被解析回去）。
 */
export function chartAtUtc(
  utc: Date,
  location: GeoLocation,
  options: ChartOptions = {},
): NatalChart {
  const pad = (n: number) => String(n).padStart(2, '0');
  const { year, month, day, hour, minute } = getZonedParts(utc, location.timezone);
  const localDate = `${String(year).padStart(4, '0')}-${pad(month)}-${pad(day)}`;
  const localTime = `${pad(hour)}:${pad(minute)}`;
  const offsetSeconds = getTimezoneOffsetSeconds(utc, location.timezone);

  const birth: ResolvedBirth = {
    input: {
      date: localDate,
      time: localTime,
      latitude: location.latitude,
      longitude: location.longitude,
      timezone: location.timezone,
      name: location.name,
    },
    utcDate: utc,
    offsetSeconds,
    offsetMinutes: Math.round(offsetSeconds / 60),
    daylightSaving: isDaylightSaving(utc, location.timezone),
    location,
  };
  return computeChartFromResolved(birth, options);
}

export interface ReturnChart {
  /** 返照发生的精确时刻（UTC） */
  date: Date;
  /** 返照盘（按指定地点排盘） */
  chart: NatalChart;
  /**
   * 目标黄经与实际黄经的偏差（度），用于自检。
   * 注意：字段名不能叫 error，否则会与「计算失败」的错误对象判别冲突。
   */
  deviation: number;
}

export interface ReturnOptions extends ChartOptions {
  /** 返照盘使用的地点，默认沿用本命盘出生地 */
  location?: GeoLocation;
}

/**
 * 太阳返照（solar return）。
 *
 * 找出太阳回到本命太阳黄经的精确时刻，以指定年份的当地出生日期为周年锚点。
 * 年初或年末的返照可能落在相邻的公历年；返照地点只影响显示与宫位，不改变时刻。
 *
 * @param natal 本命盘
 * @param year 当地出生日期的周年年份
 */
export function computeSolarReturn(
  natal: NatalChart,
  year: number,
  options: ReturnOptions = {},
): ReturnChart {
  const natalSun = natal.planets.find((p) => p.id === 'sun');
  if (!natalSun) throw new Error('本命盘缺少太阳位置');

  if (!Number.isInteger(year) || year < 1 || year > 9999) {
    throw new Error('太阳返照年份必须是 1–9999 之间的整数');
  }

  // 只需近似锚点：把记录的月日视为 UTC，避开时区转换及 Date.UTC 的 0–99 年规则。
  // 非闰年的 2 月 29 日会自然滚到 3 月 1 日，真实返照仍由黄经决定。
  const [, month, day] = natal.birth.input.date.split('-').map(Number);
  const anniversary = new Date(0).setUTCFullYear(year, month - 1, day);
  const found = Astronomy.SearchSunLongitude(natalSun.longitude, new Date(anniversary - 5 * DAY_MS), 10);
  if (!found) {
    throw new Error(`未能在 ${year} 年找到太阳返照时刻`);
  }

  const date = found.date;
  const location = options.location ?? natal.birth.location;
  const chart = chartAtUtc(date, location, options);

  const actual = chart.planets.find((p) => p.id === 'sun')!.longitude;
  return {
    date,
    chart,
    deviation: Math.abs(norm180(actual - natalSun.longitude)),
  };
}

/**
 * 月亮返照（lunar return）。
 *
 * 找出月亮回到本命月亮黄经的精确时刻，约每 27.3 天一次。
 *
 * @param natal 本命盘
 * @param from 从该时刻之后开始找
 */
export function computeLunarReturn(
  natal: NatalChart,
  from: Date,
  options: ReturnOptions = {},
): ReturnChart {
  const natalMoon = natal.planets.find((p) => p.id === 'moon');
  if (!natalMoon) throw new Error('本命盘缺少月亮位置');

  const start = from.getTime();
  if (!Number.isFinite(start)) throw new Error('月亮返照起始时刻无效');

  const phaseAt = (ms: number) => norm180(Astronomy.EclipticGeoMoon(new Date(ms)).lon - natalMoon.longitude);
  let before = start;
  let phaseBefore = phaseAt(before);
  let date: Date | undefined;
  // 月亮一天内沿黄道向前移动不到 180°。只取由负转正的过零，
  // 排除 ±180° 处由正跳负的回绕，并从前向后锁定首个返照。
  for (let day = 1; day <= 32; day++) {
    let after = start + day * DAY_MS;
    const phaseAfter = phaseAt(after);
    if (phaseBefore < 0 && phaseAfter >= 0) {
      // 保留过零的右端，返回首个达到目标黄经的毫秒；再次以该时刻为起点会找下一次。
      while (after - before > 1) {
        const mid = before + Math.floor((after - before) / 2);
        if (phaseAt(mid) < 0) before = mid;
        else after = mid;
      }
      date = new Date(after);
      break;
    }
    before = after;
    phaseBefore = phaseAfter;
  }
  if (!date) throw new Error('未能在 32 天内找到月亮返照时刻');

  const location = options.location ?? natal.birth.location;
  const chart = chartAtUtc(date, location, options);

  const actual = chart.planets.find((p) => p.id === 'moon')!.longitude;
  return {
    date,
    chart,
    deviation: Math.abs(norm180(actual - natalMoon.longitude)),
  };
}

export interface ProgressionChart {
  /** 推运对应的「一天代表一年」的日期（UTC） */
  date: Date;
  /** 推运盘 */
  chart: NatalChart;
  /** 推运星体与本命盘（星体 + 轴点）的相位 */
  aspects: Aspect[];
  /** 推运时的年龄（周岁） */
  ageYears: number;
}

/**
 * 次级推运（secondary progressions）。
 *
 * 规则：出生后每过一年，星体推进一天。
 * 推运盘按本命出生地排盘，重点看推运星体与本命盘的相位。
 *
 * @param natal 本命盘
 * @param target 推运所对应的现实时刻
 */
export function computeProgressions(
  natal: NatalChart,
  target: Date,
  options: ReturnOptions = {},
): ProgressionChart {
  const birth = natal.birth.utcDate;
  const elapsedDays = (target.getTime() - birth.getTime()) / DAY_MS;
  const ageYears = elapsedDays / 365.2422;
  if (ageYears < 0) {
    throw new Error('推运时刻不能早于出生时刻');
  }

  // 一天代表一年
  const date = new Date(birth.getTime() + ageYears * DAY_MS);
  const location = options.location ?? natal.birth.location;
  const chart = chartAtUtc(date, location, options);

  const natalBodies: { id: AspectBody; longitude: number }[] = [
    ...natal.planets.map(({ id, longitude }) => ({ id, longitude })),
    { id: 'ascendant', longitude: natal.angles.ascendant },
    { id: 'midheaven', longitude: natal.angles.midheaven },
  ];

  const aspects: Aspect[] = [];
  const aspectOptions = { includeMinor: options.includeMinorAspects, orbs: options.orbs };
  for (const progressed of chart.planets) {
    for (const natalBody of natalBodies) {
      // 本命天体是固定的参照点，入相/出相只取推运星体的行速。
      aspects.push(...computeAspects([progressed, natalBody], aspectOptions));
    }
  }
  aspects.sort((x, y) => x.orb - y.orb);

  return { date, chart, aspects, ageYears };
}

export type { HouseSystem };
