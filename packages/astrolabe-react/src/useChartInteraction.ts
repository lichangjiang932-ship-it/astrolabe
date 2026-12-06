import { useCallback, useEffect, useRef, useState, type Dispatch, type PointerEventHandler, type RefObject, type SetStateAction } from 'react';

/** 缩放 / 平移状态。 */
export interface ChartView {
  zoom: number;
  x: number;
  y: number;
}

export const MIN_ZOOM = 0.6;
export const MAX_ZOOM = 6;
const DRAG_THRESHOLD = 4;

export interface ChartInteractionOptions {
  /** 受控缩放（不传则内部自管） */
  zoom?: number;
  onZoomChange?: (zoom: number) => void;
}

export interface ChartInteraction {
  svgRef: RefObject<SVGSVGElement | null>;
  view: ChartView;
  zoom: number;
  setView: Dispatch<SetStateAction<ChartView>>;
  applyZoom: (zoom: number, anchor?: { x: number; y: number }) => void;
  reset: () => void;
  wasDragging: () => boolean;
  handlers: {
    onPointerDown: PointerEventHandler<SVGSVGElement>;
    onPointerMove: PointerEventHandler<SVGSVGElement>;
    onPointerUp: PointerEventHandler<SVGSVGElement>;
    onPointerCancel: PointerEventHandler<SVGSVGElement>;
  };
}

/**
 * 盘面的缩放与拖拽交互。
 *
 * - 滚轮以指针为中心缩放
 * - 拖拽平移（移动超过阈值才算拖拽，避免与点击星体冲突）
 * - 双击复位
 * - 触屏双指捏合
 */
export function useChartInteraction({ zoom: controlledZoom, onZoomChange }: ChartInteractionOptions = {}): ChartInteraction {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    active: boolean;
    pointerId: number;
  } | null>(null);
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const pinchRef = useRef<{ distance: number; zoom: number } | null>(null);
  /** 本次手势是否发生了拖拽。必须独立保存：dragRef 在 pointerup 就被清空，
   *  而 click 事件在 pointerup 之后才触发。 */
  const draggedRef = useRef(false);
  const [view, setView] = useState<ChartView>({ zoom: 1, x: 0, y: 0 });

  const zoom = controlledZoom ?? view.zoom;
  const pan = controlledZoom === undefined ? view : { ...view, zoom };
  const panRef = useRef(pan);
  panRef.current = pan;
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;

  /** 屏幕坐标 → SVG 根坐标；也处理全屏长方形画布的等比居中偏移。 */
  const toSvgPoint = useCallback((clientX: number, clientY: number) => {
    const matrix = svgRef.current?.getScreenCTM();
    if (!matrix) return null;
    const point = new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
    return Number.isFinite(point.x) && Number.isFinite(point.y) ? point : null;
  }, []);

  const applyZoom = useCallback(
    (nextZoom: number, anchor?: { x: number; y: number }) => {
      const clamped = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextZoom));
      if (controlledZoom !== undefined) {
        onZoomChange?.(clamped);
        return;
      }
      setView((current) => {
        const factor = clamped / current.zoom;
        const pivot = anchor ?? { x: 0, y: 0 };
        return {
          zoom: clamped,
          x: pivot.x - (pivot.x - current.x) * factor,
          y: pivot.y - (pivot.y - current.y) * factor,
        };
      });
      onZoomChange?.(clamped);
    },
    [controlledZoom, onZoomChange],
  );

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const handler = (event: WheelEvent) => {
      event.preventDefault();
      const factor = event.deltaY < 0 ? 1.15 : 1 / 1.15;
      applyZoom(zoomRef.current * factor, toSvgPoint(event.clientX, event.clientY) ?? undefined);
    };
    svg.addEventListener('wheel', handler, { passive: false });
    return () => svg.removeEventListener('wheel', handler);
  }, [applyZoom, toSvgPoint]);

  const onPointerDown = useCallback((event: React.PointerEvent<SVGSVGElement>) => {
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    draggedRef.current = false;
    if (pointersRef.current.size === 2) {
      draggedRef.current = true;
      dragRef.current = null;
      const [a, b] = Array.from(pointersRef.current.values());
      pinchRef.current = {
        distance: Math.hypot(a.x - b.x, a.y - b.y),
        zoom: zoomRef.current,
      };
      return;
    }
    // 不在此处捕获指针：否则随后的 click 会被改派到 SVG 根节点，星体点击会失效。
    dragRef.current = {
      x: event.clientX,
      y: event.clientY,
      vx: panRef.current.x,
      vy: panRef.current.y,
      active: false,
      pointerId: event.pointerId,
    };
  }, []);

  const onPointerMove = useCallback(
    (event: React.PointerEvent<SVGSVGElement>) => {
      if (!pointersRef.current.has(event.pointerId)) return;
      pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

      if (pointersRef.current.size === 2 && pinchRef.current) {
        const [a, b] = Array.from(pointersRef.current.values());
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        const ratio = distance / (pinchRef.current.distance || 1);
        applyZoom(pinchRef.current.zoom * ratio);
        return;
      }

      const drag = dragRef.current;
      if (!drag) return;

      if (!drag.active) {
        const moved = Math.hypot(event.clientX - drag.x, event.clientY - drag.y);
        if (moved <= DRAG_THRESHOLD) return; // 视为点击
        drag.active = true;
        draggedRef.current = true;
        event.currentTarget.setPointerCapture(event.pointerId);
      }

      const start = toSvgPoint(drag.x, drag.y);
      const point = toSvgPoint(event.clientX, event.clientY);
      if (!start || !point) return;
      setView((current) => ({
        ...current,
        x: drag.vx + point.x - start.x,
        y: drag.vy + point.y - start.y,
      }));
    },
    [applyZoom, toSvgPoint],
  );

  const endPointer = useCallback((event: React.PointerEvent<SVGSVGElement>) => {
    pointersRef.current.delete(event.pointerId);
    if (pointersRef.current.size < 2) pinchRef.current = null;
    if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null;
  }, []);

  /** 本次手势是否发生了拖拽（用于避免拖拽结束时误触发点击行为） */
  const wasDragging = useCallback(() => draggedRef.current, []);

  const reset = useCallback(() => {
    setView({ zoom: 1, x: 0, y: 0 });
    onZoomChange?.(1);
  }, [onZoomChange]);

  return {
    svgRef,
    view: pan,
    zoom,
    setView,
    applyZoom,
    reset,
    wasDragging,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: endPointer,
      onPointerCancel: endPointer,
    },
  };
}
