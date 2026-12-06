import { useId } from 'react';
import {
  ASPECTS,
  MINOR_ASPECTS,
  PLANETS,
  SIGNS,
  aspectColor,
  splitDegree,
  type SynastryChart,
} from '@astrolabe/core';
import { HouseSpokes } from './HouseSpokes';
import { PlanetLayer } from './PlanetLayer';
import { WheelPlate } from './WheelPlate';
import { ZodiacRing } from './ZodiacRing';
import { spreadLongitudes } from './spread';
import type { AstrolabeTheme, WheelGeometry } from '../theme';
import type { ChartView } from '../useChartInteraction';

export interface BiWheelProps {
  /** 合盘数据 */
  synastry: SynastryChart;
  theme: AstrolabeTheme;
  /** 缩放 / 平移 */
  view: ChartView;
  size?: number;
  className?: string;
  svgRef?: React.Ref<SVGSVGElement>;
  onPointerDown?: React.PointerEventHandler<SVGSVGElement>;
  onPointerMove?: React.PointerEventHandler<SVGSVGElement>;
  onPointerUp?: React.PointerEventHandler<SVGSVGElement>;
  onPointerCancel?: React.PointerEventHandler<SVGSVGElement>;
  onDoubleClick?: () => void;
  onClick?: React.MouseEventHandler<SVGSVGElement>;
}

const PLANET_SYMBOL = new Map(PLANETS.map((p) => [p.id, p.symbol]));

/** 相位符号：用于标在交叉相位连线中点 */
const ASPECT_SYMBOL = new Map<string, string>([
  ...ASPECTS.map((a) => [a.id, a.symbol] as const),
  ...MINOR_ASPECTS.map((a) => [a.id, a.symbol] as const),
]);

/** B 方外圈标签最小角间隔：标签在半径 101 处，6° 约合 10.6 单位弧长，够放约 9 单位的标签。 */
const OUTER_MIN_SEPARATION = 6;

/**
 * 合盘双轮盘（bi-wheel）。
 *
 * 内盘是 A 方的星座环与宫位，外圈叠加 B 方星体；
 * 中心绘制 A × B 的交叉相位。旋转基准取 A 方的上升点。
 */
