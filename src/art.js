/* MicrobeScope drawing engine.
   Every view is drawn inside an eyepiece: a 340×284 frame with a round field
   (centre 170,140, radius 124). Drawings are inline SVG. Colours for stains
   come from CSS (see css/app.css, "Stains"), so one drawing can be shown as a
   Gram stain, a live wet mount, a spore stain and so on.

   The style follows the "Under the microscope" figure first drawn for the
   Soil Recovery app (stanleywoosweeleong/soilimprovement, F_SCOPE). */
(function (global) {
'use strict';

const CX = 170, CY = 140, R = 124;
const f1 = n => (Math.round(n * 10) / 10).toString();

/* Small seeded random number generator, so a drawing is the same every time. */
function rng(seed) { let r = Math.abs(Math.round(seed * 7919)) % 233280 || 1; return () => (r = (r * 9301 + 49297) % 233280) / 233280; }
const between = (r, a, b) => a + r() * (b - a);

/* Scatter n points inside the field, at least `gap` apart, `pad` from the rim. */
function scatter(n, gap, pad, r, box) {
  const pts = [];
  for (let t = 0; t < n * 60 && pts.length < n; t++) {
    let x, y;
    if (box) { x = between(r, box[0], box[2]); y = between(r, box[1], box[3]); }
    else { const a = r() * Math.PI * 2, d = Math.sqrt(r()) * (R - pad); x = CX + Math.cos(a) * d; y = CY + Math.sin(a) * d; }
    if (pts.every(p => Math.hypot(p[0] - x, p[1] - y) >= gap)) pts.push([x, y]);
  }
  return pts;
}

/* A wavy line (flagellum, hypha) from (x,y) heading at angle `ang` (degrees). */
function wave(x, y, ang, len, amp, wl, ph) {
  const a = ang * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
  let d = `M${f1(x)} ${f1(y)}`;
  for (let s = 2; s <= len; s += 2) {
    const off = Math.sin((s / wl) * Math.PI * 2 + (ph || 0)) * amp * Math.min(1, s / (wl * 0.6));
    d += `L${f1(x + ca * s - sa * off)} ${f1(y + sa * s + ca * off)}`;
  }
  return d;
}

/* ------------------------------------------------------------------ */
/* BACTERIA                                                            */
/* ------------------------------------------------------------------ */
/* One cell, drawn along the x axis and centred on 0,0. L, W in px. */
function bCell(L, W, o, r, k) {
  let s = '', under = '', body = '';
  const shape = o.shape || 'rod', cn = o.gram === 'var' && r() < 0.35 ? ' cn' : '';
  const fl = o.flag;
  // capsule (only shown in the capsule stain)
  if (o.capsule) {
    const p = W * 0.75;
    under += shape === 'oval' || shape === 'coccus'
      ? `<ellipse class="cap" rx="${f1(L / 2 + p)}" ry="${f1(W / 2 + p)}"/>`
      : `<rect class="cap" x="${f1(-L / 2 - p)}" y="${f1(-W / 2 - p)}" width="${f1(L + 2 * p)}" height="${f1(W + 2 * p)}" rx="${f1(W / 2 + p)}"/>`;
  }
  // flagella (only shown in the flagella stain)
  if (fl) {
    const amp = o.px * 0.34, wl = o.px * 2.1, len = o.px * (o.flagLen || 4.2);
    const fx = (x, y, a) => `<path class="fla" d="${wave(x, y, a, len, amp, wl, r() * 6)}"/>`;
    if (fl === 'polar') under += fx(L / 2 - 1, 0, between(r, -15, 15));
    else if (fl === 'subpolar') under += fx(L / 2 - W * 0.4, -W * 0.35, between(r, -40, -20));
    else if (fl === 'tuft') for (let i = 0; i < 3 + (r() * 3 | 0); i++) under += fx(L / 2 - 1, (i - 2) * W * 0.12, between(r, -25, 25));
    else if (fl === 'bipolar') { under += fx(L / 2 - 1, 0, between(r, -15, 15)); under += fx(-L / 2 + 1, 0, 180 + between(r, -15, 15)); }
    else if (fl === 'lateral') for (let i = 0; i < 2; i++) under += fx(between(r, -L / 4, L / 4), (i ? 1 : -1) * W / 2, (i ? 1 : -1) * 90 + between(r, -30, 30));
    else if (fl === 'peri') {
      const n = 4 + (r() * 3 | 0);
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n, side = i % 2 ? 1 : -1, x = -L / 2 + W / 2 + t * (L - W);
        under += fx(x, side * W / 2, side * between(r, 100, 150));
      }
    }
  }
  if (shape === 'rod') {
    body += `<rect class="c${cn}" x="${f1(-L / 2)}" y="${f1(-W / 2)}" width="${f1(L)}" height="${f1(W)}" rx="${f1(W / 2)}"/>`;
  } else if (shape === 'oval' || shape === 'coccus') {
    body += `<ellipse class="c${cn}" rx="${f1(L / 2)}" ry="${f1(W / 2)}"/>`;
  } else if (shape === 'pear') {
    body += `<path class="c${cn}" d="M${f1(-L / 2)} 0C${f1(-L / 2)} ${f1(-W * 0.32)} ${f1(-L * 0.1)} ${f1(-W / 2)} ${f1(L * 0.18)} ${f1(-W / 2)}C${f1(L / 2)} ${f1(-W / 2)} ${f1(L / 2)} ${f1(W / 2)} ${f1(L * 0.18)} ${f1(W / 2)}C${f1(-L * 0.1)} ${f1(W / 2)} ${f1(-L / 2)} ${f1(W * 0.32)} ${f1(-L / 2)} 0Z"/>`;
  } else if (shape === 'curved' || shape === 'helix' || shape === 'thread') {
    let d;
    if (shape === 'curved') { const k = L * (o.bend || 0.32) * (r() < 0.5 ? 1 : -1); d = `M${f1(-L / 2 + W / 2)} 0Q0 ${f1(k)} ${f1(L / 2 - W / 2)} 0`; }
    else if (shape === 'helix') d = wave(-L / 2 + W / 2, 0, 0, L - W, W * 1.1, L / (o.turns || 1.5), 0);
    else { const k1 = between(r, -1, 1) * L * 0.12, k2 = between(r, -1, 1) * L * 0.12; d = `M${f1(-L / 2 + W / 2)} 0C${f1(-L / 6)} ${f1(k1)} ${f1(L / 6)} ${f1(k2)} ${f1(L / 2 - W / 2)} 0`; }
    body += `<path class="halo" d="${d}" stroke-width="${f1(W + 2.6)}"/><path class="cS${cn}" d="${d}" stroke-width="${f1(W)}"/>`;
  }
  // inner details
  if (o.spore && k.spore) {
    const pos = { central: 0, sub: L * 0.24, terminal: L / 2 - W * 0.62 }[o.spore] * (r() < 0.5 ? 1 : -1);
    k.sporeX = pos; // lets the label point at the spore itself
    const srx = o.roundSpore ? W * 0.56 : Math.min(L * 0.2, W * 0.72), sry = o.roundSpore ? W * 0.56 : W * (o.swell ? 0.5 : 0.33);
    if (o.swell) body += `<ellipse class="c${cn}" cx="${f1(pos)}" rx="${f1(srx * 1.25)}" ry="${f1(W * 0.72)}"/>`;
    body += `<ellipse class="sp" cx="${f1(pos)}" rx="${f1(srx)}" ry="${f1(sry)}"/>`;
    if (o.crystal) {
      const cx = pos > 0 ? pos - srx - W * 0.6 : pos + srx + W * 0.6;
      body += o.crystal === 'round'
        ? `<circle class="cr" cx="${f1(cx)}" r="${f1(W * 0.28)}"/>`
        : `<path class="cr" d="M${f1(cx - W * 0.45)} 0L${f1(cx)} ${f1(-W * 0.26)}L${f1(cx + W * 0.45)} 0L${f1(cx)} ${f1(W * 0.26)}Z"/>`;
    }
  }
  if (o.granules) {
    const n = 1 + (r() * 3 | 0);
    for (let i = 0; i < n; i++) body += `<circle class="gr" cx="${f1(between(r, -L / 2 + W * 0.5, L / 2 - W * 0.5))}" cy="${f1(between(r, -W * 0.12, W * 0.12))}" r="${f1(W * 0.17)}"/>`;
  }
  if (o.membranes === 'cap') body += `<path class="mb" d="M${f1(L / 2 - W * 0.35)} ${f1(-W * 0.3)}v${f1(W * 0.6)}M${f1(L / 2 - W * 0.55)} ${f1(-W * 0.36)}v${f1(W * 0.72)}"/>`;
  if (o.membranes === 'peri') body += `<rect class="mb" x="${f1(-L / 2 + W * 0.18)}" y="${f1(-W / 2 + W * 0.18)}" width="${f1(L - W * 0.36)}" height="${f1(W * 0.64)}" rx="${f1(W * 0.32)}" fill="none"/>`;
  s = under + body;
  return s;
}

/* One "unit": a lone cell, a pair, a chain, a V, a rosette, a budding cell.
   layoutUnit decides the cells (local coordinates); renderUnit draws them once placed. */
function layoutUnit(o, r) {
  const px = o.px, W = o.W * px;
  const Lr = () => between(r, o.L[0], o.L[1]) * px;
  const arr = typeof o.arr === 'function' ? o.arr(r) : o.arr || 'single';
  const cells = []; // [dx,dy,angle,L,tag]
  if (arr === 'single') cells.push([0, 0, 0, Lr()]);
  else if (arr === 'pairs' || arr === 'chains') {
    let n = arr === 'pairs' ? 2 : Math.round(between(r, o.chain ? o.chain[0] : 3, o.chain ? o.chain[1] : 6));
    let Ls = Array.from({ length: n }, Lr);
    while (n > 2 && Ls.reduce((a, b) => a + b, 0) > 150) { Ls.pop(); n--; }
    const tot = Ls.reduce((a, b) => a + b, 0) + (n - 1) * 1.2;
    let x = -tot / 2; const bend = between(r, -4, 4);
    Ls.forEach((L, i) => { cells.push([x + L / 2, 0, bend * (i - (n - 1) / 2), L]); x += L + 1.2; });
  } else if (arr === 'diplo') {
    const L = Lr(); cells.push([-L * 0.49, 0, 0, L]); cells.push([L * 0.49, 0, 0, L]);
  } else if (arr === 'palisade') {
    const n = 3 + (r() * 3 | 0);
    for (let i = 0; i < n; i++) cells.push([between(r, -2, 2), (i - (n - 1) / 2) * (W + 1.5), 0, Lr()]);
  } else if (arr === 'v') {
    const L = Lr(), L2 = Lr(), a = between(r, 18, 34), ra = a * Math.PI / 180;
    cells.push([-L / 2 * Math.cos(ra), -L / 2 * Math.sin(ra), a, L, 'v']);
    cells.push([L2 / 2 * Math.cos(ra), -L2 / 2 * Math.sin(ra), -a, L2]);
  } else if (arr === 'rosette') {
    const n = 4 + (r() * 3 | 0);
    for (let i = 0; i < n; i++) { const a = i * 360 / n + between(r, -10, 10), L = Lr(); cells.push([Math.cos(a * Math.PI / 180) * (L / 2 + 1), Math.sin(a * Math.PI / 180) * (L / 2 + 1), a, L, i ? '' : 'rosette']); }
  } else if (arr === 'bud') {
    const L = Lr(), Lb = L * between(r, 0.35, 0.55);
    cells.push([0, 0, 0, L]); cells.push([L / 2 + Lb / 2 + 0.5, 0, 0, Lb, 'bud']);
  } else if (arr === 'rodcoccus') { // Arthrobacter: young rods in V-shapes, old cultures round
    if (r() < 0.5) { const L = Lr(), L2 = Lr(), ra = 26 * Math.PI / 180; cells.push([-L / 2 * Math.cos(ra), -L / 2 * Math.sin(ra), 26, L, 'v']); cells.push([L2 / 2 * Math.cos(ra), -L2 / 2 * Math.sin(ra), -26, L2]); }
    else { const n = 1 + (r() * 3 | 0); for (let i = 0; i < n; i++) cells.push([(i - (n - 1) / 2) * W * 1.08, 0, 0, W * 1.05, i ? 'coccus' : 'coccus1']); }
  }
  let rad = 0;
  cells.forEach(([dx, dy, a, L]) => rad = Math.max(rad, Math.hypot(dx, dy) + L / 2 + W / 2));
  if (o.capsule) rad += W * 0.75;
  return { cells, arr, rad };
}
function renderUnit(o, r, U, anchors, ux, uy, ua) {
  const W = o.W * o.px;
  let s = '';
  const rad = ua * Math.PI / 180, G = (dx, dy) => [ux + dx * Math.cos(rad) - dy * Math.sin(rad), uy + dx * Math.sin(rad) + dy * Math.cos(rad)];
  U.cells.forEach(([dx, dy, a, L, tag], i) => {
    const sub = Object.assign({}, o);
    if (tag === 'coccus' || tag === 'coccus1') { sub.shape = 'oval'; sub.flag = null; }
    if (tag === 'bud') { sub.flag = null; sub.spore = null; sub.granules = false; sub.membranes = null; }
    if ((o.shape === 'oval' || o.arr === 'diplo') && i > 0) sub.flag = null;
    const hasSpore = o.spore && tag !== 'bud' && r() < (o.sporeRate || 0.55);
    const kk = { spore: hasSpore };
    s += `<g transform="translate(${f1(dx)} ${f1(dy)}) rotate(${f1(a)})">${bCell(L, W * (tag === 'bud' ? 0.85 : 1), sub, r, kk)}</g>`;
    const [gx, gy] = G(dx, dy);
    anchors.push(['cell', gx, gy]);
    if (hasSpore) { const sx = kk.sporeX || 0, ar = a * Math.PI / 180; anchors.push(['spore', ...G(dx + sx * Math.cos(ar), dy + sx * Math.sin(ar))]); }
    if (tag) anchors.push([tag === 'coccus1' ? 'coccus' : tag, ...(tag === 'v' ? G(0, 0) : tag === 'rosette' ? G(0, 0) : [gx, gy])]);
  });
  if (U.cells.length >= 3 && U.arr === 'chains') anchors.push(['chain', ux, uy]);
  if (U.arr === 'pairs' || U.arr === 'diplo') anchors.push(['pair', ux, uy]);
  if (U.arr === 'palisade') anchors.push(['palisade', ux, uy]);
  return s;
}

/* A whole field of bacteria, packed so units do not overlap. Returns {field, anchors}. */
function bacteriaField(o) {
  const r = rng(o.seed || 11), anchors = [], placed = [];
  let s = '';
  const want = o.n || 14;
  for (let t = 0; t < want * 25 && placed.length < want; t++) {
    const U = layoutUnit(o, r);
    let spot = null;
    for (let k = 0; k < 40 && !spot; k++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * (R - 6);
      const x = CX + Math.cos(a) * d, y = CY + Math.sin(a) * d;
      if (placed.every(p => Math.hypot(p[0] - x, p[1] - y) > (p[2] + U.rad) * 0.82 + 4)) spot = [x, y];
    }
    if (!spot) continue;
    placed.push([spot[0], spot[1], U.rad]);
    const ua = between(r, 0, 360);
    const unit = renderUnit(o, r, U, anchors, spot[0], spot[1], ua);
    const mot = o.motile ? 'mv' : o.glide ? 'gl' : 'bw';
    const ang = between(r, 0, Math.PI * 2), dist = o.motile ? between(r, 22, 46) : o.glide ? between(r, 8, 16) : 1.6;
    s += `<g class="u ${mot}" style="--dx:${f1(Math.cos(ang) * dist)}px;--dy:${f1(Math.sin(ang) * dist)}px;--rt:${f1(between(r, -40, 40))}deg;--d:${f1(o.motile ? between(r, 1.6, 3.4) : between(r, 5, 9))}s;--dl:-${f1(between(r, 0, 4))}s"><g transform="translate(${f1(spot[0])} ${f1(spot[1])}) rotate(${f1(ua)})">${unit}</g></g>`;
  }
  return { field: s, anchors };
}

/* ------------------------------------------------------------------ */
/* Shared bits for fungi and others                                     */
/* ------------------------------------------------------------------ */
const hy = (d, w) => `<path class="fho" d="${d}" stroke-width="${f1(w + 1.8)}"/><path class="fhs" d="${d}" stroke-width="${f1(w)}"/>`;
/* flask-shaped phialide from (x,y) pointing at angle a, length l, base width w */
function phialide(x, y, a, l, w, neck) {
  const rad = a * Math.PI / 180, ca = Math.cos(rad), sa = Math.sin(rad);
  const P = (u, v) => `${f1(x + ca * u - sa * v)} ${f1(y + sa * u + ca * v)}`;
  const nw = neck || w * 0.28;
  return `<path class="fh" d="M${P(0, -w * 0.4)}C${P(l * 0.35, -w * 0.62)} ${P(l * 0.6, -w * 0.5)} ${P(l * 0.78, -nw)}L${P(l, -nw * 0.8)}L${P(l, nw * 0.8)}L${P(l * 0.78, nw)}C${P(l * 0.6, w * 0.5)} ${P(l * 0.35, w * 0.62)} ${P(0, w * 0.4)}Z"/>`;
}
const tipOf = (x, y, a, l) => [x + Math.cos(a * Math.PI / 180) * l, y + Math.sin(a * Math.PI / 180) * l];
/* chain of spores from (x,y) heading a; each spore rx×ry */
function sporeChain(x, y, a, n, rx, ry, fill, cls, wob) {
  let s = ''; const rad = a * Math.PI / 180;
  for (let i = 0; i < n; i++) {
    const d = rx + i * rx * 2.05, w = wob ? Math.sin(i * 0.9) * wob : 0;
    const cx = x + Math.cos(rad) * d - Math.sin(rad) * w, cy = y + Math.sin(rad) * d + Math.cos(rad) * w;
    s += `<ellipse ${cls ? `class="${cls}"` : `fill="${fill}" stroke="rgba(0,0,0,.35)" stroke-width=".7"`} cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" transform="rotate(${f1(a)} ${f1(cx)} ${f1(cy)})"/>`;
  }
  return s;
}
const ball = (x, y, r0, fill, n, seed) => { // a wet head of spores
  const r = rng(seed || 3); let s = `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r0)}" fill="${fill}" stroke="#8A8470" stroke-width=".8" stroke-dasharray="2 2" opacity=".8"/>`;
  for (let i = 0; i < (n || 7); i++) { const a = r() * 6.283, d = Math.sqrt(r()) * r0 * 0.62; s += `<ellipse cx="${f1(x + Math.cos(a) * d)}" cy="${f1(y + Math.sin(a) * d)}" rx="${f1(r0 * 0.34)}" ry="${f1(r0 * 0.24)}" transform="rotate(${f1(a * 57)} ${f1(x + Math.cos(a) * d)} ${f1(y + Math.sin(a) * d)})" fill="${fill}" stroke="#7E7860" stroke-width=".8"/>`; }
  return s;
};
const loose = (n, r, fill, rad, seed, box) => scatter(n, rad * 3, 14, rng(seed || 5), box).map(([x, y]) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rad)}" ry="${f1(rad * 0.8)}" fill="${fill}" stroke="rgba(0,0,0,.3)" stroke-width=".6"/>`).join('');

