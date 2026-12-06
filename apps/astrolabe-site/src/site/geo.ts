/**
 * 盘面几何：以 viewBox 半径 100 为单位。
 *
 * 约定与西方占星标准盘面一致（北半球）：
 * 上升点位于 9 点方向，黄经沿逆时针递增。
 */

/** 盘面各层的半径。 */
export const WHEEL = {
  zodiacOuter: 100,
  zodiacInner: 82,
  /** 星座符号 */
  signGlyph: 89,
  /** 星体符号 */
  planet: 71,
  /** 度分标签两环 */
  degreeOuter: 59,
  degreeInner: 49,
  /** 宫序数字 */
  houseNumber: 39,
  /** 相位弦裁剪圆 */
  aspectClip: 33,
  /** 轴点标签 */
  axisLabel: 108,
} as const;

/** 黄经 → 盘面角度（自 12 点方向起，逆时针为正）。 */
export function screenAngle(longitude: number, ascendant: number): number {
  return (((longitude - ascendant + 90) % 360) + 360) % 360;
}

/** 盘面角度 → 坐标（y 轴向下，故取负 cos）。 */
export function polar(angleDeg: number, radius: number): { x: number; y: number } {
  const a = (angleDeg * Math.PI) / 180;
  return { x: -Math.sin(a) * radius, y: -Math.cos(a) * radius };
}

/** 黄经 → 坐标。 */
export function project(longitude: number, radius: number, ascendant: number) {
  return polar(screenAngle(longitude, ascendant), radius);
}

/**
 * 环带扇形路径：外圈 a0→a1（屏幕逆时针），内圈回收。
 */
export function annulusSector(rOuter: number, rInner: number, a0: number, a1: number): string {
  const span = ((a1 - a0) % 360 + 360) % 360;
  const large = span > 180 ? 1 : 0;
  const p0 = polar(a0, rOuter);
  const p1 = polar(a1, rOuter);
  const p2 = polar(a1, rInner);
  const p3 = polar(a0, rInner);
  const f = (n: number) => n.toFixed(3);
  return [
    `M ${f(p0.x)} ${f(p0.y)}`,
    `A ${rOuter} ${rOuter} 0 ${large} 0 ${f(p1.x)} ${f(p1.y)}`,
    `L ${f(p2.x)} ${f(p2.y)}`,
    `A ${rInner} ${rInner} 0 ${large} 1 ${f(p3.x)} ${f(p3.y)}`,
    'Z',
  ].join(' ');
}

/**
 * 把互相挨得太近的角度摊开。
 *
 * 以圆形松弛方式迭代：相邻间隔不足 minGap 时各自让一半，
 * 因此顺序不会被打乱，摊开后的角度仍与原黄经一一对应。
 */
export function spreadAngles(
  items: { id: string; angle: number }[],
  minGap: number,
): Map<string, number> {
  const result = new Map<string, number>();
  const n = items.length;
  if (n === 0) return result;

  const sorted = [...items].sort((a, b) => a.angle - b.angle);
  const pos = sorted.map((item) => item.angle);

  for (let iter = 0; iter < 240; iter += 1) {
    let moved = false;
    for (let i = 0; i < n; i += 1) {
      const j = (i + 1) % n;
      let gap = pos[j] - pos[i];
      if (gap < 0) gap += 360;
      if (gap < minGap) {
        const push = (minGap - gap) / 2;
        pos[i] -= push;
        pos[j] += push;
        moved = true;
      }
    }
    if (!moved) break;
  }

  sorted.forEach((item, i) => {
    const value = ((pos[i] % 360) + 360) % 360;
    result.set(item.id, value);
  });
  return result;
}

/** 强制占星符号以单色字形呈现，避免被渲染成彩色 emoji 方块。 */
export function glyph(symbol: string): string {
  return `${symbol}\uFE0E`;
}
