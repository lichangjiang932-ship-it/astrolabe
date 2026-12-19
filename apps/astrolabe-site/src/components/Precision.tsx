import { CITY_COUNT } from '@astrolabe/core';
import { PrecisionCheck } from './PrecisionCheck';

const STATS = [
  {
    value: '0.02',
    unit: '°',
    label: '星体黄经偏差',
    note: '十星位置对 Swiss Ephemeris 逐点对照的样本阈值。',
  },
  {
    value: String(CITY_COUNT),
    unit: '',
    label: '离线城市库',
    note: '中文名 + 拼音 + 经纬度 + IANA 时区，随包内置。',
  },
  {
    value: '0',
    unit: '',
    label: '外部网络请求',
    note: '历算与历史时区全部在本机完成，不依赖任何在线服务。',
  },
  {
    value: '4',
    unit: '',
    label: '可校验宫位制',
    note: 'Placidus / Porphyry / 整宫 / 等宫，其余需逐一推导验证后再加入。',
  },
];

/** 01 精度 —— 用可核对的数字说明这套内核的立场。 */
export function Precision() {
  return (
    <section className="sec sec--precision" id="precision">
      <div className="shell sec__grid">
        <div className="sec__rail">
          <span className="sec__num">01</span>
        </div>

        <div className="sec__main">
          <header className="sec__head" data-reveal>
            <p className="kicker">Precision</p>
            <h2 className="display sec__title">精度是这套系统唯一的立场</h2>
            <p className="lede sec__lede">
              占星不是审美，是历算。每一颗星的位置都有可复现的公式，每一个结论都要能对着星历核对。
              我们把误差写出来，而不是把它藏起来。
            </p>
          </header>

          <div className="stats" data-reveal style={{ '--d': '80ms' } as React.CSSProperties}>
            {STATS.map((stat) => (
              <div className="stat" key={stat.label}>
                <div className="stat__value">
                  {stat.value}
                  {stat.unit && <em>{stat.unit}</em>}
                </div>
                <div className="stat__label">{stat.label}</div>
                <p className="stat__note">{stat.note}</p>
              </div>
            ))}
          </div>

          <PrecisionCheck />

          <div className="split">
            <article className="note" data-reveal style={{ '--d': '60ms' } as React.CSSProperties}>
              <h3>怎么证明它是对的</h3>
              <p>
                内核对 <span className="mono">Swiss Ephemeris</span>（Moshier 星历）做逐点对照：
                同一 UTC、经纬度、热带黄道、地心口径与宫制下，十星黄经偏差小于 0.02°，
                端到端时区样本的上升、天顶与十二宫宫头偏差小于 0.01°。
                对照测试固化在 <span className="mono">packages/astrolabe-core/test/</span>，
                改算法会立刻报警；上方那块自检用的是同一套基准，只是换成你的浏览器在跑。
              </p>
            </article>

            <article className="note" data-reveal style={{ '--d': '140ms' } as React.CSSProperties}>
              <h3>最容易出错的地方</h3>
              <p>
                不是算法，是时间。北京 1990 年 5 月采用夏令时：当地 12:00 对应 03:00 UTC；
                若记录明确写 UTC+08:00，则对应 04:00 UTC —— 两者上升点相差约 11.84°。
                内核按历史时区推定偏移，也允许记录指定固定偏移，并把换算结果原样显示出来。
              </p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
