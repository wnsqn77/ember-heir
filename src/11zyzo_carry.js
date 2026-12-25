// ===================== 「띄우고 내려찍기」 (2026-12-26, IDEAS 118차-2) =====================
// The down strike (11zyzj) and the juggle (11zm_handfeel) joined. From three tiles on the strike throws the foes a tile and a half up, where they hang a moment; basic hits keep them there as they do after the earth spikes (four at most,
// the fifth sends them down). Strike down again beside a foe in the air and it comes down with the hero: each one carried adds a quarter to that strike, three at most, and staggers whoever stands where it lands. It then lies there: it is not thrown again at once.
// Bosses, flyers and the heavy ones stay on the ground (heavy: a small hop). New flag only: carryTip.
const CAR = { from: 3, up: 400, heavy: 230, float: 0.6, lie: 1.5, dx: 124, near: 56, over: 80, under: 150, late: 0.08, per: 0.25, max: 3, n: 0 };
function slamToss(m, n) {
  if (!m.alive || m.boss || m.fly || m.jug && m.jug.slam) return; if (gameTime - (m.downT ?? -9) < CAR.lie) { m.vy = 0; m.vx *= 0.3; m.stun = Math.max(m.stun || 0, JUG.daze); return; } const hv = m.d.ai === 'heavy', k = m.elite === 'iron' ? 0.7 : 1; if (n < CAR.from || hv && n < SLM.ground) { if (!hv) { m.vy = SLM.up; m.onGround = false; } return; }
  const v = (hv ? CAR.heavy : CAR.up) * k; m.vy = -v; m.vx *= 0.3; m.onGround = false; m.stun = Math.max(m.stun || 0, hv ? 0.3 : 0.95); if (!hv) m.jug = { n: 0, t: gameTime, toss: 1 };
}
const carryN = h => h.slam && h.slam.with ? h.slam.with.filter(m => m.alive).length : 0, carryMul = h => 1 + CAR.per * Math.min(CAR.max, carryN(h));
{
  const hu = heroUpdate; heroUpdate = function (h, dt) {
    const S0 = h.slam, r = hu.apply(this, arguments), S = h.slam; if (h !== World.hero) return r;
    if (S) {
      S.with = S.with || []; if (S.t <= SLM.hang + CAR.late) for (const m of World.mons) {
        if (!m.alive || m.boss || m.fly || !m.jug || m.jug.slam || m.onGround || Math.abs(m.x + m.w / 2 - heroCX()) > CAR.dx || m.y + m.h < h.y - CAR.over || m.y > h.y + h.h + CAR.under) continue;
        m.jug.slam = 1; m.downT = gameTime; S.with.push(m); Snd.tone(262, 0.12, 'triangle', 0.08, 0, null, 131); emit(m.x + m.w / 2, m.y + m.h / 2, 6, { cols: ['#fffaf0', '#ffe070', '#ffa630'], smin: 60, smax: 160, size: 4, lmax: 0.25, layer: 1 });
      }
      for (const m of S.with) if (m.alive && !m.onGround) { const d = m.x + m.w / 2 - heroCX(); /* drawn in beside him */ m.vx = Math.abs(d) > CAR.near ? -Math.sign(d) * Math.min(420, (Math.abs(d) - CAR.near) * 12) : 0; m.vy = S.t < SLM.hang ? -GRAV * dt : JUG.slam; m.stun = Math.max(m.stun || 0, 0.6); }
    } else if (S0 && S0.with && S0.with.length && h.onGround) { // he has landed (slamLand has run)
      CAR.n = S0.with.length; bestNote('carry', CAR.n); /* 11zyzq */ P.flags.carryTip = 2; floatW(heroCX(), h.y - 46, S0.with.length > 1 ? `함께 내리꽂기 ×${S0.with.length}` : '함께 내리꽂기', '#ffe070', 24); hitStop(0.05);
    }
    if (!P.flags.carryTip && h.onGround && World.mons.some(m => m.alive && m.jug && m.jug.n > 0 && !m.jug.slam && Math.abs(m.x - h.x) < 260)) { P.flags.carryTip = 1; toast('뜬 적 곁에서 뛰어올라 내려찍으면 함께 떨어진다', UI.accent); }
    return r;
  };
  const mu = monUpdate; monUpdate = function (m, dt) { if (m.jug && m.jug.toss && !m.jug.slam && !m.onGround && m.vy > -140 && m.alive) m.vy -= GRAV * dt * CAR.float; return mu.apply(this, arguments); }; // thrown: it hangs
}
window.tCarry = CAR; window.tStop = hitStop; // tests only
