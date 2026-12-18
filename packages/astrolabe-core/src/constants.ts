import type { PlanetId, SignId } from './types';

export interface SignDef {
  id: SignId;
  /** 中文全称 */
  name: string;
  /** 中文简称 */
  short: string;
  /** 占星符号 */
  symbol: string;
  element: Element;
  modality: Modality;
  /** 守护星 */
  ruler: PlanetId;
  /** 古典守护星（若与现代不同） */
  traditionalRuler?: PlanetId;
  /** 关键词 */
  keywords: string[];
}

export type Element = 'fire' | 'earth' | 'air' | 'water';
export type Modality = 'cardinal' | 'fixed' | 'mutable';

export const ELEMENT_NAMES: Record<Element, string> = {
  fire: '火象',
  earth: '土象',
  air: '风象',
  water: '水象',
};

export const MODALITY_NAMES: Record<Modality, string> = {
  cardinal: '基本宫',
  fixed: '固定宫',
  mutable: '变动宫',
};

export const SIGNS: readonly SignDef[] = [
  { id: 'aries', name: '白羊座', short: '白羊', symbol: '♈', element: 'fire', modality: 'cardinal', ruler: 'mars', keywords: ['开创', '直接', '行动'] },
  { id: 'taurus', name: '金牛座', short: '金牛', symbol: '♉', element: 'earth', modality: 'fixed', ruler: 'venus', keywords: ['稳定', '感官', '积累'] },
  { id: 'gemini', name: '双子座', short: '双子', symbol: '♊', element: 'air', modality: 'mutable', ruler: 'mercury', keywords: ['信息', '灵活', '表达'] },
  { id: 'cancer', name: '巨蟹座', short: '巨蟹', symbol: '♋', element: 'water', modality: 'cardinal', ruler: 'moon', keywords: ['情感', '记忆', '守护'] },
  { id: 'leo', name: '狮子座', short: '狮子', symbol: '♌', element: 'fire', modality: 'fixed', ruler: 'sun', keywords: ['表达', '创造', '被看见'] },
  { id: 'virgo', name: '处女座', short: '处女', symbol: '♍', element: 'earth', modality: 'mutable', ruler: 'mercury', keywords: ['分析', '服务', '打磨'] },
  { id: 'libra', name: '天秤座', short: '天秤', symbol: '♎', element: 'air', modality: 'cardinal', ruler: 'venus', keywords: ['平衡', '关系', '审美'] },
  { id: 'scorpio', name: '天蝎座', short: '天蝎', symbol: '♏', element: 'water', modality: 'fixed', ruler: 'pluto', traditionalRuler: 'mars', keywords: ['深度', '掌控', '转化'] },
  { id: 'sagittarius', name: '射手座', short: '射手', symbol: '♐', element: 'fire', modality: 'mutable', ruler: 'jupiter', keywords: ['探索', '信念', '远方'] },
  { id: 'capricorn', name: '摩羯座', short: '摩羯', symbol: '♑', element: 'earth', modality: 'cardinal', ruler: 'saturn', keywords: ['责任', '结构', '长期主义'] },
  { id: 'aquarius', name: '水瓶座', short: '水瓶', symbol: '♒', element: 'air', modality: 'fixed', ruler: 'uranus', traditionalRuler: 'saturn', keywords: ['创新', '独立', '群体'] },
  { id: 'pisces', name: '双鱼座', short: '双鱼', symbol: '♓', element: 'water', modality: 'mutable', ruler: 'neptune', traditionalRuler: 'jupiter', keywords: ['共情', '消融', '想象'] },
] as const;

export interface PlanetDef {
  id: PlanetId;
  name: string;
  symbol: string;
  /** 该星体代表的核心主题 */
  keyword: string;
  /** 一句话描述 */
  summary: string;
  /** 是否为占星意义上的「行星」（日、月计入） */
  luminary?: boolean;
}

