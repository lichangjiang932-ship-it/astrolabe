import { getCityById, type BirthInput, type HouseSystem } from '@astrolabe/core';
import { DEFAULT_SETTINGS, SAMPLE_BIRTH, type Mode, type WorkspaceSettings } from './workspace';

/**
 * 把当前盘面状态同步到地址栏，让一张盘可以被复制、收藏、转发。
 *
 * 约定（全部放在查询串里，不占用 #hash —— hash 还要留给页内锚点）：
 *   d / t / c           主盘日期、时间、城市库 id
 *   lat / lon / tz / n  手动经纬度地点（没有 cityId 时）
 *   tu                   出生时间未知 = 1
 *   off / fold           记录指定的 UTC 偏移、重复钟点的取舍
 *   b*                   合盘 B 方，字段同主盘
 *   hs / nt / mi         宫位制、交点类型、是否含次要相位
 *   m                    排盘模式
 *
 * 读取时逐项校验，任何一项不合法都直接忽略，回落到默认值，不让坏链接把页面卡住。
 */

export interface SharedState {
  birth?: BirthInput;
  birthB?: BirthInput;
  settings?: Partial<WorkspaceSettings>;
  mode?: Mode;
}

const HOUSE_SYSTEMS: HouseSystem[] = ['placidus', 'porphyry', 'whole-sign', 'equal'];
const MODES: Mode[] = ['natal', 'synastry', 'return', 'progression'];
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^\d{2}:\d{2}(?::\d{2})?$/;
const OFFSET_PATTERN = /^[+-]\d{1,2}:?\d{2}$/;

function readBirth(params: URLSearchParams, prefix: '' | 'b'): BirthInput | undefined {
  const date = params.get(`${prefix}d`) ?? '';
  if (!DATE_PATTERN.test(date)) return undefined;
  const unknown = params.get(`${prefix}tu`) === '1';
  const time = params.get(`${prefix}t`) ?? '';
  if (!unknown && !TIME_PATTERN.test(time)) return undefined;

  const birth: BirthInput = { date, time: unknown ? (TIME_PATTERN.test(time) ? time : '12:00') : time };
  if (unknown) birth.timeUnknown = true;

  const tz = params.get(`${prefix}tz`);
  const cityId = params.get(`${prefix}c`);
  if (cityId && getCityById(cityId)) {
    birth.cityId = cityId;
  } else {
    const lat = Number(params.get(`${prefix}lat`));
    const lon = Number(params.get(`${prefix}lon`));
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return undefined;
    birth.latitude = lat;
    birth.longitude = lon;
    const name = params.get(`${prefix}n`);
    if (name) birth.name = name.slice(0, 40);
    if (!tz) return undefined;
  }
  if (tz) birth.timezone = tz.slice(0, 64);

  const offset = params.get(`${prefix}off`);
  if (offset && OFFSET_PATTERN.test(offset)) birth.utcOffset = offset;
  const fold = params.get(`${prefix}fold`);
  if (fold === 'earlier' || fold === 'later') birth.timeDisambiguation = fold;
  return birth;
}

function writeBirth(params: URLSearchParams, prefix: '' | 'b', birth: BirthInput): void {
  params.set(`${prefix}d`, birth.date);
  if (!birth.timeUnknown) params.set(`${prefix}t`, birth.time);
  if (birth.cityId) {
    params.set(`${prefix}c`, birth.cityId);
  } else if (birth.latitude !== undefined && birth.longitude !== undefined) {
    params.set(`${prefix}lat`, String(Number(birth.latitude.toFixed(4))));
    params.set(`${prefix}lon`, String(Number(birth.longitude.toFixed(4))));
    if (birth.name) params.set(`${prefix}n`, birth.name);
    if (!birth.timezone) return;
  }
  if (birth.timezone) params.set(`${prefix}tz`, birth.timezone);
  if (birth.timeUnknown) params.set(`${prefix}tu`, '1');
  if (birth.utcOffset !== undefined && OFFSET_PATTERN.test(birth.utcOffset.trim())) {
    params.set(`${prefix}off`, birth.utcOffset.trim());
  }
  if (birth.timeDisambiguation) params.set(`${prefix}fold`, birth.timeDisambiguation);
}

/** 解析地址栏查询串；没有可识别的参数时返回空对象。 */
export function readShareState(search: string): SharedState {
  const params = new URLSearchParams(search);
  const state: SharedState = {};
  const birth = readBirth(params, '');
  if (birth) state.birth = birth;
  const birthB = readBirth(params, 'b');
  if (birthB) state.birthB = birthB;

  const settings: Partial<WorkspaceSettings> = {};
  const houseSystem = params.get('hs');
  if (houseSystem && HOUSE_SYSTEMS.includes(houseSystem as HouseSystem)) settings.houseSystem = houseSystem as HouseSystem;
  const nodeType = params.get('nt');
  if (nodeType === 'mean' || nodeType === 'true') settings.nodeType = nodeType;
  const minor = params.get('mi');
  if (minor === '1' || minor === '0') settings.includeMinorAspects = minor === '1';
  if (Object.keys(settings).length > 0) state.settings = settings;

  const mode = params.get('m');
  if (mode && MODES.includes(mode as Mode)) state.mode = mode as Mode;
  return state;
}

function sameBirth(a: BirthInput, b: BirthInput): boolean {
  return a.date === b.date
    && (a.time ?? '') === (b.time ?? '')
    && Boolean(a.timeUnknown) === Boolean(b.timeUnknown)
    && a.cityId === b.cityId
    && a.latitude === b.latitude
    && a.longitude === b.longitude
    && a.timezone === b.timezone
    && a.name === b.name
    && a.utcOffset === b.utcOffset
    && a.timeDisambiguation === b.timeDisambiguation;
}

function isDefaultState(birth: BirthInput, birthB: BirthInput | undefined, settings: WorkspaceSettings, mode: Mode): boolean {
  return mode === 'natal'
    && !birthB
    && sameBirth(birth, SAMPLE_BIRTH)
    && settings.houseSystem === DEFAULT_SETTINGS.houseSystem
    && settings.nodeType === DEFAULT_SETTINGS.nodeType
    && settings.includeMinorAspects === DEFAULT_SETTINGS.includeMinorAspects;
}

/** 把盘面状态写成查询串；默认示例盘返回空串，保持地址栏干净。 */
export function buildShareQuery(
  birth: BirthInput,
  birthB: BirthInput | undefined,
  settings: WorkspaceSettings,
  mode: Mode,
): string {
  if (isDefaultState(birth, birthB, settings, mode)) return '';
  const params = new URLSearchParams();
  writeBirth(params, '', birth);
  if (birthB && mode === 'synastry') writeBirth(params, 'b', birthB);
  params.set('hs', settings.houseSystem);
  params.set('nt', settings.nodeType);
  if (settings.includeMinorAspects) params.set('mi', '1');
  params.set('m', mode);
  return params.toString();
}