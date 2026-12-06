import { MODE_COLOR, MODES } from '../site/content';

/** 07 四种盘式 —— 本命、合盘、返照、推运。 */
export function ModeGrid() {
  return (
    <section className="sec sec--modes" id="modes">
      <div className="shell sec__grid">
        <div className="sec__rail">
          <span className="sec__num">07</span>
        </div>

        <div className="sec__main">
          <header className="sec__head" data-reveal>
            <p className="kicker">Four Modes</p>
            <h2 className="display sec__title">四种盘式，四种时间</h2>
            <p className="lede sec__lede">
              本命盘是坐标，其余三种是坐标随时间的变化：
              与另一张盘相遇、太阳回到原处、或把一天当作一年推演。
            </p>
          </header>

          <div className="modes" data-reveal>
            {MODES.map((mode) => (
              <article
                className="mode"
                key={mode.index}
                style={{ '--mode': MODE_COLOR[mode.en] } as React.CSSProperties}
              >
                <div className="mode__idx">{mode.index}</div>
                <h3 className="mode__name">{mode.name}</h3>
                <p className="mode__en">{mode.en}</p>
                <p className="mode__desc">{mode.desc}</p>
                <ul className="mode__list">
                  {mode.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
