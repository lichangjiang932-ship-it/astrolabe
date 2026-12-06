import { norm360 } from '../utils/angles';

export interface MoonPhase {
  /** 日月黄经差，0-360° */
  elongation: number;
  /** 被照亮的比例 0-1 */
  illumination: number;
  /** 阶段序号 0-7 */
  index: number;
  /** 中文阶段名 */
  name: string;
  /** 英文阶段名 */
  nameEn: string;
}

const PHASES: { name: string; nameEn: string }[] = [
  { name: '新月', nameEn: 'New Moon' },
  { name: '娥眉月', nameEn: 'Waxing Crescent' },
  { name: '上弦月', nameEn: 'First Quarter' },
  { name: '盈凸月', nameEn: 'Waxing Gibbous' },
  { name: '满月', nameEn: 'Full Moon' },
  { name: '亏凸月', nameEn: 'Waning Gibbous' },
  { name: '下弦月', nameEn: 'Last Quarter' },
  { name: '残月', nameEn: 'Waning Crescent' },
];

/**
 * 计算月相。
 *
 * 日月黄经差为 0 时是新月，180° 时是满月；
 * 被照亮的比例 = (1 − cos 日月黄经差) / 2。
 */
export function computeMoonPhase(sunLongitude: number, moonLongitude: number): MoonPhase {
  // 必须归一化到 0–360°：norm180 会给出负数，导致阶段下标越界
  const elongation = norm360(moonLongitude - sunLongitude);
  const illumination = (1 - Math.cos((elongation * Math.PI) / 180)) / 2;
  const index = Math.round(elongation / 45) % 8;
  return {
    elongation,
    illumination,
    index,
    name: PHASES[index].name,
    nameEn: PHASES[index].nameEn,
  };
}
