import { computeNatalChart } from '../chart/natal';
import { computeTrueNode } from '../astro/ephemeris';
import type { PlanetId } from '../types';
import reference from './samples.json';

/**
 * Swiss Ephemeris 基准自检。
 *
 * 浏览器里没有 sweph，所以基准值在构建期用 sweph（Moshier 星历）算好、随内核一起发布。
 * 页面上的「核对」页签与图谱站的精度章节都用这里的样本，在用户自己的浏览器里
 * 用当前内核实时重算，再与基准逐点比较 —— 精度不是一句口号，而是可以当场验证的数。
 */

/** 单个基准样本：同一 UTC 时刻、同一经纬度下的 sweph 结果。 */
export interface ReferenceSample {
  label: string;
  /** 时刻（UTC），ISO 8601 */
  utc: string;
  latitude: number;
  longitude: number;
  /** 十星地心视黄经（热带黄道） */
  planets: Record<PlanetId, number>;
  meanNode: number;
  trueNode: number;
  ascendant: number;
  midheaven: number;
  /** 地方视恒星时 RAMC */
  ramc: number;
  /** 真黄赤交角（含章动） */
  obliquity: number;
  /** Placidus 十二宫宫头 */
  cusps: number[];
}

interface ReferenceFile {
  source: string;
  note: string;
  generated: string;
  samples: ReferenceSample[];
}

const file = reference as ReferenceFile;

/** 基准样本（1900–2100 年，16 个城市 × 2 个时刻）。 */
export const REFERENCE_SAMPLES: readonly ReferenceSample[] = file.samples;

/** 基准来源说明，用于界面展示。 */
export const REFERENCE_SOURCE = file.source;

/** 一行核对结果。 */
export interface VerificationRow {
  key: string;
  label: string;
  /** 最大偏差（角秒） */
  maxArcseconds: number;
  /** 判定阈值（角秒） */
  thresholdArcseconds: number;
  /** 偏差最大的那个样本 */
  worstLabel: string;
  passed: boolean;
}

export interface KernelVerification {
  /** 样本数 */
  samples: number;
  rows: VerificationRow[];
  /** 所有行都在阈值内 */
  passed: boolean;
  /** 全部项目里的最大偏差（角秒） */
  maxArcseconds: number;
}

const PLANET_LABELS: Record<PlanetId, string> = {
  sun: '太阳',
  moon: '月亮',
  mercury: '水星',
  venus: '金星',
  mars: '火星',
  jupiter: '木星',
  saturn: '土星',
  uranus: '天王星',
  neptune: '海王星',
  pluto: '冥王星',
};

/** 阈值：十星与交点 0.02°，四轴、宫头与恒星时 0.01°，黄赤交角 1″。 */
const THRESHOLDS: { key: string; label: string; arcseconds: number }[] = [
  ...(Object.keys(PLANET_LABELS) as PlanetId[]).map((id) => ({
    key: `planet:${id}`,
    label: PLANET_LABELS[id],
    arcseconds: 72,
  })),
  { key: 'node:mean', label: '北交点（平）', arcseconds: 72 },
  { key: 'node:true', label: '北交点（真）', arcseconds: 72 },
  { key: 'angle:ascendant', label: '上升点', arcseconds: 36 },
  { key: 'angle:midheaven', label: '天顶 MC', arcseconds: 36 },
  { key: 'cusp', label: '十二宫宫头', arcseconds: 36 },
  { key: 'ramc', label: '地方恒星时', arcseconds: 36 },
  { key: 'obliquity', label: '真黄赤交角', arcseconds: 1 },
];

function arcseconds(delta: number): number {
  let value = delta % 360;
  if (value > 180) value -= 360;
  if (value < -180) value += 360;
  return Math.abs(value) * 3600;
}

/**
 * 用全部基准样本重算一遍当前内核，返回每个项目的最大偏差。
 * 结果只取决于内核实现，可在浏览器、Node 与测试里重复调用。
 */
export function verifyKernel(): KernelVerification {
  const worst = new Map<string, { arcseconds: number; label: string }>();
  const record = (key: string, delta: number, label: string) => {
    const deviation = arcseconds(delta);
    const previous = worst.get(key);
    if (!previous || deviation > previous.arcseconds) worst.set(key, { arcseconds: deviation, label });
  };

  for (const sample of REFERENCE_SAMPLES) {
    const chart = computeNatalChart(
      {
        date: sample.utc.slice(0, 10),
        time: sample.utc.slice(11, 19),
        timezone: 'UTC',
        latitude: sample.latitude,
        longitude: sample.longitude,
      },
      { houseSystem: 'placidus', nodeType: 'mean' },
    );

    for (const planet of chart.planets) {
      record(`planet:${planet.id}`, planet.longitude - sample.planets[planet.id], sample.label);
    }
    const northNode = chart.points.find((point) => point.id === 'north-node');
    if (northNode) record('node:mean', northNode.longitude - sample.meanNode, sample.label);
    record('node:true', computeTrueNode(chart.birth.utcDate) - sample.trueNode, sample.label);
    record('angle:ascendant', chart.angles.ascendant - sample.ascendant, sample.label);
    record('angle:midheaven', chart.angles.midheaven - sample.midheaven, sample.label);
    for (let index = 0; index < 12; index += 1) {
      record('cusp', chart.cusps[index] - sample.cusps[index], sample.label);
    }
    record('ramc', chart.ramc - sample.ramc, sample.label);
    record('obliquity', chart.obliquity - sample.obliquity, sample.label);
  }

  const rows: VerificationRow[] = THRESHOLDS.map(({ key, label, arcseconds: threshold }) => {
    const found = worst.get(key) ?? { arcseconds: 0, label: '—' };
    return {
      key,
      label,
      maxArcseconds: found.arcseconds,
      thresholdArcseconds: threshold,
      worstLabel: found.label,
      passed: found.arcseconds <= threshold,
    };
  });

  return {
    samples: REFERENCE_SAMPLES.length,
    rows,
    passed: rows.every((row) => row.passed),
    maxArcseconds: rows.reduce((max, row) => Math.max(max, row.maxArcseconds), 0),
  };
}