export const PLANETS: readonly PlanetDef[] = [
  { id: 'sun', name: '太阳', symbol: '☉', keyword: '自我与意志', summary: '意识核心、生命力与人生方向', luminary: true },
  { id: 'moon', name: '月亮', symbol: '☽', keyword: '情绪与安全感', summary: '情感需求、反应模式与内在小孩', luminary: true },
  { id: 'mercury', name: '水星', symbol: '☿', keyword: '思维与沟通', summary: '思考方式、语言表达与信息传递' },
  { id: 'venus', name: '金星', symbol: '♀', keyword: '喜好与价值', summary: '审美、关系模式与金钱价值观' },
  { id: 'mars', name: '火星', symbol: '♂', keyword: '行动与欲望', summary: '驱动力、冲突方式与精力流向' },
  { id: 'jupiter', name: '木星', symbol: '♃', keyword: '扩张与信念', summary: '成长机会、乐观基调与意义追求' },
  { id: 'saturn', name: '土星', symbol: '♄', keyword: '限制与责任', summary: '结构、长期课题与成熟之路' },
  { id: 'uranus', name: '天王星', symbol: '♅', keyword: '突破与突变', summary: '独立需求、革新浪潮与个人觉醒' },
  { id: 'neptune', name: '海王星', symbol: '♆', keyword: '消融与理想', summary: '想象、慈悲与难以捉摸的渴望' },
  { id: 'pluto', name: '冥王星', symbol: '♇', keyword: '转化与掌控', summary: '深层动力、危机重生与不可逆改变' },
] as const;

export interface HouseDef {
  id: number;
  name: string;
  alias: string;
  keyword: string;
  /** 宫位所属的「身体领域」简述，用于解读速查 */
  topic: string;
}

/** 十二宫：宫名、别名与主题。 */
export const HOUSES: readonly HouseDef[] = [
  { id: 1, name: '第一宫', alias: '命宫', keyword: '自我与身体', topic: '性格、外表、第一印象与人生基调' },
  { id: 2, name: '第二宫', alias: '财帛宫', keyword: '金钱与价值观', topic: '收入、财产、消费习惯与自我价值感' },
  { id: 3, name: '第三宫', alias: '兄弟宫', keyword: '沟通与学习', topic: '表达、思维、短途出行与兄弟姐妹' },
  { id: 4, name: '第四宫', alias: '家庭宫', keyword: '家庭与根', topic: '原生家庭、居住环境与内在安全感' },
  { id: 5, name: '第五宫', alias: '子女宫', keyword: '创造与欢愉', topic: '恋爱、子女、兴趣创作与自我享受' },
  { id: 6, name: '第六宫', alias: '奴仆宫', keyword: '日常与服务', topic: '日常工作、健康习惯与照护事务' },
  { id: 7, name: '第七宫', alias: '婚姻宫', keyword: '关系与契约', topic: '伴侣、合作、公开对手与一对一关系' },
  { id: 8, name: '第八宫', alias: '死亡宫', keyword: '共享与转化', topic: '深层心理、共同财务、亲密与生死议题' },
  { id: 9, name: '第九宫', alias: '高等教育宫', keyword: '信念与远方', topic: '高等教育、哲学信仰、长途旅行与出版' },
  { id: 10, name: '第十宫', alias: '事业宫', keyword: '事业与声望', topic: '职业、社会地位、公众形象与人生目标' },
  { id: 11, name: '第十一宫', alias: '朋友宫', keyword: '社群与愿望', topic: '朋友、同事、社群、理想与未来愿望' },
  { id: 12, name: '第十二宫', alias: '隐匿宫', keyword: '潜意识与隐退', topic: '潜意识、隐秘事务、独处、疗愈与机构' },
] as const;

export interface AspectDef {
  id: string;
  name: string;
  /** 精确角度 */
  angle: number;
  /** 容许度（度） */
  orb: number;
  nature: 'harmonious' | 'challenging' | 'neutral';
  color: string;
  /** 是否属于「主要相位」 */
  major: boolean;
  /** 几何符号，用于相位格 */
  symbol: string;
}