/* ------------------------------------------------------------------ */
/* VIEWS. Each returns {field, labels, px, modes, ...}.                 */
/*   px: pixels per micrometre (for the scale bar and magnification)   */
/*   labels: [anchorX, anchorY, text] or [anchorKey, text]              */
/* ------------------------------------------------------------------ */
const V = {};

/* Bacteria: o = shape & size options; lab = [[anchorKey, text], ...] */
V.bacteria = (o, lab) => () => {
  const px = o.px || 12.4, opt = Object.assign({ px }, o);
  const { field, anchors } = bacteriaField(opt);
  const modes = ['gram', 'live'];
  if (o.spore) modes.push('spore');
  if (o.flag) modes.push('flag');
  if (o.capsule) modes.push('caps');
  return { field, anchors, labels: lab || [['cell', 'Cell']], px, modes, gram: o.gram, bg: 'fieldbg' };
};

/* Trichoderma: ported from the original Soil Recovery drawing. */
V.trichoderma = (o = {}) => () => {
  const g = o.spore || '#4E9F62';
  const head = (x, y) => `<path d="M${x} ${y}l-4-10M${x} ${y}l4-10M${x} ${y}l0-11" class="fhs" stroke-width="2.4" stroke-linecap="round"/>` + [[-6, -14], [6, -14], [0, -16]].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="6" fill="${g}" stroke="rgba(0,0,0,.25)" stroke-width=".6"/>`).join('');
  let s = hy('M30 200c50-6 90 4 140-2s90 6 140 0', 3) + hy('M120 199V120M120 160l-30-30M120 140l30-28M210 200V110M210 160l-34-26M210 140l30-34', 3);
  s += [[120, 120], [90, 130], [150, 112], [210, 110], [176, 134], [240, 106]].map(([x, y]) => head(x, y)).join('');
  s += [[60, 90], [70, 104], [262, 160], [276, 170], [80, 170], [100, 72], [250, 64]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${g}"/>`).join('');
  if (o.chlamy) s += `<circle cx="70" cy="200" r="8" class="fh" stroke-width="2.4"/><circle cx="286" cy="199" r="7" class="fh" stroke-width="2.4"/>`;
  const labels = [[240, 94, 'Ball of green spores'], [176, 128, 'Bottle-shaped cell (phialide)'], [260, 199, 'Hypha']];
  if (o.chlamy) labels.push([70, 200, 'Resting spore (chlamydospore)']);
  return { field: s, labels, px: 2, modes: ['natural', 'cotton'] };
};

