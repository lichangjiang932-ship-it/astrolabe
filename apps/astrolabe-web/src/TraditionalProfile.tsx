import { HOUSES, SIGNS, formatDegree, type TraditionalChartAnalysis } from '@astrolabe/core';
import { bodyLabel } from '@astrolabe/react';

const LOT_INFO = {
  fortune: { name: '福点', english: 'LOT OF FORTUNE', sign: '⊗', description: '传统上用来观察境遇、身体与物质条件，不代表财运承诺。' },
  spirit: { name: '精神点', english: 'LOT OF SPIRIT', sign: '⊙', description: '传统上用来观察主动选择、意图与实践方向。' },
} as const;

export function TraditionalProfile({ analysis }: { analysis: TraditionalChartAnalysis }) {
  const day = analysis.sect === 'day';
  const altitude = `${analysis.sunAltitude > 0 ? '+' : ''}${analysis.sunAltitude.toFixed(2)}°`;
  return (
    <section className="app__expert app__traditional">
      <div className="app__expert-intro">
        <p className="app__expert-kicker">CLASSICAL TOOLS <span> / </span> 02</p>
        <h3>古典技法</h3>
        <p>从地平线、上升守护星与计算点读这张盘。以下为传统占星的解释框架。</p>
      </div>
      <div className={`app__sect app__sect--${analysis.sect}`}>
        <span className="app__sect-mark" aria-hidden="true">{day ? '☉' : '☽'}</span>
        <div><h4>{day ? '昼盘' : '夜盘'}</h4><p>太阳{day ? '在地平线上方' : '在地平线或以下'} · 高度 {altitude}</p></div>
      </div>
      <section className="app__ruler">
        <div className="app__insight-heading"><h4>古典命主星</h4><strong>{bodyLabel(analysis.ruler)}</strong></div>
        <p>以上升落座的传统守护星起步，沿每颗星的落座守护关系追踪：</p>
        <ol className="app__ruler-chain" aria-label="守护星链">
          {analysis.chain.map((planet) => <li key={planet}>{bodyLabel(planet)}</li>)}
          <li className="app__ruler-close">回到 {bodyLabel(analysis.closesTo)}</li>
        </ol>
        <p className="app__note">自守或成环都会结束追踪；这是从命主星出发的一条链，不是全盘主宰评分。</p>
      </section>
      <div className="app__lot-list">
        {analysis.lots.map((lot) => {
          const info = LOT_INFO[lot.id];
          const sign = SIGNS[lot.sign];
          const fortune = lot.id === 'fortune';
          const formula = day === fortune ? '上升 + 月亮 − 太阳' : '上升 + 太阳 − 月亮';
          return (
            <article key={lot.id} className={`app__lot app__lot--${lot.id}`}>
              <div className="app__lot-heading"><span aria-hidden="true">{info.sign}</span><div><small>{info.english}</small><h4>{info.name}</h4></div></div>
              <strong>{sign.name} {formatDegree(lot.longitude)}</strong>
              <p>第 {lot.house} 宫 · {HOUSES[lot.house - 1].alias}</p>
              <p>{info.description}</p>
              <code>{formula}</code>
            </article>
          );
        })}
      </div>
      <p className="app__note app__traditional-method">太阳高度取几何地平线，不加大气折射。两点不是实体星体，落宫使用当前实际宫位制。</p>
    </section>
  );
}
