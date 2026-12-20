/* MicrobeScope drawings, part 2: organisms the Soil Recovery and AMIS apps mention
   that are not in the AMIS microbe list: plant pathogens, ferment spoilers, more AMF.
   Same frame and conventions as js/art.js. */
(function () {
'use strict';
const { V, CX, CY, R, rng, H } = MSArt;
const { f1, between, scatter, hy, phialide, tipOf, sporeChain, ball, loose, bacteriaField } = H;
const ring = (x, y, r, fill, stroke, w) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${w || 1.2}"/>`;
const ell = (x, y, rx, ry, a, fill, stroke, w) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" transform="rotate(${f1(a)} ${f1(x)} ${f1(y)})" fill="${fill}" stroke="${stroke}" stroke-width="${w || 1}"/>`;
const bg = c => `<rect x="0" y="0" width="340" height="284" fill="${c}"/>`;

/* ---------- Oomycetes ---------- */
/* Phytophthora: lemon-shaped sporangia with a papilla; round chlamydospores; zoospores. */
V.phytophthora = () => () => {
  let s = hy('M24 214C90 200 150 226 220 206S300 196 324 204', 4) + hy('M120 210C126 180 112 150 128 120M128 150C150 140 160 120 176 104M230 206C236 176 222 150 240 128', 3.6);
  const lemon = (x, y, a, sc) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${a}) scale(${sc || 1})"><path class="fh" d="M0 -22C12 -22 18 -8 18 4C18 16 9 24 0 24C-9 24 -18 16 -18 4C-18 -8 -12 -22 0 -22Z" stroke-width="1.3"/><path d="M-5 -22C-4 -28 4 -28 5 -22Z" fill="#F4F1E6" stroke="#8E8A70" stroke-width="1.2"/><path d="M0 24v6" class="fhs" stroke-width="2"/></g>`;
  s += lemon(128, 92, 0) + lemon(184, 82, 30) + lemon(242, 102, -8);
  s += ring(70, 150, 17, '#E2DDC4', '#8E8A70', 3) + ring(278, 170, 15, '#E2DDC4', '#8E8A70', 3);
  // zoospores leaving one sporangium
  [[200, 150], [218, 162], [208, 176], [228, 146]].forEach(([x, y], i) => { s += ell(x, y, 4.2, 2.6, i * 40, '#EDE9DA', '#8E8A70', 0.8) + `<path d="M${x - 3} ${y}c-6 -2 -10 2 -14 0M${x + 3} ${y}c6 2 9 -3 14 -1" stroke="#8E8A70" stroke-width=".7" fill="none"/>`; });
  return { field: s, labels: [[128, 92, 'Lemon-shaped sporangium'], [128, 71, 'Cap (papilla) where it opens'], [70, 150, 'Thick-walled resting spore'], [212, 160, 'Swimming zoospores']], px: 2.4, modes: ['natural', 'cotton'] };
};
/* Pythium (damping-off species): swollen lobed sporangia, smooth oogonia. */
V.pythiumPath = () => () => {
  let s = hy('M24 170C90 150 150 190 220 166S300 150 324 160', 4) + hy('M110 166C114 200 100 220 116 250M240 162C236 120 256 100 246 60', 3.6);
  s += `<path class="fh" d="M150 176c-10 10 -6 26 6 26 6 0 6-8 14-8 10 0 16 8 22 0s-4-18 4-24c8-6 2-18-8-16-8 2-8 10-16 8s-10-12-22-6Z" stroke-width="1.3"/>`;
  s += `<path class="fhs" d="M192 176C206 150 214 130 226 120" stroke-width="2.4"/>` + ring(232, 110, 15, '#F1EEE2', '#8E8A70', 1) + loose(5, null, '#E3DECA', 3.4, 6, [220, 96, 244, 124]);
  s += ring(246, 52, 17, '#EAE5D2', '#8E8A70', 1.4) + ring(246, 52, 12, '#D9CFA8', '#7C6A3E', 2.4) + ell(232, 40, 7, 4, -30, '#E3DECA', '#8E8A70');
  return { field: s, labels: [[170, 186, 'Swollen, lobed sporangium'], [232, 110, 'Bubble (vesicle) where zoospores form'], [246, 52, 'Smooth oogonium with oospore'], [60, 160, 'Hypha with no cross-walls']], px: 2.4, modes: ['natural', 'cotton'] };
};

/* ---------- Fungal pathogens ---------- */
/* Fusarium: canoe-shaped macroconidia, small oval microconidia in false heads, chlamydospores. */
V.fusarium = () => () => {
  const r = rng(12);
  let s = hy('M24 220C90 206 160 230 230 212S300 206 324 214', 3.4) + hy('M150 216C150 196 146 184 150 170M260 212C262 196 256 186 260 176', 2.6);
  s += phialide(150, 176, -95, 12, 4, 1.2) + ball(148, 156, 10, '#EFEADA', 7, 3) + phialide(260, 180, -85, 12, 4, 1.2) + ball(262, 160, 9, '#EFEADA', 7, 8);
  const macro = (x, y, a) => {
    let p = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a)})"><path class="fh" d="M-28 2C-24 -6 -10 -9 0 -9C12 -9 24 -6 30 -2C24 1 12 3 0 3C-10 3 -20 4 -25 6L-28 4Z" stroke-width="1.1"/>`;
    [-14, -4, 7, 18].forEach(xx => p += `<path d="M${xx} ${xx > 10 ? -6.5 : -8.5}v${xx > 10 ? 9 : 11}" stroke="#8E8A70" stroke-width=".9"/>`);
    return p + '</g>';
  };
  [[96, 80, -10], [200, 66, 20], [250, 118, -30], [80, 134, 160], [150, 110, 8]].forEach(p => s += macro(...p));
  s += scatter(9, 16, 22, r, [50, 40, 290, 150]).map(([x, y]) => ell(x, y, 4.6, 2.6, between(r, 0, 180), '#EFEADA', '#8E8A70', 0.8)).join('');
  s += ring(70, 212, 6, '#DCD3B4', '#7C6A3E', 2.2) + ring(82, 213, 6, '#DCD3B4', '#7C6A3E', 2.2);
  return { field: s, labels: [[150, 110, 'Canoe-shaped spore with cross-walls'], [148, 156, 'Small oval spores in a wet head'], [76, 212, 'Resting spores in the hypha (survive for years)']], px: 3.2, modes: ['natural', 'cotton'] };
};
/* Ganoderma: brown egg-shaped spores with a cut-off end and a double wall. */
V.ganodermaSpores = () => () => {
  const r = rng(5); let s = '', first = null;
  scatter(9, 64, 34, r).forEach(([x, y]) => {
    if (!first || Math.hypot(x - CX, y - CY) < Math.hypot(first[0] - CX, first[1] - CY)) first = [x, y];
    const a = between(r, 0, 360);
    s += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a)})"><path d="M-14 -16C-14 -24 14 -24 14 -16L16 6C16 20 8 28 0 28C-8 28 -16 20 -16 6Z" fill="#B57A3C" stroke="#6B4318" stroke-width="1.6"/><path d="M-9 -14C-9 -18 9 -18 9 -14L10 6C10 16 5 21 0 21C-5 21 -10 16 -10 6Z" fill="#D9A766" stroke="#8A5A28" stroke-width="1"/>`;
    for (let k = 0; k < 8; k++) s += `<circle cx="${f1(between(r, -9, 9))}" cy="${f1(between(r, -10, 18))}" r=".9" fill="#7A4E22"/>`;
    s += '</g>';
  });
  return { field: s, labels: [[first[0], first[1], 'Spore: brown, with a cut-off end'], [first[0] + 12, first[1] + 4, 'Double wall with tiny pillars']], px: 3.6, modes: ['natural'] };
};
V.ganodermaBracket = () => () => {
  let s = bg('#D9E3C7') + `<path d="M0 250H340V284H0Z" fill="#8A6A44"/><path d="M140 0H220V256H140Z" fill="#7A6248"/>`;
  for (let y = 10; y < 250; y += 26) s += `<path d="M140 ${y}l40 14 40-14" stroke="#5E4A34" stroke-width="3" fill="none"/>`;
  const br = (x, y, w, dir) => `<path d="M${x} ${y}c${dir * w * 0.2} -18 ${dir * w} -16 ${dir * w} 0c0 10 ${-dir * w * 0.5} 14 ${-dir * w} 12Z" fill="#8B2F1E" stroke="#5A1C10" stroke-width="2"/><path d="M${x + dir * w * 0.95} ${y - 2}c0 6 ${-dir * 6} 10 ${-dir * 14} 11" stroke="#F4EEDC" stroke-width="4" fill="none"/>`;
  s += br(142, 214, 66, -1) + br(218, 226, 56, 1) + br(142, 168, 44, -1);
  return { field: s, labels: [[110, 206, 'Bracket (fruiting body) at the base of the trunk'], [80, 210, 'White growing edge']], px: 0.0016, modes: ['field'], magText: 'Oil palm trunk' };
};
/* Rhizoctonia: wide hyphae with right-angle branches, a pinch where they branch, and barrel-shaped cells. */
V.rhizoctonia = () => () => {
  let s = hy('M24 120H320', 9) + hy('M120 120V250', 8) + hy('M230 120V30', 8);
  s += `<path d="M114 130h12M224 110h12" stroke="#F2EFE4" stroke-width="5"/>`;
  [[60, 120], [180, 120], [280, 120], [120, 200], [230, 70]].forEach(([x, y], i) => s += `<path d="M${x} ${y - 6}v12" stroke="#6E6A52" stroke-width="1.6" transform="rotate(${i > 2 ? 90 : 0} ${x} ${y})"/>`);
  for (let i = 0; i < 5; i++) s += ell(200 + i * 21, 200 + i * 6, 10.5, 8, 16, '#D8C79E', '#7C6A3E', 1.6);
  return { field: s, labels: [[120, 128, 'Branch at a right angle, pinched at the base'], [140, 120, 'Cross-wall just after the branch'], [242, 212, 'Chain of barrel-shaped cells']], px: 1.6, modes: ['natural', 'cotton'], note: 'Rhizoctonia makes no spores; it is identified by its threads.' };
};
/* Lasiodiplodia: young clear one-celled spores and old dark two-celled striped spores. */
V.lasiodiplodia = () => () => {
  const r = rng(9); let s = '', dark = null, pale = null;
  scatter(10, 52, 34, r).forEach(([x, y], i) => {
    const a = between(r, 0, 180), old = i % 3 !== 0;
    if (old) { if (!dark) dark = [x, y]; s += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a)})"><ellipse rx="24" ry="13" fill="#5C3D22" stroke="#2E1E10" stroke-width="1.6"/><path d="M0 -13V13" stroke="#2E1E10" stroke-width="2"/>${[-6, -2, 2, 6].map(k => `<path d="M-20 ${k}C-8 ${k * 1.3} 8 ${k * 1.3} 20 ${k}" stroke="#3E2814" stroke-width=".8" fill="none"/>`).join('')}</g>`; }
    else { if (!pale) pale = [x, y]; s += ell(x, y, 22, 12, a, '#EDE7D2', '#8E8A70', 2.4); }
  });
  return { field: s, labels: [[dark[0], dark[1], 'Mature spore: dark, two cells, fine stripes'], [pale[0], pale[1], 'Young spore: clear, one cell']], px: 2.4, modes: ['natural'] };
};
V.sclerotiniaPlate = () => () => {
  const r = rng(3);
  let s = `<circle cx="170" cy="140" r="112" fill="#D8D4C6" stroke="#A9A496" stroke-width="2"/><circle cx="170" cy="140" r="106" fill="#E6D9AE"/><circle cx="170" cy="140" r="100" fill="#F7F5EE" opacity=".9"/>`;
  for (let i = 0; i < 60; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 96; s += `<path d="M170 140L${f1(170 + Math.cos(a) * d)} ${f1(140 + Math.sin(a) * d)}" stroke="#FFFFFF" stroke-width="1.2" opacity=".8"/>`; }
  scatter(9, 36, 24, r).forEach(([x, y]) => s += `<path d="M${f1(x - 9)} ${f1(y)}c0-8 8-10 14-8s8 8 4 12-12 6-18-4Z" fill="#1E1A16"/>`);
  const sc = scatter(9, 36, 24, rng(3))[0];
  return { field: s, labels: [[170, 140, 'White, cottony growth'], [sc[0], sc[1], 'Hard black sclerotia (survive in soil)']], px: 0.00244, modes: ['plate'], magText: 'Petri dish' };
};
V.sclerotiniaField = () => () => {
  let s = bg('#C9B48E') + `<path d="M0 150H340V284H0Z" fill="#8C6E4A"/>`;
  const cup = (x, y, h) => `<path d="M${x} 210C${x - 2} ${200 - h * 0.5} ${x + 2} ${190 - h} ${x} ${180 - h}" stroke="#C9A06A" stroke-width="5" fill="none"/><ellipse cx="${x}" cy="${178 - h}" rx="22" ry="8" fill="#D9A867" stroke="#9C6E3A" stroke-width="2"/><ellipse cx="${x}" cy="${176 - h}" rx="16" ry="4.5" fill="#B9844A"/>`;
  s += `<path d="M90 212c0-12 14-16 26-14s20 10 12 18-30 10-38-4Z" fill="#1E1A16"/><path d="M200 218c0-10 12-14 22-12s16 8 10 14-26 8-32-2Z" fill="#1E1A16"/>`;
  s += cup(104, 200, 40) + cup(122, 202, 70) + cup(214, 208, 54);
  return { field: s, labels: [[104, 210, 'Black sclerotium in the soil'], [122, 108, 'Tan cup (apothecium) that fires spores into the air']], px: 0.02, modes: ['field'], magText: 'Hand lens' };
};
V.pinkBranch = () => () => {
  let s = bg('#D8E2CC') + `<path d="M-10 200C80 170 200 150 360 90" stroke="#7A6248" stroke-width="56" fill="none"/>`;
  s += `<path d="M60 186C110 168 160 160 210 142" stroke="#E9A3A8" stroke-width="44" fill="none" stroke-linecap="round" opacity=".95"/>`;
  const r = rng(4); for (let i = 0; i < 26; i++) { const x = between(r, 60, 210), y = 186 - (x - 60) * 0.29 + between(r, -16, 16); s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(between(r, 2, 5))}" fill="#F4C4C6"/>`; }
  [[240, 128], [256, 118], [268, 126], [282, 110]].forEach(([x, y]) => s += ring(x, y, 4, '#E07A3A', '#A04E1E'));
  s += `<path d="M210 140c20-6 40-4 60-14M214 150c24 0 50-10 70-20" stroke="#FFFFFF" stroke-width="1" fill="none" opacity=".8"/>`;
  return { field: s, labels: [[130, 166, 'Pink crust on the bark'], [262, 122, 'Orange pustules'], [240, 140, 'White cobweb threads at the edge']], px: 0.012, modes: ['field'], magText: 'Durian branch' };
};
V.basidia = () => () => {
  let s = hy('M24 230C90 222 200 236 320 226', 4);
  for (let x = 70; x <= 270; x += 33) {
    s += `<path class="fh" d="M${x - 7} 226C${x - 8} 200 ${x - 9} 186 ${x - 8} 176C${x - 8} 166 ${x + 8} 166 ${x + 8} 176C${x + 9} 186 ${x + 8} 200 ${x + 7} 226Z"/>`;
    [-6, -2, 2, 6].forEach((d, i) => { const tx = x + d * 2.6, ty = 156 - (i % 3 ? 4 : 0); s += `<path d="M${x + d} 170L${f1(tx)} ${ty}" class="fhs" stroke-width="1.4"/>` + (x % 2 ? ell(tx, ty - 8, 4, 6, d * 6, '#F2EEE2', '#8E8A70', 0.9) : ''); });
  }
  s += scatter(8, 18, 20, rng(7), [50, 40, 290, 110]).map(([x, y]) => ell(x, y, 4, 6, x, '#F2EEE2', '#8E8A70', 0.9)).join('');
  return { field: s, labels: [[103, 190, 'Club-shaped basidium'], [137, 140, 'Four spores on tiny stalks'], [170, 70, 'Freed spores']], px: 3, modes: ['natural', 'cotton'], note: 'Scraped from the pink crust.' };
};
V.colletotrichum = () => () => {
  let s = bg('#F1EEE2') + `<path d="M0 216H340V284H0Z" fill="#C9B98E"/><path d="M0 216H340" stroke="#8A7A50" stroke-width="3"/>`;
  s += `<path d="M70 216C90 180 250 180 270 216Z" fill="#E3D8B4" stroke="#8A7A50" stroke-width="1.4"/>`;
  for (let x = 92; x <= 248; x += 8) s += phialide(x, 206, -90, 14, 4, 1.4);
  [[86, -112], [110, -100], [232, -80], [256, -68]].forEach(([x, a]) => { const [tx, ty] = tipOf(x, 210, a, 92); s += `<path d="M${x} 210L${f1(tx)} ${f1(ty)}" stroke="#3A2A1A" stroke-width="5" stroke-linecap="round"/>`; });
  const r = rng(9); for (let i = 0; i < 40; i++) { const x = between(r, 100, 240), y = between(r, 150, 186); s += `<rect x="${f1(x - 7)}" y="${f1(y - 2.6)}" width="14" height="5.2" rx="2.6" fill="#F6E1C8" stroke="#A88A6A" stroke-width=".7" transform="rotate(${f1(between(r, -40, 40))} ${f1(x)} ${f1(y)})"/>`; }
  return { field: s, labels: [[170, 170, 'Mass of rod-shaped spores (pink-orange ooze)'], [100, 150, 'Dark bristle (seta)'], [170, 200, 'Spore bed (acervulus) bursting through the skin']], px: 3, modes: ['natural'], note: 'Section through a spot on a fruit or leaf.' };
};
V.botrytis = () => () => {
  let s = `<path d="M170 268C168 220 172 160 170 110" stroke="#5C4E3C" stroke-width="6" fill="none"/><path d="M170 110L132 74M170 110L210 70M170 120L150 92M170 116L196 98" stroke="#5C4E3C" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  [[132, 74], [210, 70], [150, 92], [196, 98], [170, 104]].forEach(([x, y], i) => { s += ring(x, y, 5, '#7A6A54', '#4E4232'); const r = rng(i + 4); for (let k = 0; k < 10; k++) { const a = r() * 6.28, d = 8 + r() * 6; s += ell(x + Math.cos(a) * d, y + Math.sin(a) * d, 5, 4, a * 57, '#B6B0A4', '#5C564A', 0.8); } });
  s += loose(10, null, '#B6B0A4', 4.5, 3, [40, 140, 300, 250]);
  return { field: s, labels: [[210, 70, 'Clusters of grey spores, like bunches of grapes'], [170, 200, 'Tall, dark spore stalk'], [80, 190, 'Freed spores']], px: 2.6, modes: ['natural'] };
};
V.rigidoporusRoot = () => () => {
  let s = bg('#8C6E4A') + `<path d="M-10 150C100 140 240 160 360 146" stroke="#A88458" stroke-width="44" fill="none"/>`;
  s += `<path d="M20 146C80 136 120 160 180 150S280 140 330 150M40 160C90 156 140 170 200 160M60 136c40-4 80 6 120 0" stroke="#F7F4EA" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M130 146l-14 -10M220 152l16 -12M90 152l-8 10" stroke="#F7F4EA" stroke-width="3"/>`;
  s += `<path d="M206 40V128" stroke="#7A6248" stroke-width="26"/><path d="M190 78c6-20 64-22 74 -4c-6 10-40 14-74 4Z" fill="#E8862A" stroke="#9C5418" stroke-width="2"/><path d="M194 80c20 6 46 4 66 -4" stroke="#F4D25A" stroke-width="4" fill="none"/>`;
  return { field: s, labels: [[130, 146, 'White threads (rhizomorphs) on the root'], [236, 70, 'Orange bracket with a yellow edge, at the collar']], px: 0.01, modes: ['field'], magText: 'Rubber root, dug up' };
};
V.monosporascusRoot = () => () => {
  let s = bg('#E7DCC2') + `<path d="M170 -10C166 60 176 160 170 300" stroke="#B89A6A" stroke-width="40" fill="none"/><path d="M170 120C130 140 100 170 70 220M172 180C210 200 240 230 270 270" stroke="#B89A6A" stroke-width="16" fill="none"/>`;
  [[166, 60], [176, 100], [160, 150], [180, 210], [120, 168], [96, 196], [220, 214], [172, 250], [150, 30]].forEach(([x, y]) => s += ring(x, y, 5.5, '#1E1A16', '#000', 1) + `<circle cx="${x - 1.5}" cy="${y - 1.5}" r="1.4" fill="#5A5048"/>`);
  return { field: s, labels: [[160, 150, 'Black dots: fruiting bodies (perithecia) on the root'], [120, 168, 'Root browning and rotting']], px: 0.12, modes: ['field'], magText: 'Melon root, hand lens' };
};
V.monosporascusAscus = () => () => {
  let s = '';
  [[120, 130, -10], [220, 150, 14]].forEach(([x, y, a]) => s += `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M-30 -40C-30 -64 30 -64 30 -40L28 60C28 74 -28 74 -28 60Z" fill="#F2EEE2" stroke="#8E8A70" stroke-width="1.4"/><circle cy="-6" r="26" fill="#1E1A16"/><circle cx="-8" cy="-14" r="6" fill="#4A423A"/></g>`);
  s += ring(290, 60, 22, '#1E1A16', '#000') + ring(60, 230, 20, '#1E1A16', '#000');
  return { field: s, labels: [[120, 124, 'One huge black spore per sac: the "cannonball"'], [120, 182, 'Spore sac (ascus)']], px: 1.2, modes: ['natural'] };
};

