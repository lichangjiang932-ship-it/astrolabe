import { useEffect, useState } from 'react';
import { NAV } from '../site/content';

/**
 * 顶栏：外壳来自设计系统的 .ab-bar，与工作台是同一套 chrome。
 * 章节链接居中，主入口指向工作台，底部一条发丝线显示阅读进度。
 */
export function Nav() {
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState('');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: [0, 0.2, 0.6] },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="ab-bar" data-scrolled={scrolled}>
      <div className="ab-bar__inner">
        <a className="ab-brand" href="#top" aria-label="回到顶部">
          <svg className="ab-brand__mark" viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <circle cx="20" cy="20" r="18" stroke="currentColor" strokeWidth="1.1" />
            <circle cx="20" cy="20" r="12.6" stroke="currentColor" strokeWidth="0.8" opacity="0.6" />
            <ellipse cx="20" cy="20" rx="18" ry="6.6" stroke="currentColor" strokeWidth="1" transform="rotate(-32 20 20)" />
            <path d="M20 11v18M11 20h18" stroke="currentColor" strokeWidth="0.9" />
            <circle cx="32" cy="11" r="1.5" fill="currentColor" />
          </svg>
          <span>
            <strong>ASTROLABE</strong>
            <small>天体结构图谱</small>
          </span>
        </a>

        <div className="ab-bar__center">
          <nav className="nav__links" aria-label="章节导航">
            {NAV.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`nav__link ${active === item.id ? 'is-active' : ''}`}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="ab-bar__actions">
          <a
            className="ab-btn ab-btn--gold"
            href="https://lichangjiang932-ship-it.github.io/astrolabe/"
            data-magnetic
          >
            打开工作台
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
      <div className="nav__progress" style={{ width: `${progress * 100}%` }} />
    </header>
  );
}