/* Aspergillus: stalk, swollen vesicle, two layers of cells, radiating chains. */
V.aspergillus = (o = {}) => () => {
  const col = o.spore || '#2B2622';
  let s = hy('M170 268C168 230 172 196 170 150', 9) + hy('M40 250c40-10 80 6 120-4s100 8 150-2', 5);
  s += `<circle cx="170" cy="128" r="24" class="fh"/>`;
  let chains = '';
  for (let a = -200; a <= 20; a += 14) {
    const [mx, my] = tipOf(170, 128, a, 23), [px2, py2] = tipOf(170, 128, a, 33);
    s += `<path class="fh" d="M${f1(mx)} ${f1(my)}L${f1(px2)} ${f1(py2)}" stroke-width="7" stroke-linecap="round"/>`;
    s += phialide(px2, py2, a, 10, 6, 2);
    const [cx0, cy0] = tipOf(170, 128, a, 44);
    chains += sporeChain(cx0, cy0, a + Math.sin(a) * 4, 7 + ((a * 7) % 4 + 4) % 4, 3.4, 3.2, col, null, 0.8);
  }
  s += chains;
  s += loose(12, null, col, 3.2, 9, [50, 40, 300, 240]);
  return { field: s, labels: [[170, 128, 'Swollen tip (vesicle)'], [222, 92, 'Chains of dark spores'], [170, 220, 'Stalk (stipe)']], px: 1, modes: ['natural', 'cotton'] };
};

/* Penicillium: the "brush". */
V.penicillium = (o = {}) => () => {
  const col = o.spore || '#6F9C8C';
  let s = hy('M170 270C170 236 168 200 170 176', 8);
  const met = [-112, -90, -68];
  met.forEach(a => {
    const [mx, my] = tipOf(170, 176, a, 34);
    s += `<path class="fho" d="M170 176L${f1(mx)} ${f1(my)}" stroke-width="9" stroke-linecap="round"/><path class="fhs" d="M170 176L${f1(mx)} ${f1(my)}" stroke-width="7" stroke-linecap="round"/>`;
    [-10, 0, 10].forEach(da => {
      s += phialide(mx, my, a + da, 26, 9, 2.6);
      const [tx, ty] = tipOf(mx, my, a + da, 26);
      s += sporeChain(tx, ty, a + da * 1.4, 7, 4.4, 4.2, col, null, 1.2);
    });
  });
  s += loose(9, null, col, 4.2, 4, [50, 160, 300, 250]);
  return { field: s, labels: [[170, 176, 'Branches (metulae)'], [130, 60, 'Chains of spores'], [170, 240, 'Stalk']], px: 3, modes: ['natural', 'cotton'] };
};

