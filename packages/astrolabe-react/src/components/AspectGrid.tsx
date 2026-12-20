import {
  ASPECTS,
  MINOR_ASPECTS,
  PLANETS,
  SIGNS,
  aspectColor,
  formatDegree,
  signOf,
  type NatalChart,
  type PlanetId,
} from '@astrolabe/core';
import { glyph } from '../theme';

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

interface GridBody {
  id: string;
  label: string;
  /** 星体符号；上升 / 天顶是文字缩写，不加变体选择符。 */
  symbol: string;
  isPlanet: boolean;
  longitude: number;
  signIndex: number;
  degreeText: string;
}

function BodyMark({ body }: { body: GridBody }) {
  const sign = SIGNS[body.signIndex];
  return (
    <>
      <span className="astro-aspectgrid__symbol" aria-hidden="true">
        {body.isPlanet ? glyph(body.symbol) : body.symbol}
      </span>
      <span className="astro-aspectgrid__sign" data-element={sign.element} aria-hidden="true">
        {glyph(sign.symbol)}
      </span>
    </>
  );
}

/**
 * 相位格（aspect grid）—— 半三角排布。
 *
 * 相位对称，完整矩阵会把同一个相位写两遍；这里按 kerykeion / astro.com 的做法
 * 只保留左下三角：行头是较晚的星体，列头是较早的星体，对角线上方留白。
 * 表头顺带标出每颗星的星座符号，不用来回对照落位表也能读出相位发生在哪两星座之间。
 */
export function AspectGrid({ chart, includeAngles = true }: AspectGridProps) {
  const rows = includeAngles ? [...BODY_ORDER, ...ANGLE_ORDER] : [...BODY_ORDER];

  const bodies: GridBody[] = rows.map((id) => {
    const planetDef = PLANETS.find((p) => p.id === id);
    const longitude =
      id === 'ascendant'
        ? chart.angles.ascendant
        : id === 'midheaven'
          ? chart.angles.midheaven
          : (chart.planets.find((p) => p.id === id)?.longitude ?? 0);
    const signIndex = signOf(longitude);
    return {
      id,
      label: LABEL[id] ?? id,
      symbol: planetDef?.symbol ?? (id === 'ascendant' ? 'ASC' : 'MC'),
      isPlanet: Boolean(planetDef),
      longitude,
      signIndex,
      degreeText: `${SIGNS[signIndex].name} ${formatDegree(longitude)}`,
    };
  });

  const lookup = new Map<string, { key: string; symbol: string; orb: number; name: string; color: string }>();
  for (const aspect of chart.aspects) {
    const key = [aspect.from, aspect.to].sort().join('|');
    lookup.set(key, {
      key: aspect.aspect,
      symbol: SYMBOL[aspect.aspect] ?? aspect.name,
      orb: aspect.orb,
      name: aspect.name,
      color: aspectColor(aspect.aspect),
    });
  }

  return (
    <div className="astro-aspectgrid">
      <table className="astro-table astro-aspectgrid__table">
        <thead>
          <tr>
            <th className="astro-aspectgrid__corner" scope="col">
              相位
            </th>
            {bodies.slice(0, -1).map((col) => (
              <th key={col.id} scope="col" title={`${col.label} · ${col.degreeText}`}>
                <BodyMark body={col} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {bodies.slice(1).map((row, rowOffset) => {
            const rowIndex = rowOffset + 1;
            return (
              <tr key={row.id}>
                <th scope="row" title={`${row.label} · ${row.degreeText}`}>
                  <span className="astro-aspectgrid__rowmark">
                    <BodyMark body={row} />
                    <em>{row.label}</em>
                  </span>
                </th>
                {bodies.slice(0, -1).map((col, colIndex) => {
                  if (colIndex >= rowIndex) {
                    return <td key={col.id} className="astro-aspectgrid__void" aria-hidden="true" />;
                  }
                  const hit = lookup.get([row.id, col.id].sort().join('|'));
                  if (!hit) {
                    return <td key={col.id} className="astro-aspectgrid__blank" aria-hidden="true" />;
                  }
                  const label = `${row.label} ${col.label} ${hit.name} ${hit.orb.toFixed(2)}°`;
                  return (
                    <td
                      key={col.id}
                      className="astro-aspectgrid__cell"
                      data-aspect={hit.key}
                      style={{ color: hit.color }}
                      title={label}
                    >
                      <span className="astro-aspectgrid__asym" aria-hidden="true">
                        {hit.symbol}
                      </span>
                      <span className="astro-aspectgrid__orb">{hit.orb.toFixed(1)}°</span>
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="astro-aspectgrid__legend">
        {ASPECTS.map((aspect) => (
          <span key={aspect.id} style={{ color: aspect.color }}>
            {aspect.symbol} {aspect.name}
          </span>
        ))}
        <span className="astro-aspectgrid__hint">数字为与精确相位的偏差（容许度，度），越小越紧密</span>
      </p>
      <p className="astro-aspectgrid__note">
        相位只列一次（左下三角）：行星与列星交叉即两者的相位。上升点与天顶点没有固定行速，其相位按同一时刻的角距判定。
        命宫为{SIGNS[signOf(chart.angles.ascendant)].name}，命主为
        {PLANETS.find((p) => p.id === SIGNS[signOf(chart.angles.ascendant)].ruler)?.name ?? ''}。
      </p>
    </div>
  );
}