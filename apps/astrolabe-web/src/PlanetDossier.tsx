import { HOUSES, PLANETS, SIGNS, formatDegree, type InterpretationReport, type NatalChart, type PlanetId } from '@astrolabe/core';
import { bodyLabel, type AstrolabeTheme } from '@astrolabe/react';

export function PlanetDossier({ chart, planetId, report, theme }: {
  chart: NatalChart;
  planetId: PlanetId;
  report: InterpretationReport;
  theme: AstrolabeTheme;
}) {
  const planet = PLANETS.find(({ id }) => id === planetId)!;
  const position = chart.planets.find(({ id }) => id === planetId)!;
  const placement = chart.placements.find(({ planet: id }) => id === planetId)!;
  const sign = SIGNS[placement.sign];
  const house = HOUSES[placement.house - 1];
  const reading = report.items.find(({ id }) => id === `planet-${planetId}`);
  // Reuse the current chart's aspect acceptance; the sorted tail contains the tightest edges.
  const links = chart.aspects.filter(({ from, to }) => from === planetId || to === planetId).slice(-3).reverse();

  return (
    <article className="app__planet-dossier">
      <header>
        <span className="app__dossier-mark" aria-hidden="true">{`${planet.symbol}\uFE0E`}</span>
        <div><p className="app__expert-kicker">PLANET FOCUS</p><h3>{planet.name} · {planet.keyword}</h3></div>
      </header>
      <p className="app__dossier-cues">{sign.name} {formatDegree(position.longitude)} <b>·</b> {house.name}〔{house.alias}〕{position.retrograde ? ' · 逆行' : ''}</p>
      {reading ? <p className="app__dossier-reading">{reading.text}</p> : null}
      {links.length ? (
        <div className="app__dossier-links">
          <h4>与这颗星相连的最紧密相位</h4>
          <ul>
            {links.map(({ from, to, name, aspect, orb, applying }) => (
              <li key={`${from}-${to}`}>
                <span><i style={{ background: theme.aspectColors[aspect] }} aria-hidden="true" />{name} {bodyLabel(from === planetId ? to : from)}</span>
                <small>{orb < 1e-9 ? '精确' : applying ? '入相' : '分离'} · {orb.toFixed(2)}°</small>
              </li>
            ))}
          </ul>
        </div>
      ) : <p className="app__note">当前容许度下，没有与此星体相连的相位。</p>}
    </article>
  );
}