/* ---------- Ferment spoilers ---------- */
V.pellicle = () => () => {
  let s = bg('#E9E3D4') + `<path d="M90 40H250V250C250 262 240 270 228 270H112C100 270 90 262 90 250Z" fill="#E6C98E" opacity=".8" stroke="#9A8A6A" stroke-width="3"/>`;
  s += `<path d="M92 84C120 76 160 92 200 82S240 86 248 84V98H92Z" fill="#F6F1E2" stroke="#C9BFA2" stroke-width="1.4"/>`;
  for (let x = 100; x < 244; x += 12) s += `<path d="M${x} 88q4 -4 8 0" stroke="#C9BFA2" stroke-width="1" fill="none"/>`;
  return { field: s, labels: [[170, 88, 'Slippery film (pellicle) on top'], [170, 180, 'Brew turning sour: vinegar']], px: 0.0035, modes: ['field'], magText: 'Brew jar' };
};
V.ropy = () => () => {
  let s = bg('#E9E3D4') + `<path d="M40 60H300V220H40Z" fill="#D9C08A" opacity=".85"/><path d="M170 30C168 80 174 140 166 230" stroke="#B48A4A" stroke-width="5" fill="none"/>`;
  s += `<path d="M164 60C150 100 186 150 160 200C150 220 160 240 168 250" stroke="#F4EBD2" stroke-width="5" fill="none" opacity=".9"/><path d="M176 60C190 110 160 160 182 210" stroke="#F4EBD2" stroke-width="3" fill="none" opacity=".8"/>`;
  return { field: s, labels: [[164, 160, 'Slime pulls into strings when stirred'], [80, 120, 'Thick, ropy brew']], px: 0.003, modes: ['field'], magText: 'Brew bucket' };
};
V.rhizopus = (o = {}) => () => {
  const mucor = !!o.mucor, spc = mucor ? '#8E8A80' : '#1E1A16';
  let s = '';
  if (!mucor) {
    s += hy('M20 236C80 170 140 170 180 236S280 170 330 236', 3);
    [[20, 236], [180, 236]].forEach(([x, y]) => s += `<path d="M${x} ${y}l-10 14M${x} ${y}l2 16M${x} ${y}l12 12M${x - 6} ${y + 8}l-8 4" class="fhs" stroke-width="2"/>`);
    [[180, 236, -112], [180, 236, -68], [180, 236, -90]].forEach(([x, y, a], i) => { const [tx, ty] = tipOf(x, y, a, 130 + i * 14); s += hy(`M${x} ${y}L${f1(tx)} ${f1(ty)}`, 3.6); s += i === 2 ? `<path d="M${f1(tx - 12)} ${f1(ty + 2)}C${f1(tx - 14)} ${f1(ty - 18)} ${f1(tx + 14)} ${f1(ty - 18)} ${f1(tx + 12)} ${f1(ty + 2)}Z" class="fh"/><path d="M${f1(tx - 14)} ${f1(ty + 4)}h28" stroke="#8E8A70" stroke-width="1.5"/>` : ring(tx, ty - 11, 13, spc, '#000', 1); });
  } else {
    s += hy('M20 236C100 226 220 244 330 232', 3) + hy('M110 234C110 180 106 130 112 80M112 150C130 130 150 120 160 100M230 236C232 190 226 150 232 110', 3.4);
    [[112, 66, 16], [166, 86, 12], [232, 94, 17]].forEach(([x, y, r0], i) => s += i === 1 ? `<path d="M${x - 9} ${y + 4}C${x - 10} ${y - 12} ${x + 10} ${y - 12} ${x + 9} ${y + 4}Z" class="fh"/>` : ring(x, y, r0, spc, '#5C564A', 1));
  }
  s += loose(10, null, mucor ? '#B6B0A4' : '#3A332B', 3, 5, [40, 40, 300, 120]);
  const labels = mucor
    ? [[112, 66, 'Round spore sac (grey)'], [166, 86, 'Burst sac: dome (columella) left'], [60, 230, 'No root-like threads']]
    : [[131, 104, 'Black spore sac on a tall stalk'], [180, 72, 'Burst sac: dome (columella) left'], [180, 244, 'Root-like rhizoids'], [100, 204, 'Runner (stolon)']];
  return { field: s, labels, px: 0.8, modes: ['natural', 'cotton'] };
};
V.filmJar = () => () => {
  let s = bg('#E9E3D4') + `<path d="M90 40H250V250C250 262 240 270 228 270H112C100 270 90 262 90 250Z" fill="#D9B970" opacity=".8" stroke="#9A8A6A" stroke-width="3"/>`;
  s += `<path d="M92 90C110 80 120 98 140 86S170 96 190 86 220 98 248 88V100H92Z" fill="#FBF8EE" stroke="#D7CDB0" stroke-width="1.4"/>`;
  [110, 136, 160, 186, 214, 236].forEach(x => s += `<path d="M${x} 90l6 4 6-4" stroke="#D7CDB0" fill="none"/>`);
  return { field: s, labels: [[170, 92, 'White, wrinkled, dry film'], [170, 200, 'Acid is being eaten up']], px: 0.0035, modes: ['field'], magText: 'Brew jar' };
};
V.saccharopolyspora = () => () => {
  const px = 6; let s = '';
  ['M20 236C90 222 150 248 220 230S300 222 330 236', 'M110 236C120 200 100 180 116 150', 'M220 230C230 196 214 170 232 140'].forEach(d => s += `<path class="halo" d="${d}" stroke-width="${f1(px + 2.6)}" fill="none"/><path class="cS" d="${d}" stroke-width="${f1(0.9 * px)}" fill="none"/>`);
  const chain = (x, y, a, n) => { let c = `<path d="M${x} ${y}" />`, cx = x, cy = y, aa = a; for (let i = 0; i < n; i++) { aa += Math.sin(i * 0.9) * 10; cx += Math.cos(aa * Math.PI / 180) * 9.4; cy += Math.sin(aa * Math.PI / 180) * 9.4; c += `<ellipse class="c" cx="${f1(cx)}" cy="${f1(cy)}" rx="5" ry="4" transform="rotate(${f1(aa)} ${f1(cx)} ${f1(cy)})"/>`; for (let k = 0; k < 4; k++) { const sa = aa + 90 + k * 90 + 45, [a1, b1] = tipOf(cx, cy, sa, 4), [a2, b2] = tipOf(cx, cy, sa, 8); c += `<path class="cS" d="M${f1(a1)} ${f1(b1)}L${f1(a2)} ${f1(b2)}" stroke-width="1.1"/>`; } } return c; };
  s += chain(116, 150, -95, 11) + chain(232, 140, -80, 11);
  return { field: s, labels: [[118, 80, 'Chain of spores in a spiny sheath'], [170, 236, 'Branching thread (hypha)']], px, modes: ['gram', 'live'], gram: 'pos' };
};

