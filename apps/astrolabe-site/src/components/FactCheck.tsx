import { useState } from 'react';
import { CLAIMS, SOURCES, VERDICT_COUNT, VERDICT_META, type Verdict } from '../site/content';

const VERDICT_ORDER: Verdict[] = ['fact', 'tradition', 'myth', 'tested'];

const STANCE = [
  {
    index: '01',
    title: '历算，照实算',
    text: '十颗星体的黄经对 Swiss Ephemeris 逐点核对，偏差写在明面上，可以在浏览器里当场重跑。算得准，是这张盘唯一能较真的地方。',
    link: { href: '#precision', label: '看精度与自检 →' },
  },
  {
    index: '02',
    title: '源流，照史讲',
    text: '每一条来历尽量标到文献或实物：泥板编号、出土墓葬、刻本年代。查不到的，就写「相传」——不把传说写成定论。',
    link: { href: '#origins', label: '回到源流 →' },
  },
  {
    index: '03',
    title: '预测，照证据说',
    text: '星盘擅长的是象征与叙事，不是因果。本站不把它当作医疗、法律或投资依据，也不替它编造数据。',
    link: { href: '#engine', label: '看已知边界 →' },
  },
];

/** 11 辨伪 —— 十四条常见说法，逐条给出裁决与出处。 */
export function FactCheck() {
  const [filter, setFilter] = useState<Verdict | 'all'>('all');
  const visible = filter === 'all' ? CLAIMS : CLAIMS.filter((claim) => claim.verdict === filter);

  return (
    <section className="sec sec--factcheck" id="factcheck">
      <div className="shell sec__grid">
        <div className="sec__rail">
          <span className="sec__num">11</span>
        </div>

        <div className="sec__main">
          <header className="sec__head" data-reveal>
            <p className="kicker">Fact Check · True, False, Traditional</p>
            <h2 className="display sec__title">哪些是真的，哪些不是</h2>
            <p className="lede sec__lede">
              这一章不劝信，也不嘲讽。只把常见说法放回它该在的位置：可核验的事实、无从证伪的传统、
              以讹传讹的误读，以及被反复检验过的断言。点任意一类，只看那一类。
            </p>
          </header>

          <div className="tally" data-reveal>
            <button
              type="button"
              className={`tally__btn ${filter === 'all' ? 'is-on' : ''}`}
              onClick={() => setFilter('all')}
            >
              <b>{CLAIMS.length}</b>
              <span>
                全部<i>ALL</i>
              </span>
            </button>
            {VERDICT_ORDER.map((verdict) => (
              <button
                key={verdict}
                type="button"
                className={`tally__btn ${filter === verdict ? 'is-on' : ''}`}
                data-verdict={verdict}
                onClick={() => setFilter(verdict)}
              >
                <b>{VERDICT_COUNT[verdict]}</b>
                <span>
                  {VERDICT_META[verdict].label}
                  <i>{VERDICT_META[verdict].en}</i>
                </span>
              </button>
            ))}
          </div>

          <div className="claims" data-reveal>
            {visible.map((claim) => {
              const meta = VERDICT_META[claim.verdict];
              const order = CLAIMS.findIndex((item) => item.id === claim.id) + 1;
              return (
                <article className="claim" key={claim.id} data-verdict={claim.verdict} data-spot>
                  <div className="claim__side">
                    <span className="claim__idx">{String(order).padStart(2, '0')}</span>
                    <span className="vchip" data-verdict={claim.verdict}>
                      {meta.label}
                      <i>{meta.en}</i>
                    </span>
                  </div>
                  <div className="claim__body">
                    <h3 className="claim__claim">{claim.claim}</h3>
                    <p className="claim__detail">{claim.detail}</p>
                    <p className="claim__source">
                      <span>出处</span>
                      {claim.source}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="stance" data-reveal>
            {STANCE.map((item) => (
              <article className="stance__item" key={item.index} data-spot>
                <span className="stance__idx">{item.index}</span>
                <h3 className="stance__title">{item.title}</h3>
                <p className="stance__text">{item.text}</p>
                <a className="stance__link" href={item.link.href}>
                  {item.link.label}
                </a>
              </article>
            ))}
          </div>

          <div className="refs" data-reveal>
            <h3 className="refs__title">
              出处与延伸阅读 <span>REFERENCES</span>
            </h3>
            <ol className="refs__list">
              {SOURCES.map((source) => (
                <li key={source.href}>
                  <a href={source.href} target="_blank" rel="noreferrer">
                    <b>{source.label}</b>
                    <span>{source.note}</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}