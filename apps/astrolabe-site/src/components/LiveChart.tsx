import { useMemo, useState } from 'react';
import {
  PLANETS,
  SIGNS,
  computeNatalChart,
  getCityById,
  searchCities,
  signOf,
  splitDegree,
  type HouseSystem,
  type NatalChart,
  type PlanetId,
} from '@astrolabe/core';
import { SkyWheel } from './SkyWheel';
import { ELEMENT_COLOR } from '../site/content';
import { glyph } from '../site/geo';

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

  const result = useMemo(() => {
    try {
      const chart = computeNatalChart(
        { date, time, cityId },
        { houseSystem, nodeType, includeMinorAspects: minor },
      );
      return { chart, error: null as string | null };
    } catch (error) {
      return {
        chart: null as NatalChart | null,
        error: error instanceof Error ? error.message : '排盘失败，请检查出生信息。',
      };
    }
  }, [date, time, cityId, houseSystem, nodeType, minor]);

  const chart = result.chart;

  const tightAspects = useMemo(() => {
    if (!chart) return [];
    return [...chart.aspects].sort((a, b) => a.orb - b.orb).slice(0, 6);
  }, [chart]);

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
    <section className="sec sec--alt" id="live">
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
                <span>出生日期</span>
                <input
                  className="input input--mono"
                  type="date"
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                />
              </label>

              <label className="field">
                <span>出生时间 · 当地钟表</span>
                <input
                  className="input input--mono"
                  type="time"
                  step={1}
                  value={time}
                  onChange={(event) => setTime(event.target.value)}
                />
              </label>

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
                      title={`本命盘 ${chart.birth.location.name ?? ''} ${date} ${time}`}
                    />
                  </div>

                  <div className="live__readout">
                    <Readout
                      label="太阳 · Sun"
                      value={describe(chart.planets.find((p) => p.id === 'sun')!.longitude)}
                      meta={`${chart.placements.find((p) => p.planet === 'sun')!.house} 宫`}
                    />
                    <Readout
                      label="月亮 · Moon"
                      value={describe(chart.planets.find((p) => p.id === 'moon')!.longitude)}
                      meta={`${chart.placements.find((p) => p.planet === 'moon')!.house} 宫`}
                    />
                    <Readout
                      label="上升 · Asc"
                      value={describe(chart.angles.ascendant)}
                      meta={`${SIGNS[signOf(chart.angles.ascendant)].name} · 命宫`}
                    />
                    <Readout
                      label="命主星 · Ruler"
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
                </>
              )}
            </div>
          </div>

          {chart && (
            <div className="live__panels" data-reveal style={{ '--d': '120ms' } as React.CSSProperties}>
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
                            background: 'rgba(242,238,250,0.42)',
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
                      <span className="row__glyph" style={{ fontSize: '0.72rem' }}>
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
                                : `第${'一二三四五六七八九十'[house - 1]}宫`}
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
}: {
  label: string;
  value: { name: string; symbol: string; degree: string };
  meta: string;
}) {
  return (
    <div className="readout">
      <div className="readout__label">
        <span aria-hidden="true">{value.symbol}</span>
        {label}
      </div>
      <div className="readout__value">{value.name}</div>
      <div className="readout__meta">
        {value.degree} · {meta}
      </div>
    </div>
  );
}