/* ---------- More AMF ---------- */
V.acaulospora = (o = {}) => () => {
  const inside = !!o.inside;
  let s = hy('M20 60C60 64 80 60 110 64', 4);
  s += `<path d="M110 64C140 66 150 74 160 84" stroke="#9C8A62" stroke-width="10" fill="none" stroke-linecap="round"/>`;
  s += ring(214, 118, 62, 'rgba(240,234,214,.55)', '#9C8A62', 2);
  s += inside ? ring(150, 76, 38, '#D9A45A', '#8A5A20', 5) + `<path d="M120 60C130 48 170 48 182 62" stroke="#9C8A62" stroke-width="2" fill="none"/>`
              : ring(118, 160, 46, '#D9A45A', '#8A5A20', 5) + `<path d="M134 118C140 100 146 92 152 84" stroke="#8A5A20" stroke-width="5"/>`;
  const r = rng(inside ? 3 : 4); const c = inside ? [150, 76, 30] : [118, 160, 38];
  for (let i = 0; i < 30; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * c[2]; s += `<circle cx="${f1(c[0] + Math.cos(a) * d)}" cy="${f1(c[1] + Math.sin(a) * d)}" r="${f1(between(r, 1.5, 3.5))}" fill="#fff" opacity=".3"/>`; }
  if (!inside) for (let i = 0; i < 20; i++) { const a = r() * 6.28, d = 41; s += `<circle cx="${f1(118 + Math.cos(a) * d)}" cy="${f1(160 + Math.sin(a) * d)}" r="1.6" fill="#7A4A18"/>`; }
  const labels = inside ? [[150, 76, 'Spore forms inside the neck'], [214, 140, 'Empty bladder (saccule)']] : [[118, 160, 'Spore budding from the side of the neck'], [214, 140, 'Empty bladder (saccule)'], [158, 168, 'Pitted wall']];
  return { field: s, labels, px: 0.7, modes: ['natural'] };
};

