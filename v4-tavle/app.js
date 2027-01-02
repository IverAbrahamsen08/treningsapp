import { PLAN } from '../core/plan.js';
import { load } from '../core/store.js';
import { currentWeek, todaySession, nextSession, sessionById, sessionItems, isComplete, sessionProgress, effective, exInfo, iso } from '../core/logic.js';
import { WARMUPS } from '../core/exercises.js';
import { itemHTML, addHTML, bindItems } from '../core/session-view.js';
import { getSets } from '../core/actions.js';
import { progressHTML, bindProgress } from '../core/progress-view.js';
import { openBackupSheet, openWarmupSheet, registerSW, esc } from '../core/ui.js';
import { icon } from '../core/icons.js';
import { weekday, dayMonth, weekRange, SESSION_NAME } from '../core/fmt.js';

let state = load();
const view = document.getElementById('view');
const now = new Date();
const today = iso(now);
const ui = { screen: 'board', week: PLAN.indexOf(currentWeek(now)), session: null, step: 0, pgEx: null };

const pad = (n) => String(n).padStart(2, '0');
const done = (it) => isComplete(state, it);

function go(p) { Object.assign(ui, p); render(); window.scrollTo(0, 0); view.focus({ preventScroll: true }); }

function board() {
  const w = PLAN[ui.week];
  const next = todaySession(now) ?? nextSession(now);
  return `<header class="b-top">
      <button class="sq" data-wk="-1" ${ui.week ? '' : 'disabled'} aria-label="Previous week">${icon('left')}</button>
      <h1 class="b-week"><span>Week</span>${w.week}</h1>
      <button class="sq" data-wk="1" ${ui.week < PLAN.length - 1 ? '' : 'disabled'} aria-label="Next week">${icon('right')}</button>
    </header>
    <p class="b-phase"><b>${esc(w.phase)}</b> ${weekRange(w)}</p>
    <p class="b-note">${esc(w.note)}</p>
    <ol class="b-list">${w.sessions.map((s) => {
      const p = sessionProgress(state, s);
      return `<li><button class="b-ses ${s.id === next.id ? 'is-next' : ''} ${p.done === p.total ? 'is-done' : ''}" data-start="${s.id}">
        <span class="b-letter">${s.type}</span>
        <span class="b-info"><b>${weekday(s.date)} ${dayMonth(s.date)}</b><span>${SESSION_NAME[s.type]}</span><i style="--p:${p.total ? p.done / p.total : 1}"></i></span>
        <span class="b-count">${p.done}<small>/${p.total}</small></span></button></li>`;
    }).join('')}</ol>
    <nav class="b-foot"><button class="txt" data-progress>${icon('chart')} Progress</button><button class="txt" data-backup>${icon('save')} Backup</button></nav>`;
}

/* focus: one exercise fills the screen. step 0 = warm-up */
function focus() {
  const s = sessionById(ui.session);
  const items = sessionItems(state, s);
  const n = items.length;
  ui.step = Math.min(ui.step, n);
  const segs = `<ol class="f-segs" aria-label="Exercises">${['W', ...items].map((it, i) => `<li><button data-step="${i}" class="${i === ui.step ? 'is-cur' : ''} ${i && done(it) ? 'is-done' : ''}" aria-label="${i ? esc(exInfo(state, effective(state, it).ex).name) : 'Warm-up'}"></button></li>`).join('')}</ol>`;
  let body;
  if (ui.step === 0) {
    const wu = WARMUPS[s.warmup];
    body = `<p class="f-idx">00<small>/${pad(n)}</small></p><h1 class="f-name">Warm-up ${s.warmup}</h1>
      <p class="f-target">About 10 minutes${s.week.deload ? ' · DELOAD WEEK: half the sets, same weight' : ''}</p>
      <ol class="f-wu">${wu.items.map(([a, b]) => `<li><span>${esc(a)}</span><b>${esc(b)}</b></li>`).join('')}</ol>
      <button class="big-ghost" data-wu="${s.warmup}">${icon('play')} Watch the warm-up</button>`;
  } else {
    const it = items[ui.step - 1];
    body = `<p class="f-idx">${pad(ui.step)}<small>/${pad(n)}</small>${it.group ? `<em>${esc(it.group)}</em>` : ''}</p>${itemHTML(state, it)}${addHTML(s)}`;
  }
  return `<header class="f-top"><button class="sq" data-board aria-label="Back to the board">${icon('close')}</button>
      <p><b>${s.type}</b> ${weekday(s.date)} ${dayMonth(s.date)} · W${s.week.week}</p><span id="prog" class="f-prog">${sessionProgress(state, s).done}/${sessionProgress(state, s).total}</span></header>
    ${segs}<section class="f-body" id="fbody">${body}</section>
    <nav class="f-nav"><button class="nav-b" data-step="${ui.step - 1}" ${ui.step ? '' : 'disabled'}>${icon('left')} Prev</button>
      <button class="nav-b nav-next" data-step="${ui.step + 1}" ${ui.step < n ? '' : 'disabled'}>${ui.step < n ? `Next ${icon('right')}` : 'Last one'}</button></nav>`;
}

