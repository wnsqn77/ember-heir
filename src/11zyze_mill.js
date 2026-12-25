// ===================== 「풍차 안」 (2026-12-25, IDEAS 112차-1) =====================
// The mill beside the plank bridge can be entered. Its lifts, its cross beam and its great wheel only move while the wind blows: the works creak first, then turn for a while, then stand where they are.
// So the climb is: get on, wait for the wind, get off in time. Nothing hurts here and a fall only costs height. At the top a chest. The way down is the same shaft.
// Moving boards are the first of their kind here: one-way boards the hero lands on in physStep and is carried by; they never push and never crush (their ways are kept clear of rock).
// New flags only: millTip, and the chest's own chest_ml1.
const MIL = { map: 'millinside', calm: 1.5, warn: 0.6, blow: 3.2, t: 0, st: 0, w: 0, a: 0, on: null, B: [], fast: 0, speed: 1,
  // [kind, x (left tile), y (top row), to x, to y, tiles a second, starts at 0..1]
  lifts: [[21, 40, 21, 31, 3.4, 0], [11, 31, 11, 23, 3.2, 0.5], [11, 22, 18, 22, 3, 0]], wheel: [16.5, 14, 5, 4, 0.8], bw: 96 };
EQUIP.cogbelt = { slot: 'acc', name: '톱니 허리띠', spd: 6, def: 3, price: 0, uniq: ['구른 뒤 조금 더 빨리 다시 구른다'] };
defProp('mill_back', 384, 688, (R, g, w, h) => { // the inside of the tower: boards over stone, beams across
  R(0, 0, w, h, '#2a1a18'); for (let y = 0; y < h; y += 12) for (let x = (y / 12 % 2) * 24 - 24; x < w; x += 48) { const c = ['#342a48', '#2a1a18', '#342a48', '#1e1830'][((x / 24 * 5 + y / 12 * 3) % 4 + 4) % 4]; R(x + 1, y + 1, 46, 10, c); R(x + 1, y + 1, 46, 1, '#4e4264'); }
  for (let y = 40; y < h; y += 128) { R(0, y, w, 10, '#4a2e22'); R(0, y, w, 2, '#6e4630'); R(0, y + 9, w, 1, '#0d0a14'); } for (const x of [0, 128, 256, w - 10]) { R(x, 0, 10, h, '#4a2e22'); R(x, 0, 2, h, '#6e4630'); R(x + 9, 0, 1, h, '#0d0a14'); }
  for (const y of [90, 300, 520]) { R(196, y, 30, 40, '#4a2e22'); R(200, y + 4, 22, 32, '#4a7eb6'); R(200, y + 4, 22, 8, '#82b6e2'); R(210, y + 4, 2, 32, '#4a2e22'); R(200, y + 18, 22, 2, '#4a2e22'); }
}, { scale: 2, outline: false });
defProp('mill_way', 22, 32, (R) => { R(0, 4, 22, 28, '#2a1a18'); R(3, 1, 16, 4, '#2a1a18'); R(3, 6, 16, 26, '#0d0a14'); R(5, 3, 12, 4, '#0d0a14'); R(1, 6, 2, 26, '#6e4630'); R(19, 6, 2, 26, '#6e4630'); R(13, 18, 2, 3, '#ffa630'); }, { scale: 2 });
MAPS.millinside = {
  name: '바람골 풍차 안', theme: 'temple', bg: 'temple', music: 'field', lv: [3, 6], noSwarm: 1, noDecor: 1, dark: 0.18, darkCol: '20,12,8',
  rows: level(34, 46, A => {
    A.fill(0, 0, 33, 0, '#'); A.fill(0, 0, 4, 45, '#'); A.fill(29, 0, 33, 45, '#'); A.ground(5, 28, 42);
    A.plat(15, 19, 32); A.plat(5, 9, 23); A.plat(23, 28, 22); A.plat(23, 28, 9); A.ladder(26, 5, 8); A.plat(5, 28, 4); A.put(26, 4, 'H');
    A.put(7, 41, 'D'); A.put(10, 41, '!'); A.put(9, 3, 'C');
  }),
  mons: {}, props: [['mill_back', 16.5, 42], ['glamp', 13, 41], ['glamp', 6, 22], ['glamp', 27, 21], ['glamp', 14, 3], ['gbarrel', 27, 41]],
  legend: { 'D': DOOR('galebridge', 'millIn', { sp: 'D', prop: 'mill_way' }), 'C': CHEST('ml1', 'cogbelt'), '!': SIGN('「바람이 불어야 톱니가 돈다. 삐걱 소리가 나거든 발판에 올라타라. 멎으면 그 자리에 선다. — 방앗간지기」') },
  onEnter: async () => { MIL.t = 0; MIL.st = 0; if (!P.flags.millTip) { P.flags.millTip = 1; toast('바람이 불 때만 발판이 움직인다', UI.accent); } },
};
MAP_DIFF.millinside = MAP_DIFF.plains; NODE_OF.millinside = 'plains'; BIGP_OFF.push('millinside');
MAPS.galebridge.legend['㉹'] = { e: { type: 'door', to: ['millinside', 'D'], sp: 'millIn', prop: 'mill_way', r: 40 } }; patchCell('galebridge', 48, 13, '㉹'); MAPS.galebridge.props = [['bp_windmill', 48, 13]]; // it stood there by itself before; now it is a place
OUTING.mill = { name: '바람골 풍차 안', on: ['plains'], hint: '흔들다리 가운데의 풍차에 문이 있다. 바람이 불 때만 발판이 움직인다.', done: () => P.flags.chest_ml1, door: 'galebridge' }; outIds.splice(1, 0, 'mill');
const millOn = () => World.id === MIL.map && World.hero && MIL.B.length > 0;
const rideL = () => millOn() ? MIL.B : World.id === HOI.map && World.hero && HOI.B.length ? HOI.B : null; // whatever boards the hero can stand on here; the hoist's (11zyzg) go by the same rules
function millPut(B) { // where a board is for its share of the way
  if (B.wh != null) { const [cx, cy, r, n] = MIL.wheel, a = MIL.a + B.wh / n * Math.PI * 2; B.x = cx * TS + 16 + Math.cos(a) * r * TS - B.w / 2; B.y = cy * TS + 16 + Math.sin(a) * r * TS; return; }
  const k = B.k < 1 ? B.k : 2 - B.k, [x0, y0, x1, y1] = B.L; B.x = (x0 + (x1 - x0) * k) * TS; B.y = (y0 + (y1 - y0) * k) * TS;
}
function millReset() {
  MIL.a = Math.PI / 4; MIL.w = 0; MIL.on = null; MIL.B = MIL.lifts.map(L => ({ L, k: L[5], v: L[4] / Math.hypot(L[2] - L[0], L[3] - L[1]), w: MIL.bw })); for (let i = 0; i < MIL.wheel[3]; i++) MIL.B.push({ wh: i, w: 84 }); MIL.B.forEach(millPut);
}
function millStep(h, dt) {
  MIL.t += dt; const L = [MIL.calm, MIL.warn, MIL.blow]; if (MIL.t >= L[MIL.st]) { MIL.t = 0; MIL.st = (MIL.st + 1) % 3; if (MIL.st === 1) { Snd.noise(0.5, 0.06, 300, 0, 3, 520); Snd.tone(110, 0.3, 'triangle', 0.05); } if (MIL.st === 2) Snd.noise(3, 0.06, 500, 0, 2, 900); if (MIL.st === 0) Snd.sfx('step'); }
  MIL.w = approach(MIL.w, MIL.st === 2 ? 1 : 0, dt * 3); if (MIL.w <= 0) return; const on = MIL.on, x0 = on && on.x, y0 = on && on.y;
  MIL.a += MIL.wheel[4] * MIL.w * dt; for (const B of MIL.B) { if (B.wh == null) B.k = (B.k + B.v * MIL.w * dt) % 2; millPut(B); }
  if (on && !h.climb && !h.dead) { galeShift(h, on.x - x0); const ny = h.y + on.y - y0; let free = 1; for (let tx = Math.floor((h.x + 2) / TS); tx <= Math.floor((h.x + h.w - 2) / TS); tx++) if (solidT(tx, Math.floor(ny / TS))) free = 0; if (free) h.y = ny; }
}
{
  const ld = World.load; World.load = function () { MIL.B = []; const r = ld.apply(this, arguments); if (this.id === MIL.map && this.m) millReset(); return r; };
  const ps = physStep; physStep = function (b, dt) {
    const L = b === World.hero && rideL(); if (!L) return ps.apply(this, arguments); const ob = b.y + b.h, r = ps.apply(this, arguments); MIL.on = null; if (b.onGround || b.climb || b.drop > 0 || b.vy < 0) return r;
    for (const p of L) if (b.x + b.w - 2 > p.x && b.x + 2 < p.x + p.w && ob <= p.y + 8 && b.y + b.h >= p.y) { b.y = p.y - b.h; b.vy = 0; b.onGround = true; MIL.on = p; break; } return r;
  };
  const hu = heroUpdate; heroUpdate = function (h, dt) {
    if (h === World.hero && !World.busy && rideL()) { if (millOn()) millStep(h, dt); else hoiStep(h, dt); if (MIL.on && Input.held.down && pr('jump')) { consume('jump'); h.drop = 0.25; MIL.on = null; } }
    const rl = h.roll, r = hu.apply(this, arguments); if (rl && !h.roll && P.eq.acc === 'cogbelt' && h === World.hero && h.rollCd > 0.3) h.rollCd = 0.3; return r;
  };
  const dh = drawHits; drawHits = function (cx, cy, back) { if (back && millOn()) millDraw(cx, cy); return dh.apply(this, arguments); };
}
function millGear(X, Y, r, a, n, c) { // built of blocks; turned by whole pixels
  const R = (x, y, s, k) => { ctx.fillStyle = k; ctx.fillRect(R2(X + x - s / 2), R2(Y + y - s / 2), s, s); };
  for (let i = 0; i < n; i++) { const b = a + i / n * Math.PI * 2; R(Math.cos(b) * (r + 6), Math.sin(b) * (r + 6), 14, c[0]); } for (let y = -r; y <= r; y += 4) { const w = R2(Math.sqrt(r * r - y * y)); ctx.fillStyle = c[0]; ctx.fillRect(R2(X - w), R2(Y + y), w * 2, 4); }
  for (let i = 0; i < 4; i++) { const b = a + i / 4 * Math.PI * 2; for (let q = r * 0.3; q < r * 0.8; q += 6) R(Math.cos(b) * q, Math.sin(b) * q, 8, c[1]); } R(0, 0, 16, c[2]); R(0, 0, 8, c[0]);
}
function millLine(x0, y0, x1, y1, s, c) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6); ctx.fillStyle = c; for (let i = 0; i <= n; i++) ctx.fillRect(R2(x0 + (x1 - x0) * i / n - s / 2), R2(y0 + (y1 - y0) * i / n - s / 2), s, s); }
function millDraw(cx, cy) {
  const [wx, wy, wr] = MIL.wheel, X = R2(wx * TS + 16 - cx), Y = R2(wy * TS + 16 - cy), C = ['#4a2e22', '#6e4630', '#94663e'], sh = MIL.st === 1 ? (Math.floor(gameTime * 24) % 2) * 2 : 0, a = MIL.a + sh * 0.01;
  millGear(R2(12.4 * TS - cx), R2(34.6 * TS - cy) + sh, 60, a * 1.3, 12, C); millGear(R2(15.6 * TS - cx), R2(37.2 * TS - cy) + sh, 38, -a * 2 + 0.2, 8, ['#342a48', '#6e6284', '#9a90aa']); millGear(R2(25.5 * TS - cx), R2(27 * TS - cy) + sh, 72, -a * 1.1, 14, C); millGear(R2(7.5 * TS - cx), R2(14 * TS - cy) + sh, 54, a * 1.6, 10, ['#342a48', '#6e6284', '#9a90aa']);
  for (const [x0, y0, x1, y1] of MIL.lifts) { const A = R2(x0 * TS + 48 - cx), B = R2(x1 * TS + 48 - cx), y = R2(Math.min(y0, y1) * TS - 70 - cy), z = R2(Math.max(y0, y1) * TS + 20 - cy); ctx.fillStyle = '#4e4264'; if (x0 === x1) for (let q = y; q < z; q += 12) ctx.fillRect(A - 2, q, 4, 8); else { ctx.fillStyle = '#4a2e22'; ctx.fillRect(A - 48, z - 78, B - A + 96, 8); ctx.fillStyle = '#6e4630'; ctx.fillRect(A - 48, z - 78, B - A + 96, 2); } }
  for (let i = 0; i < 24; i++) { const p = i / 24 * Math.PI * 2, q = (i + 1) / 24 * Math.PI * 2, r = wr * TS; millLine(X + Math.cos(p) * r, Y + Math.sin(p) * r, X + Math.cos(q) * r, Y + Math.sin(q) * r, 8, i % 2 ? '#4a2e22' : '#6e4630'); }
  for (const B of MIL.B) {
    const x = R2(B.x - cx), y = R2(B.y - cy) + (MIL.st === 1 && B !== MIL.on ? sh : 0), w = B.w, R = (p, q, c, d, k) => { ctx.fillStyle = k; ctx.fillRect(x + p, y + q, c, d); };
    if (B.wh != null) millLine(X, Y, x + w / 2, y, 8, '#4a2e22'); else if (B.L[0] !== B.L[2]) { for (const p of [10, w - 14]) R(p, -58, 4, 58, '#6e6284'); } else for (const p of [4, w - 8]) millLine(x + p + 2, y, x + w / 2, y - 40, 4, '#6e6284');
    R(0, 0, w, 14, '#2a1a18'); R(2, 2, w - 4, 10, '#6e4630'); R(2, 0, w - 4, 4, '#e6c48e'); R(2, 4, w - 4, 2, '#bf9058'); for (let p = 20; p < w - 6; p += 20) R(p, 4, 2, 8, '#4a2e22'); R(0, 0, 6, 14, '#9a90aa'); R(w - 6, 0, 6, 14, '#9a90aa'); R(2, 4, 2, 2, '#342a48'); R(w - 4, 4, 2, 2, '#342a48');
  }
  millGear(X, Y, 26, a, 8, C);
}
window.tMill = { S: MIL }; // tests only