/* ---------- Animals: root-knot nematode ---------- */
V.nematodeJ2 = () => () => {
  let s = '';
  const worm = (d, w) => `<path d="${d}" stroke="#B9AE88" stroke-width="${w + 2}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#E9E1C6" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  s += worm('M60 220C100 140 150 240 200 160S250 100 266 92', 12) + `<path d="M262 94l-10 5" stroke="#6E6040" stroke-width="2"/>`;
  s += worm('M60 70C110 50 140 90 190 70', 9);
  return { field: s, labels: [[258, 96, 'Spear (stylet) to pierce root cells'], [150, 196, 'Young worm (J2), about 0.4 mm']], px: 0.55, modes: ['natural'] };
};
V.galls = () => () => {
  let s = bg('#C9A878') + `<path d="M170 -10C168 80 176 200 170 300" stroke="#E9DDC0" stroke-width="12" fill="none"/>`;
  [[170, 70, 16], [168, 140, 24], [172, 220, 14], [120, 170, 12]].forEach(([x, y, r0]) => s += `<ellipse cx="${x}" cy="${y}" rx="${r0}" ry="${r0 * 1.4}" fill="#E9DDC0" stroke="#B4A27A" stroke-width="2"/>`);
  s += `<path d="M168 150C140 160 126 166 120 170" stroke="#E9DDC0" stroke-width="7"/>`;
  s += `<path d="M186 130c10-8 22-4 22 6s-10 12-18 6Z" fill="#8E6E3A" opacity=".85"/>`;
  return { field: s, labels: [[168, 140, 'Swollen knot (gall) on the root'], [198, 134, 'Brown egg mass']], px: 0.05, modes: ['field'], magText: 'Hand lens' };
};

/* ---------- Mortierella's own bacteria (Mycoavidus) ---------- */
V.mycoavidus = () => () => {
  let s = hy('M10 120C90 100 180 150 330 120', 34);
  const r = rng(7);
  for (let i = 0; i < 26; i++) { const x = between(r, 40, 300), y = 120 + between(r, -9, 9); s += `<rect x="-5" y="-2" width="10" height="4" rx="2" fill="#D2577F" transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(between(r, -30, 30))})"/>`; }
  return { field: s, labels: [[170, 124, 'Rod-shaped bacteria living inside the fungal thread'], [70, 92, 'Wall of the hypha']], px: 8, modes: ['natural'], note: 'These bacteria (Mycoavidus cysteinexigens) cannot live on their own.' };
};

/* Ralstonia: bacterial streaming test, cut stem hung in clear water. */
V.streaming = () => () => {
  let s = bg('#EEF1EC') + `<path d="M70 40H270V250C270 262 260 270 248 270H92C80 270 70 262 70 250Z" fill="#E6EEF0" stroke="#9AA8AC" stroke-width="3"/><path d="M72 70H268" stroke="#B8C8CC" stroke-width="2"/>`;
  s += `<path d="M168 0V128" stroke="#6E8A4A" stroke-width="16"/><path d="M160 128h16" stroke="#C9D6A8" stroke-width="3"/>`;
  [[-14, 0], [-6, 1], [4, 2], [12, 3]].forEach(([dx, k]) => s += `<path d="M${168 + dx * 0.5} 130C${168 + dx} 170 ${168 + dx * 1.6 + k * 2} 210 ${168 + dx * 2.2} 252" stroke="#F4F1E6" stroke-width="${3 - k * 0.4}" fill="none" opacity=".9"/>`);
  return { field: s, labels: [[168, 100, 'Cut stem from a wilted plant'], [166, 200, 'Milky threads of bacteria streaming out']], px: 0.004, modes: ['field'], magText: 'Glass of water' };
};
})();

