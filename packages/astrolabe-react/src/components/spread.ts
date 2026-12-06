/**
 * 星体在盘面上的排布：真实黄经决定位置；当两颗星体过于接近时，
 * 沿圆周做最小间隔展开，避免符号与文字重叠（真实度数仍以标签显示）。
 */

export interface SpreadInput {
  id: string;
  longitude: number;
}

/** 计算展开后的显示黄经。 */
export function spreadLongitudes(
  items: readonly SpreadInput[],
  minSeparation: number,
): Record<string, number> {
  const result: Record<string, number> = {};
  if (items.length === 0) return result;

  const ordered = [...items].sort((a, b) => a.longitude - b.longitude);

  // 1. 把彼此靠得很近的星体归为一组
  const groups: SpreadInput[][] = [];
  let current: SpreadInput[] = [];
  for (const item of ordered) {
    const previous = current[current.length - 1];
    if (!previous || item.longitude - previous.longitude < minSeparation) {
      current.push(item);
    } else {
      groups.push(current);
      current = [item];
    }
  }
  if (current.length > 0) groups.push(current);

  // 2. 组内均匀展开，并以原中心对齐
  for (const group of groups) {
    if (group.length === 1) {
      result[group[0].id] = group[0].longitude;
      continue;
    }
    const center = (group[0].longitude + group[group.length - 1].longitude) / 2;
    const span = (group.length - 1) * minSeparation;
    group.forEach((item, index) => {
      result[item.id] = center - span / 2 + index * minSeparation;
    });
  }

  // 3. 松弛迭代，保证相邻星体（含 0°/360° 回绕）间隔不小于最小值
  for (let iteration = 0; iteration < 80; iteration++) {
    const sorted = Object.entries(result)
      .map(([id, longitude]) => ({ id, longitude }))
      .sort((a, b) => a.longitude - b.longitude);
    let moved = false;
    for (let index = 0; index < sorted.length; index++) {
      const currentItem = sorted[index];
      const nextItem = sorted[(index + 1) % sorted.length];
      let gap = nextItem.longitude - currentItem.longitude;
      if (index === sorted.length - 1) gap += 360;
      if (gap < minSeparation - 0.001) {
        const push = (minSeparation - gap) / 2;
        result[currentItem.id] -= push;
        result[nextItem.id] += push;
        moved = true;
      }
    }
    if (!moved) break;
  }

  for (const [id, longitude] of Object.entries(result)) {
    result[id] = ((longitude % 360) + 360) % 360;
  }
  return result;
}
