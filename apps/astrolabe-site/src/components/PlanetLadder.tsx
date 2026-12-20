import { DIGNITY_TABLES, PLANETS, SIGNS } from '@astrolabe/core';
import { PLANET_COLOR } from '../site/content';
import { glyph } from '../site/geo';

/** 08 十大星体 —— 每一颗星体对应的主题、摘要与尊贵表。 */
export function PlanetLadder() {
  return (
    <section className="sec sec--planets" id="planets">
      <div className="shell sec__grid">
        <div className="sec__rail">
          <span className="sec__num">08</span>
        </div>

        <div className="sec__main">
          <header className="sec__head" data-reveal>
            <p className="kicker">The Ten Planets</p>
            <h2 className="display sec__title">十大星体：十种作用力</h2>
            <p className="lede sec__lede">
              太阳与月亮是发光体，其余八颗是运行中的行星 —— 传统称「游星」。
              每一颗星代表一组持续的心理功能，落座决定表现方式，落宫决定发生场所。
            </p>
          </header>

          <div className="planets" data-reveal>
            {PLANETS.map((planet) => {
              const table = DIGNITY_TABLES[planet.id];
              return (
                <div className="planet" key={planet.id}>
                  <div
                    className="planet__glyph"
                    style={{ color: PLANET_COLOR[planet.id] }}
                  >
                    {glyph(planet.symbol)}
                  </div>
                  <div>
                    <div className="planet__name">
                      {planet.name}
                      {planet.luminary && (
                        <span
                          style={{
                            marginLeft: '0.5rem',
                            font: '400 0.6rem/1 var(--f-mono)',
                            letterSpacing: '0.16em',
                            color: 'var(--gold)',
                          }}
                        >
                          LUMINARY
                        </span>
                      )}
                    </div>
                    <div className="planet__kw">{planet.keyword}</div>
                  </div>
                  <p className="planet__sum">{planet.summary}</p>
                  <div className="planet__rule">
                    <div>庙 {table.domicile.map((index) => SIGNS[index].name).join(' / ')}</div>
                    <div>旺 {table.exaltation.map((index) => SIGNS[index].name).join(' / ')}</div>
                    <div>陷 {table.detriment.map((index) => SIGNS[index].name).join(' / ')}</div>
                    <div>落 {table.fall.map((index) => SIGNS[index].name).join(' / ')}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="lede" style={{ marginTop: '1.6rem' }} data-reveal>
            除十大星体外，本命盘还计算北交点与南交点（可选平交点或真交点），
            以及上升、天顶、下降、天底四轴。
          </p>
        </div>
      </div>
    </section>
  );
}
