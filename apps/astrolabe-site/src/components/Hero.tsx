import { useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent as ReactPointerEvent } from 'react';
import { computeNatalChart } from '@astrolabe/core';
import plateUrl from '../assets/celestial-plate.svg?url';
import { SkyWheel } from './SkyWheel';

/** 首页轮盘用的示例盘：北京 1990-05-15 12:00（当地钟表时间）。 */
export const SAMPLE_BIRTH = { date: '1990-05-15', time: '12:00', cityId: 'beijing' } as const;

const TITLE_CHARS = ['星', '盘'] as const;
const META = [
  { label: 'Planets', value: 10 },
  { label: 'Houses', value: 12 },
  { label: 'Aspects', value: 5 },
  { label: 'Systems', value: 4 },
] as const;

/** 首屏数字：进入视口后从 0 滚到目标值；减弱动效下直接显示终值。 */
function CountUp({ to, delay = 0 }: { to: number; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [startFromZero] = useState(
    () => typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    const el = ref.current;
    if (!el || !startFromZero) return;

    let raf = 0;
    let begin = 0;
    const duration = 1300;
    const run = (now: number) => {
      if (!begin) begin = now + delay;
      const t = Math.min(1, Math.max(0, (now - begin) / duration));
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = String(Math.round(eased * to));
      if (t < 1) raf = window.requestAnimationFrame(run);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          el.textContent = '0';
          raf = window.requestAnimationFrame(run);
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(raf);
    };
  }, [to, delay, startFromZero]);

  return <span ref={ref}>{startFromZero ? 0 : to}</span>;
}

export function Hero() {
  const chart = useMemo(() => computeNatalChart({ ...SAMPLE_BIRTH }), []);
  const stageRef = useRef<HTMLDivElement>(null);

  /** 轮盘随光标轻微 3D 倾斜：最多 ±8°，触屏或减弱动效时不启用。 */
  const onTilt = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;
    const stage = stageRef.current;
    if (!stage || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = stage.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    stage.style.setProperty('--tilt-y', `${(nx * 9).toFixed(2)}deg`);
    stage.style.setProperty('--tilt-x', `${(-ny * 7).toFixed(2)}deg`);
  };

  const onTiltEnd = () => {
    const stage = stageRef.current;
    if (!stage) return;
    stage.style.removeProperty('--tilt-x');
    stage.style.removeProperty('--tilt-y');
  };

  return (
    <section className="hero" id="top">
      <img className="hero__plate" src={plateUrl} alt="" aria-hidden="true" />

      <div className="shell hero__grid">
        <div className="hero__copy">
          <div className="hero__eyebrow">
            <span className="dot" aria-hidden="true" />
            <span className="kicker">Celestial Atlas · 离线西方占星排盘内核</span>
          </div>

          <h1 className="display hero__title" aria-label="星盘">
            {TITLE_CHARS.map((char, index) => (
              <span
                key={char}
                className="hero__char"
                aria-hidden="true"
                style={{ '--i': index } as CSSProperties}
              >
                {char}
              </span>
            ))}
          </h1>
          <p className="hero__latin">Astrolabe</p>

          <p className="hero__lede">
            从出生时刻的天空，读出一个人运行的坐标。
            <br />
            十大星体、十二宫位与五种相位，全部在浏览器本地计算，
            点位与 <span className="mono">Swiss Ephemeris</span> 逐点校验。
          </p>

          <div className="hero__actions">
            <a className="ab-btn ab-btn--gold" href="#live" data-magnetic>
              立即排盘
              <span aria-hidden="true">→</span>
            </a>
            <a className="ab-btn" href="#engine" data-magnetic>
              阅读内核
            </a>
          </div>

          <dl className="hero__meta">
            {META.map((item, index) => (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd>
                  <CountUp to={item.value} delay={260 + index * 110} />
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="hero__wheel">
          <div
            className="hero__stage"
            ref={stageRef}
            onPointerMove={onTilt}
            onPointerLeave={onTiltEnd}
          >
            <div className="hero__orbit" aria-hidden="true" />
            <div className="hero__halo" aria-hidden="true" />
            <SkyWheel chart={chart} className="hero__chart" title="示例本命盘：北京 1990-05-15 12:00" />
          </div>
          <p className="hero__fig">
            <span>FIG. 01</span> · SKY MAP
          </p>
        </div>
      </div>

      <div className="shell">
        <p className="hero__scroll">
          <i aria-hidden="true" />
          Scroll · 向下阅读
        </p>
      </div>
    </section>
  );
}