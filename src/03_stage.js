// ===================== STAGE: side-view tiles, backgrounds, props =====================
const VIEW_H = H - 52; // play area above the HUD
const THEMES = {
  town: { top: '#5ab048', topL: '#8ad060', topD: '#3a7a30', dirt: '#8a5a34', dirtL: '#a8744a', dirtD: '#5a3820', plat: 'wood', bg: 'town' },
  plains: { top: '#62b84a', topL: '#9ad868', topD: '#3a8030', dirt: '#7a5030', dirtL: '#9a6a40', dirtD: '#4a2e1a', plat: 'wood', bg: 'plains' },
  forest: { top: '#3a8a3a', topL: '#5ab048', topD: '#1e5a24', dirt: '#4a3424', dirtL: '#6a4a30', dirtD: '#2a1c14', plat: 'wood', bg: 'forest' },
  cave: { top: '#7a6a5a', topL: '#9a8a74', topD: '#4a3a30', dirt: '#4a3a32', dirtL: '#5e4c40', dirtD: '#2a201c', plat: 'stone', bg: 'cave', rock: 1, liquid: 'lava' },
  lair: { top: '#6a3424', topL: '#8a4a30', topD: '#3a1a14', dirt: '#3a1c16', dirtL: '#52281c', dirtD: '#1e0e0a', plat: 'stone', bg: 'lair', rock: 1, liquid: 'lava' },
  snow: { top: '#f4faff', topL: '#ffffff', topD: '#b8d0e8', dirt: '#5a6a8a', dirtL: '#7a8aa8', dirtD: '#3a4660', plat: 'ice', bg: 'snow', liquid: 'water' },
  ice: { top: '#d8f0ff', topL: '#ffffff', topD: '#8ab8e0', dirt: '#3a5a8a', dirtL: '#5a7aa8', dirtD: '#22385a', plat: 'ice', bg: 'citadel', brick: 1, liquid: 'water' },
  throne: { top: '#c8e4ff', topL: '#ffffff', topD: '#7aa0d0', dirt: '#2a4070', dirtL: '#44609a', dirtD: '#18284a', plat: 'ice', bg: 'throne', brick: 1 },
  room: { top: '#a8743a', topL: '#c8944a', topD: '#7a4a24', dirt: '#6a4024', dirtL: '#8a5a34', dirtD: '#4a2a18', plat: 'wood', bg: 'room', plank: 1 },
  temple: { top: '#d8c8a8', topL: '#f0e4c8', topD: '#a8987a', dirt: '#8a7a64', dirtL: '#a8987e', dirtD: '#5a4c3c', plat: 'stone', bg: 'temple', brick: 1 },
};
const tileCache = {};
// Asset tile specs: rects are 16x16 art px in the source image; `top` rects name the surface line (8px of overhang above is copied too).
const TS_SPEC = {
  town: { img: 'tw_ground', top: [[0, 9]], fill: [[0, 26]], deep: [[0, 32]], plat: ['tw_top_wood', 0, 0] },
  room: { img: 'tw_ground', top: [[0, 9]], fill: [['tw_wall', 0, 0]], deep: [['tw_wall_b', 0, 0]], plat: ['tw_top_wood', 0, 0] },
  plains: { img: 'cem_tiles', top: [[64, 64], [80, 64], [96, 64], [112, 64]], fill: [[64, 80], [80, 80], [96, 80], [112, 80]], deep: [[32, 96], [32, 96], [16, 96]], plat: ['tw_top_wood', 0, 0] },
  forest: { img: 'cem_tiles', top: [[64, 64], [80, 64], [96, 64], [112, 64], [192, 64]], fill: [[64, 80], [80, 80], [96, 80], [112, 80]], deep: [[32, 96], [16, 96]], plat: ['tw_top_wood', 0, 0] },
  snow: { img: 'cem_tiles', mode: 'snow', top: [[64, 64], [80, 64], [96, 64], [112, 64]], fill: [[64, 80], [80, 80], [96, 80]], deep: [[32, 96]], plat: ['tw_top_wood', 0, 0, 'frost'] },
  cave: { img: 'cav_tiles', top: [[0, 240], [16, 240], [32, 240], [48, 240], [64, 240], [80, 240]], fill: [[16, 256], [48, 256], [144, 200], [200, 32], [288, 176]], deep: [[16, 264], [160, 216], [240, 40]],
    left: [112, 48], right: [368, 48], bottom: [[160, 80], [192, 80], [224, 80], [256, 80]], plat: ['cav_tiles', 160, 144] },
  lair: { img: 'cav_tiles', mode: 'ember', top: [[0, 240], [16, 240], [32, 240], [48, 240], [64, 240]], fill: [[16, 256], [48, 256], [144, 200]], deep: [[160, 216]],
    left: [112, 48], right: [368, 48], bottom: [[160, 80], [192, 80], [224, 80]], plat: ['cav_tiles', 160, 144, 'ember'] },
  temple: { img: 'church_tiles', top: [[64, 167], [80, 167], [96, 167], [128, 167], [144, 167]], fill: [[18, 118], [66, 118], [118, 100]], deep: [[118, 116], [66, 124]], plat: ['church_tiles', 208, 160] },
  ice: { img: 'church_tiles', mode: 'ice', top: [[64, 167], [80, 167], [96, 167], [128, 167], [144, 167]], fill: [[18, 118], [66, 118], [118, 100]], deep: [[118, 116]], plat: ['church_tiles', 208, 160, 'ice'] },
  throne: { img: 'church_tiles', mode: 'frost', top: [[64, 167], [80, 167], [96, 167], [128, 167]], fill: [[18, 118], [66, 118]], deep: [[118, 116]], plat: ['church_tiles', 208, 160, 'frost'] },
};
const TOV = 8; // overhang rows above a tile (art px)
// mask bits: 1 top open, 2 left open, 4 right open, 8 bottom open. Returns a 16x24 canvas (tile occupies rows 8..23).
function groundTile(th, mask, v, depth = 1) {
  const k = 'g' + th + mask + '_' + v + '_' + (depth > 1 ? 1 : 0); if (tileCache[k]) return tileCache[k];
  const S = TS_SPEC[th] || TS_SPEC.town, c = mk(16, 16 + TOV), g = c.getContext('2d');
  const pick = (arr) => arr[v % arr.length];
  const blit = (r, dy = TOV, sy0 = 0, h = 16) => { const key = typeof r[0] === 'string' ? r[0] : S.img, x = typeof r[0] === 'string' ? r[1] : r[0], y = typeof r[0] === 'string' ? r[2] : r[1]; const im = recolor(key, S.mode); if (im) g.drawImage(im, x, y + sy0, 16, h, 0, dy + sy0, 16, h); };
  blit(depth > 1 ? pick(S.deep) : pick(S.fill));
  if (mask & 1) { const r = pick(S.top); const im = recolor(S.img, S.mode); if (im) { g.clearRect(0, 0, 16, TOV); g.drawImage(im, r[0], r[1] - TOV, 16, 16 + TOV, 0, 0, 16, 16 + TOV); } }
  if ((mask & 8) && S.bottom) blit(pick(S.bottom), TOV);
  if ((mask & 2) && S.left) { const im = recolor(S.img, S.mode); g.drawImage(im, S.left[0], S.left[1], 6, 16, 0, TOV + (mask & 1 ? 4 : 0), 6, 16 - (mask & 1 ? 4 : 0)); }
  if ((mask & 4) && S.right) { const im = recolor(S.img, S.mode); g.drawImage(im, S.right[0] + 10, S.right[1], 6, 16, 10, TOV + (mask & 1 ? 4 : 0), 6, 16 - (mask & 1 ? 4 : 0)); }
  if (!S.left) { g.fillStyle = 'rgba(10,6,16,0.55)'; if (mask & 2) g.fillRect(0, TOV + (mask & 1 ? 3 : 0), 1, 16); if (mask & 4) g.fillRect(15, TOV + (mask & 1 ? 3 : 0), 1, 16); if (mask & 8) g.fillRect(0, TOV + 15, 16, 1); }
  return tileCache[k] = c;
}
function platTile(th) {
  const k = 'p' + th; if (tileCache[k]) return tileCache[k];
  const S = TS_SPEC[th] || TS_SPEC.town, [key, x, y, mode] = S.plat;
  return tileCache[k] = subImg(key, x, y, 16, 16, mode) || mk(16, 16);
}
function ladderTile(th) {
  const k = 'l' + th; if (tileCache[k]) return tileCache[k];
  const c = mk(16, 16), g = c.getContext('2d'); const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const cold = th === 'snow' || th === 'ice' || th === 'throne';
  const a = cold ? '#9ab8d8' : '#8a5a2a', b = cold ? '#5a7aa0' : '#5a3418', h = cold ? '#e8f4ff' : '#c08a4a';
  R(3, 0, 2, 16, a); R(11, 0, 2, 16, a); R(3, 0, 1, 16, h); R(11, 0, 1, 16, h);
  for (let y = 2; y < 16; y += 5) { R(3, y, 10, 2, a); R(3, y + 2, 10, 1, b); }
  return tileCache[k] = c;
}
function spikeTile(th) {
  const k = 's' + th; if (tileCache[k]) return tileCache[k];
  const c = mk(16, 16), g = c.getContext('2d'); const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const cold = th === 'snow' || th === 'ice' || th === 'throne';
  const a = cold ? '#bfe8ff' : '#9a9aa8', b = cold ? '#5a9ad0' : '#4a4a58', hi = '#ffffff';
  for (let i = 0; i < 4; i++) { const x = i * 4; for (let y = 0; y < 8; y++) { const w = Math.max(1, Math.floor((y + 1) / 2)); R(x + 2 - Math.floor(w / 2), 8 + y, w, 1, y > 5 ? b : a); } R(x + 2, 9, 1, 2, hi); }
  return tileCache[k] = c;
}
function liquidTile(kind, top, fr) {
  const k = 'q' + kind + top + fr; if (tileCache[k]) return tileCache[k];
  const c = mk(16, 16), g = c.getContext('2d'); const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const L = kind === 'lava' ? ['#ff9a2a', '#e8501c', '#a82a14', '#fff0a0'] : ['#6ab0e8', '#3a7ac0', '#24508a', '#e8f8ff'];
  R(0, 0, 16, 16, L[1]);
  for (let i = 0; i < 6; i++) { const x = (i * 5 + fr * 3) % 16, y = (i * 7 + fr) % 14 + 2; R(x, y, 3, 1, i % 2 ? L[0] : L[2]); }
  if (top) { R(0, 0, 16, 4, L[0]); for (let x = 0; x < 16; x++) { const yy = Math.round(Math.sin((x + fr * 4) * 0.8) * 1.2) + 1; R(x, yy, 1, 1, L[3]); } }
  return tileCache[k] = c;
}
function iceBlockTile(v) {
  const k = 'I' + v; if (tileCache[k]) return tileCache[k];
  const c = mk(16, 16), g = c.getContext('2d'); const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  R(0, 0, 16, 16, '#8ac8f0'); R(1, 1, 14, 14, '#a8dcff'); R(2, 2, 4, 1, '#ffffff'); R(2, 2, 1, 4, '#ffffff');
  R(9, 4 + v, 1, 6, '#5a9ad0'); R(10, 9 + v, 3, 1, '#5a9ad0'); R(0, 15, 16, 1, '#4a80b8'); R(15, 0, 1, 16, '#4a80b8');
  return tileCache[k] = c;
}

