export interface TimeFieldProps {
  /** HH:MM */
  value: string;
  onChange: (value: string) => void;
}

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * 自建时间控件。
 *
 * 不用原生 `input[type=time]`：它在手机上会弹出系统级的白色选择器，
 * 与深色界面割裂。这里拆成时、分两档步进，全部自绘，夜间也看得清。
 */
export function TimeField({ value, onChange }: TimeFieldProps) {
  const [hour, minute] = value.split(':').map(Number);
  const h = Number.isFinite(hour) ? hour : 0;
  const m = Number.isFinite(minute) ? minute : 0;

  const setPart = (nextHour: number, nextMinute: number) => {
    const hh = ((nextHour % 24) + 24) % 24;
    const mm = ((nextMinute % 60) + 60) % 60;
    onChange(`${pad(hh)}:${pad(mm)}`);
  };

  const now = () => {
    const d = new Date();
    onChange(`${pad(d.getHours())}:${pad(d.getMinutes())}`);
  };

  return (
    <div className="timefield">
      <div className="timefield__main">
        <div className="timefield__clock">
          <span>{pad(h)}</span>
          <i>:</i>
          <span>{pad(m)}</span>
        </div>
        <button type="button" className="timefield__now" onClick={now}>
          现在
        </button>
      </div>

      <div className="timefield__steps">
        <div className="tstep">
          <span className="tstep__label">时</span>
          <button
            type="button"
            className="tstep__btn"
            aria-label="小时减一"
            onClick={() => setPart(h - 1, m)}
          >
            −
          </button>
          <b className="tstep__value">{pad(h)}</b>
          <button
            type="button"
            className="tstep__btn"
            aria-label="小时加一"
            onClick={() => setPart(h + 1, m)}
          >
            +
          </button>
        </div>

        <div className="tstep">
          <span className="tstep__label">分</span>
          <button
            type="button"
            className="tstep__btn"
            aria-label="分钟减一"
            onClick={() => setPart(h, m - 1)}
          >
            −
          </button>
          <b className="tstep__value">{pad(m)}</b>
          <button
            type="button"
            className="tstep__btn"
            aria-label="分钟加一"
            onClick={() => setPart(h, m + 1)}
          >
            +
          </button>
        </div>
      </div>
    </div>
  );
}
