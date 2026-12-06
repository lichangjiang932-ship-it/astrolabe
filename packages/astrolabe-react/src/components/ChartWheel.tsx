import { useId } from 'react';
import { SIGNS, formatDegree, signOf, type AspectPattern, type DateOnlyChart, type NatalChart, type PlanetId, type TransitChart } from '@astrolabe/core';
import { AspectLayer } from './AspectLayer';
import { HouseSpokes } from './HouseSpokes';
import { PlanetLayer } from './PlanetLayer';
import { WheelPlate } from './WheelPlate';
import { ZodiacRing } from './ZodiacRing';
import type { AstrolabeTheme, WheelGeometry } from '../theme';
import { project } from '../theme';
import type { ChartView } from '../useChartInteraction';

export interface ChartWheelProps {
  chart: NatalChart | DateOnlyChart;
  transit?: TransitChart;
  theme: AstrolabeTheme;
  geometry: WheelGeometry;
  /** 缩放 / 平移 */
  view: ChartView;
  showAspects: boolean;
  focusedPattern?: AspectPattern;
  showTransit: boolean;
  selectedPlanet: PlanetId | null;
  onPlanetClick?: (planet: PlanetId) => void;
  size?: number;
  className?: string;
  svgRef?: React.Ref<SVGSVGElement>;
  onPointerDown?: React.PointerEventHandler<SVGSVGElement>;
  onPointerMove?: React.PointerEventHandler<SVGSVGElement>;
  onPointerUp?: React.PointerEventHandler<SVGSVGElement>;
  onPointerCancel?: React.PointerEventHandler<SVGSVGElement>;
  onDoubleClick?: () => void;
  onClick?: React.MouseEventHandler<SVGSVGElement>;
  'aria-label'?: string;
}

/** 星盘盘面（纯展示，不含交互逻辑）。 */
export function ChartWheel({
  chart,
  transit,
  theme,
  geometry,
  view,
  showAspects,
  focusedPattern,
  showTransit,
  selectedPlanet,
  onPlanetClick,
  size = 560,
  className,
  svgRef,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onDoubleClick,
  onClick,
  'aria-label': ariaLabel,
}: ChartWheelProps) {
  const clipId = `astrolabe-aspect-${useId().replace(/:/g, '')}`;

  const timed = 'angles' in chart && !chart.birth.input.timeUnknown ? chart : undefined;
  const focus = timed && showAspects ? focusedPattern : undefined;
  const chartAspects = focus?.aspects ?? timed?.aspects;
  const overlay = timed && showTransit ? transit : undefined;
  const natalPositions = timed && showAspects
    ? new Map<string, number>([
        ...timed.planets.map(({ id, longitude }) => [id, longitude] as const),
        ['ascendant', timed.angles.ascendant],
        ['midheaven', timed.angles.midheaven],
      ])
    : undefined;
  const transitPositions = overlay && natalPositions
    ? new Map<string, number>(overlay.planets.map(({ id, longitude }) => [id, longitude]))
    : undefined;
  const transitLines = focus ? undefined : overlay?.aspects.filter((aspect) => aspect.orb <= 3.5);
  const markers = timed ? [
    { longitude: timed.angles.ascendant, label: 'ASC', title: '上升点' },
    { longitude: timed.angles.descendant, label: 'DSC', title: '下降点' },
    { longitude: timed.angles.midheaven, label: 'MC', title: '天顶点' },
    { longitude: timed.angles.imumCoeli, label: 'IC', title: '天底点' },
  ] : [];

  return (
    <svg
      ref={svgRef}
      viewBox="-122 -122 244 244"
      width={size}
      height={size}
      role={onPlanetClick ? 'group' : 'img'}
      aria-label={ariaLabel ?? (timed ? '星盘轮盘' : '日期盘轮盘 · 当地参考时刻')}
      className={className}
      style={{ maxWidth: '100%', height: 'auto' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onDoubleClick={onDoubleClick}
      onClick={onClick}
    >
      {natalPositions ? (
        <defs>
          <clipPath id={clipId}>
            <circle cx={0} cy={0} r={geometry.aspectClip} />
          </clipPath>
        </defs>
      ) : null}

      <g
        className="astrolabe__zoom-group"
        transform={`translate(${view.x} ${view.y}) scale(${view.zoom})`}
      >
        <WheelPlate geometry={geometry} theme={theme} outerRadius={geometry.zodiacOuter + (theme.rim ? 10 : 0)} />

        <ZodiacRing geometry={geometry} theme={theme} />
        {timed ? (
          <HouseSpokes geometry={geometry} theme={theme} cusps={timed.cusps} angles={timed.angles} chart={timed} />
        ) : null}

        {chartAspects && natalPositions ? (
          <AspectLayer
            geometry={geometry}
            theme={theme}
            aspects={chartAspects}
            natalPositions={natalPositions}
            transitAspects={transitLines}
            transitPositions={transitPositions}
            clipId={clipId}
            focused={Boolean(focus)}
          />
        ) : null}

        <PlanetLayer
          geometry={geometry}
          theme={theme}
          planets={chart.planets}
          transitPlanets={overlay?.planets}
          selectedPlanet={selectedPlanet}
          onPlanetClick={onPlanetClick}
          aspects={showAspects ? chartAspects : undefined}
          focusedPlanets={focus?.planets}
        />

        {markers.map(({ longitude, label, title }) => {
          const { x, y } = project(longitude, geometry.zodiacOuter + (theme.rim ? 15 : 16), geometry.ascendant);
          const edge = project(longitude, geometry.zodiacOuter, geometry.ascendant);
          return (
            <g key={label} data-axis={label}>
              <line x1={edge.x} y1={edge.y} x2={x} y2={y} stroke={theme.transit} opacity={0.7} strokeWidth={0.42} />
              {theme.rim ? <rect x={x - 6.15} y={y - 3.8} width={12.3} height={7.6} rx={2} fill={theme.background} stroke={theme.ring} strokeWidth={0.32} /> : null}
              <text x={x} y={y} fill={theme.transit} fontSize={5.2} textAnchor="middle" dominantBaseline="central" fontFamily={theme.font} fontWeight={600}>
                {label}
              </text>
              <title>{title} · {SIGNS[signOf(longitude)].name} {formatDegree(longitude)}</title>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
