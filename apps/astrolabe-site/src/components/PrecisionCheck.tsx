import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { REFERENCE_SOURCE, verifyKernel, type KernelVerification } from '@astrolabe/core';

/** 角秒读数：小于 10″ 时多留一位小数。 */
function arcText(value: number): string {
  return value >= 10 ? value.toFixed(1) : value.toFixed(2);
}

type State = 'idle' | 'running' | 'done' | 'error';

/**
 * 浏览器内实时自检：章节滚进视口时自动重算一次，之后可以手动重跑。
 * 基准值在构建期由 sweph 算好并随内核发布，这里用的是访问者设备上的同一份内核。
 */
export function PrecisionCheck() {
  const root = useRef<HTMLDivElement>(null);
  const [result, setResult] = useState<KernelVerification>();
  const [state, setState] = useState<State>('idle');
  const [error, setError] = useState('');

  const run = useCallback(() => {
    setState('running');
    window.setTimeout(() => {
      try {
        setResult(verifyKernel());
        setState('done');
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : String(cause));
        setState('error');
      }
    }, 30);
  }, []);

  useEffect(() => {
    const node = root.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        run();
      },
      { rootMargin: '0px 0px -25% 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [run]);

  const status = state === 'error'
    ? `自检未能完成：${error}`
    : state === 'running'
      ? '正在用当前设备上的内核重算全部样本…'
      : state === 'done' && result
        ? result.passed
          ? `全部通过 · ${result.samples} 组样本 · 最大偏差 ${arcText(result.maxArcseconds)}″`
          : '存在超出阈值的项目'
        : '滚到这里或点击按钮后开始核对';

  return (
    <div className="pcheck" ref={root} data-reveal>
      <div className="pcheck__head">
        <div>
          <p className="kicker">Live check · 浏览器内实时自检</p>
          <h3>在你的浏览器里重算一遍</h3>
          <p className="pcheck__note">
            基准值由 {REFERENCE_SOURCE} 算好并随内核发布；这里用你设备上的同一份内核重算全部样本，
            取每个项目的最大偏差，与阈值逐项比较。
          </p>
        </div>
        <button type="button" className="ab-btn" onClick={run} disabled={state === 'running'}>
          {state === 'running' ? '核对中…' : state === 'done' ? '重新核对' : '开始核对'}
        </button>
      </div>

      <p className="pcheck__status" role="status" data-state={state}>
        <i aria-hidden="true" />
        {status}
      </p>

      {result ? (
        <ul className="pcheck__rows">
          {result.rows.map((row) => (
            <li
              key={row.key}
              className="pcheck__row"
              data-pass={row.passed}
              title={`偏差最大的样本：${row.worstLabel}`}
            >
              <span className="pcheck__name">{row.label}</span>
              <span className="pcheck__meter">
                <i style={{ '--ratio': Math.min(1, row.maxArcseconds / row.thresholdArcseconds) } as CSSProperties} />
              </span>
              <span className="pcheck__value">{arcText(row.maxArcseconds)}″</span>
              <span className="pcheck__limit">/ {row.thresholdArcseconds}″</span>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
