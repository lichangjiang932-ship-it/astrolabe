import { describe, expect, it } from 'vitest';
import { computeDateOnlyChart, computeNatalChart, resolveBirth } from '../src';
import { computeTransitChart } from '../src/chart/transit';
import { computeProfections } from '../src/chart/profections';
import { interpretChart, interpretTransit } from '../src/interpret';
import { searchCities, getCityById, CITIES } from '../src/data/cities';
import { houseOf } from '../src/astro/houses';
import { signOf, norm180 } from '../src/utils/angles';
import { SIGNS } from '../src/constants';
import { PLANET_ORDER, positionAt } from '../src/astro/ephemeris';
import { PLANET_IN_HOUSE, PLANET_IN_SIGN } from '../src/interpret/text';

const birth = {
  date: '1990-05-15',
  time: '12:00',
  cityId: 'beijing',
};

describe('本命盘组装', () => {
  const chart = computeNatalChart(birth);

  it('应解析出正确的出生时刻与地点', () => {
    expect(chart.birth.utcDate.toISOString()).toBe('1990-05-15T03:00:00.000Z');
    expect(chart.birth.location.name).toBe('北京');
    expect(chart.birth.location.timezone).toBe('Asia/Shanghai');
    expect(chart.birth.daylightSaving).toBe(true);
  });

  it('应包含十大星体与四个轴点', () => {
    expect(chart.planets).toHaveLength(10);
    expect(chart.points.map((p) => p.id)).toContain('ascendant');
    expect(chart.points.map((p) => p.id)).toContain('midheaven');
  });

  it('每个星体都应有落宫与落座', () => {
    for (const placement of chart.placements) {
      expect(placement.house).toBeGreaterThanOrEqual(1);
      expect(placement.house).toBeLessThanOrEqual(12);
      expect(placement.sign).toBe(signOf(
        chart.planets.find((p) => p.id === placement.planet)!.longitude,
      ));
      expect(
        houseOf(
          chart.planets.find((p) => p.id === placement.planet)!.longitude,
          chart.cusps,
        ),
      ).toBe(placement.house);
    }
  });

  it('元素分布应合计为十颗星体', () => {
    const total =
      chart.distribution.fire +
      chart.distribution.earth +
      chart.distribution.air +
      chart.distribution.water;
    expect(total).toBe(10);
  });

  it('应给出命主信息', () => {
    expect(chart.chartRuler).not.toBeNull();
    expect(chart.chartRuler?.house).toBeGreaterThanOrEqual(1);
  });

  it('直接指定经纬度与时区应与城市库结果一致', () => {
    const city = getCityById('beijing')!;
    const manual = computeNatalChart({
      date: '1990-05-15',
      time: '12:00',
      latitude: city.latitude,
      longitude: city.longitude,
      timezone: city.timezone,
    });
    expect(manual.angles.ascendant).toBeCloseTo(chart.angles.ascendant, 9);
    expect(manual.cusps[10]).toBeCloseTo(chart.cusps[10], 9);
  });

  it('旧版完整盘在未知时间时仍以正午为近似', () => {
    const unknown = computeNatalChart({ ...birth, time: '23:59', timeUnknown: true });
    expect(unknown.birth.utcDate.toISOString()).toBe('1990-05-15T03:00:00.000Z');
  });

  it.each([
    { field: '非有限纬度', overrides: { latitude: Number.NaN }, error: /纬度.*-90.*90/ },
    { field: '越界纬度', overrides: { latitude: -91 }, error: /纬度.*-90.*90/ },
    { field: '非有限经度', overrides: { longitude: Number.POSITIVE_INFINITY }, error: /经度.*-180.*180/ },
    { field: '越界经度', overrides: { longitude: 181 }, error: /经度.*-180.*180/ },
    { field: '缺少时区', overrides: { timezone: undefined }, error: /缺少时区.*Asia\/Shanghai/ },
    { field: '无效时区', overrides: { timezone: 'Example/Invalid' }, error: /无效时区.*Asia\/Shanghai/ },
  ])('拒绝$field', ({ overrides, error }) => {
    expect(() => resolveBirth({
      date: birth.date, time: birth.time, latitude: 39.9, longitude: 116.4, timezone: 'Asia/Shanghai',
      ...overrides,
    })).toThrow(error);
  });
});

