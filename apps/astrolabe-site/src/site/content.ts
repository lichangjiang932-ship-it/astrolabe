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

/** 元素配色：低饱和矿物色，只用于图表与图例，不铺满界面。 */
export const ELEMENT_COLOR: Record<string, string> = {
  fire: '#c18d79',
  earth: '#a6a081',
  air: '#aaa4b2',
  water: '#809ba8',
};

/**
 * 十二星座各自的主色。
 *
 * 不是随机取色：四个元素各占一段色域 —— 火象是陶土与蜜金、土象是苔绿与古铜、
 * 风象是雾蓝与灰紫、水象是青灰与黛蓝。整体压低了饱和与明度，
 * 让十二色环像旧星图上的矿物颜料，而不是霓虹灯带。
 */
export const SIGN_COLOR: Record<SignId, string> = {
  aries: '#c58d7b',
  taurus: '#b6a37d',
  gemini: '#a6a9b5',
  cancer: '#86a3ac',
  leo: '#c9a26f',
  virgo: '#a5aa8a',
  libra: '#b5a2a6',
  scorpio: '#918fa3',
  sagittarius: '#c29773',
  capricorn: '#a89b85',
  aquarius: '#90a5ac',
  pisces: '#909cb2',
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

/**
 * 相位配色：按「四族」统一着色 —— 合相为金，和谐（六合 / 拱）为雾蓝，
 * 挑战（刑 / 冲）为陶土，补充与次要相位为灰褐。颜色表达家族，文字标签说明性质。
 */
export const ASPECT_COLOR: Record<string, string> = {
  conjunction: '#c9a66b',
  sextile: '#8ea5b4',
  square: '#b88272',
  trine: '#8ea5b4',
  opposition: '#b88272',
  semisextile: '#948a7c',
  semisquare: '#948a7c',
  quincunx: '#948a7c',
};

/** 相位四族：用于图例与颜色归并。 */
export const ASPECT_FAMILIES: { id: string; name: string; note: string; color: string }[] = [
  { id: 'conjunction', name: '合相', note: '0° · 两股能量重叠', color: ASPECT_COLOR.conjunction },
  { id: 'harmonious', name: '和谐', note: '60° / 120° · 顺畅协作', color: ASPECT_COLOR.sextile },
  { id: 'challenging', name: '挑战', note: '90° / 180° · 张力与拉扯', color: ASPECT_COLOR.square },
  { id: 'supplementary', name: '补充', note: '30° / 45° / 135° / 150° · 次要微调', color: ASPECT_COLOR.semisquare },
];

/** 相位性质中文名。 */
export const ASPECT_NATURE_CN: Record<string, string> = {
  harmonious: '顺畅',
  challenging: '张力',
  neutral: '融合',
};

/** 十星各自的色相：由日月的暖金渐次走向外行星的青灰与黛紫。 */
export const PLANET_COLOR: Record<string, string> = {
  sun: '#d8b67a',
  moon: '#d9c9b3',
  mercury: '#a9a6b0',
  venus: '#c79a98',
  mars: '#bb8674',
  jupiter: '#b99b74',
  saturn: '#a69a83',
  uranus: '#8fa7a2',
  neptune: '#8b9eb0',
  pluto: '#9b8fa1',
};

/**
 * 十二宫按三合局分组着色：
 * 1-5-9、2-6-10、3-7-11、4-8-12 各成一组，对应四元素。
 */
export const HOUSE_COLOR: Record<number, string> = {
  1: '#c18d79',
  5: '#c18d79',
  9: '#c18d79',
  2: '#a6a081',
  6: '#a6a081',
  10: '#a6a081',
  3: '#aaa4b2',
  7: '#aaa4b2',
  11: '#aaa4b2',
  4: '#809ba8',
  8: '#809ba8',
  12: '#809ba8',
};

/** 四种盘式各自的强调色。 */
export const MODE_COLOR: Record<string, string> = {
  Natal: '#c9a66b',
  Synastry: '#bf9391',
  Return: '#bf8d7c',
  Progression: '#8ea5a3',
};

/**
 * 章节色相。
 *
 * 每个章节有自己的主色，编号、标题上标与背景晕染都跟着它走 ——
 * 向下滚动就像沿着一条光谱移动，这是页面不显得单调的主要来源。
 */
export const SECTION_ACCENT: Record<string, string> = {
  precision: '#9aaea6',
  live: '#d0b58c',
  origins: '#d2b27c',
  ancient: '#b79a78',
  modern: '#a3aa8a',
  signs: '#c59a95',
  houses: '#9ba8b3',
  planets: '#bf8b7a',
  aspects: '#a69ba9',
  modes: '#9aa89d',
  factcheck: '#c58f80',
  engine: '#c8aa7a',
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
  { id: 'origins', label: '源流', en: 'ORIGINS' },
  { id: 'ancient', label: '古盘', en: 'ANCIENT' },
  { id: 'modern', label: '今盘', en: 'MODERN' },
  { id: 'signs', label: '星座', en: 'SIGNS' },
  { id: 'houses', label: '宫位', en: 'HOUSES' },
  { id: 'planets', label: '星体', en: 'PLANETS' },
  { id: 'aspects', label: '相位', en: 'ASPECTS' },
  { id: 'modes', label: '盘式', en: 'MODES' },
  { id: 'factcheck', label: '辨伪', en: 'FACT CHECK' },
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

/* ============================================================
   03 源流 · 四千年时间线
   ============================================================ */

export interface TimelineEntry {
  year: string;
  place: string;
  title: string;
  text: string;
  sphere: 'west' | 'china';
}

export const TIMELINE: TimelineEntry[] = [
  {
    year: '前 410',
    place: '巴比伦',
    sphere: 'west',
    title: '世界上最早的私人命盘',
    text: '一块楔形文字泥板记下那个夜晚的行星位置：月在天蝎之螯、木星在双鱼、金星在金牛、土星在巨蟹、火星在双子。它现藏牛津阿什莫林博物馆（AB 251），年代可考到公元前 410 年 4 月 29 日。',
  },
  {
    year: '前 5 世纪',
    place: '曾国 · 湖北',
    sphere: 'china',
    title: '二十八宿画上漆箱盖',
    text: '1978 年发掘的曾侯乙墓，出土漆箱盖上绘着二十八宿名称与青龙、白虎图像——这是目前所见把二十八宿与四象相配的最早实物。',
  },
  {
    year: '前 3—前 2 世纪',
    place: '亚历山大里亚',
    sphere: 'west',
    title: '希腊化占星成形',
    text: '巴比伦的星象征兆在希腊化世界被改造成「按出生时刻推算个人」的体系。希腊语 horoskopos 意为「看时辰者」，指上升点——horoscope 一词由此而来。',
  },
  {
    year: '公元 2 世纪',
    place: '亚历山大里亚',
    sphere: 'west',
    title: '托勒密写下《四书》',
    text: '《四书》（Tetrabiblos）把黄道、行星、相位与宫位整理成一部教科书，成为此后一千多年拉丁与阿拉伯占星的底本。托勒密是严谨的天文学家，但没有证据表明他造过或用过星盘仪器。',
  },
  {
    year: '约 530',
    place: '亚历山大里亚',
    sphere: 'west',
    title: '现存最早的星盘专著',
    text: '约翰·菲洛波诺斯写下《论星盘的使用与制造》；更早的塞翁《星盘论》（约 364 年）已经失传。星盘不是占卜图，而是一台用球极投影做成、能模拟天球旋转的计算仪器。',
  },
  {
    year: '649—684',
    place: '敦煌',
    sphere: 'china',
    title: '敦煌星图：1339 颗星',
    text: '藏经洞出土的长卷星图（今藏大英图书馆，S.3326）绘星 1339 颗、星官 257 个：赤道带分十二段，北极区用极投影——比麦卡托早八百多年。',
  },
  {
    year: '九世纪 · 唐贞元',
    place: '长安',
    sphere: 'china',
    title: '星命术入华',
    text: '《都利聿斯经》由西域术士李弥干传译，七曜之外再添罗睺、计都；唐末五代又与本土术数合流，加上紫炁、月孛，成为「十一曜」。韩愈、杜牧、李贺的诗文里已见星命占辞。',
  },
  {
    year: '1247',
    place: '平江府 · 苏州',
    sphere: 'china',
    title: '苏州石刻天文图',
    text: '黄裳据元丰年间（1078—1085）实测绘图，王致远摹刻上石：以北极为心，刻星 1440 颗，画出赤道、黄道、银河与二十八宿宿度线。原碑今存苏州碑刻博物馆。',
  },
  {
    year: '1267',
    place: '元大都',
    sphere: 'china',
    title: '星盘第一次进入中国',
    text: '《元史·天文志》：「世祖至元四年，扎马鲁丁造西域仪象。」这位波斯天文学家带来七件仪器，第七件「兀速都儿剌不」就是星盘。',
  },
  {
    year: '1391',
    place: '伦敦',
    sphere: 'west',
    title: '乔叟为儿子写《论星盘》',
    text: '《坎特伯雷故事集》的作者写下英语世界第一部星盘教程，教儿子刘易斯使用这件「精妙的仪器」。此后三百年，星盘是欧洲天文学、航海与占星的通用计算器。',
  },
  {
    year: '1607',
    place: '处州 · 浙江',
    sphere: 'china',
    title: '第一部汉语星盘著作',
    text: '李之藻根据利玛窦口授、克拉维乌斯《星盘》一书编译《浑盖通宪图说》，万历三十四年刻于处州，后收入《四库全书》。',
  },
  {
    year: '1781 · 1846 · 1930',
    place: '欧洲 · 美国',
    sphere: 'west',
    title: '新行星加入星盘',
    text: '赫歇尔发现天王星（1781）；勒威耶算出一颗未知行星的位置，伽勒随即找到海王星（1846）；汤博发现冥王星（1930，2006 年被国际天文学联合会改划为矮行星）。占星从此不只「七政」。',
  },
  {
    year: '1860—1936',
    place: '伦敦 · 巴黎 · 加州',
    sphere: 'west',
    title: '从「算事件」转向「析性格」',
    text: '英国人艾伦·里奥（Alan Leo）把星盘从预言事件转向性格分析，并推向大众报刊；1936 年丹恩·鲁德雅尔（Dane Rudhyar）出版《占星学与人格》，引入荣格心理学，开出「心理占星」一脉。',
  },
  {
    year: '1985 · 2018',
    place: '伯克利 · 华盛顿',
    sphere: 'west',
    title: '被检验，也依然流行',
    text: '1985 年卡尔森的双盲实验登上 Nature，结论「不优于随机」。三十三年后，皮尤研究中心发现仍有 29% 的美国成年人相信占星。占星没有退场，只是与科学的边界被写清了——详见「辨伪」一章。',
  },
];

/* ============================================================
   判定标记：贯穿「古盘」「今盘」「辨伪」三章
   ============================================================ */

export type Verdict = 'fact' | 'myth' | 'tradition' | 'tested';

export const VERDICT_META: Record<Verdict, { label: string; en: string }> = {
  fact: { label: '可核验', en: 'VERIFIED' },
  myth: { label: '误传', en: 'MYTH' },
  tradition: { label: '传统', en: 'TRADITION' },
  tested: { label: '已检验', en: 'TESTED' },
};

/* ============================================================
   04 古盘 · 五件标本
   ============================================================ */

export interface RelicDef {
  id: 'astrolabe' | 'shipan' | 'qizheng' | 'ziwei' | 'starmap';
  tag: string;
  name: string;
  latin: string;
  era: string;
  lead: string;
  body: string[];
  facts: { k: string; v: string }[];
  check: { verdict: Verdict; text: string };
}

export const RELICS: RelicDef[] = [
  {
    id: 'astrolabe',
    tag: 'A · 仪器',
    name: '星盘',
    latin: 'Astrolabe',
    era: '希腊化 → 伊斯兰 → 欧洲',
    lead: '它不是一张画出来的盘，是一台能被握在手里的天球。',
    body: [
      '铜制圆盘分三层：底盘（母盘）刻着地平圈、天顶与等高圈；上面一层镂空的「星盘」带着黄道环与恒星的尖齿，随天球转动；一根照准仪（alidade）跨在盘面上，用来瞄准太阳或恒星。',
      '把照准仪对准太阳读出高度，再转动镂空星盘、把黄道上的太阳度数落到观测时刻，就能反推钟点、日出日落与恒星时。它的全部数学基础是球极投影——托勒密在《平球论》里写下的方法。',
      '在欧洲，它被乔叟写进给儿子的教材；在伊斯兰世界，它先是确定礼拜时刻与麦加方向的工具。中世纪的画里，星盘是「知识的象征」。',
    ],
    facts: [
      { k: '最早专著', v: '菲洛波诺斯《论星盘的使用与制造》，约 530 年' },
      { k: '传入中国', v: '1267 年扎马鲁丁携入元大都；1607 年《浑盖通宪图说》' },
      { k: '结构', v: '母盘 · 镂空星盘（rete）· 照准仪（alidade）' },
    ],
    check: {
      verdict: 'myth',
      text: '「托勒密发明了星盘」——没有任何证据；他留下的是投影方法，而不是一台仪器。',
    },
  },
  {
    id: 'shipan',
    tag: 'B · 中国',
    name: '式盘',
    latin: 'Shi Pan',
    era: '西汉 · 六壬与太乙',
    lead: '天盘圆，地盘方；转动天盘以择时，古书把这动作叫作「旋式正棋」。',
    body: [
      '式盘是汉代的一种占盘：方形地盘上刻天干地支、四维与二十八宿分度，圆形天盘叠在其上，可绕轴旋转。天圆地方的宇宙观被直接做进了器形。',
      '《史记·日者列传》写卜者「分策定卦，旋式正棋」——「式」就是栻，也就是这类星盘；「棋」是占算时摆正的小筹与棋子。',
      '1977 年，安徽阜阳双古堆一号墓（第二代汝阴侯夏侯灶，卒于公元前 165 年）出土六壬式盘、太乙九宫占盘与二十八宿圆盘，是首次发现的西汉早期天文仪器。',
    ],
    facts: [
      { k: '坐标', v: '赤道坐标 + 二十八宿，不排黄道十二宫' },
      { k: '用法', v: '六壬以「月将加时」：旋转天盘，把月将定在生时上' },
      { k: '出土', v: '阜阳双古堆 M1，1977 年；同出二十八宿圆盘与圭表' },
    ],
    check: {
      verdict: 'myth',
      text: '式盘不是「中国版黄道星盘」：它看二十八宿，不排十二星座，两套坐标不能直接互换。',
    },
  },
  {
    id: 'qizheng',
    tag: 'C · 十一曜',
    name: '七政四余',
    latin: 'Qizheng Siyu',
    era: '唐 → 明清',
    lead: '七颗真的，四颗看不见；十一颗星曜排成十二宫。',
    body: [
      '七政是日、月、火、水、木、金、土；四余是罗睺、计都、月孛、紫炁——四颗「看不见的星」。',
      '它们并非都在天上：罗睺、计都是月球白道与黄道的两个交点（所以与日月食有关）；月孛是月球轨道的远地点；紫炁则是纯粹虚构的一点，按「二十八年十闰」一周天推算。十一曜里，只有七曜能被眼睛看见。',
      '排盘时以太阳躔度与出生时辰定命宫，布十二宫（命宫、财帛、兄弟、田宅、子女、奴仆、夫妻、疾厄、迁移、官禄、福德、相貌），再排入十一曜与二十八宿度。',
    ],
    facts: [
      { k: '入华', v: '唐贞元中《都利聿斯经》，九世纪初《七曜攘灾决》' },
      { k: '定名', v: '「四余」之称约起于南宋初年，多见于道教典籍' },
      { k: '改动', v: '清初以西法改罗睺为升交点，星命家多沿用旧法（罗睺为降交点）' },
    ],
    check: {
      verdict: 'tradition',
      text: '四余的定义历代不一——光是「罗睺」一角，就先后当过升交点、降交点与远地点。',
    },
  },
  {
    id: 'ziwei',
    tag: 'D · 十二宫方格',
    name: '紫微斗数',
    latin: 'Zi Wei Dou Shu',
    era: '明代文献 → 当代',
    lead: '十二个宫、十四颗主星——一张不抬头看天的命盘。',
    body: [
      '紫微斗数的盘是 4×4 的方格，外圈十二宫，中央安命。它的「星」不是算出来的天体坐标：以农历生年、生月、生日、生时配合五行局，按歌诀把紫微星安到某一宫，其余星逐宫推排。',
      '星名多取自古代星官与道教神祇（紫微、天机、太阳、武曲……），但落宫位置与该时刻任何行星、恒星的天地位置无关。',
      '名称首见于明万历年间《紫微斗数捷览》（1581）与《续道藏》（1607，所收三卷实为更早的「十八飞星」）。托名五代宋初的陈抟所创，但现存古籍都出自明晚期，学界多认为非一人一时之作。',
    ],
    facts: [
      { k: '十二宫', v: '命宫 · 兄弟 · 夫妻 · 子女 · 财帛 · 疾厄 · 迁移 · 仆役 · 官禄 · 田宅 · 福德 · 父母' },
      { k: '本质', v: '以农历日期与时辰安星，不观测天体' },
      { k: '流布', v: '清末以降经台湾、香港传入内地，二十世纪末重新升温' },
    ],
    check: {
      verdict: 'myth',
      text: '「紫微斗数用的是天上的真星」——不是。它是按农历日期推演的符号系统，与七政四余只共享宫位名称。',
    },
  },
  {
    id: 'starmap',
    tag: 'E · 星图',
    name: '全天星图',
    latin: 'Star Atlas',
    era: '唐 · 宋',
    lead: '把整片星空摊平成一张纸，比麦卡托早八百年。',
    body: [
      '敦煌星图（约 649—684 年，S.3326）绘星 1339 颗、星官 257 个：赤道带分成十二段，从十二月起按每月太阳位置排布；北极区则用极投影单独成图。最亮星的位置误差约 1.5°—4°。',
      '苏州石刻天文图（1247 年）以北极为圆心，画恒显圈、赤道与恒隐圈三个同心圆，另加一条与赤道斜交 24° 的黄道，全图刻星 1440 颗。',
      '两幅图都是「给朝廷与农时的天」：中国传统星占看的是国事、分野与灾害。把出生那一刻画成一张个人的盘，属于另一条源流（见本章 B、C）。',
    ],
    facts: [
      { k: '敦煌星图', v: '大英图书馆 Or.8210/S.3326，清末自藏经洞流出' },
      { k: '苏州天文图', v: '苏州碑刻博物馆藏石，1961 年第一批全国重点文物保护单位' },
      { k: '对照', v: '欧洲第一册全天星图——拜耳《测天图》（1603）——晚于苏州碑约三百五十年' },
    ],
    check: {
      verdict: 'fact',
      text: '两幅图的年代与星数都可查证：1339 与 1440 颗。敦煌星图的年代曾被认为是「约 940 年」，靠避讳字与服饰断代前移到了 7 世纪。',
    },
  },
];

/* ============================================================
   05 今盘 · 流派与技法
   ============================================================ */

export interface SchoolDef {
  id: string;
  name: string;
  en: string;
  since: string;
  text: string;
}

export const SCHOOLS: SchoolDef[] = [
  {
    id: 'psychological',
    name: '心理占星',
    en: 'Psychological',
    since: '1936 —',
    text: 'Dane Rudhyar《占星学与人格》（1936）把星体当作心理功能与原型来读；1983 年 Liz Greene 与 Howard Sasportas 在伦敦创办心理占星中心，此后成为英语世界的通行读法。它借用了荣格的词，但不属于临床心理学。',
  },
  {
    id: 'hellenistic',
    name: '希腊化与古典复兴',
    en: 'Hellenistic Revival',
    since: '1990s —',
    text: '重新拾回托勒密、韦提乌斯·瓦伦斯笔下的技法：整宫制、年主星（profections）、黄道释放、主限。「推运」与「返照」两种盘式即源于此。',
  },
  {
    id: 'uranian',
    name: '汉堡学派 · 宇宙生物学',
    en: 'Uranian · Cosmobiology',
    since: '1920s —',
    text: '德国 Alfred Witte 创立汉堡学派：中点、90° 盘，以及 8 颗只存在于纸上的「外海王星」（Cupido、Hades、Zeus……）。Reinhold Ebertin 之后弃用假想行星、专攻中点，称宇宙生物学。',
  },
  {
    id: 'harmonic',
    name: '谐波',
    en: 'Harmonics',
    since: '1950s —',
    text: 'John Addey 把黄经乘以整数 n（倍谐波）再看图案：三分相是 3 次谐波上的合相。同一张盘，换一个 n，就换一种对称。',
  },
  {
    id: 'vedic',
    name: '吠陀占星',
    en: 'Jyotish',
    since: '古代印度 · 沿用至今',
    text: '采用恒星黄道：与热带黄道的零点相差一个岁差量（Lahiri 岁差 2025 年约 24°12′）。以 27 宿（nakshatra）、月亮宿与分期大运（dasha）为骨架；北方用菱形盘，南方用方形盘。',
  },
  {
    id: 'horary',
    name: '卜卦 · 择日 · 世俗',
    en: 'Horary · Electional · Mundane',
    since: '古典三支',
    text: '以发问的时刻起盘（卜卦）、挑一个吉利的时刻起盘（择日），或就用当天的天象论一国一城一业之事（世俗）。时间各不相同，语言却是同一套行星与宫位。',
  },
  {
    id: 'astrocartography',
    name: '地点占星',
    en: 'Astrocartography',
    since: '1970s —',
    text: 'Jim Lewis 把行星的上升、下降、中天、天底四条轴线投影到世界地图上：换一座城市，等于换一组四轴。它是「盘随地点变」最直观的一种画法。',
  },
  {
    id: 'popular',
    name: '大众占星',
    en: 'Popular Astrology',
    since: '1930s —',
    text: '报纸专栏把整张盘压缩成十二种「今日运势」，手机应用又把它做成社交语言。它离古典技法最远，却是今天大多数人第一次遇见占星的地方——也是「星座 = 太阳星座」这句简写的来处。',
  },
];

export interface TechniqueDef {
  name: string;
  en: string;
  what: string;
  scale: string;
  support: boolean;
}

/** 现代常用技法，以及它们在工作台里的实现情况。 */
export const TECHNIQUES: TechniqueDef[] = [
  { name: '本命盘', en: 'Natal', what: '出生时刻的天，其余一切的坐标原点', scale: '一次', support: true },
  { name: '合盘', en: 'Synastry', what: '两盘叠在同一黄道，看交叉相位与落宫', scale: '两人', support: true },
  { name: '太阳返照 · 月亮返照', en: 'Solar / Lunar Return', what: '太阳或月亮回到本命黄经的时刻重新起盘', scale: '年 · 月', support: true },
  { name: '次级推运', en: 'Secondary Progression', what: '出生后的一天当作一年，把时间压缩成节拍', scale: '一生', support: true },
  { name: '行运叠加', en: 'Transits', what: '此刻的真实天象叠到本命盘上', scale: '日 · 时', support: true },
  { name: '太阳弧', en: 'Solar Arc', what: '全部星体按同一弧度前移，看何时被点燃', scale: '一生', support: false },
  { name: '年主星', en: 'Annual Profection', what: '一年一宫，以时主星论流年', scale: '年', support: true },
  { name: '主限', en: 'Primary Directions', what: '按地球自转的时角推进，一度约当一年', scale: '一生', support: false },
  { name: '中点 · 90° 盘', en: 'Midpoints', what: '两颗星的中点被第三颗星触发', scale: '静态', support: false },
  { name: '谐波盘', en: 'Harmonics', what: '黄经乘以 n，看 n 等分的对称', scale: '静态', support: false },
  { name: '恒星黄道（吠陀）', en: 'Sidereal', what: '减去岁差，改用恒星零度起算', scale: '静态', support: false },
  { name: '卜卦 · 择日 · 世俗', en: 'Horary · Electional · Mundane', what: '以问事、择吉或天象本身起盘', scale: '何时', support: false },
];

/* ============================================================
   05 今盘 · 开源参照
   ============================================================ */

export interface OpenRefDef {
  id: string;
  name: string;
  /** 语言 / 许可 */
  stack: string;
  /** 借鉴了什么 */
  took: string;
  /** 没照搬什么 */
  skipped: string;
}

/**
 * 做这个工作台时对照过的开源项目。
 * 只记录「借鉴了哪一种做法」与「哪一条刻意不跟」，不照抄代码。
 */
export const OPEN_REFS: OpenRefDef[] = [
  {
    id: 'kerykeion',
    name: 'kerykeion',
    stack: 'Python · AGPL-3.0',
    took: '元素与模式（Elements / Qualities）给百分比而不是计数；月相、昼夜性；左下三角形的相位格；星体符号的去重叠排布（collision-aware decluttering）与多套配色主题。',
    skipped: 'AGPL 代码不直接引入——内核与组件全部自研，只对照它的口径与展示方式。',
  },
  {
    id: 'iztro',
    name: 'iztro',
    stack: 'TypeScript · MIT',
    took: '紫微斗数排盘。宫格里的信息分层——宫名在格内、主星辅星分层、四化以标签标出——影响了星体落位表把守护、逆行、出界做成徽章贴在同一行的做法。',
    skipped: '只借展示手法，不做紫微排盘：4×4 宫格只作为「四种盘面排版」之一在上面示意。',
  },
  {
    id: 'flatlib',
    name: 'flatlib',
    stack: 'Python · MIT',
    took: '古典占星把宫位制做成可切换项、恒星黄道另带 ayanamsa；本工作台同样把 Placidus / Porphyry / 整宫 / 等宫四种宫位制摆进出生资料里随时切换。',
    skipped: 'Alcabitius、Regiomontanus 等宫位制尚未实现，出生资料里不提供，也不冒充支持。',
  },
  {
    id: 'astro-natal-chart',
    name: '@bfhp/astro-natal-chart',
    stack: 'TypeScript · npm',
    took: '每颗行星按最紧密的相位着色，一眼看出哪几颗星「连着」；SVG 分层（底盘 → 黄道 → 宫线 → 相位 → 星体）与本工作台一致。',
    skipped: '不引入其运行时；轮盘分层与符号排布自行实现，并用 32 组 Swiss Ephemeris 基准逐点核对。',
  },
];

/* ============================================================
   11 辨伪 · 逐条裁决
   ============================================================ */

export interface ClaimDef {
  id: string;
  claim: string;
  verdict: Verdict;
  detail: string;
  source: string;
}

export const CLAIMS: ClaimDef[] = [
  {
    id: 'first-chart',
    claim: '最早的私人命盘，可追到公元前 410 年',
    verdict: 'fact',
    detail:
      '一块楔形文字泥板记下那晚月、木、金、土、火的位置，今藏牛津阿什莫林博物馆（AB 251）；学界公认它是现存最早的个体命盘。占星不是现代娱乐的发明，它有连续四千年的文献。',
    source: '阿什莫林博物馆 AB 251',
  },
  {
    id: 'sun-sign',
    claim: '「我是白羊座」＝ 星座的全部',
    verdict: 'tradition',
    detail:
      '热带占星里，太阳星座只说明出生时太阳落在哪一个 30°。一张完整的盘还有上升、天顶、月亮、其余行星与十二宫。只讲太阳星座，是 20 世纪 30 年代报纸专栏定下的简写。',
    source: '20 世纪报刊占星',
  },
  {
    id: 'ophiuchus',
    claim: '蛇夫座是第十三个星座，星座日期该重排',
    verdict: 'myth',
    detail:
      '1930 年国际天文学联合会划定的星座是「天上片区」：黄道确实穿过 13 个星座，但大小极不均——室女座约 45 天，天蝎座约 7 天，蛇夫座约 18 天。占星用的黄道十二宫是从春分点起的 12 个 30° 等分，与星座同名、不同物。「蛇夫座转正」是 2011 年以来反复出现的媒体误读。',
    source: 'IAU 星座边界 · EarthSky',
  },
  {
    id: 'precession',
    claim: '岁差让星盘与真实星空错开了约 24°',
    verdict: 'fact',
    detail:
      '地球自转轴进动使春分点约每 72 年西退 1°。从托勒密时代算起，热带黄道的零度与恒星背景已相差约 24°。印度占星用 Lahiri 岁差把它修回去（2025 年约 24°12′），西方热带占星约定不修；两条路各自自洽，不能混着得结论。',
    source: 'Swiss Ephemeris · Lahiri ayanamsa',
  },
  {
    id: 'birth-minute',
    claim: '出生时间差几分钟没关系',
    verdict: 'myth',
    detail:
      '上升点平均每 4 分钟走 1°，月亮每小时约走 0.5°。差五分钟，上升可能换一个星座；差两小时，月亮就换一座。这就是本站对时区、夏令时与历史钟表时间如此苛刻的原因。',
    source: '本站内核 · 时间与时区',
  },
  {
    id: 'mercury',
    claim: '水逆是水星真的倒着走，会带来霉运',
    verdict: 'myth',
    detail:
      '水星从没倒转。只是从地球看，它在太阳两侧折返——每年 3—4 次，每次约三周。「行星视运动与个人运势有关」也从未在受控实验里成立（见后三条）。',
    source: 'The Planetary Society',
  },
  {
    id: 'house-systems',
    claim: '宫位制只有一种，怎么分都一样',
    verdict: 'tradition',
    detail:
      '单是 Swiss Ephemeris 的标准文档就逐一列出了十五种以上的宫位制：时序的（Placidus）、等分的（整宫、等宫）、几何的（Regiomontanus、Campanus）……同一时刻换一种分法，行星落宫就变。本站只实现四种并逐点对照验证，其余宁可不做。',
    source: 'Swiss Ephemeris § 6.2',
  },
  {
    id: 'carlson',
    claim: '星盘能通过双盲检验吗',
    verdict: 'tested',
    detail:
      '1985 年，卡尔森（Shawn Carlson）在 Nature 发表双盲实验：28 位占星师评估 116 份命盘与性格档案的配对，命中率 34%，与盲猜的三分之一无异；而他们事前自估至少 50%。此后仍有方法学争论——再分析指出原始结论写得过满，但算出来的效应量也只有 0.1 左右，远不足以支撑「星盘能描述人格」。',
    source: 'Nature 318, 419–425 (1985)',
  },
  {
    id: 'mars',
    claim: '「火星效应」证明占星有效',
    verdict: 'tested',
    detail:
      '法国心理学家高奎兰报告：体育冠军更多在火星刚升起或过中天时出生。1996 年法国 CFEPP 按双方事先约定的方案检验 1066 名运动员，得 18.76%，期望值 18.2%——没有效应；后来的研究认为它与出生时间登记时的偏差有关。',
    source: 'CFEPP (1996)',
  },
  {
    id: 'twins',
    claim: '同一时刻出生的人，人生会相似',
    verdict: 'tested',
    detail:
      '「时间双胞胎」研究追踪 1958 年 3 月初在伦敦出生的 2101 人（平均出生间隔 4.8 分钟），在 110 项指标上两两比较：平均相关系数 −0.003，与随机配对无异。',
    source: 'Dean & Kelly (2003)',
  },
  {
    id: 'barnum',
    claim: '星座分析「说得很准」',
    verdict: 'tested',
    detail:
      '1948 年，佛瑞（Bertram Forer）给全班同一份从星座书里凑出来的性格描述，学生平均打 4.26 分（满分 5）。越笼统、两头都放一句话的说法，对谁似乎都成立——这就是「巴纳姆效应」。',
    source: 'Forer (1949) · Barnum effect',
  },
  {
    id: 'split',
    claim: '占星与天文学本来是一家吗',
    verdict: 'fact',
    detail:
      '17 世纪以前确实是一家：开普勒靠给贵族排星盘谋生，同时算出他的行星定律。此后天文学走向可检验的观测与理论，与占星分道。皮尤研究中心 2018 年调查显示，58% 的美国人认为占星「一点也不科学」。',
    source: 'NSF · Science & Engineering Indicators 2020',
  },
  {
    id: 'outer',
    claim: '天王星、冥王星和凯龙，古人早就知道',
    verdict: 'myth',
    detail:
      '天王星 1781 年由赫歇尔发现；海王星 1846 年靠计算预言位置后找到；冥王星 1930 年发现，2006 年被 IAU 改划为矮行星（占星界照旧使用）；凯龙星 1977 年才发现。现代占星盘里的「十星」，是十八到二十世纪天文观测一件件加上去的。',
    source: 'IAU · 行星发现史',
  },
  {
    id: 'four-remainders',
    claim: '四余是四颗看不见的星，紫微斗数用的也是真星',
    verdict: 'myth',
    detail:
      '罗睺、计都是白道与黄道的两个交点，月孛是月球远地点，紫炁纯属虚构点。紫微斗数更彻底：以农历日期与时辰安星，落宫与实际天象完全无关。它们是符号系统，不是观测记录。',
    source: '七政四余 · 紫微斗数文献',
  },
];

/** 辨伪一章的裁决计数。 */
export const VERDICT_COUNT: Record<Verdict, number> = CLAIMS.reduce(
  (acc, claim) => {
    acc[claim.verdict] += 1;
    return acc;
  },
  { fact: 0, myth: 0, tradition: 0, tested: 0 } as Record<Verdict, number>,
);

export interface SourceDef {
  label: string;
  note: string;
  href: string;
}

/** 出处：只列可直接打开的公开来源。 */
export const SOURCES: SourceDef[] = [
  {
    label: 'Nature 318, 419–425 (1985)',
    note: 'Carlson, S. · A double-blind test of astrology',
    href: 'https://www.nature.com/articles/318419a0',
  },
  {
    label: 'EarthSky',
    note: 'Is Ophiuchus the 13th constellation of the zodiac?',
    href: 'https://earthsky.org/constellations/ophiuchus-the-serpent-bearer-13th-constellation-zodiac/',
  },
  {
    label: 'The Planetary Society',
    note: 'What does “Mercury in retrograde” actually mean?',
    href: 'https://www.planetary.org/articles/what-does-mercury-in-retrograde-actually-mean',
  },
  {
    label: 'Pew Research Center (2018)',
    note: '“New Age” beliefs common among both religious and nonreligious Americans',
    href: 'https://www.pewresearch.org/short-reads/2018/10/01/new-age-beliefs-common-among-both-religious-and-nonreligious-americans/',
  },
  {
    label: 'NSF · NCSES',
    note: 'Science & Engineering Indicators 2020 · Public familiarity with S&T facts',
    href: 'https://www.ncses.nsf.gov/pubs/nsb20207/public-familiarity-with-s-t-facts',
  },
  {
    label: 'Swiss Ephemeris',
    note: 'Programmer’s documentation · § 6.2 House systems · ayanamsha',
    href: 'https://www.astro.com/swisseph/swisseph.htm',
  },
  {
    label: 'kerykeion',
    note: 'PyPI · Python natal chart library（Elements / Qualities、triangle aspect grid）',
    href: 'https://pypi.org/project/kerykeion/',
  },
  {
    label: 'iztro',
    note: 'GitHub · SylarLong/iztro（紫微斗数排盘，MIT）',
    href: 'https://github.com/SylarLong/iztro',
  },
  {
    label: 'flatlib',
    note: 'Read the Docs · Python library for traditional astrology',
    href: 'https://flatlib.readthedocs.io/',
  },
  {
    label: '@bfhp/astro-natal-chart',
    note: 'npm · SVG natal chart component（按最紧密相位着色）',
    href: 'https://www.npmjs.com/package/@bfhp/astro-natal-chart',
  },
  {
    label: 'British Library',
    note: 'Chinese star chart · Or.8210/S.3326',
    href: 'https://www.bl.uk/collection-items/chinese-star-chart',
  },
  {
    label: '清华大学科学博物馆',
    note: '星盘 · 历史',
    href: 'https://tsm.tsinghua.edu.cn/wp-content/uploads/2025/12/astrolabe/index.php/2025/11/24/his/',
  },
  {
    label: '人民论坛网',
    note: '星座文化的历史渊源与现代发展（十二星宫入华）',
    href: 'https://www.rmlt.com.cn/2025/0303/724361.shtml',
  },
  {
    label: '中安在线',
    note: '阜阳双古堆考古揭秘：六壬式盘、太乙九宫占盘与二十八宿圆盘',
    href: 'http://api.app.anhuinews.com/pc/content/9846578.html',
  },
  {
    label: '澎湃新闻',
    note: '全国首批！快看，苏州 6 件宝「碑」（苏州石刻天文图）',
    href: 'https://m.thepaper.cn/newsDetail_forward_23881793',
  },
];
