// ===================== ENGINE =====================
const W = 1280, H = 720, TS = 32; // 2026-12-19 user: zoom out more (was 960x540, before that 640x480)
const cv = document.getElementById('cv');
cv.width = W; cv.height = H;
const ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;
const FONT = 'Galmuri11, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif';
const FONT9 = 'Galmuri9, Galmuri11, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';

function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return c; }
// UI colours: five, all from the game palette (PALETTE in 02b_assets.js)
const UI = { ink: '#0d0a14', panel: '#1e1830', frame: '#9a90aa', text: '#fffaf0', accent: '#ffa630' }; UI.dim = UI.frame; // secondary text shares the frame colour
const R2 = v => Math.round(v / 2) * 2; // snap to the 2x art-pixel grid
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
function srand(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function hash2(x, y) { let h = (x * 374761393 + y * 668265263) >>> 0; h = ((h ^ (h >> 13)) * 1274126177) >>> 0; return h; }

function hexToRgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function rgbToHex(r, g, b) { return '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join(''); }
function shade(hex, amt) { const [r, g, b] = hexToRgb(hex); if (amt >= 0) return rgbToHex(r + (255 - r) * amt, g + (255 - g) * amt, b + (255 - b) * amt); return rgbToHex(r * (1 + amt), g * (1 + amt), b * (1 + amt)); }
function mix(a, b, t) { const A = hexToRgb(a), B = hexToRgb(b); return rgbToHex(lerp(A[0], B[0], t), lerp(A[1], B[1], t), lerp(A[2], B[2], t)); }

// ---------- Sprites from strings ----------
function outlineCanvas(c, col = '#1a1222') {
  const g = c.getContext('2d'), w = c.width, h = c.height;
  const id = g.getImageData(0, 0, w, h), d = id.data;
  const op = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
  const out = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (op(x, y)) continue;
    if (op(x - 1, y) || op(x + 1, y) || op(x, y - 1) || op(x, y + 1)) out.push(x, y);
  }
  const [r, gg, b] = hexToRgb(col);
  for (let i = 0; i < out.length; i += 2) { const k = (out[i + 1] * w + out[i]) * 4; d[k] = r; d[k + 1] = gg; d[k + 2] = b; d[k + 3] = 255; }
  g.putImageData(id, 0, 0);
  return c;
}
function strSprite(rows, pal, opt = {}) {
  const pad = opt.outline === false ? 0 : 1;
  const w = Math.max(...rows.map(r => r.length)) + pad * 2, h = rows.length + pad * 2;
  const c = mk(w, h), g = c.getContext('2d');
  rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) { const col = pal[row[x]]; if (col) { g.fillStyle = col; g.fillRect(x + pad, y + pad, 1, 1); } } });
  if (opt.outline !== false) outlineCanvas(c, opt.oc || '#1a1222');
  return c;
}
function flipH(c) { const o = mk(c.width, c.height), g = o.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return o; }
function silhouette(c, col) { const o = mk(c.width, c.height), g = o.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return o; }
function tint(c, col, a) { const o = mk(c.width, c.height), g = o.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return o; }

// ---------- Input ----------
// KEYMAP / PADMAP are the default table only; what a key does now is asked of keyActs / padActs (09e_settings.js), which know the player's own choice.
const Input = { held: {}, pressed: {}, q: {}, navs: {}, rep: {}, any: false, mx: -1, my: -1, dev: 'key', by: {}, keyCatch: null, padCatch: null }; // by: what each physical key is holding down
const KEYMAP = { ArrowUp: ['up'], ArrowDown: ['down'], ArrowLeft: ['left'], ArrowRight: ['right'],
  KeyZ: ['atk', 'ok'], KeyX: ['jump', 'cancel'], Space: ['jump', 'ok'], Enter: ['ok'], NumpadEnter: ['ok'], Escape: ['cancel', 'menu'], Backspace: ['cancel'],
  KeyC: ['menu'], KeyM: ['menu'], KeyA: ['s1'], KeyS: ['s2'], KeyD: ['s3'], KeyF: ['s4'], KeyE: ['ws'], KeyQ: ['hp'], KeyW: ['mpot'], ShiftLeft: ['roll'], ShiftRight: ['roll'], KeyV: ['roll'] };
