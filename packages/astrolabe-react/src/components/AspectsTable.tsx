import { ASPECT_NATURE_NAMES, type Aspect } from '@astrolabe/core';
import { bodyLabel } from '../theme';

export interface AspectsTableProps {
  aspects: Aspect[];
  /** 行运相位以单独样式区分 */
  transit?: boolean;
}

/** 相位一览表。 */
export function AspectsTable({ aspects, transit }: AspectsTableProps) {
  if (aspects.length === 0) {
    return <p className="astro-empty">当前设置下没有形成相位。</p>;
  }

  return (
    <table className="astro-table">
      <thead>
        <tr>
          <th>星体</th>
          <th>相位</th>
          <th>星体</th>
          <th>角度</th>
          <th>偏差</th>
          <th>性质</th>
        </tr>
      </thead>
      <tbody>
        {aspects.map((aspect) => (
          <tr key={`${aspect.from}-${aspect.to}-${aspect.aspect}`} className={transit ? 'astro-row--transit' : undefined}>
            <td>{bodyLabel(String(aspect.from))}</td>
            <td className="astro-table__aspect">{aspect.name}</td>
            <td>{bodyLabel(String(aspect.to))}</td>
            <td className="astro-table__numeric">{aspect.angle.toFixed(2)}°</td>
            <td className="astro-table__numeric">{aspect.orb.toFixed(2)}°</td>
            <td>{ASPECT_NATURE_NAMES[aspect.nature]}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
