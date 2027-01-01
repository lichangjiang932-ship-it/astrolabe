import { RELICS, VERDICT_META, type RelicDef } from '../site/content';

/** 极坐标 → 直角坐标（SVG 坐标，0° 指向右侧）。 */
function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  const rad = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

const round = (n: number) => Math.round(n * 100) / 100;

/* ------------------------------------------------------------------ */
/* A · 星盘仪器：母盘刻度 + 天球弧线 + 镂空星盘 + 照准仪                 */
/* ------------------------------------------------------------------ */

function AstrolabeArt() {
  const ticks = Array.from({ length: 72 }, (_, i) => {
    const deg = i * 5 - 90;
    const [x1, y1] = polar(100, 100, 84, deg);
    const [x2, y2] = polar(100, 100, i % 6 === 0 ? 77.5 : 82, deg);
    return { x1: round(x1), y1: round(y1), x2: round(x2), y2: round(y2), strong: i % 6 === 0 };
  });

  const eclipticTicks = Array.from({ length: 24 }, (_, i) => {
    const deg = i * 15;
    const [x1, y1] = polar(110, 90, 40, deg);
    const [x2, y2] = polar(110, 90, i % 2 === 0 ? 35 : 37.5, deg);
    return { x1: round(x1), y1: round(y1), x2: round(x2), y2: round(y2) };
  });

  const stars = [18, 74, 138, 214, 292].map((deg) => {
    const [x1, y1] = polar(110, 90, 40, deg);
    const [x2, y2] = polar(110, 90, 50, deg);
    return { x1: round(x1), y1: round(y1), x2: round(x2), y2: round(y2) };
  });

  return (
    <svg viewBox="0 0 200 200" role="img" aria-label="星盘仪器示意图">
      <defs>
        <clipPath id="clip-astro-plate">
          <circle cx="100" cy="100" r="73" />
        </clipPath>
      </defs>

      {/* 母盘外圈与刻度 */}
      <circle cx="100" cy="100" r="90" />
      <circle cx="100" cy="100" r="84" opacity="0.5" />
      <circle cx="100" cy="100" r="73" opacity="0.5" />
      {ticks.map((t, i) => (
        <line
          key={i}
          x1={t.x1}
          y1={t.y1}
          x2={t.x2}
          y2={t.y2}
          strokeWidth={t.strong ? 1 : 0.5}
          opacity={t.strong ? 0.85 : 0.45}
        />
      ))}

      {/* 盘面：地平线、等高圈、回归线 */}
      <g clipPath="url(#clip-astro-plate)" opacity="0.5">
        {[118, 140, 162, 184].map((r) => (
          <circle key={r} cx="100" cy="170" r={r} strokeWidth="0.6" fill="none" />
        ))}
        <line x1="20" y1="106" x2="180" y2="106" strokeWidth="0.8" />
        <circle cx="100" cy="100" r="58" strokeWidth="0.5" fill="none" opacity="0.6" />
        <circle cx="100" cy="100" r="44" strokeWidth="0.5" fill="none" opacity="0.6" />
      </g>
      <circle cx="100" cy="66" r="1.6" fill="currentColor" stroke="none" opacity="0.9" />

      {/* 镂空星盘（rete）：偏心的黄道环与恒星的尖齿 */}
      <circle cx="110" cy="90" r="40" strokeWidth="1.2" />
      {eclipticTicks.map((t, i) => (
        <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} strokeWidth="0.6" opacity="0.6" />
      ))}
      {stars.map((s, i) => (
        <g key={i}>
          <line x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} strokeWidth="0.8" opacity="0.75" />
          <circle cx={s.x2} cy={s.y2} r="1.5" fill="currentColor" stroke="none" />
        </g>
      ))}

      {/* 照准仪 */}
      <g transform="rotate(-32 100 100)">
        <rect x="16" y="96.6" width="168" height="6.8" rx="3.4" strokeWidth="1" opacity="0.95" />
        <line x1="34" y1="96.6" x2="34" y2="103.4" strokeWidth="0.8" opacity="0.7" />
        <line x1="166" y1="96.6" x2="166" y2="103.4" strokeWidth="0.8" opacity="0.7" />
      </g>
      <circle cx="100" cy="100" r="3.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* B · 式盘：方形地盘（十二辰 + 四维）与可旋转的圆形天盘（北斗）          */
/* ------------------------------------------------------------------ */

