import { computeMoonPhase, type NatalChart } from '@astrolabe/core';

export interface MoonPhaseProps {
  chart: NatalChart;
  size?: number;
  className?: string;
}

/**
 * 月相图标。
 *
 * 用「圆盘 + 晨昏线椭圆」画出被照亮的部分，
 * 与专业软件里常见的月相画法一致。
 */
export function MoonPhase({ chart, size = 44, className }: MoonPhaseProps) {
  const sun = chart.planets.find((p) => p.id === 'sun');
  const moon = chart.planets.find((p) => p.id === 'moon');
  if (!sun || !moon) return null;

  const phase = computeMoonPhase(sun.longitude, moon.longitude);
  const r = 10;
  const k = phase.illumination;
  const rx = Math.abs(r * (1 - 2 * k));
  const waxing = phase.elongation < 180;

  // 未照亮区域：外侧半圆 + 晨昏线椭圆
  const outerSweep = waxing ? 0 : 1;
  const innerSweep = waxing ? (k > 0.5 ? 0 : 1) : k > 0.5 ? 1 : 0;
  const shadow = `M 0 ${-r} A ${r} ${r} 0 0 ${outerSweep} 0 ${r} A ${rx} ${r} 0 0 ${innerSweep} 0 ${-r} Z`;

  return (
    <figure className={className ? `astro-moonphase ${className}` : 'astro-moonphase'}>
      <svg width={size} height={size} viewBox="-12 -12 24 24" role="img" aria-label={`月相 ${phase.name}`}>
        <circle cx={0} cy={0} r={r} fill="#f3efe6" stroke="#6c6558" strokeWidth={0.4} />
        <path d={shadow} fill="#1b1d27" />
      </svg>
      <figcaption>
        <strong>{phase.name}</strong>
        <span>被照亮 {(phase.illumination * 100).toFixed(0)}%</span>
      </figcaption>
    </figure>
  );
}
