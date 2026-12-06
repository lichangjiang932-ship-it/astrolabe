import { PLANETS, SIGNS, computeProfections, type NatalChart } from '@astrolabe/core';

export interface ProfectionsTableProps {
  chart: NatalChart;
  /** 起始年龄（周岁） */
  fromAge?: number;
  /** 结束年龄 */
  toAge?: number;
}

/**
 * 年度流年（Profections）表。
 *
 * 每过一年，所有位置沿黄道前进一个星座；
 * 流年命宫的守护星即该年的主星，它所在本命宫位是当年的重点领域。
 */
export function ProfectionsTable({ chart, fromAge = 1, toAge = 90 }: ProfectionsTableProps) {
  const profections = computeProfections(chart, { fromAge, toAge });

  return (
    <div className="astro-profections">
      <table className="astro-table">
        <thead>
          <tr>
            <th>年龄</th>
            <th>年份</th>
            <th>流年命宫</th>
            <th>激活宫位</th>
            <th>主星</th>
            <th>主星落点</th>
          </tr>
        </thead>
        <tbody>
          {profections.map((item) => {
            const ruler = PLANETS.find((p) => p.id === item.ruler);
            return (
              <tr key={item.age}>
                <td className="astro-table__numeric">{item.age}</td>
                <td className="astro-table__numeric">{item.year}</td>
                <td>{SIGNS[item.ascendantSign].name}</td>
                <td>第 {item.activatedHouse} 宫</td>
                <td>
                  <span aria-hidden>{ruler?.symbol}</span> {ruler?.name}
                </td>
                <td>
                  {SIGNS[item.rulerSign].short} · 第 {item.rulerHouse} 宫
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="astro-profections__note">
        流年规则：出生后每满一年，行运位置前进 30°（一个星座）。
        「激活宫位」是本命盘中被流年命宫覆盖的那一宫，「主星」是流年命宫的守护星。
      </p>
    </div>
  );
}