/* Beauveria: clustered cells with zigzag tips carrying tiny round spores. */
V.beauveria = () => () => {
  let s = hy('M20 210C90 200 150 220 220 206S300 200 330 204', 5) + hy('M120 207C124 180 118 160 124 140', 4.5) + hy('M220 206C214 180 222 156 216 128', 4.5);
  const cluster = (x, y, seed) => {
    const r = rng(seed); let c = '';
    for (let i = 0; i < 5; i++) {
      const a = -90 + (i - 2) * 28 + between(r, -6, 6), base = tipOf(x, y, a, 4);
      c += `<path class="fh" d="M${f1(base[0] - 5)} ${f1(base[1])}a7 8 0 1 0 10 0Z" transform="rotate(${f1(a + 90)} ${f1(base[0])} ${f1(base[1])})"/>`;
      // zigzag rachis
      let [zx, zy] = tipOf(x, y, a, 14), d = `M${f1(zx)} ${f1(zy)}`;
      for (let k = 0; k < 6; k++) { const z = tipOf(zx, zy, a + (k % 2 ? 40 : -40), 6); zx = z[0]; zy = z[1]; d += `L${f1(zx)} ${f1(zy)}`; c += `<circle cx="${f1(zx + (k % 2 ? 4 : -4))}" cy="${f1(zy - 1)}" r="5.4" fill="#F4F1E6" stroke="#8A8470" stroke-width="1"/>`; }
      c += `<path class="fhs" d="${d}" stroke-width="1.6" fill="none"/>`;
    }
    return c;
  };
  s += cluster(124, 136, 3) + cluster(216, 124, 8);
  s += scatter(14, 16, 16, rng(21), [40, 40, 300, 190]).map(([x, y]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="5.4" fill="#F4F1E6" stroke="#8A8470" stroke-width="1"/>`).join('');
  return { field: s, labels: [[124, 120, 'Zigzag tip'], [150, 70, 'Round spores, 2–3 µm'], [216, 150, 'Spore-making cells']], px: 5, modes: ['natural', 'cotton'] };
};

/* Metarhizium: a bed of cells with columns of long green spores. */
V.metarhizium = () => () => {
  let s = hy('M20 230C100 222 200 238 330 226', 5) + hy('M170 230C170 214 170 200 170 186M130 228C132 214 128 204 132 192M210 230C208 214 212 204 208 192', 4);
  s += hy('M110 186H230', 4);
  for (let x = 116; x <= 224; x += 12) {
    s += phialide(x, 186, -90, 22, 7, 2.2);
    s += sporeChain(x, 162, -90 + Math.sin(x) * 2, 9, 7.5, 3.2, '#7A8F3A', null, 0.5);
  }
  s += scatter(10, 18, 18, rng(31), [40, 40, 300, 200]).filter(([x]) => x < 100 || x > 240).map(([x, y]) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="7.5" ry="3.2" fill="#7A8F3A" stroke="rgba(0,0,0,.35)" stroke-width=".7" transform="rotate(${f1(x * 3)} ${f1(x)} ${f1(y)})"/>`).join('');
  return { field: s, labels: [[170, 90, 'Columns of olive-green spores'], [140, 176, 'Bed of spore-making cells'], [70, 120, 'Single spore, rod-like']], px: 3.5, modes: ['natural', 'cotton'] };
};

/* Whorled (verticillate) fungi: Lecanicillium, Purpureocillium, Isaria, Clonostachys. */
V.whorl = (o = {}) => () => {
  const col = o.spore || '#F2EEE2', chains = !!o.chains;
  let s = hy('M30 236C100 226 220 244 320 232', 4.5) + hy('M170 236C168 200 172 160 170 110', 5);
  const nodes = o.nodes || [[170, 190], [170, 150], [170, 110]];
  const pl = o.plen || 30; let tipAt = null;
  nodes.forEach(([x, y], ni) => {
    const angs = ni === nodes.length - 1 ? [-150, -120, -90, -60, -30] : [-160, -125, -55, -20];
    angs.forEach(a => {
      s += phialide(x, y, a, pl, o.swollen ? 8 : 5, 1.6);
      const [tx, ty] = tipOf(x, y, a, pl);
      if (ni === nodes.length - 1 && a === -120) tipAt = tipOf(x, y, a, pl + (chains ? 20 : 7));
      s += chains ? sporeChain(tx, ty, a + 6, o.n || 7, o.rx || 3.6, o.ry || 2.4, col, null, 1)
                  : ball(tx + Math.cos(a * Math.PI / 180) * 7, ty + Math.sin(a * Math.PI / 180) * 7, o.head || 9, col, 8, ni * 7 + a);
    });
  });
  const labels = [[nodes[1][0], nodes[1][1], 'Whorl of slender cells'], [tipAt[0], tipAt[1], chains ? 'Chains of spores' : 'Sticky head of spores'], [250, 236, 'Hypha']];
  return { field: s, labels, px: 3, modes: ['natural', 'cotton'] };
};

/* Hirsutella: swollen-based phialides with a long neck and one sticky spore. */
V.hirsutella = () => () => {
  let s = hy('M24 160C90 150 140 176 200 160S300 150 324 158', 4.5) + hy('M120 158C110 120 132 100 120 60', 4);
  [[70, 155, -95], [150, 166, 80], [220, 158, -80], [270, 154, 95], [120, 110, -20], [122, 84, 170]].forEach(([x, y, a]) => {
    s += phialide(x, y, a, 30, 10, 1.4);
    const [tx, ty] = tipOf(x, y, a, 36);
    s += `<ellipse cx="${f1(tx)}" cy="${f1(ty)}" rx="9" ry="9" fill="#EDE6D6" opacity=".6"/><ellipse cx="${f1(tx)}" cy="${f1(ty)}" rx="5.4" ry="3.6" fill="#E8E1CF" stroke="#8A8470" stroke-width="1" transform="rotate(${a} ${f1(tx)} ${f1(ty)})"/>`;
  });
  return { field: s, labels: [[220, 158, 'Swollen base, long thin neck'], [220, 120, 'Spore in a sticky coat'], [300, 156, 'Hypha']], px: 3.5, modes: ['natural', 'cotton'] };
};

/* Pochonia: many-celled resting spores and simple spore-making cells. */
V.pochonia = () => () => {
  let s = hy('M24 200C90 190 160 214 230 196S300 190 324 196', 4) + hy('M90 196C92 170 86 150 96 130M250 196C244 160 256 140 248 110', 3.5);
  const dicty = (x, y, r0) => { let c = `<circle cx="${x}" cy="${y}" r="${r0}" fill="#D9C79C" stroke="#7C6A3E" stroke-width="1.6"/>`; [[-.4, -.3], [.3, -.4], [0, .1], [-.35, .45], [.42, .35]].forEach(([a, b]) => c += `<circle cx="${f1(x + a * r0)}" cy="${f1(y + b * r0)}" r="${f1(r0 * 0.42)}" fill="#E6D6AE" stroke="#7C6A3E" stroke-width="1"/>`); return c; };
  s += `<path class="fhs" d="M150 200V176M200 200V180" stroke-width="3"/>` + dicty(150, 160, 18) + dicty(204, 164, 16);
  s += phialide(96, 130, -80, 26, 5, 1.4) + ball(100, 96, 8, '#F2EEE2', 7, 4) + phialide(248, 110, -100, 26, 5, 1.4) + ball(244, 76, 8, '#F2EEE2', 7, 8);
  return { field: s, labels: [[150, 160, 'Many-celled resting spore'], [100, 96, 'Head of small spores'], [40, 198, 'Hypha']], px: 3, modes: ['natural', 'cotton'] };
};

/* Mortierella: hyphae without cross-walls; tapering stalks with round spore sacs. */
V.mortierella = () => () => {
  let s = hy('M24 236C100 222 180 246 320 230', 4) + hy('M80 232C120 200 100 190 150 170', 3);
  [[130, 232, -88, 120], [220, 236, -95, 140], [270, 230, -80, 90]].forEach(([x, y, a, l]) => {
    const [tx, ty] = tipOf(x, y, a, l);
    s += `<path class="fho" d="M${x - 4} ${y}L${f1(tx - 1.6)} ${f1(ty)}L${f1(tx + 1.6)} ${f1(ty)}L${x + 4} ${y}Z" stroke-width="1.6"/><path class="fh" d="M${x - 3} ${y}L${f1(tx - 1)} ${f1(ty)}L${f1(tx + 1)} ${f1(ty)}L${x + 3} ${y}Z"/>`;
    s += `<circle cx="${f1(tx)}" cy="${f1(ty - 14)}" r="15" fill="#EFEADB" stroke="#8A8470" stroke-width="1.2"/>`;
    const r = rng(x); for (let i = 0; i < 9; i++) { const aa = r() * 6.283, d = Math.sqrt(r()) * 10; s += `<circle cx="${f1(tx + Math.cos(aa) * d)}" cy="${f1(ty - 14 + Math.sin(aa) * d)}" r="2.6" fill="#D8D1BC" stroke="#8A8470" stroke-width=".5"/>`; }
  });
  s += `<circle cx="70" cy="150" r="9" class="fh"/>`;
  return { field: s, labels: [[220, 82, 'Round spore sac (sporangium)'], [216, 170, 'Stalk tapers to the tip'], [60, 232, 'Hypha with no cross-walls']], px: 2.5, modes: ['natural', 'cotton'] };
};

/* Pythium oligandrum: oomycete with spiny oogonia. */
V.pythium = () => () => {
  let s = hy('M24 160C90 140 150 180 220 156S300 140 324 150', 4.5) + hy('M140 160C150 200 120 220 140 260M240 154C230 110 260 90 250 50', 4);
  const spiny = (x, y, r0) => { let c = ''; for (let a = 0; a < 360; a += 18) { const [ax, ay] = tipOf(x, y, a, r0), [bx, by] = tipOf(x, y, a, r0 + 6); c += `<path d="M${f1(ax)} ${f1(ay)}L${f1(bx)} ${f1(by)}" stroke="#8A8470" stroke-width="2" stroke-linecap="round"/>`; } return c + `<circle cx="${x}" cy="${y}" r="${r0}" class="fh" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="${f1(r0 * 0.62)}" fill="#E9DFC0" stroke="#8A8470" stroke-width="1.2"/>`; };
  s += spiny(96, 112, 20) + spiny(206, 214, 17) + spiny(270, 98, 15);
  s += `<path class="fhs" d="M96 132V148M206 197V176" stroke-width="3"/>`;
  return { field: s, labels: [[96, 112, 'Spiny oogonium (sexual spore case)'], [206, 214, 'Thick-walled oospore inside'], [300, 148, 'Hypha with no cross-walls']], px: 3, modes: ['natural', 'cotton'] };
};

/* Pythium oligandrum attacking another fungus: coiling around its hypha. */
V.pythiumAttack = () => () => {
  let s = `<path d="M20 120C120 110 200 130 320 116" stroke="#8B6A4A" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M20 120C120 110 200 130 320 116" stroke="#B38E66" stroke-width="8" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M150 116l4 6M240 124l-3 5" stroke="#6B5038" stroke-width="2"/>`;
  let d = 'M60 260C70 200 90 160 100 130'; for (let x = 100; x < 250; x += 10) d += `Q${x + 5} ${x % 20 ? 100 : 142} ${x + 10} 120`;
  s += hy(d, 3.5);
  return { field: s, labels: [[160, 120, 'Pathogen hypha'], [210, 104, 'Pythium oligandrum coils around it'], [70, 230, 'P. oligandrum hypha']], px: 3, modes: ['natural', 'cotton'] };
};

/* Yeasts: oval cells with buds; optional pseudohyphae or true hyphae. */
V.yeast = (o = {}) => () => {
  const r = rng(o.seed || 9), px = o.px || 8; let s = '';
  const L = () => between(r, o.L[0], o.L[1]) * px;
  const pts = scatter(o.n || 13, 52, 30, r, o.box);
  let budAt = null, deadAt = null;
  pts.forEach(([x, y], i) => {
    const l = L(), w = l * (o.round || 0.78), a = between(r, 0, 180), dead = r() < 0.16;
    s += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a)})"><ellipse class="${dead ? 'yd' : 'y'}" rx="${f1(l / 2)}" ry="${f1(w / 2)}"/><ellipse class="vac" cx="${f1(l * 0.08)}" rx="${f1(l * 0.17)}" ry="${f1(w * 0.17)}"/>`;
    if (r() < 0.6) { const bl = l * between(r, 0.3, 0.55); s += `<ellipse class="${dead ? 'yd' : 'y'}" cx="${f1(l / 2 + bl / 2 - 1.5)}" rx="${f1(bl / 2)}" ry="${f1(bl * 0.4)}"/>`; if (!budAt) budAt = [x + Math.cos(a * Math.PI / 180) * l / 2, y + Math.sin(a * Math.PI / 180) * l / 2]; }
    if (dead && !deadAt) deadAt = [x, y];
    s += '</g>';
  });
  if (o.pseudo || o.hyphae) {
    let x = 52, y = 226, a = -16;
    for (let i = 0; i < 6; i++) {
      const l = (o.hyphae ? 7 : 6) * px * between(r, 0.8, 1.1), w = (o.hyphae ? 2.6 : 3) * px;
      const [nx, ny] = tipOf(x, y, a, l);
      s += o.hyphae
        ? `<path class="yhO" d="M${f1(x)} ${f1(y)}L${f1(nx)} ${f1(ny)}" style="stroke-width:${f1(w + 2.4)}px"/><path class="yhF" d="M${f1(x - Math.cos(a * Math.PI / 180) * 1.3)} ${f1(y - Math.sin(a * Math.PI / 180) * 1.3)}L${f1(nx + Math.cos(a * Math.PI / 180) * 1.3)} ${f1(ny + Math.sin(a * Math.PI / 180) * 1.3)}" style="stroke-width:${f1(w)}px"/>`
        : `<ellipse class="y" cx="${f1((x + nx) / 2)}" cy="${f1((y + ny) / 2)}" rx="${f1(l / 2)}" ry="${f1(w / 2)}" transform="rotate(${f1(a)} ${f1((x + nx) / 2)} ${f1((y + ny) / 2)})"/>`;
      if (o.hyphae) s += `<path d="M${f1(nx + Math.sin(a * Math.PI / 180) * w / 2)} ${f1(ny - Math.cos(a * Math.PI / 180) * w / 2)}L${f1(nx - Math.sin(a * Math.PI / 180) * w / 2)} ${f1(ny + Math.cos(a * Math.PI / 180) * w / 2)}" class="sep" stroke-width="1.4"/>`;
      x = nx; y = ny; a += between(r, -8, 14);
    }
  }
  const labels = [];
  if (budAt) labels.push([budAt[0], budAt[1], 'Bud (new cell)']);
  labels.push(['@' + (pts[0] ? pts[0].join(',') : '170,140'), 'Oval yeast cell']);
  if (o.pseudo) labels.push([110, 210, 'Pseudohypha: cells stay joined']);
  if (o.hyphae) labels.push([110, 210, 'True hypha with cross-walls']);
  if (deadAt) labels.push([deadAt[0], deadAt[1], 'Dead cell (takes up blue dye)', 'mb']);
  return { field: s, labels, px, modes: ['natural', 'mb'] };
};