function pressKey(a) { for (const k of [].concat(a)) { if (!Input.held[k]) Input.q[k] = true; Input.held[k] = true; } Input.any = true; Snd.unlock(); }
function releaseKey(a) { for (const k of [].concat(a)) Input.held[k] = false; }
function inputDown(src, a) { Input.by[src] = a; pressKey(a); }
function inputUp(src) { const a = Input.by[src]; if (!a) return; delete Input.by[src]; const rest = [].concat(...Object.values(Input.by)); releaseKey(a.filter(k => !rest.includes(k))); }
addEventListener('keydown', e => {
  if (Input.keyCatch) { e.preventDefault(); if (!e.repeat) Input.keyCatch(e.code); return; } // the settings screen is waiting for a new key
  const a = keyActs(e.code); if (a) { e.preventDefault(); if (!e.repeat) { Input.dev = 'key'; inputDown(e.code, a); } }
  else if (!e.repeat && !/^(F\d+|Control|Alt|Meta|Shift)/.test(e.code)) Input.any = true; // "아무 키나 누르세요" means any key
});
addEventListener('keyup', e => { if (Input.by[e.code]) { e.preventDefault(); inputUp(e.code); } });
addEventListener('blur', () => { for (const k in Input.held) Input.held[k] = false; Input.by = {}; });
// Gamepad (standard mapping): polled once a frame, edges turned into the same actions as the keyboard
const PADMAP = { 0: ['atk', 'ok'], 1: ['jump', 'cancel'], 2: ['s1'], 3: ['s2'], 4: ['s3'], 5: ['s4'], 6: ['ws'], 7: ['hp'], 8: ['mpot'], 9: ['menu'], 10: ['roll'], 11: ['roll'], 12: ['up'], 13: ['down'], 14: ['left'], 15: ['right'] };
const padPrev = {};
function padPoll() {
  const gps = navigator.getGamepads ? navigator.getGamepads() : []; let gp = null;
  for (const g of gps) if (g && g.connected) { gp = g; break; }
  if (!gp) { for (const k in padPrev) if (padPrev[k]) { padPrev[k] = false; inputUp('pad' + k); } return; } // pulled out while a button was down
  const now = {};
  for (let b = 0; b < 16; b++) now['b' + b] = !!(gp.buttons[b] && gp.buttons[b].pressed);
  const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
  now.axL = ax < -0.5; now.axR = ax > 0.5; now.axU = ay < -0.6; now.axD = ay > 0.6;
  const act = { axL: ['left'], axR: ['right'], axU: ['up'], axD: ['down'] };
  for (const k in now) {
    const b = k[0] === 'b' ? +k.slice(1) : -1, down = now[k] && !padPrev[k], up = !now[k] && padPrev[k]; padPrev[k] = now[k];
    if (down && b >= 0 && Input.padCatch) { Input.padCatch(b); continue; }
    if (down) { Input.dev = 'pad'; const a = b >= 0 ? padActs(b) : act[k]; if (a) inputDown('pad' + k, a); } else if (up) inputUp('pad' + k);
  }
}
function inputUpdate(dt) {
  padPoll();
  Input.pressed = Input.q; Input.q = {};
  Input.navs = {};
  for (const d of ['up', 'down', 'left', 'right']) {
    if (Input.pressed[d]) { Input.navs[d] = true; Input.rep[d] = 0.32; }
    else if (Input.held[d]) { Input.rep[d] -= dt; if (Input.rep[d] <= 0) { Input.navs[d] = true; Input.rep[d] = 0.075; } }
  }
}
function inputEnd() { Input.any = false; }
function consume(a) { Input.pressed[a] = false; }
const pr = a => !!Input.pressed[a];
const nav = a => !!Input.navs[a];

// ---------- Timers / waits ----------
let timers = [];
let gameTime = 0;
const frame = () => new Promise(r => timers.push({ t: 0.0001, r }));
function wait(sec) { return new Promise(r => timers.push({ t: sec, r })); }
function timersUpdate(dt) { const done = []; timers = timers.filter(t => { t.t -= dt; if (t.t <= 0) { done.push(t.r); return false; } return true; }); done.forEach(r => r()); }

