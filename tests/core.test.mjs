import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { PLAN } from '../core/plan.js';
import { EXERCISES } from '../core/exercises.js';
import * as L from '../core/logic.js';
import { load, importJSON, exportJSON, setLog, addMax } from '../core/store.js';
import { swapExercise, addCustom, FIELDS } from '../core/actions.js';

const done = (o) => ({ rir: null, done: true, ...o });

test('plan: 16 weeks from 14 Dec 2026 to week 13', () => {
  assert.equal(PLAN.length, 16);
  assert.equal(PLAN[0].week, 51);
  assert.equal(PLAN[0].sessions[0].date, '2026-12-14');
  assert.equal(PLAN.at(-1).week, 13);
  assert.equal(PLAN.find((w) => w.week === 52).deload, true);
  assert.ok(PLAN.find((w) => w.week === 13).sessions[1].items.some((i) => i.ex === 'pullup-test'));
});

test('plan: compound pull-up line becomes two items', () => {
  const b = PLAN[0].sessions[1].items.map((i) => i.ex);
  assert.deepEqual(b.slice(0, 2), ['pullup-explosive', 'pullup-negative']);
});

test('plan: every exercise exists in the library with a video', () => {
  for (const w of PLAN) for (const s of w.sessions) for (const i of s.items) {
    assert.ok(EXERCISES[i.ex], i.ex);
    assert.ok(EXERCISES[i.ex].videos.length, i.ex);
  }
});

test('currentWeek clamps outside the plan', () => {
  assert.equal(L.currentWeek(new Date('2026-12-01T10:00')).week, 51);
  assert.equal(L.currentWeek(new Date('2027-06-01T10:00')).week, 13);
  assert.equal(L.currentWeek(new Date('2027-01-06T10:00')).week, 1);
  assert.equal(L.todaySession(new Date('2026-12-15T10:00')).id, '51-B');
  assert.equal(L.todaySession(new Date('2026-12-16T10:00')), null);
  assert.equal(L.nextSession(new Date('2026-12-16T10:00')).id, '51-C');
});

test('prefill: plan values, then last log of the same exercise', () => {
  const s = load(); s.logs = {};
  const bss51 = PLAN[0].sessions[0].items.find((i) => i.ex === 'bss');
  assert.deepEqual(L.prefill(s, bss51)[0], { kg: 12, reps: 8, secs: null, m: null, rir: null, done: false });
  setLog(s, bss51.id, [done({ kg: 14, reps: 8 }), done({ kg: 16, reps: 8 }), done({ kg: 16, reps: 7 })]);
  const bss52 = PLAN[1].sessions[0].items.find((i) => i.ex === 'bss'); // deload "2×6 per leg", no kg in plan
  const p = L.prefill(s, bss52);
  assert.equal(p.length, 2);
  assert.equal(p[0].kg, 14);
  assert.equal(p[1].kg, 16);
  assert.equal(p[0].reps, 6);
});

test('pull-up % target needs a max test', () => {
  const s = load(); s.logs = {}; s.maxPullups = [];
  const pu = PLAN[0].sessions[2].items.find((i) => i.ex === 'pullup');
  assert.equal(L.pullupTarget(s, 50), null);
  assert.equal(L.prefill(s, pu)[0].reps, null);
  addMax(s, '2026-12-01', 11);
  assert.equal(L.pullupTarget(s, 50), 6);
  assert.equal(L.prefill(s, pu)[0].reps, 6);
});

test('suggestIncrease after two easy sessions', () => {
  const s = load(); s.logs = {};
  const rows = [PLAN[0], PLAN[2]].map((w) => w.sessions[1].items.find((i) => i.ex === 'db-bench'));
  setLog(s, rows[0].id, [done({ kg: 18, reps: 8, rir: 3 })]);
  assert.equal(L.suggestIncrease(s, 'db-bench'), false);
  setLog(s, rows[1].id, [done({ kg: 18, reps: 8, rir: 4 })]);
  assert.equal(L.suggestIncrease(s, 'db-bench'), true);
  setLog(s, rows[1].id, [done({ kg: 18, reps: 8, rir: 1 })]);
  assert.equal(L.suggestIncrease(s, 'db-bench'), false);
});

