// ===================== ASSETS: Gothicvania sprite/tile images (CC0, ansimuz) =====================
// ASSET_MAN is injected by build.py from assets/game/manifest.json: {key:{file,fw,fh,n}}
const IMG = {};
let assetsReady = false;
function loadAssets(onProgress) {
  const keys = Object.keys(typeof ASSET_MAN !== 'undefined' ? ASSET_MAN : {});
  let done = 0;
  return Promise.all(keys.map(k => new Promise(res => {
    const im = new Image();
    im.onload = () => { IMG[k] = im; done++; onProgress && onProgress(done / keys.length); res(); };
    im.onerror = () => { console.warn('asset failed', k); done++; res(); };
    im.src = 'assets/' + ASSET_MAN[k].file;
  }))).then(() => { paletteAssets(); assetsReady = true; });
}
// ---- one global palette ----
// Every asset image (and every recoloured copy) is snapped to this 32-colour palette at load time, so
// the town, forest, cave, snow and citadel packs read as one game. Runtime light/glow gradients stay
// smooth on purpose (quantising them made ugly bands).
const PALETTE = ['#0d0a14', '#1e1830', '#342a48', '#4e4264', '#6e6284', '#9a90aa', '#d4cede', '#fffaf0',
  '#2a1a18', '#4a2e22', '#6e4630', '#94663e', '#bf9058', '#e6c48e',
  '#5a1424', '#8e2230', '#c63a34', '#ef6a3a', '#ffa630', '#ffe070',
  '#1c3024', '#30502e', '#52783a', '#8cae52',
  '#121c38', '#1e3458', '#2e5284', '#4a7eb6', '#82b6e2', '#c4e8ff',
  '#3a2a5a', '#8a6aa0'];
function rgbLab(r, g, b) {
  const f = v => { v /= 255; return v > 0.04045 ? Math.pow((v + 0.055) / 1.055, 2.4) : v / 12.92; };
  const R = f(r), G = f(g), B = f(b);
  const x = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.9505, y = R * 0.2126 + G * 0.7152 + B * 0.0722, z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.089;
  const h = t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
  return [116 * h(y) - 16, 500 * (h(x) - h(y)), 200 * (h(y) - h(z))];
}
const PAL_RGB = PALETTE.map(hexToRgb), PAL_LAB = PAL_RGB.map(c => rgbLab(c[0], c[1], c[2])), palMemo = new Map();
function palNearest(r, g, b) {
  const k = (r << 16) | (g << 8) | b; let v = palMemo.get(k); if (v) return v;
  const L = rgbLab(r, g, b); let best = 0, bd = 1e9;
  for (let i = 0; i < PAL_LAB.length; i++) { const P = PAL_LAB[i], d = (L[0] - P[0]) ** 2 + (L[1] - P[1]) ** 2 + (L[2] - P[2]) ** 2; if (d < bd) { bd = d; best = i; } }
  v = PAL_RGB[best]; palMemo.set(k, v); return v;
}
// opt.mute: 0..1, desaturate and flatten contrast first (used for parallax backgrounds)
const qScratch = document.createElement('canvas'), qg = qScratch.getContext('2d', { willReadFrequently: true });
function quantizeCanvas(c, opt = {}) {
  qScratch.width = c.width; qScratch.height = c.height; qg.drawImage(c, 0, 0);
  const g = qg, d = g.getImageData(0, 0, c.width, c.height), p = d.data, mu = opt.mute || 0;
  for (let i = 0; i < p.length; i += 4) {
    if (p[i + 3] < 8) { p[i + 3] = 0; continue; }
    let r = p[i], gg = p[i + 1], b = p[i + 2];
    if (mu) { const l = r * 0.3 + gg * 0.59 + b * 0.11, t = mu * 0.45; r += (l - r) * t; gg += (l - gg) * t; b += (l - b) * t; const k = 1 - mu * 0.3, m = 70; r = m + (r - m) * k; gg = m + (gg - m) * k; b = m + (b - m) * k; }
    const q = palNearest(Math.round(r), Math.round(gg), Math.round(b)); p[i] = q[0]; p[i + 1] = q[1]; p[i + 2] = q[2];
  }
  g.putImageData(d, 0, 0); const cg = c.getContext('2d'); cg.clearRect(0, 0, c.width, c.height); cg.drawImage(qScratch, 0, 0); return c;
}
function paletteAssets() {
  const bgKeys = new Set();
  if (typeof BG_SPEC !== 'undefined') for (const k in BG_SPEC) { const S = BG_SPEC[k]; (S.layers || []).forEach((l, i) => bgKeys.add(l[0] + '|' + i + '|' + S.layers.length)); if (S.panels) bgKeys.add(S.panels[0] + '|0|1'); }
  const bgMute = {}; for (const e of bgKeys) { const [k, i, n] = e.split('|'); const v = 0.75 - 0.4 * (+i / Math.max(1, +n - 1)); bgMute[k] = Math.max(bgMute[k] || 0, v); }
  for (const k in IMG) {
    if (/^hero(_|$)/.test(k)) continue; // recoloured per class by exact colours first (heroSheet quantises its output)
    const im = IMG[k]; if (!im || !im.width) continue;
    const c = mk(im.width, im.height); c.getContext('2d').drawImage(im, 0, 0);
    IMG[k] = quantizeCanvas(c, { mute: bgMute[k] || (/^m_thing/.test(k) ? 0.7 : 0) });
  }
}
const hasImg = k => !!IMG[k];
const aMan = k => ASSET_MAN[k];

