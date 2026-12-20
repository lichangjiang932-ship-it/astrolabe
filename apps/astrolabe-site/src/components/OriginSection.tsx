import { TIMELINE } from '../site/content';

/**
 * 03 源流 —— 一条从公元前 410 年走到今天的时间线。
 * 节点分成两条脉络：西（两河—希腊—欧洲）标金，中国标青。
 */
export function OriginSection() {
  return (
    <section className="sec sec--origins" id="origins">
      <div className="shell sec__grid">
        <div className="sec__rail">
          <span className="sec__num">03</span>
        </div>

        <div className="sec__main">
          <header className="sec__head" data-reveal>
            <p className="kicker">Origins · Four Thousand Years</p>
            <h2 className="display sec__title">四千年，一条河</h2>
            <p className="lede sec__lede">
              占星比天文学更老。从巴比伦的泥板到元大都的星盘，从敦煌的星图到伯克利的双盲实验——
              把今天这张盘放回它的来路，才知道哪些部分可以核对，哪些只是约定。
            </p>
          </header>

          <div className="tl__legend" data-reveal>
            <span data-sphere="west">
              <i aria-hidden="true" />
              两河 · 希腊 · 欧洲
            </span>
            <span data-sphere="china">
              <i aria-hidden="true" />
              中国
            </span>
          </div>

          <ol className="tl">
            {TIMELINE.map((entry, index) => (
              <li
                className="tl__item"
                key={entry.title}
                data-sphere={entry.sphere}
                data-reveal
                style={{ '--d': `${Math.min(index, 6) * 45}ms` } as React.CSSProperties}
              >
                <div className="tl__when">
                  <span className="tl__year">{entry.year}</span>
                  <span className="tl__place">{entry.place}</span>
                </div>
                <div className="tl__dot" aria-hidden="true" />
                <div className="tl__body">
                  <h3 className="tl__title">{entry.title}</h3>
                  <p className="tl__text">{entry.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}