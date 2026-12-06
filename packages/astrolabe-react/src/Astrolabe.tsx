import { useMemo } from 'react';
import { SIGNS, signOf, type AspectPattern, type DateOnlyChart, type NatalChart, type PlanetId, type TransitChart } from '@astrolabe/core';
import { ChartWheel } from './components/ChartWheel';
import { InteractiveWheel } from './components/InteractiveWheel';
import { defaultGeometry, defaultTheme, type AstrolabeTheme } from './theme';
import type { ChartInteractionOptions } from './useChartInteraction';

export interface AstrolabeProps extends ChartInteractionOptions {
  /** 精确本命盘，或出生时间未知时的日期盘。 */
  chart: NatalChart | DateOnlyChart;
  transit?: TransitChart;
  size?: number;
  theme?: Partial<AstrolabeTheme>;
  showAspects?: boolean;
  /** 只突出该格局的连线与参与星体；不改动原始相位。 */
  focusedPattern?: AspectPattern;
  showTransit?: boolean;
  selectedPlanet?: PlanetId | null;
  onPlanetClick?: (planet: PlanetId) => void;
  className?: string;
  showZoomControls?: boolean;
  enablePreview?: boolean;
  showCaption?: boolean;
}

/** 有出生时刻时以上升为基准；日期盘以白羊 0° 为基准，不绘制宫位或轴点。 */
export function Astrolabe({
  chart,
  transit,
  size = 560,
  theme: themeOverride,
  showAspects = true,
  focusedPattern,
  showTransit = true,
  selectedPlanet = null,
  onPlanetClick,
  className,
  showZoomControls = true,
  enablePreview = true,
  showCaption = true,
  zoom,
  onZoomChange,
}: AstrolabeProps) {
  const theme = useMemo(() => ({ ...defaultTheme, ...themeOverride }), [themeOverride]);
  const timed = 'angles' in chart && !chart.birth.input.timeUnknown;
  const { input, location } = chart.birth;
  const title = `${location.name ?? '自定义地点'} · ${input.date} ${timed ? input.time : '时间未知'}`;
  const ascendant = timed ? chart.angles.ascendant : 0;
  const geometry = useMemo(() => ({ ...defaultGeometry, ascendant }), [ascendant]);

  return (
    <InteractiveWheel
      title={title}
      fileName={`${location.name ?? '星盘'}-${input.date}`}
      className={className}
      showZoomControls={showZoomControls}
      enablePreview={enablePreview}
      zoom={zoom}
      onZoomChange={onZoomChange}
      caption={showCaption ? (
        <>
          {title} · {timed ? `上升 ${SIGNS[signOf(ascendant)].name}` : '当地时刻仅供参考，不含宫位与上升'}
          <span className="astrolabe__caption-hint">滚轮缩放 · 拖拽平移 · 双击复位</span>
        </>
      ) : undefined}
    >
      {(surface) => (
        <ChartWheel
          {...surface}
          chart={chart}
          transit={transit}
          theme={theme}
          geometry={geometry}
          showAspects={showAspects}
          focusedPattern={focusedPattern}
          showTransit={showTransit}
          selectedPlanet={selectedPlanet}
          onPlanetClick={onPlanetClick}
          size={size}
        />
      )}
    </InteractiveWheel>
  );
}
