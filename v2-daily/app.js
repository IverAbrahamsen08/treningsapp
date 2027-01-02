import { PLAN } from '../core/plan.js';
import { load } from '../core/store.js';
import { currentWeek, todaySession, nextSession, sessionById, sessionItems, sessionProgress, effective, exInfo, iso } from '../core/logic.js';
import { sessionHTML, warmupHTML, addHTML, bindItems } from '../core/session-view.js';
import { progressHTML, bindProgress } from '../core/progress-view.js';
import { openBackupSheet, registerSW, esc } from '../core/ui.js';
import { icon } from '../core/icons.js';
import { weekday, dayMonth, weekRange, SESSION_NAME } from '../core/fmt.js';

let state = load();
const view = document.getElementById('view');
const now = new Date();
const today = iso(now);
const ui = { screen: 'today', session: null, week: PLAN.indexOf(currentWeek(now)), pgEx: null };

/* live date + clock, like the story's timestamp */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
document.getElementById('date').textContent = `${now.getDate()} ${MONTHS[now.getMonth()]} ${now.getFullYear()}`;
const clock = document.getElementById('clock');
const tick = () => { const d = new Date(); clock.textContent = [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, '0')).join(' : '); };
tick(); setInterval(tick, 1000);

document.getElementById('backup').innerHTML = icon('save');
document.getElementById('backup').onclick = () => openBackupSheet(state, (s) => { state = s; render(); });
document.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => go({ screen: b.dataset.go })));
function go(p) { Object.assign(ui, p); render(); window.scrollTo(0, 0); view.focus({ preventScroll: true }); }

const frame = (inner, cls = '') => `<div class="frame ${cls}"><span class="br br-tl"></span><span class="br br-br"></span>${inner}</div>`;

function storyCard(s, label) {
  const p = sessionProgress(state, s);
  const names = [...new Map(sessionItems(state, s).filter((i) => !state.skipped[i.id]).map((i) => effective(state, i)).map((i) => [i.ex, i])).values()];
  return frame(`<p class="story-meta">${label} · Week ${s.week.week} · ${esc(s.week.phase)}</p>
    <h1 class="story-title"><span>Strength ${s.type}</span><em>${weekday(s.date, true)}</em></h1>
    <p class="story-sub">${SESSION_NAME[s.type]}</p>
    <ul class="story-list">${names.slice(0, 7).map((i) => `<li>${esc(exInfo(state, i.ex).name)}</li>`).join('')}${names.length > 7 ? `<li class="more">+ ${names.length - 7} more</li>` : ''}</ul>
    <button class="cta" data-open="${s.id}">${p.done === p.total ? `Completed · ${p.total} sets` : p.done ? `Continue · ${p.done}/${p.total} sets` : 'Start session'}${icon('right')}</button>`, 'frame-story');
}

function todayView() {
  const t = todaySession(now);
  const n = t ?? nextSession(now);
  const quote = `<blockquote class="quote"><span class="qm" aria-hidden="true">“</span><p>We suffer more in imagination than in reality.</p><cite>Seneca</cite></blockquote>`;
  if (t) return storyCard(t, 'Today') + quote;
  return `<section class="rest-day"><p class="story-meta">${weekday(today, true)} · ${dayMonth(today)}</p><h1 class="story-title"><span>No strength</span><em>today</em></h1>
    <p class="story-sub">Next up is ${weekday(n.date, true)}.</p></section>${storyCard(n, n.date > today ? `Next · ${weekday(n.date)} ${dayMonth(n.date)}` : 'Last session')}${quote}`;
}

function weekView() {
  const w = PLAN[ui.week];
  return `<div class="wk-head">
      <button class="ghost" data-wk="-1" ${ui.week ? '' : 'disabled'} aria-label="Previous week">${icon('left')}</button>
      <div><h1>Week ${w.week}</h1><p>${weekRange(w)} · ${esc(w.phase)}</p></div>
      <button class="ghost" data-wk="1" ${ui.week < PLAN.length - 1 ? '' : 'disabled'} aria-label="Next week">${icon('right')}</button>
    </div>
    <p class="wk-note">${esc(w.note)}</p>
    <ol class="days">${w.sessions.map((s) => {
      const p = sessionProgress(state, s);
      return `<li><button class="day ${s.date === today ? 'is-today' : ''} ${p.done === p.total ? 'is-done' : ''}" data-open="${s.id}">
        <span class="day-stamp"><b>${s.date.slice(8)}</b>${weekday(s.date)}</span>
        <span class="day-main"><b>Strength ${s.type}</b><span>${SESSION_NAME[s.type]}</span></span>
        <span class="day-count">${p.done}/${p.total}</span></button></li>`;
    }).join('')}</ol>`;
}

function sessionView() {
  const s = sessionById(ui.session);
  const p = sessionProgress(state, s);
  return frame(`<p class="story-meta">${weekday(s.date, true)} ${dayMonth(s.date)} · Week ${s.week.week}</p>
      <h1 class="story-title"><span>Strength ${s.type}</span><em>${weekday(s.date, true)}</em></h1>
      <p class="story-sub">${SESSION_NAME[s.type]} · <span id="prog">${p.done}/${p.total} sets</span></p>`, 'frame-head')
    + (s.week.deload ? `<p class="deload">Deload: ${esc(s.week.note.replace(/^DELOAD:\s*/i, ''))}</p>` : '')
    + warmupHTML(s.warmup)
    + `<div class="items">${sessionHTML(state, s)}</div>`
    + addHTML(s);
}

/* the corner brackets follow the first exercise that isn't finished */
function markActive() {
  const items = [...view.querySelectorAll('.it')];
  items.forEach((el) => el.classList.remove('is-active'));
  items.find((el) => !el.classList.contains('is-complete'))?.classList.add('is-active');
}

function render() {
  document.querySelectorAll('[data-go]').forEach((b) => b.setAttribute('aria-current', String(b.dataset.go === ui.screen || (ui.screen === 'session' && b.dataset.go === 'today'))));
  view.innerHTML = { today: todayView, week: weekView, session: sessionView, progress: () => `<h1 class="pg-title">Progress</h1><div class="pg">${progressHTML(state, ui.pgEx)}</div>` }[ui.screen]();
  if (ui.screen === 'session') markActive();
}

view.addEventListener('click', (e) => {
  const o = e.target.closest('[data-open]');
  if (o) return go({ screen: 'session', session: o.dataset.open });
  const wk = e.target.closest('[data-wk]');
  if (wk) go({ week: ui.week + Number(wk.dataset.wk) });
});
bindItems(view, state, {
  rerender: render,
  onChange: () => { const p = sessionProgress(state, sessionById(ui.session)); const el = document.getElementById('prog'); if (el) el.textContent = `${p.done}/${p.total} sets`; markActive(); },
});
bindProgress(view, state, (ex) => { ui.pgEx = ex; render(); });
render();
registerSW();