/* Cyanobacteria: beaded filaments with heterocysts. */
function trichome(x, y, a, n, d, hetEvery, seed, akinete) {
  const r = rng(seed); let s = '', cx = x, cy = y, ang = a, het = null, aki = null, mid = null;
  for (let i = 0; i < n; i++) {
    const isH = hetEvery && i % hetEvery === hetEvery - 1, isA = akinete && i === hetEvery + 1;
    const rr = isH ? d * 0.6 : isA ? d * 0.75 : d * 0.5;
    s += isH ? `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(rr)}" class="het"/><circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(rr * 0.55)}" class="het2"/>`
             : isA ? `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rr * 1.25)}" ry="${f1(rr)}" class="aki" transform="rotate(${f1(ang)} ${f1(cx)} ${f1(cy)})"/>`
             : `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rr * 1.02)}" ry="${f1(rr * 0.95)}" class="cy" transform="rotate(${f1(ang)} ${f1(cx)} ${f1(cy)})"/>`;
    if (isH && !het) het = [cx, cy];
    if (isA && !aki) aki = [cx, cy];
    if (!isH && !isA && i === (n >> 1) + 2) mid = [cx, cy];
    const step = (isH ? d * 1.15 : isA ? d * 1.4 : d) * 1.0;
    ang += between(r, -9, 9);
    cx += Math.cos(ang * Math.PI / 180) * step; cy += Math.sin(ang * Math.PI / 180) * step;
  }
  return { s, het, aki, mid };
}
V.anabaena = (o = {}) => () => {
  const px = 4; let s = '';
  const t1 = trichome(30, 90, 8, 26, 5 * px * 0.55, 11, 3, true), t2 = trichome(40, 200, -12, 26, 5 * px * 0.55, 10, 7), t3 = trichome(300, 40, 120, 18, 5 * px * 0.55, 9, 11);
  s += `<g class="u gl" style="--dx:6px;--dy:2px;--d:9s;--dl:-2s">${t1.s}</g><g class="u gl" style="--dx:-5px;--dy:3px;--d:11s;--dl:-5s">${t2.s}</g><g>${t3.s}</g>`;
  const labels = [[t1.het[0], t1.het[1], 'Heterocyst: fixes nitrogen'], [t2.mid[0], t2.mid[1], 'Chain of green cells'], t1.aki ? [t1.aki[0], t1.aki[1], 'Akinete (resting cell)'] : null].filter(Boolean);
  return { field: s, labels, px, modes: ['natural'] };
};
V.cyanoMix = () => () => {
  const px = 4; let s = '';
  const t1 = trichome(36, 80, 10, 24, 11, 10, 5, true);
  s += `<g class="u gl" style="--dx:5px;--dy:2px;--d:10s;--dl:-1s">${t1.s}</g>`;
  // Oscillatoria-like: long filament of disc cells
  let d = 'M40 196C110 180 190 214 300 184';
  s += `<g class="u gl" style="--dx:-12px;--dy:0px;--d:7s;--dl:-3s"><path d="${d}" stroke="#2F6A58" stroke-width="16" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#3E8A6E" stroke-width="13" fill="none" stroke-dasharray="3.2 1.6"/></g>`;
  // Nostoc ball in jelly
  s += `<ellipse cx="236" cy="96" rx="44" ry="34" fill="#CFE1C4" opacity=".7" stroke="#9DBB8E"/>` + trichome(204, 96, -10, 14, 8, 7, 9).s;
  // single cells
  s += scatter(8, 22, 30, rng(17), [60, 120, 280, 160]).map(([x, y]) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="7" class="cy"/>`).join('');
  return { field: s, labels: [[t1.het[0], t1.het[1], 'Heterocyst (Anabaena-type)'], [170, 196, 'Gliding filament (Oscillatoria-type)'], [236, 96, 'Colony in jelly (Nostoc-type)']], px, modes: ['natural'] };
};

/* Streptomyces: branching hyphae, aerial chains of spores. */
V.streptomyces = (o = {}) => () => {
  const px = o.px || 6, r = rng(o.seed || 5); let s = '';
  const main = 'M20 230C80 220 120 250 190 232S290 220 330 236', b1 = 'M100 236C110 210 96 190 112 170', b2 = 'M190 232C200 200 186 170 204 140', b3 = 'M270 230C262 206 280 190 270 168';
  [main, b1, b2, b3, 'M150 240C140 256 120 262 100 270', 'M230 228C250 250 270 254 300 262'].forEach(d => s += `<path class="halo" d="${d}" stroke-width="${f1(1 * px + 2.6)}" fill="none"/><path class="cS" d="${d}" stroke-width="${f1(0.9 * px)}" fill="none"/>`);
  let chainAt = null;
  const chain = (x, y, a, n, kind) => { let c = '', cx = x, cy = y, aa = a; for (let i = 0; i < n; i++) { if (i === 7 && !chainAt) chainAt = [cx, cy]; const st = 1.25 * px; aa += kind === 'spiral' ? 32 : kind === 'flex' ? Math.sin(i * 0.8) * 16 : between(r, -3, 3); cx += Math.cos(aa * Math.PI / 180) * st; cy += Math.sin(aa * Math.PI / 180) * st; c += `<ellipse class="c" cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(0.6 * px)}" ry="${f1(0.48 * px)}" transform="rotate(${f1(aa)} ${f1(cx)} ${f1(cy)})"/>`; } return c; };
  const kind = o.chain || 'flex';
  s += chain(204, 140, -80, 18, kind) + chain(112, 170, -95, 16, kind) + chain(270, 168, -110, 14, kind);
  s += scatter(10, 14, 20, r, [40, 40, 300, 120]).map(([x, y]) => `<ellipse class="c" cx="${f1(x)}" cy="${f1(y)}" rx="${f1(0.6 * px)}" ry="${f1(0.48 * px)}"/>`).join('');
  return { field: s, labels: [[chainAt[0], chainAt[1], kind === 'spiral' ? 'Spiral chain of spores' : 'Chain of spores'], [190, 232, 'Branching thread (hypha)']], px, modes: ['gram', 'live'], gram: 'pos' };
};
V.micromonospora = () => () => {
  const px = 7; let s = '';
  const paths = ['M20 140C90 120 150 160 220 136S300 128 330 140', 'M110 132C120 100 104 80 120 50', 'M200 140C210 180 196 210 214 250', 'M60 136C50 170 70 200 56 230', 'M260 134C270 104 256 84 270 60'];
  paths.forEach(d => s += `<path class="halo" d="${d}" stroke-width="${f1(0.8 * px + 2.6)}" fill="none"/><path class="cS" d="${d}" stroke-width="${f1(0.7 * px)}" fill="none"/>`);
  [[150, 148, -60], [180, 142, 60], [240, 134, -70], [110, 96, 20], [116, 70, -160], [206, 190, 30], [205, 220, -150], [62, 190, 160], [264, 96, 30], [92, 126, -110], [300, 136, 70]].forEach(([x, y, a]) => {
    const [tx, ty] = tipOf(x, y, a, 1.2 * px);
    s += `<path class="cS" d="M${x} ${y}L${f1(tx)} ${f1(ty)}" stroke-width="${f1(0.35 * px)}"/><circle class="c" cx="${f1(tipOf(x, y, a, 1.9 * px)[0])}" cy="${f1(tipOf(x, y, a, 1.9 * px)[1])}" r="${f1(0.6 * px)}"/>`;
  });
  return { field: s, labels: [[240, 124, 'Single spore on a short stalk'], [160, 145, 'Thread in the growth medium'], [118, 64, 'Another spore']], px, modes: ['gram', 'live'], gram: 'pos' };
};
V.nocardia = () => () => {
  const px = 9, r = rng(4); let s = '';
  ['M40 110C90 100 120 130 170 118S240 96 290 110', 'M120 124C126 150 110 170 124 196', 'M220 104C230 80 220 64 236 44'].forEach(d => s += `<path class="halo" d="${d}" stroke-width="${f1(0.9 * px + 2.6)}" fill="none"/><path class="cS" d="${d}" stroke-width="${f1(0.8 * px)}" fill="none" stroke-dasharray="${f1(2.2 * px)} 3"/>`);
  scatter(16, 26, 26, r, [40, 150, 300, 250]).forEach(([x, y], i) => {
    const L = i % 3 ? between(r, 1.5, 4) * px : 0.9 * px;
    s += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(between(r, 0, 180))})"><rect class="c" x="${f1(-L / 2)}" y="${f1(-0.4 * px)}" width="${f1(L)}" height="${f1(0.8 * px)}" rx="${f1(0.4 * px)}"/></g>`;
  });
  return { field: s, labels: [[170, 118, 'Branching thread, beaded'], [200, 210, 'Breaks up into rods and round pieces']], px, modes: ['gram', 'live'], gram: 'pos' };
};
V.frankia = () => () => {
  const px = 4; let s = '';
  ['M20 200C90 190 160 214 230 196S300 190 330 198', 'M90 196C96 160 84 130 100 100', 'M200 200C196 170 214 150 206 120', 'M260 196C276 170 266 150 284 130', 'M150 206C150 230 136 250 120 262'].forEach(d => s += `<path class="halo" d="${d}" stroke-width="${f1(1.2 * px + 2.6)}" fill="none"/><path class="cS" d="${d}" stroke-width="${f1(1.0 * px)}" fill="none"/>`);
  // multilocular sporangium
  s += `<ellipse class="c" cx="206" cy="94" rx="22" ry="30"/>`;
  for (let i = 0; i < 12; i++) { const x = 194 + (i % 3) * 12, y = 74 + (i / 3 | 0) * 13; s += `<circle class="sp" cx="${x}" cy="${y}" r="4.6"/>`; }
  // vesicles
  [[100, 92], [284, 122], [120, 266]].forEach(([x, y]) => s += `<circle class="c" cx="${x}" cy="${y}" r="10"/><path class="mb" d="M${x - 8} ${y}h16M${x} ${y - 8}v16"/>`);
  return { field: s, labels: [[206, 94, 'Spore case packed with spores'], [100, 92, 'Round vesicle: fixes nitrogen'], [60, 196, 'Thread (hypha)']], px, modes: ['gram', 'live'], gram: 'pos' };
};

