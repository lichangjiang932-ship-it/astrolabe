import { useEffect, useMemo, useState } from 'react';
import {
  analyzeTraditionalChart,
  computeComposite,
  computeDateOnlyChart,
  computeLunarReturn,
  computeNatalChart,
  computeProgressions,
  computeSolarReturn,
  computeSynastry,
  computeTransitChart,
  detectAspectPatterns,
  formatUtcOffset,
  interpretChart,
  interpretTransit,
  type BirthInput,
  type ResolvedBirth,
  type PlanetId,
} from '@astrolabe/core';
import {
  AspectGrid,
  AspectsTable,
  Astrolabe,
  BiWheel,
  BirthForm,
  ChartSummary,
  CompositePanel,
  InteractiveWheel,
  InterpretationPanel,
  PlanetsTable,
  ProfectionsTable,
  SynastryPanel,
} from '@astrolabe/react';
import { AppBar } from './AppBar';
import { BirthArchive, useBirthArchive } from './BirthArchive';
import { ChartOverview, ChartStructure, DateOnlyOverview } from './ChartInsights';
import { ChartSettings, DateField, ReturnSettings } from './ChartSettings';
import { PATTERN_INFO, PatternAtlas } from './PatternAtlas';
import { PlanetDossier } from './PlanetDossier';
import { TraditionalProfile } from './TraditionalProfile';
import { useAmbient } from './useAmbient';
import { VerifyPanel } from './VerifyPanel';
import { DAYLIGHT_WHEEL, OBSERVATORY_WHEEL } from './wheelThemes';
import { buildShareQuery, readShareState, type SharedState } from './share';
import { DEFAULT_SETTINGS, HOUSE_LABELS, MAX_SOLAR_RETURN_YEAR, MODES, SAMPLE_BIRTH, SAMPLE_PARTNER, calculate, todayInputValue, utcForDate, type Mode, type WorkspaceSettings } from './workspace';

const TABS = [
  { id: 'overview', label: '概览' },
  { id: 'patterns', label: '格局' },
  { id: 'traditional', label: '古典' },
  { id: 'interpretation', label: '解读' },
  { id: 'planets', label: '星体' },
  { id: 'aspects', label: '相位' },
  { id: 'grid', label: '相位格' },
  { id: 'profections', label: '流年' },
  { id: 'structure', label: '结构' },
  { id: 'verify', label: '核对' },
] as const;

type Tab = (typeof TABS)[number]['id'];

const THEME_KEY = 'astrolabe.theme';

/** 首次打开时读取地址栏里的分享参数（无效参数会被逐项忽略）。 */
const initialShare: SharedState = (() => {
  try {
    return typeof window === 'undefined' ? {} : readShareState(window.location.search);
  } catch {
    return {};
  }
})();

function BirthClock({ birth }: { birth: ResolvedBirth }) {
  const recorded = birth.input.utcOffset !== undefined;
  return (
    <p className="app__clock-basis">
      {birth.input.timeUnknown ? '日期盘参考' : '出生时刻'}：<strong>{formatUtcOffset(birth.offsetSeconds)}</strong>
      {recorded ? '（按记录指定）' : birth.daylightSaving ? '（夏令时）' : ''}
      <br />实际换算为 {birth.utcDate.toISOString().slice(0, 19).replace('T', ' ')} UTC
    </p>
  );
}

