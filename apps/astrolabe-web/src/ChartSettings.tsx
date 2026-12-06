import { useId } from 'react';
import { ASPECTS } from '@astrolabe/core';
import { Calendar } from '@astrolabe/react';
import { HOUSE_LABELS, MAX_SOLAR_RETURN_YEAR, ORB_PRESETS, type WorkspaceSettings } from './workspace';

export function DateField({ label, value, onChange }: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <div className="astro-field">
      <label className="astro-field__label" htmlFor={id}>{label}</label>
      <Calendar id={id} value={value} onChange={onChange} clearable={false} />
    </div>
  );
}

export function ReturnSettings({ kind, onKind, year, onYear, minYear, date, onDate }: {
  kind: 'solar' | 'lunar';
  onKind: (value: 'solar' | 'lunar') => void;
  year: string;
  onYear: (value: string) => void;
  minYear: number;
  date: string;
  onDate: (value: string) => void;
}) {
  return (
    <div className="app__mode-inputs">
      <label className="astro-field">
        <span className="astro-field__label">返照类型</span>
        <select value={kind} onChange={(event) => onKind(event.target.value as 'solar' | 'lunar')}>
          <option value="solar">太阳返照 · 年度</option>
          <option value="lunar">月亮返照 · 月度</option>
        </select>
      </label>
      {kind === 'solar' ? (
        <label className="astro-field">
          <span className="astro-field__label">返照周年所在年份</span>
          <input type="number" inputMode="numeric" min={minYear} max={MAX_SOLAR_RETURN_YEAR} value={year} onChange={(event) => onYear(event.target.value)} />
        </label>
      ) : <DateField label="月亮返照起始日期（UTC）" value={date} onChange={onDate} />}
      <p className="app__note">返照地点沿用出生地点。{kind === 'solar' ? '年初或年末出生时，真实返照时刻可能落在相邻公历年。' : ''}</p>
    </div>
  );
}

export function ChartSettings({ settings, onChange }: {
  settings: WorkspaceSettings;
  onChange: (settings: WorkspaceSettings) => void;
}) {
  return (
    <details className="app__fold">
      <summary>进阶参数 <span className="app__fold-hint">{HOUSE_LABELS[settings.houseSystem]}</span></summary>
      <div className="app__fold-body">
        <label className="astro-field">
          <span className="astro-field__label">宫位制</span>
          <select value={settings.houseSystem} onChange={(event) => onChange({ ...settings, houseSystem: event.target.value as WorkspaceSettings['houseSystem'] })}>
            <option value="placidus">Placidus（普拉西德）</option>
            <option value="porphyry">Porphyry（波菲利）</option>
            <option value="whole-sign">整宫制</option>
            <option value="equal">等宫制</option>
          </select>
        </label>
        <label className="astro-field">
          <span className="astro-field__label">交点类型</span>
          <select value={settings.nodeType} onChange={(event) => onChange({ ...settings, nodeType: event.target.value as WorkspaceSettings['nodeType'] })}>
            <option value="mean">平交点（均值）</option>
            <option value="true">真交点（瞬时轨道）</option>
          </select>
        </label>
        <fieldset className="app__orbs">
          <legend>相位容许度</legend>
          <div className="app__orb-presets" role="group" aria-label="容许度预设">
            {ORB_PRESETS.map(({ label, orbs }) => (
              <button
                key={label}
                type="button"
                className="app__toggle"
                aria-pressed={ASPECTS.every(({ id }) => settings.orbs[id] === orbs[id])}
                onClick={() => onChange({ ...settings, orbs })}
              >{label}</button>
            ))}
          </div>
          {ASPECTS.map(({ id, name, orb }) => (
            <label className="app__orb-row" key={id}>
              <span>{name}</span>
              <input
                type="number"
                min={0}
                max={15}
                step={0.5}
                value={settings.orbs[id] ?? orb}
                onChange={(event) => {
                  const next = event.target.valueAsNumber;
                  onChange({ ...settings, orbs: { ...settings.orbs, [id]: Number.isNaN(next) ? 0 : Math.max(0, Math.min(15, next)) } });
                }}
              />
              <span aria-hidden="true">°</span>
            </label>
          ))}
          <label className="app__check">
            <input type="checkbox" checked={settings.includeMinorAspects} onChange={(event) => onChange({ ...settings, includeMinorAspects: event.target.checked })} />
            包含次要相位
          </label>
          <p className="app__note">容许度越小，只保留越接近精确角度的相位。</p>
        </fieldset>
      </div>
    </details>
  );
}