/* AMF inside a root: ported from the original drawing, with options. */
V.amfRoot = (o = {}) => () => {
  let s = `<rect x="20" y="84" width="300" height="104" fill="#EAE4F0"/>`;
  for (let r2 = 0; r2 < 4; r2++) for (let c = 0; c < 8; c++) s += `<rect x="${22 + c * 38 + (r2 % 2) * 18}" y="${86 + r2 * 25}" width="36" height="23" rx="7" fill="#F7F3FA" stroke="#B9AFC8" stroke-width="1.2"/>`;
  const arb = (x, y) => `<path d="M${x} ${y + 9}V${y}M${x} ${y + 3}l-7-6M${x} ${y + 3}l7-6M${x - 4} ${y}l-3-6M${x + 4} ${y}l3-6M${x} ${y}l0-7" stroke="#3A57A8" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  s += arb(98, 104) + arb(172, 129) + arb(250, 104) + arb(136, 154);
  if (o.coils) s += `<path d="M60 150c6-8 14-8 14 0s-10 8-10 0 8-8 14-2M280 156c6-8 14-8 14 0s-10 8-10 0" stroke="#3A57A8" stroke-width="1.6" fill="none"/>`;
  if (o.vesicles !== false) s += `<ellipse cx="212" cy="160" rx="11" ry="7" fill="#5B74BC"/><ellipse cx="78" cy="136" rx="10" ry="6.5" fill="#5B74BC"/>`;
  if (o.innerSpores) s += `<circle cx="290" cy="128" r="9" fill="#4A63A8"/><circle cx="302" cy="136" r="7" fill="#4A63A8"/><circle cx="292" cy="146" r="8" fill="#4A63A8"/>`;
  s += `<path d="M20 124c40 4 70-6 110 0s80 8 120 0 50-4 70 0" stroke="#3A57A8" stroke-width="1.8" fill="none"/><path d="M120 188c4 18 -6 30 0 34M222 84c-4-10 0-14-4-20" stroke="#3A57A8" stroke-width="1.8" fill="none"/>`;
  if (o.aux) s += [[214, 58], [226, 52], [220, 44]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#6F86C4"/><circle cx="${x - 2}" cy="${y - 4}" r="1.8" fill="#6F86C4"/><circle cx="${x + 3}" cy="${y - 3}" r="1.8" fill="#6F86C4"/>`).join('');
  else s += `<circle cx="206" cy="48" r="16" fill="#D2A64C" stroke="#8A6420" stroke-width="3"/><circle cx="202" cy="44" r="5" fill="#E8C87A" opacity=".8"/>`;
  s += `<circle cx="112" cy="222" r="15" fill="${o.sporeFill || '#D2A64C'}" stroke="#8A6420" stroke-width="3"/>`;
  const labels = [[98, 100, 'Arbuscule: nutrient trading post'], [250, 124, 'Hypha inside the root'], [112, 222, 'Spore in the soil']];
  if (o.vesicles !== false) labels.push([212, 160, 'Vesicle: food store']);
  if (o.coils) labels.push([66, 148, 'Hyphal coil']);
  if (o.aux) labels.push([220, 50, 'Knobby auxiliary cells']);
  if (o.innerSpores) labels.push([296, 136, 'Spores formed inside the root']);
  return { field: s, labels, px: 1, modes: ['stained'], note: 'Root cleared and stained blue, as in a lab check for colonisation.' };
};

/* An AMF spore at low power. */
V.amfSpore = (o = {}) => () => {
  const rr = o.r || 60; let s = '';
  const fill = o.fill || '#D9B25A', wall = o.wall || '#8A6420';
  const cx = 170, cy = 130;
  if (o.cluster) {
    [[120, 110, 26], [168, 96, 30], [214, 118, 24], [146, 152, 28], [196, 160, 22], [100, 160, 20]].forEach(([x, y, r0]) => s += `<circle cx="${x}" cy="${y}" r="${r0}" fill="${fill}" stroke="${wall}" stroke-width="3"/><circle cx="${x - r0 * 0.3}" cy="${y - r0 * 0.3}" r="${f1(r0 * 0.3)}" fill="#fff" opacity=".35"/>`);
    s += `<path d="M146 180C150 210 140 240 150 268M196 182C190 210 206 230 198 260" stroke="${wall}" stroke-width="4" fill="none"/>`;
    return { field: s, labels: [[168, 96, 'Spores in a cluster'], [150, 240, 'Hypha they grew on']], px: 0.9, modes: ['natural'] };
  }
  if (o.bulb) s += `<path d="M${cx - 6} ${cy + rr - 4}C${cx - 18} ${cy + rr + 14} ${cx - 2} ${cy + rr + 34} ${cx + 10} ${cy + rr + 22}C${cx + 18} ${cy + rr + 12} ${cx + 10} ${cy + rr} ${cx + 6} ${cy + rr - 4}" fill="${fill}" stroke="${wall}" stroke-width="3"/><path d="M${cx + 10} ${cy + rr + 22}C${cx + 30} ${cy + rr + 40} ${cx + 20} ${cy + rr + 60} ${cx + 44} ${cy + rr + 80}" stroke="${wall}" stroke-width="3" fill="none"/>`;
  if (o.funnel) s += `<path d="M${cx - 12} ${cy + rr - 2}L${cx - 5} ${cy + rr + 40}L${cx + 5} ${cy + rr + 40}L${cx + 12} ${cy + rr - 2}Z" fill="${fill}" stroke="${wall}" stroke-width="2.5"/><path d="M${cx - 8} ${cy + rr + 8}h16" stroke="${wall}" stroke-width="2"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="${fill}" stroke="${wall}" stroke-width="${o.thick || 5}"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${rr - (o.thick || 5) - 3}" fill="none" stroke="${wall}" stroke-width="1" opacity=".5"/>`;
  const r = rng(rr); for (let i = 0; i < 40; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * (rr - 14); s += `<circle cx="${f1(cx + Math.cos(a) * d)}" cy="${f1(cy + Math.sin(a) * d)}" r="${f1(between(r, 2, 5))}" fill="#fff" opacity=".28"/>`; }
  if (o.shield) s += `<path d="M${cx - 30} ${cy - 6}c10-14 50-14 60 0c-4 10-12 12-16 18c-6-4-20-4-28 0c-4-8-14-8-16-18z" fill="none" stroke="#6B4A1A" stroke-width="2"/>`;
  const labels = [[cx + rr * 0.6, cy - rr * 0.6, o.spLabel || 'Spore with a thick wall']];
  if (o.bulb) labels.push([cx + 2, cy + rr + 14, 'Bulb-shaped base']);
  if (o.funnel) labels.push([cx, cy + rr + 20, 'Funnel-shaped attachment']);
  if (o.shield) labels.push([cx, cy - 4, 'Germination shield']);
  return { field: s, labels, px: o.px || 0.6, modes: ['natural'] };
};

/* Piriformospora / Serendipita: pear-shaped spores inside root cells. */
V.piriformospora = () => () => {
  let s = `<rect x="20" y="70" width="300" height="140" fill="#EAE4F0"/>`;
  for (let r2 = 0; r2 < 5; r2++) for (let c = 0; c < 7; c++) s += `<rect x="${22 + c * 44 + (r2 % 2) * 20}" y="${72 + r2 * 27.5}" width="42" height="25" rx="7" fill="#F7F3FA" stroke="#B9AFC8" stroke-width="1.2"/>`;
  const pear = (x, y, a) => `<path d="M0 -9C6 -9 8 -2 8 3C8 9 4 12 0 12C-4 12 -8 9 -8 3C-8 -2 -6 -9 0 -9Z" transform="translate(${x} ${y}) rotate(${a})" fill="#4A63A8" stroke="#2C3F7A" stroke-width="1"/>`;
  [[90, 100, 10], [104, 104, -20], [96, 116, 40], [214, 150, 0], [228, 156, 30], [220, 166, -30], [160, 184, 10], [286, 98, -10]].forEach(p => s += pear(...p));
  s += `<path d="M20 140c40 -6 80 10 130 0s100 -4 170 4" stroke="#3A57A8" stroke-width="1.8" fill="none"/><path d="M96 100C110 120 140 130 160 184M214 150c20-20 50-30 72-52" stroke="#3A57A8" stroke-width="1.4" fill="none"/>`;
  return { field: s, labels: [[96, 106, 'Pear-shaped spores packed in a root cell'], [150, 138, 'Hypha between the cells'], [214, 152, 'More spores']], px: 1.4, modes: ['stained'], note: 'Root cleared and stained blue.' };
};

