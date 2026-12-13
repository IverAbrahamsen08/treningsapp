// Logging actions shared by all versions.
import { prefill } from './logic.js';
import { setLog } from './store.js';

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

export const fmtSet = (item, s) => {
  if (!s) return '';
  const parts = [];
  if (s.kg) parts.push(`${s.kg} kg`);
  if (s.reps) parts.push(`${s.reps}${item.mode === 'test' ? ' reps' : ''}`);
  if (s.secs) parts.push(`${s.secs} s`);
  if (s.m) parts.push(`${s.m} m`);
  return parts.join(' × ');
};
