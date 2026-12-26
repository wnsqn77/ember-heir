// ===================== 「석상인 척」 (2026-12-25, IDEAS 104차-3) =====================
// A gargoyle stands among real statues. While Rian faces it, it is a stone: it does not move and hardly feels a blow. When he turns his back it creeps up, and close behind him it leaps.
// Turning round in time makes it a stone again. After a leap it needs a moment to harden: that is the time to strike. A stone sent back (11zyr) cracks the shell too. Harmless to touch unless it leaps.
// Art: FREE_20261224_cinder_gargoyle (Gemini), one picture in two colours. New flag: gargTip.
const GRG = { see: 400, high: 90, near: 125, notice: 0.35, creep: 105, wind: 0.5, leap: [440, -300], rec: 1.6, hard: 0.2, crack: 3,
  maps: { mines2: { hp: 420, atk: 32, def: 14, exp: 60, gold: 45, drop: [['ore', 0.5]] }, citadel1: { hp: 820, atk: 56, def: 26, exp: 165, gold: 90, drop: [['hipotion', 0.25]] } },
  at: { mines2: [[77, 25], [24, 25]], citadel1: [[74, 23], [96, 23], [109, 14]] }, fake: { mines2: [[20, 25]], citadel1: [[100, 23], [113, 14]] } };
