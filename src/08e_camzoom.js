// 2026-12-19 IDEAS 12차 TOP 1 「다가서는 카메라」: the wide 1280x720 view stays, but key moments pull the camera in briefly.
//   reap 1.12 / 0.25 s · chain x3 1.18 / 0.35 s · boss groggy 1.25 / 0.6 s (between hero and boss) · boss down 1.35 / 1.2 s (on the boss)
//   dialog 1.15 while it is open (on the hero). HUD, dialog boxes and the boss bar are drawn after the world, so they never zoom.
// Easing back to 1.0 takes 0.3 s. P.flags.noCamZoom turns it off [확인필요: 설정 메뉴 항목].
const CAMZ = window.CAMZ = { z: 1, punch: null, ease: 0.3 };
function camPunch(z, dur, wx, wy) {
  if (CAMZ.punch && CAMZ.punch.z > z && gameTime < CAMZ.punch.t1) return; // a bigger moment is already on
  CAMZ.punch = { z, t0: gameTime, t1: gameTime + dur, wx, wy };
}
function camTalking() { return typeof Game !== 'undefined' && Game.stack.some(s => s && s.pages && 'pi' in s); }
function camZoomTarget(W0) {
  const p = CAMZ.punch, h = W0.hero;
  if (p && gameTime < p.t1) return { z: p.z, wx: p.wx, wy: p.wy };
  if (camTalking() && h) return { z: 1.15, wx: h.x + h.w / 2, wy: h.y + h.h / 2 };
  return { z: 1, wx: CAMZ.wx, wy: CAMZ.wy };
}
// called by World.draw right after the view clip: scale about the focus point
function camZoomApply(W0, cx, cy, dt) {
  if (P.flags && P.flags.noCamZoom) { CAMZ.z = 1; return; }
  const T = camZoomTarget(W0);
  const k = Math.min(1, dt / (T.z > CAMZ.z ? 0.08 : CAMZ.ease) * 3);
  CAMZ.z += (T.z - CAMZ.z) * k; if (Math.abs(CAMZ.z - 1) < 0.004 && T.z === 1) CAMZ.z = 1;
  if (T.wx != null) { CAMZ.wx = T.wx; CAMZ.wy = T.wy; }
  if (CAMZ.z === 1 || CAMZ.wx == null) return;
  // focus in screen space, kept inside the view so the zoomed picture never shows past the map edges
  const z = CAMZ.z, fx = clamp(CAMZ.wx - cx, W / (2 * z), W - W / (2 * z)), fy = clamp(CAMZ.wy - cy, VIEW_H / (2 * z), VIEW_H - VIEW_H / (2 * z));
  ctx.translate(W / 2, VIEW_H / 2); ctx.scale(z, z); ctx.translate(-fx, -fy);
}
{
  const _r = reap;
  reap = function (h, m, ...a) { const r = _r(h, m, ...a), n = (h.reapChain && h.reapChain.n) || 1; camPunch(n === 3 ? 1.18 : 1.12, n === 3 ? 0.35 : 0.25, h.x + h.w / 2, h.y + h.h / 2); return r; };
  const _bd = bossDie;
  bossDie = function (m) { camPunch(1.35, 1.2, m.x + m.w / 2, m.y + m.h / 2); return _bd(m); };
  // groggy is found by watching state (it is set inside the reap/stagger code)
  const _hu = heroUpdate;
  heroUpdate = function (h, dt, ...a) {
    const r = _hu(h, dt, ...a);
    const F = World.fight, b = F && F.boss;
    if (b && b.groggy > 0 && !b.camG) { b.camG = 1; camPunch(1.25, 0.6, (h.x + h.w / 2 + b.x + b.w / 2) / 2, (h.y + b.y + b.h / 2) / 2); }
    if (b && !(b.groggy > 0)) b.camG = 0;
    return r;
  };
}
