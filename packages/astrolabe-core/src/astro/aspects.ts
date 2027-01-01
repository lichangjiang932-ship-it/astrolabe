import { ASPECTS, MINOR_ASPECTS, type AspectDef } from '../constants';
import type { Aspect, AspectBody } from '../types';
import { norm180 } from '../utils/angles';

export interface AspectOptions {
  /** 覆盖各相位的容许度（度） */
  orbs?: Record<string, number>;
  /** 是否包含次要相位 */
  includeMinor?: boolean;
}

export interface AspectBodyPosition {
  id: AspectBody;
  longitude: number;
  /** 每日角速度（度/日），用于判断相位是「入相位」还是「分离」 */
  speed?: number;
}

/**
 * 计算两组天体之间的相位。
 *
 * 容许度内取「偏离精确角度最小」的那一个相位定义，
 * 例如 88° 会判为刑相（偏离 2°）而不是六合（偏离 28°）。
 *
 * 「入相位 / 分离」按真实的相对角速度判定：
 * 令 Δλ = λ₂ − λ₁，e = wrap180(Δλ − 精确角度)，
 * 则 e·(v₂ − v₁) < 0 表示偏差正在缩小，即该相位正在形成（入相位）。
 */
export function computeAspects(
  positions: readonly AspectBodyPosition[],
  options: AspectOptions = {},
): Aspect[] {
  const defs: readonly AspectDef[] = options.includeMinor
    ? [...ASPECTS, ...MINOR_ASPECTS]
    : ASPECTS;
  const result: Aspect[] = [];

  for (let i = 0; i < positions.length; i++) {
    for (let j = i + 1; j < positions.length; j++) {
      const a = positions[i];
      const b = positions[j];
      const separation = Math.abs(norm180(b.longitude - a.longitude));

      let best: { def: AspectDef; orb: number } | null = null;
      for (const def of defs) {
        const limit = options.orbs?.[def.id] ?? def.orb;
        const orb = Math.abs(separation - def.angle);
        if (orb <= limit && (!best || orb < best.orb)) best = { def, orb };
      }

      if (!best) continue;

      // 带符号的角距与「偏离精确角度的带符号误差」。
      // 注意必须按 delta 的符号取 ±angle：拱相既可能是 +120° 也可能是 −120°，
      // 若一律减去 +angle，−120° 的拱相会得到 240° 的错误误差。
      const delta = norm180(b.longitude - a.longitude);
      const deviation = delta - Math.sign(delta) * best.def.angle;
      const relativeSpeed = (b.speed ?? 0) - (a.speed ?? 0);
      const applying = Math.abs(deviation) < 1e-9 ? false : deviation * relativeSpeed < 0;

      result.push({
        from: a.id,
        to: b.id,
        aspect: best.def.id,
        name: best.def.name,
        angle: separation,
        orb: best.orb,
        applying,
        nature: best.def.nature,
      });
    }
  }

  return result.sort((x, y) => y.orb - x.orb || x.from.localeCompare(y.from));
}

/** 相位的显示颜色。 */
export function aspectColor(aspectId: string): string {
  return (
    [...ASPECTS, ...MINOR_ASPECTS].find((def) => def.id === aspectId)?.color ?? '#999999'
  );
}

/** 某相位在给定设置下的有效容许度（度）。 */
export function aspectOrbLimit(aspectId: string, orbs?: Record<string, number>): number {
  const custom = orbs?.[aspectId];
  if (custom !== undefined) return custom;
  return [...ASPECTS, ...MINOR_ASPECTS].find((def) => def.id === aspectId)?.orb ?? 0;
}

/**
 * 归一化容许度占用：orb / 有效容许度，0 为精确，1 为刚好压线。
 * 用来比较不同相位之间的「松紧」，避免把容许度更宽的相位误排在前面。
 */
export function normalizedOrb(
  aspect: Pick<Aspect, 'aspect' | 'orb'>,
  orbs?: Record<string, number>,
): number {
  const limit = aspectOrbLimit(aspect.aspect, orbs);
  return limit > 0 ? Math.min(1, Math.max(0, aspect.orb / limit)) : 1;
}
