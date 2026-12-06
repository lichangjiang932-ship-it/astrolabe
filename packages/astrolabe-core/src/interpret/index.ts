import { ELEMENT_NAMES, HOUSES, MODALITY_NAMES, PLANETS, SIGNS, type Element } from '../constants';
import type {
  InterpretationItem,
  InterpretationReport,
  NatalChart,
  PlanetId,
  TransitChart,
} from '../types';
import { signOf } from '../utils/angles';
import { houseOf } from '../astro/houses';
import {
  ASPECT_MEANING,
  ASPECT_PAIR,
  CHART_RULER_NOTE,
  PLANET_IN_HOUSE,
  PLANET_IN_SIGN,
  SIGN_FLAVOR,
  TRANSIT_NOTE,
} from './text';

const PLANET_NAME = new Map(PLANETS.map((p) => [p.id, p.name]));
const SIGN_NAME = (index: number) => SIGNS[index]?.short ?? '';

/** 天体中文名：星体与轴点都要覆盖。 */
function nameOf(id: string): string {
  switch (id) {
    case 'ascendant':
      return '上升点';
    case 'midheaven':
      return '天顶点';
    case 'descendant':
      return '下降点';
    case 'imum-coeli':
      return '天底点';
    case 'north-node':
      return '北交点';
    case 'south-node':
      return '南交点';
    default:
      return PLANET_NAME.get(id as PlanetId) ?? id;
  }
}

/** 星体组合的文本库以中文名做键，且按传统顺序排列，保证「太阳-月亮」与「月亮-太阳」命中同一条。 */
function pairKey(a: string, b: string): string {
  const order = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
  const ia = order.indexOf(a as PlanetId);
  const ib = order.indexOf(b as PlanetId);
  if (ia < 0 || ib < 0) return `${a}-${b}`;
  const first = ia <= ib ? a : b;
  const second = ia <= ib ? b : a;
  return `${nameOf(first)}-${nameOf(second)}`;
}

/** 生成总体基调描述。 */
function buildSummary(chart: NatalChart): string {
  const { distribution } = chart;
  const elements = [
    { key: 'fire' as const, count: distribution.fire },
    { key: 'earth' as const, count: distribution.earth },
    { key: 'air' as const, count: distribution.air },
    { key: 'water' as const, count: distribution.water },
  ].sort((a, b) => b.count - a.count);

  const modalities = [
    { key: 'cardinal' as const, count: distribution.cardinal },
    { key: 'fixed' as const, count: distribution.fixed },
    { key: 'mutable' as const, count: distribution.mutable },
  ].sort((a, b) => b.count - a.count);

  const dominant = elements[0];
  const weakest = elements[elements.length - 1];
  const lead = modalities[0];

  const sunPlacement = chart.placements.find((p) => p.planet === 'sun');
  const sunSign = sunPlacement ? SIGN_NAME(sunPlacement.sign) : '';

  const parts: string[] = [];
  parts.push(
    `这张盘以 ${ELEMENT_NAMES[dominant.key]}能量为主（${dominant.count} 颗星体），${
      dominant.key === 'fire'
        ? '行动力强，偏向主动开创。'
        : dominant.key === 'earth'
          ? '务实稳健，偏向积累与落地。'
          : dominant.key === 'air'
            ? '思辨灵活，偏向沟通与联结。'
            : '感受细腻，偏向情感与关系。'
    }`,
  );
  parts.push(
    `${ELEMENT_NAMES[weakest.key]}能量最少（${weakest.count} 颗），${
      weakest.key === 'fire'
        ? '需要刻意给自己行动的机会。'
        : weakest.key === 'earth'
          ? '容易忽略实际安排与身体感受。'
          : weakest.key === 'air'
            ? '做决定时容易忽略信息与沟通。'
            : '容易在理性判断时忽略情绪信号。'
    }`,
  );
  parts.push(
    `${MODALITY_NAMES[lead.key]}宫位占优（${lead.count} 颗），${
      lead.key === 'cardinal'
        ? '你偏向主动开启而非等待时机。'
        : lead.key === 'fixed'
          ? '你偏向坚持既定方向，不易被带偏。'
          : '你偏向灵活调整，善于随机应变。'
    }`,
  );
  if (sunSign) parts.push(`太阳落在${sunSign}，这是你整张盘的核心叙事。`);
  return parts.join('');
}

/** 关键词：太阳星座 + 主导元素 + 尊贵星体。 */
function buildKeywords(chart: NatalChart): string[] {
  const sun = chart.placements.find((p) => p.planet === 'sun');
  const keywords = new Set<string>();
  if (sun) for (const k of SIGNS[sun.sign].keywords) keywords.add(k);
  const elementCounts: [Element, number][] = [
    ['fire', chart.distribution.fire],
    ['earth', chart.distribution.earth],
    ['air', chart.distribution.air],
    ['water', chart.distribution.water],
  ];
  const dominantElement = elementCounts.sort((a, b) => b[1] - a[1])[0][0];
  keywords.add(
    { fire: '行动力', earth: '务实', air: '思辨', water: '共情' }[dominantElement],
  );
  for (const dignity of chart.dignities) {
    if (dignity.kind === 'domicile' || dignity.kind === 'exaltation') {
      keywords.add(`${nameOf(dignity.planet)}${dignity.name}`);
    }
  }
  return Array.from(keywords);
}

/**
 * 生成本命盘解读报告。
 */
