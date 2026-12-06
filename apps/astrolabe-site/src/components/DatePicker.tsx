import { useMemo, useState } from 'react';

export interface DatePickerProps {
  /** YYYY-MM-DD */
  value: string;
  onChange: (value: string) => void;
}

/** 把用户输入解析成日期；接受 1990-05-15 / 1990/5/15 / 1990.5.15 / 19900515。 */
export function parseDate(input: string): string | null {
  const text = input.trim();
  if (!text) return null;

  const match =
    /^(\d{4})\D{0,2}(\d{1,2})\D{0,2}(\d{1,2})$/.exec(text) ??
    /^(\d{4})(\d{2})(\d{2})$/.exec(text);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null; // 2 月 30 日这类不存在的日期
  }

  const pad = (n: number) => String(n).padStart(2, '0');
  return `${year}-${pad(month)}-${pad(day)}`;
}

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日'];

/**
 * 自建日期控件。
 *
 * 不用原生 `input[type=date]`：它在部分手机上被浏览器画成白底，
 * 与深色界面割裂。这里用文本输入 + 月历弹层，全部自绘。
 */
export function DatePicker({ value, onChange }: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState(false);

  const parsed = parseDate(value);
  const [viewYear, setViewYear] = useState(() => Number(value.split('-')[0]) || 1990);
  const [viewMonth, setViewMonth] = useState(() => Number(value.split('-')[1]) || 1);

  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
    today.getDate(),
  ).padStart(2, '0')}`;

  const grid = useMemo(() => {
    const first = new Date(Date.UTC(viewYear, viewMonth - 1, 1));
    const lead = (first.getUTCDay() + 6) % 7; // 周一为一周之始
    const days = new Date(Date.UTC(viewYear, viewMonth, 0)).getUTCDate();
    const cells: (string | null)[] = [];
    for (let i = 0; i < lead; i += 1) cells.push(null);
    for (let d = 1; d <= days; d += 1) {
      cells.push(`${viewYear}-${String(viewMonth).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
    }
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [viewYear, viewMonth]);

  const step = (delta: number) => {
    let month = viewMonth + delta;
    let year = viewYear;
    if (month < 1) {
      month = 12;
      year -= 1;
    } else if (month > 12) {
      month = 1;
      year += 1;
    }
    setViewYear(year);
    setViewMonth(month);
  };

  const commit = (next: string) => {
    setDraft(next);
    const result = parseDate(next);
    if (result) {
      setError(false);
      onChange(result);
    } else {
      setError(next.trim().length > 0);
    }
  };

  return (
    <div className="datepicker">
      <div className="datepicker__row">
        <input
          className={`input input--mono ${error ? 'is-error' : ''}`}
          value={draft}
          placeholder="1990-05-15"
          inputMode="numeric"
          autoComplete="off"
          onChange={(event) => commit(event.target.value)}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 150)}
        />
        <button
          type="button"
          className={`datepicker__toggle ${open ? 'is-on' : ''}`}
          aria-label="打开日历"
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => setOpen((prev) => !prev)}
        >
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <rect x="1.5" y="2.5" width="13" height="12" rx="2" stroke="currentColor" strokeWidth="1.2" />
            <path d="M1.5 6h13M5 1v3M11 1v3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {error && <p className="datepicker__error">日期不存在，请检查年月日</p>}

      {open && (
        <div className="cal" onMouseDown={(event) => event.preventDefault()}>
          <div className="cal__head">
            <button type="button" className="cal__nav" onClick={() => step(-1)} aria-label="上个月">
              ‹
            </button>
            <span className="cal__title">
              {viewYear} 年 {viewMonth} 月
            </span>
            <button type="button" className="cal__nav" onClick={() => step(1)} aria-label="下个月">
              ›
            </button>
          </div>

          <div className="cal__week">
            {WEEKDAYS.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>

          <div className="cal__grid">
            {grid.map((cell, index) =>
              cell === null ? (
                <span key={`blank-${index}`} />
              ) : (
                <button
                  type="button"
                  key={cell}
                  className={`cal__day ${
                    cell === value ? 'is-on' : cell === todayKey ? 'is-today' : ''
                  }`}
                  onClick={() => {
                    onChange(cell);
                    setDraft(cell);
                    setError(false);
                    setOpen(false);
                  }}
                >
                  {Number(cell.slice(8))}
                </button>
              ),
            )}
          </div>

          {parsed && (
            <button
              type="button"
              className="cal__today"
              onClick={() => {
                onChange(todayKey);
                setDraft(todayKey);
                setError(false);
                setOpen(false);
              }}
            >
              今天
            </button>
          )}
        </div>
      )}
    </div>
  );
}