// ---------- Particles & FX ----------
let parts = [];
const FIRE = ['#fffaf0', '#ffe070', '#ffa630', '#ef6a3a', '#c63a34', '#8e2230', '#5a1424']; // palette fire ramp
const ICE = ['#fffaf0', '#c4e8ff', '#82b6e2', '#4a7eb6', '#2e5284', '#1e3458'];
const HOLY = ['#fffaf0', '#e6c48e', '#ffe070', '#ffa630'];
// enemy fire is a cursed violet flame (palette violets) so it never reads as the hero's orange
const CURSE = ['#fffaf0', '#d4cede', '#8a6aa0', '#3a2a5a', '#1e1830'];
const POISON = ['#fffaf0', '#8cae52', '#52783a', '#30502e', '#1c3024'];
function emit(x, y, n, o = {}) {
  for (let i = 0; i < n; i++) {
    const a = o.ang != null ? o.ang + rnd(-(o.spread || 0.5), o.spread || 0.5) : rnd(0, Math.PI * 2);
    const sp = rnd(o.smin ?? 20, o.smax ?? 120);
    const life = rnd(o.lmin ?? 0.3, o.lmax ?? 0.9);
    parts.push({ x: x + rnd(-(o.rx || 0), o.rx || 0), y: y + rnd(-(o.ry || 0), o.ry || 0), vx: Math.cos(a) * sp + (o.vx || 0), vy: Math.sin(a) * sp + (o.vy || 0), life, max: life, size: o.size ?? ri(2, 4) * 2, grav: o.grav ?? -60, cols: o.cols || FIRE, drag: o.drag ?? 0.96, layer: o.layer || 0, sq: o.sq , solid: o.solid});
  }
}
function partsUpdate(dt) {
  parts = parts.filter(p => { p.life -= dt; if (p.life <= 0) return false; p.vx *= p.drag; p.vy *= p.drag; p.vy += p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.solid && p.vy > 0 && typeof solidT === 'function' && (solidT(Math.floor(p.x / TS), Math.floor(p.y / TS)) || platT(Math.floor(p.x / TS), Math.floor(p.y / TS)))) { p.y = Math.floor(p.y / TS) * TS - 1; p.vy = -p.vy * 0.25; p.vx *= 0.5; } return true; });
  if (parts.length > 1500) parts.splice(0, parts.length - 1500);
}
function partsDraw(layer = 0, ox = 0, oy = 0) {
  for (const p of parts) {
    if (p.layer !== layer) continue;
    const f = 1 - p.life / p.max;
    const ci = Math.min(p.cols.length - 1, Math.floor(f * p.cols.length));
    const s = Math.max(2, Math.round(p.size * (1 - f * 0.6) / 2) * 2);
    ctx.fillStyle = p.cols[ci];
    ctx.fillRect(Math.round((p.x - ox) / 2) * 2 - s / 2, Math.round((p.y - oy) / 2) * 2 - s / 2, s, s);
  }
}
const FX = { shake: 0, flash: 0, flashCol: '#fff', fade: 0, fadeTarget: 0, fadeSpeed: 3, fadeCol: '#000' };
function shake(a) { /* how much of it is seen: CFG.shake, where the view is drawn */ FX.shake = Math.max(FX.shake, a); }
// hit-stop: freeze the world for a few frames on impact (rate-limited so rapid fire never stutters)
function hitStop(t, force) { if (!force && FX.stopCd > 0) return; FX.stop = Math.max(FX.stop || 0, t); FX.stopCd = 0.14; }
// camera kick: a short directional shove of the view toward the hit, springs back in ~0.1 s
function kick(dx, dy = 0) { FX.kx = clamp((FX.kx || 0) + dx, -10, 10); FX.ky = clamp((FX.ky || 0) + dy, -8, 8); }
// slow-motion beat: k = time scale, t = real seconds; rate-limited so a pack wipe gives one beat, not a crawl
function slowMo(t, k = 0.3, force) { if (!force && (FX.slowCd || 0) > 0) return; FX.slowT = Math.max(FX.slowT || 0, t); FX.slowK = Math.min(FX.slowT > t ? FX.slowK || 1 : 1, k); FX.slowCd = t + 0.5; }
function flash(col = '#fff', a = 0.8) { FX.flash = a; FX.flashCol = col; }
// Pixel wipe: an ordered-dither (Bayer 4x4) dissolve in 8 px cells instead of an alpha fade.
const BAYER4F = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], fadePat = {};
function ditherFade(a, col = '#000') {
  if (a >= 0.999) { ctx.fillStyle = col; ctx.fillRect(0, 0, W, H); return; }
  const lv = Math.round(a * 16); if (lv <= 0) return;
  const key = col + lv; let pat = fadePat[key];
  if (!pat) { const c = mk(32, 32), g = c.getContext('2d'); g.fillStyle = col; for (let i = 0; i < 16; i++) if (BAYER4F[i] < lv) g.fillRect((i % 4) * 8, Math.floor(i / 4) * 8, 8, 8); pat = fadePat[key] = ctx.createPattern(c, 'repeat'); }
  ctx.fillStyle = pat; ctx.fillRect(0, 0, W, H);
}
function fadeTo(v, speed = 4, col = '#000') { FX.fadeTarget = v; FX.fadeSpeed = speed; FX.fadeCol = col; return new Promise(r => { const chk = () => { if (Math.abs(FX.fade - v) < 0.001) r(); else timers.push({ t: 0.016, r: chk }); }; chk(); }); }
function fxUpdate(dt) {
  FX.shake = Math.max(0, FX.shake - dt * 30); FX.stopCd = Math.max(0, (FX.stopCd || 0) - dt);
  FX.flash = Math.max(0, FX.flash - dt * 3);
  FX.slowCd = Math.max(0, (FX.slowCd || 0) - dt);
  const kd = Math.min(1, dt * 20); FX.kx = (FX.kx || 0) * (1 - kd); FX.ky = (FX.ky || 0) * (1 - kd); if (Math.abs(FX.kx) < 0.5) FX.kx = 0; if (Math.abs(FX.ky) < 0.5) FX.ky = 0;
  if (FX.fade < FX.fadeTarget) FX.fade = Math.min(FX.fadeTarget, FX.fade + dt * FX.fadeSpeed);
  else if (FX.fade > FX.fadeTarget) FX.fade = Math.max(FX.fadeTarget, FX.fade - dt * FX.fadeSpeed);
}

