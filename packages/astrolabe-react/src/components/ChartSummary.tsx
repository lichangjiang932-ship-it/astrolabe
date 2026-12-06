import { HOUSES, SIGNS, formatDegree, formatUtcOffset, houseOf, signOf, type NatalChart } from '@astrolabe/core';

export interface ChartSummaryProps {
  chart: NatalChart;
}

/** 出生信息与盘面关键参数摘要。 */
export function ChartSummary({ chart }: ChartSummaryProps) {
  const ascendant = chart.angles.ascendant;
  const midheaven = chart.angles.midheaven;
  const sun = chart.placements.find((placement) => placement.planet === 'sun');

  return (
    <dl className="astro-summary">
      <div className="astro-summary__item">
        <dt>出生地</dt>
        <dd>{chart.birth.location.name ?? '自定义坐标'}</dd>
      </div>
      <div className="astro-summary__item">
        <dt>记录钟表时间</dt>
        <dd>
          {chart.birth.input.date} {chart.birth.input.timeUnknown ? '（时间未知）' : chart.birth.input.time}
        </dd>
      </div>
      <div className="astro-summary__item">
        <dt>UTC 时刻</dt>
        <dd>{chart.birth.utcDate.toISOString().replace('T', ' ').slice(0, 19)}</dd>
      </div>
      <div className="astro-summary__item">
        <dt>采用的时区偏移</dt>
        <dd>
          {chart.birth.input.utcOffset === undefined ? <>{chart.birth.location.timezone}<br /></> : null}
          {formatUtcOffset(chart.birth.offsetSeconds)}
          {chart.birth.input.utcOffset !== undefined ? '（记录指定）' : chart.birth.daylightSaving ? '（夏令时）' : ''}
        </dd>
      </div>
      <div className="astro-summary__item">
        <dt>地点坐标（北纬、东经为正）</dt>
        <dd>{chart.birth.location.latitude.toFixed(4)}° / {chart.birth.location.longitude.toFixed(4)}°</dd>
      </div>
      <div className="astro-summary__item">
        <dt>上升点</dt>
        <dd>
          {SIGNS[signOf(ascendant)].name} {formatDegree(ascendant)} · 第 {houseOf(ascendant, chart.cusps)} 宫
        </dd>
      </div>
      <div className="astro-summary__item">
        <dt>天顶点</dt>
        <dd>{SIGNS[signOf(midheaven)].name} {formatDegree(midheaven)}</dd>
      </div>
      <div className="astro-summary__item">
        <dt>宫位制</dt>
        <dd>{houseSystemName(chart.houseSystem)}</dd>
      </div>
      <div className="astro-summary__item">
        <dt>太阳所在宫</dt>
        <dd>
          {sun ? `第 ${sun.house} 宫 · ${HOUSES[sun.house - 1].alias}` : '—'}
        </dd>
      </div>
    </dl>
  );
}

function houseSystemName(system: string): string {
  switch (system) {
    case 'placidus':
      return 'Placidus（普拉西德）';
    case 'porphyry':
      return 'Porphyry（波菲利）';
    case 'whole-sign':
      return '整宫制';
    case 'equal':
      return '等宫制';
    default:
      return system;
  }
}