// ---------- Parallax backgrounds ----------
const bgCache = {};
function bgLayer(key, w, h, fn) { if (bgCache[key]) return bgCache[key]; const c = mk(w, h); fn(c.getContext('2d'), w, h); return bgCache[key] = c; }
function ridge(g, w, h, base, amp, f1, f2, col, seed = 0) { g.fillStyle = col; for (let x = 0; x < w; x += 2) { const y = base + Math.sin((x + seed) * f1) * amp + Math.sin((x + seed * 3) * f2) * amp * 0.5; g.fillRect(x, Math.round(y / 2) * 2, 2, h); } }
function treeRow(g, w, base, col, colL, n, size, seed) {
  const r = srand(seed);
  for (let i = 0; i < n; i++) { const x = Math.floor(r() * w), s = size * (0.7 + r() * 0.6); g.fillStyle = col; g.fillRect(x - 2, base - s * 0.4, 4, s); for (let k = 0; k < 4; k++) { const ww = s * (1 - k * 0.2); g.fillRect(Math.round(x - ww / 2), Math.round(base - s * 0.4 - k * s * 0.28 - s * 0.3), Math.round(ww), Math.round(s * 0.35)); } if (colL) { g.fillStyle = colL; g.fillRect(Math.round(x - s * 0.3), Math.round(base - s * 1.3), 2, 2); } }
}
function pineRow(g, w, base, col, snow, n, size, seed) {
  const r = srand(seed);
  for (let i = 0; i < n; i++) { const x = Math.floor(r() * w), s = size * (0.7 + r() * 0.6); for (let k = 0; k < s; k += 2) { const ww = Math.round((k / s) * s * 0.5 / 2) * 2 + 2; g.fillStyle = col; g.fillRect(x - ww / 2, base - s + k, ww, 2); if (snow && k % 8 === 0) { g.fillStyle = snow; g.fillRect(x - ww / 2, base - s + k, ww, 2); } } g.fillStyle = col; g.fillRect(x - 2, base, 4, 8); }
}
function drawBG(m, cx, cy) {
  const th = m.bg || THEMES[m.theme].bg; const cold = m.cold && m.cold();
  const par = (c, f, yOff = 0) => { const w = c.width; let x = -Math.round((cx * f) % w); if (x > 0) x -= w; const y = Math.round(yOff - cy * f * 0.5); for (; x < W; x += w) ctx.drawImage(c, x, y); };
  const grad = (a, b, c2) => { const g = ctx.createLinearGradient(0, 0, 0, VIEW_H); g.addColorStop(0, a); g.addColorStop(c2 ? 0.6 : 1, b); if (c2) g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, VIEW_H); };
  if (th === 'town' || th === 'plains') {
    if (cold) grad('#5a6478', '#a8b0bc'); else if (m.dusk) grad('#3a2a5a', '#e8885a', '#f0b070'); else grad('#5aa0e0', '#bfe0f4', '#e8f4f0');
    if (!cold) { ctx.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 6; i++) { const x = ((i * 173 - cx * 0.05 + gameTime * 4) % (W + 200) + W + 200) % (W + 200) - 100, y = 40 + (i * 53) % 110; ctx.fillRect(Math.round(x), y, 70, 10); ctx.fillRect(Math.round(x) + 14, y - 8, 40, 8); } }
    par(bgLayer('mtn' + (cold ? 1 : 0), 800, 300, (g, w, h) => { ridge(g, w, h, 150, 50, 0.011, 0.031, cold ? '#6a7488' : '#7a9ac0', 0); ridge(g, w, h, 160, 26, 0.0157, 0.04, cold ? '#8a92a4' : '#9ab8d8', 50); g.fillStyle = '#ffffff'; for (let x = 0; x < w; x += 2) { const y = 150 + Math.sin(x * 0.011) * 50 + Math.sin(x * 0.031) * 25; if (y < 120) g.fillRect(x, Math.round(y / 2) * 2, 2, 6); } }), 0.12, 90);
    par(bgLayer('hill' + (cold ? 1 : 0), 900, 260, (g, w, h) => { ridge(g, w, h, 140, 22, 0.009, 0.023, cold ? '#4a5a5a' : '#4a9a50', 100); treeRow(g, w, 150, cold ? '#3a4a48' : '#2e7a3e', null, 18, 34, 5); }), 0.3, 190);
  } else if (th === 'forest') {
    grad('#0e2a1e', '#2a5a34', '#3a6a3a');
    par(bgLayer('ftr1', 700, 460, (g, w, h) => { const r = srand(3); for (let i = 0; i < 14; i++) { const x = Math.floor(r() * w), ww = 14 + Math.floor(r() * 18); g.fillStyle = '#163a24'; g.fillRect(x, 0, ww, h); g.fillStyle = '#1e4a2c'; g.fillRect(x + 2, 0, 3, h); } treeRow(g, w, 90, '#16402a', null, 20, 70, 9); }), 0.2, 0);
    ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const x = ((i * 220 - cx * 0.35) % 900 + 900) % 900 - 100; ctx.fillStyle = 'rgba(200,255,180,0.05)'; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 60, 0); ctx.lineTo(x + 180, VIEW_H); ctx.lineTo(x + 90, VIEW_H); ctx.fill(); } ctx.globalCompositeOperation = 'source-over';
    par(bgLayer('ftr2', 900, 460, (g, w, h) => { const r = srand(11); for (let i = 0; i < 9; i++) { const x = Math.floor(r() * w), ww = 22 + Math.floor(r() * 20); g.fillStyle = '#0e2a18'; g.fillRect(x, 0, ww, h); g.fillStyle = '#1a3a22'; g.fillRect(x + ww - 4, 0, 4, h); } treeRow(g, w, 60, '#0e3420', '#2a6a3a', 26, 90, 4); }), 0.45, 0);
  } else if (th === 'cave' || th === 'lair') {
    if (th === 'lair') grad('#1a0606', '#3a0e08', '#6a1a0a'); else grad('#0a0806', '#1e1612', '#2a1c14');
    par(bgLayer(th + 'r1', 800, 480, (g, w, h) => { const r = srand(th === 'lair' ? 21 : 7); g.fillStyle = th === 'lair' ? '#2a0c08' : '#1a1410'; for (let i = 0; i < 16; i++) { const x = Math.floor(r() * w), ww = 20 + r() * 50, hh = 60 + r() * 160; for (let k = 0; k < hh; k += 4) { const k2 = ww * (1 - k / hh); g.fillRect(Math.round(x - k2 / 2), k, Math.round(k2), 4); g.fillRect(Math.round(x + 40 - k2 / 2), h - k, Math.round(k2), 4); } } if (th === 'cave') for (let i = 0; i < 10; i++) { const x = Math.floor(r() * w), y = 100 + Math.floor(r() * 300); g.fillStyle = '#3a8aa8'; g.fillRect(x, y, 4, 8); g.fillStyle = '#8ae8ff'; g.fillRect(x, y, 2, 4); } }), 0.25, 0);
  } else if (th === 'snow') {
    grad('#7a8aa0', '#c0ccd8', '#dde6ee');
    par(bgLayer('smtn', 800, 320, (g, w, h) => { ridge(g, w, h, 140, 60, 0.008, 0.027, '#9aaac0', 0); g.fillStyle = '#f0f6ff'; for (let x = 0; x < w; x += 2) { const y = 140 + Math.sin(x * 0.008) * 60 + Math.sin(x * 0.027) * 30; g.fillRect(x, Math.round(y / 2) * 2, 2, Math.max(0, 140 - y) * 0.6 + 6); } }), 0.1, 70);
    par(bgLayer('spine', 900, 260, (g, w, h) => { ridge(g, w, h, 170, 14, 0.01, 0.03, '#c8d4e0', 0); pineRow(g, w, 180, '#4a5a6a', '#e8f0f8', 22, 70, 13); }), 0.3, 170);
  } else if (th === 'citadel' || th === 'throne') {
    grad('#060a1e', '#14244a', '#2a3a6a');
    ctx.fillStyle = '#c8d8ff'; for (let i = 0; i < 50; i++) { const x = ((i * 131 - cx * 0.02) % W + W) % W, y = (i * 47) % 240; ctx.fillRect(Math.round(x), y, 2, 2); }
    ctx.globalCompositeOperation = 'lighter'; for (let b = 0; b < 3; b++) { ctx.fillStyle = ['rgba(80,255,180,0.06)', 'rgba(120,160,255,0.06)', 'rgba(200,120,255,0.04)'][b]; for (let x = 0; x < W; x += 4) { const y = 40 + b * 30 + Math.sin(x * 0.01 + gameTime * 0.5 + b) * 30 + Math.sin(x * 0.023 - gameTime * 0.3) * 14; ctx.fillRect(x, y, 4, 60 + Math.sin(x * 0.05 + gameTime) * 20); } } ctx.globalCompositeOperation = 'source-over';
    if (th === 'throne') par(bgLayer('thp', 320, 480, (g, w, h) => { g.fillStyle = '#1a2a52'; g.fillRect(100, 0, 60, h); g.fillStyle = '#24386a'; g.fillRect(106, 0, 10, h); g.fillStyle = '#3a5a9a'; g.fillRect(96, 60, 68, 10); g.fillRect(96, 300, 68, 10); g.fillStyle = '#6a2a4a'; g.fillRect(200, 80, 40, 120); g.fillStyle = '#8ac0f0'; g.fillRect(212, 110, 16, 16); }), 0.6, 0);
    else par(bgLayer('spire', 900, 420, (g, w, h) => { const r = srand(5); for (let i = 0; i < 9; i++) { const x = Math.floor(r() * w), ww = 30 + r() * 40, hh = 160 + r() * 200; g.fillStyle = '#22386a'; g.fillRect(Math.round(x), h - hh, Math.round(ww), hh); for (let k = 0; k < 30; k += 2) g.fillRect(Math.round(x + ww / 2 - (30 - k) / 2 * ww / 30), h - hh - 30 + k, Math.round((30 - k) * ww / 30), 2); g.fillStyle = '#8ac0f0'; for (let k = 0; k < 4; k++) g.fillRect(Math.round(x + ww / 2 - 3), h - hh + 30 + k * 40, 6, 10); } }), 0.25, 30);
  } else if (th === 'room' || th === 'temple') {
    const tile = bgLayer('wall' + th, 64, 64, (g) => { const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
      if (th === 'room') { R(0, 0, 64, 64, '#5a3a2a'); for (let x = 0; x < 64; x += 16) { R(x, 0, 1, 64, '#3e2618'); R(x + 1, 0, 1, 64, '#6e4a34'); } R(0, 0, 64, 2, '#3e2618'); }
      else { R(0, 0, 64, 64, '#6a5e52'); for (let y = 0; y < 64; y += 16) { R(0, y, 64, 2, '#4a4038'); const o = (y / 16) % 2 ? 0 : 16; for (let x = o; x < 64; x += 32) R(x, y, 2, 16, '#4a4038'); R(o + 4, y + 4, 8, 2, '#7a6e60'); } } });
    const ox = -((cx % 64) + 64) % 64, oy = -((cy % 64) + 64) % 64;
    for (let y = oy; y < VIEW_H; y += 64) for (let x = ox; x < W; x += 64) ctx.drawImage(tile, x, y);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 0, W, VIEW_H);
  } else { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, VIEW_H); }
}

