// ===================== 「금화를 문 들쥐」 (2026-12-26, IDEAS 133차-3) =====================
// On the hunting maps gold left lying for a while brings a thief out of the ground (a rat; a white rabbit in the snow lands). It takes up to four coins of the same floor one after another, then runs from the hero, and where it can run no farther it digs itself in.
// Struck down before that, it drops twice what it took and a little of its own. It hurts nobody. One at a time, a long pause between two, never beside a boss, a fight or a talk.
// New flags only: thfTip, thfN (thieves caught).
const THF = { age: 5, near: 900, sp: 170, run: 205, far: 760, most: 4, bite: 0.45, dig: 1.1, rest: 40, brave: 170, hits: 0.7, cd: 12, t: 0, lost: 0 };
for (const [id, pic, name] of [['coinrat', 'rat', '금화를 문 들쥐'], ['coinrabbit', 'rabbit', '금화를 문 눈토끼']]) { ENEMIES[id] = { name, sp: { key: 'g2_sw_' + pic, atk: 'g2_sw_' + pic, fps: 12, ds: BODY_K, scale: 1, gm: 1, g2: 1, box: [40, 40] }, art: 'slime', pal: 'slime', ai: 'walk', hp: 60, atk: 0, def: 0, spd: 0, exp: 8, gold: 0, fire: 1, drop: [], aggro: 0 }; HORDE_NO[id] = 1; }
const thfMap = () => { const m = World.m; return m && World.hero && !m.safe && !m.noSwarm && !HORDE_OFF.includes(World.id) && !World.fight && !World.arena && !World.busy && World.mons.some(o => o.horde); };
const thfCoins = row => World.drops.filter(d => d.kind === 'gold' && !d.dead && d.onGround && d.t > THF.age && d.t < 50 && (row == null || Math.round((d.y + d.h) / TS) === row));
const thfFirm = (c, row) => { const g = World.grid; return (solidT(c, row) || (g[row] || [])[c] === '=') && !solidT(c, row - 1) && !solidT(c, row - 2) && !'^~HD'.includes((g[row - 1] || [])[c] || '.'); }; // floor to run on: not over an edge, a wall, thorns, water
function thfComes() { // out of the ground on the coin's far side from the hero, on the same floor
  const h = World.hero, c = thfCoins().filter(d => Math.abs(d.x - h.x) < THF.near && Math.abs(d.y - h.y) < 260 && Math.abs(d.x - h.x) > 90).sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x))[0]; if (!c) return null;
  const row = Math.round((c.y + c.h) / TS); let best = null; for (const s of [Math.sign(c.x - h.x) || 1, -(Math.sign(c.x - h.x) || 1)]) { let q = Math.floor((c.x + 7) / TS), n = 0; while (n < 12 && thfFirm(q + s, row)) { q += s; n++; } if (n >= 4 && Math.abs(q * TS - h.x) > 200) { best = q; break; } }
  if (best == null || !packRoom()) return null; const L = World.mons.filter(o => o.horde).map(o => o.max).sort((a, b) => a - b), m = spawnMon(World.m.theme === 'snow' ? 'coinrabbit' : 'coinrat', best * TS + 16, row * TS, { respawn: false });
  m.elite = null; m.packed = 1; m.noTouch = true; m.hp = m.max = Math.max(20, Math.round(L[L.length >> 1] * THF.hits)); m.thf = { st: 'go', t: 0, row, g: 0, n: 0, x0: 0 }; Snd.tone(1318, 0.06, 'square', 0.04); Snd.tone(1760, 0.08, 'square', 0.04, 0.08); thfDust(m, 12); return m;
}
const thfDust = (m, n) => emit(m.x + m.w / 2, m.y + m.h, n, { cols: ['#94663e', '#6e4630', '#bf9058'], ang: -Math.PI / 2, spread: 1.1, smin: 50, smax: 170, grav: 500, size: 5, lmax: 0.5, layer: 1 });
function thfMove(m, d, v, dt) { // false: a wall or an edge ahead
  if (!thfFirm(Math.floor((d > 0 ? m.x + m.w + 4 : m.x - 4) / TS), m.thf.row)) return false; m.x += d * v * dt; m.vx = d * v; m.face = d; return true;
}
function thfBury(m) {} // what it took stays in the ground there: 11zyzz2_thiefking.js
function thfSay(m) { if (!P.flags.thfTip) { P.flags.thfTip = 1; toast(`${m.id === 'coinrabbit' ? '눈토끼' : '들쥐'}가 금화를 물었다! 달아나기 전에 잡자`, UI.accent); } }
function thfStep(m, dt) {
  const T = m.thf, h = World.hero, mx = m.x + m.w / 2, dh = heroCX() - mx, close = Math.abs(dh) < THF.brave && Math.abs(h.y + h.h - m.y - m.h) < 120; m.vx = 0; T.t += dt; if (m.stun > 0) return;
  if (T.st === 'go') {
    const L = thfCoins(T.row).sort((a, b) => Math.abs(a.x - mx) - Math.abs(b.x - mx)), c = L[0]; if (!c || T.n >= THF.most || (T.n && close) || T.t > 14) { T.st = T.n ? 'run' : 'dig'; T.t = 0; T.x0 = m.x; return; }
    const dx = c.x + 7 - mx; if (Math.abs(dx) < 12) { T.st = 'bite'; T.t = 0; T.c = c; return; } if (!thfMove(m, Math.sign(dx), THF.sp, dt)) { T.st = T.n ? 'run' : 'dig'; T.t = 0; T.x0 = m.x; }
  } else if (T.st === 'bite') {
    if (T.t < THF.bite) return; const c = T.c; T.c = null; T.st = 'go'; T.t = 0; if (c && !c.dead && World.drops.includes(c)) { c.dead = 1; T.g += c.v; T.n++; Snd.tone(1046, 0.05, 'triangle', 0.05); Snd.tone(1568, 0.07, 'square', 0.03, 0.05); emit(mx, m.y + 10, 6, { cols: ['#ffe070', '#ffa630'], smin: 30, smax: 110, size: 4, lmax: 0.4, layer: 1 }); thfSay(m); }
  } else if (T.st === 'run') {
    T.dir = T.dir || -Math.sign(dh) || 1; if (Math.abs(m.x - T.x0) > THF.far || T.t > 7 || !thfMove(m, T.dir, THF.run, dt)) { T.st = 'dig'; T.t = 0; } else if (Math.random() < dt * 8) thfDust(m, 1);
  } else if (T.st === 'dig') {
    if (Math.random() < dt * 30) thfDust(m, 2); if (T.t < THF.dig) return; if (T.g) { thfBury(m); THF.lost += T.g; floatW(mx, m.y - 10, `-${T.g} G`, '#9a90aa', 20); Snd.sfx('bad'); } thfDust(m, 14); m.gone = 1; World.mons = World.mons.filter(o => o !== m);
  }
}
{
  const ld = World.load; World.load = function () { THF.cd = 12; THF.t = 0; return ld.apply(this, arguments); };
  const up = World.update; World.update = function (dt) {
    const r = up.apply(this, arguments); if (!this.hero || this.busy) return r; THF.cd -= dt; if ((THF.t -= dt) > 0) return r; THF.t = 0.5;
    if (THF.cd <= 0 && !this.hero.dead && thfMap() && !this.mons.some(m => m.thf && m.alive) && thfComes()) THF.cd = THF.rest; return r;
  };
  const mu = monUpdate; monUpdate = function (m, dt) { if (!m.thf) return mu.apply(this, arguments); const x = m.x; if (m.alive) { m.spawnT = 1; m.lgCD = 9; } /* an ordinary monster's touch hurts unless it is just being born; no lunge either */ const r = mu.apply(this, arguments); m.spawnT = 0; if (!m.alive) return r; m.x = x; m.angry = 0; if (!m.gone) thfStep(m, dt); return r; };
  const hh = hurtHero; hurtHero = function (atk, kind, src) { if (src && src.thf) return; return hh.apply(this, arguments); }; // no lunge, no bump
  const km = killMon; killMon = function (m) {
    const T = m && m.alive && m.thf, r = km.apply(this, arguments); if (!T || m.alive || T.king) return r; const g = T.g * 2 + 5 + P.lv * 2; P.flags.thfN = (P.flags.thfN || 0) + 1; dropGold(m.x + m.w / 2, m.y, g); Snd.sfx('coin');
    floatW(m.x + m.w / 2, m.y - 30, T.g ? '두 배로!' : '빈손이었다', '#ffe070', 24); emit(m.x + m.w / 2, m.y, 16, { cols: ['#ffe070', '#ffa630', '#fffaf0'], ang: -Math.PI / 2, spread: 1.1, smin: 80, smax: 240, grav: 600, size: 5, lmax: 0.7, layer: 1 }); return r;
  };
  const dm = drawMon; drawMon = function (m, cx, cy) {
    if (!m.thf) return dm.apply(this, arguments); const T = m.thf, sink = T.st === 'dig' && m.alive ? R2(clamp(T.t / THF.dig, 0, 1) * m.h) : 0; let r;
    if (sink) { ctx.save(); ctx.beginPath(); ctx.rect(R2(m.x - cx) - 60, R2(m.y - cy) - 60, m.w + 120, m.h + 60); ctx.clip(); r = dm.call(this, m, cx, cy - sink); } else r = dm.apply(this, arguments);
    if (sink && IMG.dig_hole) cellF('dig_hole', T.t < 0.12 ? 0 : 1, R2(m.x + m.w / 2 - cx), R2(m.y + m.h - cy), 2);
    if (T.king && m.alive) thkSack(m, cx, cy, sink); else if (T.n && m.alive) { // a little sack on its back, fuller with every coin
      if (IMG.coin_pouch) { cellF('coin_pouch', clamp(T.n - 1, 0, 3), R2(m.x + m.w / 2 - cx - m.face * 8), R2(m.y - cy + 14 + sink) + (Math.abs(m.vx) > 8 && Math.floor(m.t * 12) % 2 ? -2 : 0), 1.5, m.face < 0); if (sink) ctx.restore(); return r; }
      const w = 14 + T.n * 4, hh = 12 + T.n * 4, X = R2(m.x + m.w / 2 - cx - m.face * 8), Y = R2(m.y - cy + 10 + sink) + (Math.abs(m.vx) > 8 && Math.floor(m.t * 12) % 2 ? -2 : 0), q = R2(hh / 4);
      const L = [[8, -hh - 6, 6], [w - 8, -hh, q], [w, -hh + q, hh - q * 2], [w - 4, -q, q]], D = '#2a1a18'; for (const [a, y, b] of L) pxRect(X - R2(a / 2) - 2, Y + y - 2, R2(a / 2) * 2 + 4, b + 4, D); for (const [a, y, b] of L) pxRect(X - R2(a / 2), Y + y, R2(a / 2) * 2, b, '#94663e');
      pxRect(X - R2(w / 2), Y - hh + q, 4, hh - q * 2, '#bf9058'); pxRect(X - R2(w / 2) + 4, Y - hh, 6, q, '#bf9058'); pxRect(X - 4, Y - hh - 2, 8, 2, '#c63a34'); pxRect(X - 2, Y - R2(hh / 2) - 2, 6, 6, '#ffe070'); pxRect(X - 2, Y - R2(hh / 2) + 2, 6, 2, '#ffa630'); if (Math.floor(gameTime * 4) % 2) pxRect(X, Y - R2(hh / 2) - 6, 2, 14, '#fffaf0');
    }
    if (sink) ctx.restore(); return r;
  };
}
window.tThief = { S: THF, comes: () => thfComes(), coins: () => thfCoins().length, map: () => !!thfMap(), drop: (x, y, g) => dropGold(x, y, g), all: () => World.mons.filter(m => m.thf && m.alive) }; // tests only
