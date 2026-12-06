import * as Astronomy from 'astronomy-engine';
import type { PlanetId, PlanetPosition, PointPosition } from '../types';
import { DEG, RAD, norm180, norm360 } from '../utils/angles';

/** astronomy-engine 的天体标识。 */
const BODY_BY_PLANET: Record<PlanetId, Astronomy.Body> = {
  sun: Astronomy.Body.Sun,
  moon: Astronomy.Body.Moon,
  mercury: Astronomy.Body.Mercury,
  venus: Astronomy.Body.Venus,
  mars: Astronomy.Body.Mars,
  jupiter: Astronomy.Body.Jupiter,
  saturn: Astronomy.Body.Saturn,
  uranus: Astronomy.Body.Uranus,
  neptune: Astronomy.Body.Neptune,
  pluto: Astronomy.Body.Pluto,
};

export const PLANET_ORDER: readonly PlanetId[] = [
  'sun',
  'moon',
  'mercury',
  'venus',
  'mars',
  'jupiter',
  'saturn',
  'uranus',
  'neptune',
  'pluto',
];

/** 儒略日（UT）。 */
export function toJulianDay(date: Date): number {
  return date.getTime() / 86400000 + 2440587.5;
}

/**
 * 当日真黄赤交角（度，包含章动）。
 * @param jdTT 力学时儒略日
 */
export function computeObliquity(jdTT: number): number {
  return Astronomy.e_tilt(Astronomy.AstroTime.FromTerrestrialTime(jdTT - 2451545.0)).tobl;
}

/** 力学时儒略日（用于黄赤交角与平黄交点）。 */
export function toJulianDayTT(date: Date): number {
  return Astronomy.MakeTime(date).tt + 2451545.0;
}

/**
 * 地方恒星时 RAMC（度）。
 * 采用格林尼治视恒星时（GAST，包含章动）加上东经。
 */
export function computeRamc(date: Date, longitudeEast: number): number {
  const gastHours = Astronomy.SiderealTime(date);
  return norm360(gastHours * 15 + longitudeEast);
}

interface RawPosition {
  longitude: number;
  latitude: number;
  distance: number;
}

/** 单个星体在指定时刻的视位置（热带黄道，当日真黄道）。 */
export function positionAt(id: PlanetId, date: Date): RawPosition {
  if (id === 'sun') {
    const ecliptic = Astronomy.SunPosition(date);
    return {
      longitude: ecliptic.elon,
      latitude: ecliptic.elat,
      distance: Math.hypot(ecliptic.vec.x, ecliptic.vec.y, ecliptic.vec.z),
    };
  }
  if (id === 'moon') {
    const spherical = Astronomy.EclipticGeoMoon(date);
    return { longitude: spherical.lon, latitude: spherical.lat, distance: spherical.dist };
  }
  const vector = Astronomy.GeoVector(BODY_BY_PLANET[id], date, true);
  const ecliptic = Astronomy.Ecliptic(vector);
  return {
    longitude: ecliptic.elon,
    latitude: ecliptic.elat,
    distance: ecliptic.vec ? Math.hypot(ecliptic.vec.x, ecliptic.vec.y, ecliptic.vec.z) : 0,
  };
}

/** 某个星体到地球的距离（AU），用于展示。 */
export function distanceOf(id: PlanetId, date: Date): number {
  return positionAt(id, date).distance;
}

/**
 * 全部十大星体的位置与每日行速。
 * 在时刻前后各取五分钟的黄经，估算瞬时速度，避免用整日平均值误判留站附近的顺逆行。
 */
export function computePlanetPositions(date: Date): PlanetPosition[] {
  const step = 5 * 60_000;
  const instant = date.getTime();
  const before = new Date(instant - step);
  const after = new Date(instant + step);
  const toDailySpeed = 86_400_000 / (2 * step);
  return PLANET_ORDER.map((id) => {
    const current = positionAt(id, date);
    const speed = norm180(positionAt(id, after).longitude - positionAt(id, before).longitude) * toDailySpeed;
    return {
      id,
      longitude: current.longitude,
      latitude: current.latitude,
      distance: current.distance,
      speed,
      retrograde: speed < 0,
    };
  });
}

/** 平黄交点（北交点 / 南交点），度数。 */
export function computeNorthNode(jdTT: number): number {
  const t = (jdTT - 2451545.0) / 36525;
  return norm360(125.04452 - 1934.136261 * t + 0.0020708 * t * t + (t * t * t) / 450000);
}

