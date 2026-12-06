# @astrolabe/core

西方占星排盘内核。框架无关，只依赖 [astronomy-engine](https://github.com/cosminekitty/astronomy)
做天文历算；历史时区由运行时自带的 tzdata 离线推算。

```bash
npm install @astrolabe/core
```

## 排盘

```ts
import { computeNatalChart, computeTransitChart, interpretChart } from '@astrolabe/core';

const chart = computeNatalChart({
  date: '1990-05-15',
  time: '12:00',
  cityId: 'beijing',
});
```

出生地点有两种给法：

- `cityId`：内置离线城市库（352 座城市，含中文名、拼音、经纬度、IANA 时区）；
- 直接给 `latitude` / `longitude` / `timezone`。

不知道出生时间时，使用 `computeDateOnlyChart({ date, time: '', cityId })`。它提供当地正午（如不存在则用有效时刻）的星体位置和当日月亮黄经范围，不返回宫位或轴点。旧版 `computeNatalChart` 的 `timeUnknown` 只表示把完整盘作为正午数学近似。

## 主要导出

| 导出 | 说明 |
| --- | --- |
| `computeNatalChart(input, options)` | 本命盘：`planets` / `cusps` / `aspects` / `dignities` / `placements` / `distribution` / `angleSpeeds` |
| `computeDateOnlyChart(input)` | 日期盘：参考星体位置、日首与日末月亮黄经 |
| `computeTransitChart(natal, at, options)` | 行运盘：行运星体位置与对本命盘的相位 |
| `computeSynastry(a, b, options)` | 合盘：交叉相位、双方宫位落位、关系要点 |
| `computeSolarReturn(natal, year, options)` | 太阳返照：太阳回到本命黄经的精确时刻 |
| `computeLunarReturn(natal, from, options)` | 月亮返照：月亮回到本命黄经的精确时刻 |
| `computeProgressions(natal, target, options)` | 次级推运：一天代表一年，含推运星对本命盘的相位 |
| `computeProfections(natal, options)` | 年度流年：流年命宫、激活宫位与当年主星 |
| `computeMoonPhase(sun, moon)` | 月相：日月黄经差、被照亮比例、阶段名 |
| `interpretChart(chart)` | 中文解读报告（总体基调 + 关键词 + 分组条目） |
| `interpretTransit(transit, natal)` | 行运解读条目 |
| `computeHouses(params)` | 宫位制：Placidus / Porphyry / 整宫制 / 等宫制，并报告实际使用的宫位制 |
| `computeAspects(bodies, options)` | 相位计算（按真实相对角速度判定入相位 / 分离） |
| `detectAspectPatterns(chart)` | 使用当前行星相位识别六类格局，返回参与星体、证据相位、平均偏差和适用的焦点星 |
| `analyzeTraditionalChart(chart)` | 昼夜盘、几何太阳高度、古典命主与守护链、福点及精神点；未知时刻返回 `null` |
| `searchCities(query, limit)` | 城市搜索 |
| `SIGNS` / `PLANETS` / `HOUSES` / `ASPECTS` | 十二星座、十大星体、十二宫、相位定义 |

## 精度

与 Swiss Ephemeris（Moshier 星历）逐点对照：

- 星体视黄经：≤ 0.02°
- 上升点 / 天顶点 / 十二宫宫头：≤ 0.02°，典型 2~3 角秒

对照测试见 `test/`，运行 `npm test` 即可复核。

详细算法见仓库根目录的 [`docs/算法说明.md`](../../docs/算法说明.md)。