// floating texts
let floats = [];
function floatText(x, y, text, col = '#fff', size = 22) { floats.push({ x, y, text: String(text), col, size, t: 0 }); }
function floatsUpdate(dt) { floats = floats.filter(f => (f.t += dt) < 1.1); }
function floatsDraw(world, ox = 0, oy = 0) {
  for (const f of floats) {
    if (!!f.w !== !!world) continue;
    if (!CFG.nums && /^[-+]?\d+$/.test(f.text)) continue; // 피해 숫자 off (settings)
    const bounce = f.t < 0.25 ? -Math.sin(f.t / 0.25 * Math.PI) * 14 : 0;
    let y = f.y - f.t * 26 + bounce - oy; const x = f.x - ox;
    if (f.w && /[가-힣]/.test(f.text)) { const sy = camScr(f.x, y + World.cam.y)[1]; if (sy < 156) y += (156 - sy) / CAMZ.z; } // words stay below the bars, the task line and the clock (T-20261225-3)
    ctx.globalAlpha = f.t > 0.8 ? (1.1 - f.t) / 0.3 : 1;
    if (f.big) { setFont(f.size, true); ctx.textAlign = 'left'; ctx.textBaseline = 'top'; const xx = R2(x - ctx.measureText(f.text).width / 2), yy = R2(y); ctx.fillStyle = UI.ink; for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [2, 2]]) ctx.fillText(f.text, xx + dx, yy + dy); ctx.fillStyle = f.t < 0.05 || (f.pop && gameTime - f.pop < 0.05) ? '#fffaf0' : f.col; ctx.fillText(f.text, xx, yy); }
    else txt(f.text, x, y, f.col, f.size, 'center', true, true);
    ctx.globalAlpha = 1;
  }
}

// ---------- Text ----------
// Pixel fonts only at sizes where every glyph pixel lands on the 2x art grid (measured in Chromium):
// Galmuri9 @20 (10x2), Galmuri11 @24/36/48 (12x2/3/4). Any requested size snaps to the nearest of these.
function fontPx(size) { return size <= 21 ? 20 : size <= 30 ? 24 : size <= 42 ? 36 : 48; }
function setFont(size, bold) { const s = fontPx(size); ctx.font = `${bold && s > 20 ? 'bold ' : ''}${s}px ${s === 20 ? FONT9 : FONT}`; return s; }
function txt(s, x, y, col = '#fff', size = 22, align = 'left', shadow = true, bold = false) {
  setFont(size, bold);
  ctx.textBaseline = 'top'; ctx.textAlign = 'left';
  // align by measuring, then snap the left edge to the art grid so glyphs stay crisp
  if (align !== 'left') { const w = ctx.measureText(s).width; x -= align === 'center' ? w / 2 : w; }
  x = R2(x); y = R2(y);
  if (shadow) { ctx.fillStyle = UI.ink; ctx.fillText(s, x + 2, y + 2); } // hard 1-art-pixel drop, no blur
  ctx.fillStyle = col; ctx.fillText(s, x, y);
}
function txtW(s, size = 22, bold) { setFont(size, bold); return ctx.measureText(s).width; }
function wrap(str, maxW, size = 22) {
  setFont(size);
  const out = [];
  for (const para of String(str).split('\n')) {
    let line = '';
    const words = para.split(/(\s+)/);
    for (const w of words) {
      if (!w) continue;
      if (ctx.measureText(line + w).width <= maxW) { line += w; continue; }
      if (/^\s+$/.test(w)) { out.push(line); line = ''; continue; }
      if (line.trim() && ctx.measureText(w).width <= maxW) { out.push(line.trimEnd()); line = w; continue; }
      for (const ch of w) { if (ctx.measureText(line + ch).width > maxW) { out.push(line); line = ch; } else line += ch; }
    }
    out.push(line.trimEnd());
  }
  return out;
}

