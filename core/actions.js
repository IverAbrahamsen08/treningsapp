// Logging actions shared by all versions.
import { prefill, itemById, sessionItems, effective, laterSessions, laterSame, CUSTOM_MODES, PLAN_END } from './logic.js';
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

/** One more set (a copy of the last one), this session only. */
export function addSet(state, item) {
  const sets = getSets(state, item);
  setLog(state, item.id, [...sets, { ...sets.at(-1), rir: null, done: false }]);
}

/** The last set can go as long as it isn't done and it isn't the only one. */
export const canDropSet = (sets) => sets.length > 1 && !sets.at(-1).done;
export function dropSet(state, item) {
  const sets = getSets(state, item);
  if (canDropSet(sets)) setLog(state, item.id, sets.slice(0, -1));
}

/** Not done this session: it no longer counts as missing. Sets already done stay logged. */
export function skip(state, item) {
  state.skipped[item.id] = 'day';
  save(state);
}

/** Undo a skip, and the removal from later sessions if there was one. */
export function unskip(state, item) {
  delete state.skipped[item.id];
  for (const i of laterSame(state, item)) if (state.skipped[i.id] === 'plan') delete state.skipped[i.id];
  save(state);
}

const isLogged = (state, id) => Boolean(state.logs[id]?.note || state.logs[id]?.sets?.some((s) => s.done));
function forget(state, id) {
  for (const k of ['added', 'skipped', 'swaps', 'logs']) delete state[k][id];
}

/** Remove from later sessions too. An added exercise is deleted, also here unless something is logged on it. */
export function removeExercise(state, item) {
  const later = laterSame(state, item);
  if (item.added) {
    for (const i of later) forget(state, i.id);
    if (isLogged(state, item.id)) state.skipped[item.id] = 'day';
    else forget(state, item.id);
  } else {
    state.skipped[item.id] = 'day';
    for (const i of later) state.skipped[i.id] = 'plan';
  }
  save(state);
}

/** Plan exercises that were removed from this session. */
export const removedItems = (state, session) => session.items.filter((i) => state.skipped[i.id] === 'plan').map((i) => effective(state, i));

/** Add an exercise to this session, or with always also to every later session of the same type.
 *  One that was removed from the plan is put back instead. Returns the item id. */
export function addExercise(state, session, ex, { sets = 3, always = false } = {}) {
  const gone = removedItems(state, session).find((i) => i.ex === ex);
  if (gone) {
    if (always) unskip(state, gone);
    else { delete state.skipped[gone.id]; save(state); }
    return gone.id;
  }
  const series = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const light = (s) => s.week.deload || s.week.start === PLAN_END; // the plan halves the sets in these weeks
  const put = (s, n) => { state.added[`${s.id}+${series}`] = { session: s.id, series, ex, sets: n }; };
  if (always) {
    for (const s of laterSessions(state, session)) {
      if (sessionItems(state, s).some((i) => effective(state, i).ex === ex)) continue;
      put(s, light(s) && !light(session) ? Math.ceil(sets / 2) : sets);
    }
  }
  put(session, sets);
  save(state);
  return `${session.id}+${series}`;
}

/** Do another exercise in this slot, or with always also in every later session that has it.
 *  Picking the slot's own exercise undoes the swap. */
export function swapExercise(state, item, ex, { always = false } = {}) {
  for (const i of [item, ...(always ? laterSame(state, item) : [])]) swapOne(state, i, ex);
  save(state);
}

/** Sets that are done or edited stay; untouched ones get the new exercise's starting values. */
function swapOne(state, item, ex) {
  const log = state.logs[item.id];
  const old = log?.sets;
  if (old) delete log.sets;
  const before = old ? prefill(state, item) : [];
  if (ex === itemById(state, item.id).ex) delete state.swaps[item.id];
  else state.swaps[item.id] = ex;
  if (old) {
    const after = prefill(state, item);
    const touched = (s, i) => s.done || ['kg', 'reps', 'secs', 'm', 'rir'].some((f) => (s[f] ?? null) !== ((before[i] ?? before.at(-1))[f] ?? null));
    log.sets = old.map((s, i) => (touched(s, i) ? s : { ...(after[i] ?? after.at(-1)) }));
  }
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
