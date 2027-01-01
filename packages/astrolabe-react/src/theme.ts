import type { AspectBody } from '@astrolabe/core';

/** 盘面配色与排版参数。 */
export interface AstrolabeTheme {
  /** 盘面底色 */
  background: string;
  /** 可选的仪表外圈。 */
  rim?: string;
  /** 圆环与分割线 */
  ring: string;
  /** 主文字 */
  text: string;
  /** 次要文字 */
  muted: string;
  /** 宫位线 */
  houseLine: string;
  /** 刻度线 */
  tick: string;
  /** 行运星体高亮色 */
  transit: string;
  /** 本命星体颜色 */
  natal: string;
  /** 字体 */
  font: string;
  /** 行运叠加透明度 */
  transitOpacity: number;
  /** 相位线颜色表 */
  aspectColors: Record<string, string>;
  /** 十二星座环的四元素配色 */
  elementColors: Record<string, string>;
  /** 背景透明度 */
  backdrop: string;
}

/**
 * 元素配色：低饱和矿物色。
 * 火（陶土红）/ 土（鼠尾草绿）/ 风（灰紫蓝）/ 水（灰青）。
 * 只用于星座环带、图例和元素条，不铺到大面积界面上。
 */
export const ELEMENT_COLORS: Record<string, string> = {
  fire: '#c18d79',
  earth: '#a6a081',
  air: '#aaa4b2',
  water: '#809ba8',
};

/**
 * 夜观星图：曜石暖墨盘面 + 古铜主强调。
 * 相位色收为四族：合相黄铜、刑冲陶土、拱六合灰青、次要石墨；
 * 再配合实线 / 虚线 / 点线区分，不单靠颜色传达吉凶。
 */
export const defaultTheme: AstrolabeTheme = {
  background: '#15120e',
  rim: '#1d1913',
  ring: '#5a5042',
  text: '#ede5d6',
  muted: '#b8b0a1',
  houseLine: '#3a3329',
  tick: '#756a59',
  transit: '#c9a66b',
  natal: '#e8dfcc',
  font: '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", system-ui, -apple-system, sans-serif',
  transitOpacity: 0.82,
  aspectColors: {
    conjunction: '#c9a66b',
    sextile: '#8ea5b4',
    square: '#b88272',
    trine: '#8ea5b4',
    opposition: '#b88272',
    semisextile: '#948a7c',
    semisquare: '#a28d6c',
    quincunx: '#948a7c',
  },
  elementColors: ELEMENT_COLORS,
  backdrop: 'rgba(201,166,107,0.05)',
};

/** 羊皮纸手稿：适合打印与白天阅读的暖色浅主题。 */
export const lightTheme: AstrolabeTheme = {
  ...defaultTheme,
  background: '#faf6ed',
  rim: '#efe6d6',
  ring: '#b7aa93',
  text: '#2a2823',
  muted: '#716b5e',
  houseLine: '#d8cdb9',
  tick: '#a89b85',
  transit: '#8a6637',
  natal: '#2b2823',
  transitOpacity: 0.86,
  aspectColors: {
    conjunction: '#8a6637',
    sextile: '#4f7183',
    square: '#9c5143',
    trine: '#4f7183',
    opposition: '#8a5d58',
    semisextile: '#7e776a',
    semisquare: '#8f6f3f',
    quincunx: '#6f6a5e',
  },
  elementColors: {
    fire: '#9a5547',
    earth: '#65734a',
    air: '#5c687a',
    water: '#496b79',
  },
  backdrop: 'rgba(90,70,40,0.05)',
};

/** 盘面几何参数（viewBox 坐标，半径 100）。 */
export interface WheelGeometry {
  /** 外圈半径（星座环外沿） */
  zodiacOuter: number;
  /** 星座环内沿 */
  zodiacInner: number;
  /** 星座符号所在半径 */
  signGlyphRadius: number;
  /** 星体符号所在半径 */
  planetRadius: number;
  /** 星体度数标签半径 */
  degreeRadius: number;
  /** 宫位数字半径 */
  houseNumberRadius: number;
  /** 相位线裁剪半径 */
  aspectClip: number;
  /** 上升点黄经 */
  ascendant: number;
}

export const defaultGeometry: Omit<WheelGeometry, 'ascendant'> = {
  zodiacOuter: 100,
  // 星座环带加宽到 18 单位：星座符号（半径 89）与度数数字（半径 97.5）各占一层，
  // 不再像以前那样都挤在半径 92 而互相压住。
  zodiacInner: 82,
  signGlyphRadius: 89,
  planetRadius: 71,
  // 度数标签放在两环上（59 与 47），交替错开。
  // 标签宽度约 13 单位（"25°15′℞"），相邻星体显示角间隔 10°：
  // 两环错开后相邻标签的中心距 = √(59² + 47² − 2·59·47·cos10°) ≈ 15.2，刚好大于「半宽之和 13 + 留白 1」。
  // 内环下沿 45 与宫位数字（39 + 3.8）之间仍留 2.2，不会互压。
  degreeRadius: 59,
  // 宫位数字让开内环标签（圆心 39、半径 3.8 到 42.8，内环标签下沿 45.6）
  houseNumberRadius: 39,
  aspectClip: 36,
};

/**
 * 黄经 → 盘面角度（自 12 点方向起，逆时针为正）。
 *
 * 约定：上升点位于 9 点方向（角度 90°），黄道度数沿逆时针方向递增，
 * 这与西方占星标准盘面一致（北半球）。
 */
export function screenAngle(longitude: number, ascendant: number): number {
  return (((longitude - ascendant + 90) % 360) + 360) % 360;
}

/** 黄经 → 盘面坐标。 */
export function project(longitude: number, radius: number, ascendant: number): { x: number; y: number } {
  const angle = (screenAngle(longitude, ascendant) * Math.PI) / 180;
  return {
    x: -Math.sin(angle) * radius,
    y: -Math.cos(angle) * radius,
  };
}

/** 环上两点之间的路径（用于相位弦线）。 */
export function chord(
  from: { longitude: number },
  to: { longitude: number },
  radius: number,
  ascendant: number,
): string {
  const a = project(from.longitude, radius, ascendant);
  const b = project(to.longitude, radius, ascendant);
  return `M ${a.x.toFixed(2)} ${a.y.toFixed(2)} L ${b.x.toFixed(2)} ${b.y.toFixed(2)}`;
}

/** 相位两端点的名称映射。 */
export const ASPECT_BODY_LABEL: Record<string, string> = {
  sun: '太阳',
  moon: '月亮',
  mercury: '水星',
  venus: '金星',
  mars: '火星',
  jupiter: '木星',
  saturn: '土星',
  uranus: '天王星',
  neptune: '海王星',
  pluto: '冥王星',
  ascendant: '上升点',
  midheaven: '天顶点',
};

/**
 * 强制占星符号使用「文本呈现」。
 *
 * ♈ ♉ ☉ ♀ 等字符在多数系统里默认是 emoji 呈现，会被渲染成彩色方块；
 * 追加变体选择符 U+FE0E 后可退回单色字形。
 */
export function glyph(symbol: string): string {
  return `${symbol}\uFE0E`;
}
export function bodyLabel(id: AspectBody | string): string {
  return ASPECT_BODY_LABEL[id] ?? String(id);
}
