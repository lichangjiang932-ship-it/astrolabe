import { useState, type MouseEventHandler, type ReactNode } from 'react';
import { useChartInteraction, MAX_ZOOM, MIN_ZOOM, type ChartInteraction, type ChartInteractionOptions } from '../useChartInteraction';
import { exportSvg, exportSvgToPng } from '../utils/exportPng';
import { ChartPreview } from './ChartPreview';

type WheelSurface = ChartInteraction['handlers'] & {
  view: ChartInteraction['view'];
  svgRef: ChartInteraction['svgRef'];
  className: string;
  onDoubleClick: () => void;
  onClick?: MouseEventHandler<SVGSVGElement>;
};

export interface InteractiveWheelProps extends ChartInteractionOptions {
  children: (surface: WheelSurface) => ReactNode;
  title: string;
  fileName: string;
  caption?: ReactNode;
  className?: string;
  showZoomControls?: boolean;
  enablePreview?: boolean;
}

function ZoomButtons({ interaction: { zoom, applyZoom, reset } }: { interaction: ChartInteraction }) {
  return (
    <>
      <button type="button" onClick={() => applyZoom(zoom / 1.25)} disabled={zoom <= MIN_ZOOM} aria-label="缩小">−</button>
      <span className="astrolabe__zoom-level">{Math.round(zoom * 100)}%</span>
      <button type="button" onClick={() => applyZoom(zoom * 1.25)} disabled={zoom >= MAX_ZOOM} aria-label="放大">+</button>
      <button type="button" onClick={reset} className="astrolabe__zoom-fit">复位</button>
    </>
  );
}

function WheelPreview({ children, title, onClose }: Pick<InteractiveWheelProps, 'children' | 'title'> & { onClose: () => void }) {
  const interaction = useChartInteraction();
  return (
    <ChartPreview open onClose={onClose} title={title}>
      <div className="astro-preview__stage">
        {children({
          ...interaction.handlers,
          svgRef: interaction.svgRef,
          view: interaction.view,
          className: 'astrolabe__svg astrolabe__svg--preview',
          onDoubleClick: interaction.reset,
        })}
        <div className="astro-preview__zoom" role="group" aria-label="预览缩放">
          <ZoomButtons interaction={interaction} />
        </div>
      </div>
    </ChartPreview>
  );
}

/** Shared navigation, preview and download controls for any SVG chart. */
export function InteractiveWheel({
  children,
  title,
  fileName,
  caption,
  className,
  showZoomControls = true,
  enablePreview = true,
  zoom,
  onZoomChange,
}: InteractiveWheelProps) {
  const inline = useChartInteraction({ zoom, onZoomChange });
  const [previewOpen, setPreviewOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');

  const download = async (format: 'png' | 'svg') => {
    const svg = inline.svgRef.current;
    if (!svg) return;
    const name = fileName.replace(/[<>:"/\\|?*]/g, '-');
    setExportError('');
    setExporting(true);
    try {
      if (format === 'png') await exportSvgToPng(svg, `${name}.png`, 2000);
      else exportSvg(svg, `${name}.svg`);
    } catch (error) {
      setExportError(error instanceof Error ? error.message : '无法生成图片，请重试。');
    } finally {
      setExporting(false);
    }
  };

  return (
    <figure className={className ? `astrolabe ${className}` : 'astrolabe'}>
      <div className="astrolabe__stage">
        {children({
          ...inline.handlers,
          svgRef: inline.svgRef,
          view: inline.view,
          className: inline.zoom > 1 ? 'astrolabe__svg astrolabe__svg--pannable' : 'astrolabe__svg',
          onDoubleClick: inline.reset,
          onClick: enablePreview ? (event) => {
            if (inline.wasDragging() || (event.target as Element).closest('[data-planet]')) return;
            setPreviewOpen(true);
          } : undefined,
        })}
        {showZoomControls ? (
          <div className="astrolabe__zoom" role="group" aria-label="盘面工具">
            <ZoomButtons interaction={inline} />
            {enablePreview ? (
              <button type="button" className="astrolabe__zoom-fit" onClick={() => setPreviewOpen(true)} aria-label="全屏预览">全屏</button>
            ) : null}
            <button type="button" className="astrolabe__zoom-fit" disabled={exporting} onClick={() => void download('png')} aria-label="下载 PNG" title="下载 PNG 图片">PNG</button>
            <button type="button" className="astrolabe__zoom-fit" disabled={exporting} onClick={() => void download('svg')} aria-label="下载 SVG" title="下载 SVG 矢量图">SVG</button>
          </div>
        ) : null}
        {exportError ? <p className="astro-calendar__error" role="alert">导出失败：{exportError}</p> : null}
      </div>
      {caption ? <figcaption className="astrolabe__caption">{caption}</figcaption> : null}
      {previewOpen ? <WheelPreview title={title} onClose={() => setPreviewOpen(false)}>{children}</WheelPreview> : null}
    </figure>
  );
}
