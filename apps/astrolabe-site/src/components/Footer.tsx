import { NAV } from '../site/content';

/** 页脚。 */
export function Footer() {
  return (
    <footer className="footer">
      <div className="shell">
        <div className="footer__grid">
          <div>
            <h2 className="footer__title">
              从出生时刻的天空，
              <br />
              读出一个人运行的坐标。
            </h2>
            <p className="footer__text">
              ASTROLABE 是一个完全离线的西方占星排盘工具集：排盘内核、React 组件库与展示站三层结构。
              站内所有盘面均由 @astrolabe/core 实时计算，可与 Swiss Ephemeris 逐点核对。
            </p>
          </div>

          <div className="footer__col">
            <h4>章节</h4>
            <ul>
              {NAV.map((item) => (
                <li key={item.id}>
                  <a href={`#${item.id}`}>{item.label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer__col">
            <h4>内核</h4>
            <ul>
              <li>
                <a href="https://lichangjiang932-ship-it.github.io/astrolabe/">星盘工作台 ↗</a>
              </li>
              <li>
                <a href="#live">实时排盘</a>
              </li>
              <li>
                <a href="#precision">精度对照</a>
              </li>
              <li>
                <a href="#engine">算法说明</a>
              </li>
              <li>
                <a href="#aspects">相位容许度</a>
              </li>
            </ul>
          </div>

          <div className="footer__col">
            <h4>技术</h4>
            <ul>
              <li>
                <a href="https://github.com/cosminekitty/astronomy" target="_blank" rel="noreferrer">
                  astronomy-engine
                </a>
              </li>
              <li>
                <a href="https://www.astro.com/swisseph/swephprg.htm" target="_blank" rel="noreferrer">
                  Swiss Ephemeris
                </a>
              </li>
              <li>
                <a href="https://en.wikipedia.org/wiki/House_(astrology)" target="_blank" rel="noreferrer">
                  House (astrology)
                </a>
              </li>
              <li>
                <a href="https://support.astrograph.com/" target="_blank" rel="noreferrer">
                  TimePassages
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__base">
          <span>ASTROLABE · 天体结构图谱 · MIT License</span>
          <span>热带黄道 · 地心视黄经 · Placidus 默认</span>
        </div>
      </div>
    </footer>
  );
}