/* EM-type consortium: lactic acid bacteria, yeast and purple bacteria together. */
V.consortium = () => () => {
  const lab = bacteriaField({ px: 9, L: [2.4, 4.5], W: 0.8, arr: 'chains', chain: [2, 4], n: 7, seed: 4, gram: 'pos' });
  const rho = bacteriaField({ px: 9, L: [1.4, 2.2], W: 0.8, arr: 'bud', n: 6, seed: 9, motile: true, gram: 'neg' });
  let s = `<g class="lab">${lab.field}</g><g class="rho">${rho.field}</g>`;
  [[110, 96], [230, 170], [190, 80]].forEach(([x, y], i) => s += `<g transform="translate(${x} ${y}) rotate(${i * 40})"><ellipse class="y" rx="26" ry="20"/><ellipse class="vac" cx="3" rx="7" ry="5"/>${i ? '' : '<ellipse class="y" cx="31" rx="10" ry="8"/>'}</g>`);
  const best = (A, k) => A.filter(a => a[0] === k).sort((a, b) => Math.hypot(a[1] - CX, a[2] - CY) - Math.hypot(b[1] - CX, b[2] - CY))[0] || A[0];
  const la = best(lab.anchors, 'cell'), ra = best(rho.anchors, 'bud');
  return { field: s, labels: [[110, 96, 'Yeast cell'], [la[1], la[2], 'Lactic acid bacterium'], [ra[1], ra[2], 'Purple bacterium (budding)']], px: 9, modes: ['live', 'gram'], gram: 'mix' };
};

/* ------------------------------------------------------------------ */
/* PETRI DISH VIEWS                                                     */
/* ------------------------------------------------------------------ */
/* colonies: {n, r:[min,max], fill, edge, kind:'smooth'|'dry'|'fuzzy'|'ring'|'powder'|'spread'|'rosette', halo, glow, agar} */
V.plate = (o) => () => {
  const r = rng(o.seed || 3), agar = o.agar || '#E6D9AE';
  let s = `<circle cx="170" cy="140" r="112" fill="#D8D4C6" stroke="#A9A496" stroke-width="2"/><circle cx="170" cy="140" r="106" fill="${agar}"/>`;
  if (o.uv) s = `<circle cx="170" cy="140" r="112" fill="#1C1A2C" stroke="#3A3656" stroke-width="2"/><circle cx="170" cy="140" r="106" fill="#2A2740"/>`;
  const pts = o.kind === 'spread' || o.kind === 'rosette' || o.kind === 'ring' ? [[170, 140]] : scatter(o.n || 9, (o.r[1]) * 2.6, (o.r[1]) + 24, r);
  pts.forEach(([x, y]) => {
    const rr = o.kind === 'ring' || o.kind === 'spread' || o.kind === 'rosette' ? 80 : between(r, o.r[0], o.r[1]);
    if (o.halo) s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr * 1.9)}" fill="${o.halo}"/>`;
    if (o.glow) s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr * 2.1)}" fill="${o.glow}" opacity=".35"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr * 1.4)}" fill="${o.glow}" opacity=".5"/>`;
    if (o.kind === 'ring') {
      for (let k = 4; k >= 1; k--) s += `<circle cx="${x}" cy="${y}" r="${rr * k / 4}" fill="${k % 2 ? o.fill : o.fill2 || '#F3F0E4'}"/>`;
      s += `<circle cx="${x}" cy="${y}" r="${rr}" fill="none" stroke="${o.edge || '#fff'}" stroke-width="5" opacity=".7"/>`;
    } else if (o.kind === 'rosette') {
      for (let k = 0; k < 12; k++) { const a = k * 30; s += `<path d="M${x} ${y}Q${f1(tipOf(x, y, a - 10, rr * 0.6)[0])} ${f1(tipOf(x, y, a - 10, rr * 0.6)[1])} ${f1(tipOf(x, y, a, rr)[0])} ${f1(tipOf(x, y, a, rr)[1])}Q${f1(tipOf(x, y, a + 10, rr * 0.6)[0])} ${f1(tipOf(x, y, a + 10, rr * 0.6)[1])} ${x} ${y}Z" fill="${o.fill}" stroke="${o.edge || '#DDD6C2'}" stroke-width="1"/>`; }
    } else if (o.kind === 'spread') {
      s += `<path d="M${x - rr} ${y}C${x - rr} ${y - rr * 0.8} ${x - rr * 0.2} ${y - rr} ${x + rr * 0.3} ${y - rr * 0.9}S${x + rr} ${y - rr * 0.1} ${x + rr * 0.9} ${y + rr * 0.4}S${x} ${y + rr} ${x - rr * 0.6} ${y + rr * 0.7}Z" fill="${o.fill}" opacity=".75"/>`;
    } else {
      if (o.kind === 'dry') {
        let d = ''; const k = 14;
        for (let j = 0; j <= k; j++) { const aa = j / k * 6.283, rj = rr * (0.82 + 0.18 * Math.sin(j * 2.3 + x)); d += (j ? 'L' : 'M') + f1(x + Math.cos(aa) * rj) + ' ' + f1(y + Math.sin(aa) * rj); }
        s += `<path d="${d}Z" fill="${o.fill}" stroke="rgba(60,50,30,.45)" stroke-width="1.2" stroke-linejoin="round"/>`;
        for (let j = 0; j < 6; j++) { const aa = j * 1.05 + x * 0.1; s += `<path d="M${f1(x + Math.cos(aa) * rr * 0.15)} ${f1(y + Math.sin(aa) * rr * 0.15)}Q${f1(x + Math.cos(aa + 0.3) * rr * 0.45)} ${f1(y + Math.sin(aa + 0.3) * rr * 0.45)} ${f1(x + Math.cos(aa) * rr * 0.72)} ${f1(y + Math.sin(aa) * rr * 0.72)}" stroke="rgba(60,50,30,.35)" stroke-width="1" fill="none"/>`; }
      } else if (o.kind === 'fuzzy') {
        s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr * 1.12)}" fill="${o.edge || o.fill}" opacity=".35"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr * 1.04)}" fill="${o.edge || o.fill}" opacity=".5"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr)}" fill="${o.fill}"/>`;
      } else s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr)}" fill="${o.fill}" stroke="${o.edge || 'rgba(0,0,0,.25)'}" stroke-width="1.2"/>`;
      if (o.kind === 'smooth' || o.kind === 'slimy') s += `<ellipse cx="${f1(x - rr * 0.3)}" cy="${f1(y - rr * 0.35)}" rx="${f1(rr * 0.3)}" ry="${f1(rr * 0.18)}" fill="#fff" opacity=".45"/>`;
      if (o.center) s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(rr * 0.55)}" fill="${o.center}"/>`;
    }
  });
  const labels = (o.labels || []).map(l => l.length === 2 ? ['@' + pts[0].join(','), l[1]] : l);
  return { field: s, labels: labels.length ? labels : [['@' + pts[0].join(','), 'Colony']], px: 0.00244, modes: ['plate'], plate: true, magText: o.magText || (o.uv ? 'Under UV light' : 'Petri dish') };
};

