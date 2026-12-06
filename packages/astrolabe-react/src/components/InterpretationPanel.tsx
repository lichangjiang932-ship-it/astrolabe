import type { InterpretationReport } from '@astrolabe/core';

export interface InterpretationPanelProps {
  report: InterpretationReport;
  /** 初始展开的分类，默认全部展开 */
  defaultOpen?: string[];
}

/** 中文解读面板：总体基调 + 分组解读条目。 */
export function InterpretationPanel({ report, defaultOpen }: InterpretationPanelProps) {
  const groups = report.items.reduce<Record<string, typeof report.items>>((acc, item) => {
    (acc[item.category] ??= []).push(item);
    return acc;
  }, {});

  return (
    <div className="astro-interpretation">
      <section className="astro-interpretation__summary">
        <h3>总体基调</h3>
        <p>{report.summary}</p>
        {report.keywords.length > 0 ? (
          <ul className="astro-keywords">
            {report.keywords.map((keyword) => (
              <li key={keyword} className="astro-keywords__item">
                {keyword}
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      {Object.entries(groups).map(([category, items]) => {
        const isOpen = !defaultOpen || defaultOpen.includes(category);
        return (
          <details key={category} className="astro-interpretation__group" open={isOpen}>
            <summary>
              {category}
              <span className="astro-interpretation__count">{items.length}</span>
            </summary>
            <div className="astro-interpretation__items">
              {items.map((item) => (
                <article key={item.id} className="astro-interpretation__item">
                  <h4>{item.title}</h4>
                  <p>{item.text}</p>
                </article>
              ))}
            </div>
          </details>
        );
      })}
    </div>
  );
}