ENEMIES.gargoyle = Object.assign({ name: '잿불 가고일', sp: Object.assign({ key: 'g2_garg', atk: 'g2_garg', ds: BODY_K, fps: 1, gm: 1, g2: 1, still: m => ['g2_garg', !m.alive || gargHard(m) && m.g !== 'creep' && m.g !== 'wind' ? 0 : 1] }, { box: [43, 41], scale: 2 }), ai: 'walk', spd: 0, fire: 1, aggro: 0 }, GRG.maps.mines2);
const gargHard = m => m.g !== 'leap' && m.g !== 'rec';
function gargMake(x, y, map = World.id) { packRoom(); const m = spawnMon('gargoyle', x * TS + TS / 2, y * TS); m.d = Object.assign({}, m.d, GRG.maps[map] || {}); m.hp = m.max = m.d.hp; m.elite = null; m.respawn = false; m.packed = 1; m.g = 'stone'; m.gT = 0; return m; }
function gargSet(m, g, t = 0) { m.g = g; m.gT = t; m.shake = g === 'wind' ? 1 : 0; }
function gargStone(m, seen) { gargSet(m, 'stone'); m.vx = 0; Snd.noise(0.12, 0.09, 420, 0, 1, 160); emit(m.x + m.w / 2, m.y + m.h, 6, { cols: ['#9a90aa', '#6e6284', '#4e4264'], ang: -Math.PI / 2, spread: 1.3, smin: 20, smax: 90, grav: 300, size: 4, lmax: 0.5, layer: 1 }); if (seen) floatW(m.x + m.w / 2, m.y - 30, '…', '#9a90aa', 24); }
{
  const ld = World.load; World.load = function () { const r = ld.apply(this, arguments); if (this.m && this.hero && GRG.at[this.id] && !this.arena) for (const [x, y] of GRG.at[this.id]) if (solidT(x, y) && !solidT(x, y - 1)) gargMake(x, y); return r; };
  const mu = monUpdate; monUpdate = function (m, dt) {
    if (m.id !== 'gargoyle' || !m.alive || m.spawnT > 0) return mu.apply(this, arguments);
    const h = World.hero, mx = m.x + m.w / 2, dx = heroCX() - mx, D = Math.sign(dx) || 1; if (gargHard(m)) m.stun = 0; else if (m.stun > 0) { m.gT = Math.max(m.gT, 0.6); return mu.apply(this, arguments); }
    const legs = (vx, face) => { if (face) m.face = face; m.vx = vx; m.stun = dt * 2; const r = mu.apply(this, arguments); m.stun = 0; return r; };
    const sees = !h.dead && !World.busy && Math.abs(dx) < GRG.see && Math.abs(h.y + h.h - m.y - m.h) < GRG.high, seen = h.face === -D; // he looks its way
    if (m.g === 'leap') {
      m.gT += dt; const r = legs(m.face * GRG.leap[0]); if (!m.alive) return r; if (!h.dead && ov(shrink(m, 0.15), h)) hurtHero(m.d.atk, 'phys', m, {}); if (m.gT > 0.15 && m.onGround) { m.vx = 0; shake(3); Snd.sfx('quake'); gargSet(m, 'rec', GRG.rec); } return r;
    }
    if (m.g === 'rec') { m.gT -= dt; const r = legs(0); if (m.alive && m.gT <= 0) gargStone(m); return r; }
    if (!sees || seen) { if (m.g !== 'stone') gargStone(m, sees); m.gT = 0; return legs(0); }
    if (m.g === 'wind') { m.gT -= dt; if (m.gT > 0) return legs(0, D); gargSet(m, 'leap'); m.vy = GRG.leap[1]; m.y -= 2; m.onGround = false; Snd.sfx('dash'); Snd.sfx('roar'); return legs(D * GRG.leap[0], D); }
    m.gT += dt; if (m.g === 'stone') { if (m.gT > GRG.notice) gargSet(m, 'creep'); return legs(0, D); }
    if (m.gT > 0.32) { m.gT = 0; Snd.noise(0.09, 0.07, 240, 0, 1, 110); emit(mx, m.y + m.h, 2, { cols: ['#9a90aa', '#6e6284'], ang: -Math.PI / 2, spread: 1, smin: 10, smax: 50, grav: 200, size: 4, lmax: 0.4, layer: 1 }); } // stone scraping on stone, behind his back
    if (Math.abs(dx) < GRG.near) { gargSet(m, 'wind', GRG.wind); return legs(0, D); } return legs(groundAhead(m, D) ? D * GRG.creep : 0, D);
  };
  const sf = stoneFly; let back = 0; stoneFly = function () { back++; try { return sf.apply(this, arguments); } finally { back--; } };
  const dg = dmgMon; dmgMon = function (m, o) {
    if (!m || m.id !== 'gargoyle' || !m.alive || !o) return dg.apply(this, arguments); if (back) { if (gargHard(m)) { gargSet(m, 'rec', GRG.crack); floatW(m.x + m.w / 2, m.y - 50, '돌 껍질이 깨졌다!', '#ffe070', 24); } return dg.apply(this, arguments); }
    if (!gargHard(m)) return dg.apply(this, arguments); const b = m.burn, q = Object.assign({}, o, { pw: (o.pw || 0) * GRG.hard, kb: 0 }); if (o.fixed) q.fixed = o.fixed * GRG.hard; const r = dg.call(this, m, q); m.burn = b; m.vx = 0;
    if (r > 0 && m.alive && !(gameTime - m.tink < 0.8 && gameTime >= m.tink)) { m.tink = gameTime; Snd.tone(1200, 0.06, 'square', 0.04); floatW(m.x + m.w / 2, m.y - 40, '돌처럼 단단하다', '#9a90aa', 20); if (!P.flags.gargTip && !World.busy) { P.flags.gargTip = 1; toast('등을 보이면 덤벼든다. 덤빈 뒤 굳기 전에 치자', UI.accent); } } return r;
  };
  const dh = drawHits; drawHits = function (cx, cy, bk) { if (bk && GRG.fake[World.id] && IMG.g2_garg) for (const [x, y] of GRG.fake[World.id]) { const X = R2(x * TS + TS / 2 - cx), Y = R2(y * TS - cy); if (X > -80 && X < W + 80 && Y > -20 && Y < H + 140) IMG.garg_stone ? cellF('garg_stone', 0, X, Y + 2 * BODY_K, BODY_K, x % 2 === 0) : dvCell('g2_garg', 0, X - 39 * BODY_K, Y + 2 * BODY_K - 72 * BODY_K, 78, 72, BODY_K, x % 2 === 0); } return dh.apply(this, arguments); };
}
// 「등 뒤의 눈」 (105차-5): as one sets out behind his back, two embers show for a moment at the edge of the screen, on its side and at its height
const GEYE = { t: 0.9 }; let gEyes = null;
{
  const gs = gargSet; gargSet = function (m, g, t) { if (g === 'creep' && m.g === 'stone') gEyes = { m, at: gameTime }; return gs.call(this, m, g, t || 0); };
  const hud = drawHUD; drawHUD = function () { // with the HUD: the dark at the edges of a mine does not cover it
    const r = hud.apply(this, arguments), e = gEyes; if (!e || World.busy) return r; const a = gameTime - e.at; if (a < 0 || a > GEYE.t || !e.m.alive || gargHard(e.m) && e.m.g === 'stone' || !World.mons.includes(e.m)) { gEyes = null; return r; }
    if (a < 0.12 || a > GEYE.t - 0.12 ? Math.floor(a * 40) % 2 : 0) return r; const left = e.m.x + e.m.w / 2 < heroCX(), X = left ? 14 : W - 48, Y = R2(clamp(e.m.y - World.cam.y, 170, H - 120));
    for (const dx of [0, 20]) { ctx.fillStyle = '#5a1424'; ctx.fillRect(X + dx - 2, Y - 2, 14, 12); ctx.fillStyle = '#ffa630'; ctx.fillRect(X + dx, Y, 10, 8); ctx.fillStyle = '#ffe070'; ctx.fillRect(X + dx + (left ? 6 : 0), Y + 2, 4, 4); } return r;
  };
}
window.tEyes = () => gEyes && [gEyes.m.g, gameTime - gEyes.at]; window.tGarg = () => World.mons.filter(m => m.id === 'gargoyle' && m.alive); window.tGrg = { G: GRG, make: gargMake, stone: o => stoneFly(o) }; // tests only
