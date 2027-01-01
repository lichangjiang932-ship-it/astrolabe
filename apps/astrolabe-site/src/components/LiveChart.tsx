import { useMemo, useState } from 'react';
import {
  HOUSES,
  PLANETS,
  SIGNS,
  computeNatalChart,
  getCityById,
  interpretChart,
  searchCities,
  signOf,
  splitDegree,
  type HouseSystem,
  type NatalChart,
  type PlanetId,
} from '@astrolabe/core';
import { SkyWheel } from './SkyWheel';
import { ShichenDial } from './ShichenDial';
import { DatePicker } from './DatePicker';
import { TimeField } from './TimeField';
import { ELEMENT_COLOR } from '../site/content';
import { glyph } from '../site/geo';
import { SHICHEN, shichenMidClock, shichenOfTime, shichenWindow } from '../site/shichen';

const HOUSE_SYSTEM_OPTIONS: { value: HouseSystem; label: string }[] = [
  { value: 'placidus', label: 'Placidus 普拉西德' },
  { value: 'porphyry', label: 'Porphyry 波菲利' },
  { value: 'whole-sign', label: '整宫制 Whole Sign' },
  { value: 'equal', label: '等宫制 Equal' },
];

const ELEMENT_LABEL: Record<string, string> = {
  fire: '火象',
  earth: '土象',
  air: '风象',
  water: '水象',
};

const MODALITY_LABEL: Record<string, string> = {
  cardinal: '基本',
  fixed: '固定',
  mutable: '变动',
};

const PLANET_NAME = new Map<string, string>(PLANETS.map((p) => [p.id, p.name]));

/** 把黄经拆成「星座 + 度分」。 */
function describe(longitude: number) {
  const sign = SIGNS[signOf(longitude)];
  const { degree, minute } = splitDegree(longitude);
  return {
    name: sign.name,
    symbol: glyph(sign.symbol),
    degree: `${degree}°${String(minute).padStart(2, '0')}′`,
  };
}

