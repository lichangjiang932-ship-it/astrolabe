import { useEffect, useState } from 'react';
import { SIGNS } from '@astrolabe/core';
import { AncientSection } from './components/AncientSection';
import { AspectSection } from './components/AspectSection';
import { EngineSection } from './components/EngineSection';
import { FactCheck } from './components/FactCheck';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { HouseGrid } from './components/HouseGrid';
import { LiveChart } from './components/LiveChart';
import { ModeGrid } from './components/ModeGrid';
import { ModernSection } from './components/ModernSection';
import { Nav } from './components/Nav';
import { OriginSection } from './components/OriginSection';
import { PlanetLadder } from './components/PlanetLadder';
import { Precision } from './components/Precision';
import { SignMatrix } from './components/SignMatrix';
import { SIGN_LATIN } from './site/content';
import { glyph } from './site/geo';
import { usePremiumMotion } from './site/usePremiumMotion';
import { useReveal } from './site/useReveal';

/** 十二星座跑马灯。 */
function Marquee() {
  const items = [...SIGNS, ...SIGNS];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {items.map((sign, index) => (
          <span className="marquee__item" key={`${sign.id}-${index}`}>
            <b>{glyph(sign.symbol)}</b>
            <span>
              {sign.name} {SIGN_LATIN[sign.id]}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** 回到顶部。 */
function ToTop() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const onScroll = () => setOn(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <button
      type="button"
      className={`to-top ${on ? 'is-on' : ''}`}
      aria-label="回到顶部"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
    >
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
        <path d="M7 12V2M3 6l4-4 4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    </button>
  );
}

/**
 * 把阅读进度写进 --scroll，
 * 背景的彩色光斑会随页面下移而移动 —— 滚动时整页的色温都在变化。
 */
function useScrollField() {
  useEffect(() => {
    const root = document.documentElement;
    let ticking = false;

    const update = () => {
      const max = root.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      root.style.setProperty('--scroll', progress.toFixed(4));
      ticking = false;
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);
}

export function App() {
  useReveal();
  useScrollField();
  usePremiumMotion();

  return (
    <>
      <div className="ab-veil" aria-hidden="true">
        <div className="ab-veil__glow" />
        <div className="ab-veil__mesh">
          <div className="ab-veil__mesh-inner" />
        </div>
        <div className="ab-veil__grid" />
        <div className="ab-veil__stars" />
        <div className="ab-veil__stars ab-veil__stars--b" />
        <div className="ab-veil__vignette" />
        <div className="ab-veil__grain" />
        <div className="ab-veil__pointer" />
      </div>

      <Nav />
      <main>
        <Hero />
        <div className="spectrum-bar" aria-hidden="true" />
        <Marquee />
        <Precision />
        <LiveChart />
        <OriginSection />
        <AncientSection />
        <ModernSection />
        <SignMatrix />
        <HouseGrid />
        <PlanetLadder />
        <AspectSection />
        <ModeGrid />
        <FactCheck />
        <EngineSection />
      </main>
      <Footer />
      <ToTop />
    </>
  );
}
