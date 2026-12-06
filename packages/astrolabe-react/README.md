# @astrolabe/react

西方占星星盘的 React 组件库。**不做任何历算**，只负责把 `@astrolabe/core` 算好的盘面渲染出来。

```bash
npm install @astrolabe/react
```

```tsx
import { Astrolabe, PlanetsTable, AspectsTable, InterpretationPanel } from '@astrolabe/react';
import '@astrolabe/react/styles.css';

<Astrolabe chart={chart} transit={transit} size={560} showTransit />
```

## 组件

| 组件 | 说明 |
| --- | --- |
| `Astrolabe` | SVG 星盘盘面：星座环（按四元素着色）、星体符号与度数、宫位分割线、宫头度数、宫主星、四轴标记、相位连线、行运叠加，**支持滚轮缩放 / 拖拽平移 / 双击复位 / 点击空白全屏预览** |
| `BiWheel` | 合盘双轮盘：内盘 A 方、外圈 B 方，中心绘制交叉相位 |
| `InteractiveWheel` | 单盘或双轮盘共用的缩放、全屏预览与 PNG / SVG 导出工具 |
| `SynastryPanel` | 合盘面板：关系要点、交叉相位表、双方宫位落位 |
| `ChartWheel` | 纯展示的盘面（内联视图与全屏预览共用） |
| `ChartPreview` | 视口级预览：Esc / 关闭按钮退出，支持焦点管理与滚动锁定 |
| `AspectGrid` | 相位格：星体 × 星体的相位矩阵，标注符号与容许度 |
| `ProfectionsTable` | 年度流年表：流年命宫、激活宫位与当年主星 |
| `MoonPhase` | 月相图标与被照亮比例 |
| `BirthForm` | 出生信息表单：公历、当地钟表时分秒、历史重复钟点选择、记录注明的固定 UTC 偏移、城市或手动经纬度 |
| `Calendar` | 日期选择器弹层：月份网格、年份/月份翻页、快捷日期 |
| `CityPicker` | 出生地点：城市库搜索（同名城市按省份分组）、手动经纬度模式 |
| `PlanetsTable` | 星体落位表：星座、宫位、度数、尊贵与逆行状态 |
| `AspectsTable` | 相位表 |
| `InterpretationPanel` | 中文解读面板（按分类折叠） |
| `ElementDistribution` | 元素与模式分布条 |
| `ChartSummary` | 出生信息与盘面参数摘要 |

## 合盘

```tsx
import { BiWheel, InteractiveWheel, SynastryPanel, defaultTheme } from '@astrolabe/react';

<InteractiveWheel title="合盘" fileName="synastry">
  {(surface) => <BiWheel {...surface} synastry={synastry} theme={defaultTheme} />}
</InteractiveWheel>
<SynastryPanel synastry={synastry} />
```

## 全屏预览与导出

```tsx
<Astrolabe chart={chart} />          // 点击盘面空白处 → 全屏大图预览
```

- 全屏预览内可继续缩放、拖拽，用 `Esc` 或关闭按钮退出。
- 工具条「PNG / SVG」下载当前视图。`Astrolabe` 和 `PlanetsTable` 也可接收 `computeDateOnlyChart` 的结果，不展示宫位或轴点。
- `Astrolabe` 可接收由 `detectAspectPatterns` 返回的 `focusedPattern`，聚焦格局的连线与星体；预览和导出保留当前聚焦。
- `lightTheme` 提供浅色配色，适合打印与白天阅读。

## 缩放与平移

盘面默认 100%，支持：

- **滚轮缩放**：以指针位置为中心，范围 60% ~ 600%
- **拖拽平移**：按住盘面拖动
- **双击复位**
- **工具条**：盘面下方提供缩放、复位、全屏和导出
- **触屏**：双指捏合缩放

缩放通过 SVG 内的 `transform` 实现，**不影响星体点击定位**——拖拽与点击通过
「移动超过 4 像素才判定为拖拽」区分，避免指针捕获把 click 事件改派到根节点。

## 盘面约定

西方占星标准盘面（北半球）：**上升点位于 9 点方向**，黄道度数沿**逆时针**递增。
外圈是十二星座，向内依次是星体符号与度数、宫位分割线、宫序数字，中心区域画相位连线。

两颗星体黄经过近时会沿圆周做最小间隔展开以避免重叠，**真实度数仍以标签显示**。

## 主题

通过 `theme` 属性覆盖，默认值见 `defaultTheme`：

```tsx
<Astrolabe chart={chart} theme={{ background: '#faf7f2', text: '#22252c' }} />
```

样式使用 CSS 变量（`--astro-text`、`--astro-accent` 等），宿主页面可直接覆盖。

## 文档站

```bash
npm run storybook        # 开发模式 → http://127.0.0.1:6006
npm run build-storybook  # 静态站点 → storybook-static/
```

> Windows 上若 esbuild 报 `Access is denied`，是临时目录被占用，
> 可先设置 `TEMP` / `TMP` 指向项目内目录再执行。