// ---------- Windows ----------
// 9-slice pixel panel. Source art is 8x8 (drawn 2x): 1px ink outline, 1px frame ring, 1px ink inset, flat fill.
// Corners 3px, edges and centre are stretched. Sizes snap to 4 px units. Variants: panel, sel (accent ring), press.
const R4 = v => Math.round(v / 4) * 4;
const nineCache = {};
function nineSrc(v) {
  if (nineCache[v]) return nineCache[v];
  const c = mk(8, 8), g = c.getContext('2d'), F = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  const ring = v === 'sel' ? UI.accent : v === 'dim' ? '#4e4264' : UI.frame, fill = v === 'press' ? '#342a48' : UI.panel;
  F(0, 0, 8, 8, UI.ink); F(1, 1, 6, 6, ring); F(2, 2, 4, 4, UI.ink); F(3, 3, 2, 2, fill);
  if (v === 'sel') { F(1, 1, 1, 1, UI.text); } // one bright corner pixel: the only ornament
  return nineCache[v] = c;
}
function nine(v, x, y, w, h) {
  const im = nineSrc(v), k = 3, K = k * 2; // corner in art px / screen px
  const dw = w - K * 2, dh = h - K * 2;
  ctx.drawImage(im, 0, 0, k, k, x, y, K, K); ctx.drawImage(im, 8 - k, 0, k, k, x + w - K, y, K, K);
  ctx.drawImage(im, 0, 8 - k, k, k, x, y + h - K, K, K); ctx.drawImage(im, 8 - k, 8 - k, k, k, x + w - K, y + h - K, K, K);
  if (dw > 0) { ctx.drawImage(im, k, 0, 8 - k * 2, k, x + K, y, dw, K); ctx.drawImage(im, k, 8 - k, 8 - k * 2, k, x + K, y + h - K, dw, K); }
  if (dh > 0) { ctx.drawImage(im, 0, k, k, 8 - k * 2, x, y + K, K, dh); ctx.drawImage(im, 8 - k, k, k, 8 - k * 2, x + w - K, y + K, K, dh); }
  if (dw > 0 && dh > 0) ctx.drawImage(im, k, k, 8 - k * 2, 8 - k * 2, x + K, y + K, dw, dh);
}
function win(x, y, w, h, o = {}) {
  x = R4(x); y = R4(y); w = R4(w); h = R4(h);
  nine(o.v || (o.border === 'sel' || o.border === 'dim' ? o.border : o.border && o.border !== '#8a5a3a' ? 'sel' : o.border ? 'dim' : 'panel'), x, y, w, h);
}
function bar(x, y, w, h, v, max, col, bg = '#2a1a2a') {
  x = Math.round(x); y = Math.round(y);
  ctx.fillStyle = '#0b0610'; ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);
  const f = max > 0 ? clamp(v / max, 0, 1) : 0;
  ctx.fillStyle = col; ctx.fillRect(x, y, Math.round(w * f / 2) * 2, h);
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(x, y, Math.round(w * f / 2) * 2, 2);
}
function cursorArrow(x, y, t = gameTime) {
  const o = Math.round(Math.sin(t * 8) * 2) * 1;
  x = Math.round(x + o); y = Math.round(y);
  ctx.fillStyle = '#0b0610';
  ctx.fillRect(x - 2, y - 2, 6, 16); ctx.fillRect(x + 4, y, 4, 12); ctx.fillRect(x + 8, y + 2, 4, 8); ctx.fillRect(x + 12, y + 4, 2, 4);
  ctx.fillStyle = '#ffd34d';
  ctx.fillRect(x, y, 4, 12); ctx.fillRect(x + 4, y + 2, 4, 8); ctx.fillRect(x + 8, y + 4, 2, 4);
}

