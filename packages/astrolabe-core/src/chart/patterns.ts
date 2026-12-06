import { PLANETS } from '../constants';
import type { Aspect, AspectBody, NatalChart, PlanetId } from '../types';

export type AspectPatternKind =
  | 'grand-trine'
  | 't-square'
  | 'grand-cross'
  | 'kite'
  | 'yod'
  | 'mystic-rectangle';

export interface AspectPattern {
  id: string;
  kind: AspectPatternKind;
  planets: PlanetId[];
  aspects: Aspect[];
  /** 构成图形的相位偏离精确角度的平均值（度）。 */
  meanOrb: number;
  apex?: PlanetId;
}

const planetIds = PLANETS.map(({ id }) => id).sort();
const planetIndex = new Map<AspectBody, number>(planetIds.map((id, index) => [id, index]));
const planetCount = planetIds.length;

function pairIndex(a: number, b: number): number {
  return a < b ? a * planetCount + b : b * planetCount + a;
}

function pattern(
  kind: AspectPatternKind,
  planets: PlanetId[],
  aspects: Aspect[],
  apex?: PlanetId,
): AspectPattern {
  planets.sort();
  const id = `${kind}:${planets.join('-')}`;
  const meanOrb = aspects.reduce((sum, aspect) => sum + aspect.orb, 0) / aspects.length;
  const result: AspectPattern = { id, kind, planets, aspects, meanOrb };
  if (apex !== undefined) result.apex = apex;
  return result;
}

/** 只从本命盘已有的行星相位识别图形，沿用排盘的容许度与次要相位设置。 */
export function detectAspectPatterns(chart: Pick<NatalChart, 'birth' | 'aspects'>): AspectPattern[] {
  if (chart.birth.input.timeUnknown) return [];

  const edges = new Array<Aspect | undefined>(planetCount * planetCount);
  for (const aspect of chart.aspects) {
    const a = planetIndex.get(aspect.from);
    const b = planetIndex.get(aspect.to);
    if (a === undefined || b === undefined) continue;
    const index = pairIndex(a, b);
    const existing = edges[index];
    if (!existing || aspect.orb < existing.orb) edges[index] = aspect;
  }

  const between = (a: number, b: number) => edges[pairIndex(a, b)];
  const triangles: AspectPattern[] = [];
  const quadrilaterals: AspectPattern[] = [];
  for (let a = 0; a < planetCount; a++) {
    for (let b = a + 1; b < planetCount; b++) {
      const ab = between(a, b);
      if (!ab || (ab.aspect !== 'trine' && ab.aspect !== 'sextile' && ab.aspect !== 'opposition')) continue;
      // 大三角只从最先的一对拱相出发；其余图形以六合或对分相为底边。
      const start = ab.aspect === 'trine' ? b + 1 : 0;
      for (let c = start; c < planetCount; c++) {
        if (c === a || c === b) continue;
        const ac = between(a, c);
        const bc = between(b, c);
        if (!ac || !bc) continue;

        if (ab.aspect === 'trine') {
          if (ac.aspect === 'trine' && bc.aspect === 'trine') {
            triangles.push(pattern('grand-trine', [planetIds[a], planetIds[b], planetIds[c]], [ab, ac, bc]));
          }
          continue;
        }
        if (ab.aspect === 'sextile') {
          if (ac.aspect === 'quincunx' && bc.aspect === 'quincunx') {
            triangles.push(pattern('yod', [planetIds[a], planetIds[b], planetIds[c]], [ab, ac, bc], planetIds[c]));
          }
          continue;
        }

        const squareLegs = ac.aspect === 'square' && bc.aspect === 'square';
        const trineAndSextile = (ac.aspect === 'trine' && bc.aspect === 'sextile') ||
          (ac.aspect === 'sextile' && bc.aspect === 'trine');
        if (squareLegs) {
          triangles.push(pattern('t-square', [planetIds[a], planetIds[b], planetIds[c]], [ab, ac, bc], planetIds[c]));
        }
        if (!squareLegs && !trineAndSextile) continue;

        for (let d = c + 1; d < planetCount; d++) {
          if (d === a || d === b) continue;
          const cd = between(c, d);
          const ad = between(a, d);
          const bd = between(b, d);
          if (!cd || !ad || !bd) continue;

          if (cd.aspect === 'opposition' && a < c && ad.aspect === bc.aspect && bd.aspect === ac.aspect) {
            // 每个双对分图形只从较先的对分轴出发；其余四边全刑或拱相与六合交替。
            const kind = squareLegs ? 'grand-cross' : 'mystic-rectangle';
            quadrilaterals.push(pattern(kind, [planetIds[a], planetIds[b], planetIds[c], planetIds[d]], [ab, ac, ad, bc, bd, cd]));
          } else if (trineAndSextile && cd.aspect === 'trine' && ad.aspect === ac.aspect && bd.aspect === bc.aspect) {
            const apex = ac.aspect === 'sextile' ? planetIds[a] : planetIds[b];
            quadrilaterals.push(pattern('kite', [planetIds[a], planetIds[b], planetIds[c], planetIds[d]], [ab, ac, ad, bc, bd, cd], apex));
          }
        }
      }
    }
  }

  const visible = quadrilaterals.length === 0 ? triangles : triangles.filter(({ kind, planets }) => {
    const parentKind = kind === 't-square' ? 'grand-cross' : kind === 'grand-trine' ? 'kite' : undefined;
    return parentKind === undefined || !quadrilaterals.some((parent) =>
      parent.kind === parentKind && planets.every((planet) => planet !== parent.apex && parent.planets.includes(planet)),
    );
  });
  visible.push(...quadrilaterals);
  return visible.sort((a, b) => a.meanOrb - b.meanOrb || a.id.localeCompare(b.id));
}
