import { useEffect } from 'react';

/**
 * 高级感微交互（原生事件 + CSS 变量，不引第三方库）。
 *
 * 1. 指针光晕：光标位置写进 .ab-veil 的 --ab-x / --ab-y，并置 data-pointer="on"；
 * 2. 卡片聚光：光标在 [data-spot] 卡片内移动时写 --mx / --my（百分比），对应 ::before 柔光；
 * 3. 磁吸按钮：[data-magnetic] 随光标轻微偏移（至多 5px），移出即回弹。
 *
 * 触屏、无悬停设备与 prefers-reduced-motion 下整体跳过。
 */
export function usePremiumMotion() {
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (reduce || !fine) return;

    const veil = document.querySelector<HTMLElement>('.ab-veil');
    let raf = 0;
    let x = -200;
    let y = -200;
    let magnetic: HTMLElement | null = null;

    const applyPointer = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      x = event.clientX;
      y = event.clientY;

      const target = event.target instanceof Element ? event.target : null;
      const spot = target?.closest<HTMLElement>('[data-spot]') ?? null;
      if (spot) {
        const rect = spot.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          spot.style.setProperty('--mx', `${(((x - rect.left) / rect.width) * 100).toFixed(1)}%`);
          spot.style.setProperty('--my', `${(((y - rect.top) / rect.height) * 100).toFixed(1)}%`);
        }
      }

      const magnet = target?.closest<HTMLElement>('[data-magnetic]') ?? null;
      if (magnetic && magnetic !== magnet) {
        magnetic.style.removeProperty('transform');
        magnetic = null;
      }
      if (magnet) {
        const rect = magnet.getBoundingClientRect();
        const dx = Math.max(-5, Math.min(5, (x - (rect.left + rect.width / 2)) * 0.26));
        const dy = Math.max(-4, Math.min(4, (y - (rect.top + rect.height / 2)) * 0.4));
        magnet.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
        magnetic = magnet;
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
      if (magnetic) {
        magnetic.style.removeProperty('transform');
        magnetic = null;
      }
      if (veil) delete veil.dataset.pointer;
    };

    window.addEventListener('pointermove', applyPointer, { passive: true });
    document.documentElement.addEventListener('pointerleave', release);
    window.addEventListener('blur', release);

    return () => {
      window.removeEventListener('pointermove', applyPointer);
      document.documentElement.removeEventListener('pointerleave', release);
      window.removeEventListener('blur', release);
      if (raf) window.cancelAnimationFrame(raf);
      if (magnetic) magnetic.style.removeProperty('transform');
    };
  }, []);
}