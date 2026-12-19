import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  formatDegree,
  formatUtcOffset,
  REFERENCE_SOURCE,
  SIGNS,
  signOf,
  verifyKernel,
  type KernelVerification,
  type NatalChart,
} from '@astrolabe/core';
import { HOUSE_LABELS } from './workspace';

/** 角秒读数：小于 10″ 时多留一位小数。 */
function arcText(value: number): string {
  return value >= 10 ? value.toFixed(1) : value.toFixed(2);
}

function positionText(longitude: number): string {
  return `${SIGNS[signOf(longitude)].name} ${formatDegree(longitude)}`;
}

/**
 * 「核对」页签：把精度从一句说明变成当场可验证的数。
 * 基准值在构建期由 sweph 算好，这里用当前浏览器里的同一份内核重算全部样本。
 */
export function VerifyPanel({ chart, nodeType }: { chart?: NatalChart; nodeType: 'mean' | 'true' }) {
  const [result, setResult] = useState<KernelVerification>();
  const [error, setError] = useState<string>();
  const [running, setRunning] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const run = useCallback(() => {
    setRunning(true);
    window.clearTimeout(timer.current);
    // 先让「核对中」画出来，再做全部样本的重算。
    timer.current = window.setTimeout(() => {
      try {
        setResult(verifyKernel());
        setError(undefined);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : String(cause));
      } finally {
        setRunning(false);
      }
    }, 30);
  }, []);

  useEffect(() => {
    run();
    return () => window.clearTimeout(timer.current);
  }, [run]);

  const status = error
    ? `自检未能完成：${error}`
    : running
      ? '正在用当前内核重算全部样本…'
      : result
        ? result.passed
          ? `全部通过 · ${result.samples} 组样本 · 最大偏差 ${arcText(result.maxArcseconds)}″`
          : '存在超出阈值的项目'
        : '尚未核对';

  return (
    <section className="app__verify">
      <header className="app__verify-head">
        <p className="app__expert-kicker">KERNEL CHECK <span>/ 内核自检</span></p>
        <h3>与 Swiss Ephemeris 逐点对照</h3>
        <p className="app__note">
          基准值由 {REFERENCE_SOURCE} 在构建期算好并随内核发布；这里用当前浏览器里的同一份内核重算全部样本，取每个项目的最大偏差。
        </p>
      </header>

      <div className="app__verify-bar" data-state={result ? (result.passed ? 'ok' : 'fail') : 'idle'}>
        <span className="ab-status" role="status">
          <i className={result?.passed ? 'ab-dot ab-dot--ok' : 'ab-dot'} />
          {status}
        </span>
        <button type="button" className="app__toggle" onClick={run} disabled={running}>重新核对</button>
      </div>

      {result ? (
        <ul className="app__verify-rows">
          {result.rows.map((row) => (
            <li
              key={row.key}
              className="app__verify-row"
              data-pass={row.passed}
              title={`偏差最大的样本：${row.worstLabel}`}
            >
              <span className="app__verify-name">{row.label}</span>
              <span className="app__verify-meter">
                <i style={{ '--ratio': Math.min(1, row.maxArcseconds / row.thresholdArcseconds) } as CSSProperties} />
              </span>
              <span className="app__verify-value">{arcText(row.maxArcseconds)}″</span>
              <span className="app__verify-limit">/ {row.thresholdArcseconds}″</span>
            </li>
          ))}
        </ul>
      ) : null}

      <p className="app__note">
        阈值：十星与交点 72″（0.02°），四轴、宫头与地方恒星时 36″（0.01°），真黄赤交角 1″。恒星时与上升点的角秒级差异主要来自 sweph 使用 UT1，而本内核按 UTC ≈ UT1 处理。
      </p>

      {chart ? (
        <section className="app__insight-section">
          <h3 className="app__section-title">本盘换算明细</h3>
          <dl className="app__verify-facts">
            <div>
              <dt>出生时刻（当地钟表）</dt>
              <dd>{chart.birth.input.date} {chart.birth.input.time}</dd>
            </div>
            <div>
              <dt>时区偏移</dt>
              <dd>{formatUtcOffset(chart.birth.offsetSeconds)}{chart.birth.daylightSaving ? ' · 夏令时' : ''}</dd>
            </div>
            <div>
              <dt>换算 UTC</dt>
              <dd>{chart.birth.utcDate.toISOString().slice(0, 19).replace('T', ' ')}</dd>
            </div>
            <div>
              <dt>儒略日（TT）</dt>
              <dd>{chart.julianDay.toFixed(5)}</dd>
            </div>
            <div>
              <dt>地方恒星时 RAMC</dt>
              <dd>{chart.ramc.toFixed(4)}°</dd>
            </div>
            <div>
              <dt>真黄赤交角</dt>
              <dd>{chart.obliquity.toFixed(6)}°</dd>
            </div>
            <div>
              <dt>宫位制 / 交点</dt>
              <dd>{HOUSE_LABELS[chart.houseSystem]} · {nodeType === 'true' ? '真交点' : '平交点'}</dd>
            </div>
            <div>
              <dt>上升点 ASC</dt>
              <dd>{positionText(chart.angles.ascendant)}</dd>
            </div>
            <div>
              <dt>天顶 MC</dt>
              <dd>{positionText(chart.angles.midheaven)}</dd>
            </div>
          </dl>
        </section>
      ) : null}
    </section>
  );
}
