// ===================== STAGE: side-view tiles, backgrounds, props =====================
const VIEW_H = H; // full-height play area: the HUD is a small overlay in the corners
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
  if (depth > 1 && !(mask & 1)) { // deep fill: step down the palette so the play surface reads first
    const d = g.getImageData(0, TOV, 16, 16), p = d.data;
    for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const q = palNearest(Math.round(p[i] * 0.72), Math.round(p[i + 1] * 0.72), Math.round(p[i + 2] * 0.76)); /* feedback 2026-12-20: 0.55 read as an empty black band */ p[i] = q[0]; p[i + 1] = q[1]; p[i + 2] = q[2]; }
    g.putImageData(d, 0, TOV);
    // feedback #14: most deep tiles go plain (base colour + a few specks) so the texture doesn't read as a grid
    const h7 = (v * 2654435761 >>> 0) % 7;
    if (h7 > 1) {
      const cnt = {}; for (let i = 0; i < p.length; i += 4) if (p[i + 3]) { const key = p[i] + ',' + p[i + 1] + ',' + p[i + 2]; cnt[key] = (cnt[key] || 0) + 1; }
      const keys = Object.keys(cnt).sort((A, B) => cnt[B] - cnt[A]); const base = keys[0], spk = keys[1] || keys[0];
      if (base) { g.fillStyle = `rgb(${base})`; g.fillRect(0, TOV, 16, 16); g.fillStyle = `rgb(${spk})`; for (let j = 0; j < 1 + h7 % 3; j++) { const q = (v * (j + 3) * 40503 >>> 0); g.fillRect((q % 7) * 2 + 1, TOV + ((q >> 4) % 7) * 2 + 1, 2, 1 + (j & 1)); } }
    }
  }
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
  // 2026-12-23: dark edge and two tones, so they read against snow and grass alike (white on white could not be seen)
  const a = cold ? '#82b6e2' : '#9a90aa', b = cold ? '#2e5284' : '#4e4264', hi = cold ? '#fffaf0' : '#d4cede', o = '#0d0a14';
  for (let i = 0; i < 4; i++) { const x = i * 4, t = i % 2 ? 7 : 5; for (let y = t; y < 16; y++) { const w = y < t + 3 ? 1 : 2; R(x, y, 4, 1, y > t + 2 ? o : 'rgba(0,0,0,0)'); R(x + 1, y - 1, w + 1, 1, o); } R(x + 1, t, 1, 16 - t, a); R(x + 2, t + 3, 1, 13 - t, b); R(x + 1, t, 1, 3, hi); }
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
// Asset parallax layers. f = scroll factor; each layer's bottom is pinned to the map's horizon line, moved by f.
const BG_SPEC = {
  town: { land: 1, mist: ['#6e6284', 0.55, 40], sky: '#3a2a4a', k: 2, layers: [['town_bg', 0.04, -60], ['town_mid', 0.16, -130]] },
  plains: { land: 1, mist: ['#9a90aa', 0.45, 46], sky: '#e8b090', k: 2, layers: [['gplains_back', 0.05, 30], ['gplains_middle', 0.16, 20], ['gplains_front', 0.3, 0]] }, // REQ-ART-074 (Gemini)
  dusk: { land: 1, mist: ['#9a90aa', 0.45, 46], sky: '#e8b090', k: 2, layers: [['gplains_back', 0.05, 30], ['gplains_middle', 0.16, 20], ['gplains_front', 0.3, 0]] }, // REQ-ART-074 (Gemini)
  forest: { mist: ['#6e4630', 0.45, 40], sky: '#2a1c14', canopy: 1, layers: [['forest_back', 0.08, 60], ['forest_middle', 0.2, 40], ['forest_lights', 0.25, 40, 'lighter'], ['forest_front', 0.35, 20]] },
  graveyard: { mist: ['#4e4264', 0.5, 40], sky: '#2a0e2a', layers: [['cem_bg', 0, 160], ['cem_mountains', 0.1, 70], ['cem_graveyard', 0.25, 20]] },
  cave: { mist: ['#342a48', 0.6, 44], sky: '#1a1626', layers: [['gcave_back', 0.06, 100], ['gcave_middle', 0.18, 50], ['gcave_front', 0.32, 10]] }, // REQ-ART-019 (Gemini)
  lair: { mist: ['#5a1424', 0.55, 44], sky: '#1a0606', mode: 'ember', layers: [['cav_bg', 0.08, 120], ['cav_walls', 0.25, 40]] },
  snow: { land: 1, mist: ['#d4cede', 0.5, 46], sky: '#c8d8ec', k: 2, layers: [['gsnow_back', 0.05, 30], ['gsnow_middle', 0.16, 20], ['gsnow_front', 0.3, 0]] }, // REQ-ART-074 (Gemini)
  frostvale: { mist: ['#9a90aa', 0.45, 40], sky: '#0c1428', layers: [['gfrostvale_back', 0.05, 110], ['gfrostvale_middle', 0.18, 50], ['gfrostvale_front', 0.32, 10]] }, // REQ-ART-005
  citadel: { mist: ['#2e5284', 0.4, 36], sky: '#0c1428', layers: [['gcitadel_back', 0.05, 110], ['gcitadel_middle', 0.18, 50], ['gcitadel_front', 0.32, 10]] }, // REQ-ART-018 (Gemini)
  throne: { mist: ['#1e3458', 0.45, 36], sky: '#080c1e', layers: [['gthrone_back', 0.05, 100], ['gthrone_middle', 0.16, 40], ['gthrone_front', 0.32, 10]] }, // REQ-ART-020 (Gemini)
  temple: { mist: ['#4e4264', 0.45, 36], sky: '#1c1a2c', panels: ['church_bg', [[0, 160], [176, 128], [0, 160], [320, 128], [464, 80], [560, 64]], 0.5, 0] },
  room: { sky: '#241820', wall: ['tw_wall', 'dark'] },
};
// How far the land in front covers the bottom of the picture: the middle one of the columns in view, followed slowly so a jump never shakes the hills.
const landSt = { id: null, up: 0, t: 0, cx: 0, cy: 0 };
function landLift(cx, cy) {
  const low = CAMZ.oy == null ? cy + VIEW_H : Math.min(cy + VIEW_H, (VIEW_H - CAMZ.oy) / CAMZ.z); // the world y of the lowest line really seen (the camera stands closer than 1:1)
  const L = [], a = Math.max(0, Math.floor(cx / TS)), b = Math.min(World.w - 1, Math.floor((cx + W) / TS)), y1 = Math.floor((low - 1) / TS);
  for (let x = a; x <= b; x++) { let y = y1; while (y >= 0 && World.tileAt(x, Math.min(y, World.h - 1)) === '#') y--; const c = low - (y + 1) * TS; if (c < VIEW_H * 0.42) L.push(c); } // a wall is not land
  L.sort((p, q) => p - q);
  const cov = L[L.length >> 1] || 0, sunk = Math.max(0, ((World.h - 2) * TS - cy - VIEW_H) * 0.16), want = clamp(cy + VIEW_H - low + cov - 130 + sunk, 0, 220), S = landSt, far = Math.abs(cx - S.cx) > 400 || Math.abs(cy - S.cy) > 400;
  if (S.id !== World.id || far) S.up = want; else S.up += (want - S.up) * Math.min(1, Math.max(0, gameTime - S.t) * 1.2);
  S.id = World.id; S.t = gameTime; S.cx = cx; S.cy = cy; return S.up;
}
const topCols = {};
function layerTop(key, mode) { const k = key + mode; if (k in topCols) return topCols[k]; const im = recolor(key, mode); if (!im) return null; const c = mk(1, 1), g = c.getContext('2d'); g.drawImage(im, 0, 0, 1, 1, 0, 0, 1, 1); const d = g.getImageData(0, 0, 1, 1).data; return topCols[k] = d[3] > 200 ? `rgb(${d[0]},${d[1]},${d[2]})` : null; }
function drawBG(m, cx, cy) {
  let th = m.bg || THEMES[m.theme].bg; if (th === 'plains' && m.dusk) th = 'dusk';
  const cold = m.cold && m.cold(), S = BG_SPEC[th] || BG_SPEC.town;
  const mode = S.mode || null;
  ctx.fillStyle = S.layers ? (layerTop(S.layers[0][0], mode) || S.sky) : S.sky; ctx.fillRect(0, 0, W, VIEW_H);
  const horizon = m.horizon != null ? m.horizon * TS : (World.h - 2) * TS; // world y the backgrounds stand on
  const up = S.land ? landLift(cx, cy) : 0; // hills and towers sank behind the ground: raise them to stand on it
  const bottomAt = (f, lift) => R2(VIEW_H + (horizon - cy - VIEW_H) * Math.max(f, 0.08) - lift - up);
  let cTop = 0;
  if (S.layers) for (const [key, f, lift, comp] of S.layers) {
    const im = recolor(key, mode); if (!im) continue;
    const BGS = S.k || 3, w = im.width * BGS, h = im.height * BGS; /* 1280x720: backdrop art at 3x so it fills the taller view */ const yb = bottomAt(f, lift);
    let x = -R2((cx * f) % w); if (x > 0) x -= w;
    if (comp) ctx.globalCompositeOperation = comp;
    for (; x < W; x += w) ctx.drawImage(im, x, yb - h, w, h);
    ctx.globalCompositeOperation = 'source-over';
    if (key === S.layers[0][0] && yb - h > 0) topFade(layerTop(key, mode) || S.sky, yb - h, cx * f);
    if (S.canopy) cTop = Math.max(cTop, yb - h);
    if (key === S.layers[S.layers.length - 1][0] && cTop > 0) { // dark canopy over the cut top edge of every layer (the lit layers sat higher or lower than the far one)
      // solid canopy colour, then an ordered-dither fade into the layer (no smooth gradient)
      const y0 = cTop; ctx.fillStyle = '#1e1830'; ctx.fillRect(0, 0, W, y0 + 2);
      const im2 = mistCanvas('#1e1830', 24); ctx.save(); ctx.translate(0, y0 + 48); ctx.scale(1, -1); let xx = -R2((cx * f) % 320); if (xx > 0) xx -= 320; for (; xx < W; xx += 320) ctx.drawImage(im2, xx, 0, 320, 48); ctx.restore();
    }
    if (key === S.layers[0][0] && yb < VIEW_H) { // extend the far layer's bottom colour downward
      ctx.drawImage(im, 0, im.height - 1, im.width, 1, 0, yb, W, VIEW_H - yb);
    }
    const li = S.layers.findIndex(l => l[0] === key);
    if (!S.canopy && li === S.layers.length - 1 && yb < VIEW_H) { ctx.fillStyle = '#0d0a14'; ctx.fillRect(0, yb, W, VIEW_H - yb); } // under the near hills: the dark their picture ends in
    if (S.mist && li === Math.max(0, S.layers.length - 2)) drawMist(S.mist, cx, f, S.layers.length === 1 ? R2(VIEW_H + (horizon - cy - VIEW_H) * 1 - 8) : yb);
  }
  if (cold && (th === 'town' || th === 'plains' || th === 'dusk')) { ctx.fillStyle = 'rgba(120,150,200,0.35)'; ctx.fillRect(0, 0, W, VIEW_H); }
  if (S.panels) {
    const [key, list, f] = S.panels, im = recolor(key, mode); if (im) {
      const total = list.reduce((a, p) => a + p[1] * 2, 0); const yb = bottomAt(f, 0);
      let x = -R2((cx * f) % total); if (x > 0) x -= total;
      for (; x < W; ) for (const [sx, sw] of list) { ctx.drawImage(im, sx, 0, sw, 192, x, yb - 384, sw * 2, 384); x += sw * 2; if (x >= W) break; }
      if (yb - 384 > 0) { ctx.fillStyle = S.sky; ctx.fillRect(0, 0, W, yb - 384); topFade(S.sky, yb - 384, cx * f); }
    }
  }
  if (S.panels && S.mist) drawMist(S.mist, cx, S.panels[2], R2(VIEW_H + (horizon - cy - VIEW_H) - 8));
  if (S.wall) {
    const im = recolor(S.wall[0], S.wall[1]); if (im) { const sz = 32, ox = -R2(((cx * 0.9 % sz) + sz) % sz), oy = -R2(((cy * 0.9 % sz) + sz) % sz); for (let y = oy; y < VIEW_H; y += sz) for (let x = ox; x < W; x += sz) ctx.drawImage(im, x, y, sz, sz); }
  }
  if (th === 'citadel' || th === 'throne' || th === 'snow') { // drifting snow motes
    ctx.fillStyle = 'rgba(230,240,255,0.5)'; for (let i = 0; i < 30; i++) { const x = ((i * 97 + gameTime * 12 - cx * 0.2) % W + W) % W, y = ((i * 61 + gameTime * 20) % VIEW_H); ctx.fillRect(R2(x), R2(y), 2, 2); }
  }
}