// ---------- Tiny pixel font (3x5, drawn at 2x) for HUD numbers and key labels ----------
const MINI = {
  '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001',
  '5': '111100111001111', '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111',
  'A': '010101111101101', 'B': '110101110101110', 'C': '011100100100011', 'D': '110101101101110', 'E': '111100110100111',
  'F': '111100110100100', 'G': '011100101101011', 'H': '101101111101101', 'I': '111010010010111', 'J': '001001001101010', 'K': '101101110101101', 'L': '100100100100111',
  'M': '101111111101101', 'N': '110101101101101', 'O': '010101101101010', 'P': '110101110100100', 'Q': '010101101110011',
  'R': '110101110101101', 'S': '011100010001110', 'T': '111010010010010', 'U': '101101101101111', 'V': '101101101101010',
  'W': '101101111111101', 'X': '101101010101101', 'Y': '101101010010010', 'Z': '111001010100111',
  '/': '001001010100100', '+': '000010111010000', '-': '000000111000000', 'x': '000101010101000', '.': '000000000000010', ':': '000010000010000', ' ': '000000000000000', '>': '100010001010100', '↑': '010111010010010', '↓': '010010010111010', '←': '001010111010001', '→': '100010111010100',
  ',': '000000000010100', ';': '000010000010100', "'": '010010000000000', '[': '110100100100110', ']': '011001001001011', '=': '000111000111000', '`': '100010000000000', '\\': '100100010001001', '*': '000101010101000', '%': '101001010100101',
};
// s: string, x/y: top-left (snapped), col; k = scale per art pixel (2 = one font pixel per art pixel)
function mini(s, x, y, col = UI.text, o = {}) {
  s = String(s).toUpperCase(); const k = o.k || 2, adv = 4 * k; x = R2(x); y = R2(y);
  if (o.align === 'right') x -= s.length * adv - k; else if (o.align === 'center') x = R2(x - (s.length * adv - k) / 2);
  for (const pass of o.shadow === false ? [0] : [1, 0]) {
    ctx.fillStyle = pass ? UI.ink : col;
    for (let i = 0; i < s.length; i++) { const g = MINI[s[i]] || MINI[' ']; for (let p = 0; p < 15; p++) if (g[p] === '1') ctx.fillRect(x + i * adv + (p % 3) * k + pass * k, y + Math.floor(p / 3) * k + pass * k, k, k); }
  }
  return s.length * adv - k;
}
// Pixel icons (art px strings, '.' empty; letters index the given palette) drawn at 2x, cached.
const PIXICON = {
  potion: ['..aa..', '..bb..', '.cccc.', 'cddddc', 'cddddc', '.cccc.'],
  up: ['..a...', '.aaa..', 'aaaaa.', '..a...', '..a...', '......'],
  shield: ['aaaaa.', 'abbba.', 'abbba.', '.aba..', '..a...', '......'],
  plus: ['..a...', '..a...', 'aaaaa.', '..a...', '..a...', '......'],
  star: ['..a...', '.aaa..', 'aaaaa.', '.a.a..', 'a...a.', '......'],
  flake: ['a.a.a.', '.aaa..', 'aaaaa.', '.aaa..', 'a.a.a.', '......'],
  drop: ['..a...', '.aaa..', 'aaaaa.', 'aaaaa.', '.aaa..', '......'],
  flame: ['..a...', '.aa...', '.aba..', 'abbba.', 'abcba.', '.aaa..'],
};
const pixIconCache = {};
function pixIcon(name, cols) {
  const k = name + cols.join(); if (pixIconCache[k]) return pixIconCache[k];
  const rows = PIXICON[name], c = mk(rows[0].length, rows.length), g = c.getContext('2d');
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') { g.fillStyle = cols['abcd'.indexOf(ch)] || cols[0]; g.fillRect(x, y, 1, 1); } }));
  return pixIconCache[k] = c;
}
function drawPixIcon(name, cols, x, y, k = 2) { const c = pixIcon(name, cols); ctx.drawImage(c, R2(x), R2(y), c.width * k, c.height * k); }

