// ===================== TILES =====================
// Each tile: 16x16 art pixels, drawn at 2x.
const TILES = {};
function T_(ch, o) { TILES[ch] = Object.assign({ solid: false }, o); }
const tileCache = {};
function tileCanvas(ch, v, face, frame) {
  const key = ch + '|' + v + '|' + (face ? 1 : 0) + '|' + frame;
  let c = tileCache[key]; if (c) return c;
  c = mk(16, 16); const g = c.getContext('2d');
  const R = srand(hash2(ch.charCodeAt(0) * 7 + v * 131 + 17, frame * 3 + 5));
  const td = TILES[ch];
  const api = mkApi(g, R);
  if (td && td.draw) td.draw(api, v, face, frame);
  else { g.fillStyle = '#f0f'; g.fillRect(0, 0, 16, 16); }
  tileCache[key] = c; return c;
}
function mkApi(g, R) {
  const a = {
    g, R,
    px(x, y, col) { g.fillStyle = col; g.fillRect(x | 0, y | 0, 1, 1); },
    r(x, y, w, h, col) { g.fillStyle = col; g.fillRect(x, y, w, h); },
    fill(col) { g.fillStyle = col; g.fillRect(0, 0, 16, 16); },
    speck(n, cols, x0 = 0, y0 = 0, w = 16, h = 16) { for (let i = 0; i < n; i++) { g.fillStyle = cols[Math.floor(R() * cols.length)]; g.fillRect(x0 + Math.floor(R() * w), y0 + Math.floor(R() * h), 1, 1); } },
    circ(cx, cy, rad, col) { g.fillStyle = col; for (let y = -rad; y <= rad; y++) for (let x = -rad; x <= rad; x++) if (x * x + y * y <= rad * rad + rad * 0.6) g.fillRect(cx + x, cy + y, 1, 1); },
    ell(cx, cy, rx, ry, col) { g.fillStyle = col; for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1.05) g.fillRect(cx + x, cy + y, 1, 1); },
  };
  return a;
}
// ---- ground ----
function grassBase(a, v) {
  a.fill('#5aa83c');
  a.speck(22, ['#4c9634', '#4c9634', '#68b846']);
  for (let i = 0; i < 4; i++) { const x = Math.floor(a.R() * 14) + 1, y = Math.floor(a.R() * 13) + 2; a.px(x, y, '#3f8a2e'); a.px(x - 1, y - 1, '#3f8a2e'); a.px(x + 1, y - 1, '#3f8a2e'); }
  if (v === 3) { a.px(5, 6, '#fff'); a.px(11, 11, '#ffe066'); }
}
T_('.', { draw: (a, v) => grassBase(a, v) });
T_(',', { draw: (a, v) => { grassBase(a, v); for (let i = 0; i < 7; i++) { const x = Math.floor(a.R() * 15), y = Math.floor(a.R() * 10) + 4; a.r(x, y, 1, 3, '#3a7e2a'); a.px(x, y - 1, '#7ccc52'); a.px(x + 1, y + 1, '#3a7e2a'); } } });
T_('"', { draw: (a, v) => { grassBase(a, 0); const cs = [['#ff6a7a', '#ffe066'], ['#ffffff', '#ffd040'], ['#ffa0e0', '#fff'], ['#7ab0ff', '#fff']]; for (let i = 0; i < 4; i++) { const x = 2 + Math.floor(a.R() * 12), y = 2 + Math.floor(a.R() * 12); const c = cs[(i + v) % 4]; a.px(x - 1, y, c[0]); a.px(x + 1, y, c[0]); a.px(x, y - 1, c[0]); a.px(x, y + 1, c[0]); a.px(x, y, c[1]); } } });
T_('=', { draw: (a, v) => { a.fill('#c8a068'); a.speck(26, ['#b48c56', '#d8b47c', '#b48c56']); for (let i = 0; i < 3; i++) { const x = Math.floor(a.R() * 14), y = Math.floor(a.R() * 14); a.r(x, y, 2, 1, '#9a7448'); a.px(x, y - 1, '#e4c494'); } } });
T_('s', { draw: (a, v) => { a.fill('#e6edf6'); a.speck(18, ['#d0dbe9', '#d0dbe9', '#ffffff']); if (v === 2) { a.r(4, 9, 3, 1, '#c8d4e4'); a.r(5, 8, 2, 1, '#fff'); } } });
T_('p', { draw: (a, v) => { a.fill('#d2dae6'); a.speck(20, ['#c0cad8', '#e2e8f0']); a.ell(4, 5, 1, 2, '#b4bfd0'); a.ell(11, 11, 1, 2, '#b4bfd0'); } });
T_('i', { draw: (a, v) => { a.fill('#a6d6f0'); a.speck(10, ['#94c8e8', '#bfe4f8']); for (let k = 0; k < 4; k++) a.px(3 + k + v * 2, 10 - k, '#e6f6ff'); a.px(12, 3, '#fff'); a.r(1, 14, 4, 1, '#88b8d8'); } });
T_('g', { draw: (a, v) => { a.fill('#4a3e3a'); a.speck(30, ['#3e3430', '#56484280', '#5a4c46']); for (let i = 0; i < 2; i++) { const x = 2 + Math.floor(a.R() * 12), y = 2 + Math.floor(a.R() * 12); a.r(x, y, 2, 2, '#62544c'); a.px(x, y, '#76665c'); a.r(x, y + 2, 2, 1, '#342a26'); } } });
T_('q', { draw: (a, v) => { a.fill('#8e8a86'); a.r(0, 7, 16, 1, '#6e6a66'); a.r(v % 2 ? 4 : 10, 0, 1, 7, '#6e6a66'); a.r(v % 2 ? 11 : 5, 8, 1, 8, '#6e6a66'); a.r(0, 0, 16, 1, '#a8a4a0'); a.r(0, 8, 16, 1, '#a8a4a0'); a.speck(10, ['#7e7a76', '#9e9a96']); } });
T_('e', { draw: (a, v) => { a.fill('#e6dfd2'); a.r(0, 0, 16, 1, '#cfc6b4'); a.r(0, 0, 1, 16, '#cfc6b4'); a.r(0, 8, 16, 1, '#d8d0c0'); a.r(8, 0, 1, 16, '#d8d0c0'); for (let k = 0; k < 5; k++) a.px(2 + k + v, 3 + k * (v % 2 ? 1 : 0.5), '#d2c8b6'); a.px(4, 12, '#fff'); a.px(12, 4, '#fff'); } });
T_('F', { draw: (a, v) => { a.fill('#4a5878'); for (let y = 0; y < 16; y += 8) for (let x = 0; x < 16; x += 8) { a.r(x, y, 8, 1, '#5e6e92'); a.r(x, y, 1, 8, '#5e6e92'); a.r(x, y + 7, 8, 1, '#38445e'); a.r(x + 7, y, 1, 8, '#38445e'); } a.speck(6, ['#56668a', '#405070']); if (v === 1) { a.px(3, 3, '#a8d8f8'); a.px(4, 4, '#a8d8f8'); } } });
T_('w', { draw: (a, v) => { a.fill('#a8784a'); for (let y = 0; y < 16; y += 4) { a.r(0, y + 3, 16, 1, '#7e5430'); a.r(0, y, 16, 1, '#b88a5a'); const sx = (y * 5 + v * 3) % 16; a.r(sx, y, 1, 3, '#7e5430'); } a.speck(6, ['#9a6c40']); } });
T_('m', { draw: (a, v) => { a.fill('#a82a3c'); a.r(0, 0, 16, 16, '#a82a3c'); a.r(0, 0, 2, 16, '#d8a040'); a.r(14, 0, 2, 16, '#d8a040'); a.r(2, 0, 1, 16, '#781a2a'); a.r(13, 0, 1, 16, '#781a2a'); for (let y = 2; y < 16; y += 6) { a.px(7, y, '#e8b050'); a.px(8, y + 1, '#e8b050'); a.px(6, y + 1, '#e8b050'); a.px(7, y + 2, '#e8b050'); } } });
T_('u', { draw: a => a.fill('#07040a'), solid: true });
// ---- water / lava ----
T_('~', { solid: true, anim: 2, draw: (a, v, f, fr) => { a.fill('#2f6cc0'); a.speck(8, ['#2a60b0', '#3a7ad0']); for (let i = 0; i < 4; i++) { const y = 2 + i * 4, x = ((i * 5 + fr * 3 + v * 2) % 14); a.r(x, y, 3, 1, '#6aa6ee'); a.px(x + 1, y - 1, '#a8d0ff'); } } });
T_('L', { solid: true, anim: 3, light: { r: 70, col: 'rgba(255,120,30,' }, draw: (a, v, f, fr) => { a.fill('#e0481a'); const R2 = srand(fr * 99 + v * 7 + 3); for (let i = 0; i < 6; i++) { const x = Math.floor(R2() * 14), y = Math.floor(R2() * 14); a.r(x, y, 3, 2, '#ffa42a'); a.px(x + 1, y, '#ffe680'); } for (let i = 0; i < 4; i++) { const x = Math.floor(R2() * 14), y = Math.floor(R2() * 14); a.r(x, y, 2, 1, '#8a1e10'); } } });
T_('B', { draw: a => { a.fill('#9a6a3a'); for (let x = 0; x < 16; x += 4) { a.r(x, 0, 1, 16, '#6e4422'); a.r(x + 1, 0, 1, 16, '#b8864e'); } a.r(0, 0, 16, 2, '#5a3618'); a.r(0, 14, 16, 2, '#5a3618'); a.r(0, 2, 16, 1, '#2a1a0a'); } });
// ---- walls (top / face) ----
T_('#', { solid: true, wall: 1, draw: (a, v, face) => {
  if (!face) { a.fill('#4a4a58'); a.speck(14, ['#40404e', '#565666']); a.r(0, 15, 16, 1, '#3a3a46'); return; }
  a.fill('#8a8a9a');
  for (let y = 0; y < 16; y += 4) { a.r(0, y + 3, 16, 1, '#5a5a6a'); const o = (y / 4) % 2 ? 4 : 0; for (let x = o; x < 16; x += 8) a.r(x, y, 1, 3, '#5a5a6a'); a.r(0, y, 16, 1, '#a2a2b2'); }
  a.speck(10, ['#7a7a8a', '#9898a8']); a.r(0, 14, 16, 2, '#4a4a56');
} });
T_('H', { solid: true, wall: 1, draw: (a, v, face) => {
  if (!face) { a.fill('#5a3a24'); a.r(0, 0, 16, 1, '#6e4a30'); a.r(0, 15, 16, 1, '#3e2614'); a.speck(8, ['#4e321e']); return; }
  a.fill('#c09060'); for (let x = 0; x < 16; x += 4) { a.r(x, 0, 1, 16, '#8a5c34'); a.r(x + 1, 0, 1, 16, '#d0a274'); }
  a.r(0, 0, 16, 2, '#6a4428'); a.r(0, 13, 16, 3, '#6a4428'); a.r(0, 13, 16, 1, '#8a5c34');
} });
T_('O', { solid: true, wall: 1, light: { r: 26, col: 'rgba(255,200,100,', soft: 1 }, draw: (a, v, face) => {
  TILES.H.draw(a, v, true);
  a.r(3, 3, 10, 9, '#4a2a14'); a.r(4, 4, 8, 7, '#ffe08a'); a.r(4, 4, 8, 2, '#fff2b8'); a.r(7, 4, 2, 7, '#4a2a14'); a.r(4, 7, 8, 1, '#4a2a14'); a.r(2, 12, 12, 1, '#8a5c34');
} });
T_('D', { draw: (a, v) => {
  TILES.H.draw(a, v, true);
  a.r(3, 2, 10, 14, '#3a2010'); a.r(4, 3, 8, 13, '#7a4420'); for (let x = 5; x < 12; x += 3) a.r(x, 3, 1, 13, '#5a3014'); a.r(4, 3, 8, 1, '#9a5c2c'); a.r(10, 9, 1, 2, '#ffd040');
} });
T_('R', { solid: true, roof: 1, draw: (a, v) => { a.fill('#b8402e'); for (let y = 0; y < 16; y += 4) { const o = (y / 4) % 2 ? 2 : 0; for (let x = -o; x < 16; x += 4) { a.r(x, y + 3, 4, 1, '#7a2418'); a.px(x + 3, y + 2, '#8a2c1e'); a.r(x, y, 3, 1, '#d4604a'); } } } });
T_('Q', { solid: true, roof: 1, draw: (a, v) => { a.fill('#3a5a9a'); for (let y = 0; y < 16; y += 4) { const o = (y / 4) % 2 ? 2 : 0; for (let x = -o; x < 16; x += 4) { a.r(x, y + 3, 4, 1, '#22386a'); a.px(x + 3, y + 2, '#2a4478'); a.r(x, y, 3, 1, '#5a80c0'); } } } });
T_('C', { solid: true, wall: 1, draw: (a, v, face) => {
  if (!face) { a.fill('#241c1a'); a.speck(20, ['#2e2422', '#1c1614', '#342a26']); return; }
  a.fill('#5a4a42');
  for (let i = 0; i < 6; i++) { const x = Math.floor(a.R() * 13), y = Math.floor(a.R() * 12); a.r(x, y, 4, 3, '#6e5c52'); a.r(x, y, 4, 1, '#84705e'); a.r(x, y + 3, 4, 1, '#3e322c'); }
  a.speck(16, ['#4a3c36', '#66544a']); a.r(0, 13, 16, 3, '#2e2420'); a.r(0, 13, 16, 1, '#3e322c');
} });
T_('j', { solid: true, wall: 1, anim: 2, light: { r: 90, col: 'rgba(255,150,60,' }, draw: (a, v, face, fr) => {
  TILES.C.draw(a, v, true); a.r(7, 8, 2, 5, '#5a3418'); a.r(6, 7, 4, 2, '#8a5a2a');
  a.r(6, 3 - fr, 4, 4 + fr, '#ff8a1a'); a.r(7, 2 - fr, 2, 3, '#ffd34d'); a.px(7, 5, '#fff7c0');
} });
T_('W', { solid: true, wall: 1, draw: (a, v, face) => {
  if (!face) { a.fill('#1e2436'); a.speck(12, ['#262e44', '#181c2a']); a.r(0, 15, 16, 1, '#141824'); return; }
  a.fill('#3a4664');
  for (let y = 0; y < 16; y += 5) { a.r(0, y + 4, 16, 1, '#232a40'); const o = (y / 5) % 2 ? 5 : 0; for (let x = o; x < 16; x += 10) a.r(x, y, 1, 4, '#232a40'); a.r(0, y, 16, 1, '#4e5c80'); }
  a.speck(6, ['#9ad0f0', '#6a7ca0']); a.r(0, 14, 16, 2, '#1e2436');
} });
T_('J', { solid: true, wall: 1, anim: 2, light: { r: 90, col: 'rgba(110,190,255,' }, draw: (a, v, face, fr) => {
  TILES.W.draw(a, v, true); a.r(7, 8, 2, 5, '#2a3048'); a.r(6, 7, 4, 2, '#5a6a90');
  a.r(6, 3 - fr, 4, 4 + fr, '#4aa0ff'); a.r(7, 2 - fr, 2, 3, '#bfe8ff'); a.px(7, 5, '#fff');
} });
T_('I', { solid: true, wall: 1, draw: (a, v, face) => {
  if (!face) { a.fill('#8cc8ec'); a.speck(8, ['#a8dcf8', '#78b4e0']); a.r(0, 15, 16, 1, '#5a98d0'); return; }
  a.fill('#5a9ad2'); for (let i = 0; i < 4; i++) { const x = 1 + i * 4; a.r(x, 1, 1, 12, '#86c0ec'); a.px(x + 1, 2 + i, '#d6f0ff'); }
  a.r(0, 0, 16, 1, '#bfe6ff'); a.r(0, 13, 16, 3, '#3a6aa8');
} });
// ---- overlays (drawn on map ground) ----
T_('T', { solid: true, over: 1, draw: (a, v) => {
  a.ell(8, 14, 6, 2, 'rgba(0,40,0,0.35)');
  a.r(7, 10, 2, 5, '#6b4426'); a.px(8, 10, '#4a2e18'); a.px(7, 14, '#4a2e18');
  a.circ(8, 7, 6, '#23602a'); a.circ(7, 6, 5, '#2f7a2e'); a.circ(6, 5, 3, '#48a03e');
  a.px(5, 3, '#6cc050'); a.px(4, 5, '#6cc050'); a.px(9, 4, '#6cc050'); a.px(10, 8, '#3a8a34'); a.px(3, 8, '#1d5222'); a.px(12, 9, '#1d5222');
} });
T_('P', { solid: true, over: 1, draw: (a, v) => {
  a.ell(8, 14, 5, 2, 'rgba(40,60,90,0.3)'); a.r(7, 12, 2, 4, '#5a3a22');
  const L = [[1, 4, 5], [4, 6, 9], [7, 7, 12]];
  for (const [y0, hw, y1] of L) for (let y = y0; y <= y1; y++) { const w = Math.round(1 + (hw - 1) * (y - y0) / (y1 - y0)); a.r(8 - w, y, w * 2, 1, '#1f5a3a'); a.px(8 - w, y, '#2a7048'); }
  a.r(7, 0, 2, 2, '#1f5a3a'); a.r(7, 0, 2, 1, '#fff');
  a.r(5, 4, 3, 1, '#fff'); a.r(9, 5, 2, 1, '#e8f0ff'); a.r(3, 9, 4, 1, '#fff'); a.r(10, 9, 3, 1, '#e8f0ff'); a.r(2, 12, 3, 1, '#fff'); a.r(11, 12, 3, 1, '#fff');
} });
T_('r', { solid: true, over: 1, draw: a => { a.ell(8, 13, 6, 2, 'rgba(0,0,0,0.3)'); a.ell(8, 9, 6, 5, '#6e6a72'); a.ell(7, 8, 5, 4, '#8a8690'); a.r(5, 6, 3, 1, '#aaa6b0'); a.px(10, 11, '#56525a'); a.px(4, 10, '#56525a'); } });
T_('f', { solid: true, over: 1, draw: a => { a.r(0, 6, 16, 2, '#a87848'); a.r(0, 10, 16, 2, '#a87848'); a.r(0, 6, 16, 1, '#c89a68'); a.r(1, 3, 2, 11, '#8a5a30'); a.r(13, 3, 2, 11, '#8a5a30'); a.r(1, 3, 2, 1, '#c89a68'); a.r(13, 3, 2, 1, '#c89a68'); a.r(0, 14, 16, 1, 'rgba(0,0,0,0.2)'); } });
T_('S', { solid: true, over: 1, draw: a => { a.r(7, 8, 2, 7, '#6a4426'); a.r(2, 3, 12, 7, '#4a2a14'); a.r(3, 4, 10, 5, '#c8945a'); a.r(4, 5, 7, 1, '#7a4a24'); a.r(4, 7, 5, 1, '#7a4a24'); a.r(3, 4, 10, 1, '#e0b07a'); } });
T_('U', { solid: true, over: 1, draw: a => { a.ell(8, 14, 5, 1, 'rgba(0,0,0,0.3)'); a.r(3, 3, 10, 11, '#8a5a2e'); a.r(2, 5, 12, 7, '#8a5a2e'); a.r(4, 3, 3, 11, '#a8743e'); a.r(2, 5, 12, 1, '#4a4a4a'); a.r(2, 10, 12, 1, '#4a4a4a'); a.r(3, 2, 10, 2, '#6a4422'); a.r(4, 2, 8, 1, '#5a3418'); } });
T_('K', { solid: true, over: 1, draw: a => { a.r(0, 3, 16, 8, '#8a5a2a'); a.r(0, 3, 16, 2, '#b07a44'); a.r(0, 11, 16, 2, '#5a3a1a'); a.r(1, 13, 2, 3, '#5a3a1a'); a.r(13, 13, 2, 3, '#5a3a1a'); a.speck(4, ['#7a4c22']); } });
T_('Y', { solid: true, draw: a => { a.fill('#5a3418'); a.r(1, 1, 14, 14, '#3a2010'); const cs = ['#c83a3a', '#3a7ac8', '#3aa85a', '#d8a040', '#8a4ac8', '#e8e0d0']; for (const y of [1, 8]) { let x = 1; while (x < 14) { const w = 1 + Math.floor(a.R() * 2); const c = cs[Math.floor(a.R() * cs.length)]; a.r(x, y + 1, w, 5, c); a.px(x, y + 1, shade(c, 0.3)); x += w + (a.R() < 0.2 ? 1 : 0); } a.r(1, y + 6, 14, 1, '#6a4422'); } } });
T_('Z', { solid: true, over: 1, draw: a => { a.r(1, 0, 14, 16, '#6a4422'); a.r(2, 1, 12, 4, '#f4f0e8'); a.r(2, 4, 12, 1, '#c8c0b0'); a.r(2, 5, 12, 10, '#c8463a'); a.r(2, 5, 12, 1, '#e86a5a'); for (let y = 7; y < 15; y += 3) a.r(2, y, 12, 1, '#a8342a'); } });
T_('l', { solid: true, over: 1, light: { r: 60, col: 'rgba(255,200,110,' }, draw: a => { a.ell(8, 14, 3, 1, 'rgba(0,0,0,0.3)'); a.r(7, 5, 2, 10, '#3a3a44'); a.r(6, 14, 4, 1, '#3a3a44'); a.r(5, 1, 6, 5, '#2a2a34'); a.r(6, 2, 4, 3, '#ffe08a'); a.px(7, 2, '#fff'); } });
T_('y', { solid: true, over: 1, anim: 3, light: { r: 110, col: 'rgba(255,150,60,' }, draw: (a, v, f, fr) => {
  a.ell(8, 12, 6, 3, '#6a6a70'); a.ell(8, 12, 4, 2, '#2a2020'); a.r(4, 11, 8, 2, '#6a4422'); a.r(6, 10, 4, 4, '#7a4c26');
  const h = [6, 8, 7][fr]; a.r(5, 11 - h, 6, h, '#ff7a1a'); a.r(6, 12 - h - 1, 4, h, '#ffb02e'); a.r(7, 11 - h + 1, 2, h - 2, '#ffe680'); a.px(fr % 2 ? 6 : 9, 10 - h, '#ff7a1a');
} });
T_('N', { solid: true, over: 1, draw: a => { for (let y = 2; y < 15; y++) { const w = Math.round((y - 1) * 0.55); a.r(8 - w, y, w * 2, 1, '#c8a878'); a.px(8 - w, y, '#e0c498'); a.px(7 + w, y, '#a8885a'); } a.r(6, 9, 4, 6, '#3a2a1a'); a.r(7, 0, 2, 3, '#6a4426'); } });
T_('X', { solid: true, over: 1, light: { r: 40, col: 'rgba(160,120,255,', soft: 1 }, draw: a => { const C = (x, y, h, c1, c2) => { for (let i = 0; i < h; i++) a.r(x, y + i, 3, 1, c1); a.px(x + 1, y - 1, c1); a.r(x, y, 1, h, c2); }; a.ell(8, 14, 6, 2, 'rgba(0,0,0,0.35)'); C(2, 8, 6, '#7a5ae0', '#d0c0ff'); C(6, 3, 11, '#9a7af0', '#e8e0ff'); C(10, 6, 8, '#6a4ad0', '#c0b0ff'); C(12, 10, 4, '#8a6ae8', '#e0d8ff'); } });
T_('E', { solid: true, over: 1, draw: a => { a.r(3, 0, 10, 16, '#e8e2d6'); a.r(3, 0, 2, 16, '#fffaf0'); a.r(11, 0, 2, 16, '#b8b0a0'); for (let x = 5; x < 11; x += 2) a.r(x, 2, 1, 12, '#d0c8b8'); a.r(2, 0, 12, 2, '#d8d0c0'); a.r(2, 14, 12, 2, '#c8c0b0'); } });
T_('A', { solid: true, over: 1, draw: a => { a.ell(8, 14, 6, 2, 'rgba(0,0,0,0.3)'); a.r(3, 9, 10, 6, '#7a7a86'); a.r(3, 9, 10, 1, '#a8a8b4'); a.r(5, 6, 6, 3, '#5a5a66'); a.r(2, 4, 12, 3, '#9a8a6a'); a.r(2, 4, 12, 1, '#c8b88a'); a.r(4, 5, 8, 1, '#2a2020'); a.r(6, 11, 4, 2, '#ffd34d'); } });
T_('V', { draw: a => { a.fill('#3a3a46'); for (let y = 0; y < 16; y += 4) { a.r(1, y, 14, 3, '#8a8a9a'); a.r(1, y, 14, 1, '#b0b0c0'); a.r(1, y + 3, 14, 1, '#2a2a34'); } } });
T_('M', { solid: true, draw: (a, v) => { a.fill('#7a6048'); a.speck(26, ['#6a5240', '#8a7056', '#5e4836']); for (let i = 0; i < 3; i++) { const x = Math.floor(a.R() * 12), y = Math.floor(a.R() * 12); a.r(x, y, 5, 1, '#9a7e60'); a.r(x + 1, y + 1, 3, 2, '#86684e'); a.r(x, y + 3, 5, 1, '#4e3a2a'); } } });
T_('n', { draw: (a, v) => { TILES.M.draw(a, v); a.r(3, 4, 10, 12, '#4e3a2a'); a.r(4, 3, 8, 13, '#4e3a2a'); a.r(4, 5, 8, 11, '#0a0606'); a.r(5, 4, 6, 1, '#0a0606'); a.r(3, 4, 1, 12, '#9a7e60'); } });
T_('G', { solid: true, over: 1, draw: a => { a.ell(8, 14, 5, 2, 'rgba(0,0,0,0.3)'); a.r(4, 3, 8, 11, '#8a8a96'); a.r(5, 2, 6, 1, '#8a8a96'); a.r(4, 3, 2, 11, '#a8a8b4'); a.r(7, 5, 2, 6, '#5a5a66'); a.r(5, 7, 6, 2, '#5a5a66'); } });
// solid flags for walls already; misc
T_('+', { draw: (a, v) => { TILES.g.draw(a, v); }, solid: true }); // invisible cave block