test('history picks best value per session; per-side sets are not doubled', () => {
  const s = load(); s.logs = {};
  const cop = PLAN[0].sessions[0].items.find((i) => i.ex === 'copenhagen');
  setLog(s, cop.id, [done({ secs: 30 }), done({ secs: 35 }), { secs: 40, done: false }]);
  assert.deepEqual(L.history(s, 'copenhagen'), [{ date: '2026-12-14', value: 35, unit: 'secs' }]);
  assert.deepEqual(L.sessionProgress(s, PLAN[0].sessions[0]).done, 2);
});

test('import rejects malformed files and keeps data', () => {
  const s = load(); s.logs = { x: { sets: [] } }; setLog(s, '51-A-5', [done({ kg: 12, reps: 5 })]);
  assert.equal(importJSON('nope').ok, false);
  assert.equal(importJSON('{"foo":1}').ok, false);
  assert.ok(load().logs['51-A-5']);
  assert.equal(importJSON(JSON.stringify({ logs: { '51-A-6': { sets: [] } } })).ok, true);
  assert.ok(load().logs['51-A-6']);
});

/* ---------- swaps + own exercises ---------- */
const fresh = () => Object.assign(load(), { logs: {}, maxPullups: [], swaps: {}, custom: {} });
const bench = (w) => PLAN[w].sessions[1].items.find((i) => i.ex === 'db-bench');

test('swap: barbell and dumbbell bench keep separate weights and history', () => {
  const s = fresh();
  setLog(s, bench(0).id, [done({ kg: 20, reps: 8 })]);
  swapExercise(s, bench(1), 'barbell-bench');
  assert.equal(L.effective(s, bench(1)).ex, 'barbell-bench');
  assert.deepEqual([L.prefill(s, bench(1))[0].kg, L.prefill(s, bench(1))[0].reps], [null, 6]);
  setLog(s, bench(1).id, [done({ kg: 60, reps: 6 })]);
  assert.equal(L.effective(s, bench(2)).ex, 'db-bench');
  assert.equal(L.prefill(s, bench(2))[0].kg, 20);
  assert.equal(L.lastTime(s, bench(2)).sets[0].kg, 20);
  assert.deepEqual(L.history(s, 'barbell-bench').map((p) => p.value), [60]);
  assert.deepEqual(L.history(s, 'db-bench').map((p) => p.value), [20]);
  swapExercise(s, bench(2), 'barbell-bench');
  assert.equal(L.prefill(s, bench(2))[0].kg, 60);
});

test('swap: logged sets move to the other exercise and back, untouched sets are refilled', () => {
  const s = fresh();
  setLog(s, bench(0).id, [done({ kg: 60, reps: 8 }), ...L.prefill(s, bench(0)).slice(1)], 'barbell at dad');
  swapExercise(s, bench(0), 'barbell-bench');
  assert.deepEqual(L.history(s, 'barbell-bench').map((p) => p.value), [60]);
  assert.deepEqual(L.history(s, 'db-bench'), []);
  assert.equal(s.logs[bench(0).id].sets[1].kg, null);
  assert.equal(s.logs[bench(0).id].note, 'barbell at dad');
  swapExercise(s, bench(0), 'db-bench');
  assert.equal(s.swaps[bench(0).id], undefined);
  assert.equal(s.logs[bench(0).id].sets[0].kg, 60);
  assert.equal(s.logs[bench(0).id].sets[1].kg, 18);
});

test('swap: values typed but not ticked are kept', () => {
  const s = fresh();
  const sets = L.prefill(s, bench(0)); sets[1] = { ...sets[1], kg: 55 };
  setLog(s, bench(0).id, sets);
  swapExercise(s, bench(0), 'barbell-bench');
  assert.deepEqual(s.logs[bench(0).id].sets.map((x) => x.kg), [null, 55, null]);
});

