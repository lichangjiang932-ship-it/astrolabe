import { SIGNS } from '../constants';
import type {
  BirthInput,
  DateOnlyChart,
  Distribution,
  GeoLocation,
  HouseSystem,
  NatalChart,
  PlanetId,
  Placement,
  ResolvedBirth,
} from '../types';
import { getCityById } from '../data/cities';
import { fixedOffsetTimeToUtc, parseLocalDateTime, resolveLocalDay, zonedTimeToUtc, type ResolvedZonedTime } from '../time/timezone';
import {
  computeNorthNode,
  computeObliquity,
  computePlanetPositions,
  positionAt,
  computePoints,
  computeRamc,
  computeTrueNode,
  toJulianDay,
  toJulianDayTT,
} from '../astro/ephemeris';
import { computeHouses, houseOf } from '../astro/houses';
import { computeAspects } from '../astro/aspects';
import { computeDignities } from '../astro/dignity';
import { DEG, signOf, splitDegree } from '../utils/angles';

export interface ChartOptions {
  /** 宫位制，默认 Placidus */
  houseSystem?: HouseSystem;
  /** 是否包含次要相位 */
  includeMinorAspects?: boolean;
  /** 覆盖各相位的容许度 */
  orbs?: Record<string, number>;
  /** 交点类型：mean（平交点，默认）或 true（真交点） */
  nodeType?: 'mean' | 'true';
}

function resolveLocation(input: BirthInput): GeoLocation {
  let latitude = input.latitude;
  let longitude = input.longitude;
  let timezone = input.timezone;
  let name: string | undefined;

  // 只要给了 cityId 就取城市信息（名称、经纬度、时区），
  // 用户手动改过经纬度时仍保留城市名。
  const city = input.cityId ? getCityById(input.cityId) : undefined;
  if (input.cityId && !city) throw new Error(`城市库中找不到：${input.cityId}`);
  if (city) {
    latitude ??= city.latitude;
    longitude ??= city.longitude;
    timezone ??= city.timezone;
    name = city.name;
  }
  // 手动指定地点时可自带名称
  name = input.name ?? name;

  if (latitude === undefined || longitude === undefined) {
    throw new Error('缺少出生地：请选择城市，或同时填写纬度和经度');
  }

  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
    throw new Error('纬度无效：请输入 -90 至 90 度之间的有限数值');
  }
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    throw new Error('经度无效：请输入 -180 至 180 度之间的有限数值');
  }
  if (!timezone) throw new Error('缺少时区信息：请填写时区（例如 Asia/Shanghai）或选择城市');

  return { latitude, longitude, timezone, name };
}

function birthAt(input: BirthInput, location: GeoLocation, resolved: ResolvedZonedTime): ResolvedBirth {
  return {
    input,
    utcDate: resolved.utcDate,
    offsetSeconds: resolved.offsetSeconds,
    offsetMinutes: resolved.offsetMinutes,
    daylightSaving: resolved.daylightSaving,
    timeNote: resolved.note,
    location,
  };
}

/** 解析出生信息：确定地点与 UTC 时刻。 */
export function resolveBirth(input: BirthInput): ResolvedBirth {
  const location = resolveLocation(input);
  if (input.timeUnknown) return birthAt(input, location, resolveLocalDay(input.date, location.timezone, input.utcOffset).reference);
  const local = parseLocalDateTime(input.date, input.time);
  const resolved = input.utcOffset !== undefined
    ? fixedOffsetTimeToUtc(local, input.utcOffset)
    : zonedTimeToUtc(local, location.timezone, input.timeDisambiguation ?? 'reject');
  return birthAt(input, location, resolved);
}

/** 仅按当地出生日期计算；忽略输入的钟点，不计算轴点、宫位或解读。 */
export function computeDateOnlyChart(input: BirthInput): DateOnlyChart {
  const location = resolveLocation(input);
  const { start, end, reference } = resolveLocalDay(input.date, location.timezone, input.utcOffset);
  return {
    birth: birthAt(input, location, reference),
    planets: computePlanetPositions(reference.utcDate),
    moonRange: {
      start: positionAt('moon', start).longitude,
      end: positionAt('moon', end).longitude,
    },
  };
}

/** 轴点对地方恒星时的解析导数；上升点跨极区分支的 180° 跳变不计入速度。 */
function computeAngleSpeeds(ramc: number, obliquity: number, latitude: number): NatalChart['angleSpeeds'] {
  const siderealRate = 360.98564736629; // deg / mean solar day
  const r = ramc * DEG;
  const e = obliquity * DEG;
  const f = latitude * DEG;
  const sinR = Math.sin(r);
  const cosR = Math.cos(r);
  const cosE = Math.cos(e);
  const cosF = Math.cos(f);
  const tilt = Math.sin(f) * Math.sin(e);
  const x = -cosF * sinR * cosE - tilt;
  const y = cosF * cosR;
  return {
    ascendant: siderealRate * cosF * (cosF * cosE + tilt * sinR) / (x * x + y * y),
    midheaven: siderealRate * cosE / (cosR * cosR * cosE * cosE + sinR * sinR),
  };
}