describe('仅日期星体资料', () => {
  it.each([
    { timezone: 'America/New_York', date: '2021-03-14',
      start: '2021-03-14T05:00:00Z', noon: '2021-03-14T16:00:00Z', end: '2021-03-15T03:59:59.999Z' },
    { timezone: 'America/New_York', date: '2021-11-07',
      start: '2021-11-07T04:00:00Z', noon: '2021-11-07T17:00:00Z', end: '2021-11-08T04:59:59.999Z' },
    { timezone: 'America/Sao_Paulo', date: '2018-11-04',
      start: '2018-11-04T03:00:00Z', noon: '2018-11-04T14:00:00Z', end: '2018-11-05T01:59:59.999Z' },
    { timezone: 'Pacific/Apia', date: '2011-12-29',
      start: '2011-12-29T10:00:00Z', noon: '2011-12-29T22:00:00Z', end: '2011-12-30T09:59:59.999Z' },
  ])('$timezone $date 以当地正午为参考，取实际日界的月亮位置', ({ timezone, date, start, noon, end }) => {
    const chart = computeDateOnlyChart({ ...birth, date, time: '03:45', timezone });
    const expectedNoon = new Date(noon);
    expect(chart.birth.utcDate).toEqual(expectedNoon);
    expect(chart.planets.find((planet) => planet.id === 'sun')?.longitude)
      .toBeCloseTo(positionAt('sun', expectedNoon).longitude, 9);
    expect(chart.moonRange.start).toBeCloseTo(positionAt('moon', new Date(start)).longitude, 9);
    expect(chart.moonRange.end).toBeCloseTo(positionAt('moon', new Date(end)).longitude, 9);
  });

  it('拒绝 Samoa 换日线跳过的整天，而不是把日期顺延', () => {
    expect(() => computeDateOnlyChart({ ...birth, date: '2011-12-30', timezone: 'Pacific/Apia' }))
      .toThrow(/2011-12-30.*Pacific\/Apia.*不存在/);
  });

  it('正午被跳过时在所选日期内选取参考时刻并提示', () => {
    const chart = computeDateOnlyChart({ ...birth, date: '2000-01-15', timezone: 'Africa/Khartoum' });
    expect(chart.birth.utcDate.toISOString()).toBe('2000-01-15T10:00:00.000Z');
    expect(chart.birth.timeNote).toContain('正午不存在');
  });

  it('月亮跨越双鱼座与白羊座时按时间而不是经度排列端点', () => {
    const { moonRange } = computeDateOnlyChart({ ...birth, date: '2024-04-07', timezone: 'UTC' });
    expect(SIGNS[signOf(moonRange.start)].id).toBe('pisces');
    expect(SIGNS[signOf(moonRange.end)].id).toBe('aries');
  });
});

