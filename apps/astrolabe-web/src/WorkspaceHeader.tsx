import { useEffect, useRef, useState } from 'react';

export function WorkspaceHeader({ light, onToggleTheme, printable }: {
  light: boolean;
  onToggleTheme: () => void;
  printable: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copyLink = async () => {
    const url = window.location.href;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt('复制链接', url);
    }
  };

  return (
    <header className="app__header">
      <div className="app__topbar">
        <div className="app__brand">
          <svg viewBox="0 0 40 40" className="app__brand-mark" fill="none" aria-hidden="true">
            <circle cx="20" cy="20" r="18.5" />
            <ellipse cx="20" cy="20" rx="16" ry="7" transform="rotate(-38 20 20)" />
            <path d="M20 13v14m-7-7h14" />
            <circle cx="30.6" cy="10.8" r="1.7" fill="currentColor" stroke="none" />
          </svg>
          <span><strong>ASTROLABE</strong><small>星盘工作室</small></span>
        </div>
        <div className="app__header-actions">
          <button type="button" className="app__utility app__utility--share" onClick={copyLink} aria-live="polite">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {copied
                ? <path d="M5 12.5l4.5 4.5L19 7.5" />
                : <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>}
            </svg>
            {copied ? '已复制' : '分享链接'}
          </button>
          <button type="button" className="app__utility" onClick={onToggleTheme}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {light ? <path d="M20.4 15.3A8 8 0 0 1 8.7 3.6 8.5 8.5 0 1 0 20.4 15.3Z" /> : <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></>}
            </svg>
            {light ? '星夜' : '晨曦'}
          </button>
          <button type="button" className="app__utility" disabled={!printable} onClick={() => window.print()}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM16 11h2" /></svg>
            打印报告
          </button>
        </div>
      </div>
      <div className="app__hero">
        <div className="app__hero-copy">
          <p className="app__eyebrow"><span /> CELESTIAL ATLAS <b> / </b> 西洋占星</p>
          <h1>星盘<span>工作台</span></h1>
          <p className="app__hero-description">从出生时刻的天空出发，沿着行星、宫位与相位，读出一张盘的结构。</p>
          <div className="app__hero-actions">
            <a href="#chart-result" className="app__hero-link">探索星盘 <span aria-hidden="true">↘</span></a>
            <a href="atlas/" className="app__hero-link app__hero-link--ghost">天体结构图谱 <span aria-hidden="true">→</span></a>
            <span className="app__hero-status"><i /> 本地历算 · 无需登录</span>
          </div>
          <p className="app__hero-facts" aria-label="盘面规模">
            <span><b>10</b> 星体</span>
            <span><b>12</b> 宫位</span>
            <span><b>4</b> 宫位制</span>
            <span><b>0.02°</b> 黄经对照阈值</span>
          </p>
        </div>
        <div className="app__hero-art" aria-hidden="true" />
        <p className="app__hero-plate" aria-hidden="true">FIG. 01 <span>·</span> RINGED PLANET</p>
      </div>
    </header>
  );
}