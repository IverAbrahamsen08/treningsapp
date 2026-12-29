// Shared UI pieces: exercise sheet with video, rest timer, backup menu, service worker.
// Each version styles them through the classes .sheet*, .rest*, and CSS variables.
import { WARMUPS, embedUrl, videoUrl } from './exercises.js';
import { downloadBackup, importJSON } from './store.js';
import { icon } from './icons.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function dialog(cls, html) {
  const d = document.createElement('dialog');
  d.className = `sheet ${cls}`;
  d.innerHTML = html;
  d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
  d.addEventListener('close', () => d.remove());
  document.body.append(d);
  d.showModal();
  return d;
}

function videoBlock(videos) {
  return `<div class="sheet-video">
    <div class="sheet-tabs" role="tablist">${videos.map((v, i) => `<button role="tab" data-v="${i}" aria-selected="${i === 0}">${esc(v.src === 'ig' ? '@' + v.by : 'Clip ' + (i + 1))}</button>`).join('')}</div>
    <div class="sheet-frame ${videos[0].src}"></div>
    <a class="sheet-ext" href="${videoUrl(videos[0])}" target="_blank" rel="noopener">Open in ${videos[0].src === 'ig' ? 'Instagram' : 'YouTube'} ${icon('external')}</a>
  </div>`;
}

function mountVideo(d, videos) {
  const frame = d.querySelector('.sheet-frame');
  const ext = d.querySelector('.sheet-ext');
  const show = (i) => {
    const v = videos[i];
    frame.className = `sheet-frame ${v.src}`;
    frame.innerHTML = `<iframe src="${embedUrl(v)}" loading="lazy" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="Exercise video"></iframe>`;
    ext.href = videoUrl(v);
    ext.innerHTML = `Open in ${v.src === 'ig' ? 'Instagram' : 'YouTube'} ${icon('external')}`;
    d.querySelectorAll('[data-v]').forEach((b) => b.setAttribute('aria-selected', String(+b.dataset.v === i)));
  };
  d.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => show(+b.dataset.v)));
  show(0);
}

/** Exercise info + video (if it has one). item is optional (adds the target line). */
export function openExerciseSheet(ex, item) {
  const d = dialog('sheet-ex', `<div class="sheet-body">
    <header class="sheet-head"><h2>${esc(ex.name)}</h2><button class="sheet-close" data-close aria-label="Close">${icon('close')}</button></header>
    ${item ? `<p class="sheet-target">${esc(item.full)}</p>` : ''}
    <p class="sheet-how">${esc(ex.how)}</p>
    ${ex.videos.length ? videoBlock(ex.videos) : ''}
  </div>`);
  if (ex.videos.length) mountVideo(d, ex.videos);
  return d;
}

export function openWarmupSheet(type) {
  const w = WARMUPS[type];
  const d = dialog('sheet-warmup', `<div class="sheet-body">
    <header class="sheet-head"><h2>${esc(w.name)}</h2><button class="sheet-close" data-close aria-label="Close">${icon('close')}</button></header>
    <ol class="sheet-list">${w.items.map(([n, dose]) => `<li><span>${esc(n)}</span><b>${esc(dose)}</b></li>`).join('')}</ol>
    ${videoBlock(w.videos)}
  </div>`);
  mountVideo(d, w.videos);
  return d;
}

/* ---------- Rest timer ---------- */
let restEl, restInt;
export function startRest(seconds = 90) {
  clearInterval(restInt);
  restEl?.remove();
  const end = Date.now() + seconds * 1000;
  restEl = document.createElement('div');
  restEl.className = 'rest';
  restEl.setAttribute('role', 'timer');
  restEl.innerHTML = `<span class="rest-label">Rest</span><b class="rest-time"></b>
    <button class="rest-btn" data-add aria-label="Add 30 seconds">+30</button><button class="rest-btn" data-skip aria-label="Skip rest">Skip</button>`;
  document.body.append(restEl);
  let target = end;
  const tick = () => {
    const left = Math.max(0, Math.round((target - Date.now()) / 1000));
    restEl.querySelector('.rest-time').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    restEl.style.setProperty('--rest-p', String(1 - left / seconds));
    if (left === 0) { clearInterval(restInt); restEl.classList.add('rest-done'); navigator.vibrate?.([200, 100, 200]); setTimeout(stopRest, 4000); }
  };
  restEl.querySelector('[data-add]').onclick = () => { target += 30000; seconds += 30; tick(); };
  restEl.querySelector('[data-skip]').onclick = stopRest;
  tick();
  restInt = setInterval(tick, 250);
}
export function stopRest() { clearInterval(restInt); restEl?.remove(); restEl = null; }

/* ---------- Backup + pull-up max ---------- */
export function openBackupSheet(state, onImported) {
  const d = dialog('sheet-backup', `<div class="sheet-body">
    <header class="sheet-head"><h2>Backup</h2><button class="sheet-close" data-close aria-label="Close">${icon('close')}</button></header>
    <p class="sheet-how">Your data lives only on this phone. Save a backup file now and then (e.g. to iCloud/Drive).</p>
    <button class="sheet-action" data-export>Save backup file</button>
    <label class="sheet-action sheet-file">Restore from file<input type="file" accept="application/json,.json" hidden></label>
    <p class="sheet-msg" role="status"></p>
  </div>`);
  d.querySelector('[data-export]').onclick = () => downloadBackup(state);
  d.querySelector('input').onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const r = importJSON(await f.text());
    d.querySelector('.sheet-msg').textContent = r.ok ? 'Restored.' : r.error;
    // Update the shared state object in place: the event handlers hold a reference to it.
    if (r.ok) { Object.assign(state, r.state); onImported?.(state); }
  };
  return d;
}

export function registerSW() {
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    navigator.serviceWorker.register(new URL('../sw.js', import.meta.url), { scope: new URL('../', import.meta.url).pathname }).catch(() => {});
  }
}
