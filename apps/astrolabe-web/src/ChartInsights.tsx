import { useState } from 'react';
import {
  ASPECTS,
  HOUSES,
  MINOR_ASPECTS,
  PLANETS,
  SOLAR_CONDITION_HINTS,
  SOLAR_CONDITION_LABELS,
  SIGNS,
  analyzeBalance,
  analyzeSolarConditions,
  analyzeTraditionalChart,
  formatDegree,
  formatInTimezone,
  normalizedOrb,
  signOf,
  type BalanceScope,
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
const SOLAR_SHORT = {
  cazimi: '表达容易被看见，也容易被太阳的意志托举。',
  combust: '表达常被太阳的意志盖过，需要先确认自己的声音。',
  'under-beams': '力量仍在显形途中，需要时间与舞台。',
} as const;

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

function RulerCard({ chart, traditional, orbs, onPlanet }: {
  chart: NatalChart;
  traditional: TraditionalChartAnalysis | null;
  orbs?: Record<string, number>;
  onPlanet: (planet: PlanetId) => void;
}) {
  const [mode, setMode] = useState<'traditional' | 'modern'>('traditional');
  const activeMode = mode === 'traditional' && traditional ? 'traditional' : 'modern';
  const rulerId = activeMode === 'traditional' ? traditional?.ruler : chart.chartRuler?.planet;
  if (!rulerId) return null;

  const position = chart.planets.find((planet) => planet.id === rulerId);
  const placement = chart.placements.find((item) => item.planet === rulerId);
  const definition = PLANETS.find((planet) => planet.id === rulerId);
  if (!position || !placement || !definition) return null;

  const sign = SIGNS[signOf(position.longitude)];
  const house = HOUSES[placement.house - 1];
  const dignity = chart.dignities.find((item) => item.planet === rulerId);
  const outOfBounds = analyzeBalance(chart).outOfBounds.some((item) => item.planet === rulerId);
  const solar = analyzeSolarConditions(chart).find((item) => item.planet === rulerId);
  const tightest = chart.aspects
    .filter((aspect) => aspect.from === rulerId || aspect.to === rulerId)
    .map((aspect) => ({ ...aspect, tightness: normalizedOrb(aspect, orbs) }))
    .sort((a, b) => a.tightness - b.tightness || Number(b.applying) - Number(a.applying) || a.orb - b.orb)[0];

  const why = [
    dignity ? `它在本盘${dignity.name}，${dignity.meaning}。` : `它在${sign.name}不落庙旺陷落，状态中性，表现更依赖宫位与相位。`,
    `落${house.name}，日常议题会集中到「${house.topic}」。`,
    solar?.condition ? `与太阳相距 ${solar.separation.toFixed(2)}°，处于「${SOLAR_CONDITION_LABELS[solar.condition]}」：${SOLAR_SHORT[solar.condition]}` : null,
    tightest
      ? `最紧的联系是${tightest.name}${bodyLabel(String(tightest.from === rulerId ? tightest.to : tightest.from))}（${tightest.orb.toFixed(2)}°，占当前容许度 ${Math.round(tightest.tightness * 100)}%）。`
      : '当前容许度下没有连接到其他星体的相位，主题会更集中地由落宫表达。',
  ].filter(Boolean).join('');

  return (
    <section className="app__ruler-card" aria-labelledby="ruler-card-title">
      <div className="app__ruler-head">
        <div>
          <p className="app__expert-kicker">CHART RULER</p>
          <h3 id="ruler-card-title">命主星</h3>
        </div>
        <div className="app__ruler-switch" role="group" aria-label="命主星体系">
          <button type="button" aria-pressed={activeMode === 'traditional'} disabled={!traditional} onClick={() => setMode('traditional')}>古典</button>
          <button type="button" aria-pressed={activeMode === 'modern'} disabled={!chart.chartRuler} onClick={() => setMode('modern')}>现代</button>
        </div>
      </div>
      <button type="button" className="app__ruler-main" onClick={() => onPlanet(rulerId)} aria-label={`查看${definition.name}的星体档案`}>
        <span className="app__ruler-glyph" aria-hidden="true">{`${definition.symbol}\uFE0E`}</span>
        <span className="app__ruler-name">
          <strong>{definition.name}</strong>
          <small>{definition.keyword} · 第 {placement.house} 宫</small>
        </span>
        <span className="app__ruler-sign">
          <b>{sign.name}</b>
          <small>{formatDegree(position.longitude)} <span aria-hidden="true">↗</span></small>
        </span>
      </button>
      <div className="app__ruler-badges">
        {dignity ? <span className="astro-badge">{dignity.name}</span> : <span className="astro-badge astro-badge--quiet">无庙旺陷落</span>}
        {position.retrograde ? <span className="astro-badge astro-badge--retro">逆行</span> : null}
        {outOfBounds ? <span className="astro-badge astro-badge--oob">出界</span> : null}
        {solar?.condition ? (
          <span className={`astro-badge astro-badge--solar astro-badge--${solar.condition}`} title={SOLAR_CONDITION_HINTS[solar.condition]}>
            {SOLAR_CONDITION_LABELS[solar.condition]} · 距日 {solar.separation.toFixed(2)}°
          </span>
        ) : null}
      </div>
      <p className="app__ruler-basis">
        {activeMode === 'traditional'
          ? `古典体系取上升${SIGNS[signOf(chart.angles.ascendant)].name}的传统守护星；它像一条线索的起点，先看落点与状态，再看它和谁相连。`
          : '现代体系按上升星座的现代守护星取用（天蝎取冥王、水瓶取天王、双鱼取海王），更侧重心理动机与自我认同的主题。'}
      </p>
      <p className="app__ruler-why"><span>所以呢</span>{why}</p>
    </section>
  );
}

export function ChartOverview({ chart, theme, patterns, traditional, orbs, onPlanet, onAspects, onPatterns, onTraditional }: {
  chart: NatalChart;
  theme: AstrolabeTheme;
  patterns: readonly AspectPattern[];
  traditional: TraditionalChartAnalysis | null;
  orbs?: Record<string, number>;
  onPlanet: (planet: PlanetId) => void;
  onAspects: () => void;
  onPatterns: () => void;
  onTraditional: () => void;
}) {
  // 按「orb ÷ 当前容许度」归一排序，避免容许度更宽的相位仅因度数大就被误判为更松。
  const closest = chart.aspects
    .map((aspect) => ({ ...aspect, tightness: normalizedOrb(aspect, orbs) }))
    .sort((a, b) => a.tightness - b.tightness || Number(b.applying) - Number(a.applying) || a.orb - b.orb)
    .slice(0, 3);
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
      <RulerCard chart={chart} traditional={traditional} orbs={orbs} onPlanet={onPlanet} />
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
        <p className="app__note app__aspect-sort-note">按「实际偏差 ÷ 当前容许度」归一排序；同样的 1°，对不同相位松紧不同。</p>
        {closest.length ? (
          <ul className="app__aspect-list">
            {closest.map((aspect) => (
              <li key={`${aspect.from}-${aspect.to}-${aspect.aspect}`}>
                <span className="app__aspect-mark" aria-hidden="true" style={{ color: theme.aspectColors[aspect.aspect] }}>{ASPECT_MARKS.get(aspect.aspect)}</span>
                <span>{bodyLabel(aspect.from)} · {bodyLabel(aspect.to)}<small>{aspect.name} · {aspect.applying ? '入相' : '分离'}</small></span>
                <span className="app__aspect-metric"><b>{aspect.orb.toFixed(2)}°</b><small>占容许度 {Math.round(aspect.tightness * 100)}%</small></span>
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
  const [scope, setScope] = useState<BalanceScope>('ten');
  const balance = analyzeBalance(chart, scope);
  const traditional = analyzeTraditionalChart(chart);
  const { hemispheres } = balance;
  const formatDecl = (value: number) => {
    const totalMinutes = Math.round(Math.abs(value) * 60);
    const degrees = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `${value < 0 ? '−' : '+'}${String(degrees).padStart(2, '0')}°${String(minutes).padStart(2, '0')}′`;
  };
  const hemis = [
    { key: 'ew', leftLabel: '东 · 上升侧', rightLabel: '西 · 下降侧', left: hemispheres.east, right: hemispheres.west },
    { key: 'ab', leftLabel: '地平线上 · 7–12 宫', rightLabel: '地平线下 · 1–6 宫', left: hemispheres.above, right: hemispheres.below },
  ];
  return (
    <>
      <div className="app__insight-heading">
        <h3 className="app__section-title">元素与模式</h3>
        <div className="app__scope-switch" role="group" aria-label="统计口径">
          <button type="button" aria-pressed={scope === 'seven'} onClick={() => setScope('seven')}>七曜</button>
          <button type="button" aria-pressed={scope === 'ten'} onClick={() => setScope('ten')}>十星</button>
        </div>
      </div>
      <p className="app__note app__section-intro">
        {scope === 'seven'
          ? '只计日、月、水、金、火、木、土七曜（不含三王星、上升、天顶与交点），每颗约占 14.3%，对应古典占星的常用口径。'
          : '只计十颗行星（含三王星，不含上升、天顶与交点），每颗占 10%。外行星会把元素计数放大，可切到「七曜」对照传统口径。'}
      </p>
      <ElementDistribution chart={chart} balance={balance} />

      <section className="app__insight-section" aria-label="昼夜、月相与半球">
        <div className="app__structure-grid">
          {traditional ? (
            <div className="app__structure-card" data-tone="sect">
              <span className="app__structure-kicker">昼夜</span>
              <strong>{traditional.sect === 'day' ? '昼盘' : '夜盘'}</strong>
              <small>
                太阳几何高度 {formatDecl(traditional.sunAltitude)}
                <br />
                古典命主星 {bodyLabel(traditional.ruler)}
              </small>
            </div>
          ) : null}
          <div className="app__structure-card" data-tone="moon">
            <span className="app__structure-kicker">月相</span>
            <MoonPhase chart={chart} size={44} />
          </div>
          <div className="app__structure-card app__structure-card--wide" data-tone="hemi">
            <span className="app__structure-kicker">半球分布</span>
            <div className="app__hemi">
              {hemis.map((row) => (
                <div key={row.key} className="app__hemi-row">
                  <span className="app__hemi-label">{row.leftLabel}</span>
                  <b>{row.left}</b>
                  <span
                    className="app__hemi-track"
                    role="img"
                    aria-label={`${row.leftLabel} ${row.left} 颗，${row.rightLabel} ${row.right} 颗`}
                  >
                    <i style={{ flexGrow: row.left }} />
                    <i data-side="right" style={{ flexGrow: row.right }} />
                  </span>
                  <b>{row.right}</b>
                  <span className="app__hemi-label app__hemi-label--right">{row.rightLabel}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="app__insight-section">
        <h3 className="app__section-title">赤纬与出界</h3>
        <p className="app__note app__section-intro">
          本盘黄赤交角 {chart.obliquity.toFixed(2)}°。行星赤纬的绝对值超过它即为「出界」（out of bounds）——
          月亮的赤纬摆幅最大（可达约 ±28.7°），其他行星连同黄纬一起换算后偶有出界。
        </p>
        {balance.outOfBounds.length ? (
          <p className="app__structure-verdict" data-tone="oob">
            {balance.outOfBounds.map((item) => `${item.name} ${formatDecl(item.declination)}`).join(' · ')}，
            超出黄赤交角 {Math.max(...balance.outOfBounds.map((item) => Math.abs(item.declination) - item.obliquity)).toFixed(2)}°。
          </p>
        ) : (
          <p className="app__structure-verdict">
            {scope === 'seven' ? '七曜' : '十颗行星'}的赤纬都在 ±{chart.obliquity.toFixed(2)}° 以内，本盘无出界行星。
          </p>
        )}
        <ul className="app__decl-list">
          {balance.declinations.map((item) => (
            <li key={item.planet} data-oob={item.outOfBounds ? 'true' : undefined}>
              <span>{item.name}</span>
              <b>{formatDecl(item.declination)}</b>
            </li>
          ))}
        </ul>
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
