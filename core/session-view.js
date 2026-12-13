// Shared exercise block (set rows, last time, hints, note) + event wiring.
// Versions style it through .it*, .set*, .fld, .grp classes.
import { EXERCISES } from './exercises.js';
import { fieldsFor, showRir, getSets, updateSet, toggleDone, setNote, fmtSet } from './actions.js';
import { lastTime, suggestIncrease, latestMax, sessionProgress } from './logic.js';
import { addMax } from './store.js';
import { icon } from './icons.js';
import { esc, openExerciseSheet, openWarmupSheet, startRest } from './ui.js';

const short = (d) => { const [, m, day] = d.split('-'); return `${+day}.${+m}.`; };
const sideLabel = { leg: 'per leg', side: 'per side', arm: 'per arm' };
const REST = { tick: 45, secs: 45, test: 120 };

function setRow(item, s, i) {
  const fields = fieldsFor(item);
  if (item.mode === 'tick') {
    return `<li class="set set-tick ${s.done ? 'is-done' : ''}" data-i="${i}">
      <button class="set-done" data-done aria-pressed="${s.done}" aria-label="Set ${i + 1} done">
        <span class="set-n">${i + 1}</span>${icon('check')}</button></li>`;
  }
  return `<li class="set ${s.done ? 'is-done' : ''}" data-i="${i}">
    <span class="set-n" aria-hidden="true">${i + 1}</span>
    ${fields.map(([f, unit, step]) => `<label class="fld fld-${f}"><input type="number" inputmode="decimal" step="${step}" min="0" data-f="${f}" value="${s[f] ?? ''}" aria-label="Set ${i + 1} ${unit}"><span>${unit}</span></label>`).join('')}
    ${showRir(item) ? `<label class="fld fld-rir"><select data-f="rir" aria-label="Set ${i + 1} reps in reserve">
      <option value="">–</option>${[0, 1, 2, 3, 4, 5].map((r) => `<option value="${r}" ${String(s.rir) === String(r) ? 'selected' : ''}>${r}${r === 5 ? '+' : ''}</option>`).join('')}</select><span>RIR</span></label>` : ''}
    <button class="set-done" data-done aria-pressed="${s.done}" aria-label="Set ${i + 1} done">${icon('check')}</button>
  </li>`;
}

export function itemHTML(state, item, { compact = false } = {}) {
  const ex = EXERCISES[item.ex];
  const sets = getSets(state, item);
  const last = lastTime(state, item);
  const note = state.logs[item.id]?.note ?? '';
  const hints = [];
  if (item.pct && latestMax(state) == null) {
    hints.push(`<div class="it-hint it-hint-max">No max test logged yet. Enter your current max:
      <label class="fld fld-max"><input type="number" inputmode="numeric" min="1" data-max aria-label="Max pull-ups"><span>reps</span></label></div>`);
  } else if (item.pct) {
    hints.push(`<p class="it-hint">${item.pct}% of your max (${latestMax(state)}) = <b>${Math.max(1, Math.round(latestMax(state) * item.pct / 100))} reps</b></p>`);
  }
  if (suggestIncrease(state, item.ex)) hints.push(`<p class="it-hint it-hint-up">${icon('up2')} All sets felt easy the last two times. Add weight.</p>`);
  const label = item.ex === 'copenhagen' ? `${ex.name} · L${item.level}` : ex.name;
  return `<article class="it ${sets.every((s) => s.done) ? 'is-complete' : ''}" data-item="${item.id}">
    <header class="it-head">
      <button class="it-name" data-info>${esc(label)}<span class="it-play">${icon('play')}<span class="vh">How to</span></span></button>
      <p class="it-target">${esc(item.target || item.full)}${item.side && !item.target.includes('per') ? ` ${sideLabel[item.side]}` : ''}</p>
    </header>
    ${last && !compact ? `<p class="it-last"><span>Last ${short(last.date)}</span> ${esc(last.sets.map((s) => fmtSet(item, s)).join(' · '))}</p>` : ''}
    ${hints.join('')}
    <ol class="sets sets-${item.mode}">${sets.map((s, i) => setRow(item, s, i)).join('')}</ol>
    ${compact ? '' : `<details class="it-note" ${note ? 'open' : ''}><summary>${icon('note')} Note</summary><textarea data-note rows="2" placeholder="How did it feel? Pain, technique…">${esc(note)}</textarea></details>`}
  </article>`;
}

/** Items with group headings (Jumps, Shoulder block) inserted. */
export function sessionHTML(state, session, opts) {
  let group = null;
  return session.items.map((it) => {
    const head = it.group && it.group !== group ? `<h3 class="grp">${esc(it.group)}${it.group === 'Shoulder block' ? ' <span>superset, light weights</span>' : ''}</h3>` : '';
    group = it.group ?? null;
    return head + itemHTML(state, it, opts);
  }).join('');
}

export const warmupHTML = (type) => `<button class="warmup" data-warmup="${type}">${icon('list')}<span>Warm-up ${type}</span><small>about 10 min</small>${icon('right')}</button>`;

/** Wire one container that holds item blocks. onChange(item) is called after any change. */
export function bindItems(root, state, { itemById, onChange = () => {}, rerender = () => {} }) {
  root.addEventListener('click', (e) => {
    const wu = e.target.closest('[data-warmup]');
    if (wu) return openWarmupSheet(wu.dataset.warmup);
    const block = e.target.closest('[data-item]');
    if (!block) return;
    const item = itemById(block.dataset.item);
    if (e.target.closest('[data-info]')) return openExerciseSheet(item.ex, item);
    const btn = e.target.closest('[data-done]');
    if (btn) {
      const i = +btn.closest('[data-i]').dataset.i;
      const done = toggleDone(state, item, i);
      const row = btn.closest('.set');
      row.classList.toggle('is-done', done);
      btn.setAttribute('aria-pressed', String(done));
      block.classList.toggle('is-complete', getSets(state, item).every((s) => s.done));
      if (done) { startRest(REST[item.mode] ?? state.settings.rest); navigator.vibrate?.(15); }
      onChange(item);
    }
  });
  root.addEventListener('change', (e) => {
    const block = e.target.closest('[data-item]');
    if (!block) return;
    const item = itemById(block.dataset.item);
    if (e.target.matches('[data-max]')) {
      const n = parseInt(e.target.value, 10);
      if (n > 0) { addMax(state, new Date().toISOString().slice(0, 10), n); rerender(); }
      return;
    }
    if (e.target.matches('[data-note]')) { setNote(state, item, e.target.value.trim()); return; }
    const f = e.target.dataset.f;
    if (!f) return;
    const i = +e.target.closest('[data-i]').dataset.i;
    const v = e.target.value === '' ? null : Number(e.target.value);
    updateSet(state, item, i, { [f]: v });
    onChange(item);
  });
}

export { sessionProgress };
