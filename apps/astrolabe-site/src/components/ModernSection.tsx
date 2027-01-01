import { OPEN_REFS, SCHOOLS, TECHNIQUES } from '../site/content';

/* ------------------------------------------------------------------ */
/* 同一组信息的四种排版（示意，纯几何）                                 */
/* ------------------------------------------------------------------ */

function WheelLayout() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="50" />
      <circle cx="60" cy="60" r="34" opacity="0.55" />
      <circle cx="60" cy="60" r="7" opacity="0.8" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = ((i * 30 - 90) * Math.PI) / 180;
        return (
          <line
            key={i}
            x1={(60 + 34 * Math.cos(a)).toFixed(2)}
            y1={(60 + 34 * Math.sin(a)).toFixed(2)}
            x2={(60 + 50 * Math.cos(a)).toFixed(2)}
            y2={(60 + 50 * Math.sin(a)).toFixed(2)}
            opacity="0.7"
          />
        );
      })}
    </svg>
  );
}

function NorthIndianLayout() {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <rect x="14" y="14" width="92" height="92" />
      <line x1="14" y1="14" x2="106" y2="106" opacity="0.75" />
      <line x1="106" y1="14" x2="14" y2="106" opacity="0.75" />
      <line x1="60" y1="14" x2="60" y2="106" opacity="0.75" />
      <line x1="14" y1="60" x2="106" y2="60" opacity="0.75" />
      <polygon points="60,14 106,60 60,106 14,60" fill="none" opacity="0.9" />
    </svg>
  );
}

function SouthIndianLayout() {
  const steps = [37, 60, 83];
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <rect x="14" y="14" width="92" height="92" />
      {steps.map((v) => (
        <g key={v} opacity="0.75">
          <line x1={v} y1="14" x2={v} y2="106" />
          <line x1="14" y1={v} x2="106" y2={v} />
        </g>
      ))}
      <rect x="37" y="37" width="46" height="46" fill="currentColor" fillOpacity="0.06" stroke="none" />
    </svg>
  );
}

function ZiweiLayout() {
  const steps = [37, 60, 83];
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true">
      <rect x="14" y="14" width="92" height="92" />
      {steps.map((v) => (
        <g key={v} opacity="0.75">
          <line x1={v} y1="14" x2={v} y2="37" />
          <line x1={v} y1="83" x2={v} y2="106" />
          <line x1="14" y1={v} x2="37" y2={v} />
          <line x1="83" y1={v} x2="106" y2={v} />
        </g>
      ))}
      <rect x="37" y="37" width="46" height="46" />
      <circle cx="60" cy="60" r="3" fill="currentColor" stroke="none" />
    </svg>
  );
}

const LAYOUTS = [
  { id: 'wheel', name: '圆形轮盘', en: 'Western Wheel', Comp: WheelLayout },
  { id: 'north', name: '北印度菱形盘', en: 'North Indian', Comp: NorthIndianLayout },
  { id: 'south', name: '南印度方形盘', en: 'South Indian', Comp: SouthIndianLayout },
  { id: 'ziwei', name: '十二宫方格', en: 'Zi Wei Grid', Comp: ZiweiLayout },
];

/** 05 今盘 —— 七种现代流派、四种盘面排版，以及一张「做到哪一步」的技法账。 */
export function ModernSection() {
  const supported = TECHNIQUES.filter((item) => item.support).length;
  return (
    <section className="sec sec--modern" id="modern">
      <div className="shell sec__grid">
        <div className="sec__rail">
          <span className="sec__num">05</span>
        </div>

        <div className="sec__main">
          <header className="sec__head" data-reveal>
            <p className="kicker">Modern Charts · Schools &amp; Techniques</p>
            <h2 className="display sec__title">现代星盘：同一片天，十几种读法</h2>
            <p className="lede sec__lede">
              二十世纪之后，占星不再只有一种讲法：有人把它读成心理，有人读成统计，有人读回两千年前的希腊。
              它们共用同一批天体坐标，分歧在于——从哪一秒起算、怎么分宫、又拿它来回答什么。
            </p>
          </header>

          <div className="schools" data-reveal>
            {SCHOOLS.map((school, index) => (
              <article className="school" key={school.id} data-spot>
                <div className="school__top">
                  <span className="school__idx">{String(index + 1).padStart(2, '0')}</span>
                  <span className="school__since">{school.since}</span>
                </div>
                <h3 className="school__name">{school.name}</h3>
                <p className="school__en">{school.en}</p>
                <p className="school__text">{school.text}</p>
              </article>
            ))}
          </div>

          <div className="subhead" data-reveal>
            <h3 className="subhead__title">同一组信息，四种排法</h3>
            <p className="subhead__text">
              盘面的形状只是排版。圆形轮盘把宫位摊在 360° 上；北印度盘把十二宫折成菱形；南印度盘用固定的方格；
              紫微斗数则干脆画成 4×4 的院落。换个画法，不改数据。
            </p>
          </div>

          <div className="layouts" data-reveal>
            {LAYOUTS.map(({ id, name, en, Comp }) => (
              <figure className="layout" key={id}>
                <div className="layout__art">
                  <Comp />
                </div>
                <figcaption>
                  <b>{name}</b>
                  <span>{en}</span>
                </figcaption>
              </figure>
            ))}
          </div>

          <div className="table-scroll" data-reveal>
            <table className="data-table tech">
              <caption>
                现代常用技法 · 本工作台 {supported} / {TECHNIQUES.length} 已实现
              </caption>
              <thead>
                <tr>
                  <th scope="col">技法</th>
                  <th scope="col">做什么</th>
                  <th scope="col">时间尺度</th>
                  <th scope="col">工作台</th>
                </tr>
              </thead>
              <tbody>
                {TECHNIQUES.map((tech) => (
                  <tr key={tech.name}>
                    <td>
                      {tech.name}
                      <span className="tech__en">{tech.en}</span>
                    </td>
                    <td>{tech.what}</td>
                    <td className="tech__scale">{tech.scale}</td>
                    <td>
                      <span className={`tech__mark ${tech.support ? 'is-on' : ''}`}>
                        {tech.support ? '● 已实现' : '— 未实现'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="lede" style={{ marginTop: '1.6rem' }} data-reveal>
            这张表是账，不是广告：没实现的技法不会假装给出度数。工作台只做能逐点核对的那几样——
            本命、合盘、返照、推运、年主星，以及可开关的行运叠加。
          </p>

          <div className="subhead" data-reveal>
            <h3 className="subhead__title">对照过的开源项目</h3>
            <p className="subhead__text">
              做盘面与数据面板之前，把 GitHub 上几个成熟项目拆开看了一遍：谁把什么做对了，哪一条不适合这里。
              代码没有照抄——借的是口径与排版。
            </p>
          </div>

          <div className="schools schools--refs" data-reveal>
            {OPEN_REFS.map((ref, index) => (
              <article className="school school--ref" key={ref.id} data-spot>
                <div className="school__top">
                  <span className="school__idx">{String(index + 1).padStart(2, '0')}</span>
                  <span className="school__since">{ref.stack}</span>
                </div>
                <h3 className="school__name">{ref.name}</h3>
                <p className="school__text">
                  <b>借鉴</b>
                  {ref.took}
                </p>
                <p className="school__text school__text--skip">
                  <b>不跟</b>
                  {ref.skipped}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}