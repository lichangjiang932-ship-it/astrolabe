import { DIGNITY_MEANING, DIGNITY_NAMES, DIGNITY_TABLES } from '../constants';
import type { Dignity, PlanetId } from '../types';
import { signOf } from '../utils/angles';

/**
 * 计算星体的尊贵状态（入庙 / 旺相 / 失势 / 落陷）。
 * 一颗星可同时落在多个尊贵星座（如水星在处女：既入庙又旺相），
 * 同一时刻只取最强的一档：入庙 > 旺相 > 失势 > 落陷。
 */
export function computeDignities(
  positions: readonly { id: PlanetId; longitude: number }[],
): Dignity[] {
  const result: Dignity[] = [];
  for (const position of positions) {
    const table = DIGNITY_TABLES[position.id];
    const sign = signOf(position.longitude);
    let kind: Dignity['kind'] | null = null;
    if (table.domicile.includes(sign)) kind = 'domicile';
    else if (table.exaltation.includes(sign)) kind = 'exaltation';
    else if (table.detriment.includes(sign)) kind = 'detriment';
    else if (table.fall.includes(sign)) kind = 'fall';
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
