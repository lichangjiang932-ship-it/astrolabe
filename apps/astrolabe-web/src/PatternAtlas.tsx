import { ASPECTS, MINOR_ASPECTS, type AspectBody, type AspectPattern, type AspectPatternKind, type NatalChart } from '@astrolabe/core';
import { bodyLabel, project, type AstrolabeTheme } from '@astrolabe/react';

export const PATTERN_INFO: Record<AspectPatternKind, { name: string; english: string; geometry: string; reading: string }> = {
  'grand-trine': { name: '大三角', english: 'Grand Trine', geometry: '三颗星体，两两成拱相。', reading: '先看三颗星在哪些领域容易彼此支持，再看盘里有没有相位把这种顺势转为行动。' },
  't-square': { name: 'T 三角', english: 'T-Square', geometry: '一组对分，两端各与同一顶点成刑相。', reading: '先读对分两端各自的要求，再看顶点星体如何承接张力；顶点所在宫位是观察入口。' },
  'grand-cross': { name: '大十字', english: 'Grand Cross', geometry: '两组对分，由四条刑相闭合。', reading: '把两条对分轴分开理解，再看四颗星所在的领域如何抢占同一份注意力。' },
  kite: { name: '风筝', english: 'Kite', geometry: '大三角外加一颗星：与一角对分，与另外两角六合。', reading: '把额外星体与对分轴放在前面读：它指出三角内部的顺势可在哪个方向展开。' },
  yod: { name: 'Yod 格局', english: 'Yod', geometry: '一条六合作底，两端分别与顶点形成梅花相。', reading: '先理解六合两端能够合作的部分，再看顶点为何需要反复调整，而不是预设事件。' },
  'mystic-rectangle': { name: '神秘矩形', english: 'Mystic Rectangle', geometry: '两条对分作对角线；外缘由拱相、六合交替组成。', reading: '先辨认两组对分，再沿外缘找可协作的通道；矩形并不意味着张力会自动消失。' },
};

const MARKS = new Map([...ASPECTS, ...MINOR_ASPECTS].map(({ id, symbol }) => [id, symbol]));

function PatternGlyph({ pattern, chart, theme }: { pattern: AspectPattern; chart: NatalChart; theme: AstrolabeTheme }) {
  const points = new Map<AspectBody, { x: number; y: number }>();
  for (const { id, longitude } of chart.planets) {
    if (pattern.planets.includes(id)) points.set(id, project(longitude, 19, chart.angles.ascendant));
  }
  return (
    <svg className="app__pattern-glyph" viewBox="-25 -25 50 50" fill="none" aria-hidden="true">
      <circle r="21.5" stroke="currentColor" strokeWidth=".5" opacity=".45" />
      <path d="M-23 0h46M0-23v46" stroke="currentColor" strokeWidth=".3" opacity=".36" />
      {pattern.aspects.map(({ from, to, aspect }) => {
        const a = points.get(from);
        const b = points.get(to);
        return a && b ? <line key={`${from}-${to}`} x1={a.x} x2={b.x} y1={a.y} y2={b.y} stroke={theme.aspectColors[aspect]} strokeWidth="1.25" /> : null;
      })}
      {Array.from(points, ([id, point]) => <circle key={id} cx={point.x} cy={point.y} r={id === pattern.apex ? 2.4 : 1.5} fill="currentColor" />)}
    </svg>
  );
}

export function PatternAtlas({ chart, patterns, theme, selection, onSelect, onEnableMinor }: {
  chart: NatalChart;
  patterns: readonly AspectPattern[];
  theme: AstrolabeTheme;
  selection?: AspectPattern;
  onSelect?: (pattern: AspectPattern | undefined) => void;
  onEnableMinor?: () => void;
}) {
  return (
    <section className="app__expert">
      <div className="app__expert-intro">
        <p className="app__expert-kicker">ASPECT ATLAS <span> / </span> 01</p>
        <h3>相位格局</h3>
        <p>格局由多条相位组成。这里只检查十大星体，不纳入轴点和交点；每条连线都须落在当前容许度内。</p>
      </div>
      {patterns.length ? (
        <ol className="app__pattern-list">
          {patterns.map((pattern) => {
            const info = PATTERN_INFO[pattern.kind];
            const focused = selection?.id === pattern.id;
            return (
              <li className={`app__pattern${focused ? ' app__pattern--active' : ''}`} key={pattern.id}>
                <div className="app__pattern-top">
                  <PatternGlyph chart={chart} theme={theme} pattern={pattern} />
                  <div><span className="app__expert-kicker">{info.english}</span><h4>{info.name}</h4></div>
                  <span className="app__pattern-orb" title="构成相位平均偏离精确角度">平均偏离<strong>{pattern.meanOrb.toFixed(2)}°</strong></span>
                </div>
                <p className="app__pattern-planets">{pattern.planets.map(bodyLabel).join(' / ')}</p>
                {!onSelect || focused ? (
                  <div className="app__pattern-evidence">
                    <p>{info.geometry}</p>
                    {pattern.apex ? <p>焦点星体：<strong>{bodyLabel(pattern.apex)}</strong></p> : null}
                    <ul aria-label="构成相位">
                      {pattern.aspects.map(({ from, to, name, aspect, orb }) => (
                        <li key={`${from}-${to}`}>
                          <span>{bodyLabel(from)} <i style={{ color: theme.aspectColors[aspect] }} aria-hidden="true">{MARKS.get(aspect)}</i> {name} {bodyLabel(to)}</span>
                          <span>{orb.toFixed(2)}°</span>
                        </li>
                      ))}
                    </ul>
                    <p className="app__pattern-reading">{info.reading}</p>
                  </div>
                ) : <p className="app__note">{info.geometry}</p>}
                {onSelect ? (
                  <div className="app__pattern-actions">
                    <button type="button" className="app__toggle" aria-pressed={focused} onClick={() => onSelect(focused ? undefined : pattern)}>{focused ? '取消聚焦' : '点亮轮盘'}</button>
                    {focused ? <a href="#chart-result" className="app__text-action">查看盘面 ↑</a> : null}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="app__expert-empty">
          <span aria-hidden="true">◇</span>
          <div><h4>当前设置未检出完整格局</h4><p>个别相位仍然成立，可到「相位」继续核对。格局不是对星盘的评分。</p></div>
        </div>
      )}
      {onEnableMinor ? (
        <div className="app__expert-foot"><p>Yod 需要两条梅花相；当前未启用次要相位。</p><button type="button" className="app__text-action" onClick={onEnableMinor}>启用次要相位 ↗</button></div>
      ) : null}
      {onSelect ? (
        <details className="app__pattern-rules">
          <summary>查看六种识别规则</summary>
          <dl>{Object.values(PATTERN_INFO).map(({ name, geometry }) => <div key={name}><dt>{name}</dt><dd>{geometry}</dd></div>)}</dl>
        </details>
      ) : null}
    </section>
  );
}
