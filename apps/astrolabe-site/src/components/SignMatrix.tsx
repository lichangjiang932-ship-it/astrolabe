import { useState } from 'react';
import { SIGNS } from '@astrolabe/core';
import { glyph } from '../site/geo';
import {
  ELEMENT_GROUPS,
  ELEMENT_LABEL,
  MODALITY_GROUPS,
  MODALITY_LABEL,
  PLANET_CN,
  SIGN_COLOR,
  SIGN_LATIN,
  SIGN_SPAN,
} from '../site/content';

/** 06 十二星座 —— 十二格的矩阵：元素、模式、守护星与关键词。 */
export function SignMatrix() {
  const [element, setElement] = useState('all');
  const [modality, setModality] = useState('all');

  const visible = SIGNS.filter(
    (sign) =>
      (element === 'all' || sign.element === element) &&
      (modality === 'all' || sign.modality === modality),
  );

  return (
    <section className="sec sec--signs" id="signs">
      <div className="shell sec__grid">
        <div className="sec__rail">
          <span className="sec__num">06</span>
        </div>

        <div className="sec__main">
          <header className="sec__head" data-reveal>
            <p className="kicker">The Twelve Signs</p>
            <h2 className="display sec__title">十二星座：三种模式 × 四种元素</h2>
            <p className="lede sec__lede">
              黄道被均分为十二段，每段 30°，对应一个星座。火土风水是元素，
              基本、固定、变动是模式 —— 三种模式各含火土风水一个星座，构成十二格。
            </p>
          </header>

          <div className="filters" data-reveal>
            <span className="filters__label">元素</span>
            {ELEMENT_GROUPS.map((group) => (
              <button
                key={group.id}
                type="button"
                className={`filter ${element === group.id ? 'is-on' : ''}`}
                onClick={() => setElement(group.id)}
              >
                {group.label}
              </button>
            ))}
            <span className="filters__sep" />
            <span className="filters__label">模式</span>
            {MODALITY_GROUPS.map((group) => (
              <button
                key={group.id}
                type="button"
                className={`filter ${modality === group.id ? 'is-on' : ''}`}
                onClick={() => setModality(group.id)}
              >
                {group.label}
              </button>
            ))}
          </div>

          <div className="signs" data-reveal>
            {visible.map((sign) => (
              <article
                className="sign"
                key={sign.id}
                style={{ '--accent': SIGN_COLOR[sign.id] } as React.CSSProperties}
              >
                <div className="sign__glyph">{glyph(sign.symbol)}</div>
                <h3 className="sign__name">{sign.name}</h3>
                <p className="sign__latin">
                  {SIGN_LATIN[sign.id]} · {SIGN_SPAN[sign.id]}
                </p>

                <div className="sign__tags">
                  <span className="tag">{ELEMENT_LABEL[sign.element]}</span>
                  <span className="tag">{MODALITY_LABEL[sign.modality]}宫</span>
                  <span className="tag">{PLANET_CN[sign.ruler]}</span>
                </div>

                <div className="sign__ruler">
                  <span>
                    守护星 · <b>{PLANET_CN[sign.ruler]}</b>
                  </span>
                  {sign.traditionalRuler && (
                    <span>
                      古典 · <b>{PLANET_CN[sign.traditionalRuler]}</b>
                    </span>
                  )}
                </div>

                <p className="sign__keys">{sign.keywords.join(' · ')}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
