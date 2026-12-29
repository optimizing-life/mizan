// Small hand-written SVG charts. Text is always set with textContent.
import { fmtDate, clock } from './store.js';
const NS = 'http://www.w3.org/2000/svg';
export function h(tag, props = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className = v; else if (k === 'value') e.value = v; else if (v === true) e.setAttribute(k, ''); else e.setAttribute(k, v);
  }
  e.append(...kids.flat(9).filter(x => x != null && x !== false)); if (tag === 'select' && props?.value != null) e.value = props.value; return e;
}
export function s(tag, a = {}, ...kids) { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(a)) if (v != null) e.setAttribute(k, v); e.append(...kids.flat().filter(x => x != null)); return e; }
const tip = () => document.getElementById('tip');
export function showTip(x, y, title, rows) {
  const t = tip(); t.replaceChildren(h('b', {}, title), ...rows.map(([c, txt]) => h('div', {}, c ? h('i', { style: `background:${c}` }) : null, txt))); t.hidden = false;
  const r = t.getBoundingClientRect(); t.style.left = Math.max(6, Math.min(innerWidth - r.width - 6, x + 14)) + 'px'; t.style.top = (y - r.height - 12 < 4 ? y + 18 : y - r.height - 12) + 'px';
}
export const hideTip = () => { tip().hidden = true; };
function hot(el, title, rows) { // tooltip on hover, touch and keyboard focus
  el.addEventListener('pointermove', e => showTip(e.clientX, e.clientY, title, rows)); el.addEventListener('pointerdown', e => showTip(e.clientX, e.clientY, title, rows));
  el.addEventListener('pointerleave', hideTip); el.addEventListener('focus', () => { const r = el.getBoundingClientRect(); showTip(r.left + r.width / 2, r.top, title, rows); }); el.addEventListener('blur', hideTip);
}
export function legend(items) { return h('div', { class: 'legend' }, items.map(([c, t, shape]) => h('span', {}, h('i', { class: 'key ' + (shape || ''), style: `background:${c}` }), t))); }
export function dataTable(cols, rows) { return h('details', { class: 'data' }, h('summary', {}, 'Show the numbers'), h('div', { class: 'scroll', tabindex: 0 }, table(cols, rows))); }
export const table = (cols, rows) => h('table', {}, h('thead', {}, h('tr', {}, cols.map(c => h('th', { scope: 'col' }, c)))), h('tbody', {}, rows.map(r => h('tr', {}, r.map(c => h('td', {}, c ?? 'Not logged'))))));
export function figure(title, sub, draw, { cols, rows, leg } = {}) {
  const box = h('div', {}); box.draw = () => { const w = box.clientWidth; if (w) box.replaceChildren(draw(w)); };
  box.className = 'chart'; return h('figure', { class: 'plate' }, h('figcaption', {}, h('h3', {}, title), sub ? h('p', {}, sub) : null), leg ? legend(leg) : null, box, rows ? dataTable(cols, rows) : null);
}
export const drawAll = root => root.querySelectorAll('.chart').forEach(b => b.draw?.());

function ticks(lo, hi, n = 4) { const raw = (hi - lo) / n || 1, p = 10 ** Math.floor(Math.log10(raw)), st = [1, 2, 2.5, 5, 10].map(m => m * p).find(x => x >= raw); const out = []; for (let v = Math.ceil(lo / st) * st; v <= hi + 1e-9; v += st) out.push(+v.toFixed(6)); return out; }
const rolling = (v, n = 7) => v.map((_, i) => { const w = v.slice(Math.max(0, i - n + 1), i + 1).filter(x => x != null); return w.length >= Math.min(3, n) ? w.reduce((a, b) => a + b, 0) / w.length : null; });
const path = pts => { let d = '', pen = false; for (const p of pts) { if (!p) { pen = false; continue; } d += (pen ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); pen = true; } return d; };
const bar = (x, y, w, hh) => { const r = Math.min(4, w / 2, hh); return `M${x} ${y + hh}V${y + r}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}V${y + hh}Z`; };