/* ------------------------------------------------------------------ */
/* IN THE PLANT / IN THE FIELD                                          */
/* ------------------------------------------------------------------ */
V.nodule = (o = {}) => () => {
  let s = `<rect x="0" y="0" width="340" height="284" fill="#E9DFC9"/>`;
  s += `<path d="M20 60C100 70 200 64 320 76" stroke="#C9A46A" stroke-width="12" fill="none" stroke-linecap="round"/>`;
  const shape = o.shape || 'round';
  if (shape === 'round') {
    s += `<path d="M110 68v8M230 72v8" stroke="#C9A46A" stroke-width="6"/><circle cx="110" cy="94" r="20" fill="#C79A6A"/><circle cx="230" cy="98" r="18" fill="#C79A6A"/>`;
    s += `<circle cx="170" cy="190" r="70" fill="#B78A5A"/><circle cx="170" cy="190" r="58" fill="#D9534F"/>`;
    for (let i = 0; i < 30; i++) { const r = rng(i + 3); const a = r() * 6.283, d = Math.sqrt(r()) * 50; s += `<circle cx="${f1(170 + Math.cos(a) * d)}" cy="${f1(190 + Math.sin(a) * d)}" r="2" fill="#B5302C" opacity=".6"/>`; }
  } else {
    // side nodules on the root: long fingers
    s += `<path d="M84 68C80 90 82 106 76 120" stroke="#C79A6A" stroke-width="15" stroke-linecap="round" fill="none"/><path d="M262 74C270 96 266 112 274 124" stroke="#C79A6A" stroke-width="14" stroke-linecap="round" fill="none"/>`;
    // one nodule cut lengthwise: attached to the root at the top, growing tip at the bottom
    s += `<path d="M150 66C128 100 124 180 136 230C146 258 194 258 204 230C216 180 212 100 190 66Z" fill="#B78A5A"/>`;
    s += `<path d="M154 80C140 110 138 120 139 128L201 128C202 120 200 110 186 80Z" fill="#9AA86A"/>`;
    s += `<path d="M139 128C138 160 140 200 146 222L194 222C200 200 202 160 201 128Z" fill="#D9534F"/>`;
    s += `<path d="M146 222C150 240 190 240 194 222Z" fill="#F1E6D6"/>`;
    for (let i = 0; i < 26; i++) { const r = rng(i + 9); s += `<circle cx="${f1(146 + r() * 48)}" cy="${f1(134 + r() * 82)}" r="1.8" fill="#B5302C" opacity=".6"/>`; }
  }
  const labels = shape === 'round'
    ? [[110, 94, 'Round nodules on the root'], [170, 190, 'Cut open: pink-red inside = fixing nitrogen']]
    : [[80, 104, 'Long, finger-shaped nodules'], [170, 232, 'Growing tip'], [170, 176, 'Pink-red zone = fixing nitrogen'], [170, 104, 'Older, greenish zone near the root']];
  return { field: s, labels, px: 0.022, modes: ['field'], magText: 'Hand lens', noClipBg: true };
};
V.bacteroids = (o = {}) => () => {
  let s = `<rect x="20" y="20" width="300" height="250" fill="#F2E3DC"/>`;
  for (let r2 = 0; r2 < 3; r2++) for (let c = 0; c < 3; c++) s += `<rect x="${30 + c * 96}" y="${36 + r2 * 72}" width="90" height="66" rx="12" fill="#F6E8E2" stroke="#C49A8A" stroke-width="1.5"/>`;
  const r = rng(7);
  for (let k = 0; k < 9; k++) {
    const bx = 30 + (k % 3) * 96, by = 36 + (k / 3 | 0) * 72;
    for (let i = 0; i < 9; i++) {
      const x = bx + between(r, 14, 76), y = by + between(r, 12, 54), a = between(r, 0, 180);
      s += o.branched
        ? `<path d="M0 0l9 0M0 0l-6 -6M0 0l-6 6" transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a)})" stroke="#D2577F" stroke-width="3.6" stroke-linecap="round" fill="none"/>`
        : `<rect x="-4" y="-1.6" width="8" height="3.2" rx="1.6" transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a)})" fill="#D2577F"/>`;
    }
  }
  return { field: s, labels: [[75, 70, o.branched ? 'Swollen, branched bacteroids (Y-shapes)' : 'Bacteroids: rods packed in plant cells'], [171, 142, 'One plant cell']], px: 2.5, modes: ['field'], magText: 'Cut nodule' };
};
V.insect = (o = {}) => () => {
  let s = `<rect x="0" y="0" width="340" height="284" fill="#E7E4D8"/><path d="M20 236C110 220 220 240 320 228" stroke="#8B9A58" stroke-width="40" fill="none" opacity=".7"/>`;
  // a beetle-like larva/insect body
  s += `<g transform="translate(170 150)"><ellipse rx="96" ry="44" fill="#6A5A40"/><ellipse cx="-90" cy="-4" rx="26" ry="24" fill="#5A4A34"/>`;
  for (let i = -3; i <= 3; i++) s += `<path d="M${i * 22} -40v80" stroke="#4E402C" stroke-width="2"/>`;
  [-60, -20, 20].forEach(x => s += `<path d="M${x} 40l-10 26M${x} -40l-10 -26" stroke="#4E402C" stroke-width="4" stroke-linecap="round"/>`);
  s += `</g>`;
  const fuzz = o.fuzz || '#F7F5EE', r = rng(5);
  for (let i = 0; i < 160; i++) { const a = r() * 6.283, d = Math.sqrt(r()); const x = 170 + Math.cos(a) * d * 104, y = 150 + Math.sin(a) * d * 50; s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(between(r, 3, 8))}" fill="${fuzz}" opacity="${f1(between(r, 0.55, 0.95))}"/>`; }
  if (o.join) s += [[130, 128], [190, 136], [230, 150], [100, 160], [160, 168]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${fuzz}"/>`).join('');
  return { field: s, labels: [[170, 120, o.fuzzLabel || 'Fungus grows out through the skin'], [70, 150, 'Dead insect (cadaver)']], px: 0.015, modes: ['field'], magText: 'Hand lens', noClipBg: true };
};
V.nematode = (o = {}) => () => {
  let s = `<rect x="20" y="20" width="300" height="250" fill="#EFEADB"/>`;
  const body = 'M40 200C90 120 150 240 210 150S290 80 310 120';
  s += `<path d="${body}" stroke="#C8B98E" stroke-width="22" fill="none" stroke-linecap="round"/><path d="${body}" stroke="#E2D7B5" stroke-width="15" fill="none" stroke-linecap="round"/>`;
  if (o.kind === 'hirsutella') {
    [[70, 160], [120, 176], [176, 184], [244, 120]].forEach(([x, y]) => s += `<ellipse cx="${x}" cy="${y - 12}" rx="5" ry="3.4" fill="#E8E1CF" stroke="#8A8470"/>`);
    s += hy('M176 178C190 150 170 120 196 96M244 116C260 90 250 70 270 50', 2.4);
    return { field: s, labels: [[120, 164, 'Sticky spores grab a passing nematode'], [196, 100, 'Fungus grows out of the dead worm']], px: 0.6, modes: ['field'], magText: '×40' };
  }
  // egg mass with Pochonia
  s = `<rect x="20" y="20" width="300" height="250" fill="#EFEADB"/>`;
  [[120, 120], [190, 110], [150, 170], [220, 170], [100, 190], [260, 130]].forEach(([x, y], i) => {
    s += `<ellipse cx="${x}" cy="${y}" rx="30" ry="18" fill="#E7DDBC" stroke="#A89A70" stroke-width="2"/>`;
    if (i < 4) s += `<path d="M${x - 24} ${y}c10-14 20 14 30 0s14-10 20 0" stroke="#8A8470" stroke-width="2" fill="none"/>`;
    else s += `<path d="M${x - 18} ${y + 2}c8-12 18 6 22-4s10 4 14-2" stroke="#9C8B60" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  });
  s += hy('M30 240C80 220 120 230 150 190M260 240C240 200 250 180 220 170', 2.2);
  return { field: s, labels: [[120, 120, 'Nematode egg taken over by fungal threads'], [100, 190, 'Healthy egg with a coiled young worm']], px: 1.2, modes: ['field'], magText: '×100' };
};
V.azolla = () => () => {
  let s = `<rect x="20" y="20" width="300" height="250" fill="#DCE8CF"/>`;
  s += `<path d="M60 60C120 40 240 40 290 80C310 150 280 230 200 250C120 260 60 220 50 150Z" fill="#8CB46A" stroke="#5E8A46" stroke-width="3"/>`;
  s += `<ellipse cx="172" cy="150" rx="70" ry="50" fill="#C7DDB0" stroke="#5E8A46" stroke-width="2"/>`;
  s += trichome(118, 140, -10, 12, 9, 6, 3).s + trichome(140, 176, 10, 10, 9, 5, 7).s;
  return { field: s, labels: [[172, 112, 'Cavity inside the Azolla leaf'], [150, 140, 'Anabaena filaments live here']], px: 1.6, modes: ['field'], magText: '×100' };
};
V.alder = () => () => {
  let s = `<rect x="0" y="0" width="340" height="284" fill="#E6DCC6"/><path d="M20 60C120 70 200 60 320 70" stroke="#A07A4A" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M170 66V100" stroke="#A07A4A" stroke-width="8"/>`;
  const r = rng(4);
  for (let i = 0; i < 26; i++) { const a = -Math.PI / 2 + between(r, -1.4, 1.4) + Math.PI, d = between(r, 20, 80); const x = 170 + Math.cos(a) * d * 0.9, y = 170 + Math.sin(a) * d * -0.9; s += `<path d="M170 110L${f1(x)} ${f1(y)}" stroke="#B88A54" stroke-width="10" stroke-linecap="round"/><circle cx="${f1(x)}" cy="${f1(y)}" r="8" fill="#C99A62" stroke="#8E6638"/>`; }
  return { field: s, labels: [[170, 170, 'Coral-like nodule cluster on an alder root']], px: 0.02, modes: ['field'], magText: 'Life size', noClipBg: true };
};
V.btCrystal = (o = {}) => () => {
  const px = 14, r = rng(6); let s = '', cr = null, sp = null;
  const near = (q, x, y) => !q || Math.hypot(x - CX, y - CY) < Math.hypot(q[0] - CX, q[1] - CY);
  scatter(12, 34, 26, r).forEach(([x, y], i) => {
    const a = between(r, 0, 180);
    if (i % 2) { s += `<ellipse class="sp" cx="${f1(x)}" cy="${f1(y)}" rx="${f1(0.75 * px)}" ry="${f1(0.48 * px)}" transform="rotate(${f1(a)} ${f1(x)} ${f1(y)})"/>`; if (near(sp, x, y)) sp = [x, y]; }
    else { s += o.round ? `<circle class="cr" cx="${f1(x)}" cy="${f1(y)}" r="${f1(0.45 * px)}"/>` : `<path class="cr" d="M${f1(x - 0.9 * px)} ${f1(y)}L${f1(x)} ${f1(y - 0.42 * px)}L${f1(x + 0.9 * px)} ${f1(y)}L${f1(x)} ${f1(y + 0.42 * px)}Z" transform="rotate(${f1(a)} ${f1(x)} ${f1(y)})"/>`; if (near(cr, x, y)) cr = [x, y]; }
  });
  return { field: s, labels: [[cr[0], cr[1], o.round ? 'Round protein crystal: the toxin' : 'Diamond-shaped protein crystal: the toxin'], [sp[0], sp[1], 'Freed spore']], px, modes: ['live'], gram: 'pos' };
};

global.MSArt = { V, CX, CY, R, rng, H: { f1, between, scatter, wave, hy, phialide, tipOf, sporeChain, ball, loose, trichome, bacteriaField } };
})(window);

