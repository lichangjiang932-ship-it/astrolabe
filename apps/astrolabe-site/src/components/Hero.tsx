import { useMemo } from 'react';
import { computeNatalChart } from '@astrolabe/core';
import plateUrl from '../assets/celestial-plate.svg?url';
import { SkyWheel } from './SkyWheel';

/** 首页轮盘用的示例盘：北京 1990-05-15 12:00（当地钟表时间）。 */
export const SAMPLE_BIRTH = { date: '1990-05-15', time: '12:00', cityId: 'beijing' } as const;

export function Hero() {
  const chart = useMemo(() => computeNatalChart({ ...SAMPLE_BIRTH }), []);

  return (
    <section className="hero" id="top">
      <img className="hero__plate" src={plateUrl} alt="" aria-hidden="true" />

      <div className="shell hero__grid">
        <div className="hero__copy">
          <div className="hero__eyebrow">
            <span className="dot" aria-hidden="true" />
            <span className="kicker">Celestial Atlas · 离线西方占星排盘内核</span>
          </div>

          <h1 className="display hero__title">
            <span>星盘</span>
          </h1>
          <p className="hero__latin">Astrolabe</p>

          <p className="hero__lede">
            从出生时刻的天空，读出一个人运行的坐标。
            <br />
            十大星体、十二宫位与五种相位，全部在浏览器本地计算，
            点位与 <span className="mono">Swiss Ephemeris</span> 逐点校验。
          </p>

          <div className="hero__actions">
            <a className="btn btn--primary" href="#live">
              立即排盘
              <span aria-hidden="true">→</span>
            </a>
            <a className="btn btn--ghost" href="#engine">
              阅读内核
            </a>
            <a
              className="btn btn--ghost"
              href="https://lichangjiang932-ship-it.github.io/astrolabe/"
            >
              打开工作台
              <span aria-hidden="true">↗</span>
            </a>
          </div>

          <dl className="hero__meta">
            <div>
              <dt>Planets</dt>
              <dd>10</dd>
            </div>
            <div>
              <dt>Houses</dt>
              <dd>12</dd>
            </div>
            <div>
              <dt>Aspects</dt>
              <dd>5</dd>
            </div>
            <div>
              <dt>Systems</dt>
              <dd>4</dd>
            </div>
          </dl>
        </div>

        <div className="hero__wheel">
          <div className="hero__orbit" aria-hidden="true" />
          <SkyWheel chart={chart} className="hero__chart" title="示例本命盘：北京 1990-05-15 12:00" />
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
