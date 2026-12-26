// ===================== 「얼음 던지는 병사」 (2026-12-25, IDEAS 107차-3) =====================
// A few of the small soldiers of the ice citadel carry a block of ice. One lifts it over its head, stands shaking for a moment and throws it in an arc: it chills the hero. Sent back with the basic
// attack (11zyr) it bursts among them and freezes them, and fire on a frozen one is the steam blast that was already there (07f). Struck while it lifts, it drops the block on its own head and freezes.
// Rolling blocks and thrown ones are the same picture (REQ-ART-097). New flag: icerTip.
const ICT = { maps: ['citadel1', 'citadel2'], from: 'swarmtoy', most: 8, least: 3, gap: 11, wind: 0.65, box: 28, slow: 0.35, own: 1.6, shot: { kind: 'iceblk', cd: 3.4, pw: 0.85, sp: 240, range: 380, arc: 1 } };
function icerMake(m) { m.icer = 1; m.icT = 0; m.icD = Object.assign({}, m.d, { name: '얼음 던지는 병사', shot: ICT.shot, aggro: Math.max(m.d.aggro || 0, 400), exp: Math.round(m.d.exp * 1.3) }); m.d = m.icD; m.icW = Object.assign({}, m.icD, { spd: 0 }); m.shotT = rnd(0.6, 1.8); return m; }
function icerFill() {
  if (!ICT.maps.includes(World.id) || !ENEMIES[ICT.from]) return; const got = [], free = m => m.alive && !m.elite && !m.boss && !m.keeper && !m.bearer && !m.fly && !got.some(o => Math.abs(o.x - m.x) < ICT.gap * TS && Math.abs(o.y - m.y) < 5 * TS);
  for (const m of World.mons) { if (got.length >= ICT.most) break; if (m.id === ICT.from && free(m)) got.push(icerMake(m)); }
  if (got.length < ICT.least && !window.__noHorde) for (const o of World.mons.filter(m => m.packed || m.id === 'knight')) { // a map that drew few of the small soldiers: one joins a guard on the ground
    if (got.length >= ICT.least) break; if (!free(o) || Math.abs(o.x - heroCX()) < 12 * TS || !solidT(Math.floor((o.x + o.w / 2) / TS), Math.round((o.y + o.h) / TS))) continue; packRoom(); const m = hordeWeak(spawnMon(ICT.from, o.x + o.w / 2, o.y + o.h)); m.elite = null; m.packed = 1; got.push(icerMake(m));
  }
}
{
  const ld = World.load; World.load = function () { const r = ld.apply(this, arguments); if (this.m && this.hero && !this.arena) icerFill(); return r; };
  let go = false; const ms = monShoot; monShoot = function (m, s) {
    if (!s || s.kind !== 'iceblk') return ms.apply(this, arguments);
    if (!go) { if (m.icer && !(m.icT > 0)) { m.icT = ICT.wind; m.face = Math.sign(heroCX() - m.x - m.w / 2) || m.face; m.d = m.icW; Snd.sfx('ice'); if (!P.flags.icerTip && !World.busy) { P.flags.icerTip = 1; toast('던진 얼음을 되받아치면 적이 언다', UI.accent); } } return; }
    const n = World.haz.length, r = ms.apply(this, arguments); for (const o of World.haz.slice(n)) if (o.draw === 'iceblk') { o.x += o.w / 2 - ICT.box / 2; o.y -= ICT.box - o.h + m.h * 0.45; o.vy += m.h * 0.45 / 0.9; o.w = o.h = ICT.box; o.pad = 0.12; o.freeze = ICT.slow; } return r;
  };
  const mu = monUpdate; monUpdate = function (m, dt) {
    if (!m.icer || !m.alive || !(m.icT > 0)) return mu.apply(this, arguments);
    if (m.stun > 0 || m.hurtT > 0) { // the block comes down on it
      m.icT = 0; m.d = m.icD; Snd.sfx('shatter'); emit(m.x + m.w / 2, m.y - 10, 16, { cols: ICE, smin: 40, smax: 200, grav: 500, size: 5, lmax: 0.6, layer: 1 }); freezeMon(m, ICT.own); floatW(m.x + m.w / 2, m.y - 60, '제 얼음에 얼었다', '#c4e8ff', 20); return mu.apply(this, arguments);
    }
    m.shotT = 1; m.icT -= dt; const r = mu.apply(this, arguments); if (!m.alive) return r; m.vx = 0;
    if (m.icT <= 0) { m.icT = 0; m.d = m.icD; m.shotT = ICT.shot.cd * rnd(0.85, 1.2); m.icAt = gameTime; go = true; try { monShoot(m, ICT.shot); } finally { go = false; } } return r;
  };
  const dm = drawMon; drawMon = function (m, cx, cy) {
    const r = dm.apply(this, arguments); if (!m.icer || !m.alive || IMG.icer_act) return r; const x = R2(m.x + m.w / 2 - cx), y = R2(m.y - cy);
    if (m.icT > 0) { const k = 1 - m.icT / ICT.wind, up = R2(Math.min(1, k * 2.2) * 26), sh = k > 0.5 ? (Math.floor(gameTime * 30) % 2) * 2 : 0; dvCell('roll_ice0', 0, x - 20 + sh, y - 18 - up, 20, 20); }
    else if (m.shotT < 1.2 && !(m.stun > 0)) dvCell('roll_ice0', 0, x - 20 - m.face * 12, R2(m.y + m.h - cy) - 38, 20, 20); // the next one, at its side: this is how the thrower is told from the others
    return r;
  };
  const dz = drawHaz; drawHaz = function (cx, cy) { const r = dz.apply(this, arguments); for (const o of World.haz) if (o.draw === 'iceblk' && !o.dead) dvCell('roll_ice0', Math.floor(o.t * 10) % 4, R2(o.x + o.w / 2 - cx) - 20, R2(o.y + o.h / 2 - cy) - 20, 20, 20); return r; };
}
window.tIcer = { S: ICT, make: icerMake, all: () => World.mons.filter(m => m.icer && m.alive) }; // tests only
