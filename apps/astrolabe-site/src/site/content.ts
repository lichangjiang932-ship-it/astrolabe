/** 站点知识内容。核心定义（星座、宫位、星体、相位）一律从 @astrolabe/core 读取，
 *  这里只补充内核未内置的展示性说明，避免两处定义漂移。 */

import { SIGNS, type SignId } from '@astrolabe/core';

/** 星座的标准日期区间（热带黄道）。 */
export const SIGN_SPAN: Record<SignId, string> = {
  aries: '03.21 — 04.19',
  taurus: '04.20 — 05.20',
  gemini: '05.21 — 06.21',
  cancer: '06.22 — 07.22',
  leo: '07.23 — 08.22',
  virgo: '08.23 — 09.22',
  libra: '09.23 — 10.23',
  scorpio: '10.24 — 11.22',
  sagittarius: '11.23 — 12.21',
  capricorn: '12.22 — 01.19',
  aquarius: '01.20 — 02.18',
  pisces: '02.19 — 03.20',
};

/** 星座拉丁名。 */
export const SIGN_LATIN: Record<SignId, string> = {
  aries: 'Aries',
  taurus: 'Taurus',
  gemini: 'Gemini',
  cancer: 'Cancer',
  leo: 'Leo',
  virgo: 'Virgo',
  libra: 'Libra',
  scorpio: 'Scorpio',
  sagittarius: 'Sagittarius',
  capricorn: 'Capricorn',
  aquarius: 'Aquarius',
  pisces: 'Pisces',
};

/** 元素配色（与站点 CSS 变量一致）。 */
export const ELEMENT_COLOR: Record<string, string> = {
  fire: '#ff7a5e',
  earth: '#a8d472',
  air: '#8fb6ff',
  water: '#5ec9dd',
};

/**
 * 十二星座各自的主色。
 *
 * 不是随机取色：四个元素各占一段色域 —— 火象是红橙金、土象是苔绿与褐、
 * 风象是天蓝与薄荷、水象是青蓝与紫罗兰。星体环因此形成一条完整光谱，
 * 同时仍能靠色相归属读出元素。
 */
export const SIGN_COLOR: Record<SignId, string> = {
  aries: '#ff7a5e',
  taurus: '#e5a64f',
  gemini: '#8fb6ff',
  cancer: '#5ec9dd',
  leo: '#ffc85c',
  virgo: '#a8d472',
  libra: '#f2a6cf',
  scorpio: '#bb82e8',
  sagittarius: '#ff9a5c',
  capricorn: '#b09a72',
  aquarius: '#63e0d2',
  pisces: '#7f9dff',
};

/** 星体中文名。 */
export const PLANET_CN: Record<string, string> = {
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
};

/** 相位配色（与站点 CSS 变量一致）。 */
export const ASPECT_COLOR: Record<string, string> = {
  conjunction: '#f0c27b',
  sextile: '#56d8b4',
  square: '#ff7a5e',
  trine: '#7fb2ff',
  opposition: '#ef6ba8',
  semisextile: '#8d87a8',
  semisquare: '#c98f52',
  quincunx: '#7a7096',
};

/** 相位性质中文名。 */
export const ASPECT_NATURE_CN: Record<string, string> = {
  harmonious: '顺畅',
  challenging: '张力',
  neutral: '融合',
};

/** 十星各自的色相：由日月的暖金渐次走向外行星的冷色。 */
export const PLANET_COLOR: Record<string, string> = {
  sun: '#ffd98a',
  moon: '#e8e3d2',
  mercury: '#7fb2ff',
  venus: '#f2a6cf',
  mars: '#ff7a5e',
  jupiter: '#f2a154',
  saturn: '#b09a72',
  uranus: '#63e0d2',
  neptune: '#7f9dff',
  pluto: '#bb82e8',
};

/**
 * 十二宫按三合局分组着色：
 * 1-5-9、2-6-10、3-7-11、4-8-12 各成一组，对应四元素。
 */
export const HOUSE_COLOR: Record<number, string> = {
  1: '#ff7a5e',
  5: '#ff7a5e',
  9: '#ff7a5e',
  2: '#a8d472',
  6: '#a8d472',
  10: '#a8d472',
  3: '#7fb2ff',
  7: '#7fb2ff',
  11: '#7fb2ff',
  4: '#5ec9dd',
  8: '#5ec9dd',
  12: '#5ec9dd',
};

/** 四种盘式各自的强调色。 */
export const MODE_COLOR: Record<string, string> = {
  Natal: '#f0c27b',
  Synastry: '#ef6ba8',
  Return: '#ff7a5e',
  Progression: '#63e0d2',
};

/**
 * 章节色相。
 *
 * 每个章节有自己的主色，编号、标题上标与背景晕染都跟着它走 ——
 * 向下滚动就像沿着一条光谱移动，这是页面不显得单调的主要来源。
 */
export const SECTION_ACCENT: Record<string, string> = {
  precision: '#56d8b4',
  live: '#f0c27b',
  signs: '#f2a6cf',
  houses: '#7fb2ff',
  planets: '#ff9a5c',
  aspects: '#bb82e8',
  modes: '#63e0d2',
  engine: '#e5a64f',
};

