import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PLAN } from '../core/plan.js';
import { EXERCISES } from '../core/exercises.js';
import * as L from '../core/logic.js';
import { load, importJSON, setLog, addMax } from '../core/store.js';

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
