import { ASPECTS, type BirthInput, type ChartOptions, type HouseSystem } from '@astrolabe/core';

export type Mode = 'natal' | 'synastry' | 'return' | 'progression';
export type WorkspaceSettings = Required<ChartOptions>;

export const MODES = [
  { id: 'natal', label: '本命盘', hint: '出生时刻的天空', mark: '☉' },
  { id: 'synastry', label: '合盘', hint: '比较两张星盘', mark: '☍' },
  { id: 'return', label: '返照', hint: '太阳与月亮的回归', mark: '◐' },
  { id: 'progression', label: '推运', hint: '一天象征一年', mark: '⟐' },
] as const;

export const HOUSE_LABELS: Record<HouseSystem, string> = {
  placidus: 'Placidus',
  porphyry: 'Porphyry',
  'whole-sign': '整宫制',
  equal: '等宫制',
};

const defaultOrbs = Object.fromEntries(ASPECTS.map(({ id, orb }) => [id, orb]));

export const ORB_PRESETS = [
  { label: '默认', orbs: defaultOrbs },
  { label: '紧凑', orbs: Object.fromEntries(ASPECTS.map(({ id, orb }) => [id, orb - 2])) },
  { label: '宽松', orbs: Object.fromEntries(ASPECTS.map(({ id, orb }) => [id, orb + 2])) },
];

export const DEFAULT_SETTINGS: WorkspaceSettings = {
  houseSystem: 'placidus',
  nodeType: 'mean',
  orbs: defaultOrbs,
  includeMinorAspects: false,
};

export const SAMPLE_BIRTH: BirthInput = { date: '1990-05-15', time: '12:00', cityId: 'beijing' };
export const SAMPLE_PARTNER: BirthInput = { date: '1992-11-08', time: '08:30', cityId: 'shanghai' };
export const MAX_SOLAR_RETURN_YEAR = 2200;

export function todayInputValue(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function utcForDate(date: string, time: '00:00' | '12:00'): Date {
  const instant = new Date(`${date}T${time}:00Z`);
  if (!Number.isFinite(instant.getTime())) throw new Error('请选择有效日期。');
  return instant;
}

export type Calculation<T> = { value: T; error?: never } | { value?: never; error: string };

export function calculate<T>(operation: () => T): Calculation<T> {
  try {
    return { value: operation() };
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
}