// ---------- Props (decorations drawn behind entities) ----------
const PROP = {};
function defProp(name, w, h, fn, o = {}) { PROP[name] = Object.assign({ w, h, fn }, o); }
function propCanvas(name) {
  const p = PROP[name]; if (p.c) return p.c;
  const c = mk(p.w, p.h), g = c.getContext('2d');
  const R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  p.fn(R, g, p.w, p.h); if (p.outline !== false) outlineCanvas(c, '#1a1222');
  return p.c = c;
}
function houseFn(wall, wallD, roof, roofD, o = {}) {
  return (R, g, w, h) => {
    const rh = Math.floor(h * 0.42);
    R(4, rh, w - 8, h - rh, wall); for (let y = rh + 6; y < h; y += 6) R(4, y, w - 8, 1, wallD);
    R(4, rh, 2, h - rh, wallD); R(w - 6, rh, 2, h - rh, wallD);
    for (let y = 0; y < rh; y += 2) { const k = (rh - y) / rh, x0 = Math.round(k * (w / 2 - 6)); R(x0, y + 2, w - x0 * 2, 2, y % 6 < 2 ? roofD : roof); }
    R(0, rh, w, 3, roofD);
    if (o.chimney) { R(w - 26, 4, 10, rh - 6, '#7a6a64'); R(w - 28, 2, 14, 4, '#5a4a44'); }
    const dx = Math.floor(w / 2 - 9); R(dx, h - 30, 18, 30, '#5a3418'); R(dx + 2, h - 28, 14, 28, '#7a4a24'); R(dx + 12, h - 16, 2, 2, '#f0c040');
    for (const wx of [12, w - 30]) { R(wx, rh + 12, 18, 14, '#3a2418'); R(wx + 2, rh + 14, 14, 10, o.dark ? '#2a3448' : '#ffd070'); R(wx + 8, rh + 14, 2, 10, '#3a2418'); R(wx + 2, rh + 18, 14, 2, '#3a2418'); }
    if (o.sign) { R(w / 2 - 20, rh + 2, 40, 10, '#7a4a24'); R(w / 2 - 18, rh + 4, 36, 6, o.sign); }
  };
}
defProp('home', 112, 96, houseFn('#d8c8a8', '#b8a888', '#b0503a', '#8a3a2a', { chimney: 1 }));
defProp('inn', 128, 104, houseFn('#c8a878', '#a8885a', '#4a7a5a', '#365a42', { chimney: 1, sign: '#f0c040' }));
defProp('cottage', 96, 84, houseFn('#d0c0a0', '#b0a080', '#6a5a8a', '#4a3e6a'));
defProp('cottage2', 96, 84, houseFn('#c8b8a0', '#a89880', '#8a6a3a', '#6a4e28'));
defProp('temple', 192, 150, (R, g, w, h) => {
  R(8, 44, w - 16, h - 44, '#e0d4bc'); for (let y = 52; y < h; y += 10) R(8, y, w - 16, 1, '#c0b49c');
  for (let i = 0; i < 18; i += 2) { const k = i / 18; R(Math.round(k * 90), 30 - i - 0, w - Math.round(k * 180), 2, i % 4 ? '#c84a2a' : '#a83a20'); }
  R(0, 30, w, 8, '#c84a2a'); R(0, 38, w, 6, '#f0c040');
  for (const cx of [20, 52, w - 64, w - 32]) { R(cx, 44, 14, h - 44, '#f4ecd8'); R(cx, 44, 3, h - 44, '#fffaf0'); R(cx + 11, 44, 3, h - 44, '#c8bca4'); R(cx - 2, 44, 18, 4, '#c8bca4'); R(cx - 2, h - 6, 18, 6, '#c8bca4'); }
  R(w / 2 - 22, h - 56, 44, 56, '#5a2a18'); R(w / 2 - 18, h - 52, 36, 52, '#8a3a1a'); R(w / 2 - 1, h - 52, 2, 52, '#5a2a18'); R(w / 2 - 22, h - 60, 44, 6, '#f0c040');
  R(w / 2 - 8, 10, 16, 16, '#f0c040'); R(w / 2 - 4, 6, 8, 8, '#ffb030'); R(w / 2 - 2, 2, 4, 6, '#fff070');
});
defProp('tree', 64, 96, (R, g, w, h) => { R(28, 50, 9, 46, '#6a4024'); R(28, 50, 3, 46, '#8a5a34'); R(20, 88, 24, 8, '#5a3418'); const blob = (x, y, r, c) => { for (let yy = -r; yy <= r; yy += 2) { const ww = Math.round(Math.sqrt(r * r - yy * yy)); R(x - ww, y + yy, ww * 2, 2, c); } }; blob(32, 34, 26, '#2e7a3e'); blob(22, 26, 14, '#3e9a4a'); blob(42, 22, 13, '#3e9a4a'); blob(30, 16, 10, '#5ab858'); });
defProp('bigtree', 96, 160, (R, g, w, h) => { R(38, 60, 20, 100, '#4a3020'); R(40, 60, 4, 100, '#6a4a30'); R(26, 148, 44, 12, '#3a2418'); const blob = (x, y, r, c) => { for (let yy = -r; yy <= r; yy += 2) { const ww = Math.round(Math.sqrt(r * r - yy * yy)); R(x - ww, y + yy, ww * 2, 2, c); } }; blob(48, 48, 44, '#1e5a2a'); blob(30, 36, 22, '#2a7a34'); blob(66, 30, 22, '#2a7a34'); blob(48, 18, 16, '#3a8a3e'); });
defProp('pine', 56, 112, (R, g, w, h) => { R(25, 92, 6, 20, '#4a3020'); for (let k = 0; k < 92; k += 2) { const ww = Math.round(4 + (k % 30) / 30 * 18 + k / 92 * 22); R(28 - ww, k, ww * 2, 2, '#2a4a40'); if (k % 30 < 4) R(28 - ww, k, ww * 2, 2, '#f0f6ff'); } });
defProp('bush', 40, 22, (R) => { R(4, 8, 32, 14, '#2e7a3e'); R(8, 2, 14, 10, '#3e9a4a'); R(20, 4, 14, 10, '#3e9a4a'); R(10, 4, 4, 2, '#6ac868'); });
defProp('flowers', 30, 12, (R) => { for (let i = 0; i < 5; i++) { R(2 + i * 6, 4, 1, 8, '#3a8a3a'); R(1 + i * 6, 2, 3, 3, ['#ff6a8a', '#ffe066', '#ffffff', '#8ac8ff', '#ff9a3a'][i]); } });
defProp('fence', 64, 24, (R) => { R(0, 8, 64, 3, '#a8743a'); R(0, 16, 64, 3, '#a8743a'); for (let x = 2; x < 64; x += 15) { R(x, 2, 5, 22, '#c8944a'); R(x, 2, 5, 2, '#e0b06a'); } });
defProp('lamp', 16, 64, (R) => { R(7, 12, 3, 52, '#3a3a46'); R(3, 2, 11, 12, '#3a3a46'); R(5, 4, 7, 8, '#ffd070'); R(4, 60, 9, 4, '#3a3a46'); }, { light: [8, 8, 90, 'rgba(255,190,100,'] });
defProp('well', 48, 52, (R) => { R(4, 30, 40, 22, '#8a8a9a'); for (let y = 32; y < 52; y += 6) R(4, y, 40, 1, '#6a6a7a'); R(6, 4, 4, 28, '#6a4024'); R(38, 4, 4, 28, '#6a4024'); R(2, 0, 44, 6, '#a83a2a'); R(20, 10, 8, 14, '#6a5a4a'); });
defProp('stall', 96, 80, (R, g, w) => { R(6, 24, 4, 56, '#6a4024'); R(w - 10, 24, 4, 56, '#6a4024'); for (let x = 0; x < w; x += 12) R(x, 14, 12, 14, (x / 12) % 2 ? '#e8e0d0' : '#3a6a9a'); R(0, 26, w, 3, '#2a4a6a'); R(4, 52, w - 8, 8, '#8a5a34'); R(4, 60, w - 8, 20, '#6a4024'); R(14, 44, 10, 8, '#e84a3a'); R(30, 42, 8, 10, '#5ab048'); R(46, 44, 12, 8, '#f0c040'); R(66, 42, 10, 10, '#8a6ad0'); });
defProp('crate', 28, 28, (R) => { R(0, 0, 28, 28, '#a8743a'); R(2, 2, 24, 24, '#c8944a'); R(0, 12, 28, 3, '#7a4a24'); R(12, 0, 3, 28, '#7a4a24'); });
defProp('barrel', 24, 30, (R) => { R(2, 0, 20, 30, '#8a5a34'); R(0, 4, 24, 22, '#8a5a34'); R(0, 6, 24, 3, '#5a5a64'); R(0, 21, 24, 3, '#5a5a64'); R(5, 2, 3, 26, '#a8744a'); });
defProp('rock', 44, 26, (R) => { R(4, 8, 36, 18, '#7a7a84'); R(10, 2, 22, 10, '#8a8a94'); R(12, 4, 8, 3, '#a8a8b0'); R(4, 22, 36, 4, '#5a5a64'); });
defProp('stalag', 24, 56, (R) => { for (let k = 0; k < 56; k += 2) { const ww = Math.round(2 + k / 56 * 10); R(12 - ww, k, ww * 2, 2, k % 8 ? '#4a3a30' : '#5a4a3e'); } });
defProp('crystal', 32, 40, (R) => { R(12, 4, 8, 36, '#3a9ac8'); R(14, 0, 4, 6, '#8ae8ff'); R(4, 16, 8, 24, '#2a7aa8'); R(5, 12, 4, 6, '#8ae8ff'); R(22, 12, 7, 28, '#2a7aa8'); R(23, 8, 4, 6, '#8ae8ff'); R(14, 8, 2, 20, '#c8f8ff'); }, { light: [16, 18, 70, 'rgba(120,220,255,'] });
defProp('torch', 12, 40, (R) => { R(4, 12, 4, 28, '#6a4024'); R(2, 8, 8, 6, '#3a3a46'); }, { light: [6, 4, 110, 'rgba(255,160,80,'], flame: [6, 4] });
defProp('tent', 96, 64, (R, g, w, h) => { for (let y = 0; y < h; y += 2) { const ww = Math.round(y / h * (w / 2 - 2)); R(w / 2 - ww, y, ww * 2, 2, y % 8 < 2 ? '#7a5a3a' : '#9a7a54'); } R(w / 2 - 10, h - 30, 20, 30, '#3a2418'); R(w / 2 - 1, 0, 2, h, '#5a3a24'); R(0, h - 4, w, 4, '#e8f0f8'); });
defProp('campfire', 40, 20, (R) => { R(4, 12, 32, 6, '#6a4024'); R(8, 8, 24, 6, '#8a5a34'); R(2, 16, 36, 4, '#5a5a64'); }, { light: [20, 0, 160, 'rgba(255,160,70,'], flame: [20, 6] });
defProp('banner', 32, 72, (R) => { R(0, 0, 32, 4, '#c8d8f0'); R(2, 4, 28, 56, '#2a4a8a'); for (let y = 60; y < 72; y += 2) { const k = (y - 60) / 12 * 14; R(2 + k, y, 28 - k * 2, 2, '#2a4a8a'); } R(10, 18, 12, 18, '#bfe4ff'); R(14, 12, 4, 6, '#ffffff'); });
defProp('icepillar', 40, 128, (R) => { R(6, 0, 28, 128, '#6a9ad0'); R(8, 0, 6, 128, '#a8d8ff'); R(28, 0, 4, 128, '#3a6aa0'); R(0, 0, 40, 10, '#bfe4ff'); R(0, 118, 40, 10, '#bfe4ff'); });
defProp('statue', 48, 96, (R) => { R(8, 78, 32, 18, '#8a8a9a'); R(14, 30, 20, 48, '#a8a8b8'); R(16, 12, 16, 18, '#b8b8c8'); R(6, 36, 10, 6, '#a8a8b8'); R(32, 36, 10, 6, '#a8a8b8'); R(36, 20, 4, 30, '#8a8a9a'); R(34, 14, 8, 8, '#c8e8ff'); });
defProp('throne', 80, 112, (R) => { R(10, 0, 60, 80, '#2a3a6a'); R(16, 6, 48, 70, '#3a5a9a'); R(34, 0, 12, 18, '#bfe4ff'); R(0, 60, 80, 20, '#24386a'); R(4, 80, 72, 32, '#1a2a52'); R(30, 30, 20, 20, '#6ab0f0'); });
defProp('window', 48, 48, (R) => { R(0, 0, 48, 48, '#4a2a18'); R(4, 4, 40, 40, '#9ad0f0'); R(22, 4, 4, 40, '#4a2a18'); R(4, 22, 40, 4, '#4a2a18'); R(6, 6, 8, 3, '#ffffff'); });
defProp('bed', 80, 36, (R) => { R(0, 6, 8, 30, '#7a4a24'); R(72, 0, 8, 36, '#7a4a24'); R(6, 16, 68, 12, '#c84a3a'); R(6, 12, 18, 6, '#f0f0f0'); R(6, 28, 68, 4, '#5a3418'); R(26, 16, 46, 3, '#e86a5a'); });
defProp('fireplace', 64, 72, (R) => { R(0, 0, 64, 72, '#8a7a6a'); for (let y = 0; y < 72; y += 8) R(0, y, 64, 1, '#6a5a4a'); R(0, 0, 64, 8, '#6a5a4a'); R(12, 30, 40, 42, '#1a0e0a'); R(16, 60, 32, 6, '#6a4024'); }, { light: [32, 50, 150, 'rgba(255,150,60,'], flame: [32, 56] });
defProp('shelf', 56, 80, (R) => { R(0, 0, 56, 80, '#6a4024'); for (let y = 4; y < 80; y += 25) { R(4, y, 48, 21, '#3a2418'); for (let x = 6; x < 50; x += 6) R(x, y + 4 + (x % 4), 5, 17 - (x % 4), ['#c84a3a', '#3a6aa0', '#5a9a4a', '#e8c040', '#8a5ac8'][(x / 6 | 0) % 5]); } });
defProp('table', 64, 32, (R) => { R(0, 0, 64, 6, '#a8743a'); R(0, 0, 64, 2, '#c8944a'); R(6, 6, 5, 26, '#7a4a24'); R(53, 6, 5, 26, '#7a4a24'); R(24, -0, 10, 0, '#fff'); });
defProp('brazier', 48, 48, (R) => { R(4, 10, 40, 10, '#6a5a4a'); R(4, 10, 40, 3, '#a8987a'); R(10, 20, 28, 6, '#4a3a30'); R(18, 26, 12, 16, '#4a3a30'); R(10, 42, 28, 6, '#6a5a4a'); }, { light: [24, 2, 120, 'rgba(255,170,90,'], flame: [24, 10] });
defProp('mine', 128, 112, (R, g, w, h) => { R(0, 10, w, h - 10, '#5a4a3e'); for (let i = 0; i < 30; i++) { R((i * 37) % (w - 10), 12 + (i * 23) % (h - 20), 10, 6, i % 2 ? '#6a5a4c' : '#4a3a30'); } R(24, 30, 80, h - 30, '#0e0806'); R(18, 24, 8, h - 24, '#7a4a24'); R(w - 26, 24, 8, h - 24, '#7a4a24'); R(14, 20, w - 28, 10, '#8a5a34'); R(40, 4, 48, 14, '#7a4a24'); R(44, 7, 40, 8, '#e8d8a0'); });
defProp('gate', 96, 160, (R, g, w, h) => { R(0, 0, 20, h, '#3a5a8a'); R(w - 20, 0, 20, h, '#3a5a8a'); R(0, 0, w, 24, '#3a5a8a'); R(4, 4, 12, h - 4, '#5a7aa8'); R(w - 16, 4, 12, h - 4, '#5a7aa8'); R(20, 24, w - 40, h - 24, '#0a1020'); R(w / 2 - 8, 4, 16, 16, '#bfe4ff'); });
defProp('stonedoor', 96, 128, (R, g, w, h) => { R(0, 0, w, h, '#4a3a30'); R(8, 8, w - 16, h - 8, '#6a5a4a'); R(w / 2 - 1, 8, 2, h - 8, '#3a2a20'); R(w / 2 - 14, 30, 28, 28, '#8a3a1a'); R(w / 2 - 8, 36, 16, 16, '#ffb030'); for (let i = 0; i < 6; i++) R(16 + i * 12, 80, 6, 6, '#a8987a'); });
defProp('shrine', 128, 96, (R, g, w, h) => { R(0, h - 12, w, 12, '#8a8a9a'); R(8, h - 20, w - 16, 8, '#a8a8b8'); for (const x of [12, w - 28]) { R(x, 10, 16, h - 30, '#b8b8c8'); R(x, 10, 4, h - 30, '#d8d8e0'); } R(0, 0, w, 12, '#9a9aaa'); R(0, 0, w, 3, '#c8c8d0'); });
defProp('sign', 32, 32, (R) => { R(14, 14, 4, 18, '#6a4024'); R(0, 0, 32, 16, '#a8743a'); R(2, 2, 28, 12, '#c8944a'); R(5, 5, 22, 2, '#6a4024'); R(5, 9, 16, 2, '#6a4024'); });
defProp('chest', 28, 22, (R) => { R(0, 6, 28, 16, '#a8642a'); R(0, 0, 28, 8, '#c8843a'); R(0, 7, 28, 2, '#5a3418'); R(12, 6, 4, 6, '#f0c040'); R(0, 0, 2, 22, '#5a3418'); R(26, 0, 2, 22, '#5a3418'); });
defProp('chestO', 28, 22, (R) => { R(0, 6, 28, 16, '#a8642a'); R(2, 0, 24, 6, '#3a1a0a'); R(0, -0, 28, 2, '#c8843a'); R(0, 7, 28, 2, '#5a3418'); R(0, 0, 2, 22, '#5a3418'); R(26, 0, 2, 22, '#5a3418'); });
defProp('altar', 48, 40, (R) => { R(0, 30, 48, 10, '#8a8a9a'); R(6, 14, 36, 16, '#a8a8b8'); R(6, 14, 36, 3, '#c8c8d0'); R(2, 8, 44, 8, '#8a8a9a'); R(2, 8, 44, 2, '#c8c8d0'); });
defProp('portal', 40, 64, () => { }, { outline: false });
