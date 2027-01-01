import { ASPECTS, MINOR_ASPECTS } from '@astrolabe/core';
import { ASPECT_COLOR, ASPECT_FAMILIES, ASPECT_NATURE_CN } from '../site/content';

/** 相位角盘：把五种主要相位按精确角度画在一把半圆折扇上。 */
function AspectDial() {
  const cx = 150;
  const cy = 142;
  const r = 116;

  /** 以 3 点方向为 0°，逆时针为正。 */
  const at = (angle: number, radius: number) => {
    const a = (angle * Math.PI) / 180;
    return { x: cx + Math.cos(a) * radius, y: cy - Math.sin(a) * radius };
  };

  const baseline = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;
  const halfDisc = `${baseline} L ${cx - r} ${cy} Z`;

  return (
    <svg viewBox="0 0 300 172" role="img" aria-label="五种主要相位的角度分布">
      <defs>
        <linearGradient id="dial-fan" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d1913" stopOpacity="0.9" />
          <stop offset="1" stopColor="#0a0907" stopOpacity="0.2" />
        </linearGradient>
      </defs>

      <path d={halfDisc} fill="url(#dial-fan)" />
      <path d={baseline} fill="none" stroke="rgba(224,211,186,0.18)" strokeWidth="1" />

      {/* 内圈虚线弧 */}
      <path
        d={`M ${cx - 52} ${cy} A 52 52 0 0 1 ${cx + 52} ${cy}`}
        fill="none"
        stroke="rgba(224,211,186,0.14)"
        strokeWidth="0.8"
        strokeDasharray="2 4"
      />

      {/* 每 30° 一条刻度 */}
      <g stroke="rgba(224,211,186,0.18)" strokeWidth="0.8">
        {Array.from({ length: 7 }, (_, i) => {
          const outer = at(i * 30, r);
          const inner = at(i * 30, i % 3 === 0 ? r - 11 : r - 6);
          return <line key={i} x1={inner.x} y1={inner.y} x2={outer.x} y2={outer.y} />;
        })}
      </g>

      {ASPECTS.map((aspect) => {
        const color = ASPECT_COLOR[aspect.id] ?? '#ede5d6';
        const tip = at(aspect.angle, r);
        const symbol = at(aspect.angle, r - 26);
        const degree = at(aspect.angle, r + 19);
        return (
          <g key={aspect.id}>
            <line
              x1={cx}
              y1={cy}
              x2={tip.x}
              y2={tip.y}
              stroke={color}
              strokeWidth="1.5"
              strokeOpacity="0.85"
            />
            <circle cx={tip.x} cy={tip.y} r="3.4" fill={color} fillOpacity="0.22" />
            <circle cx={tip.x} cy={tip.y} r="1.5" fill={color} />
            <text
              x={symbol.x}
              y={symbol.y}
              fontSize="15"
              fill={color}
              textAnchor="middle"
              dominantBaseline="central"
            >
              {aspect.symbol}
            </text>
            <text
              x={degree.x}
              y={degree.y}
              fontSize="10.5"
              fill="#948a7c"
              textAnchor="middle"
              dominantBaseline="central"
              style={{ fontFamily: 'ui-monospace, monospace' }}
            >
              {aspect.angle}°
            </text>
          </g>
        );
      })}

      <circle cx={cx} cy={cy} r="4" fill="#d9bb85" />
    </svg>
  );
}

/** 06 相位 —— 两个星体之间的几何关系。 */
export function AspectSection() {
  return (
    <section className="sec sec--alt sec--aspects" id="aspects">
      <div className="shell sec__grid">
        <div className="sec__rail">
          <span className="sec__num">09</span>
        </div>

        <div className="sec__main">
          <header className="sec__head" data-reveal>
            <p className="kicker">Aspects</p>
            <h2 className="display sec__title">相位：两颗星之间的角度</h2>
            <p className="lede sec__lede">
              相位不是比喻，是可测量的角距。对每一对天体取最短角距，
              与相位定义角比较，只保留偏离最小的那一个 —— 88° 判为刑相，而不是六合。
            </p>
          </header>

          <div className="aspect-families" data-reveal>
            <p className="aspect-families__label">四族色标 · COLOR KEY</p>
            <div className="aspect-families__grid">
              {ASPECT_FAMILIES.map((family) => (
                <div className="aspect-family" key={family.id}>
                  <i style={{ background: family.color }} aria-hidden="true" />
                  <div>
                    <b>{family.name}</b>
                    <span>{family.note}</span>
                  </div>
                </div>
              ))}
            </div>
            <p className="aspect-families__note">
              下表与盘面的连线只按这四族着色；右侧「性质」标签仍逐条说明顺畅、张力或融合。
            </p>
          </div>

          <div className="aspects">
            <div className="aspect-dial" data-reveal>
              <AspectDial />
            </div>

            <div data-reveal style={{ '--d': '90ms' } as React.CSSProperties}>
              <div className="aspect-table">
                <div className="aspect-row aspect-row__head">
                  <span>符号</span>
                  <span>相位</span>
                  <span>精确角</span>
                  <span>容许度</span>
                  <span>性质</span>
                </div>
                {ASPECTS.map((aspect) => (
                  <div className="aspect-row" key={aspect.id}>
                    <span
                      className="aspect-row__sym"
                      style={{ '--swatch': ASPECT_COLOR[aspect.id] } as React.CSSProperties}
                    >
                      {aspect.symbol}
                    </span>
                    <span>
                      <span className="aspect-row__name">{aspect.name}</span>
                      <span className="aspect-row__kind">Major Aspect</span>
                    </span>
                    <span className="aspect-row__num">{aspect.angle}°</span>
                    <span className="aspect-row__num">±{aspect.orb}°</span>
                    <span className="aspect-row__nat" data-nat={aspect.nature}>
                      {ASPECT_NATURE_CN[aspect.nature]}
                    </span>
                  </div>
                ))}
                {MINOR_ASPECTS.map((aspect) => (
                  <div className="aspect-row aspect-row--minor" key={aspect.id}>
                    <span
                      className="aspect-row__sym"
                      style={{ '--swatch': ASPECT_COLOR[aspect.id] } as React.CSSProperties}
                    >
                      {aspect.symbol}
                    </span>
                    <span>
                      <span className="aspect-row__name">{aspect.name}</span>
                      <span className="aspect-row__kind">Minor · 可关闭</span>
                    </span>
                    <span className="aspect-row__num">{aspect.angle}°</span>
                    <span className="aspect-row__num">±{aspect.orb}°</span>
                    <span className="aspect-row__nat" data-nat={aspect.nature}>
                      {ASPECT_NATURE_CN[aspect.nature]}
                    </span>
                  </div>
                ))}
              </div>

              <div className="split" style={{ marginTop: '1.8rem' }}>
                <article className="note">
                  <h3>容许度可调</h3>
                  <p>
                    默认容许度来自主流占星实践：合相与对分 ±8°，六合 ±6°，
                    刑相与拱相 ±7°。内核提供三档预设，也可以逐相位微调，
                    次要相位默认关闭 —— 打开后格局识别才会纳入 Yod 等结构。
                  </p>
                </article>
                <article className="note">
                  <h3>入相与分离</h3>
                  <p>
                    相位不是静止的标签。内核按相对角速度判断两个星体是在靠近还是远离：
                    行运与推运以本命点位为固定参照，同名星体也分别计算，
                    不把「行运太阳合本命太阳」与「行运太阳合本命月亮」混为一谈。
                  </p>
                </article>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
