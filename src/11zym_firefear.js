// ===================== 「불을 피하는 떼」 + 「불씨 심기」 (2026-12-24, IDEAS 93차-3·94차-2) =====================
// Wild dogs and wolves shy from burning grass: they stop, turn and trot away from it until it is out, so a fire laid well drives the pack or holds it off.
// One already burning, one in mid-charge and one the fire caught from both sides does not. Other monsters walk in as before.
// The cinder mine no longer lights the grass or knocks the bale when it is laid: it waits, and its blast does. Burning grass that reaches a mine sets it off.
// Mine and monster numbers are unchanged. New flag only: fearTip.
const FEAR = { ids: ['dog', 'wolf', 'frostwolf'], r: 96, after: 0.5, spd: 1.3 };
function fearSide(m) { // -1 / 1: the side the fire is on, 0: none, 2: both
  const foot = m.y + m.h; let L = 0, R = 0;
  for (const c of GRS.cells) { if (c.s !== 1 || Math.abs(c.y * TS - foot) > 40) continue; const d = c.x * TS + TS / 2 - (m.x + m.w / 2), gap = Math.abs(d) - m.w / 2; if (gap > FEAR.r) continue; if (gap < 8) return 0; if (d < 0) L = 1; else R = 1; } // in it already: too late
  return L && R ? 2 : R - L;
}
{
  const mu = monUpdate; monUpdate = function (m, dt) {
    if (!GRS.cells.length || !FEAR.ids.includes(m.id) || !m.alive || m.boss || m.burn || m.stun > 0 || m.st === 'dash' || m.asleep || !m.onGround || m.spawnT > 0) { m.fearT = 0; return mu.apply(this, arguments); }
    const s = fearSide(m);
    if (s) { if (!(m.fearT > 0) && gameTime - (FEAR.said ?? -9) > 2) { FEAR.said = gameTime; floatW(m.x + m.w / 2, m.y - 26, '멈칫', '#c4e8ff', 20); } m.fearT = FEAR.after; m.fearD = s === 2 ? 0 : -s; if (!P.flags.fearTip) { P.flags.fearTip = 1; toast('들개와 늑대는 타는 풀을 피해 달아난다', UI.accent); } }
    else if (m.fearT > 0) m.fearT -= dt;
    if (!(m.fearT > 0)) return mu.apply(this, arguments);
    const D = m.fearD; if (D) m.face = D; if (m.st === 'wind') { m.st = 'move'; m.dashCD = 0.6; }
    m.vx = D && groundAhead(m, D) ? D * m.d.spd * FEAR.spd : 0; m.stun = dt * 2; const r = mu.apply(this, arguments); m.stun = 0; return r; // legs only: no chase, no charge
  };
  const up = World.update; World.update = function (dt) {
    const r = up.call(this, dt); if (!GRS.cells.length || !this.hero || this.busy) return r;
    for (const o of this.hits) if (o.mine && !o.dead && o.t > 0.5) { const c = grassAt(o.x, o.y + 6); if (c && c.s === 1) { fireLink(o.x, o.y); endHit(o); } }
    return r;
  };
}
window.tMine = () => A.cinder(1); // tests only