export const ASPECTS: readonly AspectDef[] = [
  { id: 'conjunction', name: '合相', angle: 0, orb: 8, nature: 'neutral', color: '#b8443c', major: true, symbol: '☌' },
  { id: 'sextile', name: '六合', angle: 60, orb: 6, nature: 'harmonious', color: '#2e8b62', major: true, symbol: '⚹' },
  { id: 'square', name: '刑相', angle: 90, orb: 7, nature: 'challenging', color: '#c0392b', major: true, symbol: '□' },
  { id: 'trine', name: '拱相', angle: 120, orb: 7, nature: 'harmonious', color: '#2f6fb5', major: true, symbol: '△' },
  { id: 'opposition', name: '对分相', angle: 180, orb: 8, nature: 'challenging', color: '#7b4fa8', major: true, symbol: '⚬' },
] as const;

/** 次要相位（默认关闭）。 */
export const MINOR_ASPECTS: readonly AspectDef[] = [
  { id: 'semisextile', name: '半六合', angle: 30, orb: 2, nature: 'neutral', color: '#9aa0a6', major: false, symbol: '⚺' },
  { id: 'semisquare', name: '半刑相', angle: 45, orb: 2, nature: 'challenging', color: '#b07d4a', major: false, symbol: '∠' },
  { id: 'quincunx', name: '梅花相', angle: 150, orb: 2, nature: 'challenging', color: '#8d7b5a', major: false, symbol: '⚻' },
] as const;

export const ASPECT_NATURE_NAMES: Record<AspectDef['nature'], string> = {
  harmonious: '顺畅',
  challenging: '张力',
  neutral: '融合',
};

/** 星座序号：0 = 白羊 … 11 = 双鱼。 */
export interface DignityTable {
  /** 入庙（守护）：一星可守护两个星座，如水星掌双子 / 处女。 */
  domicile: readonly number[];
  /** 旺相（擢升）。 */
  exaltation: readonly number[];
  /** 失势（对宫守护）。 */
  detriment: readonly number[];
  /** 落陷（对宫擢升）。 */
  fall: readonly number[];
}

/**
 * 行星尊贵的「庙 / 旺 / 陷 / 落」对应星座。
 *
 * 七曜依 William Lilly《Christian Astrology》的经典尊贵表；
 * 天王星、海王星、冥王星按现代占星通行口径（天王旺天蝎落金牛、海王旺狮子落水瓶、冥王旺白羊落天秤）。
 * 注意庙 / 陷、旺 / 落必为对宫：失势 = 庙的对宫，落陷 = 旺的对宫。
 */
export const DIGNITY_TABLES: Record<PlanetId, DignityTable> = {
  sun: { domicile: [4], exaltation: [0], detriment: [10], fall: [6] },
  moon: { domicile: [3], exaltation: [1], detriment: [9], fall: [7] },
  mercury: { domicile: [2, 5], exaltation: [5], detriment: [8, 11], fall: [11] },
  venus: { domicile: [1, 6], exaltation: [11], detriment: [0, 7], fall: [5] },
  mars: { domicile: [0, 7], exaltation: [9], detriment: [1, 6], fall: [3] },
  jupiter: { domicile: [8, 11], exaltation: [3], detriment: [2, 5], fall: [9] },
  saturn: { domicile: [9, 10], exaltation: [6], detriment: [3, 4], fall: [0] },
  uranus: { domicile: [10], exaltation: [7], detriment: [4], fall: [1] },
  neptune: { domicile: [11], exaltation: [4], detriment: [5], fall: [10] },
  pluto: { domicile: [7], exaltation: [0], detriment: [1], fall: [6] },
};

export const DIGNITY_NAMES = {
  domicile: '入庙',
  exaltation: '旺相',
  detriment: '失势',
  fall: '落陷',
} as const;

export const DIGNITY_MEANING: Record<keyof typeof DIGNITY_NAMES, string> = {
  domicile: '该星体在此星座能量顺畅，天然胜任相关事务',
  exaltation: '能量被高度放大，容易过度用力，但总体有力',
  detriment: '需要在意的领域容易用力过猛或别扭',
  fall: '能量难以施展，需要后天主动补足',
};
