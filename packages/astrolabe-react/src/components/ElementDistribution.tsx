import {
  analyzeBalance,
  type BalanceSlice,
  type ChartBalance,
  type Element,
  type Modality,
  type NatalChart,
} from '@astrolabe/core';

export interface ElementDistributionProps {
  chart: NatalChart;
  /** 复用外部已算好的平衡分析，省略时内部现算。 */
  balance?: ChartBalance;
}

/** 元素配色取自设计系统令牌，深浅主题自动切换；未加载令牌时退回暗色值。 */
const ELEMENT_COLORS: Record<Element, string> = {
  fire: 'var(--ab-fire, #c18d79)',
  earth: 'var(--ab-earth, #a6a081)',
  air: 'var(--ab-air, #aaa4b2)',
  water: 'var(--ab-water, #809ba8)',
};

/** 基本宫（开创）/ 固定宫（守成）/ 变动宫（调适）。 */
const MODALITY_COLORS: Record<Modality, string> = {
  cardinal: 'var(--ab-amber, #c09564)',
  fixed: 'var(--ab-azure, #a9c4ff)',
  mutable: 'var(--ab-magenta, #bf9591)',
};

function formatPercent(percent: number): string {
  return Number.isInteger(percent) ? `${percent}%` : `${percent.toFixed(1)}%`;
}

function Group<T extends string>({
  title,
  slices,
  colors,
  dominant,
  missing,
  emptyLabel,
}: {
  title: string;
  slices: BalanceSlice<T>[];
  colors: Record<T, string>;
  dominant: BalanceSlice<T>;
  missing: T[];
  emptyLabel: string;
}) {
  const labelOf = (id: T) => slices.find((item) => item.id === id)?.name ?? id;
  const stackLabel = slices
    .filter((item) => item.count > 0)
    .map((item) => `${item.name} ${item.count} 颗，${formatPercent(item.percent)}`)
    .join('；');
  return (
    <section className="astro-distribution__group" aria-label={`${title}分布`}>
      <header className="astro-distribution__head">
        <h4>{title}</h4>
        <span>{slices.reduce((sum, item) => sum + item.count, 0)} 颗行星</span>
      </header>
      <div className="astro-distribution__stack" role="img" aria-label={stackLabel}>
        {slices
          .filter((item) => item.count > 0)
          .map((item) => (
            <span
              key={item.id}
              style={{ flexGrow: item.count, background: colors[item.id] }}
              title={`${item.name} · ${item.count} 颗 · ${formatPercent(item.percent)}`}
            />
          ))}
      </div>
      <ul className="astro-distribution__list">
        {slices.map((item) => (
          <li
            key={item.id}
            data-lead={item.rank === 1 && item.count > 0 ? 'true' : undefined}
            data-empty={item.count === 0 ? 'true' : undefined}
          >
            <i aria-hidden="true" style={{ background: colors[item.id] }} />
            <span className="astro-distribution__label">{item.name}</span>
            <span className="astro-distribution__count">{item.count}</span>
            <span className="astro-distribution__percent">{formatPercent(item.percent)}</span>
          </li>
        ))}
      </ul>
      <p className="astro-distribution__verdict">
        {dominant.count > 0 ? (
          <>
            居首 <b>{dominant.name}</b> {dominant.count} 颗
          </>
        ) : null}
        {missing.length ? (
          <>
            {dominant.count > 0 ? ' · ' : ''}缺 <b>{missing.map(labelOf).join('、')}</b>
          </>
        ) : (
          ` · ${emptyLabel}`
        )}
      </p>
    </section>
  );
}

/**
 * 元素与模式分布（借鉴 kerykeion 的 Elements / Qualities 面板）：
 * 100% 堆叠条 + 颗数 / 占比 + 主导与缺失的结论句。
 * 只计十颗行星，不含上升、天顶与交点。
 */
export function ElementDistribution({ chart, balance }: ElementDistributionProps) {
  const data = balance ?? analyzeBalance(chart);
  return (
    <div className="astro-distribution">
      <Group
        title="元素"
        slices={data.elements}
        colors={ELEMENT_COLORS}
        dominant={data.dominantElement}
        missing={data.missingElements}
        emptyLabel="四元素齐备"
      />
      <Group
        title="模式"
        slices={data.modalities}
        colors={MODALITY_COLORS}
        dominant={data.dominantModality}
        missing={data.missingModalities}
        emptyLabel="三种模式齐备"
      />
    </div>
  );
}
