import { useEffect } from 'react';

/**
 * 工作台的环境光：不引第三方库，只用指针位置驱动 CSS 变量。
 *
 * 1. 背景幕指针光晕：写 .ab-veil 的 --ab-x / --ab-y，置 data-pointer="on"；
 * 2. 面板投影：指针在 .ab-panel 上移动时写 --mx / --my（百分比），
 *    设计系统里 .ab-panel 的最上层背景就是跟着这组变量走的柔光。
 *
 * 触屏、无悬停设备与 prefers-reduced-motion 下整体跳过。
 */
export function useAmbient() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (reduce || !fine) return;

    const veil = document.querySelector<HTMLElement>('.ab-veil');
    let raf = 0;
    let x = -200;
    let y = -200;

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      x = event.clientX;
      y = event.clientY;

      const target = event.target instanceof Element ? event.target : null;
      const panel = target?.closest<HTMLElement>('.ab-panel') ?? null;
      if (panel) {
        const rect = panel.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          panel.style.setProperty('--mx', `${(((x - rect.left) / rect.width) * 100).toFixed(1)}%`);
          panel.style.setProperty('--my', `${(((y - rect.top) / rect.height) * 100).toFixed(1)}%`);
        }
      }

      if (!raf) {
        raf = window.requestAnimationFrame(() => {
          raf = 0;
          if (!veil) return;
          veil.style.setProperty('--ab-x', `${x}px`);
          veil.style.setProperty('--ab-y', `${y}px`);
          veil.dataset.pointer = 'on';
        });
      }
    };

    const release = () => {
      if (veil) delete veil.dataset.pointer;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', release);
    window.addEventListener('blur', release);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', release);
      window.removeEventListener('blur', release);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);
}