/** 02 活盘 —— 输入出生信息，实时得到一张真实的本命盘。 */
export function LiveChart() {
  const [date, setDate] = useState('1990-05-15');
  const [time, setTime] = useState('12:00');
  const [cityId, setCityId] = useState('beijing');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [houseSystem, setHouseSystem] = useState<HouseSystem>('placidus');
  const [nodeType, setNodeType] = useState<'mean' | 'true'>('mean');
  const [minor, setMinor] = useState(false);
  const [selected, setSelected] = useState<PlanetId | null>(null);

  const matches = useMemo(() => (query.trim() ? searchCities(query, 8) : []), [query]);
  const city = getCityById(cityId);

  /** 实际用于排盘的当地钟表时间。时辰只是同一时间的另一种读法，不替换钟点。 */
  const effective = { date, time };

  /** 当前钟点落在哪个时辰。 */
  const shichen = useMemo(() => shichenOfTime(time), [time]);

  const result = useMemo(() => {
    try {
      const chart = computeNatalChart(
        { date: effective.date, time: effective.time, cityId },
        { houseSystem, nodeType, includeMinorAspects: minor },
      );
      return { chart, error: null as string | null };
    } catch (error) {
      return {
        chart: null as NatalChart | null,
        error: error instanceof Error ? error.message : '排盘失败，请检查出生信息。',
      };
    }
  }, [effective.date, effective.time, cityId, houseSystem, nodeType, minor]);

  const chart = result.chart;

  /**
   * 整段时辰内的上升点范围 ——
   * 同一个时辰里的人，上升点可能相差三十度，这是必须说清楚的。
   */
  const shichenRange = useMemo(() => {
    if (!chart) return null;
    const window = shichenWindow(date, time, shichen);

    const ascOf = (at: { date: string; time: string }) => {
      try {
        return computeNatalChart(
          { date: at.date, time: at.time, cityId },
          { houseSystem, nodeType, includeMinorAspects: minor },
        ).angles.ascendant;
      } catch {
        return null;
      }
    };

    const from = ascOf(window.start);
    const to = ascOf(window.end);
    if (from === null || to === null) return null;

    // 上升点沿黄道移动可能跨过 0° 白羊：不能直接取 min / max，
    // 否则「白羊 20° → 金牛 5°」会被误写成「金牛 5° → 白羊 20°」。
    // 先按起止两点的方向展开成不带折返的弧段 [low, high]。
    const forward = ((to - from) % 360 + 360) % 360;
    const low = forward <= 180 ? from : to;
    const high = forward <= 180 ? from + forward : to + (360 - forward);
    const lowSign = Math.floor(low / 30);
    const highSign = Math.floor(high / 30);

    const label = (longitude: number) => {
      const wrapped = ((longitude % 360) + 360) % 360;
      const sign = SIGNS[signOf(wrapped)];
      const { degree, minute } = splitDegree(wrapped);
      return `${sign.name} ${degree}°${String(minute).padStart(2, '0')}′`;
    };

    return {
      shichen,
      window,
      low,
      high,
      lowLabel: label(low),
      highLabel: label(high),
      signs: highSign - lowSign + 1,
    };
  }, [chart, shichen, date, time, cityId, houseSystem, nodeType, minor]);

  const tightAspects = useMemo(() => {
    if (!chart) return [];
    return [...chart.aspects].sort((a, b) => a.orb - b.orb).slice(0, 6);
  }, [chart]);

  /** 读盘路径：直接复用内核的解读报告，把规则与文本留在 @astrolabe/core。 */
  const reading = useMemo(() => {
    if (!chart) return null;
    const report = interpretChart(chart);
    const sunPlacement = chart.placements.find((p) => p.planet === 'sun')!;
    const moonPlacement = chart.placements.find((p) => p.planet === 'moon')!;
    const sunPlanet = chart.planets.find((p) => p.id === 'sun')!;
    const moonPlanet = chart.planets.find((p) => p.id === 'moon')!;
    const tightest = tightAspects[0] ?? null;
    return {
      summary: report.summary,
      keywords: report.keywords,
      asc: describe(chart.angles.ascendant),
      sun: {
        sign: SIGNS[sunPlacement.sign].name,
        house: sunPlacement.house,
        degree: describe(sunPlanet.longitude).degree,
      },
      moon: {
        sign: SIGNS[moonPlacement.sign].name,
        house: moonPlacement.house,
        degree: describe(moonPlanet.longitude).degree,
      },
      ruler: report.items.find((item) => item.id === 'chart-ruler') ?? null,
      tightest,
      tightestText: tightest
        ? (report.items.find(
            (item) => item.id === `aspect-${tightest.from}-${tightest.to}`,
          )?.text ?? '')
        : '',
    };
  }, [chart, tightAspects]);

  /** 每个宫位里的星体。 */
  const houseOccupants = useMemo(() => {
    const map = new Map<number, string[]>();
    if (!chart) return map;
    for (const placement of chart.placements) {
      const list = map.get(placement.house) ?? [];
      list.push(
        glyph(PLANETS.find((p) => p.id === placement.planet)?.symbol ?? ''),
      );
      map.set(placement.house, list);
    }
    return map;
  }, [chart]);

  return (
    <section className="sec sec--alt sec--live" id="live">
      <div className="shell sec__grid">
        <div className="sec__rail">
          <span className="sec__num">02</span>
        </div>

        <div className="sec__main">
          <header className="sec__head" data-reveal>
            <p className="kicker">Live Chart</p>
            <h2 className="display sec__title">不是示意图，是这一张</h2>
            <p className="lede sec__lede">
              下面这张盘由 @astrolabe/core 在你的浏览器里实时算出。
              改一个数字，整张盘会跟着重排 —— 宫位、相位、尊贵状态全部重算。
            </p>
          </header>

          <div className="live" data-reveal style={{ '--d': '80ms' } as React.CSSProperties}>
            <div className="live__aside">
              <form className="live__form" onSubmit={(event) => event.preventDefault()}>
              <label className="field">
                <span>出生日期 · 公历</span>
                <DatePicker value={date} onChange={setDate} />
              </label>

              <label className="field">
                <span>
                  出生时间 · 当地钟表
                  <em style={{ fontStyle: 'normal', color: 'var(--gold)' }}>
                    {shichen.name}
                  </em>
                </span>
                <TimeField value={time} onChange={setTime} />
              </label>

              <div className="field">
                <span>
                  十二时辰
                  <em style={{ fontStyle: 'normal', color: 'var(--gold)' }}>
                    {shichen.start} – {shichen.end}
                  </em>
                </span>
                <ShichenDial
                  value={shichen.id}
                  onChange={(id) => {
                    const picked = SHICHEN.find((item) => item.id === id);
                    if (picked) setTime(shichenMidClock(picked));
                  }}
                />
                <p className="field__note">
                  点选时辰会把上面的钟点设为该时辰的代表时刻，
                  之后仍可手动微调到分钟。晚子时（23:00 后）归属各派不一，本站以当日 00:00 为代表。
                </p>
              </div>

              <div className="field city">
                <span>
                  出生地点
                  {city && (
                    <em style={{ fontStyle: 'normal', color: 'var(--gold)' }}>{city.name}</em>
                  )}
                </span>
                <input
                  className="input"
                  value={query}
                  placeholder={city ? `${city.name} · ${city.timezone}` : '搜索城市或拼音'}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setOpen(true);
                  }}
                  onFocus={() => setOpen(true)}
                  onBlur={() => window.setTimeout(() => setOpen(false), 140)}
                />
                {open && matches.length > 0 && (
                  <div className="city__list">
                    {matches.map((item) => (
                      <button
                        type="button"
                        className="city__opt"
                        key={item.id}
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => {
                          setCityId(item.id);
                          setQuery('');
                          setOpen(false);
                        }}
                      >
                        <b>{item.name}</b>
                        <span>
                          {item.nameEn} · {item.timezone}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <label className="field">
                <span>宫位制</span>
                <select
                  className="input"
                  value={houseSystem}
                  onChange={(event) => setHouseSystem(event.target.value as HouseSystem)}
                >
                  {HOUSE_SYSTEM_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span>交点类型</span>
                <select
                  className="input"
                  value={nodeType}
                  onChange={(event) => setNodeType(event.target.value as 'mean' | 'true')}
                >
                  <option value="mean">平交点 Mean Node</option>
                  <option value="true">真交点 True Node</option>
                </select>
              </label>

              <label className="field field--inline">
                <input
                  type="checkbox"
                  checked={minor}
                  onChange={(event) => setMinor(event.target.checked)}
                />
                <span>显示次要相位（半六合 / 半刑 / 梅花）</span>
              </label>
              </form>

              <div className="live__hint">
                <p className="live__hint__title">关于这张盘</p>
                <ul>
                  <li>时间按<strong>当地钟表时间</strong>输入，历史夏令时由运行时 tzdata 自动还原。</li>
                  <li>
                    只知道<strong>时辰</strong>时用「十二时辰」模式：站点会同时给出代表时刻与整段两小时的上升点范围。
                  </li>
                  <li>出生时间未知时，请到工作台使用日期盘 —— 此时不推断上升与宫位。</li>
                  <li>城市来自内置离线库；同名城市会按省份分组，不按拼音猜。</li>
                  <li>极区请求 Placidus 时自动改用 Porphyry，并在盘面参数中标注实际宫制。</li>
                </ul>
              </div>
            </div>

            <div className="live__right">
              {result.error && <p className="error">{result.error}</p>}

              {chart && (
                <>
                  <div className="live__wheel">
                    <SkyWheel
                      chart={chart}
                      selected={selected}
                      onSelect={(id) => setSelected((prev) => (prev === id ? null : id))}
                      title={`本命盘 ${chart.birth.location.name ?? ''} ${effective.date} ${effective.time}`}
                    />
                  </div>

                  <div className="live__readout">
                    <Readout
                      label="太阳 · Sun"
                      color="#d8b67a"
                      value={describe(chart.planets.find((p) => p.id === 'sun')!.longitude)}
                      meta={`${chart.placements.find((p) => p.planet === 'sun')!.house} 宫`}
                    />
                    <Readout
                      label="月亮 · Moon"
                      color="#d9c9b3"
                      value={describe(chart.planets.find((p) => p.id === 'moon')!.longitude)}
                      meta={`${chart.placements.find((p) => p.planet === 'moon')!.house} 宫`}
                    />
                    <Readout
                      label="上升 · Asc"
                      color="#bf8b7a"
                      value={describe(chart.angles.ascendant)}
                      meta={`${SIGNS[signOf(chart.angles.ascendant)].name} · 命宫`}
                    />
                    <Readout
                      label="命主星 · Ruler"
                      color="#d0b58c"
                      value={
                        chart.chartRuler
                          ? {
                              name: PLANET_NAME.get(chart.chartRuler.planet) ?? '',
                              symbol: glyph(
                                PLANETS.find((p) => p.id === chart.chartRuler!.planet)?.symbol ?? '',
                              ),
                              degree: `${SIGNS[chart.chartRuler.sign].name} · 第 ${chart.chartRuler.house} 宫`,
                            }
                          : { name: '—', symbol: '', degree: '' }
                      }
                      meta={`${chart.birth.offsetSeconds / 3600 >= 0 ? '+' : ''}${(
                        chart.birth.offsetSeconds / 3600
                      ).toFixed(2)} h UTC`}
                    />
                  </div>

                  {shichenRange && (
                    <div className="shichen-readout">
                      <div className="shichen-readout__head">
                        <span className="shichen-readout__name">
                          {shichenRange.shichen.name}
                        </span>
                        <span className="shichen-readout__moment">
                          {shichenRange.shichen.moment} · {shichenRange.shichen.animal} ·{' '}
                          {shichenRange.shichen.wuxing}
                        </span>
                      </div>
                      <dl className="shichen-readout__grid">
                        <div>
                          <dt>代表时刻</dt>
                          <dd>
                            {shichenRange.window.mid.date} {shichenRange.window.mid.time}
                          </dd>
                        </div>
                        <div>
                          <dt>时辰区间</dt>
                          <dd>
                            {shichenRange.window.start.date} {shichenRange.window.start.time} →{' '}
                            {shichenRange.window.end.date} {shichenRange.window.end.time}
                          </dd>
                        </div>
                        <div>
                          <dt>上升点范围</dt>
                          <dd>
                            {shichenRange.lowLabel} — {shichenRange.highLabel}
                          </dd>
                        </div>
                        <div>
                          <dt>跨越星座</dt>
                          <dd>
                            {shichenRange.signs} 个
                            {shichenRange.signs > 1 && (
                              <span className="warn"> · 命宫不唯一</span>
                            )}
                          </dd>
                        </div>
                      </dl>
                      <p className="shichen-readout__note">
                        同一时辰内上升点可移动约 30°，宫位随之改变。
                        若记得更精确的钟点，直接把上面的时间拨准即可。
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {chart && (
            <div className="live__panels" data-reveal style={{ '--d': '120ms' } as React.CSSProperties}>
              {reading && (
                <section className="reading" aria-label="读盘路径">
                  <div className="reading__intro">
                    <p className="reading__kicker">Reading Path · 读盘路径</p>
                    <h3 className="reading__title">先看三件事，再读整张盘</h3>
                    <p className="reading__summary">{reading.summary}</p>
                    <div className="reading__keywords" aria-label="盘面关键词">
                      {reading.keywords.map((keyword) => (
                        <span key={keyword}>{keyword}</span>
                      ))}
                    </div>
                    <p className="reading__source">
                      以上总基调与解读文字由内核 <code>interpretChart()</code> 依当前盘面实时生成；
                      改出生时间、地点或宫位制，结论会随之变化。
                    </p>
                  </div>

                  <div className="reading__steps">
                    <article className="reading__step">
                      <span className="reading__idx">01 / 三主轴</span>
                      <h4>人格的三重底色</h4>
                      <dl className="reading__axes">
                        <div>
                          <dt>上升 · ASC</dt>
                          <dd>
                            <b>{reading.asc.name}</b>
                            <span>{reading.asc.degree} · 第一宫</span>
                            <small>面对世界的第一道滤镜：外在风格与第一印象。</small>
                          </dd>
                        </div>
                        <div>
                          <dt>太阳 · SUN</dt>
                          <dd>
                            <b>{reading.sun.sign}</b>
                            <span>{reading.sun.degree} · 第 {reading.sun.house} 宫</span>
                            <small>意识核心、生命力与人生方向。</small>
                          </dd>
                        </div>
                        <div>
                          <dt>月亮 · MOON</dt>
                          <dd>
                            <b>{reading.moon.sign}</b>
                            <span>{reading.moon.degree} · 第 {reading.moon.house} 宫</span>
                            <small>情感需求、反应模式与内在安全感。</small>
                          </dd>
                        </div>
                      </dl>
                    </article>

                    <article className="reading__step">
                      <span className="reading__idx">02 / 命主星</span>
                      <h4>{reading.ruler?.title ?? '命主星'}</h4>
                      <p>
                        {reading.ruler
                          ? reading.ruler.text.replace(/\n+/g, ' ')
                          : '这张盘未找到命主星信息。'}
                      </p>
                      {chart.chartRuler && (
                        <p className="reading__aside">
                          命主星是命宫宫头星座的守护星 —— 它落在哪里，人生重心就容易被牵到哪里。
                        </p>
                      )}
                    </article>

                    <article className="reading__step">
                      <span className="reading__idx">03 / 最紧相位</span>
                      <h4>
                        {reading.tightest
                          ? `${reading.tightest.name} · 容许度 ${reading.tightest.orb.toFixed(2)}°`
                          : '没有落入容许度的相位'}
                      </h4>
                      <p>
                        {reading.tightest
                          ? reading.tightestText.replace(/\n+/g, ' ')
                          : '当前设置下，星体之间没有形成主要相位。可以打开次要相位，观察更细微的联结。'}
                      </p>
                      {reading.tightest && (
                        <p className="reading__aside">
                          实际角距 {reading.tightest.angle.toFixed(1)}°，偏离定义角越小，这股张力越集中。
                        </p>
                      )}
                    </article>
                  </div>
                </section>
              )}

              <div className="panel">
                <h3 className="panel__title">
                  元素与模式分布
                  <small>10 星体</small>
                </h3>
                <div className="bars">
                  {(['fire', 'earth', 'air', 'water'] as const).map((element) => (
                    <div className="bar" key={element}>
                      <div className="bar__top">
                        <b>{ELEMENT_LABEL[element]}</b>
                        <span>{chart.distribution[element]}</span>
                      </div>
                      <div className="bar__track">
                        <div
                          className="bar__fill"
                          style={{
                            width: `${(chart.distribution[element] / 10) * 100}%`,
                            background: ELEMENT_COLOR[element],
                          }}
                        />
                      </div>
                    </div>
                  ))}
                  {(['cardinal', 'fixed', 'mutable'] as const).map((modality) => (
                    <div className="bar" key={modality}>
                      <div className="bar__top">
                        <b>{MODALITY_LABEL[modality]}宫</b>
                        <span>{chart.distribution[modality]}</span>
                      </div>
                      <div className="bar__track">
                        <div
                          className="bar__fill"
                          style={{
                            width: `${(chart.distribution[modality] / 10) * 100}%`,
                            background: 'rgba(237,229,214,0.36)',
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="panel">
                <h3 className="panel__title">
                  星体落位
                  <small>星座 · 宫位</small>
                </h3>
                <div className="rows">
                  {chart.placements.map((placement) => (
                    <div className="row" key={placement.planet}>
                      <span className="row__glyph">
                        {glyph(PLANETS.find((p) => p.id === placement.planet)?.symbol ?? '')}
                      </span>
                      <span className="row__main">
                        {PLANET_NAME.get(placement.planet)}
                        <span style={{ color: 'var(--dim)' }}>
                          {' '}
                          · {SIGNS[placement.sign].name} {placement.degree}°
                          {placement.minute}′
                        </span>
                      </span>
                      <span className="row__side">
                        {placement.house} 宫
                        {chart.planets.find((p) => p.id === placement.planet)?.retrograde
                          ? ' ℞'
                          : ''}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="panel">
                <h3 className="panel__title">
                  尊贵状态
                  <small>入庙 · 旺相 · 失势 · 落陷</small>
                </h3>
                <div className="chips">
                  {chart.dignities.length === 0 && <span className="chip">十星皆在常位</span>}
                  {chart.dignities.map((dignity) => {
                    const placement = chart.placements.find((p) => p.planet === dignity.planet);
                    return (
                      <span className={`chip chip--${dignity.kind}`} key={dignity.planet}>
                        {PLANET_NAME.get(dignity.planet)}
                        <b>{dignity.name}</b>
                        <span style={{ color: 'var(--dim)' }}>
                          {placement ? SIGNS[placement.sign].name : ''}
                        </span>
                      </span>
                    );
                  })}
                </div>
                <div className="rows" style={{ marginTop: '1rem' }}>
                  {chart.dignities.map((dignity) => (
                    <div className="row" key={`${dignity.planet}-meaning`}>
                      <span className="row__glyph" style={{ fontSize: '0.72rem', whiteSpace: 'nowrap', justifySelf: 'center' }}>
                        {dignity.name}
                      </span>
                      <span className="row__main" style={{ whiteSpace: 'normal' }}>
                        {dignity.meaning}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="panel">
                <h3 className="panel__title">
                  最紧密相位
                  <small>共 {chart.aspects.length} 条</small>
                </h3>
                <div className="rows">
                  {tightAspects.map((aspect) => (
                    <div className="row" key={`${aspect.from}-${aspect.to}`}>
                      <span className="row__glyph" style={{ color: 'var(--gold-hi)' }}>
                        {aspect.name.slice(0, 1)}
                      </span>
                      <span className="row__main">
                        {aspect.from === 'ascendant'
                          ? '上升点'
                          : aspect.from === 'midheaven'
                            ? '天顶点'
                            : PLANET_NAME.get(aspect.from)}
                        {' ↔ '}
                        {aspect.to === 'ascendant'
                          ? '上升点'
                          : aspect.to === 'midheaven'
                            ? '天顶点'
                            : PLANET_NAME.get(aspect.to)}
                      </span>
                      <span className="row__side">
                        {aspect.angle.toFixed(1)}° · 差 {aspect.orb.toFixed(2)}°
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="panel">
                <h3 className="panel__title">
                  盘面参数
                  <small>{chart.birth.location.name}</small>
                </h3>
                <div className="rows">
                  <div className="row">
                    <span className="row__glyph">⌖</span>
                    <span className="row__main">经纬度</span>
                    <span className="row__side">
                      {chart.birth.location.latitude.toFixed(2)}° ·{' '}
                      {chart.birth.location.longitude.toFixed(2)}°
                    </span>
                  </div>
                  <div className="row">
                    <span className="row__glyph">⏱</span>
                    <span className="row__main">时区</span>
                    <span className="row__side">{chart.birth.location.timezone}</span>
                  </div>
                  <div className="row">
                    <span className="row__glyph">⇄</span>
                    <span className="row__main">换算为 UTC</span>
                    <span className="row__side">
                      {chart.birth.utcDate.toISOString().slice(0, 19).replace('T', ' ')}
                    </span>
                  </div>
                  <div className="row">
                    <span className="row__glyph">⌾</span>
                    <span className="row__main">实际宫位制</span>
                    <span className="row__side">{chart.houseSystem}</span>
                  </div>
                  <div className="row">
                    <span className="row__glyph">⊕</span>
                    <span className="row__main">黄赤交角 / RAMC</span>
                    <span className="row__side">
                      {chart.obliquity.toFixed(4)}° · {chart.ramc.toFixed(3)}°
                    </span>
                  </div>
                  <div className="row">
                    <span className="row__glyph">{glyph('☊')}</span>
                    <span className="row__main">北交点</span>
                    <span className="row__side">
                      {(() => {
                        const node = chart.points.find((p) => p.id === 'north-node');
                        return node ? describe(node.longitude).name : '—';
                      })()}
                    </span>
                  </div>
                </div>
                {chart.warnings.map((warning) => (
                  <p className="error" key={warning} style={{ marginTop: '0.9rem' }}>
                    {warning}
                  </p>
                ))}
              </div>

              <div className="panel">
                <h3 className="panel__title">
                  十二宫落位
                  <small>宫号 · 星体</small>
                </h3>
                <div className="rows">
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((house) => (
                    <div className="row" key={house}>
                      <span className="row__glyph" style={{ color: 'var(--gold)' }}>
                        {String(house).padStart(2, '0')}
                      </span>
                      <span className="row__main">
                        {house === 1
                          ? '第一宫 · 命宫'
                          : house === 4
                            ? '第四宫 · 家庭宫'
                            : house === 7
                              ? '第七宫 · 婚姻宫'
                              : house === 10
                                ? '第十宫 · 事业宫'
                                : HOUSES[house - 1].name}
                      </span>
                      <span className="row__side" style={{ letterSpacing: '0.08em' }}>
                        {(houseOccupants.get(house) ?? []).join(' ') || '—'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Readout({
  label,
  value,
  meta,
  color,
}: {
  label: string;
  value: { name: string; symbol: string; degree: string };
  meta: string;
  color: string;
}) {
  return (
    <div className="readout">
      <div className="readout__label">
        <span className="readout__badge" style={{ '--badge': color } as React.CSSProperties}>
          {value.symbol}
        </span>
        {label}
      </div>
      <div className="readout__value">{value.name}</div>
      <div className="readout__meta">
        {value.degree} · {meta}
      </div>
    </div>
  );
}
