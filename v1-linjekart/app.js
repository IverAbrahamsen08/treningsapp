import { PLAN } from '../core/plan.js';
import { load } from '../core/store.js';
import { currentWeek, todaySession, nextSession, sessionById, itemById, sessionProgress, iso } from '../core/logic.js';
import { sessionHTML, warmupHTML, bindItems } from '../core/session-view.js';
import { progressHTML, bindProgress } from '../core/progress-view.js';
import { openBackupSheet, registerSW, esc } from '../core/ui.js';
import { icon } from '../core/icons.js';
import { fullDate, weekRange, weekday, dayMonth, SESSION_NAME } from '../core/fmt.js';

let state = load();
const view = document.getElementById('view');
const now = new Date();
const today = iso(now);
const LINE = { A: 'green', B: 'blue', C: 'purple' };
const ui = { screen: 'map', session: null, pgEx: null };

document.getElementById('backup').innerHTML = icon('save');
document.getElementById('backup').onclick = () => openBackupSheet(state, (s) => { state = s; render(); });
const back = document.getElementById('back');
back.innerHTML = icon('left');
back.onclick = () => go({ screen: 'map' });
document.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => go({ screen: b.dataset.go })));

function go(p) { Object.assign(ui, p); render(); view.focus({ preventScroll: true }); }

/* ---- Map: weeks run down the page, lines A/B/C run in parallel; each session is a station ---- */
function station(s) {
  const p = sessionProgress(state, s);
  const cls = [p.done === p.total && p.total ? 'st-full' : p.done ? 'st-part' : '', s.date === today ? 'st-today' : '', s.date < today && !p.done ? 'st-missed' : ''].join(' ');
  return `<button class="st st-${LINE[s.type]} ${cls}" data-open="${s.id}" aria-label="Week ${s.week.week} Strength ${s.type}, ${fullDate(s.date)}, ${p.done} of ${p.total} sets">
    <span class="st-dot"></span></button>`;
}
function mapView() {
  const cur = currentWeek(now);
  const next = todaySession(now) ?? nextSession(now);
  const np = sessionProgress(state, next);
  return `<button class="enamel enamel-${LINE[next.type]}" data-open="${next.id}">
      <span class="enamel-num">${next.type}</span>
      <span class="enamel-txt"><small>${next.date === today ? 'Today' : 'Next'} · ${fullDate(next.date)}</small><b>${SESSION_NAME[next.type]}</b><span>${np.done} / ${np.total} sets</span></span>
      ${icon('right')}
    </button>
    <div class="legend">${['A', 'B', 'C'].map((t) => `<span class="lg lg-${LINE[t]}"><i>${t}</i>${t === 'A' ? 'Mon' : t === 'B' ? 'Tue' : 'Fri'}</span>`).join('')}</div>
    <ol class="map">${PLAN.map((w) => `<li class="row ${w === cur ? 'row-now' : ''} ${w.deload ? 'row-deload' : ''}" ${w === cur ? 'id="now"' : ''}>
        <div class="row-label"><b>${w.week}</b><span>${w.deload ? 'Deload' : esc(w.phase)}</span></div>
        <div class="row-lines">${w.sessions.map((s) => station(sessionById(s.id))).join('')}</div>
        <div class="row-date">${dayMonth(w.start)}${w.test ? '<em>Max test</em>' : ''}</div>
      </li>`).join('')}</ol>`;
}

/* ---- Line: one session; exercises are stations on the route stripe ---- */
function lineView() {
  const s = sessionById(ui.session);
  const p = sessionProgress(state, s);
  return `<header class="enamel enamel-${LINE[s.type]} enamel-head">
      <span class="enamel-num">${s.type}</span>
      <span class="enamel-txt"><small>Week ${s.week.week} · ${esc(s.week.phase)} · ${fullDate(s.date)}</small><b>${SESSION_NAME[s.type]}</b><span id="prog">${p.done} / ${p.total} sets</span></span>
    </header>
    ${s.week.deload ? `<p class="notice">${esc(s.week.note)}</p>` : ''}
    <div class="route route-${LINE[s.type]}">
      <div class="stop stop-warm">${warmupHTML(s.warmup)}</div>
      ${sessionHTML(state, s)}
    </div>
    <nav class="hop">${hop(s, -1)}${hop(s, 1)}</nav>`;
}
function hop(s, d) {
  const all = PLAN.flatMap((w) => w.sessions);
  const n = all[all.findIndex((x) => x.id === s.id) + d];
  return n ? `<button class="hop-btn" data-open="${n.id}">${d < 0 ? icon('left') : ''}<span><small>${d < 0 ? 'Previous' : 'Next'}</small>${weekday(n.date)} ${dayMonth(n.date)} · ${n.type}</span>${d > 0 ? icon('right') : ''}</button>` : '<span></span>';
}

function render() {
  back.hidden = ui.screen !== 'line';
  document.querySelectorAll('[data-go]').forEach((b) => b.setAttribute('aria-current', String(b.dataset.go === ui.screen)));
  document.body.dataset.screen = ui.screen;
  if (ui.screen === 'line') view.innerHTML = lineView();
  else if (ui.screen === 'progress') view.innerHTML = `<h1 class="title">Progress</h1><div class="pg">${progressHTML(state, ui.pgEx)}</div>`;
  else { view.innerHTML = mapView(); }
  if (ui.screen === 'map') document.getElementById('now')?.scrollIntoView({ block: 'center' }); else window.scrollTo(0, 0);
}

view.addEventListener('click', (e) => {
  const o = e.target.closest('[data-open]');
  if (o) go({ screen: 'line', session: o.dataset.open });
});
bindItems(view, state, {
  itemById,
  rerender: render,
  onChange: () => { const p = sessionProgress(state, sessionById(ui.session)); const el = document.getElementById('prog'); if (el) el.textContent = `${p.done} / ${p.total} sets`; },
});
bindProgress(view, state, (ex) => { ui.pgEx = ex; render(); });
const t = todaySession(now);
if (t) go({ screen: 'line', session: t.id }); else render();
registerSW();
