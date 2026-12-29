import { PLAN } from './plan.js';
import { EXERCISES } from './exercises.js';

export const iso = (d) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
};
const addDays = (isoDate, n) => { const d = new Date(isoDate + 'T12:00'); d.setDate(d.getDate() + n); return iso(d); };

export const SESSIONS = PLAN.flatMap((w) => w.sessions.map((s) => ({ ...s, week: w })));
const ITEMS = new Map(SESSIONS.flatMap((s) => s.items.map((i) => [i.id, { item: i, session: s }])));
export const sessionById = (id) => SESSIONS.find((s) => s.id === id) ?? null;
export const itemById = (id) => ITEMS.get(id)?.item ?? null;
export const weekEnd = (w) => addDays(w.start, 6);
export const lo = (range) => (range == null ? null : Number(String(range).split('–')[0]));

/** Week containing the date; clamped to the first/last plan week. */
export function currentWeek(date = new Date()) {
  const d = iso(date);
  if (d < PLAN[0].start) return PLAN[0];
  return PLAN.find((w) => d >= w.start && d <= weekEnd(w)) ?? PLAN[PLAN.length - 1];
}
export const todaySession = (date = new Date()) => SESSIONS.find((s) => s.date === iso(date)) ?? null;
export function nextSession(date = new Date()) {
  const d = iso(date);
  return SESSIONS.find((s) => s.date >= d) ?? SESSIONS[SESSIONS.length - 1];
}

export const CUSTOM_MODES = { 'kg-reps': 'kg × reps', reps: 'Reps only', secs: 'Seconds' };

/** Name, how-to and videos of a library or own exercise; null if unknown. */
export function exInfo(state, ex) {
  if (Object.hasOwn(EXERCISES, ex)) return EXERCISES[ex];
  const c = Object.hasOwn(state.custom, ex) ? state.custom[ex] : null;
  if (!c?.name) return null;
  return { name: String(c.name), how: 'Your own exercise.', videos: [], mode: Object.hasOwn(CUSTOM_MODES, c.mode) ? c.mode : 'kg-reps', kg: c.kg };
}

const MEASURE = { 'kg-reps': 'reps', reps: 'reps', test: 'reps', secs: 'secs', 'kg-secs': 'secs', 'kg-m': 'm', tick: 'tick' };

/** The plan item as it is actually done: with the swapped-in exercise if there is one. */
export function effective(state, item) {
  const { item: base, session } = ITEMS.get(item.id);
  const ex = state.swaps[base.id];
  const info = ex && ex !== base.ex ? exInfo(state, ex) : null;
  if (!info) return base;
  // How the plan itself doses this exercise around that date (mode, level, sides, weight).
  const own = SESSIONS.flatMap((s) => s.items.filter((i) => i.ex === ex).map((i) => ({ i, date: s.date })));
  const tpl = (own.filter((o) => o.date <= session.date).pop() ?? own[0])?.i ?? { mode: info.mode, kg: info.kg };
  const dose = MEASURE[tpl.mode] === MEASURE[base.mode] ? base : tpl;
  const amount = dose.reps ?? (dose.secs && `${dose.secs} s`) ?? (dose.meters && `${dose.meters} m`);
  const target = amount ? `${base.sets}×${amount}` : `${base.sets} sets`;
  return {
    id: base.id, group: base.group, sets: base.sets, ex, mode: tpl.mode, level: tpl.level, side: tpl.side, kg: tpl.kg,
    reps: dose.reps, secs: dose.secs, meters: dose.meters, target, full: `${info.name} ${target}`, planEx: base.ex,
  };
}

const doneSets = (log) => (log?.sets ?? []).filter((s) => s.done);

/** Logged sessions of one exercise, oldest first: [{item, session, log}] */
export function logsForEx(state, ex) {
  return Object.entries(state.logs)
    .filter(([id]) => ITEMS.has(id))
    .map(([id, log]) => ({ item: effective(state, itemById(id)), session: ITEMS.get(id).session, log }))
    .filter((r) => r.item.ex === ex && doneSets(r.log).length)
    .sort((a, b) => a.session.date.localeCompare(b.session.date));
}