// Daily values with a 7-day average. mode "bar" starts at zero, "line" may not.
export function daily(W, { days, vals, color, fmt, ref, refName, mode = 'bar', lo, hi, H = 220, avgName = '7-day average', avg = true, tickFmt = fmt, step, L = 44 }) {
  const R = 10, T = 14, B = 26, seen = vals.filter(v => v != null);
  const g = s('svg', { viewBox: `0 0 ${W} ${H}`, height: H, role: 'img', 'aria-label': `Chart from ${fmtDate(days[0])} to ${fmtDate(days.at(-1))}. The numbers are listed below it.` });
  if (!seen.length) { g.append(s('text', { x: L, y: H / 2 }, 'Nothing logged in this period yet.')); return g; }
  const mx = Math.max(...seen, ref ?? -Infinity), mn = Math.min(...seen, ref ?? Infinity); hi ??= mode === 'bar' ? mx * 1.08 : mx + (mx - mn || 1) * .12; lo ??= mode === 'bar' ? 0 : mn - (mx - mn || 1) * .12;
  const X = i => L + (i + .5) * (W - L - R) / days.length, Y = v => T + (hi - v) / (hi - lo || 1) * (H - T - B), st = (W - L - R) / days.length;
  let marks = ticks(lo, hi); if (step) { let st2 = step; while ((hi - lo) / st2 > 6) st2 *= 2; marks = []; for (let v = Math.ceil(lo / st2) * st2; v <= hi; v += st2) marks.push(v); }
  marks.forEach(v => g.append(s('line', { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: 'var(--line)' }), s('text', { x: L - 8, y: Y(v) + 4, 'text-anchor': 'end' }, tickFmt(v))));
  const every = Math.ceil(days.length / Math.max(2, Math.floor((W - L) / 78))); days.forEach((k, i) => { if ((days.length - 1 - i) % every === 0 && X(i) > L + 14) g.append(s('text', { x: Math.min(X(i), W - R - 14), y: H - 6, 'text-anchor': 'middle' }, fmtDate(k))); });
  const roll = rolling(vals);
  if (mode === 'bar') vals.forEach((v, i) => { if (v > 0) g.append(s('path', { d: bar(X(i) - Math.min(24, Math.max(1.5, st - 2)) / 2, Y(v), Math.min(24, Math.max(1.5, st - 2)), Y(lo) - Y(v)), fill: color })); });
  else vals.forEach((v, i) => { if (v != null) g.append(s('circle', { cx: X(i), cy: Y(v), r: avg ? 3 : 4, fill: color, opacity: avg ? .55 : 1 })); });
  if (ref != null) g.append(s('line', { x1: L, x2: W - R, y1: Y(ref), y2: Y(ref), stroke: 'var(--ink2)', 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }));
  if (avg) g.append(s('path', { d: path(roll.map((v, i) => v == null ? null : [X(i), Y(v)])), fill: 'none', stroke: 'var(--surface)', 'stroke-width': 6, 'stroke-linejoin': 'round' }), s('path', { d: path(roll.map((v, i) => v == null ? null : [X(i), Y(v)])), fill: 'none', stroke: mode === 'bar' ? 'var(--ink)' : color, 'stroke-width': 2.5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
  const cross = s('line', { y1: T, y2: H - B, stroke: 'var(--axis)', visibility: 'hidden' }), hit = s('rect', { x: L, y: 0, width: W - L - R, height: H, fill: 'transparent', tabindex: 0, 'aria-label': 'Use left and right arrow keys to read each day' }); let cur = days.length - 1;
  const show = (i, x, y) => { cur = i; cross.setAttribute('x1', X(i)); cross.setAttribute('x2', X(i)); cross.setAttribute('visibility', 'visible'); showTip(x, y, vals[i] == null ? 'Not logged' : fmt(vals[i]), [[null, fmtDate(days[i], { weekday: 'short', month: 'short', day: 'numeric' })], avg && roll[i] != null ? ['#14182b', `${fmt(roll[i])} ${avgName}`] : null, ref != null ? [null, `${refName} ${fmt(ref)}`] : null].filter(Boolean)); };
  const at = e => { const r = g.getBoundingClientRect(); show(Math.max(0, Math.min(days.length - 1, Math.floor((e.clientX - r.left - L) / st))), e.clientX, e.clientY); };
  const kb = () => { const r = g.getBoundingClientRect(); show(cur, r.left + X(cur), r.top + 40); }, off = () => { cross.setAttribute('visibility', 'hidden'); hideTip(); };
  hit.addEventListener('pointermove', at); hit.addEventListener('pointerdown', at); hit.addEventListener('pointerleave', off); hit.addEventListener('focus', kb); hit.addEventListener('blur', off);
  hit.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); cur = Math.max(0, Math.min(days.length - 1, cur + d)); kb(); } });
  g.append(cross, hit); return g;
}

