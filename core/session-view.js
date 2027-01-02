// Shared exercise block (set rows, last time, hints, note) + event wiring.
// Versions style it through .it*, .set*, .fld, .grp classes.
import { EXERCISES } from './exercises.js';
import { fieldsFor, showRir, getSets, updateSet, toggleDone, setNote, swapExercise, addCustom, addExercise, removeExercise, removedItems, skip, unskip, addSet, dropSet, canDropSet, fmtSet } from './actions.js';
import { lastTime, suggestIncrease, latestMax, sessionProgress, effective, exInfo, itemById as planItem, sessionById, sessionItems, sessionOf, laterSessions, laterSame, CUSTOM_MODES } from './logic.js';
import { addMax } from './store.js';
import { icon } from './icons.js';
import { esc, dialog, openExerciseSheet, openWarmupSheet, startRest } from './ui.js';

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
  item = effective(state, item);
  if (state.skipped[item.id]) return skippedHTML(state, item);
  const ex = exInfo(state, item.ex);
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
  return `<article class="it ${sets.every((s) => s.done) ? 'is-complete' : ''}" data-item="${esc(item.id)}">
    <header class="it-head">
      <button class="it-name" data-info>${esc(label)}<span class="it-play">${icon(ex.videos.length ? 'play' : 'info')}<span class="vh">How to</span></span></button>
      <p class="it-target">${esc(item.target || item.full)}${item.side && !item.target.includes('per') ? ` ${sideLabel[item.side]}` : ''}</p>
      ${compact ? '' : `<div class="it-acts"><button class="it-swap" data-swap>${icon('swap')} Swap</button><button class="it-swap" data-skip>${icon('skip')} Skip</button></div>`}
      ${item.planEx ? `<p class="it-instead">Instead of ${esc(exInfo(state, item.planEx).name)}</p>` : ''}
    </header>
    ${last && !compact ? `<p class="it-last"><span>Last ${short(last.date)}</span> ${esc(last.sets.map((s) => fmtSet(item, s)).join(' · '))}</p>` : ''}
    ${hints.join('')}
    <ol class="sets sets-${item.mode}">${sets.map((s, i) => setRow(item, s, i)).join('')}</ol>
    ${compact || item.mode === 'test' ? '' : `<div class="it-acts it-sets"><button class="it-swap" data-dropset ${canDropSet(sets) ? '' : 'disabled'}>${icon('minus')} Set</button><button class="it-swap" data-addset>${icon('plus')} Set</button></div>`}
    ${compact ? '' : `<details class="it-note" ${note ? 'open' : ''}><summary>${icon('note')} Note</summary><textarea data-note rows="2" placeholder="How did it feel? Pain, technique…">${esc(note)}</textarea></details>`}
  </article>`;
}

const scopeHTML = (type) => `<fieldset class="scope"><legend class="vh">Applies to</legend>
  <label><input type="radio" name="scope" value="day" checked><span>Only this session</span></label>
  <label><input type="radio" name="scope" value="plan"><span>Every ${type} from now on</span></label></fieldset>`;

/** Sheet for choosing a library or own exercise, or making a new one.
 *  sections: [[heading, keys]] on top; hide: keys left out; onPick(ex, { always, sets }) runs after a choice. */
function openPicker(state, { title, intro, session, sections, hide = [], cur, mark, askSets, onPick }) {
  const byName = (a, b) => exInfo(state, a).name.localeCompare(exInfo(state, b).name);
  const shown = new Set([...hide, ...sections.flatMap(([, keys]) => keys)]);
  const mine = Object.keys(state.custom).filter((k) => exInfo(state, k) && !shown.has(k)).sort(byName);
  const rest = Object.keys(EXERCISES).filter((k) => k !== 'pullup-test' && !shown.has(k)).sort(byName);
  const list = (keys) => `<ul class="swap-list">${keys.map((k) => `<li><button data-ex="${esc(k)}" ${k === cur ? 'aria-current="true"' : ''}>
    <span>${esc(exInfo(state, k).name)}${k === mark ? ' <small>in the plan</small>' : ''}</span>${k === cur ? icon('check') : ''}</button></li>`).join('')}</ul>`;
  const d = dialog('sheet-swap', `<div class="sheet-body">
    <header class="sheet-head"><h2>${title}</h2><button class="sheet-close" data-close aria-label="Close">${icon('close')}</button></header>
    ${intro ? `<p class="sheet-how">${intro}</p>` : ''}
    ${laterSessions(state, session).length ? scopeHTML(session.type) : ''}
    ${askSets ? '<label class="pick-sets"><span>Sets</span><input name="sets" type="number" inputmode="numeric" min="1" max="20" value="3"></label>' : ''}
    ${sections.filter(([, keys]) => keys.length).map(([h, keys]) => `${h ? `<h3>${h}</h3>` : ''}${list(keys)}`).join('')}
    ${mine.length ? `<h3>My exercises</h3>${list(mine)}` : ''}
    <details class="swap-more"><summary>${icon('plus')} New exercise</summary>
      <form class="swap-new">
        <label><span>Name</span><input name="name" required maxlength="60" autocomplete="off"></label>
        <label><span>Measured in</span><select name="mode">${Object.entries(CUSTOM_MODES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label>
        <label data-kg><span>Starting weight, kg (optional)</span><input name="kg" type="number" inputmode="decimal" min="0" step="any"></label>
        <button class="sheet-action">Save and use</button>
      </form></details>
    <details class="swap-more" ${askSets ? 'open' : ''}><summary>${icon('list')} All exercises</summary>${list(rest)}</details>
  </div>`);
  const pick = (ex) => {
    const always = d.querySelector('[name=scope]:checked')?.value === 'plan';
    const sets = Math.min(20, Math.max(1, parseInt(d.querySelector('[name=sets]')?.value, 10) || 3));
    d.close();
    onPick(ex, { always, sets });
  };
  d.addEventListener('click', (e) => { const b = e.target.closest('[data-ex]'); if (b) pick(b.dataset.ex); });
  const form = d.querySelector('form');
  form.mode.onchange = () => { form.querySelector('[data-kg]').hidden = form.mode.value !== 'kg-reps'; };
  form.onsubmit = (e) => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(form));
    const key = addCustom(state, { ...v, kg: v.mode === 'kg-reps' ? v.kg : null });
    if (key) pick(key);
  };
}

