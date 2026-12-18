import { describe, expect, it } from 'vitest';
import { computeDignities } from '../src/astro/dignity';
import { computeNatalChart } from '../src/chart/natal';
import { DIGNITY_TABLES, DIGNITY_NAMES, PLANETS, SIGNS } from '../src/constants';
import type { PlanetId } from '../src/types';

const signIndex = (id: string) => SIGNS.findIndex((sign) => sign.id === id);

describe('行星尊贵表', () => {
  it('庙与陷、旺与落互为对宫，且星座序号合法', () => {
    for (const planet of PLANETS) {
      const table = DIGNITY_TABLES[planet.id];
      for (const list of [table.domicile, table.exaltation, table.detriment, table.fall]) {
        expect(list.length).toBeGreaterThan(0);
        for (const index of list) {
          expect(index).toBeGreaterThanOrEqual(0);
          expect(index).toBeLessThan(12);
        }
      }
      for (const index of table.domicile) expect(table.detriment).toContain((index + 6) % 12);
      for (const index of table.detriment) expect(table.domicile).toContain((index + 6) % 12);
      for (const index of table.exaltation) expect(table.fall).toContain((index + 6) % 12);
      for (const index of table.fall) expect(table.exaltation).toContain((index + 6) % 12);
    }
  });

  it('十二星座各有守护星，现代守护星都出现在入庙列表中', () => {
    const rulers = new Map<number, PlanetId[]>();
    for (const planet of PLANETS) {
      for (const index of DIGNITY_TABLES[planet.id].domicile) {
        rulers.set(index, [...(rulers.get(index) ?? []), planet.id]);
      }
    }
    expect(rulers.size).toBe(12);
    for (const sign of SIGNS) {
      const index = signIndex(sign.id);
      expect(rulers.get(index)).toContain(sign.ruler);
      expect(DIGNITY_TABLES[sign.ruler].domicile).toContain(index);
    }
    expect(rulers.get(7)).toContain('pluto');
    expect(rulers.get(7)).toContain('mars');
    expect(rulers.get(10)).toContain('uranus');
    expect(rulers.get(11)).toContain('neptune');
  });

  it('七曜依 Lilly 经典表，三王星依现代通行口径', () => {
    const idx = (id: string) => signIndex(id);
    expect(DIGNITY_TABLES.venus).toEqual({ domicile: [idx('taurus'), idx('libra')], exaltation: [idx('pisces')], detriment: [idx('aries'), idx('scorpio')], fall: [idx('virgo')] });
    expect(DIGNITY_TABLES.jupiter).toEqual({ domicile: [idx('sagittarius'), idx('pisces')], exaltation: [idx('cancer')], detriment: [idx('gemini'), idx('virgo')], fall: [idx('capricorn')] });
    expect(DIGNITY_TABLES.saturn).toEqual({ domicile: [idx('capricorn'), idx('aquarius')], exaltation: [idx('libra')], detriment: [idx('cancer'), idx('leo')], fall: [idx('aries')] });
    expect(DIGNITY_TABLES.uranus).toEqual({ domicile: [idx('aquarius')], exaltation: [idx('scorpio')], detriment: [idx('leo')], fall: [idx('taurus')] });
    expect(DIGNITY_TABLES.neptune).toEqual({ domicile: [idx('pisces')], exaltation: [idx('leo')], detriment: [idx('virgo')], fall: [idx('aquarius')] });
    expect(DIGNITY_TABLES.pluto).toEqual({ domicile: [idx('scorpio')], exaltation: [idx('aries')], detriment: [idx('taurus')], fall: [idx('libra')] });
  });
});

describe('computeDignities', () => {
  const at = (id: PlanetId, longitude: number) => computeDignities([{ id, longitude }]);

  it('识别单星座的庙旺陷落', () => {
    expect(at('sun', 10)[0]).toMatchObject({ kind: 'exaltation', name: DIGNITY_NAMES.exaltation });
    expect(at('moon', 280)[0]).toMatchObject({ kind: 'detriment' });
    expect(at('saturn', 280)[0]).toMatchObject({ kind: 'domicile' });
    expect(at('jupiter', 100)[0]).toMatchObject({ kind: 'exaltation' });
    expect(at('jupiter', 280)[0]).toMatchObject({ kind: 'fall' });
    expect(at('pluto', 10)[0]).toMatchObject({ kind: 'exaltation' });
  });

  it('双重守护星座与对宫失势都能命中', () => {
    expect(at('venus', 10)[0]).toMatchObject({ kind: 'detriment' }); // 金星白羊 → 失势
    expect(at('venus', 190)[0]).toMatchObject({ kind: 'domicile' }); // 金星天秤 → 入庙
    expect(at('mars', 100)[0]).toMatchObject({ kind: 'fall' }); // 火星巨蟹 → 落陷
    expect(at('mars', 190)[0]).toMatchObject({ kind: 'detriment' }); // 火星天秤 → 失势
    expect(at('venus', 70)[0]).toBeUndefined(); // 金星双子 → 中性
  });

  it('同时入庙又旺相时（水星处女）取较强的一档', () => {
    const [mercury] = at('mercury', 160);
    expect(mercury).toMatchObject({ planet: 'mercury', kind: 'domicile' });
  });

  it('示例盘：金星白羊失势、木星巨蟹旺相、月亮摩羯失势、土星摩羯入庙、冥王天蝎入庙', () => {
    const chart = computeNatalChart({ date: '1990-05-15', time: '12:00', cityId: 'beijing' });
    const map = Object.fromEntries(chart.dignities.map((item) => [item.planet, item.kind]));
    expect(map).toEqual({
      venus: 'detriment',
      jupiter: 'exaltation',
      moon: 'detriment',
      saturn: 'domicile',
      pluto: 'domicile',
    });
  });
});