import { DIGNITY_MEANING, DIGNITY_NAMES, DIGNITY_TABLES } from '../constants';
import type { Dignity, PlanetId } from '../types';
import { signOf } from '../utils/angles';

/**
 * 计算星体的尊贵状态（庙 / 旺 / 势 / 陷）。
 * 以现代守护星为准，天蝎、水瓶、双鱼采用传统守护星。
 */
export function computeDignities(
  positions: readonly { id: PlanetId; longitude: number }[],
): Dignity[] {
  const result: Dignity[] = [];
  for (const position of positions) {
    const table = DIGNITY_TABLES[position.id];
    const sign = signOf(position.longitude);
    let kind: Dignity['kind'] | null = null;
    if (sign === table.domicile) kind = 'domicile';
    else if (sign === table.exaltation) kind = 'exaltation';
    else if (sign === table.detriment) kind = 'detriment';
    else if (sign === table.fall) kind = 'fall';
    if (!kind) continue;
    result.push({
      planet: position.id,
      kind,
      name: DIGNITY_NAMES[kind],
      meaning: DIGNITY_MEANING[kind],
    });
  }
  return result;
}