export const ELEMENT_LABEL: Record<string, string> = {
  fire: '火象',
  earth: '土象',
  air: '风象',
  water: '水象',
};

export const MODALITY_LABEL: Record<string, string> = {
  cardinal: '基本',
  fixed: '固定',
  mutable: '变动',
};

export interface ModeDef {
  index: string;
  name: string;
  en: string;
  desc: string;
  points: string[];
}

/** 四种排盘模式。 */
export const MODES: ModeDef[] = [
  {
    index: '01',
    name: '本命盘',
    en: 'Natal',
    desc: '出生那一刻的天空。它给出十颗星体的真实位置、十二宫的分割，以及一切解读的坐标系。',
    points: ['日 · 月 · 升三主轴', '十大星体与交点', '四轴 ASC / MC / DSC / IC', '元素与模式分布'],
  },
  {
    index: '02',
    name: '合盘',
    en: 'Synastry',
    desc: '把两张盘叠在同一张黄道上，看彼此的星体落在对方的哪一宫、交出哪些相位。',
    points: ['交叉相位表', '双方宫位落位', '同名星体互动', '中点盘与关系要点'],
  },
  {
    index: '03',
    name: '返照',
    en: 'Return',
    desc: '太阳回到本命位置的那一刻，被折算成精确到秒的时刻，再与本命黄经逐秒比对。',
    points: ['太阳返照（年度）', '月亮返照（月度）', '黄经偏差自检', '跨年时刻处理'],
  },
  {
    index: '04',
    name: '推运',
    en: 'Progression',
    desc: '以「一天代表一年」的古典法则推进本命盘，把时间压缩成可读的人生节拍。',
    points: ['次级推运盘', '推运星与本命相位', '流年（profections）', '行运叠加（可关闭）'],
  },
];

export interface EngineDef {
  index: string;
  title: string;
  text: string;
  formula?: string;
}

/** 内核的三条主线。 */
export const ENGINE: EngineDef[] = [
  {
    index: '01',
    title: '时间与时区',
    text: '占星盘依赖精确的当地钟表时间，天文历算却需要 UTC。偏移量取自运行时自带的 IANA tzdata，换算保留秒；跳时拒绝排盘，重复钟点必须指明较早或较晚的一次，记录写明 UTC 偏移时按原偏移执行。',
    formula: 'local → UTC → 回读实际偏移 → 回验通过才成立',
  },
  {
    index: '02',
    title: '星历与轴点',
    text: '天文历算使用 astronomy-engine：太阳取视黄经，月亮取地心黄经黄纬，其余行星取含光行差的地心视黄经。轴点由地方视恒星时 RAMC 与当日真黄赤交角反解，极区退化为 Porphyry 并标注实际宫制。',
    formula: 'λ_ASC = atan2(cos α,\n  −(sin α · cos ε + tan φ · sin ε))',
  },
  {
    index: '03',
    title: '宫位与相位',
    text: 'Placidus 按时角域求解，不在黄经上迭代：方程在各自定义域内单调，二分求根，精度远高于 1 角秒。相位对每一对天体取最短角距，与定义角比较后只取偏离最小的那一个相位。',
    formula: 'sep = |λ₁ − λ₂|  →  取偏离精确角最小的相位',
  },
];

/** 宫位制说明。 */
export const HOUSE_SYSTEMS: { name: string; rule: string }[] = [
  { name: 'Placidus（普拉西德）', rule: '按时间划分象限，地平线到天顶的路径三等分' },
  { name: 'Porphyry（波菲利）', rule: '黄道上的象限三等分；极区自动降级为此制' },
  { name: 'Whole sign（整宫制）', rule: '命宫所在星座整体为第一宫，每宫 30°' },
  { name: 'Equal（等宫制）', rule: '以上升点为起点，每宫 30°' },
];

/** 导航结构。 */
export const NAV: { id: string; label: string; en: string }[] = [
  { id: 'precision', label: '精度', en: 'PRECISION' },
  { id: 'live', label: '活盘', en: 'LIVE' },
  { id: 'signs', label: '星座', en: 'SIGNS' },
  { id: 'houses', label: '宫位', en: 'HOUSES' },
  { id: 'planets', label: '星体', en: 'PLANETS' },
  { id: 'aspects', label: '相位', en: 'ASPECTS' },
  { id: 'modes', label: '盘式', en: 'MODES' },
  { id: 'engine', label: '内核', en: 'ENGINE' },
];

/** 星座按元素 / 模式分组，供筛选器使用。 */
export const ELEMENT_GROUPS = [
  { id: 'all', label: '全部' },
  { id: 'fire', label: '火象' },
  { id: 'earth', label: '土象' },
  { id: 'air', label: '风象' },
  { id: 'water', label: '水象' },
];

export const MODALITY_GROUPS = [
  { id: 'all', label: '全部' },
  { id: 'cardinal', label: '基本' },
  { id: 'fixed', label: '固定' },
  { id: 'mutable', label: '变动' },
];

export const SIGN_ORDER = SIGNS.map((s) => s.id);
