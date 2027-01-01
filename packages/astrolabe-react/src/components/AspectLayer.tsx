import { ASPECTS, MINOR_ASPECTS, type Aspect } from '@astrolabe/core';
import type { AstrolabeTheme, WheelGeometry } from '../theme';
import { bodyLabel, project } from '../theme';

export interface AspectLayerProps {
  geometry: WheelGeometry;
  theme: AstrolabeTheme;
  /** 本命相位 */
  aspects: Aspect[];
  /** 本命各星体黄经 */
  natalPositions: Map<string, number>;
  /** 行运相位 */
  transitAspects?: Aspect[];
  /** 行运各星体黄经 */
  transitPositions?: Map<string, number>;
  clipId: string;
  focused?: boolean;
}

/** 相位符号：用于标在连线中点 */
const ASPECT_SYMBOL = new Map<string, string>([
  ...ASPECTS.map((a) => [a.id, a.symbol] as const),
  ...MINOR_ASPECTS.map((a) => [a.id, a.symbol] as const),
]);

/** 符号字号（viewBox 单位）。 */
const SYMBOL_FONT_SIZE = 4.2;
/** 符号沿弦的位置（0=起点，1=终点）。取 0.35 而非中点：对分相的弦过圆心，
 *  所有对分相的中点会叠在圆心同一个点上。 */
const SYMBOL_AT = 0.35;

/**
 * 线型编码：除了颜色，再用实线 / 虚线 / 点线区分相位族。
 * 合相与刑相为实线；对分相长划；拱相短划；六合与次要相位点线。
 * 这样在色觉差异或打印为灰度时，仍能读出相位类型。
 */
function aspectDash(aspect: string): string | undefined {
  switch (aspect) {
    case 'opposition':
      return '2.8 1.2';
    case 'trine':
      return '1.5 1';
    case 'sextile':
      return '0.75 1.05';
    case 'semisextile':
    case 'semisquare':
    case 'quincunx':
      return '0.45 1.15';
    default:
      return undefined;
  }
}

/**
 * 中心区域的相位连线，线上标注相位符号。
 *
 * 连线画在相位圆（aspectClip）上，而不是星体符号所在的半径：
 * 后者只有对分相与拱相的弦能穿过裁剪圆，刑相、六合相的弦整条被裁掉。
 */
export function AspectLayer({
  geometry,
  theme,
  aspects,
  natalPositions,
  transitAspects = [],
  transitPositions = new Map(),
  clipId,
  focused = false,
}: AspectLayerProps) {
  const { aspectClip } = geometry;

  // 已占用位置：后画的符号若会压住先画的，就跳过（两条线可能很近）
  const placed: { x: number; y: number }[] = [];
  const collides = (x: number, y: number) =>
    placed.some((p) => Math.hypot(p.x - x, p.y - y) < SYMBOL_FONT_SIZE * 1.4);

  const draw = (aspect: Aspect, fromLongitude: number, toLongitude: number, transit: boolean) => {
    const a = project(fromLongitude, aspectClip, geometry.ascendant);
    const b = project(toLongitude, aspectClip, geometry.ascendant);
    const color = transit ? theme.transit : (theme.aspectColors[aspect.aspect] ?? '#888888');
    const at = {
      x: a.x + (b.x - a.x) * SYMBOL_AT,
      y: a.y + (b.y - a.y) * SYMBOL_AT,
    };
    const symbol = ASPECT_SYMBOL.get(aspect.aspect);
    // 合相这类极短的弦，符号会贴在相位圆边缘，撞上外侧的宫位数字与宫主星：跳过
    const symbolRadius = Math.hypot(at.x, at.y);
    const showSymbol =
      !transit &&
      symbol !== undefined &&
      symbolRadius < aspectClip - 4.5 &&
      !collides(at.x, at.y);
    if (showSymbol) placed.push(at);

    return (
      <g key={`${transit ? 't' : 'n'}-${aspect.from}-${aspect.to}-${aspect.aspect}`}>
        <title>{`${bodyLabel(aspect.from)} ${aspect.name} ${bodyLabel(aspect.to)} · 偏离 ${aspect.orb.toFixed(2)}°`}</title>
        <line
          x1={a.x}
          y1={a.y}
          x2={b.x}
          y2={b.y}
          stroke={color}
          strokeWidth={focused ? 1.25 : Math.max(0.35, 0.85 - aspect.orb * 0.07)}
          strokeOpacity={focused ? 1 : transit ? 0.45 : 0.7}
          strokeDasharray={transit ? '2 1.5' : aspectDash(aspect.aspect)}
        />
        {showSymbol ? (
          <>
            <circle cx={at.x} cy={at.y} r={2.7} fill={theme.background} opacity={0.85} />
            <text
              x={at.x}
              y={at.y}
              fill={color}
              fontSize={SYMBOL_FONT_SIZE}
              textAnchor="middle"
              dominantBaseline="central"
              fontFamily={theme.font}
            >
              {symbol}
            </text>
          </>
        ) : null}
      </g>
    );
  };

  return (
    <g clipPath={`url(#${clipId})`}>
      {aspects.map((aspect) => {
        const from = natalPositions.get(String(aspect.from));
        const to = natalPositions.get(String(aspect.to));
        if (from === undefined || to === undefined) return null;
        return draw(aspect, from, to, false);
      })}

      {transitAspects.map((aspect) => {
        const from = transitPositions.get(String(aspect.from));
        const to = natalPositions.get(String(aspect.to));
        if (from === undefined || to === undefined) return null;
        return draw(aspect, from, to, true);
      })}
    </g>
  );
}
