import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

export interface ChartPreviewProps {
  open: boolean;
  onClose: () => void;
  /** 预览内容（通常是放大的盘面） */
  children: ReactNode;
  /** 顶部标题 */
  title?: string;
  /** 右上角额外操作 */
  actions?: ReactNode;
  className?: string;
}

/** 无边框的视口级预览；支持浏览器原生全屏时，可继续隐藏浏览器界面。 */
export function ChartPreview({
  open,
  onClose,
  children,
  title,
  actions,
  className,
}: ChartPreviewProps) {
  const previewRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const onCloseRef = useRef(onClose);
  const [fullscreen, setFullscreen] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const preview = previewRef.current;
    const trigger = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const syncFullscreen = () => setFullscreen(document.fullscreenElement === preview);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current();
      } else if (event.key === 'Tab') {
        const controls = Array.from(preview?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), [tabindex="0"]',
        ) ?? []);
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (!first || !last) return;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('fullscreenchange', syncFullscreen);
    closeButtonRef.current?.focus();

    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('fullscreenchange', syncFullscreen);
      if (preview && document.fullscreenElement === preview) {
        void document.exitFullscreen().catch(() => {});
      }
      document.body.style.overflow = previousOverflow;
      trigger?.focus();
      setFullscreen(false);
      setNotice('');
    };
  }, [open]);

  if (!open || typeof document === 'undefined') return null;

  const toggleFullscreen = async () => {
    const preview = previewRef.current;
    if (!preview) return;
    try {
      if (document.fullscreenElement === preview) await document.exitFullscreen();
      else if (preview.requestFullscreen && document.fullscreenEnabled) await preview.requestFullscreen();
      else throw new Error('Fullscreen unavailable');
      setNotice('');
    } catch {
      setNotice('当前环境不支持系统全屏，已保留铺满视口的预览。');
    }
  };

  return createPortal(
    <div
      ref={previewRef}
      className={className ? `astro-preview ${className}` : 'astro-preview'}
      role="dialog"
      aria-modal="true"
      aria-label={title ?? '星盘大图预览'}
    >
      <div className="astro-preview__body">{children}</div>
      <div className="astro-preview__bar">
        {title ? <span className="astro-preview__title">{title}</span> : null}
        <div className="astro-preview__actions">
          {actions}
          <button
            type="button"
            className="astro-preview__control"
            onClick={() => void toggleFullscreen()}
          >
            {fullscreen ? '退出系统全屏' : '系统全屏'}
          </button>
          <button
            type="button"
            className="astro-preview__control astro-preview__close"
            onClick={onClose}
            aria-label="关闭预览"
            ref={closeButtonRef}
          >
            ✕
          </button>
        </div>
        {notice ? <span className="astro-preview__notice" role="status">{notice}</span> : null}
      </div>
    </div>,
    document.body,
  );
}
