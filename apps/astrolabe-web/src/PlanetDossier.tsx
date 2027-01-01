import {
  HOUSES,
  PLANETS,
  SIGNS,
  SOLAR_CONDITION_HINTS,
  SOLAR_CONDITION_LABELS,
  analyzeBalance,
  analyzeSolarConditions,
  formatDegree,
  normalizedOrb,
  type InterpretationReport,
  type NatalChart,
  type PlanetId,
} from '@astrolabe/core';
import { bodyLabel, type AstrolabeTheme } from '@astrolabe/react';

export function PlanetDossier({ chart, planetId, report, theme, orbs }: {
  chart: NatalChart;
  planetId: PlanetId;
  report: InterpretationReport;
  theme: AstrolabeTheme;
  orbs?: Record<string, number>;
}) {
  const planet = PLANETS.find(({ id }) => id === planetId)!;
  const position = chart.planets.find(({ id }) => id === planetId)!;
  const placement = chart.placements.find(({ planet: id }) => id === planetId)!;
  const sign = SIGNS[placement.sign];
  const house = HOUSES[placement.house - 1];
  const reading = report.items.find(({ id }) => id === `planet-${planetId}`);
  const dignity = chart.dignities.find(({ planet }) => planet === planetId);
  const outOfBounds = analyzeBalance(chart).outOfBounds.some(({ planet }) => planet === planetId);
  const solar = analyzeSolarConditions(chart).find(({ planet }) => planet === planetId);
  // 与概览一致：按 orb ÷ 当前容许度 归一排序，同分时入相位优先。
  const links = chart.aspects
    .filter(({ from, to }) => from === planetId || to === planetId)
    .map((aspect) => ({ ...aspect, tightness: normalizedOrb(aspect, orbs) }))
    .sort((a, b) => a.tightness - b.tightness || Number(b.applying) - Number(a.applying) || a.orb - b.orb)
    .slice(0, 3);

  return (
    <article className="app__planet-dossier">
      <header>
        <span className="app__dossier-mark" aria-hidden="true">{`${planet.symbol}\uFE0E`}</span>
        <div><p className="app__expert-kicker">PLANET FOCUS</p><h3>{planet.name} · {planet.keyword}</h3></div>
      </header>
      <p className="app__dossier-cues">{sign.name} {formatDegree(position.longitude)} <b>·</b> {house.name}〔{house.alias}〕{position.retrograde ? ' · 逆行' : ''}</p>
      <div className="app__ruler-badges app__dossier-badges">
        {dignity ? <span className="astro-badge">{dignity.name}</span> : null}
        {position.retrograde ? <span className="astro-badge astro-badge--retro">逆行</span> : null}
        {outOfBounds ? <span className="astro-badge astro-badge--oob" title="赤纬绝对值超过本盘黄赤交角">出界</span> : null}
        {solar?.condition ? (
          <span
            className={`astro-badge astro-badge--solar astro-badge--${solar.condition}`}
            title={`与太阳相距 ${solar.separation.toFixed(2)}°。${SOLAR_CONDITION_HINTS[solar.condition]}`}
          >
            {SOLAR_CONDITION_LABELS[solar.condition]} · 距日 {solar.separation.toFixed(2)}°
          </span>
        ) : null}
      </div>
      {solar?.condition ? <p className="app__dossier-solar-note">传统日曜状态：{SOLAR_CONDITION_HINTS[solar.condition]}</p> : null}
      {reading ? <p className="app__dossier-reading">{reading.text}</p> : null}
      {links.length ? (
        <div className="app__dossier-links">
          <h4>与这颗星相连的最紧密相位</h4>
          <ul>
            {links.map(({ from, to, name, aspect, orb, applying, tightness }) => (
              <li key={`${from}-${to}-${aspect}`}>
                <span><i style={{ background: theme.aspectColors[aspect] }} aria-hidden="true" />{name} {bodyLabel(from === planetId ? to : from)}</span>
                <small>{orb < 1e-9 ? '精确' : applying ? '入相' : '分离'} · {orb.toFixed(2)}° · 占容许度 {Math.round(tightness * 100)}%</small>
              </li>
            ))}
          </ul>
        </div>
      ) : <p className="app__note">当前容许度下，没有与此星体相连的相位。</p>}
    </article>
  );
}
