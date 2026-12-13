import { PLAN } from '../core/plan.js';
import { load } from '../core/store.js';
import { currentWeek, todaySession, nextSession, sessionById, itemById, sessionProgress, iso } from '../core/logic.js';
import { sessionHTML, warmupHTML, bindItems } from '../core/session-view.js';
import { progressHTML, bindProgress } from '../core/progress-view.js';
import { openBackupSheet, registerSW, esc } from '../core/ui.js';
import { icon } from '../core/icons.js';
import { fullDate, weekRange, weekday, SESSION_NAME } from '../core/fmt.js';

let state = load();
const view = document.getElementById('view');
const now = new Date();
const ui = {
  tab: 'plan',
  week: PLAN.indexOf(currentWeek(now)),
  session: (todaySession(now) ?? nextSession(now)).id,
  pgEx: null,
};
if (todaySession(now)) ui.tab = 'workout';

const TABS = { plan: ['calendar', 'Plan'], workout: ['list', 'Workout'], progress: ['chart', 'Progress'] };
document.querySelectorAll('[data-tab]').forEach((b) => {
  const [ic, label] = TABS[b.dataset.tab];
  b.innerHTML = `${icon(ic)}<span>${label}</span>`;
  b.onclick = () => go({ tab: b.dataset.tab });
});
const backupBtn = document.getElementById('backup');
backupBtn.innerHTML = icon('save');
backupBtn.onclick = () => openBackupSheet(state, (s) => { state = s; render(); });

function go(patch) { Object.assign(ui, patch); render(); view.focus({ preventScroll: true }); window.scrollTo(0, 0); }

function bar(p) { return `<span class="bar" style="--p:${p.total ? p.done / p.total : 0}"></span>`; }

function planView() {
  const w = PLAN[ui.week];
  const today = iso(now);
  return `<div class="wk-nav">
      <button class="icon-btn" data-wk="-1" ${ui.week === 0 ? 'disabled' : ''} aria-label="Previous week">${icon('left')}</button>
      <div class="wk-id"><b>Week ${w.week}</b><span>${weekRange(w)}</span></div>
      <button class="icon-btn" data-wk="1" ${ui.week === PLAN.length - 1 ? 'disabled' : ''} aria-label="Next week">${icon('right')}</button>
    </div>
    ${PLAN.indexOf(currentWeek(now)) !== ui.week ? `<button class="pill" data-wk="now">Back to this week</button>` : ''}
    <div class="wk-phase ${w.deload ? 'is-deload' : ''}"><span class="tag">${esc(w.phase)}</span><p>${esc(w.note)}</p></div>
    <ul class="ses-list">${w.sessions.map((s) => {
      const p = sessionProgress(state, s);
      return `<li><button class="ses ${s.date === today ? 'is-today' : ''}" data-open="${s.id}">
        <span class="ses-day"><b>${weekday(s.date)}</b>${s.date.slice(8)}</span>
        <span class="ses-main"><b>Strength ${s.type}</b><span>${SESSION_NAME[s.type]} · ${s.items.length} exercises</span>${bar(p)}</span>
        <span class="ses-count">${p.done}/${p.total}</span>${icon('right')}</button></li>`;
    }).join('')}</ul>`;
}

function workoutView() {
  const s = sessionById(ui.session);
  const p = sessionProgress(state, s);
  return `<div class="wo-head">
      <p class="wo-date">${fullDate(s.date)} · Week ${s.week.week} · ${esc(s.week.phase)}${s.week.deload ? ' <span class="tag">Deload</span>' : ''}</p>
      <h2>Strength ${s.type} <span>${SESSION_NAME[s.type]}</span></h2>
      <div class="wo-prog">${bar(p)}<span id="prog">${p.done} / ${p.total} sets</span></div>
    </div>
    ${warmupHTML(s.warmup)}
    <div class="items">${sessionHTML(state, s)}</div>
    <div class="wo-foot">
      ${neighbour(s, -1)}${neighbour(s, 1)}
    </div>`;
}
function neighbour(s, dir) {
  const all = PLAN.flatMap((w) => w.sessions);
  const n = all[all.findIndex((x) => x.id === s.id) + dir];
  return n ? `<button class="pill" data-open="${n.id}">${dir < 0 ? icon('left') : ''}${weekday(n.date)} ${n.date.slice(8)} · ${n.type}${dir > 0 ? icon('right') : ''}</button>` : '<span></span>';
}

function progressView() { return `<div class="pg">${progressHTML(state, ui.pgEx, { width: 340 })}</div>`; }

function render() {
  document.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-current', String(b.dataset.tab === ui.tab)));
  document.getElementById('title').textContent = { plan: 'Plan', workout: 'Workout', progress: 'Progress' }[ui.tab];
  view.innerHTML = ui.tab === 'plan' ? planView() : ui.tab === 'workout' ? workoutView() : progressView();
}

view.addEventListener('click', (e) => {
  const wk = e.target.closest('[data-wk]');
  if (wk) return go({ week: wk.dataset.wk === 'now' ? PLAN.indexOf(currentWeek(now)) : ui.week + Number(wk.dataset.wk) });
  const open = e.target.closest('[data-open]');
  if (open) { const s = sessionById(open.dataset.open); return go({ tab: 'workout', session: s.id, week: PLAN.indexOf(s.week) }); }
});
bindItems(view, state, {
  itemById,
  onChange: () => { const p = sessionProgress(state, sessionById(ui.session)); const el = document.getElementById('prog'); if (el) { el.textContent = `${p.done} / ${p.total} sets`; el.previousElementSibling.style.setProperty('--p', p.done / p.total); } },
  rerender: render,
});
bindProgress(view, state, (ex) => { ui.pgEx = ex; render(); });
render();
registerSW();
