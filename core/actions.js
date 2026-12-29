// Logging actions shared by all versions.
import { prefill, itemById, CUSTOM_MODES } from './logic.js';
import { setLog, save } from './store.js';

export const FIELDS = {
  'kg-reps': [['kg', 'kg', 0.5], ['reps', 'reps', 1]],
  'reps': [['reps', 'reps', 1]],
  'secs': [['secs', 's', 5]],
  'kg-secs': [['kg', 'kg', 0.5], ['secs', 's', 5]],
  'kg-m': [['kg', 'kg', 0.5], ['m', 'm', 5]],
  'tick': [['reps', 'reps', 1]],
  'test': [['reps', 'max reps', 1]],
};
export const fieldsFor = (item) => FIELDS[item.mode] ?? FIELDS.reps;
export const showRir = (item) => !['tick', 'test'].includes(item.mode);

export const getSets = (state, item) => prefill(state, item).map((s) => ({ ...s }));

export function updateSet(state, item, idx, patch) {
  const sets = getSets(state, item);
  sets[idx] = { ...sets[idx], ...patch };
  setLog(state, item.id, sets);
  return sets[idx];
}

/** Toggle a set done. Returns true if it is now done (caller may start the rest timer). */
export function toggleDone(state, item, idx) {
  return updateSet(state, item, idx, { done: !getSets(state, item)[idx].done }).done;
}

export function setNote(state, item, note) {
  setLog(state, item.id, getSets(state, item), note);
}

/** Do another exercise in this plan slot (this session only). Picking the plan's own exercise undoes the swap.
 *  Sets that are done or edited stay; untouched ones get the new exercise's starting values. */
export function swapExercise(state, item, ex) {
  const log = state.logs[item.id];
  const old = log?.sets;
  if (old) delete log.sets;
  const before = old ? prefill(state, item) : [];
  if (ex === itemById(item.id).ex) delete state.swaps[item.id];
  else state.swaps[item.id] = ex;
  if (old) {
    const after = prefill(state, item);
    const touched = (s, i) => s.done || ['kg', 'reps', 'secs', 'm', 'rir'].some((f) => (s[f] ?? null) !== (before[i]?.[f] ?? null));
    log.sets = old.map((s, i) => (touched(s, i) ? s : after[i] ?? s));
  }
  save(state);
}

/** Save an own exercise and return its key (the existing key if the name is taken), or null without a name. */
export function addCustom(state, { name, mode, kg }) {
  const clean = String(name ?? '').trim();
  if (!clean) return null;
  const same = Object.keys(state.custom).find((k) => state.custom[k].name.toLowerCase() === clean.toLowerCase());
  if (same) return same;
  const key = `custom-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
  state.custom[key] = { name: clean, mode: Object.hasOwn(CUSTOM_MODES, mode) ? mode : 'kg-reps', kg: Number(kg) > 0 ? Number(kg) : null };
  save(state);
  return key;
}

export const fmtSet = (item, s) => {
  if (!s) return '';
  const parts = [];
  if (s.kg) parts.push(`${s.kg} kg`);
  if (s.reps) parts.push(`${s.reps}${item.mode === 'test' ? ' reps' : ''}`);
  if (s.secs) parts.push(`${s.secs} s`);
  if (s.m) parts.push(`${s.m} m`);
  return parts.join(' × ');
};