export function App() {
  const [mode, setMode] = useState<Mode>(initialShare.mode ?? 'natal');
  const [birth, setBirth] = useState<BirthInput>(initialShare.birth ?? SAMPLE_BIRTH);
  const [birthB, setBirthB] = useState<BirthInput>(initialShare.birthB ?? SAMPLE_PARTNER);
  const [settings, setSettings] = useState<WorkspaceSettings>(() => ({ ...DEFAULT_SETTINGS, ...initialShare.settings }));
  const [tab, setTab] = useState<Tab>('overview');
  const [synastryTab, setSynastryTab] = useState<'synastry' | 'composite'>('synastry');
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetId | null>(null);
  const [patternId, setPatternId] = useState<string>();
  const [showAspects, setShowAspects] = useState(true);
  const [showTransit, setShowTransit] = useState(false);
  const [transitDate, setTransitDate] = useState(todayInputValue);
  const [lunarDate, setLunarDate] = useState(todayInputValue);
  const [progressionDate, setProgressionDate] = useState(todayInputValue);
  const [returnYear, setReturnYear] = useState(() => String(new Date().getFullYear()));
  const [returnKind, setReturnKind] = useState<'solar' | 'lunar'>('solar');
  const [light, setLight] = useState(() => {
    try { return localStorage.getItem(THEME_KEY) === 'light'; } catch { return false; }
  });
  const archive = useBirthArchive();
  useAmbient();
  const theme = light ? DAYLIGHT_WHEEL : OBSERVATORY_WHEEL;

  // 把当前盘面状态写回地址栏：复制地址（或点「分享链接」）就是把这张盘发给别人。
  useEffect(() => {
    try {
      const query = buildShareQuery(birth, mode === 'synastry' ? birthB : undefined, settings, mode);
      const next = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
      window.history.replaceState(null, '', next);
    } catch {
      /* 地址栏同步失败不影响排盘。 */
    }
  }, [birth, birthB, settings, mode]);
  const currentMode = MODES.find(({ id }) => id === mode)!;
  const comparing = mode === 'synastry';
  const minReturnYear = Number(birth.date.slice(0, 4)) + 1;

  const natalResult = useMemo(() => calculate(() => (
    birth.timeUnknown ? computeDateOnlyChart(birth) : computeNatalChart(birth, settings)
  )), [birth, settings]);
  const natal = natalResult.value && 'angles' in natalResult.value ? natalResult.value : undefined;

  const partner = useMemo(() => comparing && natal && !birthB.timeUnknown
    ? calculate(() => computeNatalChart(birthB, settings))
    : undefined, [comparing, birthB, natal, settings]);
  const chartB = partner?.value;
  const comparison = useMemo(() => natal && chartB
    ? calculate(() => computeSynastry(natal, chartB, settings))
    : undefined, [natal, chartB, settings]);
  const synastry = comparison?.value;
  const composite = useMemo(() => synastry ? calculate(() => computeComposite(synastry.a, synastry.b, {
    ...settings, crossAspects: synastry.aspects,
  })) : undefined, [synastry, settings]);

  const transitResult = useMemo(() => mode === 'natal' && showTransit && natal
    ? calculate(() => computeTransitChart(natal, utcForDate(transitDate, '12:00'), settings))
    : undefined, [mode, showTransit, natal, transitDate, settings]);
  const transit = transitResult?.value;
  const transitPositions = useMemo(() => transit && new Map<string, number>(transit.planets.map(({ id, longitude }) => [id, longitude])), [transit]);
  const transitItems = useMemo(() => natal && transit ? interpretTransit(transit, natal) : [], [natal, transit]);

  const returns = useMemo(() => mode === 'return' && natal ? calculate(() => {
    if (returnKind === 'lunar') return computeLunarReturn(natal, utcForDate(lunarDate, '00:00'), settings);
    const year = Number(returnYear);
    if (minReturnYear > MAX_SOLAR_RETURN_YEAR) throw new Error('当前出生年份超出可用的太阳返照范围。');
    if (!Number.isInteger(year) || year < minReturnYear || year > MAX_SOLAR_RETURN_YEAR) {
      throw new Error(`请输入 ${minReturnYear}–${MAX_SOLAR_RETURN_YEAR} 之间的整数年份。`);
    }
    return computeSolarReturn(natal, year, settings);
  }) : undefined, [mode, natal, returnKind, lunarDate, returnYear, minReturnYear, settings]);

  const progression = useMemo(() => mode === 'progression' && natal
    ? calculate(() => computeProgressions(natal, utcForDate(progressionDate, '12:00'), settings))
    : undefined, [mode, natal, progressionDate, settings]);

  const active = mode === 'natal' ? natalResult.value : returns?.value?.chart ?? progression?.value?.chart;
  const timedChart = active && 'angles' in active ? active : undefined;
  const dateChart = active && 'moonRange' in active ? active : undefined;
  const report = useMemo(() => timedChart && interpretChart(timedChart), [timedChart]);
  const patterns = useMemo(() => timedChart ? detectAspectPatterns(timedChart) : [], [timedChart]);
  const traditional = useMemo(() => timedChart ? analyzeTraditionalChart(timedChart) : null, [timedChart]);
  const focusedPattern = showAspects ? patterns.find(({ id }) => id === patternId) : undefined;
  const issue = natalResult.error
    ?? (mode !== 'natal' && birth.timeUnknown ? '该模式需要确切的出生时间。可返回本命盘查看不含宫位的日期盘。' : undefined)
    ?? (comparing && birthB.timeUnknown ? '合盘需要 B 方的确切出生时间。请填写 B 方时间后重试。' : undefined)
    ?? (partner?.error ? `B 方出生资料：${partner.error}` : undefined)
    ?? comparison?.error ?? returns?.error ?? progression?.error;
  const tabs = TABS.filter(({ id }) => id === 'verify' || (dateChart ? id === 'overview' || id === 'planets' : mode === 'natal' || id !== 'profections'));
  const currentTab = tabs.some(({ id }) => id === tab) ? tab : 'overview';
  const returnLabel = returnKind === 'solar' ? '太阳返照' : '月亮返照';
  const chartTitle = dateChart ? '日期盘' : comparing ? '双人轮盘' : mode === 'return' ? returnLabel : mode === 'progression' ? '次级推运' : '本命轮盘';
  const source = active?.birth;
  const location = source?.location.name ?? '自定义地点';
  const chartWarnings = [source?.timeNote, ...(timedChart?.warnings ?? [])].filter((notice): notice is string => Boolean(notice));
  const comparisonWarnings = synastry ? [synastry.a, synastry.b].flatMap((chart, index) =>
    [chart.birth.timeNote, ...chart.warnings].filter(Boolean).map((notice) => `${index === 0 ? 'A' : 'B'} 方：${notice}`),
  ) : [];

  const showPlanet = (planet: PlanetId) => {
    setSelectedPlanet((previous) => previous === planet ? null : planet);
    setTab('planets');
  };

  return (
    <>
      <div className="ab-veil" aria-hidden="true">
        <div className="ab-veil__glow" />
        <div className="ab-veil__mesh"><div className="ab-veil__mesh-inner" /></div>
        <div className="ab-veil__grid" />
        <div className="ab-veil__stars" />
        <div className="ab-veil__stars ab-veil__stars--b" />
        <div className="ab-veil__vignette" />
        <div className="ab-veil__grain" />
        <div className="ab-veil__pointer" />
      </div>
      <AppBar
        mode={mode}
        onMode={(next) => {
          if (next === mode) return;
          setMode(next);
          setTab('overview');
          setSelectedPlanet(null);
          setPatternId(undefined);
        }}
        light={light}
        printable={Boolean(active || synastry)}
        onToggleTheme={() => {
          setLight(!light);
          try { localStorage.setItem(THEME_KEY, light ? 'dark' : 'light'); } catch { /* Theme still changes for this page. */ }
        }}
      />
      <div className={light ? 'app app--light' : 'app'} id="top">
        <a className="app__skip" href="#chart-result">跳到排盘结果</a>
        <div className="ab-status app__status">
          <span><i className="ab-dot ab-dot--ok" />实时排盘</span>
          <span>模式 <b>{currentMode.label}</b></span>
          {source ? <span>出生地 <b>{location}</b></span> : null}
          {source ? <span>换算 <b>{source.utcDate.toISOString().slice(0, 16).replace('T', ' ')} UTC</b></span> : null}
          {timedChart ? <span>宫位制 <b>{HOUSE_LABELS[timedChart.houseSystem]}</b> · {settings.nodeType === 'true' ? '真交点' : '平交点'}</span> : null}
          <button type="button" onClick={() => {
            setTab('verify');
            document.getElementById('chart-inspector')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}>内核自检 <b>≤ 0.02°</b> · 逐点核对 →</button>
        </div>

        <main className="app__layout">
        <aside className="ab-panel app__sidebar" id="birth-data" aria-labelledby="birth-title">
          <div className="app__card-heading">
            <p className="app__kicker">01 <span> / </span> BIRTH DATA</p>
            <div className="app__title-line"><h2 id="birth-title">出生资料</h2>{birth === SAMPLE_BIRTH ? <span className="app__chip">示例</span> : null}</div>
            <p className="app__note">请按出生记录填写当地钟表时间，不要再换算真太阳时或手动扣夏令时。</p>
          </div>
          {comparing ? <h3 className="app__form-label">A 方 <span>内盘</span></h3> : null}
          <BirthForm value={birth} onChange={(input) => { setBirth(input); setPatternId(undefined); }} recents={archive.recents} clockDetails={natalResult.value ? <BirthClock birth={natalResult.value.birth} /> : undefined} />
          {comparing ? <><h3 className="app__form-label app__form-label--spaced">B 方 <span>外圈</span></h3><BirthForm value={birthB} onChange={setBirthB} clockDetails={chartB ? <BirthClock birth={chartB.birth} /> : undefined} /></> : null}
          {!birth.timeUnknown && mode === 'return' ? (
            <ReturnSettings kind={returnKind} onKind={setReturnKind} year={returnYear} onYear={setReturnYear} minYear={minReturnYear} date={lunarDate} onDate={setLunarDate} />
          ) : null}
          {!birth.timeUnknown && mode === 'progression' ? (
            <div className="app__mode-inputs"><DateField label="推运目标日期（UTC）" value={progressionDate} onChange={setProgressionDate} /></div>
          ) : null}
          <div className="app__sidebar-tools">
            {!birth.timeUnknown ? <ChartSettings settings={settings} onChange={(next) => { setSettings(next); setPatternId(undefined); }} /> : null}
            <BirthArchive archive={archive} birth={birth} settings={settings} canSave={Boolean(natalResult.value)} comparing={comparing} onLoad={(input, options) => {
              setBirth(input);
              setSettings(options);
              setSelectedPlanet(null);
              setPatternId(undefined);
              setTab('overview');
            }} />
          </div>
          <div className="app__sidebar-footer">
            <span><i /> 改动即时排盘</span>
            <a href="#chart-result" className="app__text-action">查看结果 <span aria-hidden="true">↓</span></a>
          </div>
        </aside>

        {issue ? (
          <section className="ab-panel app__unavailable" id="chart-result" tabIndex={-1} aria-labelledby="issue-title">
            <p className="app__kicker">02 <span> / </span> SKY MAP</p>
            <h2 id="issue-title">暂无法生成{currentMode.label}</h2>
            <p role="alert">{issue}</p>
            {mode !== 'natal' && birth.timeUnknown ? <button className="app__action" type="button" onClick={() => { setMode('natal'); setTab('overview'); }}>查看日期盘</button> : <p className="app__note">修正出生资料后，结果会自动更新。</p>}
          </section>
        ) : null}

        {active || synastry ? (
          <>
            <section className="ab-panel app__chart" id="chart-result" tabIndex={-1} aria-labelledby="chart-title">
              <div className="app__card-heading app__chart-heading">
                <div>
                  <p className="app__kicker">02 <span> / </span> SKY MAP</p>
                  <h2 id="chart-title">{chartTitle}</h2>
                  <p className="app__note">
                    {source ? <>{location} · {source.input.date}{dateChart ? ' · 时间未知' : ` ${source.input.time}`}</> : null}
                    {synastry ? `${synastry.a.birth.location.name ?? 'A 方'} × ${synastry.b.birth.location.name ?? 'B 方'}` : null}
                  </p>
                </div>
                <div className="app__chart-head-tools">
                  <span className="app__chip app__chart-chip">{timedChart ? HOUSE_LABELS[timedChart.houseSystem] : synastry ? '双轮盘' : '无宫位'}</span>
                  {timedChart ? (
                    <div className="app__layer-controls" role="group" aria-label="显示图层">
                      <button className="app__toggle" type="button" aria-pressed={showAspects} onClick={() => { if (showAspects) setPatternId(undefined); setShowAspects(!showAspects); }}>相位连线</button>
                      {mode === 'natal' ? <button className="app__toggle" type="button" aria-pressed={showTransit} onClick={() => setShowTransit(!showTransit)}>行运叠加</button> : null}
                    </div>
                  ) : null}
                </div>
              </div>
              <div className="app__chart-basis">
                <span>热带黄道 · 地心黄经{timedChart || synastry ? ` · ${settings.nodeType === 'true' ? '真交点' : '平交点'}` : ''}</span>
                {source && !dateChart ? <span>{formatUtcOffset(source.offsetSeconds)}{source.input.utcOffset !== undefined ? '（记录）' : source.daylightSaving ? '（夏令时）' : ''} · {source.utcDate.toISOString().slice(0, 19).replace('T', ' ')} UTC</span> : null}
                {synastry ? <span>A：{formatUtcOffset(synastry.a.birth.offsetSeconds)} · B：{formatUtcOffset(synastry.b.birth.offsetSeconds)}</span> : null}
              </div>
              {(chartWarnings.length > 0 || comparisonWarnings.length > 0 || dateChart) ? (
                <div className="app__notice">
                  {dateChart ? <p>出生时间未知。盘面不显示上升、宫位或相位。</p> : null}
                  {[...chartWarnings, ...comparisonWarnings].map((notice) => <p key={notice}>{notice}</p>)}
                </div>
              ) : null}
              {mode === 'natal' && timedChart && showTransit ? (
                <div className="app__chart-controls">
                  <DateField label="行运日期（UTC 12:00）" value={transitDate} onChange={setTransitDate} />
                  {transitResult?.error ? <p className="app__notice" role="alert">行运未载入：{transitResult.error}</p> : null}
                </div>
              ) : null}
              {focusedPattern ? <div className="app__chart-focus"><span role="status">格局聚焦 · <strong>{PATTERN_INFO[focusedPattern.kind].name}</strong></span><button type="button" className="app__text-action" onClick={() => setPatternId(undefined)}>显示全部相位</button></div> : null}
              <div className="app__wheel">
                {active ? (
                  <Astrolabe key={mode} chart={active} transit={transit} showTransit={Boolean(transit)} showAspects={showAspects} focusedPattern={focusedPattern} showCaption={false} theme={theme} size={640} selectedPlanet={selectedPlanet} onPlanetClick={showPlanet} />
                ) : null}
                {synastry ? (
                  <InteractiveWheel title={`合盘 · ${synastry.a.birth.location.name ?? 'A 方'} × ${synastry.b.birth.location.name ?? 'B 方'}`} fileName={`合盘-${birth.date}-${birthB.date}`}>
                    {(surface) => <BiWheel {...surface} synastry={synastry} theme={theme} size={640} />}
                  </InteractiveWheel>
                ) : null}
              </div>
              <div className="app__chart-footer">
                {synastry ? <p><span className="app__legend-dot" /> A 方内盘 <span className="app__legend-dot app__legend-dot--accent" /> B 方外圈</p> : null}
                {transit ? <p><span className="app__legend-dot app__legend-dot--accent" /> 外圈金色为行运星体</p> : null}
                <p>星体符号为避免重叠会错开，连线端点指向实际黄经。</p>
                {!synastry && timedChart && showAspects ? (
                  <ul className="app__aspect-legend" aria-label="相位连线图例">
                    <li data-family="conjunction">合相 · 黄铜实线</li>
                    <li data-family="soft">柔和（六合 / 拱）· 灰蓝短划</li>
                    <li data-family="hard">张力（刑 / 冲）· 陶土实线 / 长划</li>
                    <li data-family="minor">次要 · 石墨点线</li>
                  </ul>
                ) : null}
                {returns?.value ? <p>{returns.value.date.toISOString().slice(0, 19).replace('T', ' ')} UTC · 黄经偏差 {returns.value.deviation.toFixed(5)}°</p> : null}
                {progression?.value ? <p>推运年龄 {progression.value.ageYears.toFixed(2)} 岁 · 目标 {progressionDate}</p> : null}
                {!synastry ? <ul className="app__element-legend" aria-label="星座元素颜色"><li data-element="fire">火象</li><li data-element="earth">土象</li><li data-element="air">风象</li><li data-element="water">水象</li></ul> : null}
                <a className="app__text-action app__readout-jump" href="#chart-inspector">读盘与数据 <span aria-hidden="true">↓</span></a>
              </div>
            </section>

            <section className="ab-panel app__panel" id="chart-inspector" tabIndex={-1} aria-labelledby="inspector-title">
              <div className="app__card-heading app__panel-heading">
                <p className="app__kicker">03 <span> / </span> CHART NOTES</p>
                <h2 id="inspector-title">{synastry ? '双盘分析' : '读盘与数据'}</h2>
              </div>
              <nav className="app__tabs" aria-label="结果视图">
                {synastry ? (
                  <>
                    <button type="button" aria-pressed={currentTab !== 'verify' && synastryTab === 'synastry'} onClick={() => { setTab('overview'); setSynastryTab('synastry'); }}>合盘互动</button>
                    <button type="button" aria-pressed={currentTab !== 'verify' && synastryTab === 'composite'} onClick={() => { setTab('overview'); setSynastryTab('composite'); }}>中点盘</button>
                    <button type="button" aria-pressed={currentTab === 'verify'} onClick={() => setTab('verify')}>核对</button>
                  </>
                ) : tabs.map(({ id, label }) => <button key={id} type="button" aria-pressed={currentTab === id} onClick={() => setTab(id)}>{label}</button>)}
              </nav>
              <div className="app__panel-body">
                {currentTab === 'verify' ? <VerifyPanel chart={timedChart ?? synastry?.a} nodeType={settings.nodeType} /> : null}
                {synastry && currentTab !== 'verify' && synastryTab === 'synastry' ? <SynastryPanel synastry={synastry} /> : null}
                {synastry && currentTab !== 'verify' && synastryTab === 'composite' && composite?.value ? <CompositePanel composite={composite.value} /> : null}
                {synastry && currentTab !== 'verify' && synastryTab === 'composite' && composite?.error ? <p className="app__notice" role="alert">中点盘未生成：{composite.error}</p> : null}
                {currentTab === 'overview' && timedChart ? <ChartOverview chart={timedChart} theme={theme} patterns={patterns} traditional={traditional} orbs={settings.orbs} onPlanet={showPlanet} onAspects={() => setTab('aspects')} onPatterns={() => setTab('patterns')} onTraditional={() => setTab('traditional')} /> : null}
                {currentTab === 'overview' && dateChart ? <DateOnlyOverview chart={dateChart} onPlanet={showPlanet} /> : null}
                {currentTab === 'patterns' && timedChart ? <PatternAtlas chart={timedChart} patterns={patterns} theme={theme} selection={focusedPattern} onSelect={(pattern) => {
                  setPatternId(pattern?.id);
                  if (pattern) { setShowAspects(true); setSelectedPlanet(null); }
                }} onEnableMinor={settings.includeMinorAspects ? undefined : () => setSettings({ ...settings, includeMinorAspects: true })} /> : null}
                {currentTab === 'traditional' && traditional ? <TraditionalProfile analysis={traditional} /> : null}
                {currentTab === 'interpretation' && report ? (
                  <>
                    <InterpretationPanel report={report} defaultOpen={['星体落位']} />
                    {transitItems.length > 0 ? (
                      <section className="app__insight-section">
                        <h3 className="app__section-title">行运提示 · {transitDate}</h3>
                        <ul className="app__transit-list">{transitItems.slice(0, 12).map(({ id, title, text }) => <li key={id}><strong>{title}</strong><span>{text}</span></li>)}</ul>
                      </section>
                    ) : null}
                  </>
                ) : null}
                {currentTab === 'planets' && active ? (
                  <>
                    <h3 className="app__section-title">{dateChart ? '参考星体位置' : '星体落位'}</h3>
                    {timedChart && report && selectedPlanet ? <PlanetDossier chart={timedChart} report={report} planetId={selectedPlanet} theme={theme} orbs={settings.orbs} /> : null}
                    <div className="app__table-scroll"><PlanetsTable chart={active} showTransitColumn={Boolean(transit)} transitLongitudes={transitPositions} highlightPlanet={selectedPlanet} /></div>
                  </>
                ) : null}
                {currentTab === 'aspects' && timedChart ? (
                  <>
                    <h3 className="app__section-title">{mode === 'natal' ? '本命相位' : '盘内相位'}</h3>
                    <div className="app__table-scroll"><AspectsTable aspects={timedChart.aspects} /></div>
                    {transit ? <section className="app__insight-section"><h3 className="app__section-title">行运相位 · {transitDate}</h3><div className="app__table-scroll"><AspectsTable aspects={transit.aspects} transit /></div></section> : null}
                    {progression?.value ? <section className="app__insight-section"><h3 className="app__section-title">推运星与本命盘相位</h3><div className="app__table-scroll"><AspectsTable aspects={progression.value.aspects} transit /></div></section> : null}
                  </>
                ) : null}
                {currentTab === 'grid' && timedChart ? <AspectGrid chart={timedChart} /> : null}
                {currentTab === 'profections' && timedChart ? <div className="app__table-scroll"><ProfectionsTable chart={timedChart} /></div> : null}
                {currentTab === 'structure' && timedChart ? <ChartStructure chart={timedChart} /> : null}
              </div>
            </section>
          </>
        ) : null}
      </main>

      {synastry ? (
        <section className="app__print-report">
          <h2>合盘报告</h2>
          <p>内盘 A 方：{synastry.a.birth.location.name ?? '自定义地点'} · {synastry.a.birth.input.date} {synastry.a.birth.input.time} {formatUtcOffset(synastry.a.birth.offsetSeconds)}<br />外圈 B 方：{synastry.b.birth.location.name ?? '自定义地点'} · {synastry.b.birth.input.date} {synastry.b.birth.input.time} {formatUtcOffset(synastry.b.birth.offsetSeconds)}</p>
          {comparisonWarnings.map((notice) => <p key={notice}>{notice}</p>)}
          <SynastryPanel synastry={synastry} />
          {composite?.value ? <><h3>中点盘</h3><CompositePanel composite={composite.value} /></> : null}
        </section>
      ) : timedChart && report ? (
        <section className="app__print-report">
          <h2>{chartTitle}报告</h2>
          {chartWarnings.map((notice) => <p key={notice}>{notice}</p>)}
          <ChartSummary chart={timedChart} />
          <h3>星体落位</h3><PlanetsTable chart={timedChart} />
          <h3>盘内相位</h3><AspectsTable aspects={timedChart.aspects} />
          <h3>相位格</h3><AspectGrid chart={timedChart} />
          <PatternAtlas chart={timedChart} patterns={patterns} theme={DAYLIGHT_WHEEL} />
          {traditional ? <TraditionalProfile analysis={traditional} /> : null}
          {transit ? <><h3>行运相位 · {transitDate}（UTC 12:00）</h3><AspectsTable aspects={transit.aspects} transit /></> : null}
          {progression?.value ? <><h3>推运星与本命盘相位</h3><AspectsTable aspects={progression.value.aspects} transit /></> : null}
          <h3>解读</h3><InterpretationPanel report={report} />
        </section>
      ) : dateChart ? (
        <section className="app__print-report">
          <h2>日期盘报告</h2>
          <p>{location} · {dateChart.birth.input.date} · {dateChart.birth.location.timezone}</p>
          {chartWarnings.map((notice) => <p key={notice}>{notice}</p>)}
          <DateOnlyOverview chart={dateChart} />
          <h3>参考星体位置</h3><PlanetsTable chart={dateChart} />
        </section>
      ) : null}
      <footer className="ab-foot app__footer">
        <strong>ASTROLABE <span> / </span> 星盘工作室</strong>
        <p>十星黄经 ≤ 0.02° · 四轴宫头 ≤ 0.01° · 已与 Swiss Ephemeris 逐点对照（可在「核对」页签当场重算） · 计算与档案均留在此设备，解读仅供教学与文化参考 · <a href="atlas/">天体结构图谱 ↗</a></p>
      </footer>
      </div>
    </>
  );
}