/**
 * 由已解析的出生信息（已确定 UTC 时刻）计算本命盘。
 *
 * `computeNatalChart` 与 `chartAtUtc` 共用此函数：
 * 前者从当地钟表时间解析出 UTC，后者直接给定 UTC（返照、推运用），
 * 避免「UTC → 本地时间 → UTC」的往返在夏令时重复时刻选错小时。
 */
export function computeChartFromResolved(
  birth: ResolvedBirth,
  options: ChartOptions = {},
): NatalChart {
  const { utcDate, location } = birth;

  const julianDay = toJulianDay(utcDate);
  const obliquity = computeObliquity(toJulianDayTT(utcDate));
  const ramc = computeRamc(utcDate, location.longitude);

  const houses = computeHouses({
    ramc,
    latitude: location.latitude,
    obliquity,
    system: options.houseSystem ?? 'placidus',
  });

  const planets = computePlanetPositions(utcDate);
  const northNode =
    options.nodeType === 'true'
      ? computeTrueNode(utcDate)
      : computeNorthNode(toJulianDayTT(utcDate));
  const points = computePoints(ramc, obliquity, northNode, location.latitude);

  const angleSpeeds = computeAngleSpeeds(ramc, obliquity, location.latitude);

  const aspectBodies = [
    ...planets.map((p) => ({ id: p.id, longitude: p.longitude, speed: p.speed })),
    { id: 'ascendant' as const, longitude: houses.ascendant, speed: angleSpeeds.ascendant },
    { id: 'midheaven' as const, longitude: houses.midheaven, speed: angleSpeeds.midheaven },
  ];
  const aspects = computeAspects(aspectBodies, {
    includeMinor: options.includeMinorAspects,
    orbs: options.orbs,
  });

  const dignities = computeDignities(planets);

  const placements: Placement[] = planets.map((planet) => {
    const sign = signOf(planet.longitude);
    const { degree, minute } = splitDegree(planet.longitude);
    return {
      planet: planet.id,
      house: houseOf(planet.longitude, houses.cusps),
      sign,
      degree,
      minute,
    };
  });

  const distribution: Distribution = {
    fire: 0,
    earth: 0,
    air: 0,
    water: 0,
    cardinal: 0,
    fixed: 0,
    mutable: 0,
  };
  for (const placement of placements) {
    const sign = SIGNS[placement.sign];
    distribution[sign.element] += 1;
    distribution[sign.modality] += 1;
  }

  // 命宫主星：命宫宫头所在星座的守护星
  const ascSign = signOf(houses.ascendant);
  const rulerId = SIGNS[ascSign].ruler;
  const rulerPlanet = planets.find((p) => p.id === rulerId);
  const chartRuler = rulerPlanet
    ? {
        planet: rulerId as PlanetId,
        sign: signOf(rulerPlanet.longitude),
        house: houseOf(rulerPlanet.longitude, houses.cusps),
        longitude: rulerPlanet.longitude,
      }
    : null;

  return {
    birth,
    julianDay,
    obliquity,
    ramc,
    houseSystem: houses.houseSystem,
    cusps: houses.cusps,
    angles: {
      ascendant: houses.ascendant,
      midheaven: houses.midheaven,
      descendant: (houses.ascendant + 180) % 360,
      imumCoeli: (houses.midheaven + 180) % 360,
    },
    planets,
    angleSpeeds,
    points,
    aspects,
    dignities,
    placements,
    distribution,
    chartRuler,
    warnings: houses.warnings,
  };
}

/**
 * 计算一张本命盘。
 *
 * timeUnknown 为 true 时仍按当地正午计算完整盘，仅为数学近似；
 * 若只知出生日期，应使用 computeDateOnlyChart，避免依赖不确定的轴点和宫位。
 *
 * @param input 出生信息（当地钟表时间 + 地点）
 * @param options 宫位制与相位设置
 */
export function computeNatalChart(input: BirthInput, options: ChartOptions = {}): NatalChart {
  return computeChartFromResolved(resolveBirth(input), options);
}

/** 取得某个星体在盘中的落位。 */
export function placementOf(chart: NatalChart, planet: PlanetId): Placement | undefined {
  return chart.placements.find((p) => p.planet === planet);
}
