import { SHICHEN, WUXING_COLOR, shichenAngle, type Shichen } from '../site/shichen';

export interface ShichenDialProps {
  value: string;
  onChange: (id: string) => void;
}

/**
 * 十二时辰盘。
 *
 * 外环按 24 小时切成十二格，每格一个时辰，以地支命名、按地支五行着色；
 * 中央显示选中时辰的时刻名、生肖、方位与区间。
 */
export function ShichenDial({ value, onChange }: ShichenDialProps) {
  const cx = 130;
  const cy = 130;
  const rOuter = 118;
  const rInner = 86;
  const rGlyph = 102;

  /** 以 12 点方向为 0°，顺时针为正（与真实钟表一致）。 */
  const at = (angleDeg: number, radius: number) => {
    const a = (angleDeg * Math.PI) / 180;
    return { x: cx + Math.sin(a) * radius, y: cy - Math.cos(a) * radius };
  };

  const sector = (a0: number, a1: number) => {
    const span = ((a1 - a0) % 360 + 360) % 360;
    const large = span > 180 ? 1 : 0;
    const p0 = at(a0, rOuter);
    const p1 = at(a1, rOuter);
    const p2 = at(a1, rInner);
    const p3 = at(a0, rInner);
    const f = (n: number) => n.toFixed(2);
    return `M ${f(p0.x)} ${f(p0.y)} A ${rOuter} ${rOuter} 0 ${large} 1 ${f(p1.x)} ${f(p1.y)} L ${f(p2.x)} ${f(p2.y)} A ${rInner} ${rInner} 0 ${large} 0 ${f(p3.x)} ${f(p3.y)} Z`;
  };

  const selected = SHICHEN.find((item) => item.id === value) ?? SHICHEN[0];

  return (
    <div className="shichen">
      <div className="shichen__dial">
        <svg viewBox="0 0 260 260" role="group" aria-label="选择出生时辰">
          <defs>
            <radialGradient id="shichen-core" cx="50%" cy="42%" r="62%">
              <stop offset="0" stopColor="#141b26" />
              <stop offset="1" stopColor="#070a10" />
            </radialGradient>
          </defs>

          <circle cx={cx} cy={cy} r={rOuter} fill="none" stroke="rgba(255,255,255,0.08)" />
          <circle cx={cx} cy={cy} r={rInner} fill="url(#shichen-core)" />

          {/* 夜昼分界：子至辰为夜，巳至戌为昼 */}
          <g opacity="0.5">
            <path
              d={sector(shichenAngle(SHICHEN[0]) - 15, shichenAngle(SHICHEN[4]) + 15)}
              fill="#0a1424"
              fillOpacity="0.55"
            />
          </g>

          {SHICHEN.map((item) => {
            const angle = shichenAngle(item);
            const isOn = item.id === selected.id;
            const color = WUXING_COLOR[item.wuxing];
            const glyphPos = at(angle, rGlyph);
            return (
              <g
                key={item.id}
                className="shichen__seg"
                onClick={() => onChange(item.id)}
                role="button"
                tabIndex={0}
                aria-label={`${item.name} ${item.start} 至 ${item.end}`}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onChange(item.id);
                  }
                }}
              >
                <title>{`${item.name} ${item.start}–${item.end} · ${item.moment} · ${item.animal}`}</title>
                <path
                  d={sector(angle - 15, angle + 15)}
                  fill={color}
                  fillOpacity={isOn ? 0.32 : 0.08}
                  stroke={isOn ? color : 'rgba(255,255,255,0.08)'}
                  strokeWidth={isOn ? 1.2 : 0.5}
                />
                <text
                  x={glyphPos.x}
                  y={glyphPos.y}
                  fontSize="15"
                  fill={isOn ? color : 'rgba(232,226,240,0.55)'}
                  textAnchor="middle"
                  dominantBaseline="central"
                  style={{ fontFamily: 'var(--f-display)' }}
                >
                  {item.branch}
                </text>
              </g>
            );
          })}

          {/* 刻度 */}
          <g stroke="rgba(255,255,255,0.14)" strokeWidth="0.7">
            {Array.from({ length: 24 }, (_, i) => {
              const a = i * 15;
              const outer = at(a, rOuter + 5);
              const inner = at(a, rOuter + (i % 2 === 0 ? 11 : 8));
              return <line key={i} x1={inner.x} y1={inner.y} x2={outer.x} y2={outer.y} />;
            })}
          </g>

          <circle cx={cx} cy={cy} r={rInner - 1} fill="none" stroke="rgba(255,255,255,0.1)" />
        </svg>

        <div className="shichen__center">
          <div className="shichen__name">{selected.name}</div>
          <div className="shichen__moment">{selected.moment}</div>
          <div className="shichen__meta">
            <span>{selected.start} – {selected.end}</span>
            <span>{selected.animal} · {selected.wuxing} · {selected.direction}</span>
          </div>
        </div>
      </div>

      <ul className="shichen__list">
        {SHICHEN.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              className={`shichen__chip ${item.id === selected.id ? 'is-on' : ''}`}
              style={{ '--wuxing': WUXING_COLOR[item.wuxing] } as React.CSSProperties}
              onClick={() => onChange(item.id)}
            >
              <b>{item.branch}</b>
              <span>{item.start}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export type { Shichen };
