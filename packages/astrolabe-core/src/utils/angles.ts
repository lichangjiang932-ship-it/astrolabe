/** 角度工具：全部以「度」为单位，顺天球方向为正。 */

export const DEG = Math.PI / 180;
export const RAD = 180 / Math.PI;

/** 归一化到 [0, 360)。 */
export function norm360(deg: number): number {
  const remainder = deg % 360;
  const x = remainder < 0 ? remainder + 360 : remainder;
  return x === 360 || x === 0 ? 0 : x;
}

/** 归一化到 (-180, 180]。 */
export function norm180(deg: number): number {
  const x = norm360(deg);
  return x > 180 ? x - 360 : x;
}

/** 两个角度之间的最短夹角，符号表示 b 相对 a 的方向。 */
export function signedAngle(a: number, b: number): number {
  return norm180(b - a);
}

/** 两个角度之间的最短夹角绝对值。 */
export function angleDistance(a: number, b: number): number {
  return Math.abs(norm180(b - a));
}

/** 黄经 -> 星座序号（0 = 白羊）。 */
export function signOf(longitude: number): number {
  return Math.floor(norm360(longitude) / 30);
}

/** 黄经 -> 星座内度数（0-30，不含符号位）。 */
export function degreeInSign(longitude: number): number {
  return norm360(longitude) % 30;
}

/** 度 -> 度分字符串。 */
export function formatDegree(longitude: number): string {
  const d = degreeInSign(longitude);
  const deg = Math.floor(d);
  const min = Math.floor((d - deg) * 60);
  return `${deg}°${String(min).padStart(2, '0')}′`;
}

/** 把度数拆成度与分，便于展示。 */
export function splitDegree(longitude: number): { degree: number; minute: number; second: number } {
  const d = degreeInSign(longitude);
  const degree = Math.floor(d);
  const minuteFloat = (d - degree) * 60;
  const minute = Math.floor(minuteFloat);
  const second = Math.round((minuteFloat - minute) * 60);
  return { degree, minute, second };
}

/** 线性插值（用于角度插值时先展开到同一圈）。 */
export function lerpAngle(from: number, to: number, t: number): number {
  return norm360(from + norm180(to - from) * t);
}