export function interpretChart(chart: NatalChart): InterpretationReport {
  const items: InterpretationItem[] = [];

  // 1. 十星落座与落宫
  for (const placement of chart.placements) {
    const planet = placement.planet;
    const signText = PLANET_IN_SIGN[planet]?.[placement.sign];
    const houseText = PLANET_IN_HOUSE[planet]?.[placement.house - 1];
    if (!signText || !houseText) continue;
    const dignity = chart.dignities.find((d) => d.planet === planet);
    const weight = planet === 'sun' || planet === 'moon' ? 3 : dignity ? 3 : 2;
    items.push({
      id: `planet-${planet}`,
      category: '星体落位',
      title: `${nameOf(planet)}落${SIGN_NAME(placement.sign)}·第${placement.house}宫`,
      keywords: SIGNS[placement.sign].keywords,
      text: `${signText}\n${houseText}${
        dignity ? `\n【${dignity.name}】${dignity.meaning}。` : ''
      }`,
      weight,
    });
  }

  // 2. 命宫与命主
  const ascCuspSign = signOf(chart.cusps[0]);
  items.push({
    id: 'ascendant',
    category: '命宫',
    title: `命宫${SIGN_NAME(ascCuspSign)}（上升 ${Math.floor(
      chart.angles.ascendant % 30,
    )}°）`,
    keywords: SIGNS[ascCuspSign].keywords,
    text:
      `上升点是你面对世界的第一道滤镜，${SIGNS[ascCuspSign].name}的行事方式会优先于其他星座表达。` +
      SIGN_FLAVOR[ascCuspSign],
    weight: 3,
  });
  if (chart.chartRuler) {
    items.push({
      id: 'chart-ruler',
      category: '命宫',
      title: `命主${nameOf(chart.chartRuler.planet)}落第${chart.chartRuler.house}宫`,
      keywords: ['命主'],
      text: `${CHART_RULER_NOTE[chart.chartRuler.planet] ?? ''}命主落在${
        SIGNS[chart.chartRuler.sign].short
      }，把它放在第${chart.chartRuler.house}宫：${
        HOUSES[chart.chartRuler.house - 1]?.topic ?? ''
      }。`,
      weight: 3,
    });
  }

  // 3. 十二宫宫头星座
  chart.cusps.forEach((cusp, index) => {
    const signIndex = signOf(cusp);
    const house = HOUSES[index];
    if (!house) return;
    items.push({
      id: `house-cusp-${index + 1}`,
      category: '宫头',
      title: `${house.name}宫头${SIGNS[signIndex].short}`,
      keywords: [house.keyword],
      text: `宫头为${SIGNS[signIndex].name}：${SIGN_FLAVOR[signIndex]}该宫主题为${house.topic}，${
        house.keyword
      }是这个领域的底色。`,
      weight: index === 0 || index === 3 || index === 6 || index === 9 ? 2 : 1,
    });
  });

  // 4. 主要相位
  for (const aspect of chart.aspects) {
    const key = pairKey(String(aspect.from), String(aspect.to));
    const specific = ASPECT_PAIR[key];
    const general = ASPECT_MEANING[aspect.name];
    if (!specific && !general) continue;
    const involvesLuminary = aspect.from === 'sun' || aspect.to === 'sun' || aspect.from === 'moon' || aspect.to === 'moon';
    items.push({
      id: `aspect-${aspect.from}-${aspect.to}`,
      category: '相位',
      title: `${nameOf(String(aspect.from))}${aspect.name}${nameOf(String(aspect.to))}`,
      keywords: [aspect.name],
      text: `${specific ? `${specific}\n` : ''}${general ?? ''}（实际角距 ${aspect.angle.toFixed(
        1,
      )}°，偏离 ${aspect.orb.toFixed(1)}°）`,
      weight: involvesLuminary ? 3 : 2,
    });
  }

  // 5. 尊贵状态
  for (const dignity of chart.dignities) {
    items.push({
      id: `dignity-${dignity.planet}`,
      category: '尊贵',
      title: `${nameOf(dignity.planet)}${dignity.name}`,
      keywords: [dignity.name],
      text: dignity.meaning,
      weight: 2,
    });
  }

  items.sort((a, b) => b.weight - a.weight);

  return {
    summary: buildSummary(chart),
    keywords: buildKeywords(chart),
    items,
  };
}

/**
 * 生成行运解读。
 */
export function interpretTransit(transit: TransitChart, natal: NatalChart): InterpretationItem[] {
  const items: InterpretationItem[] = [];
  for (const aspect of transit.aspects) {
    const note = TRANSIT_NOTE[aspect.name];
    if (!note) continue;
    const involvesSunMoon =
      aspect.from === 'sun' || aspect.to === 'sun' || aspect.from === 'moon' || aspect.to === 'moon';

    // 行运星落在本命盘的哪一宫，往往比相位本身更能说明「这件事发生在哪个领域」
    const transitPlanet = transit.planets.find((planet) => planet.id === aspect.from);
    const houseNote = transitPlanet
      ? (() => {
          const house = houseOf(transitPlanet.longitude, natal.cusps);
          const houseDef = HOUSES[house - 1];
          return houseDef ? `行运${nameOf(aspect.from)}此时落在本命盘第 ${house} 宫（${houseDef.alias}：${houseDef.topic}）。` : '';
        })()
      : '';

    items.push({
      id: `transit-${aspect.from}-${aspect.to}-${aspect.aspect}`,
      category: '行运',
      title: `行运${nameOf(String(aspect.from))}${aspect.name}本命${nameOf(String(aspect.to))}`,
      keywords: [aspect.name],
      text: `${note}${houseNote}`,
      weight: involvesSunMoon ? 3 : 2,
    });
  }
  return items;
}
