import {
  PLANETS,
  SIGNS,
  describeCompositePoint,
  formatDegree,
  signOf,
  type CompositeChart,
} from '@astrolabe/core';
import { glyph } from '../theme';

export interface CompositePanelProps {
  composite: CompositeChart;
}

/**
 * 合盘中点盘面板：关系评分 + 中点星体落位 + 中点盘内部相位。
 *
 * 中点盘取双方同名星体黄经的短弧中点，描述的是「关系本身」，
 * 与合盘（两人互动）互补。
 */
export function CompositePanel({ composite }: CompositePanelProps) {
  const { points, aspects, score, angles } = composite;
  const nameOf = (id: string) => PLANETS.find((p) => p.id === id)?.name ?? id;

  const formatPosition = (longitude: number) => {
    const sign = SIGNS[signOf(longitude)];
    return `${glyph(sign.symbol)}${formatDegree(longitude)} ${sign.name}`;
  };

  return (
    <div className="astro-composite">
      <section className="astro-composite__score">
        <h4>交叉相位参考评分</h4>
        <div className="astro-composite__total">
          <strong>{score.total}</strong>
          <span>/ 100</span>
        </div>
        <p className="astro-composite__verdict">{score.verdict}</p>
        <ul className="astro-composite__parts">
          {score.parts.map((part) => (
            <li key={part.label}>
              <span className="astro-composite__part-label">{part.label}</span>
              <span className="astro-composite__bar">
                <span
                  className="astro-composite__bar-fill"
                  style={{ width: `${part.value}%` }}
                />
              </span>
              <span className="astro-composite__part-value">{part.value}</span>
              <em className="astro-composite__part-detail">{part.detail}</em>
            </li>
          ))}
        </ul>
        <p className="astro-composite__note">
          取自「合盘互动」中的交叉相位（含上升点与天顶点），并非下方中点盘的内部相位。
          权重由本项目定义，日月与金火权重较高、相位越紧贡献越大；不能用来判断两人是否合适。
        </p>
      </section>

      <section className="astro-composite__section">
        <h4>中点星体落位</h4>
        <table className="astro-table">
          <thead>
            <tr>
              <th>星体</th>
              <th>中点位置</th>
              <th>双方度数</th>
              <th>相距</th>
            </tr>
          </thead>
          <tbody>
            {points.map((point) => {
              const d = describeCompositePoint(point);
              const da = describeCompositePoint({ ...point, longitude: point.a });
              const db = describeCompositePoint({ ...point, longitude: point.b });
              return (
                <tr key={point.id}>
                  <td className="astro-table__symbol">
                    <span aria-hidden>{glyph(d.symbol)}</span> {d.name}
                  </td>
                  <td>
                    {glyph(d.signSymbol)}
                    {d.degree}°{String(d.minute).padStart(2, '0')}′ {d.sign}
                  </td>
                  <td className="astro-composite__pair">
                    <span>
                      {glyph(da.signSymbol)}
                      {da.degree}°{String(da.minute).padStart(2, '0')}′
                    </span>
                    <span aria-hidden> / </span>
                    <span>
                      {glyph(db.signSymbol)}
                      {db.degree}°{String(db.minute).padStart(2, '0')}′
                    </span>
                  </td>
                  <td className="astro-table__numeric">{point.separation.toFixed(1)}°</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="astro-composite__angles">
          中点上升点：{formatPosition(angles.ascendant)}
          <br />
          中点天顶点：{formatPosition(angles.midheaven)}
        </p>
        <p className="astro-composite__note">
          中点盘取双方黄经的短弧中点，精确相隔 180° 时按固定的一侧取中点。本视图不推算宫位。
        </p>
      </section>

      <section className="astro-composite__section">
        <h4>中点盘内部相位（{aspects.length}）</h4>
        {aspects.length === 0 ? (
          <p className="astro-empty">当前容许度下中点盘内部没有相位。</p>
        ) : (
          <table className="astro-table">
            <thead>
              <tr>
                <th>相位</th>
                <th>容许度</th>
              </tr>
            </thead>
            <tbody>
              {aspects.map((aspect) => (
                <tr key={`${aspect.from}-${aspect.to}-${aspect.aspect}`}>
                  <td className="astro-table__aspect">
                    {nameOf(String(aspect.from))}
                    {aspect.name}
                    {nameOf(String(aspect.to))}
                  </td>
                  <td className="astro-table__numeric">{aspect.orb.toFixed(1)}°</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
