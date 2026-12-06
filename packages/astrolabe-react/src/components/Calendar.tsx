import { useEffect, useId, useMemo, useRef, useState } from 'react';

export interface CalendarProps {
  /** 'YYYY-MM-DD' */
  value: string;
  onChange: (value: string) => void;
  /** 输入框 ID，用于关联外部标签 */
  id?: string;
  /** 触发器占位文案 */
  placeholder?: string;
  /** 是否允许清空 */
  clearable?: boolean;
  className?: string;
  /** 快捷日期（例如「今天」「昨天」） */
  quickDates?: { label: string; value: string }[];
  /** 可选年份范围 */
  yearRange?: [number, number];
}

const DEFAULT_YEAR_RANGE: [number, number] = [1800, 2200];
const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日'];
const MONTHS = Array.from({ length: 12 }, (_, i) => i);

// UTC here represents a civil date, not an instant of birth. It keeps the
// Gregorian calendar independent of clock changes in the browser's zone.
function civilDate(year: number, month: number, day: number): Date {
  const date = new Date(0);
  date.setUTCFullYear(year, month, day);
  return date;
}

function today(): Date {
  const now = new Date();
  return civilDate(now.getFullYear(), now.getMonth(), now.getDate());
}

function format(date: Date): string {
  const year = String(date.getUTCFullYear()).padStart(4, '0');
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseGregorianDate(input: string): Date | null {
  const text = input.normalize('NFKC').trim();
  const parts = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(text)
    ?? /^(\d{4})(\d{2})(\d{2})$/.exec(text)
    ?? /^(\d{4})年(\d{1,2})月(\d{1,2})日?$/.exec(text);
  if (!parts) return null;
  const year = Number(parts[1]);
  const month = Number(parts[2]) - 1;
  const day = Number(parts[3]);
  if (year < 1 || month < 0 || month > 11 || day < 1 || day > 31) return null;
  const date = civilDate(year, month, day);
  return date.getUTCMonth() === month && date.getUTCDate() === day ? date : null;
}

/** 宽松解析：接受短日期、紧凑数字及年月日形式，返回本地 Date。 */
export function parseFlexibleDate(input: string): Date | null {
  const date = parseGregorianDate(input);
  if (!date) return null;
  const local = new Date(0);
  local.setHours(0, 0, 0, 0);
  local.setFullYear(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  return local;
}

function monthIndex(date: Date): number {
  return date.getUTCFullYear() * 12 + date.getUTCMonth();
}

/**
 * 日期选择器（自建日历弹层）。
 *
 * 三种输入方式：
 * - 直接键入（触发器就是输入框，回车或失焦提交）
 * - 年 / 月下拉快速跳转（不必逐月翻到几十年前）
 * - 日历网格点选
 *
 * 不依赖浏览器原生日期控件：原生控件在小屏上体验差，且各浏览器外观不一。
 */
export function Calendar({
  value,
  onChange,
  id,
  placeholder = '选择日期',
  clearable = true,
  className,
  quickDates = [],
  yearRange = DEFAULT_YEAR_RANGE,
}: CalendarProps) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const uid = useId();
  const popupId = `${uid}-calendar`;
  const errorId = `${uid}-error`;
  const [minYear, maxYear] = yearRange;
  const minMonth = minYear * 12;
  const maxMonth = maxYear * 12 + 11;
  const [view, setView] = useState(() => monthIndex(parseGregorianDate(value) ?? today()));
  const viewMonth = Math.min(maxMonth, Math.max(minMonth, view));
  const year = Math.floor(viewMonth / 12);
  const month = viewMonth % 12;

  useEffect(() => {
    setDraft(value);
    setError(null);
  }, [value]);

  useEffect(() => {
    if (!open) return;
    const dismissOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', dismissOutside);
    return () => document.removeEventListener('pointerdown', dismissOutside);
  }, [open]);

  const cells = useMemo(() => {
    if (!open) return [];
    const first = civilDate(year, month, 1);
    const offset = (first.getUTCDay() + 6) % 7; // 周一为一周起点
    return Array.from({ length: 42 }, (_, i) => {
      const date = civilDate(year, month, 1 - offset + i);
      return {
        key: format(date),
        day: date.getUTCDate(),
        outside: date.getUTCMonth() !== month,
        disabled: date.getUTCFullYear() < minYear || date.getUTCFullYear() > maxYear,
      };
    });
  }, [open, year, month, minYear, maxYear]);

  const years = useMemo(
    () => Array.from({ length: maxYear - minYear + 1 }, (_, index) => maxYear - index),
    [minYear, maxYear],
  );

  const apply = (next: string) => {
    setDraft(next);
    setError(null);
    if (next !== value) onChange(next);
  };

  const commit = () => {
    if (draft === value && !error) return;
    if (!draft.trim()) {
      if (clearable) apply('');
      else setError('日期不能为空；本次输入未应用。');
      return;
    }
    const parsed = parseGregorianDate(draft);
    if (!parsed) {
      setError('请输入有效的公历日期（如 1990-05-15）；本次输入未应用。');
      return;
    }
    const parsedMonth = monthIndex(parsed);
    if (parsedMonth < minMonth || parsedMonth > maxMonth) {
      setError(`年份须在 ${minYear}–${maxYear} 之间；本次输入未应用。`);
      return;
    }
    apply(format(parsed));
  };

  const pick = (next: string) => {
    apply(next);
    setOpen(false);
    inputRef.current?.focus();
  };

  const shiftView = (months: number) => {
    const next = viewMonth + months;
    if (next >= minMonth && next <= maxMonth) setView(next);
  };

  const localToday = open ? format(today()) : '';
  const shortcuts = !open || quickDates.length ? quickDates : [{ label: '今天', value: localToday }];

  return (
    <div
      className={className ? `astro-calendar ${className}` : 'astro-calendar'}
      ref={rootRef}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          commit();
          setOpen(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) return;
        if (event.key === 'Escape' && open) {
          event.preventDefault();
          event.stopPropagation();
          setOpen(false);
          inputRef.current?.focus();
        }
      }}
    >
      <div className="astro-calendar__trigger">
        <input
          id={id}
          ref={inputRef}
          type="text"
          inputMode="numeric"
          value={draft}
          placeholder={placeholder}
          aria-label={id ? undefined : '日期，可直接输入'}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => {
            setDraft(event.target.value);
            if (error) setError(null);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
              event.preventDefault();
              commit();
              setOpen(false);
            }
          }}
        />
        <button
          type="button"
          className="astro-calendar__caret"
          onClick={() => {
            if (!open) {
              const selected = parseGregorianDate(draft) ?? parseGregorianDate(value) ?? today();
              setView(monthIndex(selected));
            }
            setOpen(!open);
          }}
          aria-label={open ? '关闭日历' : '打开日历'}
          aria-controls={open ? popupId : undefined}
          aria-expanded={open}
        >
          ▾
        </button>
      </div>

      {error ? (
        <span className="astro-calendar__error" id={errorId} role="alert">
          {error}
        </span>
      ) : null}

      {open ? (
        <div className="astro-calendar__pop" id={popupId} role="group" aria-label="选择日期">
          <div className="astro-calendar__head">
            <button type="button" aria-disabled={year === minYear} onClick={() => shiftView(-12)} aria-label="上一年">
              «
            </button>
            <button type="button" aria-disabled={viewMonth === minMonth} onClick={() => shiftView(-1)} aria-label="上一月">
              ‹
            </button>
            <strong>
              {year} 年 {month + 1} 月
            </strong>
            <button type="button" aria-disabled={viewMonth === maxMonth} onClick={() => shiftView(1)} aria-label="下一月">
              ›
            </button>
            <button type="button" aria-disabled={year === maxYear} onClick={() => shiftView(12)} aria-label="下一年">
              »
            </button>
          </div>

          {/* 年 / 月下拉：直接跳到几十年前，不必逐月翻 */}
          <div className="astro-calendar__jump">
            <select
              value={year}
              aria-label="年份"
              onChange={(event) => setView(Number(event.target.value) * 12 + month)}
            >
              {years.map((year) => (
                <option key={year} value={year}>
                  {year} 年
                </option>
              ))}
            </select>
            <select
              value={month}
              aria-label="月份"
              onChange={(event) => setView(year * 12 + Number(event.target.value))}
            >
              {MONTHS.map((month) => (
                <option key={month} value={month}>
                  {month + 1} 月
                </option>
              ))}
            </select>
          </div>

          <div className="astro-calendar__week">
            {WEEKDAYS.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>

          <div className="astro-calendar__grid">
            {cells.map((cell) => (
              <button
                key={cell.key}
                type="button"
                disabled={cell.disabled}
                aria-label={cell.key}
                aria-pressed={cell.key === value}
                aria-current={cell.key === localToday ? 'date' : undefined}
                className={[
                  'astro-calendar__day',
                  cell.outside ? 'astro-calendar__day--outside' : '',
                  cell.key === value ? 'astro-calendar__day--selected' : '',
                  cell.key === localToday ? 'astro-calendar__day--today' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => pick(cell.key)}
              >
                {cell.day}
              </button>
            ))}
          </div>

          <div className="astro-calendar__foot">
            <div className="astro-calendar__quick">
              {shortcuts.map((quick) => {
                const date = parseGregorianDate(quick.value);
                const index = date ? monthIndex(date) : NaN;
                const allowed = index >= minMonth && index <= maxMonth;
                return (
                  <button
                    key={quick.label}
                    type="button"
                    disabled={!allowed}
                    onClick={() => { if (date) pick(format(date)); }}
                  >
                    {quick.label}
                  </button>
                );
              })}
            </div>
            {clearable ? (
              <button
                type="button"
                className="astro-calendar__clear"
                onClick={() => pick('')}
              >
                清除
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
