// Persistence in localStorage (one key shared by all versions on the same origin).
export const KEY = 'treningsapp.v1';
// swaps: item id -> exercise key used instead; custom: own exercises by key ({ name, mode, kg })
// added: item id -> extra exercise ({ session, series, ex, sets }), same series = added to every later session of that type
// skipped: item id -> 'day' (not done that session, still shown) or 'plan' (removed from the session, hidden)
const empty = () => ({ logs: {}, maxPullups: [], swaps: {}, custom: {}, added: {}, skipped: {}, settings: { rest: 90 } });

const mem = new Map();
const fallback = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
const storage = () => globalThis.localStorage ?? fallback;

function valid(s) {
  return s && typeof s === 'object' && s.logs && typeof s.logs === 'object' && !Array.isArray(s.logs);
}

export function load() {
  try {
    const s = JSON.parse(storage().getItem(KEY));
    if (valid(s)) return { ...empty(), ...s, settings: { ...empty().settings, ...s.settings } };
  } catch { /* fall through */ }
  return empty();
}

export function save(state) {
  storage().setItem(KEY, JSON.stringify(state));
}

/** Update a set field and persist. Returns the new state. */
export function setLog(state, itemId, sets, note) {
  const prev = state.logs[itemId] ?? {};
  state.logs[itemId] = { ...prev, sets, note: note ?? prev.note, at: new Date().toISOString() };
  save(state);
  return state;
}

export function addMax(state, date, reps) {
  state.maxPullups = [...state.maxPullups.filter((m) => m.date !== date), { date, reps }]
    .sort((a, b) => a.date.localeCompare(b.date));
  save(state);
  return state;
}

export function exportJSON(state) {
  return JSON.stringify({ app: 'treningsapp', exported: new Date().toISOString(), ...state }, null, 1);
}

export function importJSON(text) {
  let s;
  try { s = JSON.parse(text); } catch { return { ok: false, error: 'Not a valid backup file (not JSON).' }; }
  if (!valid(s)) return { ok: false, error: 'This file is not a treningsapp backup.' };
  const obj = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});
  const state = { ...empty(), logs: s.logs, swaps: obj(s.swaps), custom: obj(s.custom), added: obj(s.added), skipped: obj(s.skipped), maxPullups: Array.isArray(s.maxPullups) ? s.maxPullups : [], settings: { ...empty().settings, ...s.settings } };
  save(state);
  return { ok: true, state };
}

export function downloadBackup(state) {
  const blob = new Blob([exportJSON(state)], { type: 'application/json' });
  const a = Object.assign(document.createElement('a'), {
    href: URL.createObjectURL(blob), download: `treningsapp-backup-${new Date().toISOString().slice(0, 10)}.json`,
  });
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
