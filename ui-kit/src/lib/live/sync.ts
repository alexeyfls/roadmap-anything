/**
 * Sync with the artifact database: when the page runs as a published artifact with a `db`
 * capability, one copy of the progress (every `<key>:` entry but the mode) lives in the database.
 * The newer copy wins on load; every save is pushed.
 */
import { KEY } from './data';
import { $ } from './dom';

const LS = localStorage;

/** The part of an artifact's `db` capability this page uses. */
interface SyncError {
  code?: string;
  message?: string;
}
interface Saved {
  kit?: string;
  updated?: string;
  // the older page's copy
  status?: unknown;
  activity?: unknown;
  startDate?: string;
}
interface DocRef {
  set(data: Saved): Promise<void>;
  onSnapshot(next: (snap: { exists: boolean; data(): Saved }) => void, fail: (e: SyncError) => void): void;
}
declare global {
  interface Window {
    claude?: { use?: (cap: 'db') => Promise<{ doc(path: string): DocRef } | null> };
  }
}
const saveEl = $('[data-lv-save]');
const setMode = (m: 'local' | 'saving' | 'synced' | 'error', detail = '') => {
  if (!saveEl) return;
  saveEl.dataset.mode = m;
  saveEl.textContent = {
    local: 'Saved in this browser',
    saving: 'Saving…',
    synced: 'Saved on all your devices',
    error: `Not synced (${detail || 'error'}); saved in this browser`,
  }[m];
};
const dump = () => {
  const o: Record<string, string> = {};
  for (let i = 0; i < LS.length; i++) {
    const k = LS.key(i)!;
    if (k.startsWith(`${KEY}:`) && !k.endsWith(':mode')) o[k] = LS.getItem(k)!;
  }
  return o;
};
export async function startSync() {
  try {
    const db = window.claude?.use ? await window.claude.use('db') : null;
    if (!db) return setMode('local');
    const ref = db.doc('progress/main');
    let first = true,
      timer = 0,
      chain: Promise<unknown> = Promise.resolve();
    const push = () => {
      setMode('saving');
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        chain = chain
          .then(() =>
            ref.set({
              kit: JSON.stringify(dump()),
              updated: LS.getItem(`${KEY}:updated`) ?? new Date().toISOString(),
            }),
          )
          .then(
            () => setMode('synced'),
            (e: SyncError) => setMode('error', e?.code ?? e?.message),
          );
      }, 600);
    };
    ref.onSnapshot(
      (snap) => {
        if (!first) return;
        first = false;
        const d = snap.exists ? snap.data() : null;
        const localT = LS.getItem(`${KEY}:updated`) ?? '';
        const reloaded = sessionStorage.getItem(`${KEY}:sync-reload`);
        const remoteT = d?.updated ?? '';
        if (d?.kit && remoteT > localT && !reloaded) {
          // The database copy is newer: take it, then reload so every widget reads it.
          const kit = JSON.parse(d.kit) as Record<string, string>;
          Object.keys(dump()).forEach((k) => LS.removeItem(k));
          Object.entries(kit).forEach(([k, v]) => LS.setItem(k, v));
          LS.setItem(`${KEY}:updated`, remoteT); // the storage hook stamps every write; keep the remote time
          sessionStorage.setItem(`${KEY}:sync-reload`, '1');
          location.reload();
          return;
        }
        if (!d?.kit && d?.status && !LS.getItem(`${KEY}:migrated`) && !reloaded) {
          // A database copy from the old page: hand it to the migration and reload.
          LS.setItem(`${KEY}.v1`, JSON.stringify(d.status));
          if (d.activity) LS.setItem(`${KEY}.activity`, JSON.stringify(d.activity));
          if (d.startDate) LS.setItem(`${KEY}.start`, d.startDate);
          sessionStorage.setItem(`${KEY}:sync-reload`, '1');
          location.reload();
          return;
        }
        sessionStorage.removeItem(`${KEY}:sync-reload`);
        push();
      },
      (e) => setMode('error', e?.code ?? 'no connection'),
    );
    document.addEventListener('rm:store', push);
  } catch {
    setMode('local');
  }
}
