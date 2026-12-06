import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { getCityById, searchCities, type BirthInput, type City } from '@astrolabe/core';

export interface CityPickerProps {
  value: BirthInput;
  onChange: (value: BirthInput) => void;
  /** 用户主动保存的最近使用城市 */
  recents?: { id: string; name: string }[];
  /** 清除最近使用 */
  onClearRecents?: () => void;
}

/** 手动输入模式常用的时区。 */
const COMMON_TIMEZONES = [
  'Asia/Shanghai',
  'Asia/Hong_Kong',
  'Asia/Taipei',
  'Asia/Tokyo',
  'Asia/Singapore',
  'Asia/Seoul',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'Australia/Sydney',
  'UTC',
];

type LocationMode = 'city' | 'manual';

function formatCoordinate(value: number, positive: string, negative: string): string {
  return `${value < 0 ? negative : positive} ${Math.abs(value).toFixed(2)}°`;
}

function isIanaTimezone(timezone: string): boolean {
  if (!/^[A-Za-z]/.test(timezone)) return false;
  try {
    new Intl.DateTimeFormat(undefined, { timeZone: timezone });
    return true;
  } catch (error) {
    if (error instanceof RangeError) return false;
    throw error;
  }
}

/**
 * 出生地点选择。
 *
 * 两种模式：内置城市库搜索（可按中文名/拼音，支持同名城市消歧），
 * 以及手动输入经纬度 + 时区（用于城市库覆盖不到的小地方）。
 */
