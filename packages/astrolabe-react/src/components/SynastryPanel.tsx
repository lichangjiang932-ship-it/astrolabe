import { HOUSES, PLANETS, SIGNS, type SynastryChart } from '@astrolabe/core';
import { bodyLabel } from '../theme';

export interface SynastryPanelProps {
  synastry: SynastryChart;
}

/** 合盘面板：交叉相位表 + 双方宫位落位 + 关系要点。 */
export function SynastryPanel({ synastry }: SynastryPanelProps) {
  const { a, b, aspects, aInB, bInA, highlights } = synastry;
  const nameA = a.birth.location.name ?? 'A';
  const nameB = b.birth.location.name ?? 'B';

  const houseName = (house: number) => HOUSES[house - 1]?.alias ?? `第${house}宫`;

  return (
    <div className="astro-synastry">
      {highlights.length > 0 ? (
        <section className="astro-synastry__highlights">
          <h4>关系要点</h4>
          {highlights.map((item) => (
            <div key={item.title} className="astro-synastry__highlight">
              <strong>{item.title}</strong>
              <span>{item.text}</span>
            </div>
          ))}
        </section>
      ) : null}

      <section className="astro-synastry__section">
        <h4>
          交叉相位（{aspects.length}）
        </h4>
        {aspects.length === 0 ? (
          <p className="astro-empty">当前容许度下没有形成交叉相位。</p>
        ) : (
          <table className="astro-table">
            <thead>
              <tr>
                <th>{nameA}</th>
                <th>相位</th>
                <th>{nameB}</th>
                <th>容许度</th>
                <th>状态</th>
              </tr>
            </thead>
            <tbody>
              {aspects.map((aspect) => (
                <tr key={`${aspect.from}-${aspect.to}-${aspect.aspect}`}>
                  <td>{bodyLabel(aspect.from)}</td>
                  <td className="astro-table__aspect">{aspect.name}</td>
                  <td>{bodyLabel(aspect.to)}</td>
                  <td className="astro-table__numeric">{aspect.orb.toFixed(1)}°</td>
                  <td>{aspect.applying ? '入相位' : '分离'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="astro-synastry__section">
        <h4>宫位落位</h4>
        <div className="astro-synastry__overlays">
          <table className="astro-table">
            <thead>
              <tr>
                <th>{nameA} 的星体</th>
                <th>落 {nameB} 宫位</th>
              </tr>
            </thead>
            <tbody>
              {aInB.map((item) => {
                const planet = PLANETS.find((p) => p.id === item.planet);
                const sign = SIGNS[Math.floor(item.longitude / 30) % 12];
                return (
                  <tr key={`a-${item.planet}`}>
                    <td className="astro-table__symbol">
                      <span aria-hidden>{planet?.symbol}</span> {planet?.name}
                      <em className="astro-synastry__sign">
                        {sign.symbol}
                        {Math.floor(item.longitude % 30)}°
                      </em>
                    </td>
                    <td>
                      第 {item.house} 宫 · {houseName(item.house)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <table className="astro-table">
            <thead>
              <tr>
                <th>{nameB} 的星体</th>
                <th>落 {nameA} 宫位</th>
              </tr>
            </thead>
            <tbody>
              {bInA.map((item) => {
                const planet = PLANETS.find((p) => p.id === item.planet);
                const sign = SIGNS[Math.floor(item.longitude / 30) % 12];
                return (
                  <tr key={`b-${item.planet}`}>
                    <td className="astro-table__symbol">
                      <span aria-hidden>{planet?.symbol}</span> {planet?.name}
                      <em className="astro-synastry__sign">
                        {sign.symbol}
                        {Math.floor(item.longitude % 30)}°
                      </em>
                    </td>
                    <td>
                      第 {item.house} 宫 · {houseName(item.house)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