function ShipanArt() {
  return (
    <svg viewBox="0 0 200 200" role="img" aria-label="汉代式盘示意图">
      {/* 地盘：天圆地方 */}
      <rect x="22" y="22" width="156" height="156" strokeWidth="1.2" />
      <rect x="31" y="31" width="138" height="138" strokeWidth="0.6" opacity="0.5" />
      <line x1="100" y1="31" x2="100" y2="169" strokeWidth="0.5" opacity="0.22" strokeDasharray="2 4" />
      <line x1="31" y1="100" x2="169" y2="100" strokeWidth="0.5" opacity="0.22" strokeDasharray="2 4" />

      {/* 四维（后天八卦方位，上南下北） */}
      <g className="art-glyph art-glyph--soft" fontSize="9">
        <text x="44" y="50" textAnchor="middle">艮</text>
        <text x="156" y="50" textAnchor="middle">乾</text>
        <text x="44" y="158" textAnchor="middle">巽</text>
        <text x="156" y="158" textAnchor="middle">坤</text>
      </g>

      {/* 四正：落在天盘之外 */}
      <g className="art-glyph" fontSize="10.5">
        <text x="100" y="42" textAnchor="middle">午</text>
        <text x="100" y="165" textAnchor="middle">子</text>
        <text x="41" y="104" textAnchor="middle">卯</text>
        <text x="159" y="104" textAnchor="middle">酉</text>
      </g>

      {/* 天盘：可旋转 */}
      <circle cx="100" cy="100" r="56" strokeWidth="0.6" opacity="0.35" strokeDasharray="2 4" />
      <circle cx="100" cy="100" r="50" strokeWidth="1.3" fill="rgba(13,11,8,0.58)" />
      <circle cx="100" cy="100" r="44.5" strokeWidth="0.5" opacity="0.5" fill="none" />

      {Array.from({ length: 12 }, (_, i) => {
        const deg = i * 30;
        const [x1, y1] = polar(100, 100, 44.5, deg);
        const [x2, y2] = polar(100, 100, 50, deg);
        return (
          <line
            key={i}
            x1={round(x1)}
            y1={round(y1)}
            x2={round(x2)}
            y2={round(y2)}
            strokeWidth="0.7"
            opacity="0.65"
          />
        );
      })}

      {/* 北斗七星 */}
      <polyline
        points="92,89 99,86 107,89 111,96 109,105 102,109 95,103"
        fill="none"
        strokeWidth="0.9"
        opacity="0.8"
      />
      {[
        [92, 89],
        [99, 86],
        [107, 89],
        [111, 96],
        [109, 105],
        [102, 109],
        [95, 103],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i === 0 ? 2 : 1.5} fill="currentColor" stroke="none" />
      ))}
      <circle cx="100" cy="100" r="1.2" fill="currentColor" stroke="none" opacity="0.6" />

      {/* 旋转的方向：贴着天盘外缘的一小段弧 */}
      <path d="M119.8 45.5 A58 58 0 0 1 152.6 75.5" fill="none" strokeWidth="0.9" opacity="0.75" />
      <polygon points="155.2,80.4 148,73.3 153.8,70.5" fill="currentColor" stroke="none" opacity="0.85" />
      <text
        x="131"
        y="43"
        fontSize="8.5"
        className="art-glyph art-glyph--soft"
        textAnchor="middle"
      >
        旋
      </text>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* C · 七政四余：二十八宿刻度环上，七颗实曜与四颗虚曜                    */
/* ------------------------------------------------------------------ */

