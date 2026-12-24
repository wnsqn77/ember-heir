// ===================== 「불을 피하는 떼」 + 「불씨 심기」 (2026-12-24, IDEAS 93차-3·94차-2) =====================
// Wild dogs and wolves shy from burning grass: they stop, turn and trot away from it until it is out, so a fire laid well drives the pack or holds it off.
// One already burning, one in mid-charge and one the fire caught from both sides does not. Other monsters walk in as before.
// The cinder mine no longer lights the grass or knocks the bale when it is laid: it waits, and its blast does. Burning grass that reaches a mine sets it off.
// Mine and monster numbers are unchanged. New flag only: fearTip.
const FEAR = { ids: ['dog', 'wolf', 'frostwolf'], r: 96, watch: 180, after: 0.5, spd: 1.3, eye: { dog: [21, 45], wolf: [22, 30], frostwolf: [23, 24] } }; // eye: from the middle of its feet
function fearSide(m, r = FEAR.r) { // -1 / 1: the side the fire is on, 0: none, 2: both
  const foot = m.y + m.h; let L = 0, R = 0;
  for (const c of GRS.cells) { if (c.s !== 1 || Math.abs(c.y * TS - foot) > 40) continue; const d = c.x * TS + TS / 2 - (m.x + m.w / 2), gap = Math.abs(d) - m.w / 2; if (gap > r) continue; if (gap < 8) return 0; if (d < 0) L = 1; else R = 1; } // in it already: too late
  return L && R ? 2 : R - L;
}
{
  const mu = monUpdate; monUpdate = function (m, dt) {
    if (!GRS.cells.length || !FEAR.ids.includes(m.id) || !m.alive || m.boss || m.burn || m.stun > 0 || m.st === 'dash' || m.asleep || !m.onGround || m.spawnT > 0 || m.braveT > 0) { m.fearT = 0; m.fearW = 0; return mu.apply(this, arguments); }
    const s = fearSide(m);
    if (s) { if (!(m.fearT > 0) && gameTime - (FEAR.said ?? -9) > 2) { FEAR.said = gameTime; floatW(m.x + m.w / 2, m.y - 26, '멈칫', '#c4e8ff', 20); } m.fearT = FEAR.after; m.fearW = 1; m.fearD = s === 2 ? 0 : -s; if (!P.flags.fearTip) { P.flags.fearTip = 1; toast('들개와 늑대는 타는 풀을 피해 달아난다', UI.accent); } }
    else if (m.fearT > 0) m.fearT -= dt;
    if (!(m.fearT > 0)) {
      const w = m.fearW ? fearSide(m, FEAR.watch) : 0; m.fearW = w ? 1 : 0; if (!w) return mu.apply(this, arguments);
      if (w !== 2) m.face = w; m.vx = 0; m.stun = dt * 2; const r = mu.apply(this, arguments); m.stun = 0; return r; // far enough: it turns, waits and watches the fire (「불빛에 비친 눈」, 95차-5)
    }
    const D = m.fearD; if (D) m.face = D; if (m.st === 'wind') { m.st = 'move'; m.dashCD = 0.6; }
    m.vx = D && groundAhead(m, D) ? D * m.d.spd * FEAR.spd : 0; m.stun = dt * 2; const r = mu.apply(this, arguments); m.stun = 0; return r; // legs only: no chase, no charge
  };
  const up = World.update; World.update = function (dt) {
    const r = up.call(this, dt); if (!GRS.cells.length || !this.hero || this.busy) return r;
    for (const o of this.hits) if (o.mine && !o.dead && o.t > 0.5) { const c = grassAt(o.x, o.y + 6); if (c && c.s === 1) { fireLink(o.x, o.y); endHit(o); } }
    return r;
  };
}
{ // a point of light where the eye is, blinking now and then
  const dm = drawMon; drawMon = function (m, cx, cy) {
    const r = dm.apply(this, arguments); if (!m.fearW || !m.alive || m.fearT > 0 || (gameTime + (m.sx || 0) * 0.013) % 2.2 < 0.12) return r;
    const E = FEAR.eye[m.id]; if (!E) return r;
    const x = R2(m.x + m.w / 2 + m.face * E[0] - cx), y = R2(m.y + m.h - E[1] - cy); ctx.fillStyle = '#ef6a3a'; ctx.fillRect(x - 3, y - 2, 6, 4); ctx.fillStyle = '#ffe070'; ctx.fillRect(x - 1, y - 2, 2, 4); return r;
  };
}
window.tMine = () => A.cinder(1); window.tChainCells = () => GRS.cells; // tests only
