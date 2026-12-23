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
// 2026-12-23 user, twice: "the character is too small, we drew it and it cannot be seen". The everyday view is pulled in:
// a third time the same day, so now 넓게 1.25 / 보통 1.5 / 크게 2 (default) / 아주 크게 2.5 (a 32 px tile = 40/48/64/80 px).
// At 2 one dot of the hero (BODY_K 1.5) is exactly 3x3 screen dots: 156 px tall, before 104.
// Boss arenas are pulled in too, as far as the whole arena still fits the width, so every pattern can be seen. The cart ride stays at 1.
const CAM_VIEWS = [['넓게', 1.25], ['보통', 1.5], ['크게', 2], ['아주 크게', 2.5]];
const camView = { i: 2 };
try { const v = parseInt(localStorage.getItem('emberheir_view3'), 10); if (CAM_VIEWS[v]) camView.i = v; } catch (e) { }
function camViewNext(d = 1) { camView.i = (camView.i + d + CAM_VIEWS.length) % CAM_VIEWS.length; try { localStorage.setItem('emberheir_view3', camView.i); } catch (e) { } }
function camBase(W0) {
  const v = CAM_VIEWS[camView.i][1]; if (W0.id === 'cartrun') return 1;
  if (W0.arena) return Math.max(1, Math.min(v, Math.floor(W / (W0.arena[1] - W0.arena[0]) * 32) / 32));
  return W0.fight && W0.fight.boss ? Math.min(v, 1.5) : v;
}
function camZoomTarget(W0) {
  const p = CAMZ.punch, h = W0.hero, b = camBase(W0);
  if (p && gameTime < p.t1) return { z: b * p.z, wx: p.wx, wy: p.wy };
  if (!h) return { z: b, wx: CAMZ.wx, wy: CAMZ.wy };
  const wx = h.x + h.w / 2, wy = h.y + h.h / 2;
  if (camTalking()) return { z: Math.max(1.15, b * 1.08), wx, wy };
  if (W0.arena && b > 1) { // the whole arena across, its floor at four fifths of the height; follows the hero up when needed
    const f = W0.arenaFloor || h.y + h.h; return { z: b, wx: (W0.arena[0] + W0.arena[1]) / 2, wy: Math.min(f - VIEW_H * 0.3 / b, wy + VIEW_H * 0.2 / b) };
  }
  return { z: b, wx: wx + h.face * 40, wy: wy - VIEW_H * 0.14 / b }; // same framing as World.camTarget
}
// called by World.draw right after the view clip: scale about the focus point
function camZoomApply(W0, cx, cy, dt) {
  const c0 = R2(W0.cam.x), c1 = R2(W0.cam.y), T = P.flags && P.flags.noCamZoom ? { z: 1 } : camZoomTarget(W0);
  if (CAMZ.map !== W0.id + W0.grid.length) { CAMZ.map = W0.id + W0.grid.length; CAMZ.z = T.z; CAMZ.wx = T.wx; CAMZ.wy = T.wy; } // a new map starts settled
  CAMZ.z += (T.z - CAMZ.z) * Math.min(1, dt / (T.z > CAMZ.z ? 0.08 : CAMZ.ease) * 3); if (Math.abs(CAMZ.z - T.z) < 0.004) CAMZ.z = T.z;
  if (T.wx != null) {
    if (CAMZ.wx == null || Math.abs(CAMZ.wx - T.wx) > W) { CAMZ.wx = T.wx; CAMZ.wy = T.wy; }
    const k = Math.min(1, dt * 7); CAMZ.wx += (T.wx - CAMZ.wx) * k; CAMZ.wy += (T.wy - CAMZ.wy) * k;
  }
  const z = CAMZ.z; if (z === 1 || CAMZ.wx == null) { CAMZ.ox = -c0; CAMZ.oy = -c1; return; }
  // the zoomed picture stays inside the full view (so never past the map edges); whole-pixel offsets keep the tile grid tight
  const ox = clamp(Math.round(W / 2 - CAMZ.wx * z), W - W * z - c0 * z, -c0 * z), oy = clamp(Math.round(VIEW_H / 2 - CAMZ.wy * z), VIEW_H - VIEW_H * z - c1 * z, -c1 * z);
  CAMZ.ox = ox; CAMZ.oy = oy;
  ctx.translate(ox + c0 * z, oy + c1 * z); ctx.scale(z, z);
}
// words written into the world (names, door signs) keep their own size however close the camera is
function unzoom(x, y, f) { ctx.save(); ctx.translate(R2(x), R2(y)); ctx.scale(1 / CAMZ.z, 1 / CAMZ.z); f(); ctx.restore(); }
function camScr(wx, wy) { return [R2(wx * CAMZ.z + CAMZ.ox), R2(wy * CAMZ.z + CAMZ.oy)]; } // world point -> screen, for HUD pieces that follow something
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