test('own exercise: saved, reused by name, prefilled and charted', () => {
  const s = fresh();
  assert.equal(addCustom(s, { name: '  ', mode: 'kg-reps' }), null);
  const key = addCustom(s, { name: ' Cable row ', mode: 'kg-reps', kg: 35 });
  assert.equal(addCustom(s, { name: 'cable ROW', mode: 'reps' }), key);
  swapExercise(s, bench(0), key);
  assert.equal(L.exInfo(s, key).name, 'Cable row');
  assert.equal(L.prefill(s, bench(0))[0].kg, 35);
  setLog(s, bench(0).id, [done({ kg: 40, reps: 8 })]);
  assert.deepEqual(L.chartableExercises(s), [key]);
  assert.equal(L.history(s, key)[0].value, 40);
  const back = importJSON(exportJSON(load()));
  assert.equal(back.state.swaps[bench(0).id], key);
  assert.equal(back.state.custom[key].name, 'Cable row');
});

test('swap: every library exercise works in every slot type; unknown ones fall back to the plan', () => {
  const s = fresh();
  const slots = [...new Map(PLAN.flatMap((w) => w.sessions.flatMap((x) => x.items)).map((i) => [i.mode + !!i.pct, i])).values()];
  for (const slot of slots) for (const ex of Object.keys(EXERCISES)) {
    s.swaps = { [slot.id]: ex };
    const e = L.effective(s, slot);
    assert.equal(e.ex, ex);
    assert.equal(L.prefill(s, slot).length, slot.sets);
    assert.doesNotMatch(e.target, /undefined|null|NaN/);
  }
  s.swaps = { [bench(0).id]: 'custom-gone' };
  assert.equal(L.effective(s, bench(0)).ex, 'db-bench');
});

test('old backups without swaps still import', () => {
  const r = importJSON(JSON.stringify({ logs: {} }));
  assert.deepEqual([r.state.swaps, r.state.custom], [{}, {}]);
});

test('service worker: lists every app file and has a fresh version', () => {
  const root = new URL('../', import.meta.url);
  const src = readFileSync(new URL('sw.js', root), 'utf8');
  const [files, version] = new Function('self', `${src}; return [FILES, VERSION];`)({ addEventListener() {} });
  for (const dir of ['core', 'v2-daily', 'v4-tavle']) for (const f of readdirSync(new URL(dir, root))) assert.ok(files.includes(`${dir}/${f}`), `${dir}/${f} missing in sw.js`);
  const h = createHash('sha256');
  for (const f of files) {
    const b = readFileSync(new URL(f, root));
    h.update(/\.(woff2|png)$/.test(f) ? b : b.toString('utf8').replaceAll('\r\n', '\n'));
  }
  assert.equal(version, h.digest('hex').slice(0, 10));
});

test('swap suggestions: every exercise that needs equipment has some, and they all exist', () => {
  const gear = ['step-up', 'backpack-step-up', 'bss', 'sl-rdl', 'nordics', 'copenhagen', 'calf-raise', 'hanging-knee', 'hanging-leg', 'drop-landing', 'depth-jump',
    'pullup', 'pullup-explosive', 'pullup-negative', 'pullup-weighted', 'chinup', 'db-bench', 'db-row', 'iyt', 'serratus', 'ext-rot', 'db-swing', 'back-hold', 'back-hold-sl', 'back-ext', 'suitcase'];
  for (const k of gear) assert.ok(EXERCISES[k].alts?.length, k);
  const inPlan = new Set(PLAN.flatMap((w) => w.sessions.flatMap((s) => s.items.map((i) => i.ex))));
  for (const [k, e] of Object.entries(EXERCISES)) {
    for (const a of e.alts ?? []) assert.ok(EXERCISES[a] && a !== k, `${k} -> ${a}`);
    if (!inPlan.has(k)) assert.ok(e.mode in FIELDS, `${k} mode`);
  }
});

test('swap: an alternative with its own reps uses them, otherwise the plan dose', () => {
  const s = fresh();
  swapExercise(s, bench(1), 'pushup');
  assert.equal(L.effective(s, bench(1)).target, '2×8–20');
  assert.equal(L.prefill(s, bench(1))[0].reps, 8);
  swapExercise(s, bench(1), 'barbell-bench');
  assert.equal(L.effective(s, bench(1)).target, '2×6');
  const pu = PLAN[0].sessions[2].items.find((i) => i.ex === 'pullup');
  swapExercise(s, pu, 'table-row');
  assert.equal(L.effective(s, pu).target, '3×8–15');
});
