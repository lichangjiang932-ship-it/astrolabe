import {
  PLANETS,
  SIGNS,
  splitDegree,
  type Aspect,
  type PlanetId,
  type PlanetPosition,
} from '@astrolabe/core';
import type { AstrolabeTheme, WheelGeometry } from '../theme';
import { glyph, project } from '../theme';
import { spreadLongitudes } from './spread';

export interface PlanetLayerProps {
  geometry: WheelGeometry;
  theme: AstrolabeTheme;
  planets: PlanetPosition[];
  transitPlanets?: PlanetPosition[];
  selectedPlanet?: PlanetId | null;
  focusedPlanets?: readonly PlanetId[];
  onPlanetClick?: (planet: PlanetId) => void;
  /** 本命相位：用于按「最紧密的相位」给星体着色 */
  aspects?: Aspect[];
  /** 是否按最强相位着色 */
  colorByAspect?: boolean;
}

const PLANET_SYMBOL = new Map(PLANETS.map((p) => [p.id, p.symbol]));

/** 星体符号字号：宽约 10.5 单位，在半径 71 处需要 8.5° 间隔。 */
const GLYPH_FONT_SIZE = 9;
/** 标签与符号的最小角间隔（度）。取 10：符号实测在 9° 时仍有两对压住 1~2 单位。 */
const MIN_SEPARATION = 10;
/** 两环标签的径向间距：外环 59、内环 47（见 theme.defaultGeometry 的推算）。 */
const LABEL_RING_GAP = 12;
/** 标签字号。 */
const LABEL_FONT_SIZE = 3.6;
/** 行运星体画在星座环之外（半径 104），避开盘内拥挤的各层文字。 */
const TRANSIT_RADIUS = 104;

/**
 * 星体符号、度数标签与行运叠加。
 *
 * 标签只写「度分」（如 25°12′℞），星座由指向真实度数的指针线 + 星座环读出：
 * 加上星座符号后标签宽约 14 单位，在星群里要把星体推开 12° 以上，
 * 盘面会明显失真；去掉后只需 7°，默认盘位移约 3°。
 */
