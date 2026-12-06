import { PLANETS, SIGNS, formatDegree, signOf, splitDegree, type NatalChart } from '@astrolabe/core';
import type { AstrolabeTheme, WheelGeometry } from '../theme';
import { project } from '../theme';

export interface HouseSpokesProps {
  geometry: WheelGeometry;
  theme: AstrolabeTheme;
  /** 十二宫宫头黄经 */
  cusps: number[];
  /** 上升点与天顶点，用于强调 */
  angles: { ascendant: number; midheaven: number };
  /** 本命盘（用于标注宫主星） */
  chart: NatalChart;
}

const PLANET_SYMBOL = new Map(PLANETS.map((p) => [p.id, p.symbol]));

/** 宫位分割线、宫序数字、宫头度数与宫主星标记。 */
export function HouseSpokes({ geometry, theme, cusps, angles, chart }: HouseSpokesProps) {
  const { zodiacInner, houseNumberRadius, aspectClip } = geometry;

  const houseNumbers = cusps.map((cusp, index) => {
    const next = cusps[(index + 1) % 12];
    const mid = cusp + (((next - cusp + 360) % 360) || 30) / 2;
    const point = project(mid, houseNumberRadius, geometry.ascendant);
    const sign = SIGNS[Math.floor(cusp / 30) % 12];
    const ruler = PLANET_SYMBOL.get(sign.ruler);
    // 沿切线方向偏移，避免与宫序数字重叠
    const length = Math.hypot(point.x, point.y) || 1;
    const tangent = { x: -point.y / length, y: point.x / length };
    return {
      key: `house-number-${index}`,
      x: point.x,
      y: point.y,
      label: index + 1,
      ruler,
      rulerPoint: {
        x: point.x + tangent.x * 7,
        y: point.y + tangent.y * 7,
      },
    };
  });

  return (
    <g>
      {cusps.map((cusp, index) => {
        const outer = project(cusp, zodiacInner, geometry.ascendant);
        const inner = project(cusp, aspectClip, geometry.ascendant);
        const isAngle =
          Math.abs(cusp - angles.ascendant) < 0.01 ||
          Math.abs(cusp - angles.midheaven) < 0.01;
        const { degree } = splitDegree(cusp);
        // 宫头度数放在星体符号（半径 71）与星座符号（半径 89）之间的半径 79.3。
        // 只显示度数不显示分：带「分」后标签宽约 13 单位，两侧各需约 12 单位径向间距，
        // 而这里只有 18 单位可用，必然压住相邻两层。完整度分在星体落位表里。
        // 79.3 与字号 3.2 是实测出来的：与星座符号（需 ≥ 8.83）和与星体符号（需 ≥ 8.09）
        // 两头都刚好留够。
        const degreePoint = project(cusp, 79.3, geometry.ascendant);
        return (
          <g key={`spoke-${index}`} data-house-cusp={index + 1}>
            <title>第 {index + 1} 宫宫头 · {SIGNS[signOf(cusp)].name} {formatDegree(cusp)}</title>
            <line
              x1={outer.x}
              y1={outer.y}
              x2={inner.x}
              y2={inner.y}
              stroke={isAngle ? theme.ring : theme.houseLine}
              strokeWidth={isAngle ? 1 : 0.6}
            />
            <text
              x={degreePoint.x}
              y={degreePoint.y}
              fill={theme.muted}
              fontSize={3.2}
              textAnchor="middle"
              dominantBaseline="central"
              fontFamily={theme.font}
              opacity={0.85}
            >
              {degree}°
            </text>
          </g>
        );
      })}

      {houseNumbers.map((item) => (
        <g key={item.key}>
          <circle cx={item.x} cy={item.y} r={3.8} fill={theme.background} opacity={0.9} />
          <text
            x={item.x}
            y={item.y}
            fill={theme.muted}
            fontSize={4}
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily={theme.font}
          >
            {item.label}
          </text>
          {item.ruler ? (
            <text
              x={item.rulerPoint.x}
              y={item.rulerPoint.y}
              fill={theme.muted}
              fontSize={3.6}
              textAnchor="middle"
              dominantBaseline="central"
              fontFamily={theme.font}
              opacity={0.75}
            >
              {item.ruler}
            </text>
          ) : null}
        </g>
      ))}

      <title>宫位分割线、宫序、宫头度数与宫主星（共 {chart.cusps.length} 宫）</title>
    </g>
  );
}