// Points at real dates joined by a line, labelled at the last point.
export function scores(W, { pts, color, lo, hi, ref, refName, H = 260, fmt = String, step }) {
  const L = 40, R = 46, T = 18, B = 26, g = s('svg', { viewBox: `0 0 ${W} ${H}`, height: H, role: 'group', 'aria-label': 'Scores over time' });
  const t = pts.map(p => +new Date(p.date + 'T12:00')), a = t[0], z = t.at(-1), X = i => pts.length === 1 ? (L + W - R) / 2 : L + 8 + (t[i] - a) / (z - a || 1) * (W - L - R - 8), Y = v => T + (hi - v) / (hi - lo) * (H - T - B);
  for (let v = lo; v <= hi; v += step) g.append(s('line', { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: 'var(--line)' }), s('text', { x: L - 8, y: Y(v) + 4, 'text-anchor': 'end' }, fmt(v)));
  if (ref != null && ref >= lo && ref <= hi) g.append(s('line', { x1: L, x2: W - R, y1: Y(ref), y2: Y(ref), stroke: 'var(--ink2)', 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }), s('text', { x: L + 6, y: Y(ref) - 7 }, `${refName} ${fmt(ref)}`));
  g.append(s('path', { d: path(pts.map((p, i) => [X(i), Y(p.v)])), fill: 'none', stroke: color, 'stroke-width': 2, 'stroke-linejoin': 'round' }));
  pts.forEach((p, i) => { const c = s('g', { tabindex: 0, role: 'img', 'aria-label': `${p.name}, ${fmtDate(p.date)}: ${fmt(p.v)}` }, s('circle', { cx: X(i), cy: Y(p.v), r: 14, fill: 'transparent' }), s('circle', { cx: X(i), cy: Y(p.v), r: 5, fill: color, stroke: 'var(--surface)', 'stroke-width': 2 })); hot(c, fmt(p.v), [[null, p.name], [null, fmtDate(p.date)]]); g.append(c); });
  g.append(s('text', { class: 'strong', x: X(pts.length - 1) + 11, y: Y(pts.at(-1).v) + 4 }, fmt(pts.at(-1).v)));
  if (pts.length > 1) g.append(s('text', { x: X(0) - 6, y: H - 6 }, fmtDate(pts[0].date)), s('text', { x: X(pts.length - 1), y: H - 6, 'text-anchor': 'middle' }, fmtDate(pts.at(-1).date))); else g.append(s('text', { x: X(0), y: H - 6, 'text-anchor': 'middle' }, fmtDate(pts[0].date)));
  return g;
}

export function spark(vals, color) {
  const W = 150, H = 38, v = rolling(vals, 3), seen = v.filter(x => x != null); if (seen.length < 2) return s('svg', { viewBox: `0 0 ${W} ${H}`, height: H, 'aria-hidden': 'true' });
  const lo = Math.min(...seen), hi = Math.max(...seen), X = i => 4 + i * (W - 12) / (v.length - 1), Y = x => 5 + (hi - x) / (hi - lo || 1) * (H - 10), last = v.findLastIndex(x => x != null);
  return s('svg', { viewBox: `0 0 ${W} ${H}`, height: H, 'aria-hidden': 'true' }, s('path', { d: path(v.map((x, i) => x == null ? null : [X(i), Y(x)])), fill: 'none', stroke: color, 'stroke-width': 2, 'stroke-linejoin': 'round' }), s('circle', { cx: X(last), cy: Y(v[last]), r: 4, fill: color }));
}

