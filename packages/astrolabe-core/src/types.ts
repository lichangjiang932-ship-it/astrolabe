/** 领域模型类型定义。 */

export type SignId =
  | 'aries'
  | 'taurus'
  | 'gemini'
  | 'cancer'
  | 'leo'
  | 'virgo'
  | 'libra'
  | 'scorpio'
  | 'sagittarius'
  | 'capricorn'
  | 'aquarius'
  | 'pisces';

export type PlanetId =
  | 'sun'
  | 'moon'
  | 'mercury'
  | 'venus'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'uranus'
  | 'neptune'
  | 'pluto';

export type PointId = 'ascendant' | 'midheaven' | 'descendant' | 'imum-coeli' | 'north-node' | 'south-node';

/** 宫位制。 */
export type HouseSystem = 'placidus' | 'porphyry' | 'whole-sign' | 'equal';

export interface GeoLocation {
  latitude: number;
  longitude: number;
  /** IANA 时区名，例如 Asia/Shanghai */
  timezone: string;
  /** 地点名称 */
  name?: string;
  /** 海拔（米），可选 */
  altitude?: number;
}

/** 出生信息输入。 */
export interface BirthInput {
  /** 出生日期，YYYY-MM-DD */
  date: string;
  /** 当地钟表时间，HH:mm 或 HH:mm:ss */
  time: string;
  /** 城市库 id（内置离线城市库） */
  cityId?: string;
  /** 直接指定经纬度（优先于 cityId） */
  latitude?: number;
  longitude?: number;
  /** IANA 时区名（优先于 cityId 推导） */
  timezone?: string;
  /** 地点显示名（手动经纬度时使用） */
  name?: string;
  /** 出生时间是否未知（旧版完整本命盘接口以当地正午作数学近似） */
  timeUnknown?: boolean;
  /** 重复钟点选择：未指定时不猜测是哪一次。 */
  timeDisambiguation?: 'earlier' | 'later';
  /** 记录已明确注明的固定 UTC 偏移，如 +08:00；优先于历史时区推断。 */
  utcOffset?: string;
}

/** 解析后的出生信息。 */
export interface ResolvedBirth {
  input: BirthInput;
  /** 对应的 UTC 时刻 */
  utcDate: Date;
  /** 历算实际使用的 UTC 偏移（秒）。 */
  offsetSeconds: number;
  /** 取整到分钟的兼容字段。 */
  offsetMinutes: number;
  /** 时区规则推定的夏令时标记；固定偏移不推断夏令时。 */
  daylightSaving: boolean;
  /** 重复钟点、日期盘参考时刻等精度说明。 */
  timeNote?: string;
  location: GeoLocation;
}

/** 星体位置。 */
export interface PlanetPosition {
  id: PlanetId;
  /** 视黄经（热带黄道，当日真黄道） */
  longitude: number;
  /** 视黄纬 */
  latitude: number;
  /** 地心距离（AU） */
  distance: number;
  /** 每日黄经变化量（度/日），负值为逆行 */
  speed: number;
  /** 是否逆行 */
  retrograde: boolean;
}

/** 特殊点（上升点、中天、北交点等）。 */
export interface PointPosition {
  id: PointId;
  name: string;
  longitude: number;
}

/** 相位。 */
export interface Aspect {
  /** 起点星体 */
  from: AspectBody;
  /** 终点星体 */
  to: AspectBody;
  /** 相位 id，见 ASPECTS */
  aspect: string;
  /** 相位名 */
  name: string;
  /** 实际角距 */
  angle: number;
  /** 偏离精确角度的度数 */
  orb: number;
  /** 是否为精确相位（容许度内） */
  applying: boolean;
  nature: 'harmonious' | 'challenging' | 'neutral';
}

/** 可参与相位的对象：星体或特殊点。 */
export type AspectBody = PlanetId | PointId;

/** 星体在某宫某星座的落位。 */
export interface Placement {
  planet: PlanetId;
  /** 所在宫序 1-12 */
  house: number;
  /** 所在星座序号 0-11 */
  sign: number;
  /** 星座内度数 */
  degree: number;
  minute: number;
}

/** 尊贵状态。 */
export interface Dignity {
  planet: PlanetId;
  kind: 'domicile' | 'exaltation' | 'detriment' | 'fall';
  name: string;
  meaning: string;
}

/** 元素 / 模式分布。 */
export interface Distribution {
  fire: number;
  earth: number;
  air: number;
  water: number;
  cardinal: number;
  fixed: number;
  mutable: number;
}

/** 只知道出生日期时可计算的星体资料，不含轴点或宫位。 */
export interface DateOnlyChart {
  /** 参考时刻：当地正午；若不存在，则取该日内的有效时刻 */
  birth: ResolvedBirth;
  planets: PlanetPosition[];
  /** 当地日期最早与最晚时刻的月亮黄经（度），按时间顺序，可跨越 0° */
  moonRange: { start: number; end: number };
}

/** 一张本命盘。 */
export interface NatalChart {
  birth: ResolvedBirth;
  /** 儒略日（UT） */
  julianDay: number;
  /** 黄赤交角（度） */
  obliquity: number;
  /** 地方恒星时（度），即 RAMC */
  ramc: number;
  /** 实际用于计算宫头的宫位制（可能因极区退化而不同于请求值） */
  houseSystem: HouseSystem;
  /** 十二宫宫头黄经，索引 0 对应第一宫 */
  cusps: number[];
  angles: {
    ascendant: number;
    midheaven: number;
    descendant: number;
    imumCoeli: number;
  };
  /** 上升点与天顶点的角速度（度/日），用于判断相位入相位 / 分离 */
  angleSpeeds: { ascendant: number; midheaven: number };
  planets: PlanetPosition[];
  points: PointPosition[];
  aspects: Aspect[];
  dignities: Dignity[];
  placements: Placement[];
  distribution: Distribution;
  /** 命宫主星（宫头星座的守护星）落点 */
  chartRuler: { planet: PlanetId; sign: number; house: number; longitude: number } | null;
  /** 极区等异常情况下宫位制退化提示 */
  warnings: string[];
}

/** 行运盘。 */
export interface TransitChart {
  /** 行运时刻（UTC） */
  date: Date;
  /** 行运星体位置 */
  planets: PlanetPosition[];
  /** 行运星与本命盘（星体 + 轴点）的相位 */
  aspects: Aspect[];
  /** 与本命盘相比发生变化的本命星体 */
  highlights: { planet: PlanetId; text: string }[];
}

/** 解读条目。 */
export interface InterpretationItem {
  id: string;
  /** 标题，例如「太阳落白羊座」 */
  title: string;
  /** 分组标题 */
  category: string;
  keywords: string[];
  text: string;
  /** 重要度 1-3 */
  weight: number;
}

export interface InterpretationReport {
  /** 总体基调 */
  summary: string;
  /** 关键词 */
  keywords: string[];
  items: InterpretationItem[];
}
