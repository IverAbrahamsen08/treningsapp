// Tiny SVG charts. Colours come from CSS custom properties of the host version:
// --chart-line, --chart-dot, --chart-grid, --chart-text.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const short = (d) => { const [, m, day] = d.split('-'); return `${+day}.${+m}`; };

export function lineChart(points, { width = 320, height = 160, unit = '', area = true } = {}) {
  if (!points.length) return `<p class="chart-empty">No data yet — log a set to start the line.</p>`;
  const pad = { l: 34, r: 12, t: 14, b: 22 };
  const vals = points.map((p) => p.value);
  let min = Math.min(...vals), max = Math.max(...vals);
  if (min === max) { min = Math.max(0, min - 1); max += 1; }
  const x = (i) => pad.l + (points.length === 1 ? (width - pad.l - pad.r) / 2 : (i * (width - pad.l - pad.r)) / (points.length - 1));
  const y = (v) => pad.t + (1 - (v - min) / (max - min)) * (height - pad.t - pad.b);
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join('');
  const base = height - pad.b;
  const ticks = [min, (min + max) / 2, max];
  return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Progress chart, ${esc(unit)}">
  ${ticks.map((t) => `<line x1="${pad.l}" x2="${width - pad.r}" y1="${y(t)}" y2="${y(t)}" stroke="var(--chart-grid)" stroke-width="1"/>
  <text x="${pad.l - 6}" y="${y(t) + 4}" text-anchor="end" font-size="10" fill="var(--chart-text)">${+t.toFixed(1)}</text>`).join('')}
  ${area && points.length > 1 ? `<path d="${d}L${x(points.length - 1)},${base}L${x(0)},${base}Z" fill="var(--chart-line)" opacity=".12"/>` : ''}
  <path d="${d}" fill="none" stroke="var(--chart-line)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
  ${points.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.value)}" r="3.5" fill="var(--chart-dot)"><title>${short(p.date)}: ${p.value} ${esc(unit)}</title></circle>`).join('')}
  <text x="${pad.l}" y="${height - 6}" font-size="10" fill="var(--chart-text)">${short(points[0].date)}</text>
  <text x="${width - pad.r}" y="${height - 6}" font-size="10" text-anchor="end" fill="var(--chart-text)">${short(points.at(-1).date)}</text>
</svg>`;
}

export function barChart(points, { width = 320, height = 140, unit = '' } = {}) {
  if (!points.length) return `<p class="chart-empty">No sessions logged yet.</p>`;
  const pad = { l: 8, r: 8, t: 14, b: 22 };
  const max = Math.max(...points.map((p) => p.value), 1);
  const bw = (width - pad.l - pad.r) / points.length;
  return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="Bar chart, ${esc(unit)}">
  ${points.map((p, i) => {
    const h = (p.value / max) * (height - pad.t - pad.b);
    return `<rect x="${pad.l + i * bw + bw * 0.15}" y="${height - pad.b - h}" width="${bw * 0.7}" height="${h}" rx="2" fill="var(--chart-line)"><title>${esc(p.label)}: ${Math.round(p.value)} ${esc(unit)}</title></rect>
    <text x="${pad.l + i * bw + bw / 2}" y="${height - 6}" font-size="9" text-anchor="middle" fill="var(--chart-text)">${esc(p.label)}</text>`;
  }).join('')}
</svg>`;
}