export function maxHistory(state) {
  const fromTests = logsForEx(state, 'pullup-test').map((r) => ({ date: r.session.date, reps: Number(r.log.sets[0].reps) }));
  const all = [...state.maxPullups, ...fromTests].filter((m) => m.reps > 0);
  const byDate = new Map(all.map((m) => [m.date, m]));
  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
}
export function latestMax(state) { const h = maxHistory(state); return h.length ? h[h.length - 1].reps : null; }
export function pullupTarget(state, pct) {
  const m = latestMax(state);
  return m == null ? null : Math.max(1, Math.round((m * pct) / 100));
}

/** Starting values for the sets of an item: previous log of the same exercise, else plan values. */
export function prefill(state, item) {
  item = effective(state, item);
  if (state.logs[item.id]?.sets?.length) return state.logs[item.id].sets;
  const prev = logsForEx(state, item.ex).filter((r) => r.item.id !== item.id).pop();
  const planSet = {
    kg: lo(item.kg), reps: item.pct ? pullupTarget(state, item.pct) : lo(item.reps),
    secs: item.secs ?? null, m: item.meters ?? null,
  };
  return Array.from({ length: item.sets }, (_, i) => {
    const p = prev ? prev.log.sets[Math.min(i, prev.log.sets.length - 1)] : null;
    return {
      kg: p?.kg ?? planSet.kg, reps: planSet.reps ?? p?.reps ?? null,
      secs: planSet.secs ?? p?.secs ?? null, m: planSet.m ?? p?.m ?? null, rir: null, done: false,
    };
  });
}

/** Last time's sets of the same exercise (for "last time" display), or null. */
export function lastTime(state, item) {
  const prev = logsForEx(state, effective(state, item).ex).filter((r) => r.session.date < sessionOf(item).date).pop();
  return prev ? { date: prev.session.date, sets: doneSets(prev.log) } : null;
}
export const sessionOf = (item) => ITEMS.get(item.id).session;

/** Plan rule: add weight when all sets felt easy (RIR ≥ 3) two sessions in a row. */
export function suggestIncrease(state, ex) {
  const last2 = logsForEx(state, ex).slice(-2);
  if (last2.length < 2 || !['kg-reps', 'kg-secs', 'kg-m'].includes(last2[0].item.mode)) return false;
  return last2.every((r) => r.log.sets.every((s) => s.done && s.rir != null && s.rir !== '' && Number(s.rir) >= 3));
}

const METRIC = { 'kg-reps': 'kg', 'kg-secs': 'secs', 'kg-m': 'kg', secs: 'secs', reps: 'reps', test: 'reps' };
export const metricOf = (mode) => METRIC[mode] ?? null;

/** Best value per logged session for charts: [{date, value, unit}] */
export function history(state, ex) {
  const pts = logsForEx(state, ex).flatMap(({ item, session, log }) => {
    let unit = METRIC[item.mode];
    if (!unit) return [];
    let vals = doneSets(log).map((s) => Number(s[unit]));
    if (unit === 'kg' && vals.every((v) => !v)) { unit = 'reps'; vals = doneSets(log).map((s) => Number(s.reps)); }
    const value = Math.max(...vals.filter((v) => Number.isFinite(v)));
    return Number.isFinite(value) && value > 0 ? [{ date: session.date, value, unit }] : [];
  });
  const unit = pts.at(-1)?.unit; // e.g. Copenhagen level 3 switches from seconds to reps
  return pts.filter((p) => p.unit === unit);
}

export function sessionVolume(state, sessionId) {
  const s = sessionById(sessionId);
  return s.items.reduce((sum, it) => sum + doneSets(state.logs[it.id])
    .reduce((a, set) => a + (Number(set.kg) || 0) * (Number(set.reps) || 0), 0), 0);
}

export function sessionProgress(state, session) {
  const total = session.items.reduce((a, i) => a + i.sets, 0);
  const done = session.items.reduce((a, i) => a + doneSets(state.logs[i.id]).length, 0);
  return { done, total };
}

/** Exercises that have chartable history, most logged first. */
export function chartableExercises(state) {
  const counts = {};
  for (const [id, log] of Object.entries(state.logs)) {
    const it = ITEMS.has(id) ? effective(state, itemById(id)) : null;
    if (it && METRIC[it.mode] && doneSets(log).length) counts[it.ex] = (counts[it.ex] ?? 0) + 1;
  }
  return Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
}
