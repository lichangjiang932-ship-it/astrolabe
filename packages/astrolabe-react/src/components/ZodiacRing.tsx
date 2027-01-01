import { SIGNS } from '@astrolabe/core';
import type { AstrolabeTheme, WheelGeometry } from '../theme';
import { glyph, project } from '../theme';

export interface ZodiacRingProps {
  geometry: WheelGeometry;
  theme: AstrolabeTheme;
  /** 是否显示每 10° 的度数数字（合盘外圈被 B 方星体占用时关闭） */
  showDegreeLabels?: boolean;
}

/** 扇形路径：从 startLon 到 endLon 的环带。 */
function sectorPath(
  startLon: number,
  endLon: number,
  rInner: number,
  rOuter: number,
  ascendant: number,
): string {
  const a = project(startLon, rOuter, ascendant);
  const b = project(endLon, rOuter, ascendant);
  const c = project(endLon, rInner, ascendant);
  const d = project(startLon, rInner, ascendant);
  return [
    `M ${a.x.toFixed(2)} ${a.y.toFixed(2)}`,
    `A ${rOuter} ${rOuter} 0 0 0 ${b.x.toFixed(2)} ${b.y.toFixed(2)}`,
    `L ${c.x.toFixed(2)} ${c.y.toFixed(2)}`,
    `A ${rInner} ${rInner} 0 0 1 ${d.x.toFixed(2)} ${d.y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

/** 外圈星座环：四元素着色、十二星座符号、扇区分割线与度数刻度。 */
export function ZodiacRing({ geometry, theme, showDegreeLabels = true }: ZodiacRingProps) {
  const { zodiacOuter, zodiacInner, signGlyphRadius } = geometry;

  const sectorLines = SIGNS.map((_, index) => {
    const longitude = index * 30;
    const outer = project(longitude, zodiacOuter, geometry.ascendant);
    const inner = project(longitude, zodiacInner, geometry.ascendant);
    return { key: `sector-${index}`, outer, inner };
  });

  const ticks: {
    key: string;
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    major: boolean;
    label?: string;
    lx?: number;
    ly?: number;
  }[] = [];
  for (let degree = 0; degree < 360; degree += 5) {
    const major = degree % 10 === 0;
    const outer = project(degree, zodiacOuter, geometry.ascendant);
    const inner = project(degree, zodiacOuter - (major ? 2.5 : 1.5), geometry.ascendant);
    // 度数数字贴在环带外沿（半径 97），与半径 88 的星座符号分层，不再互相压住
    const labelPoint = project(degree, zodiacOuter - 2.5, geometry.ascendant);
    ticks.push({
      key: `tick-${degree}`,
      x1: outer.x,
      y1: outer.y,
      x2: inner.x,
      y2: inner.y,
      major,
      label: major ? String(degree) : undefined,
      lx: labelPoint.x,
      ly: labelPoint.y,
    });
  }

  return (
    <g>
      <circle cx={0} cy={0} r={zodiacOuter} fill="none" stroke={theme.ring} strokeWidth={0.7} />

      {/* 按四元素给星座扇区上色 */}
      {SIGNS.map((sign, index) => (
        <path
          key={`wedge-${sign.id}`}
          d={sectorPath(index * 30, index * 30 + 30, zodiacInner, zodiacOuter, geometry.ascendant)}
          fill={theme.elementColors[sign.element]}
          fillOpacity={theme.rim ? 0.17 : 0.12}
        />
      ))}

      {theme.rim ? SIGNS.map((sign, index) => (
        <path key={`inlay-${sign.id}`} d={sectorPath(index * 30 + .55, (index + 1) * 30 - .55, zodiacInner + .65, zodiacInner + 1.9, geometry.ascendant)} fill={theme.elementColors[sign.element]} opacity=".78" /> 
      )) : null}
      <circle cx={0} cy={0} r={zodiacInner} fill="none" stroke={theme.ring} strokeWidth={0.7} />

      {sectorLines.map((line) => (
        <line
          key={line.key}
          x1={line.outer.x}
          y1={line.outer.y}
          x2={line.inner.x}
          y2={line.inner.y}
          stroke={theme.ring}
          strokeWidth={0.7}
        />
      ))}

      {ticks.map((tick) => (
        <line
          key={tick.key}
          x1={tick.x1}
          y1={tick.y1}
          x2={tick.x2}
          y2={tick.y2}
          stroke={theme.tick}
          strokeWidth={tick.major ? 0.45 : 0.3}
        />
      ))}

      {showDegreeLabels
        ? ticks
            .filter((tick) => tick.label !== undefined)
            .map((tick) => (
              <text
                key={`label-${tick.key}`}
                x={tick.lx}
                y={tick.ly}
                fill={theme.muted}
                fontSize={3.1}
                textAnchor="middle"
                dominantBaseline="middle"
                fontFamily={theme.font}
              >
                {tick.label}
              </text>
            ))
        : null}

      {SIGNS.map((sign, index) => {
        const point = project(index * 30 + 15, signGlyphRadius, geometry.ascendant);
        return (
          <g key={sign.id}>
            <text
              x={point.x}
              y={point.y}
              fill={theme.elementColors[sign.element]}
              fontSize={theme.rim ? 9.4 : 8.5}
              textAnchor="middle"
              dominantBaseline="central"
              fontFamily={theme.font}
            >
              {glyph(sign.symbol)}
            </text>
            <title>{`${sign.name} · ${sign.keywords.join(' / ')}`}</title>
          </g>
        );
      })}
    </g>
  );
}
