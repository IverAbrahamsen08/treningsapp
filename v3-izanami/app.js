import { PLAN } from '../core/plan.js';
import { load } from '../core/store.js';
import { currentWeek, todaySession, sessionById, itemById, sessionProgress, iso } from '../core/logic.js';
import { sessionHTML, warmupHTML, bindItems } from '../core/session-view.js';
import { progressHTML, bindProgress } from '../core/progress-view.js';
import { openBackupSheet, registerSW, esc } from '../core/ui.js';
import { icon } from '../core/icons.js';
import { weekday, dayMonth, weekRange, SESSION_NAME } from '../core/fmt.js';

let state = load();
const tl = document.getElementById('timeline');
const panel = document.getElementById('panel');
const body = document.getElementById('panel-body');
const now = new Date();
const today = iso(now);
const cur = currentWeek(now);
let open = null; // {kind:'session', id} | {kind:'progress'}
let pgEx = null;

/* two clocks: local time and plan time (day N of the plan) */
const start = new Date(PLAN[0].start + 'T00:00');
const total = Math.round((new Date(PLAN.at(-1).start + 'T00:00') - start) / 864e5) + 7;
const dayN = Math.floor((now - start) / 864e5) + 1;
const clock = document.getElementById('clock');
const tick = () => { const d = new Date(); clock.textContent = [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, '0')).join(':'); };
tick(); setInterval(tick, 1000);
document.getElementById('planday').textContent = dayN < 1 ? `${1 - dayN} day${dayN === 0 ? '' : 's'} to go` : dayN > total ? 'Plan complete' : `Day ${dayN} / ${total}`;
document.getElementById('planweek').textContent = `Week ${cur.week} · ${cur.phase}`;

function timeline() {
  return `<section class="intro" id="top">
      <div class="mist" aria-hidden="true"></div>
      <h1>Strength, power and injury prevention</h1>
      <p>Sixteen weeks · ${dayMonth(PLAN[0].start)} – ${dayMonth(PLAN.at(-1).sessions.at(-1).date)}</p>
    </section>
    <ol class="weeks">${PLAN.map((w) => `<li class="wk ${w === cur ? 'is-now' : ''} ${w.start < cur.start ? 'is-past' : ''} ${w.deload ? 'is-deload' : ''}" id="w${w.week}">
      <div class="wk-mark"><span></span></div>
      <header class="wk-head"><b>${w.week}</b><div><p class="wk-phase">${w.deload ? 'Deload' : esc(w.phase)}${w === cur ? ' · this week' : ''}</p><p class="wk-range">${weekRange(w)}</p></div></header>
      <p class="wk-note">${esc(w.note)}</p>
      <ul class="ses">${w.sessions.map((s) => {
        const p = sessionProgress(state, s);
        return `<li><button class="ses-row ${s.date === today ? 'is-today' : ''}" data-open="${s.id}">
          <span class="ses-day">${weekday(s.date)}<small>${s.date.slice(8)}</small></span>
          <span class="ses-name">Strength ${s.type}<small>${SESSION_NAME[s.type]}</small></span>
          <span class="ses-p" style="--p:${p.total ? p.done / p.total : 0}">${p.done ? `${p.done}/${p.total}` : ''}</span></button></li>`;
      }).join('')}</ul></li>`).join('')}</ol>
    <p class="end">End of the plan · ${dayMonth(PLAN.at(-1).sessions.at(-1).date)}</p>`;
}

function sessionPanel(s) {
  const p = sessionProgress(state, s);
  return `<header class="p-head"><p class="wk-phase">Week ${s.week.week} · ${weekday(s.date, true)} ${dayMonth(s.date)}</p>
      <h2 id="panel-title">Strength ${s.type}</h2><p class="p-sub">${SESSION_NAME[s.type]} · <span id="prog">${p.done} / ${p.total} sets</span></p></header>
    ${s.week.deload ? `<p class="p-deload">${esc(s.week.note)}</p>` : ''}
    ${warmupHTML(s.warmup)}
    <div class="items">${sessionHTML(state, s)}</div>`;
}

function renderPanel() {
  if (!open) return;
  body.innerHTML = open.kind === 'session'
    ? sessionPanel(sessionById(open.id))
    : `<header class="p-head"><h2 id="panel-title">Progress</h2></header><div class="pg">${progressHTML(state, pgEx)}</div>`;
}
function openPanel(o) {
  open = o; renderPanel();
  panel.hidden = false;
  requestAnimationFrame(() => panel.classList.add('is-open'));
  document.body.classList.add('locked');
  body.scrollTop = 0;
  body.focus({ preventScroll: true });
}
function closePanel() {
  panel.classList.remove('is-open');
  document.body.classList.remove('locked');
  setTimeout(() => { panel.hidden = true; open = null; tl.innerHTML = timeline(); }, 380);
}

document.getElementById('close').innerHTML = `${icon('down')}<span>Back to the weeks</span>`;
document.getElementById('close').onclick = closePanel;
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open && !document.querySelector('dialog[open]')) closePanel(); });
document.querySelector('[data-panel]').onclick = () => openPanel({ kind: 'progress' });
document.getElementById('backup').onclick = () => openBackupSheet(state, (s) => { state = s; tl.innerHTML = timeline(); renderPanel(); });
document.getElementById('tonow').onclick = () => document.getElementById(`w${cur.week}`).scrollIntoView({ behavior: 'smooth', block: 'start' });
tl.addEventListener('click', (e) => { const o = e.target.closest('[data-open]'); if (o) openPanel({ kind: 'session', id: o.dataset.open }); });
bindItems(body, state, {
  itemById, rerender: renderPanel,
  onChange: () => { const p = sessionProgress(state, sessionById(open.id)); const el = document.getElementById('prog'); if (el) el.textContent = `${p.done} / ${p.total} sets`; },
});
bindProgress(body, state, (ex) => { pgEx = ex; renderPanel(); });

tl.innerHTML = timeline();
const t = todaySession(now);
if (t) openPanel({ kind: 'session', id: t.id });
else if (cur !== PLAN[0]) setTimeout(() => document.getElementById(`w${cur.week}`).scrollIntoView({ behavior: 'smooth', block: 'start' }), 400);
registerSW();