// ---------- Atmosphere: dithered mist, foreground silhouettes, vignette ----------
const BAYER4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const mistCache = {};
// A tileable band of ordered-dither fog (art pixels, drawn at 2x). Denser toward its bottom.
function mistCanvas(col, h) {
  const k = col + h; if (mistCache[k]) return mistCache[k];
  const w = 160, c = mk(w, h), g = c.getContext('2d'); g.fillStyle = col;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const wave = 0.75 + 0.25 * Math.sin(x * Math.PI * 2 / w * 2 + y * 0.15) * Math.sin(x * Math.PI * 2 / w * 3);
    const d = Math.pow(y / h, 1.6) * wave;
    if (BAYER4[(y & 3) * 4 + (x & 3)] / 16 < d) g.fillRect(x, y, 1, 1);
  }
  return mistCache[k] = c;
}
// the straight top edge of a backdrop in a tall room, broken up with the same dither (y0: that edge, col: the colour above it)
function topFade(col, y0, sx) {
  const im = mistCanvas(col, 40), w = im.width * 2; ctx.save(); ctx.translate(0, y0 + 80); ctx.scale(1, -1); for (let x = -R2(((sx % w) + w) % w); x < W; x += w) ctx.drawImage(im, x, 0, w, 80); ctx.restore();
}
function drawMist(M, cx, f, yb) {
  const [col, a, h] = M, im = mistCanvas(col, h), w = im.width * 2, hh = h * 2;
  ctx.globalAlpha = a; let x = -R2((cx * Math.min(0.6, f + 0.05) + gameTime * 6) % w); if (x > 0) x -= w;
  for (; x < W; x += w) ctx.drawImage(im, x, yb - hh, w, hh);
  if (yb < VIEW_H) { ctx.fillStyle = col; ctx.fillRect(0, yb, W, VIEW_H - yb); } ctx.globalAlpha = 1;
}
// Near-foreground silhouettes along the bottom edge (outdoors) or top and bottom (caves); scroll faster than the camera.
const fgCache = {};
function fgCanvas(kind) {
  if (fgCache[kind]) return fgCache[kind];
  const w = 320, h = 40, c = mk(w, h), g = c.getContext('2d'), r = srand(kind.length * 977 + 3); g.fillStyle = '#0d0a14';
  if (kind === 'grass' || kind === 'snowgrass') {
    for (let x = 0; x < w; x++) { const t = 3 + Math.floor(2 * Math.sin(x * 0.11) + 2 * Math.sin(x * 0.037)); g.fillRect(x, h - Math.max(1, t), 1, t); }
    for (let i = 0; i < 26; i++) { const x = Math.floor(r() * w), tall = 6 + Math.floor(r() * 16); for (let k = 0; k < tall; k++) { const lean = Math.round(Math.sin(k / tall * 1.4) * (i % 2 ? 3 : -3)); g.fillRect(x + lean, h - k - 3, 1, 1); if (k < tall * 0.4) g.fillRect(x + lean + 1, h - k - 3, 1, 1); } }
    for (let i = 0; i < 4; i++) { const x = Math.floor(r() * w), sz = 6 + Math.floor(r() * 6); for (let y = 0; y < sz; y++) { const ww = Math.round(Math.sqrt(1 - Math.pow((y - sz) / sz, 2)) * sz); g.fillRect(x - ww, h - 3 - y, ww * 2, 1); } }
  } else if (kind === 'rock') {
    for (let x = 0; x < w; x++) { const t = 2 + Math.floor(3 + 3 * Math.sin(x * 0.06) + 2 * Math.sin(x * 0.17)); g.fillRect(x, h - Math.max(1, t), 1, t); }
    for (let i = 0; i < 5; i++) { const x = Math.floor(r() * w), sz = 5 + Math.floor(r() * 7); for (let y = 0; y < sz; y++) { const ww = Math.round((1 - y / sz) * sz * 0.9) + 1; g.fillRect(x - ww, h - 3 - y, ww * 2, 1); } }
  } else if (kind === 'canopy') { // hanging leaf clumps and vines from the top
    for (let x = 0; x < w; x++) { const t = 3 + Math.floor(2 + 2 * Math.sin(x * 0.07) + 1.5 * Math.sin(x * 0.23)); g.fillRect(x, 0, 1, t); }
    for (let i = 0; i < 10; i++) { const x = Math.floor(r() * w), sz = 4 + Math.floor(r() * 7); for (let y = 0; y < sz * 1.4; y++) { const ww = Math.round(Math.sin((y / (sz * 1.4)) * Math.PI) * sz) + 1; g.fillRect(x - ww, 3 + y, ww * 2, 1); } }
    for (let i = 0; i < 7; i++) { const x = Math.floor(r() * w), len = 10 + Math.floor(r() * 24); for (let y = 0; y < len; y++) g.fillRect(x + Math.round(Math.sin(y * 0.35) * 1.2), y, 1, 1); }
  } else if (kind === 'stal') { // stalactites from the top
    for (let x = 0; x < w; x++) { const t = 2 + Math.floor(2 + 2 * Math.sin(x * 0.09)); g.fillRect(x, 0, 1, t); }
    for (let i = 0; i < 9; i++) { const x = Math.floor(r() * w), len = 8 + Math.floor(r() * 22), ww = 2 + Math.floor(r() * 3); for (let y = 0; y < len; y++) { const k = Math.max(1, Math.round(ww * (1 - y / len))); g.fillRect(x - k, y, k * 2, 1); } }
  }
  return fgCache[kind] = c;
}
const FG_THEME = { town: ['grass'], plains: ['grass'], forest: ['grass', 'canopy'], snow: ['snowgrass'], cave: ['rock', 'stal'], lair: ['rock', 'stal'] };
function drawForeground(m, cx) {
  const kinds = FG_THEME[m.theme]; if (!kinds || m.noFg) return;
  for (const kind of kinds) {
    const im = fgCanvas(kind), w = im.width * 2, h = im.height * 2, top = kind === 'stal' || kind === 'canopy';
    let x = -R2((cx * 1.35) % w); if (x > 0) x -= w;
    ctx.globalAlpha = 0.92; for (; x < W; x += w) ctx.drawImage(im, x, top ? 0 : VIEW_H - h, w, h); ctx.globalAlpha = 1;
  }
}
let vignetteCv = null;
function drawVignette(strength = 0.32) {
  if (!vignetteCv) { vignetteCv = mk(W, VIEW_H); const g = vignetteCv.getContext('2d'), gr = g.createRadialGradient(W / 2, VIEW_H * 0.48, VIEW_H * 0.42, W / 2, VIEW_H * 0.48, W * 0.66); gr.addColorStop(0, 'rgba(13,10,20,0)'); gr.addColorStop(1, 'rgba(13,10,20,1)'); g.fillStyle = gr; g.fillRect(0, 0, W, VIEW_H); }
  ctx.globalAlpha = strength; ctx.drawImage(vignetteCv, 0, 0); ctx.globalAlpha = 1;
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

// ---------- Image props (Gothicvania). Drawn at 2x, anchored bottom-centre. ----------
function defImgProp(name, key, o = {}) { PROP[name] = Object.assign({ img: key, mode: o.mode, outline: false }, o); }
function propImage(name) {
  const p = PROP[name]; if (!p) return null;
  if (p.img) { const im = recolor(p.img, p.mode); if (im) { p.w = im.width; p.h = im.height; } return im; }
  return propCanvas(name);
}
[['house_a', 'town_house_a'], ['house_b', 'town_house_b'], ['house_c', 'town_house_c'], ['wagon', 'town_wagon'], ['gwell', 'town_well'],
 ['gbarrel', 'town_barrel'], ['gcrate', 'town_crate'], ['crates', 'town_crate_stack'], ['gsign', 'town_sign'],
 ['gbush', 'cem_bush_large'], ['gbush2', 'cem_bush_small'], ['gstatue', 'cem_statue'], ['grave1', 'cem_stone_1'], ['grave2', 'cem_stone_2'], ['grave3', 'cem_stone_3'], ['grave4', 'cem_stone_4'],
 ['deadtree1', 'cem_tree_1'], ['deadtree2', 'cem_tree_2'], ['deadtree3', 'cem_tree_3'], ['column', 'church_column']].forEach(([n, k]) => defImgProp(n, k));
defImgProp('gwindow', 'tw_window'); defImgProp('gwindow2', 'tw_window_bars');
defImgProp('glamp', 'town_street_lamp', { light: [17, 22, 100, 'rgba(255,190,110,'] });
// frosted variants for the snow lands
[['fbush', 'cem_bush_large'], ['ftree1', 'cem_tree_1'], ['ftree2', 'cem_tree_2'], ['ftree3', 'cem_tree_3'], ['fstatue', 'cem_statue'], ['fhouse', 'town_house_c'], ['fwagon', 'town_wagon']].forEach(([n, k]) => defImgProp(n, k, { mode: 'snow' }));
defImgProp('icecolumn', 'church_column', { mode: 'ice' });
// draw any prop: (x,y) world bottom-centre, cam offset
function drawProp(name, x, y, cx, cy, o = {}) {
  const p = PROP[name]; if (!p) return;
  const im = propImage(name); if (!im) return;
  const s = p.img ? 2 : (p.scale || 1); const w = im.width * s, h = im.height * s;
  const dx = R2(x - w / 2 - cx), dy = R2(y - h - cy);
  if (dx > W || dx + w < 0 || dy > VIEW_H || dy + h < 0) return;
  if (o.flip) { ctx.save(); ctx.translate(dx + w, dy); ctx.scale(-1, 1); ctx.drawImage(im, 0, 0, w, h); ctx.restore(); }
  else ctx.drawImage(im, dx, dy, w, h);
}