// ---- recolouring (cached per key+mode) ----
const RECOL = {
  // map luminance onto a gradient; keeps the pixel art's shading
  ice: ['#0c1430', '#1e3a6a', '#3a6aa8', '#6aa8e0', '#b8e4ff', '#ffffff'],
  frost: ['#141a2e', '#2a3a5e', '#4a6a96', '#8ab0d4', '#d8ecff', '#ffffff'],
  fire: ['#1a0604', '#5a1208', '#a8300e', '#e86a1a', '#ffc040', '#fff4c0'],
  ember: ['#160808', '#3a1010', '#6a1e14', '#a8401e', '#e08a3a', '#ffe0a0'],
  green: ['#081408', '#163a1a', '#2e6a2a', '#5aa83a', '#b8e070', '#f0ffd0'],
  pale: ['#1a1822', '#3a3646', '#6a6478', '#a49cb0', '#dcd4e4', '#ffffff'],
  gold: ['#1a1006', '#4a2e0c', '#8a5a18', '#c89a30', '#f0d070', '#fff8d0'],
  violet: ['#120a1e', '#2e1648', '#56287a', '#8a4ab0', '#c890e0', '#f4e0ff'],
  snow: null, // special: brightens tops (grass → snow) handled by tintSnow
};
const hexRgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const recCache = {};
function recolor(key, mode) {
  if (!mode) return IMG[key];
  const ck = key + '|' + mode; if (recCache[ck]) return recCache[ck];
  const im = IMG[key]; if (!im) return null;
  const c = mk(im.width, im.height), g = c.getContext('2d'); g.drawImage(im, 0, 0);
  const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
  if (mode === 'snow') {
    for (let i = 0; i < p.length; i += 4) {
      if (!p[i + 3]) continue; const r = p[i], gg = p[i + 1], b = p[i + 2];
      const l = (r * 0.3 + gg * 0.59 + b * 0.11) / 255;
      if (key === 'cem_bush_large' && (gg > r * 1.08 || b > r && l < 0.12)) { const q = l < 0.09 ? [52, 42, 72] : l < 0.17 ? [110, 98, 132] : l < 0.27 ? [154, 144, 170] : l < 0.36 ? [212, 206, 222] : [255, 250, 240]; [p[i], p[i + 1], p[i + 2]] = q; continue; } // a bush under snow keeps its blades
      if (gg > r * 1.08 && gg > b) { const v = 170 + l * 85; p[i] = v * 0.92; p[i + 1] = v * 0.97; p[i + 2] = Math.min(255, v + 12); } // foliage → snow
      else { p[i] = r * 0.55 + 30 * l; p[i + 1] = gg * 0.6 + 40 * l; p[i + 2] = Math.min(255, b * 0.9 + 70 * l + 10); } // earth → cold stone
    }
  } else if (mode.startsWith('hue')) {
    const deg = +mode.slice(3), folk = /^pl_n_/.test(key); // townsfolk: only the clothes and hair turn, never the skin (it came out green and blue)
    for (let i = 0; i < p.length; i += 4) { if (!p[i + 3] || (folk && p[i] >= 180 && p[i] - p[i + 2] >= 70 && p[i + 1] >= 130)) continue; const [r, gg, b] = hueRot(p[i], p[i + 1], p[i + 2], deg); p[i] = r; p[i + 1] = gg; p[i + 2] = b; }
  } else if (mode === 'granny') { // T-20261221-4: woman sprite → grey bun, plum dress (Greta)
    for (let i = 0; i < p.length; i += 4) {
      if (!p[i + 3]) continue; const r = p[i], gg = p[i + 1], b = p[i + 2], l = (r * 0.3 + gg * 0.59 + b * 0.11) / 255;
      if (r > gg && gg >= b && b < r * 0.6 && l < 0.5) { const v = Math.min(235, 96 + l * 330); p[i] = v; p[i + 1] = v; p[i + 2] = Math.min(255, v + 10); } // brown hair → grey
      else if (b > r + 12) { const [a, c, d] = hueRot(r, gg, b, 50); p[i] = a; p[i + 1] = c; p[i + 2] = d; } // blue dress → plum
    }
  } else if (mode === 'dark') {
    for (let i = 0; i < p.length; i += 4) { p[i] *= 0.55; p[i + 1] *= 0.55; p[i + 2] *= 0.62; }
  } else {
    const grad = RECOL[mode].map(hexRgb), n = grad.length - 1;
    for (let i = 0; i < p.length; i += 4) {
      if (!p[i + 3]) continue;
      const l = Math.min(1, (p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11) / 255 * 1.25);
      const f = l * n, a = Math.floor(f), t = f - a, A = grad[a], B = grad[Math.min(n, a + 1)];
      p[i] = A[0] + (B[0] - A[0]) * t; p[i + 1] = A[1] + (B[1] - A[1]) * t; p[i + 2] = A[2] + (B[2] - A[2]) * t;
    }
  }
  g.putImageData(d, 0, 0);
  quantizeCanvas(c);
  return recCache[ck] = c;
}
function hueRot(r, g, b, deg) {
  const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
  const m = [0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928,
    0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.140, 0.072 - c * 0.072 - s * 0.283,
    0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072];
  const cl = v => Math.max(0, Math.min(255, v));
  return [cl(r * m[0] + g * m[1] + b * m[2]), cl(r * m[3] + g * m[4] + b * m[5]), cl(r * m[6] + g * m[7] + b * m[8])];
}
// sub-image (cached canvas) from an asset
const subCache = {};
function subImg(key, x, y, w, h, mode) {
  const ck = key + mode + x + ',' + y + ',' + w + ',' + h; if (subCache[ck]) return subCache[ck];
  const src = recolor(key, mode); if (!src) return null;
  const c = mk(w, h); c.getContext('2d').drawImage(src, x, y, w, h, 0, 0, w, h);
  return subCache[ck] = c;
}
// draw frame i of an animation strip. (x,y) = bottom-centre in screen px. scale = screen px per art px.
function drawAnim(key, i, x, y, o = {}) {
  const m = ASSET_MAN[key], src = recolor(key, o.mode); if (!m || !src) return false;
  const s = o.scale || 2, fi = ((Math.floor(i) % m.n) + m.n) % m.n;
  const w = m.fw * s, h = m.fh * s, dx = R2(x - w / 2 + (o.ox || 0) * s * (o.flip ? -1 : 1)), dy = R2(y - h + (o.oy || 0) * s);
  if (o.alpha != null) ctx.globalAlpha = o.alpha;
  if (o.flip) { ctx.save(); ctx.translate(dx + w, dy); ctx.scale(-1, 1); ctx.drawImage(src, fi * m.fw, 0, m.fw, m.fh, 0, 0, w, h); ctx.restore(); }
  else ctx.drawImage(src, fi * m.fw, 0, m.fw, m.fh, dx, dy, w, h);
  if (o.alpha != null) ctx.globalAlpha = 1;
  return true;
}
// one frame as a standalone canvas (for silhouettes / tints)
const frameCache = {};
function animFrame(key, i, mode) {
  const m = ASSET_MAN[key]; if (!m) return null; const fi = ((Math.floor(i) % m.n) + m.n) % m.n;
  return subImg(key, fi * m.fw, 0, m.fw, m.fh, mode);
}
// opaque bounding box of the first frame (art px), used for hitboxes
const bboxCache = {};
// A smaller copy of an animation sheet (nearest-neighbour per frame), so it can be drawn at the
// standard 2x scale instead of a fractional one: keeps every sprite on the same pixel grid.
function scaledKey(key, f) {
  const nk = key + '@' + f; if (ASSET_MAN[nk]) return nk;
  const m = ASSET_MAN[key], im = IMG[key]; if (!m || !im || !im.width) return key;
  const fw = Math.round(m.fw * f), fh = Math.round(m.fh * f), c = mk(fw * m.n, fh), g = c.getContext('2d');
  for (let i = 0; i < m.n; i++) g.drawImage(im, i * m.fw, 0, m.fw, m.fh, i * fw, 0, fw, fh);
  IMG[nk] = c; ASSET_MAN[nk] = Object.assign({}, m, { fw, fh }); return nk;
}
function animBBox(key) {
  if (bboxCache[key]) return bboxCache[key];
  const m = ASSET_MAN[key], im = IMG[key]; if (!m || !im) return { x: 0, y: 0, w: 16, h: 16 };
  const c = mk(m.fw, m.fh), g = c.getContext('2d'); g.drawImage(im, 0, 0, m.fw, m.fh, 0, 0, m.fw, m.fh);
  const p = g.getImageData(0, 0, m.fw, m.fh).data; let x0 = m.fw, y0 = m.fh, x1 = 0, y1 = 0;
  for (let y = 0; y < m.fh; y++) for (let x = 0; x < m.fw; x++) if (p[(y * m.fw + x) * 4 + 3] > 40) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  if (x1 < x0) return bboxCache[key] = { x: 0, y: 0, w: m.fw, h: m.fh };
  return bboxCache[key] = { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