describe('行运盘', () => {
  it('应计算出行运星体与本命相位', () => {
    const chart = computeNatalChart(birth);
    const transit = computeTransitChart(chart, new Date(Date.UTC(2025, 0, 15, 12, 0, 0)));
    expect(transit.planets).toHaveLength(10);
    expect(transit.aspects.length).toBeGreaterThan(0);
    expect(transit.highlights.length).toBeGreaterThan(0);
  });

  it('行运相位不应混入本命相位', () => {
    const chart = computeNatalChart(birth);
    const transit = computeTransitChart(chart, new Date(Date.UTC(2025, 0, 15, 12, 0, 0)));

    const transitLongitudes = new Map<string, number>(
      transit.planets.map((p) => [p.id, p.longitude] as [string, number]),
    );
    const natalLongitudes = new Map<string, number>([
      ...chart.planets.map((p) => [p.id, p.longitude] as [string, number]),
      ['ascendant', chart.angles.ascendant],
      ['midheaven', chart.angles.midheaven],
    ]);

    for (const aspect of transit.aspects) {
      const from = transitLongitudes.get(String(aspect.from));
      const to = natalLongitudes.get(String(aspect.to));
      expect(from, `行运相位的起点必须是行运星：${aspect.from}`).toBeDefined();
      expect(to, `行运相位的终点必须是本命盘天体：${aspect.to}`).toBeDefined();
      // 角距必须由「行运星当前位置」与「本命位置」算出，
      // 否则说明混入了本命-本命的相位。
      const separation = Math.abs(norm180((to as number) - (from as number)));
      expect(Math.abs(separation - aspect.angle)).toBeLessThan(1e-6);
    }

    const keys = transit.aspects.map((a) => `${a.from}-${a.to}-${a.aspect}`);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it.each([
    { days: -1, applying: true },
    { days: 1, applying: false },
  ])('行运太阳与本命太阳：距出生 $days 天，入相为 $applying', ({ days, applying }) => {
    const chart = computeNatalChart(birth);
    const at = new Date(chart.birth.utcDate.getTime() + days * 86400000);
    const transit = computeTransitChart(chart, at);
    const solarConjunction = transit.aspects.find((a) => a.from === 'sun' && a.to === 'sun');
    expect(solarConjunction).toMatchObject({ aspect: 'conjunction', applying });
  });

  it('太阳提示应包含同名行运合相，不应把本命轴点误报成行运天体', () => {
    const chart = computeNatalChart(birth);
    const sun = chart.planets.find((p) => p.id === 'sun')!;
    const natal = { ...chart, angles: { ...chart.angles, ascendant: sun.longitude } };
    const transit = computeTransitChart(natal, new Date(chart.birth.utcDate.getTime() + 86400000));

    expect(transit.aspects).toContainEqual(expect.objectContaining({
      from: 'sun', to: 'ascendant', aspect: 'conjunction',
    }));
    const solarHighlight = transit.highlights.find(({ planet }) => planet === 'sun')!;
    expect(solarHighlight.text.split('、')).toContain('太阳合相本命太阳');
    expect(solarHighlight.text).not.toContain('ascendant');
  });

  it('改变行运日期后相位应随之改变', () => {    const chart = computeNatalChart(birth);
    const a = computeTransitChart(chart, new Date(Date.UTC(2025, 0, 15, 12, 0, 0)));
    const b = computeTransitChart(chart, new Date(Date.UTC(2025, 6, 15, 12, 0, 0)));
    const lonA = a.planets.find((p) => p.id === 'jupiter')!.longitude;
    const lonB = b.planets.find((p) => p.id === 'jupiter')!.longitude;
    expect(Math.abs(lonA - lonB)).toBeGreaterThan(5);
    // 本命盘保持不变
    expect(chart.angles.ascendant).toBeCloseTo(computeNatalChart(birth).angles.ascendant, 9);
  });
});

describe('年度流年', () => {
  it.each([
    { date: '2000-01-01', time: '00:30', cityId: 'beijing', utcYear: 1999 },
    { date: '2000-12-31', time: '22:00', cityId: 'los-angeles', utcYear: 2001 },
  ])('$cityId $date：流年年份以本地出生年月为准', ({ date, time, cityId, utcYear }) => {
    const chart = computeNatalChart({ date, time, cityId });
    expect(chart.birth.utcDate.getUTCFullYear()).toBe(utcYear);
    const [profection] = computeProfections(chart, { fromAge: 26, toAge: 26 });
    expect(profection.year).toBe(2026);
  });
});

describe('解读', () => {
  it('应生成基调、关键词与条目', () => {
    const chart = computeNatalChart(birth);
    const report = interpretChart(chart);
    expect(report.summary.length).toBeGreaterThan(30);
    expect(report.keywords.length).toBeGreaterThan(0);
    expect(report.items.length).toBeGreaterThan(20);
    for (const item of report.items) {
      expect(item.title.length).toBeGreaterThan(0);
      expect(item.text.length).toBeGreaterThan(5);
    }
  });

  it('每个星体都应给出「落座 + 落宫」两段解读', () => {
    const chart = computeNatalChart(birth);
    const report = interpretChart(chart);
    for (const placement of chart.placements) {
      const item = report.items.find((i) => i.id === `planet-${placement.planet}`);
      expect(item, `缺少 ${placement.planet} 的解读`).toBeDefined();
      // 落宫与落座各一段
      expect((item as { text: string }).text.split('\n').length).toBeGreaterThanOrEqual(2);
      expect((item as { text: string }).text).toContain('宫');
    }
  });

  it('行运解读应产出条目', () => {
    const chart = computeNatalChart(birth);
    const transit = computeTransitChart(chart, new Date(Date.UTC(2025, 0, 15, 12, 0, 0)));
    expect(interpretTransit(transit, chart).length).toBeGreaterThan(0);
  });

  it('相位标题应使用中文名，不出现原始 id', () => {
    const chart = computeNatalChart(birth);
    const report = interpretChart(chart);
    const titles = report.items.map((item) => item.title).join(' ');
    expect(titles).not.toMatch(/ascendant|midheaven|north-node/);
    expect(titles).toContain('上升点');
  });

  it('星体组合应命中专属解读文本', () => {
    const chart = computeNatalChart(birth);
    const report = interpretChart(chart);
    const aspectItems = report.items.filter((item) => item.category === '相位');
    const withSpecificText = aspectItems.filter((item) => item.text.split('\n').length > 1);
    expect(withSpecificText.length).toBeGreaterThan(0);
  });
});

describe('城市库', () => {
  it('应支持中文与拼音搜索', () => {
    expect(searchCities('北京')[0]?.name).toBe('北京');
    expect(searchCities('shanghai')[0]?.nameEn).toBe('Shanghai');
    expect(searchCities('shang')[0]?.nameEn).toBe('Shanghai');
    expect(searchCities('东京')[0]?.name).toBe('东京');
  });

  it('城市 id 必须唯一，且能原样取回', () => {
    const ids = new Set(CITIES.map((city) => city.id));
    expect(ids.size).toBe(CITIES.length);
    for (const city of CITIES) {
      const found = getCityById(city.id);
      expect(found, `无法按 id 取回 ${city.name}`).toBeDefined();
      expect(found?.name).toBe(city.name);
    }
  });

  it('同名城市应能各自取回，不能互相覆盖', () => {
    expect(getCityById('suzhou-jiangsu')?.name).toBe('苏州');
    expect(getCityById('suzhou-anhui')?.name).toBe('宿州');
    expect(getCityById('taizhou-zhejiang')?.name).toBe('台州');
    expect(getCityById('taizhou-jiangsu')?.name).toBe('泰州');
    expect(getCityById('fuzhou-fujian')?.name).toBe('福州');
    expect(getCityById('fuzhou-jiangxi')?.name).toBe('抚州');
    // 歧义的基础拼音不应武断地指向其中之一
    expect(getCityById('suzhou')).toBeUndefined();
  });

  it('应覆盖主要城市', () => {
    expect(searchCities('', 500).length).toBeGreaterThan(300);
    expect(getCityById('london')?.timezone).toBe('Europe/London');
  });
});

describe('解读文本完整性', () => {
  it('每颗星体的落座与落宫文案都应有 12 条', () => {
    for (const planet of PLANET_ORDER) {
      expect(PLANET_IN_SIGN[planet]?.length, `${planet} 落座文案缺项`).toBe(12);
      expect(PLANET_IN_HOUSE[planet]?.length, `${planet} 落宫文案缺项`).toBe(12);
      for (const [index, text] of (PLANET_IN_SIGN[planet] ?? []).entries()) {
        expect(text.length, `${planet} 第 ${index + 1} 宫落座文案为空`).toBeGreaterThan(5);
      }
      for (const [index, text] of (PLANET_IN_HOUSE[planet] ?? []).entries()) {
        expect(text.length, `${planet} 第 ${index + 1} 宫落宫文案为空`).toBeGreaterThan(5);
        expect(text).toContain('宫');
      }
    }
  });

  it('命宫文案应使用真实宫头星座，而不是固定文案', () => {
    const chart = computeNatalChart(birth);
    const report = interpretChart(chart);
    const item = report.items.find((i) => i.id === 'ascendant');
    expect(item).toBeDefined();
    const ascSign = SIGNS[Math.floor(chart.cusps[0] / 30) % 12];
    expect(item?.title).toContain(ascSign.short);
    expect(item?.text).toContain(ascSign.name);
  });

  it('宫头文案应使用各自宫头的真实星座', () => {
    const chart = computeNatalChart(birth);
    const report = interpretChart(chart);
    chart.cusps.forEach((cusp, index) => {
      const item = report.items.find((i) => i.id === `house-cusp-${index + 1}`);
      const sign = SIGNS[Math.floor(cusp / 30) % 12];
      expect(item?.title, `第 ${index + 1} 宫宫头文案缺失`).toBeDefined();
      expect(item?.title).toContain(sign.short);
    });
  });
});
