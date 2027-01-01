import { useId, useMemo } from 'react';
import {
  ASPECTS,
  MINOR_ASPECTS,
  PLANETS,
  SIGNS,
  signOf,
  splitDegree,
  type Aspect,
  type NatalChart,
  type PlanetId,
} from '@astrolabe/core';
import { WHEEL, annulusSector, glyph, polar, project, screenAngle, spreadAngles } from '../site/geo';
import { ASPECT_COLOR, SIGN_COLOR } from '../site/content';

const ASPECT_SYMBOL = new Map(
  [...ASPECTS, ...MINOR_ASPECTS].map((aspect) => [aspect.id, aspect.symbol]),
);

const PLANET_SYMBOL = new Map(PLANETS.map((p) => [p.id, p.symbol]));

const NODE_SYMBOL: Record<string, string> = {
  'north-node': '☊',
  'south-node': '☋',
};

export interface SkyWheelProps {
  chart: NatalChart;
  showAspects?: boolean;
  selected?: PlanetId | null;
  onSelect?: (id: PlanetId) => void;
  className?: string;
  title?: string;
}

/**
 * 本命盘盘面。
 *
 * 所有点位都来自 @astrolabe/core 的实时计算：
 * 星座环按黄经切分并以四元素着色，宫位用辐射线划分，
 * 中心绘制相位弦，星体符号落在真实黄经上（过密时按最小间隔摊开并引出指示线）。
 */