// ---------- Audio ----------
const NOTE = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
function nfreq(n) { const m = n.match(/^([A-G][#b]?)(\d)$/); if (!m) return 0; const semi = NOTE[m[1]] + (parseInt(m[2]) + 1) * 12; return 440 * Math.pow(2, (semi - 69) / 12); }
const Snd = {
  ac: null, on: true, cur: null, song: null, chs: null, timer: null, vol: 0.5, vAll: 1, vMus: 1, vSfx: 1, vAmb: 1, // the four of the settings screen (1 = as loud as it was made)
  unlock() {
    if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume().catch(() => { }); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      this.ac = new AC();
      this.master = this.ac.createGain(); this.master.connect(this.ac.destination);
      this.mg = this.ac.createGain(); this.mg.connect(this.master);
      this.sg = this.ac.createGain(); this.sg.connect(this.master); this.applyVol();
      const len = this.ac.sampleRate; this.noiseBuf = this.ac.createBuffer(1, len, this.ac.sampleRate);
      const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      if (this.cur) { const c = this.cur; this.cur = null; this.music(c); }
    } catch (e) { this.ac = null; }
  },
  applyVol() { if (!this.master) return; this.master.gain.value = this.on ? this.vol * this.vAll : 0; this.mg.gain.value = 0.55 * this.vMus; this.sg.gain.value = 0.8 * this.vSfx; },
  toggle() { this.on = !this.on; this.applyVol(); },
  tone(f, dur, type = 'square', vol = 0.15, when = 0, dest, slide) {
    if (!this.ac || !f) return; const t = this.ac.currentTime + when;
    const o = this.ac.createOscillator(), g = this.ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o.connect(g); g.connect(dest || this.sg); o.start(t); o.stop(t + dur + 0.03);
  },
  noise(dur, vol = 0.2, freq = 2000, when = 0, q = 0.7, endFreq, dest) {
    if (!this.ac) return; const t = this.ac.currentTime + when;
    const s = this.ac.createBufferSource(); s.buffer = this.noiseBuf; s.loop = true;
    const f = this.ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(freq, t); f.Q.value = q; if (endFreq) f.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
    const g = this.ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest || this.sg); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  },
  sfx(n) {
    if (!this.ac) return;
    const T = (...a) => this.tone(...a), N = (...a) => this.noise(...a);
    switch (n) {
      case 'cur': T(880, 0.05, 'square', 0.06); break;
      case 'ok': T(660, 0.06, 'square', 0.08); T(990, 0.08, 'square', 0.08, 0.05); break;
      case 'cancel': T(440, 0.06, 'square', 0.08); T(330, 0.08, 'square', 0.07, 0.05); break;
      case 'bad': T(160, 0.15, 'square', 0.1); break;
      case 'talk': T(520 + Math.random() * 80, 0.03, 'square', 0.025); break;
      case 'hit': N(0.12, 0.35, 3000, 0, 1, 300); T(140, 0.1, 'square', 0.12, 0, null, 60); break;
      case 'crit': N(0.2, 0.4, 5000, 0, 1, 300); T(220, 0.15, 'sawtooth', 0.12, 0, null, 50); T(880, 0.1, 'square', 0.06, 0.02); break;
      case 'fire': N(0.45, 0.28, 1400, 0, 2, 200); T(200, 0.3, 'sawtooth', 0.05, 0, null, 600); break;
      case 'boom': N(0.7, 0.5, 900, 0, 1, 60); T(90, 0.5, 'square', 0.15, 0, null, 30); break;
      case 'bigboom': N(1.3, 0.6, 1200, 0, 1, 40); T(70, 1.0, 'sawtooth', 0.18, 0, null, 25); N(0.6, 0.3, 4000, 0.1, 1, 200); break;
      case 'ice': for (let i = 0; i < 4; i++) T(1800 + i * 300, 0.12, 'triangle', 0.06, i * 0.04); N(0.25, 0.15, 6000, 0, 1, 2000); break;
      case 'heal': [523, 659, 784, 1046].forEach((f, i) => T(f, 0.3, 'triangle', 0.1, i * 0.07)); break;
      case 'buff': [392, 523, 659].forEach((f, i) => T(f, 0.2, 'square', 0.06, i * 0.06)); break;
      case 'debuff': [659, 523, 392].forEach((f, i) => T(f, 0.2, 'square', 0.06, i * 0.06)); break;
      case 'slash': N(0.15, 0.3, 6000, 0, 3, 800); break;
      case 'miss': T(600, 0.15, 'triangle', 0.06, 0, null, 300); break;
      case 'step': N(0.03, 0.04, 800); break;
      case 'foot': N(0.025, 0.018, 700); break; // 31차-5 running footfall, quiet
      case 'door': T(180, 0.08, 'square', 0.08); T(120, 0.1, 'square', 0.08, 0.06); break;
      case 'chest': [392, 494, 587, 784].forEach((f, i) => T(f, 0.12, 'square', 0.07, i * 0.07)); break;
      case 'item': [784, 988, 1175].forEach((f, i) => T(f, 0.15, 'square', 0.07, i * 0.08)); break;
      case 'lvl': [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => T(f, 0.18, 'square', 0.08, i * 0.08)); break;
      case 'enc': for (let i = 0; i < 6; i++) T(300 + i * 120, 0.06, 'square', 0.08, i * 0.04); N(0.4, 0.2, 3000, 0.2, 1, 200); break;
      case 'run': N(0.3, 0.15, 2000, 0, 1, 400); break;
      case 'die': T(400, 0.6, 'square', 0.12, 0, null, 50); N(0.5, 0.2, 800, 0.1); break;
      case 'coin': T(988, 0.06, 'square', 0.06); T(1318, 0.15, 'square', 0.06, 0.06); break;
      case 'learn': [659, 784, 988, 1318].forEach((f, i) => T(f, 0.2, 'triangle', 0.1, i * 0.06)); N(0.3, 0.1, 3000, 0.1); break;
      case 'melt': N(1.0, 0.2, 2500, 0, 1, 200); for (let i = 0; i < 6; i++) T(1500 - i * 150, 0.1, 'triangle', 0.04, i * 0.12); break;
      case 'quake': N(1.5, 0.4, 300, 0, 1, 40); break;
      case 'jump': T(260, 0.1, 'square', 0.04, 0, null, 520); break;
      case 'bolt': N(0.12, 0.12, 2600, 0, 1, 500); T(520, 0.07, 'square', 0.035, 0, null, 200); break;
      case 'ult': [392, 523, 659, 784, 1046].forEach((f, i) => T(f, 0.25, 'square', 0.07, i * 0.05)); N(0.8, 0.3, 2500, 0.1, 1, 100); break;
      case 'holy': [880, 1320, 1760].forEach((f, i) => T(f, 0.25, 'triangle', 0.07, i * 0.03)); N(0.2, 0.08, 7000); break;
      case 'mdie': T(320, 0.18, 'square', 0.06, 0, null, 70); N(0.15, 0.15, 1600); break;
      case 'hurt': T(240, 0.14, 'square', 0.1, 0, null, 100); N(0.1, 0.2, 2200); break;
      case 'dash': N(0.25, 0.2, 3200, 0, 1, 500); break;
      case 'ishot': T(1500, 0.08, 'triangle', 0.05, 0, null, 700); N(0.1, 0.07, 6500); break;
      case 'throw': N(0.12, 0.1, 1300, 0, 1, 300); break;
      case 'roar': T(110, 0.9, 'sawtooth', 0.12, 0, null, 55); N(0.9, 0.3, 700, 0, 1, 90); break;
      case 'warp': [1300, 1000, 700].forEach((f, i) => T(f, 0.12, 'triangle', 0.06, i * 0.05)); break;
      case 'beam': T(170, 0.6, 'sawtooth', 0.08, 0, null, 900); N(0.5, 0.15, 4500); break;
      case 'wing': N(0.35, 0.18, 700, 0, 1, 180); break;
      case 'portal': [523, 784, 1046].forEach((f, i) => T(f, 0.1, 'triangle', 0.06, i * 0.05)); break;
    }
  },
  music(name) {
    if (this.cur === name && this.timer) return;
    this.cur = name;
    if (!this.ac) return;
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    const song = SONGS[name]; if (!song) return;
    this.song = song;
    const step = 60 / song.bpm / 2;
    const start = this.ac.currentTime + 0.1;
    this.chs = song.ch.map(ch => ({ ...ch, seq: parseSeq(ch.n), i: 0, t: start }));
    const tick = () => {
      if (!this.ac) return;
      const ahead = this.ac.currentTime + 0.25;
      for (const ch of this.chs) {
        if (!ch.seq.length) continue;
        let guard = 0;
        while (ch.t < ahead && guard++ < 64) {
          const ev = ch.seq[ch.i];
          if (ev.f) this.voice(ch, ev.f, ev.len * step, ch.t - this.ac.currentTime);
          ch.t += ev.len * step; ch.i = (ch.i + 1) % ch.seq.length;
          if (ch.i === 0 && song.once) { ch.seq = []; break; }
        }
      }
    };
    tick(); this.timer = setInterval(tick, 50);
  },
  voice(ch, f, dur, when) {
    if (ch.type === 'noise') { this.noise(0.05, ch.v * 0.8 / 0.55, f, when, 0.7, undefined, this.mg); return; } // a drum belongs to the music: it follows the music volume (same loudness as before at full)
    const t = this.ac.currentTime + Math.max(0, when);
    const o = this.ac.createOscillator(), g = this.ac.createGain();
    o.type = ch.type; o.frequency.setValueAtTime(f, t);
    if (ch.vib) { const l = this.ac.createOscillator(), lg = this.ac.createGain(); l.frequency.value = 5.5; lg.gain.value = f * 0.008; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + 0.05); }
    const d = Math.max(0.05, dur * (ch.gate || 0.9));
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(ch.v, t + 0.01);
    g.gain.setValueAtTime(ch.v, t + d * 0.6); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g); g.connect(this.mg); o.start(t); o.stop(t + d + 0.05);
  },
  stop() { if (this.timer) clearInterval(this.timer); this.timer = null; this.cur = null; }
};
function parseSeq(s) {
  const out = [];
  for (const tok of s.replace(/\|/g, ' ').trim().split(/\s+/)) {
    if (tok === '-') { if (out.length) out[out.length - 1].len++; continue; }
    if (tok === '.') { out.push({ f: 0, len: 1 }); continue; }
    if (/^\d+$/.test(tok)) { out.push({ f: +tok, len: 1 }); continue; } // noise freq
    out.push({ f: nfreq(tok), len: 1 });
  }
  return out;
}
