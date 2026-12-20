import { HOUSES } from '@astrolabe/core';
import { HOUSE_COLOR } from '../site/content';

/** 四轴示意图：地平线与子午线把盘面分成四个象限。 */
function AxisMap() {
  const axes = [
    { key: 'MC', label: '天顶点', topic: '事业与声望', x: 320, y: 30, anchor: 'middle' as const },
    { key: 'ASC', label: '上升点', topic: '自我与身体', x: 74, y: 140, anchor: 'middle' as const },
    { key: 'IC', label: '天底点', topic: '家庭与根', x: 320, y: 250, anchor: 'middle' as const },
    { key: 'DSC', label: '下降点', topic: '关系与契约', x: 566, y: 140, anchor: 'middle' as const },
  ];

  return (
    <svg viewBox="0 0 640 300" role="img" aria-label="四轴示意图">
      <defs>
        <radialGradient id="axis-core" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#1b1433" />
          <stop offset="1" stopColor="#0a0812" />
        </radialGradient>
      </defs>

      <circle cx="320" cy="140" r="96" fill="url(#axis-core)" stroke="rgba(212,201,255,0.16)" />
      <circle cx="320" cy="140" r="96" fill="none" stroke="rgba(224,190,133,0.18)" strokeDasharray="2 5" />
      <circle cx="320" cy="140" r="72" fill="none" stroke="rgba(212,201,255,0.1)" />

      <line x1="224" y1="140" x2="416" y2="140" stroke="rgba(224,190,133,0.42)" strokeWidth="1" />
      <line x1="320" y1="44" x2="320" y2="236" stroke="rgba(224,190,133,0.42)" strokeWidth="1" />

      <g stroke="rgba(212,201,255,0.08)">
        <path d="M224 140 320 44 416 140 320 236Z" fill="none" />
      </g>

      {axes.map((axis) => (
        <g key={axis.key}>
          <text
            x={axis.x}
            y={axis.y}
            fontSize="13"
            fill="#e0be85"
            textAnchor={axis.anchor}
            dominantBaseline="middle"
            style={{ fontFamily: 'ui-monospace, monospace', letterSpacing: '0.12em' }}
          >
            {axis.key}
          </text>
          <text
            x={axis.x}
            y={axis.y + 17}
            fontSize="12.5"
            fill="#f2eefa"
            textAnchor={axis.anchor}
            dominantBaseline="middle"
            style={{ fontFamily: 'var(--f-display)' }}
          >
            {axis.label}
          </text>
          <text
            x={axis.x}
            y={axis.y + 32}
            fontSize="10.5"
            fill="#6d6488"
            textAnchor={axis.anchor}
            dominantBaseline="middle"
          >
            {axis.topic}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** 04 十二宫 —— 十二个生活领域的坐标。 */
export function HouseGrid() {
  return (
    <section className="sec sec--alt sec--houses" id="houses">
      <div className="shell sec__grid">
        <div className="sec__rail">
          <span className="sec__num">07</span>
        </div>

        <div className="sec__main">
          <header className="sec__head" data-reveal>
            <p className="kicker">The Twelve Houses</p>
            <h2 className="display sec__title">十二宫：把黄道翻译成生活</h2>
            <p className="lede sec__lede">
              宫位由地球自转切分而成，不是均分的十二段。
              上升点所在的宫是第一宫，宫头黄经决定了星体落在生活的哪个领域。
            </p>
          </header>

          <div className="houses" data-reveal>
            {HOUSES.map((house) => (
              <article className="house" key={house.id}>
                <div className="house__top">
                  <span className="house__num" style={{ color: HOUSE_COLOR[house.id] }}>
                    {String(house.id).padStart(2, '0')}
                  </span>
                  <span className="house__name">{house.name}</span>
                </div>
                <p className="house__alias">
                  {house.alias} · {house.keyword}
                </p>
                <p className="house__topic">{house.topic}</p>
              </article>
            ))}
          </div>

          <div className="axis-map" data-reveal>
            <AxisMap />
          </div>
        </div>
      </div>
    </section>
  );
}
