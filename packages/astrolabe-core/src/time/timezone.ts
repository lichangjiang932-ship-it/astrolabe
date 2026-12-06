/**
 * 离线时区处理。
 *
 * 不依赖任何地理编码接口：浏览器与 Node 自带的 ICU 时区库（tzdata）即可推算
 * 任意历史时刻的 UTC 偏移，包括中国 1986–1991 年的夏令时、以及欧美 DST 的
 * 「跳过」与「重复」时刻。
 */

export interface LocalDateTime {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

export interface LocalTimeCandidate {
  utcDate: Date;
  /** 当时的 UTC 偏移（秒；历史地方平时有非整分偏移）。 */
  offsetSeconds: number;
}

export type ClockDisambiguation = 'earlier' | 'later';

export interface ResolvedZonedTime extends LocalTimeCandidate {
  /** 四舍五入到分钟的兼容字段；精确计算用 offsetSeconds。 */
  offsetMinutes: number;
  /** 是否处于夏令时 */
  daylightSaving: boolean;
  /** 时区切换或手动偏移等说明。 */
  note?: string;
  /** 该钟点在夏令时结束当天出现两次 */
  ambiguous: boolean;
  /** 该钟点在夏令时开始当天并不存在 */
  nonexistent: boolean;
}

const DAY_MS = 86_400_000;
const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function validateLocalDateTime({ year, month, day, hour, minute, second }: LocalDateTime): void {
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  if (!Number.isInteger(year) || year < 1 || year > 9999 ||
      !Number.isInteger(month) || month < 1 || month > 12 ||
      !Number.isInteger(day) || day < 1 ||
      day > (month === 2 && leapYear ? 29 : DAYS_IN_MONTH[month - 1])) {
    throw new Error(`日期无效：${year}-${month}-${day}（请输入有效的公历日期）`);
  }
  if (!Number.isInteger(hour) || hour < 0 || hour > 23 ||
      !Number.isInteger(minute) || minute < 0 || minute > 59 ||
      !Number.isInteger(second) || second < 0 || second > 59) {
    throw new Error(`时间超出范围：${hour}:${minute}:${second}（小时 0–23，分和秒 0–59）`);
  }
}

/** 将本地日历字段视为 UTC；绕过 Date.UTC 对年份 0–99 的特殊处理。 */
function utcFields(year: number, month: number, day: number, hour = 0, minute = 0, second = 0): number {
  if (year < 0 || year >= 100) return Date.UTC(year, month - 1, day, hour, minute, second);
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  return date.setUTCHours(hour, minute, second);
}

function localAsUtc(local: LocalDateTime): number {
  validateLocalDateTime(local);
  return utcFields(local.year, local.month, local.day, local.hour, local.minute, local.second);
}

function createFormatter(timezone: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  if (!timezone?.trim()) throw new Error('缺少时区信息：请填写时区（例如 Asia/Shanghai）');
  try {
    return new Intl.DateTimeFormat('en-US', { ...options, timeZone: timezone });
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    throw new Error(`无效时区：${timezone}（请填写有效时区，例如 Asia/Shanghai）`);
  }
}

const formatterCache = new Map<string, Intl.DateTimeFormat>();

function getFormatter(timezone: string): Intl.DateTimeFormat {
  let formatter = formatterCache.get(timezone);
  if (!formatter) {
    formatter = createFormatter(timezone, {
      hourCycle: 'h23',
      era: 'short',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    formatterCache.set(timezone, formatter);
  }
  return formatter;
}

const nameFormatterCache = new Map<string, Intl.DateTimeFormat>();

function getNameFormatter(timezone: string): Intl.DateTimeFormat {
  let formatter = nameFormatterCache.get(timezone);
  if (!formatter) {
    formatter = createFormatter(timezone, { timeZoneName: 'short' });
    nameFormatterCache.set(timezone, formatter);
  }
  return formatter;
}

/** 某个 UTC 瞬间在指定时区的本地时间分解。 */
export function getZonedParts(utcDate: Date, timezone: string): LocalDateTime {
  const parts = getFormatter(timezone).formatToParts(utcDate);
  const map: Record<string, string> = {};
  for (const part of parts) map[part.type] = part.value;
  const year = Number(map.year);
  return {
    year: map.era === 'BC' ? 1 - year : year,
    month: Number(map.month),
    day: Number(map.day),
    hour: Number(map.hour) % 24,
    minute: Number(map.minute),
    second: Number(map.second),
  };
}

function getTimezoneOffsetMilliseconds(utcDate: Date, timezone: string): number {
  const { year, month, day, hour, minute, second } = getZonedParts(utcDate, timezone);
  const asUtc = utcFields(year, month, day, hour, minute, second);
  return asUtc - Math.floor(utcDate.getTime() / 1000) * 1000;
}

/** 某个 UTC 瞬间的精确时区偏移（秒，东为正）。 */
export function getTimezoneOffsetSeconds(utcDate: Date, timezone: string): number {
  return getTimezoneOffsetMilliseconds(utcDate, timezone) / 1000;
}

/** 精确显示 UTC 偏移；历史偏移不是整分时保留秒。 */
export function formatUtcOffset(offsetSeconds: number): string {
  const sign = offsetSeconds < 0 ? '-' : '+';
  const absolute = Math.abs(offsetSeconds);
  const hours = String(Math.floor(absolute / 3600)).padStart(2, '0');
  const minutes = String(Math.floor(absolute / 60) % 60).padStart(2, '0');
  const seconds = absolute % 60;
  return `UTC${sign}${hours}:${minutes}${seconds ? `:${String(seconds).padStart(2, '0')}` : ''}`;
}

/**
 * 某个 UTC 瞬间在指定时区的偏移量（分钟，东为正）。
 * 例：Asia/Shanghai 1990 年夏令时期间为 +540（+09:00）。
 */
export function getTimezoneOffsetMinutes(utcDate: Date, timezone: string): number {
  return Math.round(getTimezoneOffsetMilliseconds(utcDate, timezone) / 60000);
}

/** 时区缩写，例如 GMT+8 / CST。 */
export function getTimezoneAbbreviation(utcDate: Date, timezone: string): string {
  const parts = getNameFormatter(timezone).formatToParts(utcDate);
  return parts.find((p) => p.type === 'timeZoneName')?.value ?? timezone;
}

/**
 * 判定某个时刻是否处于夏令时。
 *
 * 做法：取该时区当年 12 个月偏移中的最小值作为「标准偏移」，
 * 当前偏移大于标准偏移即为夏令时。南北半球与历史变更（如中国 1986–1991 年）都能覆盖。
 */
export function isDaylightSaving(utcDate: Date, timezone: string): boolean {
  const offset = getTimezoneOffsetMinutes(utcDate, timezone);
  return offset > standardOffsetOf(timezone, utcDate.getUTCFullYear());
}

const standardOffsetCache = new Map<string, number>();

function standardOffsetOf(timezone: string, year: number): number {
  const key = `${timezone}|${year}`;
  const cached = standardOffsetCache.get(key);
  if (cached !== undefined) return cached;
  let min = Number.POSITIVE_INFINITY;
  for (let month = 0; month < 12; month++) {
    const offset = getTimezoneOffsetMinutes(new Date(utcFields(year, month + 1, 15, 12)), timezone);
    if (offset < min) min = offset;
  }
  standardOffsetCache.set(key, min);
  return min;
}

function clockOffsets(wall: number, timezone: string): { offsets: Set<number>; earlierOffset: number } {
  const offsetAtWall = getTimezoneOffsetSeconds(new Date(wall), timezone);
  const candidateOffset = getTimezoneOffsetSeconds(new Date(wall - offsetAtWall * 1000), timezone);
  const earlierOffset = getTimezoneOffsetSeconds(new Date(wall - DAY_MS), timezone);
  const laterOffset = getTimezoneOffsetSeconds(new Date(wall + DAY_MS), timezone);
  return { offsets: new Set([offsetAtWall, candidateOffset, earlierOffset, laterOffset]), earlierOffset };
}

function verifiedCandidates(wall: number, timezone: string, offsets: ReadonlySet<number>): LocalTimeCandidate[] {
  const matches: LocalTimeCandidate[] = [];
  for (const offsetSeconds of offsets) {
    const utcDate = new Date(wall - offsetSeconds * 1000);
    if (getTimezoneOffsetSeconds(utcDate, timezone) === offsetSeconds) matches.push({ utcDate, offsetSeconds });
  }
  return matches.sort((a, b) => a.utcDate.getTime() - b.utcDate.getTime());
}

/** 返回精确对应当地钟表时间的所有 UTC 时刻，按先后排列。零个表示该钟点不存在。 */
export function getLocalTimeCandidates(local: LocalDateTime, timezone: string): LocalTimeCandidate[] {
  const wall = localAsUtc(local);
  const { offsets } = clockOffsets(wall, timezone);
  return verifiedCandidates(wall, timezone, offsets);
}

function parseUtcOffset(offset: string): number {
  const match = /^([+-])(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(offset.trim());
  if (match) {
    const hours = Number(match[2]);
    const minutes = Number(match[3]);
    const seconds = Number(match[4] ?? 0);
    if (hours <= 23 && minutes <= 59 && seconds <= 59) return (match[1] === '-' ? -1 : 1) * (hours * 3600 + minutes * 60 + seconds);
  }
  throw new Error('请输入记录使用的 UTC 偏移，例如 +08:00 或 -04:00。');
}

/** 采用记录上明确指定的 UTC 偏移，不额外叠加夏令时。 */
export function fixedOffsetTimeToUtc(local: LocalDateTime, offset: string): ResolvedZonedTime {
  const offsetSeconds = parseUtcOffset(offset);
  return {
    utcDate: new Date(localAsUtc(local) - offsetSeconds * 1000),
    offsetSeconds,
    offsetMinutes: Math.round(offsetSeconds / 60),
    daylightSaving: false,
    ambiguous: false,
    nonexistent: false,
  };
}

/**
 * 严格模式拒绝不存在的钟点，遇到重复钟点要求选择。默认 compatible 用于兼容旧接口，
 * 对重复钟点取早一次、对跳过钟点按偏移差顺延；精确出生排盘不使用这个默认值。
 */
export function zonedTimeToUtc(
  local: LocalDateTime,
  timezone: string,
  disambiguation: ClockDisambiguation | 'reject' | 'compatible' = 'compatible',
): ResolvedZonedTime {
  const wall = localAsUtc(local);
  const { offsets, earlierOffset } = clockOffsets(wall, timezone);
  const matches = verifiedCandidates(wall, timezone, offsets);
  const ambiguous = matches.length > 1;
  const nonexistent = matches.length === 0;
  if (nonexistent && disambiguation !== 'compatible') {
    throw new Error(`该当地钟点在 ${timezone} 不存在（时区跳时或跳日）。请核对记录；仅在知道原始 UTC 偏移时手动指定。`);
  }
  if (ambiguous && disambiguation === 'reject') {
    throw new Error(`该当地钟点在 ${timezone} 出现两次。请选择出生记录对应的较早或较晚一次。`);
  }

  const useLater = disambiguation === 'later';
  const chosen = matches[useLater ? matches.length - 1 : 0];
  const utcDate = chosen?.utcDate ?? new Date(wall - earlierOffset * 1000);
  const offsetSeconds = chosen?.offsetSeconds ?? getTimezoneOffsetSeconds(utcDate, timezone);
  return {
    utcDate,
    offsetSeconds,
    offsetMinutes: Math.round(offsetSeconds / 60),
    daylightSaving: isDaylightSaving(utcDate, timezone),
    note: nonexistent ? '时区切换，该钟点不存在，已顺延至切换之后'
      : ambiguous ? `时区切换，该钟点出现两次，已采用较${useLater ? '晚' : '早'}的一次` : undefined,
    ambiguous,
    nonexistent,
  };
}

/** 给定两端偏移不同的窗口，查找切换偏移的第一个 UTC 秒。 */
function findOffsetTransition(start: number, end: number, offsetBefore: number, timezone: string): number {
  while (end - start > 1000) {
    const middle = start + Math.floor((end - start) / 2000) * 1000;
    if (getTimezoneOffsetMilliseconds(new Date(middle), timezone) === offsetBefore) start = middle;
    else end = middle;
  }
  return end;
}

/** 解析当地日期实际覆盖的首末时刻及正午参考时刻。 */
export function resolveLocalDay(date: string, timezone: string, fixedOffset?: string): { start: Date; end: Date; reference: ResolvedZonedTime } {
  const local = parseLocalDateTime(date, '00:00');
  const { year, month, day } = local;
  if (fixedOffset !== undefined) {
    const reference = fixedOffsetTimeToUtc({ ...local, hour: 12 }, fixedOffset);
    const noon = reference.utcDate.getTime();
    return { start: new Date(noon - DAY_MS / 2), end: new Date(noon + DAY_MS / 2 - 1), reference };
  }
  const wallStart = utcFields(year, month, day);
  const wallEnd = wallStart + DAY_MS;
  // IANA 时区偏移的绝对值不到 24 小时，且该三日窗口至多有一次切换。
  const windowStart = wallStart - DAY_MS;
  const windowEnd = wallEnd + DAY_MS;
  const offsetBefore = getTimezoneOffsetMilliseconds(new Date(windowStart), timezone);
  const offsetAfter = getTimezoneOffsetMilliseconds(new Date(windowEnd), timezone);
  const transition = offsetBefore === offsetAfter
    ? windowEnd
    : findOffsetTransition(windowStart, windowEnd, offsetBefore, timezone);

  // 分别在两段固定偏移里取与所选日期相交的区间，包含重复或跳过午夜的情况。
  const startBefore = wallStart - offsetBefore;
  const endBefore = Math.min(wallEnd - offsetBefore, transition);
  const startAfter = Math.max(wallStart - offsetAfter, transition);
  const endAfter = wallEnd - offsetAfter;
  const hasBefore = startBefore < endBefore;
  const hasAfter = startAfter < endAfter;
  if (!hasBefore && !hasAfter) {
    throw new Error(`当地日期 ${date} 在时区 ${timezone} 不存在（整日被跳过），请选择正确的日期或时区`);
  }

  const wallNoon = wallStart + DAY_MS / 2;
  const noonBefore = wallNoon - offsetBefore;
  const noonAfter = wallNoon - offsetAfter;
  const hasNoonBefore = noonBefore >= startBefore && noonBefore < endBefore;
  const hasNoonAfter = noonAfter >= startAfter && noonAfter < endAfter;
  const ambiguous = hasNoonBefore && hasNoonAfter;
  const nonexistent = !hasNoonBefore && !hasNoonAfter;
  // 最早的正午优先；正午被跳过时，优先取切换后同日的首个可用时刻。
  const useBefore = hasNoonBefore || !hasAfter;
  const utcDate = new Date(useBefore
    ? (hasNoonBefore ? noonBefore : endBefore - 1)
    : (hasNoonAfter ? noonAfter : startAfter));
  const offsetSeconds = (useBefore ? offsetBefore : offsetAfter) / 1000;
  return {
    start: new Date(hasBefore ? startBefore : startAfter),
    end: new Date((hasAfter ? endAfter : endBefore) - 1),
    reference: {
      utcDate,
      offsetSeconds,
      offsetMinutes: Math.round(offsetSeconds / 60),
      daylightSaving: isDaylightSaving(utcDate, timezone),
      ambiguous,
      nonexistent,
      note: nonexistent ? '当地正午不存在，已采用当日的有效时刻作为参考'
        : ambiguous ? '当地正午出现两次，已采用较早的一次作为参考' : undefined,
    },
  };
}

/** 把 UTC 时刻格式化为指定时区的本地时间字符串。 */
export function formatInTimezone(
  utcDate: Date,
  timezone: string,
  withZone = false,
): string {
  const local = getZonedParts(utcDate, timezone);
  const pad = (n: number) => String(n).padStart(2, '0');
  const base = `${local.year}-${pad(local.month)}-${pad(local.day)} ${pad(local.hour)}:${pad(local.minute)}`;
  return withZone ? `${base} (${getTimezoneAbbreviation(utcDate, timezone)})` : base;
}

/** 解析公历 YYYY-MM-DD 与 HH:mm（或 HH:mm:ss）。 */
export function parseLocalDateTime(date: string, time: string): LocalDateTime {
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date.trim());
  const timeMatch = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(time.trim());
  if (!dateMatch) throw new Error(`无法解析日期：${date}（应为 YYYY-MM-DD）`);
  if (!timeMatch) throw new Error(`无法解析时间：${time}（应为 HH:mm 或 HH:mm:ss）`);
  const [, y, m, d] = dateMatch;
  const [, hh, mm, ss] = timeMatch;
  const local = {
    year: Number(y),
    month: Number(m),
    day: Number(d),
    hour: Number(hh),
    minute: Number(mm),
    second: Number(ss ?? 0),
  };
  validateLocalDateTime(local);
  return local;
}