/**
 * 真黄交点（瞬时轨道升交点），度数。
 *
 * 与平交点的区别：平交点是长期平均值，真交点是月球瞬时轨道面与黄道的交点，
 * 会围绕平交点来回摆动（最大约 ±1.7°）。部分流派使用真交点。
 *
 * 算法：用月球的地心黄经 λ、黄纬 β 与距离 ρ 求瞬时轨道面，
 * 再由轨道面法向量与黄道极的夹角算出升交点黄经。
 */
export function computeTrueNode(date: Date): number {
  const spherical = Astronomy.EclipticGeoMoon(date);
  const { lon, lat, dist } = spherical;

  // 月球位置矢量（黄道坐标）
  const x = dist * Math.cos(lat * DEG) * Math.cos(lon * DEG);
  const y = dist * Math.cos(lat * DEG) * Math.sin(lon * DEG);
  const z = dist * Math.sin(lat * DEG);

  // 用前后各 1 小时的位置求速度矢量
  const dt = 3600000;
  const before = Astronomy.EclipticGeoMoon(new Date(date.getTime() - dt));
  const after = Astronomy.EclipticGeoMoon(new Date(date.getTime() + dt));
  const toVec = (s: Astronomy.Spherical) => ({
    x: s.dist * Math.cos(s.lat * DEG) * Math.cos(s.lon * DEG),
    y: s.dist * Math.cos(s.lat * DEG) * Math.sin(s.lon * DEG),
    z: s.dist * Math.sin(s.lat * DEG),
  });
  const v0 = toVec(before);
  const v1 = toVec(after);
  const vx = (v1.x - v0.x) / 2;
  const vy = (v1.y - v0.y) / 2;
  const vz = (v1.z - v0.z) / 2;

  // 轨道面法向量 n = r × v（只需 x、y 分量：升交点方向 = 黄道极 × n = (-ny, nx, 0)）
  const nx = y * vz - z * vy;
  const ny = z * vx - x * vz;

  // 升交点黄经 = atan2(nx, -ny)
  return norm360(Math.atan2(nx, -ny) * RAD);
}

/** 计算上升点、中天点等特殊点。 */
export function computePoints(
  ramc: number,
  obliquity: number,
  northNode: number,
  latitude: number,
): PointPosition[] {
  const asc = ascendantLongitude(ramc, obliquity, latitude);
  const mc = midheavenLongitude(ramc, obliquity);
  return [
    { id: 'ascendant', name: '上升点', longitude: asc },
    { id: 'midheaven', name: '天顶点', longitude: mc },
    { id: 'descendant', name: '下降点', longitude: norm360(asc + 180) },
    { id: 'imum-coeli', name: '天底点', longitude: norm360(mc + 180) },
    { id: 'north-node', name: '北交点', longitude: northNode },
    { id: 'south-node', name: '南交点', longitude: norm360(northNode + 180) },
  ];
}

/** 上升点：由 RAMC、纬度与黄赤交角直接解出。 */
export function ascendantLongitude(ramc: number, obliquity: number, latitude: number): number {
  if (Math.abs(latitude) === 90) {
    throw new RangeError('地理极点的黄道没有可定义的上升点');
  }

  const r = ramc * DEG;
  const e = obliquity * DEG;
  const f = latitude * DEG;
  const sinR = Math.sin(r);
  const cosE = Math.cos(e);
  const cosF = Math.cos(f);
  const tilt = Math.sin(f) * Math.sin(e);
  // 黄道与地平线交点有两个；取东侧交点（从中天沿黄道前进不足 180°）。
  const east = cosF * cosE + tilt * sinR;
  if (Math.abs(east) <= 4 * Number.EPSILON) {
    throw new RangeError('黄道与地平线的交点无法区分升落，无法定义上升点');
  }
  // 精确的春分点和秋分点不可因三角函数舍入被划入前一个星座。
  if (Math.abs(ramc % 180) === 90) return norm360(ramc + 90);

  const orientation = Math.sign(east);
  const x = -orientation * (cosF * sinR * cosE + tilt);
  const y = orientation * cosF * Math.cos(r);
  return norm360(Math.atan2(y, x) * RAD);
}

/** 天顶点：tan λ = tan α / cos ε。 */
export function midheavenLongitude(ramc: number, obliquity: number): number {
  const a = ramc * (Math.PI / 180);
  return norm360(
    Math.atan2(Math.sin(a), Math.cos(a) * Math.cos(obliquity * (Math.PI / 180))) * (180 / Math.PI),
  );
}
