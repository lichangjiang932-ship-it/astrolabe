import { useEffect, useRef } from 'react';
import { PLANETS, SIGNS, formatDegree, signOf, type DateOnlyChart, type NatalChart, type PlanetId } from '@astrolabe/core';
import { glyph } from '../theme';

export interface PlanetsTableProps {
  chart: NatalChart | DateOnlyChart;
  /** 行运星体（可选，单独成列显示） */
  showTransitColumn?: boolean;
  transitLongitudes?: Map<string, number>;
  /** 需要高亮的星体（点击盘面符号后定位到该行） */
  highlightPlanet?: PlanetId | null;
}

/** 星体落位表：星座、宫位、度数与状态。 */
export function PlanetsTable({
  chart,
  showTransitColumn,
  transitLongitudes,
  highlightPlanet = null,
}: PlanetsTableProps) {
  const timed = 'angles' in chart && !chart.birth.input.timeUnknown ? chart : undefined;
  const nodes = timed?.points.filter(({ id }) => id === 'north-node' || id === 'south-node');
  const highlightedRef = useRef<HTMLTableRowElement | null>(null);

  useEffect(() => {
    if (highlightPlanet && highlightedRef.current) {
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      highlightedRef.current.scrollIntoView({ block: 'nearest', behavior: reducedMotion ? 'instant' : 'smooth' });
    }
  }, [highlightPlanet]);

  return (
    <table className="astro-table">
      <thead>
        <tr>
          <th scope="col">星体</th>
          <th scope="col">星座</th>
          {timed ? <th scope="col">宫位</th> : null}
          <th scope="col">度数</th>
          {showTransitColumn ? <th scope="col">行运位置</th> : null}
          <th scope="col">状态</th>
        </tr>
      </thead>
      <tbody>
        {chart.planets.map(({ id, longitude, retrograde }) => {
          const planet = PLANETS.find((option) => option.id === id);
          const sign = SIGNS[signOf(longitude)];
          const house = timed?.placements.find((placement) => placement.planet === id)?.house;
          const dignity = timed?.dignities.find((item) => item.planet === id);
          const transitLongitude = transitLongitudes?.get(id);
          const highlighted = highlightPlanet === id;
          return (
            <tr
              key={id}
              ref={highlighted ? highlightedRef : undefined}
              className={highlighted ? 'astro-row--highlight' : undefined}
            >
              <td className="astro-table__symbol">
                <span aria-hidden>{glyph(planet?.symbol ?? '')}</span> {planet?.name}
              </td>
              <td>
                {glyph(sign.symbol)} {sign.name}
              </td>
              {timed ? <td>{house ? `第 ${house} 宫` : '—'}</td> : null}
              <td className="astro-table__numeric">{formatDegree(longitude)}</td>
              {showTransitColumn ? (
                <td className="astro-table__numeric">
                  {transitLongitude === undefined ? '—' : `${SIGNS[signOf(transitLongitude)].short} ${formatDegree(transitLongitude)}`}
                </td>
              ) : null}
              <td>
                {dignity ? <span className="astro-badge">{dignity.name}</span> : null}
                {retrograde ? <span className="astro-badge astro-badge--retro">逆行</span> : null}
              </td>
            </tr>
          );
        })}
      </tbody>
      {nodes?.length ? (
        <tfoot>
          {nodes.map(({ id, name, longitude }) => (
            <tr key={id}>
              <td colSpan={showTransitColumn ? 6 : 5}>{name} · {SIGNS[signOf(longitude)].name} {formatDegree(longitude)}</td>
            </tr>
          ))}
        </tfoot>
      ) : null}
    </table>
  );
}