export function hbars(W, { rows, color, fmt, max }) {
  const rowH = 38, L = 104, R = 58, H = rows.length * rowH + 4; max ||= Math.max(...rows.map(r => r[1] || 0), 1); const g = s('svg', { viewBox: `0 0 ${W} ${H}`, height: H, role: 'group' });
  g.append(s('line', { x1: L, x2: L, y1: 0, y2: H, stroke: 'var(--axis)' }));
  rows.forEach(([n, v, extra], i) => { const y = i * rowH + 9, w = (v || 0) / max * (W - L - R), r = Math.min(4, w); const el = s('g', { tabindex: 0, role: 'img', 'aria-label': `${n}: ${v == null ? 'not logged' : fmt(v)}` }, s('rect', { x: 0, y: y - 8, width: W, height: rowH, fill: 'transparent' }), s('text', { x: L - 10, y: y + 15, 'text-anchor': 'end' }, n), s('text', { class: 'strong', x: L + w + 8, y: y + 15 }, v == null ? '' : fmt(v)));
    if (w > 0) el.append(s('path', { d: `M${L} ${y}h${w - r}q${r} 0 ${r} ${r}v${20 - 2 * r}q0 ${r} ${-r} ${r}h${r - w}Z`, fill: color })); hot(el, v == null ? 'Not logged' : fmt(v), [[null, n], extra ? [null, extra] : null].filter(Boolean)); g.append(el); });
  return g;
}

export function scatter(W, { pts, xf, yf, xn, yn, fit }) {
  const H = 330, L = 52, R = 14, T = 28, B = 46, g = s('svg', { viewBox: `0 0 ${W} ${H}`, height: H, role: 'group', 'aria-label': `${yn} against ${xn}` }), ext = k => { const v = pts.map(p => p[k]), a = Math.min(...v), b = Math.max(...v), m = (b - a || 1) * .08; return [a - m, b + m]; };
  const [x0, x1] = ext('x'), [y0, y1] = ext('y'), X = v => L + (v - x0) / (x1 - x0) * (W - L - R), Y = v => T + (y1 - v) / (y1 - y0) * (H - T - B);
  ticks(y0, y1).forEach(v => g.append(s('line', { x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: 'var(--line)' }), s('text', { x: L - 8, y: Y(v) + 4, 'text-anchor': 'end' }, yf(v)))); ticks(x0, x1, W < 420 ? 3 : 5).forEach(v => g.append(s('text', { x: X(v), y: H - 26, 'text-anchor': 'middle' }, xf(v))));
  g.append(s('text', { x: L, y: 12 }, yn), s('text', { x: W - R, y: H - 6, 'text-anchor': 'end' }, xn));
  if (fit) { const c = v => Math.max(y0, Math.min(y1, v)); g.append(s('line', { x1: X(x0), x2: X(x1), y1: Y(c(fit.a + fit.b * x0)), y2: Y(c(fit.a + fit.b * x1)), stroke: 'var(--ink2)', 'stroke-width': 1.5, 'stroke-dasharray': '6 4' })); }
  pts.forEach(p => { const c = s('g', {}, s('circle', { cx: X(p.x), cy: Y(p.y), r: 12, fill: 'transparent' }), s('circle', { cx: X(p.x), cy: Y(p.y), r: 4.5, fill: 'var(--sleep)', stroke: 'var(--surface)', 'stroke-width': 1.5 })); hot(c, `${yf(p.y)} ${yn.toLowerCase()}`, [[null, `${xf(p.x)} ${xn.toLowerCase()}`], [null, fmtDate(p.k)]]); g.append(c); });
  return g;
}

