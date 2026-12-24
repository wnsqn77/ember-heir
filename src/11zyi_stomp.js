// ===================== 「발 구르는 골렘」 (2026-12-24, IDEAS 86차-3) =====================
// The heavy monsters (hell cat, frost fiend, ice skeleton, lava crab) shake their own ceiling: when their ground blow lands under a great icicle (11zyb) or a
// chandelier (11zy3) it comes down on them, and on a cracked floor (11zye) they break through it. Dust trickles from it while they raise the arm.
// So: lure one there, let it swing, step back. Its blow on the hero is unchanged. New flag only: stompTip.
// 「골렘의 어깨」 (IDEAS 88차-2): the fire golem Rian calls does the same with its slam, so the summoner's way has it as well as the quake.
const STMP = { r: 125, up: 460, wait: 0.1, reach: 40 };
const stompSpot = m => [m.x + m.w / 2 + m.face * STMP.reach, m.y + m.h];
function stompAbove(m) { return hangOver(...stompSpot(m)); }
function hangOver(x, y) { // what hangs over the blow
  const mp = World.m, near = c => c.st === 'hang' && Math.abs(c.x - x) < STMP.r && c.y < y && y - c.y < STMP.up, L = [];
  if (iclMap === mp) for (const c of icls) if (near(c) && c.t >= ICL.grow) L.push([c, iclCrack, c.y0]);
  if (chMap === mp) for (const c of chans) if (near(c) && c.t > 0.5) L.push([c, chDrop, c.top]);
  return L;
}
function heavyStomp(m) {
  const n = groundBlow(...stompSpot(m), m);
  if (n && !P.flags.stompTip) { P.flags.stompTip = 1; toast('무거운 적이 땅을 치면 천장도 바닥도 버티지 못한다', UI.accent); }
  return n;
}
function groundBlow(x, y, by) {
  const mp = World.m, L = hangOver(x, y), floor = weakFloorHit(x, y, 20, by);
  for (const [c, f] of L) setTimeoutW(STMP.wait, () => { if (World.m === mp && c.st === 'hang') f(c); });
  return L.length + (floor ? 1 : 0);
}
{
  const mu = monUpdate; monUpdate = function (m, dt) {
    const w = m.alive && !m.boss && m.d.ai === 'heavy' && m.st === 'wind', r = mu(m, dt); if (!w || !m.alive) return r;
    if (m.st === 'rec') heavyStomp(m);
    else if (m.st === 'wind' && Math.random() < dt * 14) for (const [c, , top] of stompAbove(m)) emit(c.x, top + 4, 3, { cols: RUM.cols, ang: Math.PI / 2, spread: 0.3, smin: 20, smax: 90, grav: 420, size: 5, lmin: 0.4, lmax: 0.8, rx: 44, layer: 1 });
    return r;
  };
}
{ const gs = golemSlam; golemSlam = function (a) { const r = gs.apply(this, arguments); groundBlow(a.x + a.w / 2 + a.face * STMP.reach, a.y + a.h); return r; }; }
window.tStomp = m => heavyStomp(m); window.tGolem = () => A.golem(1); // tests only