export function PlanetLayer({
  geometry,
  theme,
  planets,
  transitPlanets = [],
  selectedPlanet,
  focusedPlanets,
  onPlanetClick,
  aspects = [],
  colorByAspect = true,
}: PlanetLayerProps) {
  const { planetRadius, degreeRadius, zodiacInner } = geometry;

  // 每颗星体取容许度最小的相位作为代表色（参考 @bfhp/astro-natal-chart 的做法）
  const strongestAspect = new Map<string, Aspect>();
  for (const aspect of aspects) {
    for (const id of [aspect.from, aspect.to]) {
      const current = strongestAspect.get(String(id));
      if (!current || aspect.orb < current.orb) strongestAspect.set(String(id), aspect);
    }
  }

  const display = spreadLongitudes(
    planets.map((p) => ({ id: p.id, longitude: p.longitude })),
    MIN_SEPARATION,
  );

  const transitDisplay = spreadLongitudes(
    transitPlanets.map((p) => ({ id: p.id, longitude: p.longitude })),
    MIN_SEPARATION,
  );

  // 标签按展开顺序交替放在内外两环，避免相邻标签互相压住
  const labelRing = new Map<string, number>();
  [...planets]
    .sort((a, b) => (display[a.id] ?? a.longitude) - (display[b.id] ?? b.longitude))
    .forEach((p, index) => labelRing.set(p.id, index % 2));

  return (
    <g>
      {planets.map((planet) => {
        const angle = display[planet.id] ?? planet.longitude;
        const glyphPoint = project(angle, planetRadius, geometry.ascendant);
        const labelRadius = degreeRadius - (labelRing.get(planet.id) ?? 0) * LABEL_RING_GAP;
        const degreePoint = project(angle, labelRadius, geometry.ascendant);
        // 指针线：从符号外沿指向星座环上的真实度数。
        // 展开后符号可能偏离真实位置，指针让「符号在哪」与「真实度数在哪」都能读出来。
        const pointerFrom = project(angle, planetRadius + 7, geometry.ascendant);
        const pointerTo = project(planet.longitude, zodiacInner, geometry.ascendant);
        const selected = selectedPlanet === planet.id;
        const focused = focusedPlanets?.includes(planet.id);
        const sign = SIGNS[Math.floor(planet.longitude / 30) % 12];
        const name = PLANETS.find((p) => p.id === planet.id)?.name ?? planet.id;
        const { degree, minute } = splitDegree(planet.longitude);
        const label = `${name} ${sign.name} ${degree}°${String(minute).padStart(2, '0')}′${planet.retrograde ? ' 逆行' : ''}`;
        const strongest = strongestAspect.get(planet.id);
        const color = colorByAspect && strongest ? (theme.aspectColors[strongest.aspect] ?? theme.natal) : theme.natal;

        return (
          <g
            key={planet.id}
            data-planet={planet.id}
            opacity={focused === false && !selected ? 0.36 : undefined}
            role={onPlanetClick ? 'button' : undefined}
            tabIndex={onPlanetClick ? 0 : undefined}
            aria-label={onPlanetClick ? label : undefined}
            aria-pressed={onPlanetClick ? selected : undefined}
            style={onPlanetClick ? { cursor: 'pointer' } : undefined}
            onClick={onPlanetClick ? () => onPlanetClick(planet.id) : undefined}
            onKeyDown={onPlanetClick ? (event) => {
              if (event.key !== 'Enter' && event.key !== ' ') return;
              event.preventDefault();
              onPlanetClick(planet.id);
            } : undefined}
          >
            <title>{label}</title>
            <line
              x1={pointerFrom.x}
              y1={pointerFrom.y}
              x2={pointerTo.x}
              y2={pointerTo.y}
              stroke={theme.tick}
              strokeWidth={0.4}
              strokeOpacity={0.75}
            />
            <circle cx={pointerTo.x} cy={pointerTo.y} r={selected ? 1.25 : 0.83} fill={color} />
            {selected || focused || theme.rim ? (
              <circle
                cx={glyphPoint.x}
                cy={glyphPoint.y}
                r={selected || focused ? 6.8 : 5.6}
                fill={theme.rim ?? theme.backdrop}
                stroke={selected ? theme.transit : focused ? color : theme.ring}
                strokeWidth={selected || focused ? 0.72 : 0.38}
              />
            ) : null}
            {/* 度数标签底衬，避免压在线上时看不清 */}
            <circle
              cx={degreePoint.x}
              cy={degreePoint.y}
              r={4.6}
              fill={theme.background}
              opacity={0.85}
            />
            <text
              x={glyphPoint.x}
              y={glyphPoint.y}
              fill={color}
              fontSize={GLYPH_FONT_SIZE}
              textAnchor="middle"
              dominantBaseline="central"
              fontFamily={theme.font}
            >
              {glyph(PLANET_SYMBOL.get(planet.id) ?? '?')}
            </text>
            <text
              x={degreePoint.x}
              y={degreePoint.y}
              fill={theme.muted}
              fontSize={LABEL_FONT_SIZE}
              textAnchor="middle"
              dominantBaseline="central"
              fontFamily={theme.font}
            >
              {degree}°{String(minute).padStart(2, '0')}′{planet.retrograde ? '℞' : ''}
            </text>
          </g>
        );
      })}

      {transitPlanets.map((planet) => {
        const angle = transitDisplay[planet.id] ?? planet.longitude;
        const point = project(angle, TRANSIT_RADIUS, geometry.ascendant);
        const tick = project(planet.longitude, geometry.zodiacOuter + 1.5, geometry.ascendant);
        const name = PLANETS.find((p) => p.id === planet.id)?.name ?? planet.id;
        const { degree, minute } = splitDegree(planet.longitude);
        return (
          <g key={`transit-${planet.id}`} opacity={theme.transitOpacity}>
            <title>{`行运${name} ${degree}°${String(minute).padStart(2, '0')}′${
              planet.retrograde ? ' 逆行' : ''
            }`}</title>
            <line x1={tick.x} y1={tick.y} x2={point.x} y2={point.y} stroke={theme.transit} strokeWidth={0.37} />
            <circle cx={tick.x} cy={tick.y} r={0.7} fill={theme.transit} />
            <text
              x={point.x}
              y={point.y}
              fill={theme.transit}
              fontSize={5.5}
              textAnchor="middle"
              dominantBaseline="central"
              fontFamily={theme.font}
            >
              {glyph(PLANET_SYMBOL.get(planet.id) ?? '?')}
            </text>
          </g>
        );
      })}
    </g>
  );
}
