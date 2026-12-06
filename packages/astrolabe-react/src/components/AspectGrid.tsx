import { ASPECTS, MINOR_ASPECTS, PLANETS, SIGNS, aspectColor, type NatalChart, type PlanetId } from '@astrolabe/core';

export interface AspectGridProps {
  chart: NatalChart;
  /** 是否把上升点、天顶点也纳入格中 */
  includeAngles?: boolean;
}

const BODY_ORDER: PlanetId[] = [
  'sun',
  'moon',
  'mercury',
  'venus',
  'mars',
  'jupiter',
  'saturn',
  'uranus',
  'neptune',
  'pluto',
];

const ANGLE_ORDER = ['ascendant', 'midheaven'] as const;

const LABEL: Record<string, string> = {
  ...Object.fromEntries(PLANETS.map((p) => [p.id, p.name])),
  ascendant: '上升',
  midheaven: '天顶',
};

const SYMBOL: Record<string, string> = Object.fromEntries([...ASPECTS, ...MINOR_ASPECTS].map(({ id, symbol }) => [id, symbol]));

/**
 * 相位格（aspect grid）。
 *
 * 横向与纵向都是星体，交叉处标出两者的相位符号与容许度，
 * 颜色按相位性质区分——这是专业排盘软件里的标准视图。
 */
export function AspectGrid({ chart, includeAngles = true }: AspectGridProps) {
  const rows = includeAngles ? [...BODY_ORDER, ...ANGLE_ORDER] : [...BODY_ORDER];

  const lookup = new Map<string, { symbol: string; orb: number; name: string; color: string }>();
  for (const aspect of chart.aspects) {
    const key = [aspect.from, aspect.to].sort().join('|');
    lookup.set(key, {
      symbol: SYMBOL[aspect.aspect] ?? aspect.name,
      orb: aspect.orb,
      name: aspect.name,
      color: aspectColor(aspect.aspect),
    });
  }

  const symbolOf = (id: PlanetId | string) =>
    PLANETS.find((p) => p.id === id)?.symbol ?? (id === 'ascendant' ? 'ASC' : 'MC');

  return (
    <div className="astro-aspectgrid">
      <table className="astro-table astro-aspectgrid__table">
        <thead>
          <tr>
            <th className="astro-aspectgrid__corner">相位</th>
            {rows.map((id) => (
              <th key={id} title={LABEL[id]}>
                <span aria-hidden>{symbolOf(id)}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((rowId) => (
            <tr key={rowId}>
              <th scope="row" title={LABEL[rowId]}>
                <span aria-hidden>{symbolOf(rowId)}</span>
                <em>{LABEL[rowId]}</em>
              </th>
              {rows.map((colId) => {
                if (colId === rowId) {
                  return (
                    <td key={colId} className="astro-aspectgrid__self">
                      —
                    </td>
                  );
                }
                const key = [rowId, colId].sort().join('|');
                const hit = lookup.get(key);
                if (!hit) {
                  return <td key={colId} className="astro-aspectgrid__empty" />;
                }
                return (
                  <td key={colId} style={{ color: hit.color }}>
                    <span className="astro-aspectgrid__symbol">{hit.symbol}</span>
                    <span className="astro-aspectgrid__orb">{hit.orb.toFixed(1)}°</span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="astro-aspectgrid__legend">
        {ASPECTS.map((aspect) => (
          <span key={aspect.id} style={{ color: aspect.color }}>
            {aspect.symbol} {aspect.name}
          </span>
        ))}
        <span className="astro-aspectgrid__hint">
          数字为与精确相位的偏差（度），越小越紧密
        </span>
      </p>
      <p className="astro-aspectgrid__note">
        上升点与天顶点没有固定行速，其相位按同一时刻的角距判定。
        命宫为
        {SIGNS[Math.floor(chart.angles.ascendant / 30) % 12].name}
        ，命主为
        {PLANETS.find((p) => p.id === SIGNS[Math.floor(chart.angles.ascendant / 30) % 12].ruler)
          ?.name ?? ''}
        。
      </p>
    </div>
  );
}
