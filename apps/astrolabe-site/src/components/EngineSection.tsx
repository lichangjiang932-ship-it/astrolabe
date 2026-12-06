import { ENGINE, HOUSE_SYSTEMS } from '../site/content';

/** 08 内核 —— 三条主线与可校验的宫位制。 */
export function EngineSection() {
  return (
    <section className="sec sec--alt sec--engine" id="engine">
      <div className="shell sec__grid">
        <div className="sec__rail">
          <span className="sec__num">08</span>
        </div>

        <div className="sec__main">
          <header className="sec__head" data-reveal>
            <p className="kicker">The Engine</p>
            <h2 className="display sec__title">内核：三条主线，全部可复现</h2>
            <p className="lede sec__lede">
              天文历算用 astronomy-engine，历史时区用运行时自带的 tzdata。
              没有任何在线服务，没有账号，没有数据上传。
            </p>
          </header>

          <div className="engine" data-reveal>
            {ENGINE.map((item) => (
              <article className="engine__cell" key={item.index}>
                <div className="engine__num">{item.index}</div>
                <h3 className="engine__title">{item.title}</h3>
                <p className="engine__text">{item.text}</p>
                {item.formula && <pre className="formula">{item.formula}</pre>}
              </article>
            ))}
          </div>

          <table className="data-table" data-reveal>
            <caption>宫位制 · 四种可校验实现</caption>
            <thead>
              <tr>
                <th scope="col">宫位制</th>
                <th scope="col">划分规则</th>
              </tr>
            </thead>
            <tbody>
              {HOUSE_SYSTEMS.map((system) => (
                <tr key={system.name}>
                  <td>{system.name}</td>
                  <td>{system.rule}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="split">
            <article className="note">
              <h3>已知边界</h3>
              <p>
                本项目使用热带黄道、地心视黄经。Koch、Regiomontanus、Campanus 等宫位制
                尚未实现 —— 它们需要逐一推导并对照 Swiss Ephemeris 验证后才能加入；
                恒星黄道、吠陀占星与小行星（凯龙、莉莉丝）同样不在当前范围内。
              </p>
            </article>
            <article className="note">
              <h3>解读的边界</h3>
              <p>
                星体 × 星座（120 条）、星体 × 宫位（120 条）、宫头底色（12 条）、
                星体组合专属解读（33 组）等中文文本库，用于教学演示，
                不构成医疗、法律或投资建议。
              </p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