function QizhengArt() {
  const real = ['日', '月', '火', '水', '木', '金', '土'];
  const virtual = ['罗', '计', '孛', '炁'];
  const all = [...real, ...virtual];

  return (
    <svg viewBox="0 0 200 200" role="img" aria-label="七政四余十一曜示意图">
      <circle cx="100" cy="100" r="86" strokeWidth="0.6" opacity="0.35" strokeDasharray="2 4" />
      <circle cx="100" cy="100" r="80" strokeWidth="0.5" opacity="0.28" />
      {Array.from({ length: 28 }, (_, i) => {
        const deg = (i * 360) / 28 - 90;
        const [x1, y1] = polar(100, 100, 80, deg);
        const [x2, y2] = polar(100, 100, 86, deg);
        return (
          <line
            key={i}
            x1={round(x1)}
            y1={round(y1)}
            x2={round(x2)}
            y2={round(y2)}
            strokeWidth="0.6"
            opacity="0.45"
          />
        );
      })}

      <circle cx="100" cy="100" r="29" strokeWidth="0.9" opacity="0.7" />
      <text x="100" y="98" className="art-display" fontSize="11" letterSpacing="0.4" textAnchor="middle">
        十一曜
      </text>
      <text x="100" y="112.5" className="art-mono" fontSize="6.4" textAnchor="middle" opacity="0.6">
        7 + 4
      </text>

      {all.map((name, i) => {
        const deg = (i * 360) / all.length - 90;
        const [x, y] = polar(100, 100, 62, deg);
        const isReal = i < real.length;
        return (
          <g key={name}>
            <circle
              cx={round(x)}
              cy={round(y)}
              r="9.5"
              strokeWidth="0.9"
              fill={isReal ? 'currentColor' : 'none'}
              fillOpacity={isReal ? 0.14 : 0}
              strokeDasharray={isReal ? undefined : '2 2.6'}
              opacity={isReal ? 0.95 : 0.6}
            />
            <text
              x={round(x)}
              y={round(y + 0.5)}
              className="art-glyph"
              fontSize="10"
              textAnchor="middle"
              dominantBaseline="central"
              opacity={isReal ? 0.95 : 0.62}
            >
              {name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* D · 紫微斗数：4 × 4 宫格，外圈十二宫，中央安命                        */
/* ------------------------------------------------------------------ */

const ZIWEI_PALACES: [string, number, number][] = [
  ['命宫', 37, 163],
  ['兄弟', 79, 163],
  ['夫妻', 121, 163],
  ['子女', 163, 163],
  ['财帛', 163, 121],
  ['疾厄', 163, 79],
  ['迁移', 163, 37],
  ['仆役', 121, 37],
  ['官禄', 79, 37],
  ['田宅', 37, 37],
  ['福德', 37, 79],
  ['父母', 37, 121],
];

function ZiweiArt() {
  const lines = [58, 100, 142];
  return (
    <svg viewBox="0 0 200 200" role="img" aria-label="紫微斗数十二宫方格示意图">
      <rect x="16" y="16" width="168" height="168" strokeWidth="1.2" />
      {lines.map((v) => (
        <g key={v}>
          <line x1={v} y1="16" x2={v} y2="58" strokeWidth="0.7" opacity="0.6" />
          <line x1={v} y1="142" x2={v} y2="184" strokeWidth="0.7" opacity="0.6" />
          <line x1="16" y1={v} x2="58" y2={v} strokeWidth="0.7" opacity="0.6" />
          <line x1="142" y1={v} x2="184" y2={v} strokeWidth="0.7" opacity="0.6" />
        </g>
      ))}
      {/* 中宫 */}
      <rect x="58" y="58" width="84" height="84" fill="currentColor" fillOpacity="0.05" strokeWidth="0.9" />
      <text x="100" y="96" className="art-display" fontSize="16" textAnchor="middle">
        紫微
      </text>
      <text x="100" y="112" className="art-mono" fontSize="6.4" textAnchor="middle" opacity="0.62">
        十二宫 · 十四主星
      </text>

      {/* 命宫高亮 */}
      <rect x="16.5" y="142.5" width="41" height="41" fill="currentColor" fillOpacity="0.12" stroke="none" />

      {ZIWEI_PALACES.map(([name, x, y], i) => (
        <text
          key={name}
          x={x}
          y={y}
          className="art-glyph"
          fontSize="9"
          textAnchor="middle"
          dominantBaseline="central"
          opacity={i === 0 ? 1 : 0.72}
        >
          {name}
        </text>
      ))}

      {/* 四角辅星点 */}
      {[
        [26, 26],
        [174, 26],
        [26, 174],
        [174, 174],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.4" fill="currentColor" stroke="none" opacity="0.55" />
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* E · 全天星图：赤道、黄道、恒显圈、二十八宿宿度线与银河                */
/* ------------------------------------------------------------------ */

const STAR_FIELD = (() => {
  const out: { x: number; y: number; r: number }[] = [];
  const n = 84;
  for (let i = 0; i < n; i += 1) {
    const angle = i * 2.399963;
    const radius = Math.sqrt((i + 0.6) / n) * 80;
    out.push({
      x: round(100 + radius * Math.cos(angle)),
      y: round(100 + radius * Math.sin(angle)),
      r: i % 6 === 0 ? 1.5 : 0.95,
    });
  }
  return out;
})();

function StarmapArt() {
  return (
    <svg viewBox="0 0 200 200" role="img" aria-label="全天星图示意图">
      <circle cx="100" cy="100" r="88" strokeWidth="1.2" />
      <circle cx="100" cy="100" r="84" strokeWidth="0.5" opacity="0.4" />
      <circle cx="100" cy="100" r="54" strokeWidth="0.8" opacity="0.6" />
      <circle cx="100" cy="100" r="17" strokeWidth="0.8" opacity="0.6" />

      {/* 二十八宿宿度线 */}
      {Array.from({ length: 28 }, (_, i) => {
        const deg = (i * 360) / 28 - 90;
        const [x1, y1] = polar(100, 100, 17, deg);
        const [x2, y2] = polar(100, 100, 84, deg);
        return (
          <line
            key={i}
            x1={round(x1)}
            y1={round(y1)}
            x2={round(x2)}
            y2={round(y2)}
            strokeWidth="0.45"
            opacity="0.2"
          />
        );
      })}

      {/* 黄道：与赤道斜交 */}
      <circle cx="113" cy="93" r="54" strokeWidth="0.9" opacity="0.8" />

      {/* 银河 */}
      <path d="M16 131 C 58 96, 98 122, 184 71" fill="none" strokeWidth="0.7" opacity="0.45" />
      <path d="M12 121 C 56 86, 102 112, 188 62" fill="none" strokeWidth="0.5" opacity="0.28" />

      {/* 恒星 */}
      {STAR_FIELD.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="currentColor" stroke="none" opacity="0.68" />
      ))}

      {/* 北极 */}
      <path d="M95 100 h10 M100 95 v10" strokeWidth="0.7" opacity="0.75" />
      <circle cx="100" cy="100" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

const ART: Record<RelicDef['id'], () => React.ReactElement> = {
  astrolabe: AstrolabeArt,
  shipan: ShipanArt,
  qizheng: QizhengArt,
  ziwei: ZiweiArt,
  starmap: StarmapArt,
};

const FIG: Record<RelicDef['id'], string> = {
  astrolabe: 'FIG. 02-A',
  shipan: 'FIG. 02-B',
  qizheng: 'FIG. 02-C',
  ziwei: 'FIG. 02-D',
  starmap: 'FIG. 02-E',
};

/** 04 古盘 —— 五件标本：星盘仪器、汉代式盘、七政四余、紫微斗数、唐宋星图。 */
export function AncientSection() {
  return (
    <section className="sec sec--ancient" id="ancient">
      <div className="shell sec__grid">
        <div className="sec__rail">
          <span className="sec__num">04</span>
        </div>

        <div className="sec__main">
          <header className="sec__head" data-reveal>
            <p className="kicker">Ancient Charts · Five Specimens</p>
            <h2 className="display sec__title">古人的盘，长什么样</h2>
            <p className="lede sec__lede">
              在「星盘」这个词里，混着三样不同的东西：一台测天的仪器、一套占地支的盘、一张记命格的纸。
              五件标本，各归其位——连同它们各自最容易被说错的那一句。
            </p>
          </header>

          <div className="relics">
            {RELICS.map((relic, index) => {
              const Art = ART[relic.id];
              const verdict = VERDICT_META[relic.check.verdict];
              return (
                <article
                  className="relic"
                  key={relic.id}
                  data-flip={index % 2 === 1 ? 'true' : 'false'}
                  data-reveal
                  data-spot
                  style={{ '--d': `${Math.min(index, 4) * 70}ms` } as React.CSSProperties}
                >
                  <div className="relic__art">
                    <Art />
                    <span className="relic__fig">{FIG[relic.id]}</span>
                  </div>

                  <div className="relic__copy">
                    <p className="relic__tag">
                      {relic.tag}
                      <em>{relic.era}</em>
                    </p>
                    <h3 className="relic__name">
                      {relic.name}
                      <em>{relic.latin}</em>
                    </h3>
                    <p className="relic__lead">{relic.lead}</p>

                    {relic.body.map((paragraph) => (
                      <p className="relic__text" key={paragraph.slice(0, 16)}>
                        {paragraph}
                      </p>
                    ))}

                    <dl className="relic__facts">
                      {relic.facts.map((fact) => (
                        <div key={fact.k}>
                          <dt>{fact.k}</dt>
                          <dd>{fact.v}</dd>
                        </div>
                      ))}
                    </dl>

                    <p className="relic__check" data-verdict={relic.check.verdict}>
                      <span className="vchip" data-verdict={relic.check.verdict}>
                        {verdict.label}
                        <i>{verdict.en}</i>
                      </span>
                      {relic.check.text}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>

          <p className="lede" style={{ marginTop: '1.8rem' }} data-reveal>
            把五件标本并排看，会发现它们回答的其实是同一个问题：<em>此刻的天空，怎样被记成一张读得懂的图。</em>
            区别只在于——用的是黄道还是二十八宿，排的是星体坐标还是时间符号。
          </p>
        </div>
      </div>
    </section>
  );
}
