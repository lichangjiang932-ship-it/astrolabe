# 星盘 · Astrolabe

西方占星**本命盘 / 行运盘**的排盘与可视化工具集。整体结构对齐 [react-iztro](https://github.com/SylarLong/react-iztro)：把「排盘内核」「React 组件」「文档与演示站」拆成三层。

> 相比紫微斗数，西方占星的盘面是一张圆盘：十二星座构成外环，星体按黄经落在环上，
> 宫位用辐射线切分，中心区域画相位连线。

## 四个包

| 包 | 位置 | 职责 |
| --- | --- | --- |
| `@astrolabe/core` | `packages/astrolabe-core` | 框架无关的排盘内核：星体位置、宫位、相位、行运、中文解读文本库、内置城市库、Swiss Ephemeris 基准自检 |
| `@astrolabe/react` | `packages/astrolabe-react` | React 组件库：SVG 盘面、表格、解读面板、出生信息表单（含 Storybook 文档） |
| `@astrolabe/design` | `packages/astrolabe-design` | 两站共用的设计系统：设计令牌 + 顶栏 / 分段控件 / 按钮 / 面板 / 状态条 / 页脚等基础构件（纯 CSS，不含 React） |
| `@astrolabe/web` | `apps/astrolabe-web` | 星盘工作台：本命、合盘、返照与推运，附日期盘、交互轮盘、中文解读与「核对」页签 |
| `@astrolabe/site` | `apps/astrolabe-site` | 星盘网站：天体结构图谱展示站，内嵌实时排盘、浏览器内精度自检与十二星座／宫位／星体／相位知识结构 |

```
星盘/
├─ packages/
│  ├─ astrolabe-core/      # 排盘内核（可单独发布为 npm 包）
│  ├─ astrolabe-react/     # React 组件库（可单独发布）
│  └─ astrolabe-design/    # 设计系统（纯 CSS：令牌 + 基础构件）
└─ apps/
   ├─ astrolabe-web/       # Vite 演示站
   └─ astrolabe-site/      # Vite 展示站（网站）
```

### 一套视觉语言

两站不共用 React 组件，只共用 `packages/astrolabe-design/src/styles.css`：

- 颜色、线条、字体、字阶、阴影、动效都是 `--ab-*` 令牌，两个 app 自己的 `--astro-*` / `--void` / `--panel` 等变量只是这些令牌的别名；
- 外壳构件（`.ab-bar` 顶栏、`.ab-seg` 分段控件、`.ab-btn` 按钮、`.ab-panel` 发丝线面板、`.ab-status` 状态条、`.ab-foot` 页脚、`.ab-veil` 背景幕）两站共用同一套实现；
- 工作台「晨曦」浅色主题只需覆盖两个无法从令牌推导的字面量。

### 舞台层与微交互

设计系统只有 CSS，动效用原生指针事件驱动 CSS 变量，不引第三方动效库（借鉴 Magic UI / Motion Primitives 一类站点的通用手法，代码全部自写）：

- **背景幕四层**（`.ab-veil`）：色晕 → 漂移 mesh → 网格 → 两组闪烁星点 → 暗角 → 颗粒 → 指针光晕；指针光晕读 `--ab-x / --ab-y`，星点与暗角深浅主题各一套令牌；
- **顶栏**：`.ab-bar[data-scrolled='true']` 滚动后玻璃更实、底线变亮、下方落柔影（两站都接）；
- **按钮**：`.ab-btn--gold` 悬停时一道斜向高光扫过；`[data-magnetic]` 让首屏与顶栏主 CTA 最多偏移 5px 跟手；
- **面板**：`.ab-panel` 最上层背景是跟随 `--mx / --my` 的柔光（工作台 `useAmbient` 写入，颜色取该面板的 `--ab-panel-accent`）；
- **图谱站卡片**：`.relic / .claim / .stance__item / .school` 挂 `[data-spot]`，悬停时柔光跟着光标走（`site/usePremiumMotion.ts`）；
- **图谱站首屏**：标题「星盘」逐字入场 + 两字拼出一条连续渐变；各层按 0.1s 阶梯上浮；轮盘随光标 3D 微倾（±9° / ±7°）且外缘有一段锥形光弧旋转；`Planets / Houses / Aspects / Systems` 数字滚动计数；
- **入场与跑马灯**：`[data-reveal]` 上浮 + 去焦（blur → none）；`.marquee` 两端淡出、悬停暂停并提亮；
- 以上全部尊重 `prefers-reduced-motion`，触屏 / 无悬停设备跳过指针类效果。复核脚本：`.tmp/tools/premium-shots.mjs`。

所以工作台与图谱站是同一个作品的两面，而不是两套样式用链接拼起来。

## 快速开始

```bash
npm install          # 安装全部工作区依赖
npm run dev          # 启动演示站 → http://127.0.0.1:5180
npm run dev:site     # 启动展示站 → http://127.0.0.1:5181
npm run storybook    # 启动组件文档 → http://127.0.0.1:6006
npm test             # 运行 core 和 React 的测试
npm run build        # 构建 core → react → web → site
```

`npm run dev` 与 `npm run storybook` 会先构建两个包（演示站引用的是构建产物），
因此在全新克隆的仓库里直接执行即可，不需要手动先 `npm run build`。

首页载入一份示例。修改出生资料即可更新轮盘与「日 · 月 · 升」概览；宫位制、交点和容许度在「进阶参数」，行运叠加可单独打开。构建后可将 `apps/astrolabe-web/dist/` 部署到静态站点，无需 API 或数据库。

「星夜／晨曦」提供深色与浅色两套盘面配色。图鉴插画为项目内置 SVG，不依赖图床或远程字体。

## 展示站（apps/astrolabe-site）

`@astrolabe/site` 是面向阅读的网站，把内核的结构摊开成十二个章节：

| 章节 | 内容 |
| --- | --- |
| 01 精度 | 与 Swiss Ephemeris 的对照阈值、浏览器内实时自检、离线边界 |
| 02 活盘 | 可改出生日期／时间的实时本命盘，含盘面参数与十二宫落位 |
| 03 源流 | 从公元前 410 年的巴比伦泥板到 2018 年皮尤调查，十四个节点串起四千年 |
| 04 古盘 | 星盘仪器、汉代式盘、七政四余、紫微斗数、唐宋星图五件标本（含示意图与辨伪） |
| 05 今盘 | 八种现代流派、四种盘面排法、一张「工作台已实现 / 未实现」的技法账，以及「对照过的开源项目」（kerykeion / iztro / flatlib / @bfhp/astro-natal-chart 各借鉴了什么、不跟什么） |
| 06 十二星座 | 元素 × 模式矩阵，可按火土风水、基本固定变动筛选 |
| 07 十二宫 | 十二宫主题与四轴（ASC / DSC / MC / IC）示意 |
| 08 十大星体 | 十颗星的主题、摘要与庙旺陷落表 |
| 09 相位 | 五种主要相位与三种次要相位的角度、容许度与性质 |
| 10 四种盘式 | 本命、合盘、返照、推运 |
| 11 辨伪 | 十四条常见说法逐条裁决：可核验 / 传统 / 误传 / 已检验，可按类筛选并附出处 |
| 12 内核 | 时间与时区、星历与轴点、宫位与相位三条主线与公式 |

03、04、05、11 是新增的「人文与辨伪」四章：判定标签由同一份 `VERDICT_META` 驱动
（可核验 · 传统 · 误传 · 已检验），每张标本卡与每一条说法都标出裁决与出处；
「辨伪」末尾的参考链接全部可直接打开，与工作台的「核对」页签一起构成两层可验证：
**历算可以逐点核对，来历可以逐条查证**。

时间输入同时提供**精确钟点**与**十二时辰**两种读法：点选时辰会把钟点设为该时辰的代表时刻，
之后仍可微调到分钟；页面还会给出整段两小时内的**上升点范围**与跨越星座数，说明命宫是否唯一。
日期与时间控件均为自绘（不使用原生 `input[type=date]` / `type=time]`），
以免移动端被系统画成白底。

站内盘面由 `@astrolabe/core` 实时计算，与工作台共用同一套内核；
配色沿用主线的深紫夜幕与柔彩元素色；
不使用任何远程字体与图床，构建产物可直接部署为静态站点。

Windows 若构建时报 `esbuild` 无法访问或删除临时文件，可在项目根目录的 PowerShell 中改用项目内临时目录后重试：

```powershell
New-Item -ItemType Directory -Force .tmp | Out-Null
$env:TEMP = (Resolve-Path .tmp).Path
$env:TMP = $env:TEMP
npm run build
```

## 计算精度

内核不依赖任何在线服务：**天文历算**用 [astronomy-engine](https://github.com/cosminekitty/astronomy)，
**历史时区**用运行时自带的 tzdata（Node 与浏览器均内置）。

- 本项目按**地心视黄经、热带黄道**排盘。与 [Swiss Ephemeris](https://www.astro.com/swisseph/swephprg.htm) 的对照测试以同一 UTC、经纬度和宫位制计算；样本中十星黄经偏差小于 0.02°，端到端时区样本的上升、天顶和十二宫宫头偏差小于 0.01°。这些阈值是样本校验，不是任意输入的精度承诺。
  用 sweph 对 1900–2100 年间 800 组中纬度（34°S–60°N）随机样本逐点扫描：十星黄经最大偏差 65.7″（约 0.018°，出现在月球），其余行星均 ≤ 20.8″，太阳 ≤ 5.9″；上升点 ≤ 27.3″、宫头 ≤ 32.5″、天顶 ≤ 14.1″、地方视恒星时 ≤ 14.8″，黄赤交角 ≤ 0.07″，逆行判定无分歧。RAMC / ASC 的角秒级差异主要来自 sweph 使用 UT1（DUT1 为秒级）而内核按 UTC ≈ UT1 处理。
- 极区（`|纬度| ≥ 90° − 当日真黄赤交角`）请求 Placidus 时，改用 Porphyry；地理极点或无法定义上升点的时刻不显示完整盘。
- 跨平台比较时请核对出生记录用的是历史当地时间还是固定 UTC 偏移。例：[北京 1990 年 5 月采用夏令时](https://www.timeanddate.com/time/change/china/beijing?year=1990)，当地 12:00 对应 03:00 UTC；若记录明确写 UTC+08:00，则对应 04:00 UTC，两者上升点相差约 11.84°。

对照测试固化在 `packages/astrolabe-core/test/`，改算法后会立刻报警。

### 在浏览器里当场核对

浏览器里没有 sweph，所以基准值在构建期用 sweph（Moshier 星历）算好，随内核一起发布：
`packages/astrolabe-core/src/reference/samples.json`（16 个城市 × 2 个 1900–2100 年间的时刻，共 32 组），
`packages/astrolabe-core/src/reference/verify.ts` 导出 `verifyKernel()`，用当前内核重算全部样本并返回逐项最大偏差。

- 工作台「读盘与数据 → 核对」页签：逐项列出最大偏差、阈值与结果，并显示本盘的换算明细（UTC、偏移、儒略日、RAMC、黄赤交角、宫位制、交点类型、ASC / MC）。
- 图谱站「01 精度」章节：同一套基准，滚动到该章节时用访问者设备上的内核自动重算一次，也可手动重跑。
- `packages/astrolabe-core/test/reference.test.ts` 在测试里断言全部项目在阈值内。

阈值：十星与交点 72″（0.02°），四轴、宫头与地方恒星时 36″（0.01°），真黄赤交角 1″。
32 组基准样本上的实测最大偏差为 58.3″（月球），其余项目均 ≤ 27.2″。

## 核心用法

```ts
import {
  computeNatalChart,
  computeTransitChart,
  computeSynastry,
  computeSolarReturn,
  computeLunarReturn,
  computeProgressions,
  interpretChart,
} from '@astrolabe/core';

const chart = computeNatalChart({
  date: '1990-05-15',
  time: '12:00',
  cityId: 'beijing',        // 内置城市库；也可直接给 latitude/longitude/timezone
});

chart.angles.ascendant;     // 上升点黄经
chart.cusps;                // 十二宫宫头黄经
chart.planets;              // 十大星体位置（含逆行判定）
chart.aspects;              // 相位

const transit = computeTransitChart(chart, new Date('2026-06-15T12:00:00Z'));
const report = interpretChart(chart);   // 中文解读

// 合盘：两人交叉相位与宫位落位
const other = computeNatalChart({ date: '1992-11-08', time: '08:30', cityId: 'shanghai' });
const synastry = computeSynastry(chart, other);

// 太阳返照：太阳回到本命位置的精确时刻
const solar = computeSolarReturn(chart, 2026);
solar.date;                 // 返照时刻（UTC）
solar.deviation;            // 与本命黄经的偏差，用于自检

// 月亮返照
const lunar = computeLunarReturn(chart, new Date('2026-06-01T00:00:00Z'));

// 次级推运：一天代表一年
const progression = computeProgressions(chart, new Date('2026-12-06T12:00:00Z'));
```

React 端：

```tsx
import { Astrolabe, BiWheel, SynastryPanel, PlanetsTable } from '@astrolabe/react';
import '@astrolabe/react/styles.css';

<Astrolabe chart={chart} transit={transit} size={640} showTransit />
<BiWheel synastry={synastry} theme={defaultTheme} view={{ zoom: 1, x: 0, y: 0 }} />
<SynastryPanel synastry={synastry} />
```

## 四种排盘模式

顶部切换：**本命盘 / 合盘 / 返照 / 推运**。

| 模式 | 说明 |
| --- | --- |
| **本命盘** | 日、月、升与最紧密相位概览，完整本命盘、可选行运叠加与中文解读；出生时间未知时显示日期盘 |
| **合盘** | 双轮盘：内盘 A 方、外圈 B 方，中心绘制交叉相位；含关系要点、交叉相位表、双方宫位落位 |
| **返照** | 太阳返照（年度）/ 月亮返照（月度），精确到秒级时刻，界面显示黄经偏差自检 |
| **推运** | 次级推运（一天代表一年），推运星与本命盘的相位表 |

体验调研参考：[Astro-Seek](https://horoscopes.astro-seek.com/birth-chart-horoscope-online) 的专业参数、[Astrodienst](https://www.astro.com/faq/fq_fh_owtype_h.htm) 的图表与报表、[TimePassages](https://astrograph.com/birth-chart) 的日月升入口、[StellaLogic](https://stellalogicastro.com/zh) 对未知出生时间的处理。本站使用自身离线内核。

## 已实现

- **排盘**：十大星体 + 北交点 / 南交点（可选**平交点 / 真交点**）、上升 / 天顶 / 下降 / 天底四点
- **宫位制**：Placidus（默认）、Porphyry、整宫制、等宫制
- **相位**：合、六合、刑、拱、对分（可选半六合 / 半刑 / 梅花）
- **可调容许度**：三档预设（默认 / 紧凑 / 宽松）+ 逐相位微调 + 次要相位开关，修改即时重算
- **尊贵状态**：入庙 / 旺相 / 失势 / 落陷。七曜采用 Lilly《Christian Astrology》的经典表，天王星、海王星、冥王星采用现代表通行配置；同一颗星命中多档时取最强一档（入庙 &gt; 旺相 &gt; 失势 &gt; 落陷）。完整对照表见 [`docs/算法说明.md`](docs/算法说明.md) 第 8 节，`packages/astrolabe-core/test/dignity.test.ts` 对表的自洽性逐条断言。
- **行运盘**：行运星体位置、行运对本命盘的相位、行运提示
- **合盘**：交叉相位、宫位落位、关系要点
- **返照**：太阳返照、月亮返照
- **推运**：次级推运
- **中文解读**：星体×星座（120 条）、星体×宫位（120 条）、宫头底色（12 条）、
  星体组合专属解读（33 组）、相位性质说明、元素与模式分布、命宫与命主
- **离线城市库**：352 座城市（中文名 + 拼音 + 经纬度 + IANA 时区）

## 盘面交互

- **照片式预览**：点击本命盘或合盘的空白处，可打开无边框大图。绘图区铺满视口，盘面保持圆形，
  放大后可以拖过原先的方框范围。浮动的「系统全屏」按钮在浏览器允许时隐藏窗口界面，
  不支持时仍保留视口级预览；Esc 或右上角关闭按钮可退出。
- **自由缩放**：滚轮以指针为中心缩放（60% ~ 600%）、拖拽平移、双击复位；
  触屏支持双指捏合。缩放控件位于盘面**下方**，不遮挡星体与度数。
- **导出 PNG / SVG**：单轮盘、日期盘与合盘都可下载当前视图。PNG 为 2000×2000，SVG 可矢量缩放。
- **视觉加厚**：十二星座环按火 / 土 / 风 / 水四元素着色、宫头度数标注、
  宫序数字旁标注宫主星、单盘标注 ASC / DSC / MC / IC 四轴，行星按**最紧密的相位**着色。
- **度分精度**：星体标签显示「度 + 分 + 逆行」（如 `25°15′℞`），十二宫宫头在轮盘上标整度。
- **相位符号上线**：本命与合盘交叉相位用线条和符号区分；符号离圆边或其他符号太近时省略标记，
  相位线与表格数据保留。行运连线保留虚线样式。
- **真实度数指针**：星体符号因展开而偏离真实位置时，一条细线从符号指向星座环上的真实度数，
  符号位置与真实度数都能读出来。
- 放大后点击星体依然准确定位（缩放与点击互不干扰：拖拽以 4px 为阈值区分）。

### 盘面分层

从外到内各层文字的半径（viewBox 单位）：

| 层 | 半径 | 内容 |
| --- | --- | --- |
| 轴点 | 116 | ASC / DSC / MC / IC |
| 行运星体 | 104 | 行运星体符号 |
| 星座环度数 | 97.5 | 单盘每 10° 的数字 |
| 星座符号 | 89 | 十二星座符号 |
| 宫头度数 | 79.3 | 十二宫宫头度数 |
| 星体符号 | 71 | 本命星体符号 |
| 星体标签 | 59 / 47 | 度分标签，按展开顺序交替放在两环上（相邻标签中心距约 15.2，宽 13 的字样不再相压） |
| 宫位数字 | 39 | 宫序与宫主星 |
| 相位区 | 36 | 相位连线与符号 |

合盘外圈单独为 B 方的符号与度分标签留出间距。相位线两端投影在内侧相位圆上，
避免刑相、六合等短弦落在裁剪圆外。盘面仍使用原始黄经判定相位，调整的只是标签的显示位置。

## 分析面板

- **合盘 / 中点盘**：在「合盘 → 中点盘」查看双方同名星体的短弧中点、上升点与天顶点的中点，以及中点星体之间的内部相位。
  它是计算明细，不另绘带宫位的轮盘。交叉相位参考评分使用「合盘互动」表里的相位（含轴点），权重由本项目定义，不是关系匹配度。
  已参考 [Kerykeion](https://kerykeion.net/python-library) 和 [Stellium](https://stellium.readthedocs.io/en/latest) 的中点盘与双盘分析功能；本项目仍用原有离线内核。
- **相位格（aspect grid）**：左下三角排布（相位对称，只列一次）：行头是较晚的星体、列头是较早的星体，
  交叉格内标相位符号与容许度，按相位色淡染底；表头顺带标出每颗星的星座符号（元素色）。
- **年度流年（profections）**：逐年列出流年命宫、被激活的本命宫位与该年主星。
- **月相**：按日月黄经差绘制被照亮比例与阶段名称。
- **元素 / 模式平衡**（`analyzeBalance`）：100% 堆叠条 + 颗数 / 占比 + 「居首 / 缺失」结论句；
  只计十颗行星，颜色取设计系统令牌（`--ab-fire / earth / air / water`、`--ab-amber / azure / magenta`），深浅主题自动切换。
- **盘面结构（结构页签）**：昼夜（太阳几何高度、古典命主星）与月相并排成卡；半球分布（东 / 西、地平线上 / 下）；
  **赤纬与出界**——由黄经、黄纬与黄赤交角换算赤纬 `sin δ = sin β·cos ε + cos β·sin ε·sin λ`，
  `|δ| > ε` 即出界，逐星列出并高亮；星体落位表在「状态」列给出「出界」徽章。
- **尊贵状态**、**盘面参数**摘要。
- 「入相／分离」按相对角速度判定；行运与推运以本命点位为固定参照。
- **相位格局**：识别大三角、T 三角、大十字、风筝、Yod、神秘矩形。按当前容许度检查十颗星体，不含轴点与交点；Yod 需要开启次要相位。格局卡片列出逐条证据，可点亮轮盘；大十字或风筝已包含的基础结构不重复列出。
- **古典技法**：按太阳几何地平高度区分昼夜盘；沿古典命主星计算守护星链，并展示昼夜公式、福点与精神点的落座落宫。日期盘不推断这些依赖时间的结果。
- **星体专题**：从轮盘或日月卡片进入同一颗星的落座、落宫、中文解读与紧密相位。
- 设计与读盘参考：[Kerykeion](https://github.com/g-battaglia/kerykeion) 的分层轮盘与主题、元素 / 模式百分比、月相、昼夜性与三角相位格；
  [iztro](https://github.com/SylarLong/iztro) 的宫格信息分层与四化标签（只借展示手法，不做紫微排盘）；
  [flatlib](https://flatlib.readthedocs.io/) 的宫位制可切换；
  [Stellium](https://github.com/katelouie/stellium) 的格局及古典分析；
  [TimePassages 操作手册](https://support.astrograph.com/support/solutions/articles/66000476614-desktop-manual-timepassages) 的格局和点选解读。
  未引入这些项目的代码或 API。图谱站 05 章「对照过的开源项目」逐条列出借鉴与不跟。

## 输入体验

- **自建日历**：三种输入方式——**直接键入**（触发器就是输入框，回车或失焦提交，接受
  `1990-05-15` / `1990/5/15` / `1990.5.15` / `19900515`，并拒绝 2 月 30 日这类不存在的日期）、
  **年 / 月下拉快速跳转**（不必逐月翻到几十年前）、**日历网格点选**。
  不依赖浏览器原生日期控件。
- **出生时间**：按公历和当地钟表时间填入，支持秒；不把两小时的时辰当作精确时刻。跳过的当地钟点不出盘，重复钟点必须选择较早或较晚一次；原记录明确写有 UTC 偏移时可按记录指定。出生时间未知时，仅提供参考星体位置与月亮全天范围。
- **出生地点**：支持用中文名或拼音搜索，以方向键和回车选择结果。同名城市按地区分组；也可手动填写经纬度与有效的 IANA 时区。
- **档案管理**：可保存多份记录（名称 + 备注），连同宫位制、交点类型和相位容许度一起恢复；支持单条删除，兼容旧版「常用记录」。
  出生信息只在点击「保存当前」时才写入浏览器本地存储。

## 打印与导出

- 工具条「PNG / SVG」下载当前盘面（含缩放状态），轮盘之外为透明背景。
- 顶部「打印报告」调用系统打印，内容不依赖当前页签。本命报告包含盘面、参数、落位、相位、相位格和解读；日期盘只打印日期范围与参考落位。
  - **打印始终输出完整盘面**：屏幕上的缩放/平移不会带进纸面（否则只会印出被裁掉的一块）。
  - 盘面按当前主题出色。想要浅色打印，先切换到「晨曦」。
  - 合盘模式打印的是合盘报告（关系要点 + 交叉相位 + 双方宫位落位），与屏幕上的双轮盘一致。
  - **关闭「背景图形」也能看清**：盘面底色用 SVG 自身的 fill 绘制（属于内容，不受打印背景开关影响），
    因此浏览器默认关闭背景打印时，合盘外圈的 B 方星体与度数仍然落在深色底上。
- 小屏幕按出生资料、轮盘、结果视图依次排列；宽表格可在自身区域横向滚动。

## 分享链接与 URL 状态同步

工作台的出生资料、宫位制、交点、容许度与模式会实时写进地址栏查询串；把地址复制（或点右上角「分享链接」）发给别人，打开就是同一张盘。没有设置过任何内容时地址栏会保持干净，不带参数。

| 参数 | 含义 |
| --- | --- |
| `d` / `t` | 出生日期 `YYYY-MM-DD` / 出生时间 `HH:MM[:SS]`（当地钟表时间） |
| `c` | 内置城市 id（如 `beijing`）；自定义地点改传 `lat` `lon` `tz`，`n` 为显示名称 |
| `tu=1` | 出生时间未知（日期盘） |
| `off` | 记录注明的固定 UTC 偏移，如 `+08:00` |
| `fold` | 重复钟点取较早 `earlier` / 较晚 `later` |
| `bd` `bt` `bc` … | 合盘 B 方的同名字段（仅在 `m=synastry` 时写入） |
| `hs` / `nt` / `mi` | 宫位制 / 交点类型 / 是否含次要相位 |
| `m` | 模式：`natal` 本命、`synastry` 合盘、`solar` 返照、`progress` 推运 |

所有参数都逐项校验，非法或缺失的项会被忽略并回落到默认值（示例盘），不会让页面报错。

## 部署

| 站点 | 地址 | 产物 |
| --- | --- | --- |
| 星盘工作台 | <https://lichangjiang932-ship-it.github.io/astrolabe/> | `apps/astrolabe-web/dist/`（构建 base 为 `./`，可放子路径） |
| 天体结构图谱 | <https://lichangjiang932-ship-it.github.io/astrolabe/atlas/> | `apps/astrolabe-site/dist/`，作为工作台的 `atlas/` 子目录一并发布 |
| 展示站分支 | <https://5h0qizymja5lh.space.mcode.cn/#live> | `apps/astrolabe-site/dist/`（mcode 托管） |

两个前端共用同一套外壳与设计系统，互相留有入口：工作台页脚的「天体结构图谱 ↗」指向 `atlas/`，图谱站顶栏的「打开工作台 ↗」指向工作台地址。
两站均为纯静态产物，不需要服务端。

## 深色 / 浅色主题

顶部「晨曦／星夜」切换轮盘、界面与打印配色，并在当前浏览器记住偏好。

## 离线运行

所有计算都在浏览器本地完成，**不发起任何外部网络请求**：
天文历算用 astronomy-engine，历史时区用运行时自带的 tzdata，城市来自内置离线库。
首次加载完成后，切换模式和修改出生参数无需网络请求。
出生信息只在点击「保存当前」时写入浏览器本地存储，不上传。

## 已知边界

- 热带黄道、地心视黄经与恒星黄道、站心（观测地中心）口径不能直接比较；本项目用黄经与宫头比较来判定落宫。
- **未实现的宫位制**：Koch、Regiomontanus、Campanus 等。Astro-Seek 提供 42 种宫位制，
  本项目只实现了能对 Swiss Ephemeris 严格校验的四种；其余需要逐个推导并验证后再加入。
- **未实现**：小行星（凯龙、莉莉丝）、恒星黄道（吠陀占星）。
  交点已支持平交点与真交点两种（对 sweph 偏差分别约 12 与 16 角秒）。
- 城市坐标为城市中心参考值，精度约 0.1°，对宫位的影响远小于出生时间的误差。
- 同名城市的 id 带省份后缀（如 `suzhou-jiangsu` 苏州 / `suzhou-anhui` 宿州），
  避免拼音撞车导致取到错误城市；界面上的城市搜索始终返回全部同名候选。
- 热带黄道（回归黄道）体系；未实现恒星黄道、吠陀占星与小行星（凯龙、莉莉丝）。
- 解读文案为教学演示用途，不构成医疗、法律或投资建议。

## 许可

MIT
