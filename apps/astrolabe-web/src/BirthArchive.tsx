import { useId, useMemo, useState } from 'react';
import { getCityById, type BirthInput } from '@astrolabe/core';
import { DEFAULT_SETTINGS, HOUSE_LABELS, type WorkspaceSettings } from './workspace';

const STORAGE_KEY = 'astrolabe.archive';
const LEGACY_KEY = 'astrolabe.recent-births';

interface ArchiveEntry {
  id: string;
  name: string;
  input: BirthInput;
  houseSystem: WorkspaceSettings['houseSystem'];
  orbs: WorkspaceSettings['orbs'];
  includeMinor: boolean;
  nodeType?: WorkspaceSettings['nodeType'];
  note: string;
  savedAt: number;
}

function loadArchive(): ArchiveEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const items = JSON.parse(raw) as ArchiveEntry[];
      if (Array.isArray(items)) return items;
    }
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (legacy) {
      const items = JSON.parse(legacy) as { label: string; input: BirthInput }[];
      if (Array.isArray(items)) return items.map(({ input, label }, index) => ({
        id: `legacy-${index}`,
        name: label,
        input,
        houseSystem: DEFAULT_SETTINGS.houseSystem,
        orbs: DEFAULT_SETTINGS.orbs,
        includeMinor: false,
        note: '',
        savedAt: 0,
      }));
    }
  } catch {
    // Storage may be unavailable, including during server rendering.
  }
  return [];
}

export interface LocalArchive {
  entries: ArchiveEntry[];
  recents: { id: string; name: string }[];
  persist: (next: ArchiveEntry[]) => boolean;
}

export function useBirthArchive(): LocalArchive {
  const [entries, setEntries] = useState(loadArchive);
  const recents = useMemo(() => {
    const cities = new Map<string, string>();
    for (const entry of entries) {
      const city = entry.input.cityId && getCityById(entry.input.cityId);
      if (city) cities.set(city.id, city.name);
      if (cities.size === 6) break;
    }
    return Array.from(cities, ([id, name]) => ({ id, name }));
  }, [entries]);

  return {
    entries,
    recents,
    persist: (next) => {
      setEntries(next);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        return true;
      } catch {
        return false;
      }
    },
  };
}

export function BirthArchive({ archive, birth, settings, canSave, comparing, onLoad }: {
  archive: LocalArchive;
  birth: BirthInput;
  settings: WorkspaceSettings;
  canSave: boolean;
  comparing: boolean;
  onLoad: (birth: BirthInput, settings: WorkspaceSettings) => void;
}) {
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [status, setStatus] = useState('');
  const nameId = useId();
  const noteId = useId();

  return (
    <details className="app__fold">
      <summary>本地档案 <span className="app__count">{archive.entries.length}</span></summary>
      <div className="app__fold-body">
        <p className="app__note">主动保存才写入此浏览器；清除浏览器数据会删除档案。{comparing ? '当前保存的是 A 方。' : ''}</p>
        <form className="app__archive-save" onSubmit={(event) => {
          event.preventDefault();
          if (!canSave) return;
          const city = birth.cityId && getCityById(birth.cityId);
          const savedName = name.trim() || `${birth.name ?? (city ? city.name : '星盘')} ${birth.date}`;
          const now = Date.now();
          const entry: ArchiveEntry = {
            id: `${now}-${Math.random().toString(36).slice(2, 8)}`,
            name: savedName,
            input: birth,
            houseSystem: settings.houseSystem,
            orbs: settings.orbs,
            includeMinor: settings.includeMinorAspects,
            nodeType: settings.nodeType,
            savedAt: now,
            note: note.trim(),
          };
          const stored = archive.persist([entry, ...archive.entries].slice(0, 50));
          setStatus(stored ? `已保存「${savedName}」。` : '浏览器无法写入存储；此档案仅保留到页面关闭。');
          setName('');
          setNote('');
        }}>
          <label className="sr-only" htmlFor={nameId}>档案名称</label>
          <input id={nameId} value={name} onChange={(event) => setName(event.target.value)} placeholder="档案名称（可选）" maxLength={80} />
          <label className="sr-only" htmlFor={noteId}>档案备注</label>
          <input id={noteId} value={note} onChange={(event) => setNote(event.target.value)} placeholder="备注（可选）" maxLength={200} />
          <button type="submit" className="app__action" disabled={!canSave}>保存当前</button>
        </form>
        {status ? <p className="app__note" role="status">{status}</p> : null}
        {archive.entries.length > 0 ? (
          <ul className="app__archive-list">
            {archive.entries.map((entry) => (
              <li key={entry.id}>
                <button type="button" className="app__archive-item" onClick={() => {
                  onLoad(entry.input, {
                    houseSystem: entry.houseSystem,
                    orbs: entry.orbs,
                    includeMinorAspects: entry.includeMinor,
                    nodeType: entry.nodeType ?? 'mean',
                  });
                  setStatus(`已载入「${entry.name}」。`);
                }}>
                  <strong>{entry.name}</strong>
                  <span>{entry.input.date} · {entry.input.timeUnknown ? '时间未知' : HOUSE_LABELS[entry.houseSystem]}</span>
                  {entry.note ? <span>{entry.note}</span> : null}
                </button>
                <button type="button" className="app__archive-remove" aria-label={`删除档案 ${entry.name}`} onClick={() => {
                  const stored = archive.persist(archive.entries.filter(({ id }) => id !== entry.id));
                  setStatus(stored ? `已删除「${entry.name}」。` : '浏览器无法写入存储；重新打开页面后可能仍有此档案。');
                }}>×</button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </details>
  );
}
