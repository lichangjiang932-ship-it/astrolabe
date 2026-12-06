/**
 * 十二时辰。
 *
 * 时辰是中国人对一天十二段的划分，每段两小时，以地支命名。
 * 占星盘对出生时刻极其敏感：上升点在两小时内通常会走过一整个星座，
 * 所以用时辰排盘时必须说明代表时刻与区间。
 */

export type Wuxing = '木' | '火' | '土' | '金' | '水';

export interface Shichen {
  id: string;
  /** 地支 */
  branch: string;
  /** 时辰名，如「子时」 */
  name: string;
  /** 十二生肖 */
  animal: string;
  /** 起始钟点 */
  start: string;
  /** 结束钟点 */
  end: string;
  /** 代表时刻（钟点） */
  mid: string;
  /** 传统时刻名 */
  moment: string;
  /** 方位 */
  direction: string;
  /** 地支五行 */
  wuxing: Wuxing;
}

/** 十二时辰，顺序按一日时间排列，子时居首（23:00–01:00）。 */
export const SHICHEN: readonly Shichen[] = [
  { id: 'zi', branch: '子', name: '子时', animal: '鼠', start: '23:00', end: '01:00', mid: '00:00', moment: '夜半', direction: '正北', wuxing: '水' },
  { id: 'chou', branch: '丑', name: '丑时', animal: '牛', start: '01:00', end: '03:00', mid: '02:00', moment: '鸡鸣', direction: '东北', wuxing: '土' },
  { id: 'yin', branch: '寅', name: '寅时', animal: '虎', start: '03:00', end: '05:00', mid: '04:00', moment: '平旦', direction: '正东', wuxing: '木' },
  { id: 'mao', branch: '卯', name: '卯时', animal: '兔', start: '05:00', end: '07:00', mid: '06:00', moment: '日出', direction: '东南', wuxing: '木' },
  { id: 'chen', branch: '辰', name: '辰时', animal: '龙', start: '07:00', end: '09:00', mid: '08:00', moment: '食时', direction: '东南', wuxing: '土' },
  { id: 'si', branch: '巳', name: '巳时', animal: '蛇', start: '09:00', end: '11:00', mid: '10:00', moment: '隅中', direction: '正南', wuxing: '火' },
  { id: 'wu', branch: '午', name: '午时', animal: '马', start: '11:00', end: '13:00', mid: '12:00', moment: '日中', direction: '正南', wuxing: '火' },
  { id: 'wei', branch: '未', name: '未时', animal: '羊', start: '13:00', end: '15:00', mid: '14:00', moment: '日昳', direction: '西南', wuxing: '土' },
  { id: 'shen', branch: '申', name: '申时', animal: '猴', start: '15:00', end: '17:00', mid: '16:00', moment: '哺时', direction: '西南', wuxing: '金' },
  { id: 'you', branch: '酉', name: '酉时', animal: '鸡', start: '17:00', end: '19:00', mid: '18:00', moment: '日入', direction: '正西', wuxing: '金' },
  { id: 'xu', branch: '戌', name: '戌时', animal: '狗', start: '19:00', end: '21:00', mid: '20:00', moment: '黄昏', direction: '西北', wuxing: '土' },
  { id: 'hai', branch: '亥', name: '亥时', animal: '猪', start: '21:00', end: '23:00', mid: '22:00', moment: '人定', direction: '西北', wuxing: '水' },
];

/** 五行配色。 */
export const WUXING_COLOR: Record<Wuxing, string> = {
  木: '#74d69b',
  火: '#ff7a5e',
  土: '#d9a85f',
  金: '#e5e0ce',
  水: '#58c6ea',
};

/** 由出生日期与时辰，得到代表时刻与前后各一小时的区间。 */
export interface ShichenWindow {
  /** 代表时刻（当地钟表时间） */
  mid: { date: string; time: string };
  /** 区间起点（当地钟表时间） */
  start: { date: string; time: string };
  /** 区间终点（当地钟表时间） */
  end: { date: string; time: string };
}

function shiftDate(date: string, days: number): string {
  const [y, m, d] = date.split('-').map(Number);
  const base = Date.UTC(y, m - 1, d);
  const next = new Date(base + days * 86400000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${next.getUTCFullYear()}-${pad(next.getUTCMonth() + 1)}-${pad(next.getUTCDate())}`;
}

function hoursOf(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h + m / 60;
}

function clockOf(hours: number): string {
  const total = ((Math.round(hours * 60) % 1440) + 1440) % 1440;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
}

/** 时辰代表时刻的钟点。 */
export function shichenMidClock(shichen: Shichen): string {
  return clockOf(hoursOf(shichen.mid));
}

/**
 * 以代表时刻为中点，向前后各展开一小时，得到该时辰覆盖的两小时区间。
 * 子时跨零点：晚子时（23:00 后）起点在当日，终点在次日；
 * 早子时（00:00 后）起点在前一日，终点在当日。
 */
export function shichenWindow(date: string, time: string, shichen: Shichen): ShichenWindow {
  const t = hoursOf(time);
  const s = hoursOf(shichen.start);
  const e = hoursOf(shichen.end);
  const crossesMidnight = s > e;
  const lateHalf = crossesMidnight && t >= s;

  const startDate = crossesMidnight
    ? lateHalf
      ? date
      : shiftDate(date, -1)
    : date;
  const endDate = crossesMidnight ? (lateHalf ? shiftDate(date, 1) : date) : date;

  return {
    mid: { date, time },
    start: { date: startDate, time: shichen.start },
    end: { date: endDate, time: shichen.end },
  };
}

/** 由钟点反查所属时辰。 */
export function shichenOfTime(time: string): Shichen {
  const t = hoursOf(time);
  for (const item of SHICHEN) {
    const s = hoursOf(item.start);
    const e = hoursOf(item.end);
    const inside = s < e ? t >= s && t < e : t >= s || t < e;
    if (inside) return item;
  }
  return SHICHEN[0];
}

/** 时辰在 24 小时表盘上的中心角度（12 点方向为 00:00，顺时针）。 */
export function shichenAngle(shichen: Shichen): number {
  return (hoursOf(shichen.mid) / 24) * 360;
}