export function CityPicker({ value, onChange, recents = [], onClearRecents }: CityPickerProps) {
  const [modeOverride, setModeOverride] = useState<{ value: BirthInput; mode: LocationMode } | null>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [timezoneDraft, setTimezoneDraft] = useState<string | null>(null);
  const [timezoneError, setTimezoneError] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputId = useId();
  const labelId = `${inputId}-label`;
  const listId = `${inputId}-options`;
  const timezoneListId = `${inputId}-zones`;
  const timezoneErrorId = `${inputId}-zone-error`;

  const city = value.cityId ? getCityById(value.cityId) : undefined;
  const latitude = value.latitude ?? city?.latitude;
  const longitude = value.longitude ?? city?.longitude;
  const timezone = value.timezone ?? city?.timezone;
  const name = value.name ?? city?.name;
  const manualLocation = !city && (
    latitude !== undefined || longitude !== undefined || timezone !== undefined || name !== undefined
  );
  // Searching the library doesn't discard the committed manual location. A new
  // value from the host (e.g. an archive) decides its own starting mode.
  const mode = modeOverride?.value === value ? modeOverride.mode : manualLocation ? 'manual' : 'city';

  const { groups, options } = useMemo(() => {
    const map = new Map<string, City[]>();
    if (query.trim()) {
      for (const item of searchCities(query, 30)) {
        const group = item.country === '中国' ? item.province : item.country;
        const items = map.get(group);
        if (items) items.push(item);
        else map.set(group, [item]);
      }
    }
    const groups = Array.from(map);
    return { groups, options: groups.flatMap(([, items]) => items) };
  }, [query]);
  const listOpen = open && options.length > 0;
  const activeOption = listOpen ? options[activeIndex] : undefined;

  useEffect(() => {
    setQuery('');
    setOpen(false);
    setActiveIndex(-1);
    setTimezoneDraft(null);
    setTimezoneError(false);
  }, [value.cityId, latitude, longitude, timezone, name]);

  useEffect(() => {
    if (!open || mode !== 'city') return;
    const dismissOutside = (event: PointerEvent) => {
      if (!searchRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('pointerdown', dismissOutside);
    return () => document.removeEventListener('pointerdown', dismissOutside);
  }, [open, mode]);

  const closeSearch = () => {
    setOpen(false);
    setActiveIndex(-1);
  };

  const updateManual = (fields: Partial<Pick<BirthInput, 'latitude' | 'longitude' | 'timezone' | 'name'>>) => {
    const next = { ...value, ...fields, cityId: undefined };
    setModeOverride({ value: next, mode: 'manual' });
    onChange(next);
  };

  const enterManual = () => {
    closeSearch();
    if (mode === 'manual') return;
    if (value.cityId && (city || manualLocation)) {
      updateManual({ latitude, longitude, timezone, name });
    } else {
      setModeOverride({ value, mode: 'manual' });
    }
  };

  const pick = (selected: City) => {
    setModeOverride(null);
    onChange({
      ...value,
      cityId: selected.id,
      latitude: selected.latitude,
      longitude: selected.longitude,
      timezone: selected.timezone,
      name: undefined,
    });
    setQuery('');
    closeSearch();
  };

  const commitTimezone = () => {
    if (timezoneDraft === null) return;
    const next = timezoneDraft.trim();
    if (!isIanaTimezone(next)) {
      setTimezoneError(true);
      return;
    }
    setTimezoneError(false);
    setTimezoneDraft(null);
    if (next !== timezone) updateManual({ timezone: next });
  };

  return (
    <div className="astro-citypicker">
      <div className="astro-citypicker__tabs">
        <button
          type="button"
          className={mode === 'city' ? 'is-active' : ''}
          aria-pressed={mode === 'city'}
          onClick={() => setModeOverride({ value, mode: 'city' })}
        >
          城市库
        </button>
        <button
          type="button"
          className={mode === 'manual' ? 'is-active' : ''}
          aria-pressed={mode === 'manual'}
          onClick={enterManual}
        >
          手动经纬度
        </button>
      </div>

      {mode === 'city' ? (
        <>
          {recents.length > 0 ? (
            <div className="astro-citypicker__recents">
              <span className="astro-citypicker__label">最近使用</span>
              {recents.map((recent) => (
                <button
                  key={recent.id}
                  type="button"
                  onClick={() => {
                    const selected = getCityById(recent.id);
                    if (selected) pick(selected);
                  }}
                >
                  {recent.name}
                </button>
              ))}
              {onClearRecents ? (
                <button type="button" className="astro-citypicker__clear" onClick={onClearRecents}>
                  清除
                </button>
              ) : null}
            </div>
          ) : null}

          <div className="astro-field">
            <label className="astro-field__label" id={labelId} htmlFor={inputId}>搜索出生城市</label>
            <div
              className="astro-city"
              ref={searchRef}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) closeSearch();
              }}
            >
              <input
                id={inputId}
                type="search"
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={listOpen}
                aria-controls={listOpen ? listId : undefined}
                aria-activedescendant={activeOption ? `${listId}-${activeOption.id}` : undefined}
                value={query}
                placeholder="输入城市名或拼音，如「上海」/ shanghai"
                onChange={(event) => {
                  setQuery(event.target.value);
                  setOpen(true);
                  setActiveIndex(-1);
                }}
                onFocus={() => setOpen(true)}
                onClick={() => setOpen(true)}
                onKeyDown={(event) => {
                  if (event.nativeEvent.isComposing) return;
                  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                    if (!options.length) return;
                    event.preventDefault();
                    const down = event.key === 'ArrowDown';
                    const next = activeIndex < 0
                      ? (down ? 0 : options.length - 1)
                      : (activeIndex + (down ? 1 : -1) + options.length) % options.length;
                    setOpen(true);
                    setActiveIndex(next);
                  } else if (event.key === 'Enter' && query.trim()) {
                    event.preventDefault();
                    const selected = activeOption ?? (listOpen && options.length === 1 ? options[0] : undefined);
                    if (selected) pick(selected);
                  } else if (event.key === 'Escape' && open) {
                    event.preventDefault();
                    event.stopPropagation();
                    closeSearch();
                  }
                }}
                autoComplete="off"
              />
              {listOpen ? (
                <div className="astro-city__list" id={listId} role="listbox" aria-labelledby={labelId}>
                  {groups.map(([group, items]) => (
                    <div key={group} className="astro-city__group" role="group" aria-label={group}>
                      <div className="astro-city__group-title" aria-hidden="true">{group}</div>
                      {items.map((item) => (
                        <button
                          key={item.id}
                          id={`${listId}-${item.id}`}
                          type="button"
                          role="option"
                          tabIndex={-1}
                          aria-selected={item.id === activeOption?.id}
                          ref={item.id === activeOption?.id ? (element) => {
                            element?.scrollIntoView({ block: 'nearest' });
                          } : undefined}
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => pick(item)}
                        >
                          <span className="astro-city__name">{item.name}</span>
                          <span className="astro-city__meta">
                            {item.province}{item.province !== item.country ? ` · ${item.country}` : ''} · {item.nameEn}
                          </span>
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              ) : null}
              {open && query.trim() && !options.length ? (
                <div className="astro-city__list astro-city__list--empty" role="status">
                  没有匹配的城市，可切到「手动经纬度」填写
                </div>
              ) : null}
            </div>
          </div>

          {city || manualLocation ? (
            <p className="astro-form__hint" role="status">
              已选：{name || '手动地点'}{city ? `（${city.province === city.name ? city.nameEn : `${city.province} · ${city.nameEn}`}）` : '（手动）'}
              {latitude !== undefined ? ` · ${formatCoordinate(latitude, '北纬', '南纬')}` : ''}
              {longitude !== undefined ? ` · ${formatCoordinate(longitude, '东经', '西经')}` : ''}
              {timezone ? ` · 时区 ${timezone}` : ''}
            </p>
          ) : (
            <p className="astro-form__hint astro-form__hint--warn">
              还没有选择城市；也可以切到「手动经纬度」直接填写。
            </p>
          )}
        </>
      ) : (
        <div className="astro-citypicker__manual">
          <label className="astro-field">
            <span className="astro-field__label">地点名称（可选）</span>
            <input
              type="text"
              value={name ?? ''}
              onChange={(event) => updateManual({ name: event.target.value || undefined })}
            />
          </label>
          <div className="astro-citypicker__grid">
            <label className="astro-field">
              <span className="astro-field__label">纬度（北正）</span>
              <input
                type="number"
                step="any"
                min="-90"
                max="90"
                value={latitude ?? ''}
                onChange={(event) =>
                  updateManual({ latitude: event.target.value === '' ? undefined : event.target.valueAsNumber })
                }
                placeholder="39.9042"
              />
            </label>
            <label className="astro-field">
              <span className="astro-field__label">经度（东正）</span>
              <input
                type="number"
                step="any"
                min="-180"
                max="180"
                value={longitude ?? ''}
                onChange={(event) =>
                  updateManual({ longitude: event.target.value === '' ? undefined : event.target.valueAsNumber })
                }
                placeholder="116.4074"
              />
            </label>
          </div>
          <label className="astro-field">
            <span className="astro-field__label">时区（IANA）</span>
            <input
              type="text"
              list={timezoneListId}
              value={timezoneDraft ?? timezone ?? ''}
              placeholder="Asia/Shanghai"
              autoComplete="off"
              spellCheck={false}
              aria-invalid={timezoneError || undefined}
              aria-describedby={timezoneError ? timezoneErrorId : undefined}
              onChange={(event) => {
                setTimezoneDraft(event.target.value);
                setTimezoneError(false);
              }}
              onBlur={commitTimezone}
              onKeyDown={(event) => {
                if (event.nativeEvent.isComposing) return;
                if (event.key === 'Enter' && timezoneDraft !== null) {
                  event.preventDefault();
                  commitTimezone();
                }
              }}
            />
          </label>
          <datalist id={timezoneListId}>
            {COMMON_TIMEZONES.map((zone) => <option key={zone} value={zone} />)}
          </datalist>
          {timezoneError ? (
            <p className="astro-form__hint astro-form__hint--warn" id={timezoneErrorId} role="alert">
              请输入当前浏览器支持的 IANA 时区（如 Asia/Shanghai）；本次输入未应用。
            </p>
          ) : null}
          <p className="astro-form__hint">
            手动模式以经纬度为准，历史夏令时仍由 IANA 时区自动推算。
          </p>
        </div>
      )}
    </div>
  );
}