/** Pick another exercise for this slot, or make a new one. onPick runs after the swap. */
function openSwapSheet(state, item, onPick) {
  const own = planItem(state, item.id).ex;
  openPicker(state, {
    title: 'Swap exercise', intro: 'Sets you have already logged here move to the exercise you pick.',
    session: sessionOf(state, item), cur: effective(state, item).ex, mark: item.added ? null : own,
    sections: [['', [...new Set([own, ...(exInfo(state, own).alts ?? [])])]]],
    onPick: (ex, { always }) => { swapExercise(state, item, ex, { always }); onPick(); },
  });
}

/** Add an exercise to the session. onAdd(id) runs afterwards. */
function openAddSheet(state, session, onAdd) {
  openPicker(state, {
    title: 'Add exercise', session, askSets: true,
    sections: [[`Removed from ${session.type}`, [...new Set(removedItems(state, session).map((i) => i.ex))]]],
    hide: sessionItems(state, session).map((i) => effective(state, i).ex),
    onPick: (ex, opts) => onAdd(addExercise(state, session, ex, opts)),
  });
}

export const addHTML = (session) => `<button class="it-add" data-addex="${session.id}">${icon('plus')} Add exercise</button>`;

/** A skipped exercise: what was done of it, undo, and removal from later sessions. */
function skippedHTML(state, item) {
  const ex = exInfo(state, item.ex);
  const { type } = sessionOf(state, item);
  const n = getSets(state, item).filter((s) => s.done).length;
  const later = laterSame(state, item);
  const gone = later.some((i) => state.skipped[i.id] === 'plan');
  const canRemove = !gone && (later.length || (item.added && !n && !state.logs[item.id]?.note));
  return `<article class="it is-complete is-skipped" data-item="${esc(item.id)}">
    <header class="it-head">
      <button class="it-name" data-info>${esc(ex.name)}<span class="it-play">${icon(ex.videos.length ? 'play' : 'info')}<span class="vh">How to</span></span></button>
      <p class="it-target">${n ? `Stopped after ${n} ${n === 1 ? 'set' : 'sets'}` : 'Not done'}${gone ? ` · removed from every ${type} from now on` : ''}</p>
      <div class="it-acts"><button class="it-swap" data-unskip>${icon('undo')} Undo</button>
      ${canRemove ? `<button class="it-swap" data-remove>${icon('close')} ${later.length ? `Remove from every ${type}` : 'Remove exercise'}</button>` : ''}</div>
    </header>
  </article>`;
}

/** Items with group headings (Jumps, Shoulder block) inserted. */
export function sessionHTML(state, session, opts) {
  let group = null;
  return sessionItems(state, session).map((it) => {
    const head = it.group && it.group !== group ? `<h3 class="grp">${esc(it.group)}${it.group === 'Shoulder block' ? ' <span>superset, light weights</span>' : ''}</h3>` : '';
    group = it.group ?? null;
    return head + itemHTML(state, it, opts);
  }).join('');
}

export const warmupHTML = (type) => `<button class="warmup" data-warmup="${type}">${icon('list')}<span>Warm-up ${type}</span><small>about 10 min</small>${icon('right')}</button>`;

/** Wire one container that holds item blocks. onChange(item) is called after any change, onAdd(id) after an exercise was added. */
export function bindItems(root, state, { onChange = () => {}, rerender = () => {}, onAdd = rerender }) {
  root.addEventListener('click', (e) => {
    const wu = e.target.closest('[data-warmup]');
    if (wu) return openWarmupSheet(wu.dataset.warmup);
    const add = e.target.closest('[data-addex]');
    if (add) return openAddSheet(state, sessionById(add.dataset.addex), onAdd);
    const block = e.target.closest('[data-item]');
    if (!block) return;
    const item = effective(state, planItem(state, block.dataset.item));
    if (e.target.closest('[data-info]')) return openExerciseSheet(exInfo(state, item.ex), item);
    if (e.target.closest('[data-swap]')) return openSwapSheet(state, item, rerender);
    for (const [sel, act] of [['[data-skip]', skip], ['[data-unskip]', unskip], ['[data-remove]', removeExercise], ['[data-addset]', addSet], ['[data-dropset]', dropSet]]) {
      if (e.target.closest(sel)) { act(state, item); return rerender(); }
    }
    const btn = e.target.closest('[data-done]');
    if (btn) {
      const i = +btn.closest('[data-i]').dataset.i;
      const done = toggleDone(state, item, i);
      const row = btn.closest('.set');
      row.classList.toggle('is-done', done);
      btn.setAttribute('aria-pressed', String(done));
      block.classList.toggle('is-complete', getSets(state, item).every((s) => s.done));
      const drop = block.querySelector('[data-dropset]');
      if (drop) drop.disabled = !canDropSet(getSets(state, item));
      if (done) { startRest(REST[item.mode] ?? state.settings.rest); navigator.vibrate?.(15); }
      onChange(item);
    }
  });
  root.addEventListener('change', (e) => {
    const block = e.target.closest('[data-item]');
    if (!block) return;
    const item = planItem(state, block.dataset.item);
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