export function SkyWheel({
  chart,
  showAspects = true,
  selected = null,
  onSelect,
  className,
  title = '本命盘',
}: SkyWheelProps) {
  const uid = useId().replace(/:/g, '');
  const asc = chart.angles.ascendant;

  /** 需要摊开的星体与交点（过密时符号彼此压住）。 */
  const spread = useMemo(() => {
    const bodies = chart.planets.map((p) => ({ id: p.id as string, angle: screenAngle(p.longitude, asc) }));
    const node = chart.points.find((p) => p.id === 'north-node');
    if (node) bodies.push({ id: 'north-node', angle: screenAngle(node.longitude, asc) });
    return spreadAngles(bodies, 9);
  }, [chart, asc]);

  /** 摊开顺序决定度分标签所在的环，相邻标签必落在不同半径上。 */
  const degreeRing = useMemo(() => {
    const ordered = chart.planets
      .map((p) => ({ id: p.id, angle: spread.get(p.id) ?? screenAngle(p.longitude, asc) }))
      .sort((a, b) => a.angle - b.angle);
    const ring = new Map<string, number>();
    ordered.forEach((item, index) => {
      ring.set(item.id, index % 2 === 0 ? WHEEL.degreeOuter : WHEEL.degreeInner);
    });
    return ring;
  }, [chart, spread, asc]);

  /** 相位弦：端点取真实黄经投影到相位圆。 */
  const aspectChords = useMemo(() => {
    const positions = new Map<string, number>();
    chart.planets.forEach((p) => positions.set(p.id, p.longitude));
    positions.set('ascendant', chart.angles.ascendant);
    positions.set('midheaven', chart.angles.midheaven);

    const placed: { aspect: Aspect; from: { x: number; y: number }; to: { x: number; y: number } }[] = [];
    const symbols: { x: number; y: number; aspect: Aspect }[] = [];

    for (const aspect of chart.aspects) {
      const a = positions.get(aspect.from);
      const b = positions.get(aspect.to);
      if (a === undefined || b === undefined) continue;
      const from = project(a, WHEEL.aspectClip, asc);
      const to = project(b, WHEEL.aspectClip, asc);
      placed.push({ aspect, from, to });

      const mx = (from.x + to.x) / 2;
      const my = (from.y + to.y) / 2;
      const clash = symbols.some((s) => Math.hypot(s.x - mx, s.y - my) < 8);
      if (!clash) symbols.push({ x: mx, y: my, aspect });
    }
    return { placed, symbols };
  }, [chart, asc]);

  const markers = [
    { longitude: chart.angles.ascendant, label: 'ASC', title: '上升点' },
    { longitude: chart.angles.descendant, label: 'DSC', title: '下降点' },
    { longitude: chart.angles.midheaven, label: 'MC', title: '天顶点' },
    { longitude: chart.angles.imumCoeli, label: 'IC', title: '天底点' },
  ];

  return (
    <svg
      className={`wheel ${className ?? ''}`}
      viewBox="-118 -118 236 236"
      role="img"
      aria-label={title}
    >
      <defs>
        <radialGradient id={`core-${uid}`} cx="50%" cy="44%" r="62%">
          <stop offset="0" stopColor="#1d1913" />
          <stop offset="0.62" stopColor="#13110d" />
          <stop offset="1" stopColor="#0a0907" />
        </radialGradient>
        <radialGradient id={`halo-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0.78" stopColor="#c9a66b" stopOpacity="0" />
          <stop offset="0.93" stopColor="#c9a66b" stopOpacity="0.14" />
          <stop offset="1" stopColor="#c9a66b" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* 底盘 */}
      <circle r={WHEEL.zodiacOuter} fill={`url(#core-${uid})`} />
      <circle r={WHEEL.zodiacOuter + 6} fill={`url(#halo-${uid})`} />

      {/* 十二星座环 */}
      <g>
        {SIGNS.map((sign, index) => {
          const a0 = screenAngle(index * 30, asc);
          const a1 = screenAngle((index + 1) * 30, asc);
          const color = SIGN_COLOR[sign.id];
          const mid = polar((a0 + a1) / 2, WHEEL.signGlyph);
          return (
            <g key={sign.id}>
              <path
                d={annulusSector(WHEEL.zodiacOuter, WHEEL.zodiacInner, a0, a1)}
                fill={color}
                fillOpacity={0.11}
                stroke={color}
                strokeOpacity={0.28}
                strokeWidth={0.35}
              />
              <text
                x={mid.x}
                y={mid.y}
                className="w-sign"
                fontSize={7.4}
                fill={color}
                fillOpacity={0.9}
                textAnchor="middle"
                dominantBaseline="central"
              >
                {glyph(sign.symbol)}
              </text>
            </g>
          );
        })}
      </g>

      {/* 度数刻度 */}
      <g stroke="rgba(224,211,186,0.24)" strokeWidth={0.3}>
        {Array.from({ length: 360 }, (_, d) => {
          const outer = d % 10 === 0 ? 96.2 : 98.1;
          const a = screenAngle(d, asc);
          const p1 = polar(a, outer);
          const p2 = polar(a, WHEEL.zodiacOuter);
          return <line key={d} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} />;
        })}
      </g>

      <circle r={WHEEL.zodiacOuter} fill="none" stroke="rgba(224,211,186,0.3)" strokeWidth={0.5} />
      <circle r={WHEEL.zodiacInner} fill="none" stroke="rgba(224,211,186,0.22)" strokeWidth={0.5} />

      {/* 宫位辐射线 */}
      <g>
        {chart.cusps.map((cusp, index) => {
          const a = screenAngle(cusp, asc);
          const axis = index % 3 === 0;
          const inner = polar(a, axis ? WHEEL.houseNumber - 4 : WHEEL.houseNumber + 4);
          const outer = polar(a, WHEEL.zodiacInner);
          return (
            <line
              key={index}
              x1={inner.x}
              y1={inner.y}
              x2={outer.x}
              y2={outer.y}
              stroke={axis ? 'rgba(201,166,107,0.42)' : 'rgba(224,211,186,0.15)'}
              strokeWidth={axis ? 0.62 : 0.4}
            />
          );
        })}
      </g>

      {/* 相位弦 */}
      {showAspects && (
        <g>
          {aspectChords.placed.map(({ aspect, from, to }, index) => (
            <line
              key={`${aspect.from}-${aspect.to}-${index}`}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke={ASPECT_COLOR[aspect.aspect] ?? '#948a7c'}
              strokeWidth={0.42}
              strokeOpacity={0.68}
              strokeLinecap="round"
            />
          ))}
          {aspectChords.symbols.map(({ x, y, aspect }) => (
            <text
              key={`${aspect.from}-${aspect.to}-sym`}
              x={x}
              y={y}
              className="w-sym"
              fontSize={4.6}
              fill={ASPECT_COLOR[aspect.aspect] ?? '#948a7c'}
              fillOpacity={0.85}
              textAnchor="middle"
              dominantBaseline="central"
            >
              {glyph(ASPECT_SYMBOL.get(aspect.aspect) ?? '')}
            </text>
          ))}
        </g>
      )}

      {/* 宫序与宫主星 */}
      <g>
        {chart.cusps.map((cusp, index) => {
          const a = screenAngle(cusp, asc);
          const p = polar(a, WHEEL.houseNumber);
          const sign = SIGNS[signOf(cusp)];
          const ruler = PLANET_SYMBOL.get(sign.ruler);
          return (
            <g key={index}>
              <text
                x={p.x}
                y={p.y}
                className="w-num"
                fontSize={3.9}
                fill="rgba(237,229,214,0.72)"
                textAnchor="middle"
                dominantBaseline="central"
              >
                {index + 1}
              </text>
              <text
                x={p.x}
                y={p.y + 5.2}
                className="w-num"
                fontSize={3.2}
                fill="rgba(201,166,107,0.62)"
                textAnchor="middle"
                dominantBaseline="central"
              >
                {glyph(ruler ?? '')}
              </text>
            </g>
          );
        })}
      </g>

      {/* 星体与真实度数 */}
      <g>
        {chart.planets.map((planet) => {
          const trueAngle = screenAngle(planet.longitude, asc);
          const displayAngle = spread.get(planet.id) ?? trueAngle;
          const glyphPos = polar(displayAngle, WHEEL.planet);
          const truePos = polar(trueAngle, WHEEL.zodiacInner);
          const degree = splitDegree(planet.longitude);
          const label = `${degree.degree}°${String(degree.minute).padStart(2, '0')}′`;
          const radius = degreeRing.get(planet.id) ?? WHEEL.degreeOuter;
          const labelPos = polar(displayAngle, radius);
          const isSelected = selected === planet.id;
          const displaced = Math.abs(displayAngle - trueAngle) > 0.35;

          return (
            <g
              key={planet.id}
              onClick={onSelect ? () => onSelect(planet.id) : undefined}
              style={onSelect ? { cursor: 'pointer' } : undefined}
            >
              {displaced && (
                <line
                  x1={glyphPos.x}
                  y1={glyphPos.y}
                  x2={truePos.x}
                  y2={truePos.y}
                  stroke="rgba(237,229,214,0.3)"
                  strokeWidth={0.3}
                  strokeDasharray="1.4 1.4"
                />
              )}
              <text
                x={glyphPos.x}
                y={glyphPos.y}
                className="w-planet"
                fontSize={6.6}
                fill={isSelected ? '#f6e4bc' : '#ede5d6'}
                fillOpacity={isSelected ? 1 : 0.9}
                textAnchor="middle"
                dominantBaseline="central"
              >
                {glyph(PLANET_SYMBOL.get(planet.id) ?? '')}
              </text>
              <text
                x={labelPos.x}
                y={labelPos.y}
                className="w-num"
                fontSize={3.5}
                fill="rgba(237,229,214,0.55)"
                textAnchor="middle"
                dominantBaseline="central"
              >
                {planet.retrograde ? `℞ ${label}` : label}
              </text>
            </g>
          );
        })}

        {chart.points
          .filter((point) => point.id === 'north-node')
          .map((point) => {
            const trueAngle = screenAngle(point.longitude, asc);
            const displayAngle = spread.get(point.id) ?? trueAngle;
            const p = polar(displayAngle, WHEEL.planet);
            return (
              <text
                key={point.id}
                x={p.x}
                y={p.y}
                className="w-planet"
                fontSize={6}
                fill="rgba(201,166,107,0.92)"
                textAnchor="middle"
                dominantBaseline="central"
              >
                {glyph(NODE_SYMBOL[point.id] ?? '')}
              </text>
            );
          })}
      </g>

      {/* 四轴 */}
      <g>
        {markers.map((marker) => {
          const a = screenAngle(marker.longitude, asc);
          const p = polar(a, WHEEL.axisLabel);
          const tick = polar(a, WHEEL.zodiacOuter + 2.4);
          return (
            <g key={marker.label}>
              <line
                x1={tick.x}
                y1={tick.y}
                x2={polar(a, WHEEL.zodiacInner).x}
                y2={polar(a, WHEEL.zodiacInner).y}
                stroke="rgba(201,166,107,0.36)"
                strokeWidth={0.35}
              />
              <text
                x={p.x}
                y={p.y}
                className="w-axis"
                fontSize={5}
                fill="#d9bb85"
                textAnchor="middle"
                dominantBaseline="central"
              >
                {marker.label}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
