import {
  ASPECTS,
  HOUSES,
  MINOR_ASPECTS,
  PLANETS,
  SIGNS,
  formatDegree,
  formatInTimezone,
  signOf,
  type DateOnlyChart,
  type AspectPattern,
  type NatalChart,
  type PlanetId,
  type TraditionalChartAnalysis,
} from '@astrolabe/core';
import { ChartSummary, ElementDistribution, MoonPhase, bodyLabel, type AstrolabeTheme } from '@astrolabe/react';
import { PATTERN_INFO } from './PatternAtlas';

const ASPECT_MARKS = new Map([...ASPECTS, ...MINOR_ASPECTS].map(({ id, symbol }) => [id, symbol]));
const LUMINARIES = ['sun', 'moon'] as const;

function SignTile({ label, longitude, detail, tone, onClick }: {
  label: string;
  longitude: number;
  detail: string;
  tone?: 'sun' | 'moon' | 'rising';
  onClick?: () => void;
}) {
  const sign = SIGNS[signOf(longitude)];
  const content = (
    <>
      <span className={`app__sign-mark app__sign-mark--${sign.element}`} aria-hidden="true">{`${sign.symbol}\uFE0E`}</span>
      <span className="app__sign-copy">
        <span>{label} <small>· {detail}</small></span>
        <strong>{sign.name}</strong>
      </span>
      <span className="app__sign-degree">{formatDegree(longitude)}</span>
    </>
  );
  return onClick ? (
    <button type="button" data-tone={tone} className="app__sign-tile app__sign-tile--action" onClick={onClick}>{content}</button>
  ) : <div data-tone={tone} className="app__sign-tile">{content}</div>;
}

export function ChartOverview({ chart, theme, patterns, traditional, onPlanet, onAspects, onPatterns, onTraditional }: {
  chart: NatalChart;
  theme: AstrolabeTheme;
  patterns: readonly AspectPattern[];
  traditional: TraditionalChartAnalysis | null;
  onPlanet: (planet: PlanetId) => void;
  onAspects: () => void;
  onPatterns: () => void;
  onTraditional: () => void;
}) {
  // Core aspects are ordered by descending orb, tightest at the end.
  const closest = chart.aspects.slice(-3).reverse();
  return (
    <>
      <h3 className="app__section-title">日 · 月 · 升</h3>
      <p className="app__note app__section-intro">自我驱动力、情绪需求与面对世界的方式。</p>
      <div className="app__sign-list">
        {LUMINARIES.map((id, index) => {
          const planet = chart.planets.find((position) => position.id === id);
          const { name, keyword } = PLANETS[index];
          return planet ? <SignTile key={id} tone={id} label={name} longitude={planet.longitude} detail={keyword} onClick={() => onPlanet(id)} /> : null;
        })}
        <SignTile tone="rising" label="上升" longitude={chart.angles.ascendant} detail="外在表达" />
      </div>
      <div className="app__quick-read" role="group" aria-label="进阶读盘">
        <button type="button" onClick={onPatterns}>
          <span>相位格局 <b aria-hidden="true">↗</b></span>
          <strong>{patterns.length ? PATTERN_INFO[patterns[0].kind].name : '查看检测结果'}</strong>
          <small>{patterns.length ? `${patterns.length} 个格局 · 按紧密程度排列` : '按当前容许度判定'}</small>
        </button>
        {traditional ? <button type="button" onClick={onTraditional}>
          <span>古典技法 <b aria-hidden="true">↗</b></span>
          <strong>{traditional.sect === 'day' ? '昼盘' : '夜盘'}</strong>
          <small>古典命主星 · {bodyLabel(traditional.ruler)}</small>
        </button> : null}
      </div>
      <section className="app__insight-section" aria-labelledby="closest-aspects-title">
        <div className="app__insight-heading">
          <h3 id="closest-aspects-title" className="app__section-title">最紧密相位</h3>
          <button className="app__text-action" type="button" onClick={onAspects}>全部 {chart.aspects.length} 项 <span aria-hidden="true">↗</span></button>
        </div>
        {closest.length ? (
          <ul className="app__aspect-list">
            {closest.map((aspect) => (
              <li key={`${aspect.from}-${aspect.to}`}>
                <span className="app__aspect-mark" aria-hidden="true" style={{ color: theme.aspectColors[aspect.aspect] }}>{ASPECT_MARKS.get(aspect.aspect)}</span>
                <span>{bodyLabel(aspect.from)} · {bodyLabel(aspect.to)}<small>{aspect.name}</small></span>
                <span className="app__sign-degree">{aspect.orb.toFixed(2)}°</span>
              </li>
            ))}
          </ul>
        ) : <p className="app__note">当前容许度下没有相位。</p>}
      </section>
    </>
  );
}

export function DateOnlyOverview({ chart, onPlanet }: { chart: DateOnlyChart; onPlanet?: (planet: PlanetId) => void }) {
  const sun = chart.planets.find(({ id }) => id === 'sun');
  const { start, end } = chart.moonRange;
  const from = SIGNS[signOf(start)];
  const to = SIGNS[signOf(end)];
  const reference = chart.birth.timeNote
    ? `当地 ${formatInTimezone(chart.birth.utcDate, chart.birth.location.timezone).slice(11)}`
    : '当地正午';
  return (
    <>
      <h3 className="app__section-title">日期盘概览</h3>
      <p className="app__note app__section-intro">轮盘与星体表参考{reference}的星体位置，不代表精确出生时刻。</p>
      <div className="app__sign-list">
        {sun ? <SignTile tone="sun" label="太阳" longitude={sun.longitude} detail="参考落点" onClick={onPlanet ? () => onPlanet('sun') : undefined} /> : null}
        <div className="app__sign-tile app__moon-range">
          <span className="app__sign-mark" aria-hidden="true">☽</span>
          <span className="app__sign-copy">
            <span>月亮 <small>· 当地日首至日末</small></span>
            <strong>{from === to ? from.name : `${from.short} → ${to.short}`}</strong>
            <small>{from.name} {formatDegree(start)} → {to.name} {formatDegree(end)}</small>
          </span>
        </div>
      </div>
      <p className="app__note app__insight-section">{from !== to ? '月亮当天换座，不能仅凭日期确定出生时的月亮星座。' : '月亮当天未换座，但精确度数仍取决于出生时刻。'} 上升、十二宫与相位不从日期盘推断。</p>
    </>
  );
}

export function ChartStructure({ chart }: { chart: NatalChart }) {
  return (
    <>
      <h3 className="app__section-title">元素与模式</h3>
      <ElementDistribution chart={chart} />
      <section className="app__insight-section">
        <MoonPhase chart={chart} size={52} />
      </section>
      <section className="app__insight-section">
        <h3 className="app__section-title">历算参数</h3>
        <ChartSummary chart={chart} />
      </section>
      <section className="app__insight-section">
        <h3 className="app__section-title">十二宫宫头</h3>
        <table className="astro-table app__data-table">
          <thead><tr><th scope="col">宫位</th><th scope="col">星座</th><th scope="col">度数</th></tr></thead>
          <tbody>
            {chart.cusps.map((longitude, index) => (
              <tr key={HOUSES[index].id}>
                <th scope="row">{HOUSES[index].name}</th>
                <td>{SIGNS[signOf(longitude)].name}</td>
                <td className="astro-table__numeric">{formatDegree(longitude)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
