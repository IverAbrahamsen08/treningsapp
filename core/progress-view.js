// Shared progress section: exercise picker + line chart, max pull-ups, volume per session, consistency.
import { exInfo, history, chartableExercises, maxHistory, sessionVolume, sessionProgress, SESSIONS, iso } from './logic.js';
import { lineChart, barChart } from './chart.js';
import { addMax } from './store.js';
import { esc } from './ui.js';

const UNIT = { kg: 'kg', secs: 's', reps: 'reps' };
const DEFAULT_EX = ['bss', 'db-bench', 'nordics', 'back-hold'];

export function progressHTML(state, selected, { width = 340 } = {}) {
  const exs = chartableExercises(state);
  const all = [...new Set([...exs, ...Object.keys(state.custom).filter((k) => exInfo(state, k)), ...DEFAULT_EX])];
  const ex = selected && all.includes(selected) ? selected : all[0];
  const h = history(state, ex);
  const unit = UNIT[h[0]?.unit] ?? '';
  const best = h.length ? Math.max(...h.map((p) => p.value)) : null;
  const max = maxHistory(state);
  const today = iso(new Date());
  const past = SESSIONS.filter((s) => s.date <= today);
  const done = past.filter((s) => sessionProgress(state, s).done > 0).length;
  const vol = SESSIONS.filter((s) => sessionProgress(state, s).done > 0).slice(-8)
    .map((s) => ({ label: `${s.week.week}${s.type}`, value: sessionVolume(state, s.id) }));

  return `<section class="pg-block pg-ex">
    <label class="pg-pick"><span>Exercise</span>
      <select data-pg-ex>${all.map((k) => `<option value="${k}" ${k === ex ? 'selected' : ''}>${esc(exInfo(state, k).name)}${exs.includes(k) ? '' : ' (no data)'}</option>`).join('')}</select>
    </label>
    <div class="pg-stats">
      <p><b>${best ?? '–'}</b><span>best ${unit}</span></p>
      <p><b>${h.at(-1)?.value ?? '–'}</b><span>latest ${unit}</span></p>
      <p><b>${h.length}</b><span>sessions</span></p>
    </div>
    ${lineChart(h, { width, unit })}
  </section>
  <section class="pg-block pg-max">
    <h3>Max pull-ups</h3>
    ${lineChart(max.map((m) => ({ date: m.date, value: m.reps })), { width, height: 130, unit: 'reps' })}
    <form class="pg-addmax" data-pg-max><label class="fld"><input type="number" inputmode="numeric" min="1" name="reps" placeholder="Reps" aria-label="New max pull-ups"><span>reps</span></label><button type="submit">Log max test</button></form>
  </section>
  <section class="pg-block pg-vol">
    <h3>Volume per session <span>kg × reps, last 8</span></h3>
    ${barChart(vol, { width, unit: 'kg' })}
  </section>
  <section class="pg-block pg-cons">
    <h3>Sessions done</h3>
    <p class="pg-cons-num"><b>${done}</b> of ${past.length} so far <span>· ${SESSIONS.length} in the plan</span></p>
  </section>`;
}

/** Wire picker + max form. rerender(selectedEx) re-draws the section. */
export function bindProgress(root, state, rerender) {
  root.addEventListener('change', (e) => { if (e.target.matches('[data-pg-ex]')) rerender(e.target.value); });
  root.addEventListener('submit', (e) => {
    if (!e.target.matches('[data-pg-max]')) return;
    e.preventDefault();
    const n = parseInt(new FormData(e.target).get('reps'), 10);
    if (n > 0) { addMax(state, iso(new Date()), n); rerender(root.querySelector('[data-pg-ex]')?.value); }
  });
}
