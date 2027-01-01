import { useEffect, useRef, useState } from 'react';
import { MODES, type Mode } from './workspace';

/**
 * 顶栏：品牌、模式切换、工具按钮。
 * 与天体结构图谱站共用设计系统的 .ab-bar / .ab-seg / .ab-btn，两站是同一套外壳。
 */
export function AppBar({ mode, onMode, light, onToggleTheme, printable }: {
  mode: Mode;
  onMode: (mode: Mode) => void;
  light: boolean;
  onToggleTheme: () => void;
  printable: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  // 滚动后给顶栏加实底与柔影（设计系统 .ab-bar[data-scrolled='true']）
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
    <header className="ab-bar" data-scrolled={scrolled}>
      <div className="ab-bar__inner">
        <a className="ab-brand" href="#top">
          <svg viewBox="0 0 40 40" className="ab-brand__mark" fill="none" aria-hidden="true">
            <circle cx="20" cy="20" r="18.5" />
            <ellipse cx="20" cy="20" rx="16" ry="7" transform="rotate(-38 20 20)" />
            <path d="M20 13v14m-7-7h14" />
            <circle cx="30.6" cy="10.8" r="1.7" fill="currentColor" stroke="none" />
          </svg>
          <span><strong>ASTROLABE</strong><small>星盘工作室</small></span>
        </a>

        <div className="ab-bar__center">
          <div className="ab-seg" role="group" aria-label="排盘模式">
            {MODES.map((item) => (
              <button key={item.id} type="button" aria-pressed={mode === item.id} title={item.hint} onClick={() => onMode(item.id)}>
                <span className="ab-seg__mark" aria-hidden="true">{item.mark}</span>
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="ab-bar__actions">
          <button type="button" className="ab-btn" onClick={copyLink} aria-live="polite" aria-label="复制分享链接">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {copied
                ? <path d="M5 12.5l4.5 4.5L19 7.5" />
                : <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>}
            </svg>
            <span className="ab-btn__label">{copied ? '已复制' : '分享链接'}</span>
          </button>
          <button type="button" className="ab-btn" onClick={onToggleTheme} aria-label={light ? '切换到星夜主题' : '切换到晨曦主题'}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {light
                ? <path d="M20.4 15.3A8 8 0 0 1 8.7 3.6 8.5 8.5 0 1 0 20.4 15.3Z" />
                : <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></>}
            </svg>
            <span className="ab-btn__label">{light ? '星夜' : '晨曦'}</span>
          </button>
          <button type="button" className="ab-btn" disabled={!printable} onClick={() => window.print()} aria-label="打印报告">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM16 11h2" /></svg>
            <span className="ab-btn__label">打印报告</span>
          </button>
        </div>
      </div>
    </header>
  );
}
