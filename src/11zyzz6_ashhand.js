// ===================== 「재 속의 손」 (2026-12-26, IDEAS 137차-3) =====================
// Heaps of ash lie along the burnt path. Most are only ash; in some something breathes: the heap rises and sinks. Come near on foot and fingers show, and a third of a second later a hand has him by the ankle.
// Held, he can strike but not walk, leap or roll; left and right by turns, or blows, shake it off. Then the thing climbs out. Leapt over in time, the hand closes on air. Struck first, it is dragged out dazed and drops what it held in its fist.
// Heaps lie differently on every visit. Nothing about them is kept but the count.
// New flags only: ahTip, ahN (dragged out).
const AHD = { map: 'ashpath', spots: [[7, 13], [18, 11], [27, 13], [41, 12], [46, 12], [66, 13], [73, 13], [27, 22], [33, 22], [45, 22], [56, 22], [63, 22], [74, 22]], hands: 5, near: 44, reach: 34, tell: 0.35, hold: 1.9, shake: 0.2, blow: 0.5, miss: 0.7, rest: 2.5, stun: 1.7, breath: 2.2, L: [] };
ENEMIES.ashhand = { name: '재 속의 구울', sp: ENEMIES.lavaslime.sp, art: 'slime', pal: 'slime_l', ai: 'walk', hp: 190, atk: 22, def: 8, spd: 70, exp: 34, gold: 14, fire: 0.8, drop: [['ore', 0.15]], aggro: 300 }; HORDE_NO.ashhand = 1;
const AHC = { o: '#0d0a14', d: '#4e4264', m: '#6e6284', l: '#9a90aa', h: '#d4cede' };
const AHO = ['...oo........', '..oho.oo.....', '..olo.oho....', '..omo.olo.oo.', '..omo.omo.oho', 'oo.omoomoomlo', 'oho.ommmomo..', 'omlo.ommmmo..', '.omloommmmo..', '..ommmmmmo...', '...ommmmmo...', '...oddmmo....', '....odmmo....', '....odmlo....', '....odmlo....', '....oddmo....', '....oddmo....', '....oddmo....'];
const AHG = ['..ooooooooo....', '.ohhhohhhhoo...', 'olmmmommmmolo..', 'olmmoommmoomlo.', '.oooooooooommo.', '.ohhhohhhommmo.', '..ommmommmmmo..', '...ooooommmo...', '.....oddmmo....', '.....oddmo.....', '.....oddmo.....', '.....oddmo.....'];
const ahOn = () => World.id === AHD.map && World.m && World.hero && !P.young && !P.tale && !P.raid && !escortOn() && !World.fight;
function ahLay() { // which heaps breathe this time
  AHD.L = AHD.spots.filter(([c, r]) => thfFirm(c, r) && !World.ents.some(e => World.vis(e) && Math.abs(e.x - (c * TS + 16)) < 56 && Math.abs(e.y - r * TS) < 40)).map(([c, r]) => ({ x: c * TS + 16, y: r * TS, hand: 0, st: 'rest', t: rnd(0, 2), cd: 0 }));
  const a = AHD.L.slice(); for (let i = 0; i < AHD.hands && a.length; i++) a.splice(Math.floor(Math.random() * a.length), 1)[0].hand = 1;
}
const ahPuff = (q, n, v = 220) => emit(q.x, q.y - 8, n, { cols: ['#9a90aa', '#6e6284', '#4e4264', '#d4cede'], ang: -Math.PI / 2, spread: 1.1, smin: 40, smax: v, grav: 420, size: 6, lmin: 0.4, lmax: 0.9, layer: 1 });
function ahOut(q, dazed) { // it comes up out of the heap
  AHD.L = AHD.L.filter(o => o !== q); ahPuff(q, 34, 300); shake(3); Snd.sfx('quake'); packRoom(); const m = spawnMon('ashhand', q.x, q.y, { respawn: false }); m.elite = null; m.packed = 1; m.ash = 1; m.angry = 4; m.face = Math.sign(heroCX() - q.x) || 1;
  if (!dazed) { m.spawnT = 0.5; return m; } m.spawnT = 0; m.stun = AHD.stun; m.ashT = m.feuDown = gameTime + AHD.stun; /* stars round its head: 11zyzz3 */ P.flags.ahN = (P.flags.ahN || 0) + 1; floatW(q.x, q.y - 100, '끌어냈다!', '#ffe070', 24);
  const k = Math.random(); if (k < 0.6) { const g = 40 + P.lv * 5; for (let i = 0; i < 4; i++) dropGold(q.x + rnd(-14, 14), q.y - 30, Math.ceil(g / 4)); } else dropItem(q.x, q.y - 30, k < 0.8 ? 'ore' : P.lv < 15 ? 'potion' : 'hipotion'); return m; // what it had in its fist
}
function ahBlow(q) { // a blow has met the heap
  if (q.st === 'hold') { q.left -= AHD.blow; ahPuff(q, 8); return; } if (q.hand) return ahOut(q, 1);
  AHD.L = AHD.L.filter(o => o !== q); ahPuff(q, 18); Snd.noise(0.15, 0.05, 700); if (Math.random() < 0.3) dropGold(q.x, q.y - 14, 4 + Math.floor(P.lv / 2));
}
const ahHeld = () => AHD.L.find(q => q.st === 'hold');
function ahStep(dt) {
  const h = World.hero, foot = h.y + h.h; for (const q of AHD.L.slice()) {
    q.t += dt; q.cd -= dt; for (const o of World.hits) { if (o.dead || o.noDmg || (o.delay && o.t < o.delay) || (o.ahS || (o.ahS = new Set())).has(q)) continue; if (ov(cbox(o), { x: q.x - 26, y: q.y - 52, w: 52, h: 52 })) { o.ahS.add(q); ahBlow(q); if (q.st !== 'hold') break; } }
    if (!q.hand || !AHD.L.includes(q)) continue; const d = Math.abs(heroCX() - q.x), by = Math.abs(foot - q.y) < 10 && h.onGround;
    if (q.st === 'rest') { if (Math.sin(q.t * Math.PI * 2 / AHD.breath) > 0.96 && Math.random() < 0.3) emit(q.x + rnd(-10, 10), q.y - 20, 1, { cols: ['#9a90aa', '#d4cede'], ang: -Math.PI / 2, spread: 0.5, smin: 10, smax: 40, grav: -10, size: 4, lmax: 0.8, layer: 1 });
      if (!P.flags.ahTip && d < 240 && Math.abs(foot - q.y) < 60) { P.flags.ahTip = 1; toast('재 더미가 숨을 쉰다. 먼저 치거나 뛰어넘자', UI.accent); }
      if (q.cd <= 0 && d < AHD.near && by && !h.dead && !h.roll && !(h.inv > 0) && !ahHeld()) { q.st = 'rise'; q.t = 0; ahPuff(q, 10, 140); Snd.noise(0.3, 0.07, 420); Snd.tone(82, 0.3, 'sawtooth', 0.04, 0, null, 110); } }
    else if (q.st === 'rise') { if (q.t > AHD.tell) { if (d < AHD.reach && by && !h.roll && !h.dash && !h.dead && !ahHeld()) { q.st = 'hold'; q.left = AHD.hold; q.hx = h.x; q.side = 0; h.vx = 0; Snd.sfx('hit'); hurtHero(R2(ENEMIES.ashhand.atk * 0.6), 'phys', { x: q.x - 11, y: q.y - 20, w: 22, h: 20, d: ENEMIES.ashhand }, {}); h.kb = 0; h.vx = h.vy = 0; h.inv = 0; /* he must be seen, not flicker, while held */ } else q.st = 'miss'; q.t = 0; } }
    else if (q.st === 'miss') { if (q.t > AHD.miss) { q.st = 'rest'; q.t = 0; q.cd = AHD.rest; } }
    else if (q.st === 'hold') { q.left -= dt; if (q.left <= 0 || h.dead || Math.abs(h.x - q.hx) > 60) { h.inv = Math.max(h.inv, 0.6); ahOut(q, 0); } }
  }
}
{
  const ld = World.load; World.load = function () { AHD.L = []; const r = ld.apply(this, arguments); ENEMIES.ashhand.sp = Object.assign({}, ENEMIES.lavaslime.sp); if (ahOn()) ahLay(); return r; }; // its new picture is put on at a load
  const up = World.update; World.update = function (dt) { if (AHD.L.length && this.hero && !this.busy) { if (ahOn()) ahStep(dt); else AHD.L = []; } return up.apply(this, arguments); }; // before the blows of this step are spent
  const hu = heroUpdate; heroUpdate = function (h, dt, control) {
    const q = h === World.hero && AHD.L.length && !World.busy ? ahHeld() : null; if (!q) return hu.apply(this, arguments); const I = Input, L = I.held.left, R = I.held.right;
    for (const [k, s] of [['left', -1], ['right', 1], ['jump', 0], ['roll', 0]]) if (I.pressed[k]) { if (s ? q.side !== s : 1) { q.left -= s ? AHD.shake : AHD.shake / 2; ahPuff(q, 4, 120); } if (s) { q.side = s; h.face = s; } }
    I.pressed.jump = I.pressed.roll = 0; I.held.left = I.held.right = false; h.kb = 0; try { return hu.apply(this, arguments); } finally { I.held.left = L; I.held.right = R; h.x = q.hx + (q.left * 30 % 2 > 1 && (L || R) ? (R ? 1 : -1) : 0); h.vx = 0; }
  };
  const mu = monUpdate; monUpdate = function (m) { if (m.ashT > gameTime) m.stun = Math.max(m.stun || 0, m.ashT - gameTime); return mu.apply(this, arguments); }; // the push of a blow would cut the daze short
  const art = (A, X, Y, rows) => { for (let r = 0; r < Math.min(A.length, rows); r++) for (let i = 0; i < A[r].length; i++) { const c = AHC[A[r][i]]; if (c) pxRect(X + i * 2, Y - rows * 2 + r * 2, 2, 2, c); } };
  const dh = drawHits; drawHits = function (cx, cy, back) {
    if (World.id === AHD.map) for (const q of AHD.L) {
      const X = R2(q.x - cx), Y = R2(q.y - cy); if (X < -60 || X > W + 60) continue; const up = q.st === 'rise' ? Math.min(1, q.t / AHD.tell) : 0;
      if (back) { const b = q.hand ? (q.st === 'rest' ? [0, 2, 4, 6][clamp(Math.floor((Math.sin(q.t * Math.PI * 2 / AHD.breath) + 1) * 2), 0, 3)] : 6) : 0; if (IMG.ash_hand && (q.st === 'miss' || up)) { const k = q.st === 'miss' ? (q.t < 0.35 ? 2 + Math.floor(q.t * 12) % 2 : q.t < 0.5 ? 1 : 0) : up < 0.35 ? 0 : up < 0.7 ? 1 : 2; cellF('ash_hand', k, X, Y - 6, 2); } else if (q.st === 'miss') art(AHO, X - 13 + (q.t < 0.35 ? R2(Math.sin(q.t * 30)) * 2 : 0), Y - 8, Math.max(2, Math.round(18 * (q.t < 0.4 ? 1 : 1 - (q.t - 0.4) / (AHD.miss - 0.4))))); else if (up) art(AHO, X - 13, Y - 10, Math.max(2, Math.round(10 * up)));
        if (IMG.ash_heap) { cellF('ash_heap', q.hand ? (q.st === 'rest' ? [0, 1, 1, 2][b / 2] : 2) : 0, X, Y + 2, 2); continue; }
        if (b) { pxRect(X - 26, Y - b, 52, b, '#342a48'); pxRect(X - 22, Y - b, 44, 2, '#4e4264'); } drawProp('bash', q.x, q.y - b, cx, cy); }
      else if (q.st === 'hold') { const hx = R2(World.hero.x + 11 - cx) - 15; if (IMG.ash_grip) cellF('ash_grip', Math.floor(gameTime * 6) % 2, hx + 15, Y + 2, 2); else art(AHG, hx, Y, 9); const k = clamp(q.left / AHD.hold, 0, 1), hy = R2(World.hero.y - cy) - 34; pxRect(X - 26, hy, 52, 8, '#0d0a14'); pxRect(X - 24, hy + 2, R2(48 * k), 4, '#ffa630'); const f = Math.floor(gameTime * 6) % 2; for (const s of [-1, 1]) { const ax = X + s * 40, c = (f === 0) === (s < 0) ? '#ffe070' : '#6e6284'; for (let i = 0; i < 4; i++) pxRect(ax + s * (6 - i * 2) - 1, hy + 2 - i * 2, 2, 4 + i * 4, c); } } // which way to pull
    }
    return dh.apply(this, arguments);
  };
}
window.tHand = { S: AHD, all: () => AHD.L.map(q => [q.x, q.y, q.hand, q.st, q.left]), lay: () => ahLay(), held: () => !!ahHeld() }; // tests only
