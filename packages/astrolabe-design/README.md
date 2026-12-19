# @astrolabe/design

ASTROLABE 的设计系统，**只有 CSS**：设计令牌 + 基础构件。

工作台（`apps/astrolabe-web`）与天体结构图谱（`apps/astrolabe-site`）都从这里取同一套令牌，
各自的 `--astro-*` / `--void` 等变量只是这些令牌的别名，因此两站是同一套视觉语言，而不是两套样式拼在一起。

```ts
import '@astrolabe/design/styles.css';
```

## 令牌

| 组 | 前缀 | 说明 |
| --- | --- | --- |
| 底色与面板 | `--ab-void` `--ab-bg` `--ab-lift` `--ab-panel` `--ab-panel-hi` | 深空底色与半透明面板 |
| 线条 | `--ab-line` `--ab-line-hi` `--ab-line-gold` | 发丝线三档 |
| 文字 | `--ab-text` `--ab-muted` `--ab-dim` `--ab-faint` | 暖象牙白，不用冷白 |
| 强调 | `--ab-gold` `--ab-gold-hi` `--ab-jade` `--ab-violet` `--ab-magenta` `--ab-azure` | 桃金 / 薄荷 / 紫罗兰 / 玫红 / 天青 |
| 四元素 | `--ab-fire` `--ab-earth` `--ab-air` `--ab-water` | 星座环着色 |
| 语义 | `--ab-ok` `--ab-warn` `--ab-danger` | 状态 |
| 字体 | `--ab-f-display` `--ab-f-sans` `--ab-f-mono` | 衬线标题 / 正文 / 等宽编号 |
| 字阶 | `--ab-fs-display` … `--ab-fs-micro` | 流体字阶 |
| 圆角 | `--ab-r-xs` `--ab-r-sm` `--ab-r-md` `--ab-r-pill` | |
| 阴影 | `--ab-shadow-1` `--ab-shadow-2` `--ab-shadow-3` | |
| 动效 | `--ab-ease` `--ab-dur-1` `--ab-dur-2` `--ab-dur-3` | |

浅色主题：在根元素上带 `.app--light`（或 `[data-theme='light']`）即可整体切换。

## 构件

- `.ab-veil` —— 整页背景幕：色晕 + 发丝网格 + 颗粒，滚动时色温缓慢变化
- `.ab-bar` / `.ab-brand` / `.ab-seg` —— 顶栏、品牌、分段控件
- `.ab-btn`（`--gold` / `--ghost` / `--quiet`）、`.ab-icon`
- `.ab-panel` / `.ab-panel__head` / `.ab-index` / `.ab-title` / `.ab-meta` —— 发丝线面板与编号标题
- `.ab-chip`、`.ab-status`、`.ab-dot`、`.ab-foot`
