// ===================== 「바람 부는 다리」 (2026-12-25, IDEAS 109차-1) =====================
// A gap in the plains with a long plank bridge over it. The flags lift first, then the gust comes. Standing still holds, walking is slowed or hurried, and whoever is in the air is carried off; a roll goes under it.
// Three stretches: the wind in the face (jump between gusts), the wind at the back (gaps too wide for any jump but one with the gust), and one that turns every time. A fall costs what a fall always costs
// and starts again from the last firm footing, in a calm. Both ends lead back to the same hill on the plains.
// New flags only: galeTip, and the chests' own chest_gb1, chest_gb2.
const GALE = { map: 'galebridge', y: 14, calm: 2.2, warn: 0.8, blow: 1.8, walk: 80, air: 235, parts: [[14, -1], [50, 1], [83, 0]], flags: [[11, 14], [27, 14], [47, 14], [65, 14], [81.5, 12], [103, 14]], t: 0, st: 0, n: 0, y1: 0, safe: null };
EQUIP.galecloak = { slot: 'acc', name: '바람막이 망토', def: 4, spd: 5, price: 0, uniq: ['맞아도 반만 밀려난다'] };
defProp('gale_gate', 40, 48, (R) => { R(3, 4, 5, 44, '#6e4630'); R(3, 4, 2, 44, '#94663e'); R(32, 4, 5, 44, '#6e4630'); R(32, 4, 2, 44, '#94663e'); R(0, 6, 40, 5, '#4a2e22'); R(0, 6, 40, 2, '#94663e'); R(8, 22, 24, 2, '#bf9058'); R(8, 36, 24, 2, '#bf9058'); R(16, 11, 3, 9, '#c63a34'); R(19, 11, 4, 6, '#8e2230'); }, { scale: 2 });
MAPS.galebridge = {
  name: '바람골 흔들다리', theme: 'plains', bg: 'plains', music: 'field', lv: [3, 6], noSwarm: 1, noDecor: 0,
  rows: level(112, 24, A => {
    const g = GALE.y; A.ground(0, 13, g); A.plat(14, 20, g); A.plat(24, 27, g); A.fill(28, g, 31, 23, '#'); A.fill(30, g - 2, 30, g - 1, '#'); A.plat(32, 36, g); A.plat(40, 42, g); A.fill(46, g, 50, 23, '#'); // the wind in the face
    A.plat(51, 55, g); A.fill(64, g, 67, 23, '#'); A.plat(68, 69, g); A.plat(74, 76, g - 4); A.fill(79, g, 83, 23, '#'); A.fill(81, g - 2, 81, g - 1, '#'); // at the back
    A.plat(84, 87, g); A.plat(91, 93, g); A.plat(98, 100, g); A.ground(101, 111, g); // and turning
    A.put(4, g - 1, 'D'); A.put(8, g - 1, '!'); A.put(75, g - 5, 'C'); A.put(105, g - 1, 'E'); A.put(108, g - 1, 'U');
  }),
  mons: {}, props: [],
  legend: { 'D': DOOR('plains', 'galeIn', { sp: 'D', prop: 'gale_gate' }), 'U': DOOR('plains', 'galeIn', { sp: 'U', prop: 'gale_gate' }), 'C': CHEST('gb1', 'gold', 400), 'E': CHEST('gb2', 'galecloak'),
    '!': SIGN('「깃발이 눕거든 멈춰 서라. 뛰어 있으면 날려 간다. 등 뒤에서 불거든 그때 뛰어라. — 다리지기」') },
  thinAt: (x, y) => y === GALE.y, thinDraw: (tx, ty, X, Y) => galePlank(tx, X, Y),
  onEnter: async () => { GALE.t = 0; GALE.st = 0; GALE.n = 0; GALE.y1 = 0; GALE.safe = null; if (!P.flags.galeTip) { P.flags.galeTip = 1; toast('깃발이 누우면 바람이 온다. 멈춰 서면 버틴다', UI.accent); } },
};
MAP_DIFF.galebridge = MAP_DIFF.plains; NODE_OF.galebridge = 'plains';
MAPS.plains.legend['㉶'] = { e: { type: 'door', to: ['galebridge', 'D'], sp: 'galeIn', prop: 'gale_gate', r: 40 } }; patchCell('plains', 111, 9, '㉶');
GALE.maps = { galebridge: { y: GALE.y, parts: GALE.parts, flags: GALE.flags } }; // other maps may have this wind too (11zyzh): their stretches, their flags, and end: no push east of it
const galeC = () => GALE.maps[World.id], galeOn = () => galeC() && World.hero && !World.arena;
function galeDir(x) { const L = (galeC() || GALE.maps.galebridge).parts; let d = L[0][1]; for (const [a, b] of L) if (x >= a * TS) d = b; return d || (GALE.n % 2 ? 1 : -1); }
function galeShift(h, dx) { // sideways without going into rock
  const nx = h.x + dx, tx = Math.floor((dx > 0 ? nx + h.w : nx) / TS); for (let ty = Math.floor((h.y + 2) / TS); ty <= Math.floor((h.y + h.h - 2) / TS); ty++) if (solidT(tx, ty)) return; h.x = clamp(nx, 0, World.w * TS - h.w);
}
function galeStep(h, dt) {
  GALE.t += dt; const L = [GALE.calm, GALE.warn, GALE.blow]; if (GALE.t >= L[GALE.st]) { GALE.t = 0; GALE.st = (GALE.st + 1) % 3; if (GALE.st === 0) GALE.n++; if (GALE.st === 1) Snd.noise(0.8, 0.05, 420, 0, 3, 700); if (GALE.st === 2) Snd.noise(1.8, 0.14, 700, 0, 2, 1400); }
  const d = galeDir(heroCX()), f = Math.floor((h.y + h.h + 4) / TS), firm = x => { const c = World.tileAt(Math.floor(x / TS), f); return c === '#' || c === '='; };
  if (h.onGround && firm(heroCX() - 40) && firm(heroCX() + 40)) GALE.safe = [h.x, h.y]; if (GALE.safe) h.safe = GALE.safe.slice();
  if (GALE.st !== 2 || galeC().end && heroCX() > galeC().end * TS) return;
  if (Math.random() < dt * 60) emit(heroCX() - d * rnd(100, 620), h.y + rnd(-260, 200), 1, { cols: ['#fffaf0', '#d4cede', '#8cae52'], ang: d > 0 ? 0 : Math.PI, spread: 0.12, smin: 620, smax: 900, size: 4, lmin: 0.4, lmax: 0.8, layer: 1 });
  if (h.dead || h.roll || h.dash || h.climb || h.hurtT > 0.3) return; const walk = Input.held.left || Input.held.right; if (h.onGround && !walk) return;
  galeShift(h, d * (h.onGround ? GALE.walk : GALE.air) * Math.min(1, GALE.t * 5) * dt);
}
{
  const hu = heroUpdate; heroUpdate = function (h, dt) { const r = hu.apply(this, arguments); if (h === World.hero && galeOn() && !World.busy) { if (h.y < GALE.y1 - 120) { GALE.st = 0; GALE.t = 0; } galeStep(h, dt); GALE.y1 = h.y; } return r; }; // put back after a fall: a calm to begin with
  const hh = hurtHero; hurtHero = function () { const h = World.hero, k = h && h.kb, r = hh.apply(this, arguments); if (h && h.kb > (k || 0) && P.eq.acc === 'galecloak') h.vx *= 0.5; return r; };
  const dh = drawHits; drawHits = function (cx, cy, back) { if (back && galeOn()) for (const [x, y] of galeC().flags) galeFlag(R2(x * TS - cx), R2(y * TS - cy), galeDir(x * TS)); return dh.apply(this, arguments); };
}
function galeFlag(X, Y, d) {
  if (X < -80 || X > W + 80) return; const k = GALE.st === 0 ? 1.4 - Math.max(0, 1 - GALE.t * 3) * 1.3 : GALE.st === 1 ? 1.4 - Math.min(1, GALE.t / 0.35) * 0.9 : 0.1, wv = GALE.st === 2 ? 5 : GALE.st === 1 ? 3 : 1, sp = GALE.st === 2 ? 22 : 7;
  ctx.fillStyle = '#4a2e22'; ctx.fillRect(X - 3, Y - 108, 6, 108); ctx.fillStyle = '#94663e'; ctx.fillRect(X - 3, Y - 108, 2, 108); ctx.fillStyle = '#ffe070'; ctx.fillRect(X - 4, Y - 112, 8, 4);
  let x = X + (d > 0 ? 3 : -7), y = Y - 104; for (let i = 0; i < 12; i++) { const w = Math.round(Math.sin(gameTime * sp - i * 0.8) * wv * i / 12 / 2) * 2, hh = 26 - i; ctx.fillStyle = i % 5 === 3 ? '#8e2230' : '#c63a34'; ctx.fillRect(R2(x), R2(y + w), 5, R2(hh)); ctx.fillStyle = '#ef6a3a'; ctx.fillRect(R2(x), R2(y + w), 5, 2); x += d * 4 * Math.cos(k); y += 4 * Math.sin(k); }
}
function galePlank(tx, X, Y) {
  X = R2(X); Y = R2(Y); const R = (a, b, c, d, k) => { ctx.fillStyle = k; ctx.fillRect(X + a, Y + b, c, d); }, sw = GALE.st === 2 ? Math.round(Math.sin(gameTime * 9 + tx)) * 2 : 0;
  const gy = (galeC() || GALE).y, eL = World.tileAt(tx - 1, gy) === '.', eR = World.tileAt(tx + 1, gy) === '.';
  R(0, 12, 32, 3, '#4a2e22'); for (let i = 0; i < 2; i++) { const a = i * 16; R(a + 1, 0, 14, 12, '#6e4630'); R(a + 1, 0, 14, 3, '#bf9058'); R(a + 1, 3, 14, 2, '#94663e'); R(a + 1, 10, 14, 2, '#4a2e22'); if ((tx + i) % 3 === 0) R(a + 5, 5, 6, 2, '#4a2e22'); }
  R(0, -34 + sw, 32, 3, '#bf9058'); R(0, -31 + sw, 32, 1, '#6e4630'); if (tx % 2 === 0 || eL || eR) { const a = eR ? 26 : 2; R(a, -38 + sw, 4, 38 - sw, '#6e4630'); R(a, -38 + sw, 2, 38 - sw, '#94663e'); }
  if (eL || eR) R(eL ? 2 : 26, 15, 4, 22, '#bf9058'); // a rope end where planks are gone
}
window.tGale = { S: GALE, dir: galeDir }; // tests only