function render() {
  document.body.dataset.screen = ui.screen;
  view.innerHTML = ui.screen === 'board' ? board()
    : ui.screen === 'focus' ? focus()
    : `<header class="f-top"><button class="sq" data-board aria-label="Back to the board">${icon('close')}</button><p><b>Progress</b></p></header><div class="pg">${progressHTML(state, ui.pgEx)}</div>`;
}

view.addEventListener('click', (e) => {
  const t = e.target;
  if (t.closest('[data-wk]')) return go({ week: ui.week + Number(t.closest('[data-wk]').dataset.wk) });
  if (t.closest('[data-start]')) {
    const s = sessionById(t.closest('[data-start]').dataset.start);
    const items = sessionItems(state, s);
    const firstOpen = items.findIndex((it) => !done(it));
    const anyDone = items.some((it) => state.skipped[it.id] || getSets(state, it).some((x) => x.done));
    return go({ screen: 'focus', session: s.id, step: anyDone ? (firstOpen < 0 ? items.length : firstOpen + 1) : 0 });
  }
  if (t.closest('[data-step]')) return go({ step: Number(t.closest('[data-step]').dataset.step) });
  if (t.closest('[data-board]')) return go({ screen: 'board' });
  if (t.closest('[data-progress]')) return go({ screen: 'progress' });
  if (t.closest('[data-backup]')) return openBackupSheet(state, (s) => { state = s; render(); });
  if (t.closest('[data-wu]')) return openWarmupSheet(t.closest('[data-wu]').dataset.wu);
});

/* swipe left/right between exercises */
let x0 = null, y0 = null;
view.addEventListener('touchstart', (e) => { if (ui.screen === 'focus' && !e.target.closest('input,select,textarea')) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; } }, { passive: true });
view.addEventListener('touchend', (e) => {
  if (x0 == null) return;
  const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
  x0 = null;
  if (Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx)) return;
  const n = sessionItems(state, sessionById(ui.session)).length;
  const step = Math.min(n, Math.max(0, ui.step + (dx < 0 ? 1 : -1)));
  if (step !== ui.step) go({ step });
});

bindItems(view, state, {
  rerender: render,
  onAdd: (id) => go({ step: sessionItems(state, sessionById(ui.session)).findIndex((it) => it.id === id) + 1 }),
  onChange: () => {
    const s = sessionById(ui.session); const p = sessionProgress(state, s);
    const el = document.getElementById('prog'); if (el) el.textContent = `${p.done}/${p.total}`;
    const items = sessionItems(state, s);
    view.querySelectorAll('.f-segs button').forEach((b, i) => i && b.classList.toggle('is-done', done(items[i - 1])));
  },
});
bindProgress(view, state, (ex) => { ui.pgEx = ex; render(); });
render();
registerSW();