export function BiWheel({
  synastry,
  theme,
  view,
  size = 640,
  className,
  svgRef,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onDoubleClick,
  onClick,
}: BiWheelProps) {
  const clipId = `biwheel-aspect-${useId().replace(/:/g, '')}`;
  const { a, b } = synastry;

  // 内盘几何：把 A 的上升点作为基准；外圈留给 B 的星体。
  // 与本命盘同一套分层：星座环 82、符号 89、标签两环 58/48、宫位数字 39、相位区 36。
  const geometry: WheelGeometry = {
    zodiacOuter: 100,
    zodiacInner: 82,
    signGlyphRadius: 89,
    planetRadius: 71,
    degreeRadius: 58,
    houseNumberRadius: 39,
    aspectClip: 36,
    ascendant: a.angles.ascendant,
  };

  const outerPlanetRadius = 112.5;
  const outerDegreeRadius = 102;

  /** 黄经 → 盘面坐标（与 theme.project 同一约定） */
  const at = (longitude: number, radius: number) => {
    const angle = (((longitude - geometry.ascendant + 90) % 360) + 360) % 360;
    const rad = (angle * Math.PI) / 180;
    return { x: -Math.sin(rad) * radius, y: -Math.cos(rad) * radius };
  };

  const positionsA = new Map<string, number>();
  for (const planet of a.planets) positionsA.set(planet.id, planet.longitude);
  positionsA.set('ascendant', a.angles.ascendant);
  positionsA.set('midheaven', a.angles.midheaven);

  const positionsB = new Map<string, number>();
  for (const planet of b.planets) positionsB.set(planet.id, planet.longitude);
  positionsB.set('ascendant', b.angles.ascendant);
  positionsB.set('midheaven', b.angles.midheaven);

  /** B 方星体的显示角度：过近时沿圆周展开，标签与真实度数仍以指针和数字为准 */
  const outerDisplay = spreadLongitudes(
    b.planets.map((p) => ({ id: p.id, longitude: p.longitude })),
    OUTER_MIN_SEPARATION,
  );

  /** 交叉相位符号已占用的位置：太近就跳过，避免叠字 */
  const placedSymbols: { x: number; y: number }[] = [];

  return (
    <svg
      ref={svgRef}
      viewBox="-122 -122 244 244"
      width={size}
      height={size}
      role="img"
      aria-label="合盘双轮盘"
      className={className}
      style={{ maxWidth: '100%', height: 'auto' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onDoubleClick={onDoubleClick}
      onClick={onClick}
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx={0} cy={0} r={geometry.aspectClip} />
        </clipPath>
      </defs>

      <g
        className="astrolabe__zoom-group"
        transform={`translate(${view.x} ${view.y}) scale(${view.zoom})`}
      >
        <WheelPlate geometry={geometry} theme={theme} outerRadius={outerPlanetRadius + 8} />

        <ZodiacRing geometry={geometry} theme={theme} showDegreeLabels={false} />
        <HouseSpokes
          geometry={geometry}
          theme={theme}
          cusps={a.cusps}
          angles={a.angles}
          chart={a}
        />

        {/* 交叉相位：from 属于 A（内盘），to 属于 B（外圈）。
            连线画在相位圆上，否则只有对分相与拱相的弦能穿过裁剪圆。 */}
        <g clipPath={`url(#${clipId})`}>
          {synastry.aspects.map((aspect) => {
            const from = positionsA.get(String(aspect.from));
            const to = positionsB.get(String(aspect.to));
            if (from === undefined || to === undefined) return null;
            const p1 = at(from, geometry.aspectClip);
            const p2 = at(to, geometry.aspectClip);
            const at2 = {
              x: p1.x + (p2.x - p1.x) * 0.35,
              y: p1.y + (p2.y - p1.y) * 0.35,
            };
            const symbol = ASPECT_SYMBOL.get(aspect.aspect);
            const color = theme.aspectColors[aspect.aspect] ?? aspectColor(aspect.aspect);
            // 极短的弦，符号会贴在相位圆边缘撞上宫位数字：跳过
            const showSymbol =
              symbol !== undefined &&
              Math.hypot(at2.x, at2.y) < geometry.aspectClip - 4.5 &&
              !placedSymbols.some((p) => Math.hypot(p.x - at2.x, p.y - at2.y) < 4.2 * 1.4);
            if (showSymbol) placedSymbols.push(at2);
            return (
              <g key={`${aspect.from}-${aspect.to}-${aspect.aspect}`}>
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  stroke={color}
                  strokeWidth={Math.max(0.35, 0.9 - aspect.orb * 0.07)}
                  strokeOpacity={0.75}
                />
                {showSymbol ? (
                  <>
                    <circle cx={at2.x} cy={at2.y} r={2.7} fill={theme.background} opacity={0.85} />
                    <text
                      x={at2.x}
                      y={at2.y}
                      fill={color}
                      fontSize={4.2}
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
          })}
        </g>

        {/* A 方（内盘）星体 */}
        <PlanetLayer
          geometry={geometry}
          theme={theme}
          planets={a.planets}
          aspects={a.aspects}
        />

        {/* B 方（外圈）星体：同样做最小间隔展开，标签带度分，并用指针标出真实度数 */}
        {b.planets.map((planet) => {
          const angle = outerDisplay[planet.id] ?? planet.longitude;
          const glyphPoint = at(angle, outerPlanetRadius);
          const degreePoint = at(angle, outerDegreeRadius);
          const pointerFrom = at(angle, outerPlanetRadius + 5);
          const pointerTo = at(planet.longitude, outerPlanetRadius + 8);
          const sign = SIGNS[Math.floor(planet.longitude / 30) % 12];
          const { degree, minute } = splitDegree(planet.longitude);
          const name = PLANETS.find((p) => p.id === planet.id)?.name ?? planet.id;
          return (
            <g key={`b-${planet.id}`} data-planet={planet.id}>
              <title>{`${b.birth.location.name ?? 'B'} 的 ${name} ${sign.symbol}${degree}°${String(
                minute,
              ).padStart(2, '0')}′${planet.retrograde ? ' 逆行' : ''}`}</title>
              <line
                x1={pointerFrom.x}
                y1={pointerFrom.y}
                x2={pointerTo.x}
                y2={pointerTo.y}
                stroke={theme.tick}
                strokeWidth={0.4}
                strokeOpacity={0.75}
              />
              <circle cx={pointerTo.x} cy={pointerTo.y} r={0.85} fill={theme.transit} />
              <text
                x={glyphPoint.x}
                y={glyphPoint.y}
                fill={theme.transit}
                fontSize={7}
                textAnchor="middle"
                dominantBaseline="central"
                fontFamily={theme.font}
              >
                {PLANET_SYMBOL.get(planet.id)}
              </text>
              <text
                x={degreePoint.x}
                y={degreePoint.y}
                fill={theme.muted}
                fontSize={3.2}
                textAnchor="middle"
                dominantBaseline="central"
                fontFamily={theme.font}
              >
                {degree}°{String(minute).padStart(2, '0')}′{planet.retrograde ? '℞' : ''}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