// One row per day, 8 pm the night before to midnight, so each night's sleep stays in one piece.
export function actogram(W, rows, onpick) {
  const A = -240, Z = 1440, L = W < 520 ? 46 : 62, R = 8, T = 24, rh = W < 520 ? 14 : 17, H = T + rows.length * rh + 4, X = m => L + (Math.max(A, Math.min(Z, m)) - A) / (Z - A) * (W - L - R), g = s('svg', { viewBox: `0 0 ${W} ${H}`, height: H, class: 'acto', role: 'group', 'aria-label': 'Daily rhythm, one row per day' });
  for (let m = A; m <= Z; m += W < 520 ? 480 : 240) g.append(s('line', { x1: X(m), x2: X(m), y1: T - 4, y2: H, stroke: m === 0 ? 'var(--axis)' : 'var(--line)' }), s('text', { x: X(m), y: 12, 'text-anchor': m === A ? 'start' : m === Z ? 'end' : 'middle' }, m === 0 || m === Z ? 'midnight' : m === 720 ? 'noon' : clock(m).replace(':00', '').toLowerCase()));
  rows.forEach((r, i) => {
    const y = T + i * rh, bh = rh - 3, e = s('g', { class: 'r', style: `--i:${i}`, tabindex: 0, role: 'button', 'aria-label': `${fmtDate(r.k)}. ${r.tip.join('. ')}` }, s('rect', { x: 0, y, width: W, height: rh, fill: 'transparent' }));
    if (i % (W < 520 ? 4 : 2) === (rows.length - 1) % (W < 520 ? 4 : 2)) e.append(s('text', { x: 0, y: y + bh - 2 }, fmtDate(r.k)));
    const block = (a, b, c) => e.append(s('rect', { x: X(a), y, width: Math.max(1.5, X(b) - X(a) - 1), height: bh, rx: 2, fill: c }));
    if (r.sleep) block(...r.sleep, 'var(--sleep)'); r.study.forEach(([a, b]) => block(a, b, 'var(--study)'));
    r.prayers.forEach(([m, ok]) => e.append(s('rect', { x: X(m) - 1.5, y: y - .5, width: 3, height: bh + 1, fill: ok ? 'var(--prayer)' : 'var(--surface)', stroke: ok ? 'var(--surface)' : 'var(--prayer)', 'stroke-width': ok ? .8 : 1.2 })));
    r.doses.forEach(m => e.append(s('path', { d: `M${X(m)} ${y + bh / 2 - 5}l5 5l-5 5l-5 -5Z`, fill: 'var(--dose)', stroke: 'var(--surface)' })));
    e.addEventListener('click', () => onpick(r.k)); e.addEventListener('keydown', v => { if (v.key === 'Enter') onpick(r.k); }); hot(e, fmtDate(r.k, { weekday: 'long', month: 'short', day: 'numeric' }), r.tip.map(t => [null, t])); g.append(e);
  });
  return g;
}

export function prayerGrid(W, rows, names, label) {
  const L = 72, cw = (W - L) / rows.length, ch = 30, H = 5 * (ch + 3) + 22, g = s('svg', { viewBox: `0 0 ${W} ${H}`, height: H, role: 'group', 'aria-label': 'Prayers by day' }), F = { jamaah: 'var(--p3)', ontime: 'var(--p2)', late: 'var(--p1)', qada: 'var(--p1)', missed: 'var(--surface)' };
  names.forEach(([p, n], j) => { g.append(s('text', { x: L - 10, y: j * (ch + 3) + 20, 'text-anchor': 'end' }, n)); rows.forEach((r, i) => { const st = r.p[p], w = Math.max(1, cw - 2), c = s('g', {}, s('rect', { x: L + i * cw, y: j * (ch + 3), width: cw, height: ch + 3, fill: 'transparent' }), st === 'missed' ? s('rect', { x: L + i * cw + 1, y: j * (ch + 3) + 1, width: w - 2 > 0 ? w - 2 : 1, height: ch - 2, rx: 2, fill: 'none', stroke: 'var(--bad)', 'stroke-width': 2 }) : s('rect', { x: L + i * cw, y: j * (ch + 3), width: w, height: ch, rx: 2, fill: F[st] || 'var(--p0)', opacity: st && st !== 'excused' ? 1 : .55 })); hot(c, label(st), [[null, n], [null, fmtDate(r.k)]]); g.append(c); }); });
  const e = Math.ceil(rows.length / Math.max(2, Math.floor((W - L) / 80))); rows.forEach((r, i) => { if ((rows.length - 1 - i) % e === 0) g.append(s('text', { x: Math.min(W - 18, Math.max(L + 18, L + (i + .5) * cw)), y: H - 4, 'text-anchor': 'middle' }, fmtDate(r.k))); });
  return g;
}
