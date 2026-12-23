// ===================== 「거꾸로 매달린 재박쥐」 (2026-12-24, IDEAS 76차-3·77차-3) =====================
// Ash bats sleep under the ceiling in threes. Walking past is safe. Fire near them, a loud noise (a burst, a quake, a roar) or a touch wakes the whole
// cluster: they shiver for a moment, then drop and come together. Lose them and they go back up to sleep.
// The first dive is blind: whatever other monster hangs about between the ceiling and the hero is struck too (IDEAS 79차-3).
// New flags only: roostTip, diveTip. Asleep they stand on the folded-wing frame turned head down, until REQ-ART-099 (g2_ashbat_sleep).
const ROOST = { light: 130, noise: 460, near: 190, back: 560, dive: 1.4, hurt: 2.5, daze: 0.7 };
ENEMIES.minebat = Object.assign({}, ENEMIES.bat, { name: '재박쥐', hp: 90, exp: 12, gold: 7, sp: ENEMIES.ashbat.sp });
const ROOSTS = { // map: [monster, clusters of [tile x, tile y]] - the tile above each spot is rock or a platform
  mines1: ['minebat', [[33, 18], [35, 18], [36, 18]], [[43, 26], [45, 26], [46, 26]]],
  mines2: ['minebat', [[23, 20], [25, 20], [26, 20]], [[62, 20], [64, 20], [65, 20]]],
  hotcave: ['ashbat', [[58, 8], [60, 8], [61, 8]]],
};
let roostNoise = 0;
{ const sf = Snd.sfx; Snd.sfx = function (n) { if (n === 'boom' || n === 'bigboom' || n === 'quake' || n === 'roar') roostNoise = 1; return sf.apply(this, arguments); }; }
function roostWake(m) { // the whole cluster
  for (const o of World.mons) if (o.roost && o.asleep && o.alive && o.roost === m.roost && !o.wakeT) o.wakeT = 0.3 + 0.18 * o.roostI;
}
function roostDive(m, dt) { // each other monster is struck once by each bat
  m.diveT -= dt; const b = { x: m.x - 6, y: m.y - 6, w: m.w + 12, h: m.h + 12 };
  for (const o of World.mons) {
    if (!o.alive || o.roost || o.boss || o.inv > 0 || o.spawnT > 0 || m.diveHit.has(o) || !ov(b, o)) continue;
    m.diveHit.add(o); monTakeDmg(o, Math.round(m.d.atk * ROOST.hurt), false); if (o.alive) o.stun = Math.max(o.stun || 0, ROOST.daze); Snd.sfx('hit'); emit(o.x + o.w / 2, o.y + 8, 6, { cols: ['#fffaf0', '#9a90aa', '#6e6284'], smin: 40, smax: 140, size: 4, lmax: 0.35, layer: 1 });
    if (!P.flags.diveTip) { P.flags.diveTip = 1; toast('놀란 재박쥐는 앞뒤를 가리지 않는다', UI.accent); }
  }
}
{
  const ld = World.load; World.load = function (id) {
    const r = ld.apply(this, arguments), R = ROOSTS[this.id]; if (!R) return r;
    R.slice(1).forEach((g, gi) => g.forEach(([x, y], i) => { const m = spawnMon(R[0], x * TS + TS / 2, 0); m.y = y * TS; m.sy = y * TS + m.h; m.home = [m.x, m.y]; Object.assign(m, { roost: gi + 1, roostI: i, asleep: 1, wakeT: 0 }); }));
    return r;
  };
  const dm = dmgMon; dmgMon = function (m, o) { if (m && m.roost && m.asleep) { roostWake(m); m.asleep = 0; m.wakeT = 0; m.angry = 6; } return dm.apply(this, arguments); };
  const mu = monUpdate; monUpdate = function (m, dt) {
    if (!m.roost) return mu(m, dt);
    if (!m.alive) { mu(m, dt); if (m.alive) { m.asleep = 1; m.wakeT = 0; } return; }
    const h = World.hero, dx = heroCX() - m.x - m.w / 2;
    if (!m.asleep) {
      mu(m, dt); if (m.diveT > 0 && m.alive) roostDive(m, dt);
      if (m.alive && !(m.angry > 0) && Math.abs(dx) > ROOST.back) { m.asleep = 1; m.wakeT = 0; m.x = m.sx - m.w / 2; m.y = m.sy - m.h; m.vx = m.vy = 0; m.burn = null; } // out of sight: back to the ceiling
      return;
    }
    m.t += dt; m.vx = m.vy = 0; m.hurtT = Math.max(0, m.hurtT - dt); m.spawnT = Math.max(0, (m.spawnT || 0) - dt);
    if (m.wakeT > 0) {
      m.wakeT -= dt; if (m.wakeT > 0) return;
      m.asleep = 0; m.wakeT = 0; m.angry = 6; m.diveT = ROOST.dive; m.diveHit = new Set(); m.vy = 240; m.face = Math.sign(dx) || 1; Snd.sfx('wing'); emit(m.x + m.w / 2, m.y, 7, { cols: ['#6e6284', '#4e4264'], smin: 20, smax: 90, grav: 300, size: 4, lmax: 0.5, layer: 1 });
      return;
    }
    if (World.busy || h.dead) return;
    const mx = m.x + m.w / 2, my = m.y + m.h / 2;
    if (!P.flags.roostTip && Math.abs(dx) < ROOST.near && h.y + h.h > m.y && h.y + h.h - m.y < 260) { P.flags.roostTip = 1; toast('재박쥐가 자고 있다. 불이나 큰 소리에 깬다', UI.accent); }
    if (ov(shrink(m, 0.1), h)) return roostWake(m);
    for (const o of World.hits) if (!o.dead && o.w && o.el === 'fire' && !(o.delay && o.t < o.delay) && Math.abs(o.x - mx) < ROOST.light + o.w / 2 && Math.abs(o.y - my) < ROOST.light + (o.h || 8) / 2) return roostWake(m);
  };
  const up = World.update; World.update = function (dt) {
    const r = up.call(this, dt);
    if (roostNoise) { roostNoise = 0; if (ROOSTS[this.id] && this.hero && !this.busy) for (const m of this.mons) if (m.roost && m.asleep && m.alive && Math.abs(m.x - heroCX()) < ROOST.noise && Math.abs(m.y - this.hero.y) < 320) roostWake(m); }
    return r;
  };
  const dr = drawMon; drawMon = function (m, cx, cy) {
    if (!m.roost || !m.asleep || !m.alive) return dr.apply(this, arguments);
    const own = ASSET_MAN.g2_ashbat_sleep, x = R2(m.x + m.w / 2 - cx) + (m.wakeT > 0 ? (Math.floor(gameTime * 30) % 2 ? 2 : -2) : 0), y = R2(m.y - cy); if (x < -60 || x > W + 60) return;
    ctx.save(); if (m.spawnT > 0) ctx.globalAlpha = 1 - m.spawnT / 0.6;
    if (own) { ctx.translate(x, y); if (m.face < 0) ctx.scale(-1, 1); ctx.drawImage(animFrame('g2_ashbat_sleep', m.wakeT > 0 ? own.n - 1 : Math.floor(m.t * 1.4) % Math.max(1, own.n - 1)), -own.fw * BODY_K / 2, 0, own.fw * BODY_K, own.fh * BODY_K); }
    else { const f = animFrame('g2_ashbat', 3), k = 64 * BODY_K; ctx.translate(x, y + 13 * BODY_K + (Math.floor(m.t * 0.9) % 2)); if (m.face < 0) ctx.scale(-1, 1); ctx.rotate(Math.PI / 2); ctx.drawImage(f, -k / 2, -k / 2, k, k); } // head down
    ctx.restore();
    if (m.wakeT > 0) { ctx.fillStyle = '#ffe070'; ctx.fillRect(x - 5, y + 32, 3, 3); ctx.fillRect(x + 3, y + 32, 3, 3); } // the eyes open
  };
}
window.tRoost = () => World.mons.filter(m => m.roost); window.tNoise = n => Snd.sfx(n); // tests only
