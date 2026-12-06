import { useId, useMemo, type ReactNode } from 'react';
import { formatUtcOffset, getCityById, getLocalTimeCandidates, parseLocalDateTime, type BirthInput } from '@astrolabe/core';
import { Calendar } from './Calendar';
import { CityPicker } from './CityPicker';

export interface BirthFormProps {
  value: BirthInput;
  onChange: (value: BirthInput) => void;
  onSubmit?: (value: BirthInput) => void;
  /** 用户主动保存的最近使用城市 */
  recents?: { id: string; name: string }[];
  /** 清除最近使用 */
  onClearRecents?: () => void;
  /** 点击「保存为常用」时触发（由宿主决定是否落盘） */
  onSaveRecent?: (value: BirthInput) => void;
  /** 依赖历算结果的钟表校对控件由宿主传入。 */
  clockDetails?: ReactNode;
  className?: string;
}

/** 出生信息表单：公历日期、准确钟表时间与城市或手动经纬度。 */
export function BirthForm({
  value,
  onChange,
  onSubmit,
  recents,
  onClearRecents,
  onSaveRecent,
  clockDetails,
  className,
}: BirthFormProps) {
  const dateId = useId();
  const timeId = useId();
  const locationId = useId();
  const offsetId = useId();
  const timezone = value.timezone ?? (value.cityId ? getCityById(value.cityId)?.timezone : undefined);
  const canAct = Boolean(value.date && (value.timeUnknown || value.time));

  const candidates = useMemo(() => {
    if (!timezone || value.timeUnknown || value.utcOffset !== undefined || !value.date || !value.time) return [];
    try {
      return getLocalTimeCandidates(parseLocalDateTime(value.date, value.time), timezone);
    } catch {
      // The chart's validation reports the invalid date, time, or zone.
      return [];
    }
  }, [timezone, value.date, value.time, value.timeUnknown, value.utcOffset]);

  const quickDates = useMemo(() => {
    const now = new Date();
    const day = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
    const today = day.toISOString().slice(0, 10);
    day.setUTCDate(day.getUTCDate() - 1);
    return [
      { label: '今天', value: today },
      { label: '昨天', value: day.toISOString().slice(0, 10) },
    ];
  }, []);

  return (
    <form
      className={className ? `astro-form ${className}` : 'astro-form'}
      onSubmit={(event) => {
        event.preventDefault();
        if (canAct) onSubmit?.(value);
      }}
    >
      <div className="astro-form__row">
        <div className="astro-field">
          <label className="astro-field__label" htmlFor={dateId}>出生日期（公历）</label>
          <Calendar
            id={dateId}
            value={value.date}
            onChange={(date) => onChange({ ...value, date, timeDisambiguation: undefined })}
            quickDates={quickDates}
          />
        </div>

        {!value.timeUnknown ? (
          <div className="astro-field">
            <label className="astro-field__label" htmlFor={timeId}>出生时间（24 小时制）</label>
            <div className="astro-form__time">
              <input
                id={timeId}
                type="time"
                lang="en-GB"
                step={1}
                value={value.time}
                onChange={(event) => onChange({ ...value, time: event.target.value, timeDisambiguation: undefined })}
                required
              />
            </div>
          </div>
        ) : null}

        <label className="astro-field astro-field--checkbox">
          <input
            type="checkbox"
            checked={Boolean(value.timeUnknown)}
            onChange={(event) => onChange({ ...value, timeUnknown: event.target.checked, timeDisambiguation: undefined })}
          />
          <span className="astro-field__label">出生时间未知</span>
        </label>
      </div>

      <div className="astro-field" role="group" aria-labelledby={locationId}>
        <span className="astro-field__label" id={locationId}>出生地点</span>
        <CityPicker value={value} onChange={(next) => {
          if (next.cityId !== value.cityId || next.timezone !== value.timezone) {
            const sameZone = (next.timezone ?? (next.cityId ? getCityById(next.cityId)?.timezone : undefined)) === timezone;
            onChange({ ...next, timeDisambiguation: undefined, utcOffset: sameZone && (!next.cityId || next.cityId === value.cityId) ? value.utcOffset : undefined });
          } else {
            onChange(next);
          }
        }} recents={recents} onClearRecents={onClearRecents} />
      </div>

      {clockDetails}

      {candidates.length > 1 ? (
        <div className="astro-field astro-form__clock-choice">
          <label className="astro-field__label" htmlFor={`${offsetId}-fold`}>该钟点出现两次：选择出生记录所用的时刻</label>
          <select id={`${offsetId}-fold`} value={value.timeDisambiguation ?? ''} onChange={(event) => {
            const choice = event.target.value;
            onChange({ ...value, timeDisambiguation: choice === 'earlier' || choice === 'later' ? choice : undefined });
          }}>
            <option value="">请选择，不默认猜测</option>
            <option value="earlier">较早一次 · {formatUtcOffset(candidates[0].offsetSeconds)}</option>
            <option value="later">较晚一次 · {formatUtcOffset(candidates[candidates.length - 1].offsetSeconds)}</option>
          </select>
        </div>
      ) : null}

      <div className="astro-form__clock-choice">
        <label className="astro-field astro-field--checkbox">
          <input type="checkbox" checked={value.utcOffset !== undefined} onChange={(event) => {
            onChange({ ...value, utcOffset: event.target.checked ? '' : undefined, timeDisambiguation: undefined });
          }} />
          <span className="astro-field__label">记录注明了固定 UTC 偏移</span>
        </label>
        {value.utcOffset !== undefined ? (
          <div className="astro-field">
            <label className="astro-field__label" htmlFor={offsetId}>记录使用的 UTC 偏移</label>
            <input id={offsetId} className="astro-form__offset" type="text" value={value.utcOffset} placeholder="+08:00" autoComplete="off" spellCheck={false}
              onChange={(event) => onChange({ ...value, utcOffset: event.target.value })} />
            <p className="astro-form__hint">仅在知道原始偏移时使用；不会再自动加减夏令时。</p>
          </div>
        ) : null}
      </div>

      {onSubmit || onSaveRecent ? (
        <div className="astro-form__actions">
          {onSubmit ? (
            <button type="submit" className="astro-button" disabled={!canAct}>
              重新排盘
            </button>
          ) : null}
          {onSaveRecent ? (
            <button
              type="button"
              className="astro-button astro-button--ghost"
              onClick={() => onSaveRecent(value)}
              disabled={!canAct}
            >
              保存为常用
            </button>
          ) : null}
        </div>
      ) : null}
    </form>
  );
}
