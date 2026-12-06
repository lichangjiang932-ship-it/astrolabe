import { ELEMENT_NAMES, MODALITY_NAMES, type NatalChart } from '@astrolabe/core';

export interface ElementDistributionProps {
  chart: NatalChart;
}

/** 元素与模式分布条。 */
export function ElementDistribution({ chart }: ElementDistributionProps) {
  const { distribution } = chart;
  const elements = [
    { key: 'fire', label: ELEMENT_NAMES.fire, value: distribution.fire, color: '#e07a5f' },
    { key: 'earth', label: ELEMENT_NAMES.earth, value: distribution.earth, color: '#81b29a' },
    { key: 'air', label: ELEMENT_NAMES.air, value: distribution.air, color: '#3d405b' },
    { key: 'water', label: ELEMENT_NAMES.water, value: distribution.water, color: '#5e8ca8' },
  ];
  const modalities = [
    { key: 'cardinal', label: MODALITY_NAMES.cardinal, value: distribution.cardinal, color: '#c9ada7' },
    { key: 'fixed', label: MODALITY_NAMES.fixed, value: distribution.fixed, color: '#9a8c98' },
    { key: 'mutable', label: MODALITY_NAMES.mutable, value: distribution.mutable, color: '#f2cc8f' },
  ];

  const renderGroup = (title: string, items: typeof elements) => (
    <div className="astro-distribution__group">
      <h4>{title}</h4>
      {items.map((item) => (
        <div key={item.key} className="astro-distribution__row">
          <span className="astro-distribution__label">{item.label}</span>
          <span className="astro-distribution__track">
            <span
              className="astro-distribution__bar"
              style={{ width: `${(item.value / 10) * 100}%`, background: item.color }}
            />
          </span>
          <span className="astro-distribution__value">{item.value}</span>
        </div>
      ))}
    </div>
  );

  return (
    <div className="astro-distribution">
      {renderGroup('元素分布', elements)}
      {renderGroup('模式分布', modalities)}
    </div>
  );
}
