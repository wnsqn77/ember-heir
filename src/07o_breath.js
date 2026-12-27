// 2026-12-19 IDEAS 10차 TOP 1: 「불씨 들이쉬기」(4차-1) + 「불씨 사슬」(10차-1)
// Breath: stand on solid ground and hold ↓ for 0.8 s -> burn 30 heat for 22% max HP. Moving or getting hit breaks it (heat is lost).
// Kael: 「서리 숨」, same numbers on the frost gauge.
// Chain: a reap resets the roll; another reap within 0.6 s after the roll ends extends the chain (more heat, MP from 3, a fire whirl at 3).
const BREATH = { cost: 30, pct: 0.22, cast: 0.8, cd: 3, hold: 0.18 };
const CHAIN = { win: 0.6, heatStep: 3, mp: 3, whirlPw: 0.8, whirlR: 3 };
function breathCan(h) {
  if (h.dead || h.climb || h.roll || h.dash || h.kb > 0 || !h.onGround || World.busy || World.bossIntro && World.bossIntro.t < 1.6) return false;
  if ((h.breathCd || 0) > 0 || h.heat < BREATH.cost || P.hp >= stats().hp) return false;
  if (onPlatformOnly(h)) return false; // ↓ drops through platforms there
  const ty = Math.floor((h.y + h.h + 4) / TS), tx = Math.floor((h.x + h.w / 2) / TS);
  return World.tileAt(tx, ty) !== 'H'; // ↓ climbs down ladders there
}
function breathFx(h, k) {
  const kk = isKael(), cx = heroCX(), cy = h.y + h.h * 0.55;
  for (let i = 0; i < 2; i++) { const a = rnd(0, Math.PI * 2), r = rnd(30, 56);
    emit(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.6, 1, { cols: kk ? ['#fffaf0', '#c4e8ff', '#7ab8f0'] : ['#ffe070', '#ffa630', '#ef6a3a'], ang: a + Math.PI, spread: 0.1, smin: 60 + 60 * k, smax: 100 + 80 * k, grav: 0, size: 4, lmin: 0.25, lmax: 0.4, layer: 1 }); }
}
{
  const hu = heroUpdate;
  heroUpdate = function (h, dt, control) {
    h.breathCd = Math.max(0, (h.breathCd || 0) - dt);
    const B = h.breath, down = control && Input.held.down, move = Input.held.left || Input.held.right;
    if (B) {
      if (!down || move || !h.onGround || h.dead || h.roll || h.kb > 0 || World.busy) { h.breath = null; h.breathCd = 1; floatW(heroCX(), h.y - 20, '끊김', UI.frame, 20); }
      else {
        B.t += dt; breathFx(h, B.t / BREATH.cast);
        if (B.t >= BREATH.cast) {
          h.breath = null; h.breathCd = BREATH.cd;
          healHero(stats().hp * BREATH.pct);
          Snd.sfx('heal'); shake(2);
          floatW(heroCX(), h.y - 34, isKael() ? '서리 숨' : '들이쉬기', isKael() ? '#9ad8ff' : UI.accent, 24, 1);
          emit(heroCX(), h.y + h.h * 0.5, 22, { cols: isKael() ? ['#fffaf0', '#c4e8ff'] : ['#fffaf0', '#ffe070', '#ffa630'], smin: 90, smax: 220, grav: 0, size: 4, lmax: 0.4, layer: 1 });
        }
      }
    } else if (down && !move && breathCan(h)) {
      h.breathHold = (h.breathHold || 0) + dt;
      if (h.breathHold >= BREATH.hold) { h.breathHold = 0; h.breath = { t: 0 }; h.heat -= BREATH.cost; h.vx = 0; Snd.sfx('buff'); }
    } else h.breathHold = 0;
    const r = hu(h, dt, h.breath ? false : control);
    // chain: the window opens when the roll that reaped ends
    const C = h.reapChain;
    if (C) {
      if (!C.armed) { if (!h.roll) { C.armed = 1; C.t = CHAIN.win; h.rollCd = 0; h.airRolled = false; } }
      else if (!h.roll) { if (C.t === CHAIN.win) h.rollCd = 0; C.t -= dt; if (C.t <= 0) h.reapChain = null; }
    }
    if (!P.flags.breathTip && h.heat >= BREATH.cost && P.hp < stats().hp * 0.7 && !World.busy && typeof toast === 'function') {
      P.flags.breathTip = 1; toast(isKael() ? `냉기 30: ${keyJ('down', '를')} 누르고 있으면 「서리 숨」` : `열기 30: ${keyJ('down', '를')} 누르고 있으면 「불씨 들이쉬기」`, UI.accent);
    }
    return r;
  };
}
{ // a hit breaks the breath
  const hh = hurtHero;
  hurtHero = function (...a) { const hp0 = P.hp, r = hh(...a), h = World.hero; if (h && h.breath && P.hp < hp0) { h.breath = null; h.breathCd = 1; floatW(heroCX(), h.y - 20, '끊김', UI.frame, 20); } return r; };
}
{ // chain rewards on top of the reap
  const rp = reap;
  reap = function (h, m) {
    const C = h.reapChain, n = C && C.armed && C.t > 0 ? C.n + 1 : 1;
    rp(h, m);
    h.reapChain = { n, armed: 0, t: 0 };
    if (n >= 2) {
      h.heat = Math.min(100, h.heat + CHAIN.heatStep * (n - 1));
      floatW(heroCX(), h.y - 52, `사슬 ×${n}`, isKael() ? '#9ad8ff' : '#ffe070', 24, 1);
    }
    if (n >= 3) P.mp = Math.min(stats().mp, P.mp + CHAIN.mp);
    if (n === 3) {
      const r = CHAIN.whirlR * TS, cx = heroCX(), cy = h.y + h.h / 2;
      addHit({ x: cx - r, y: cy - r, w: r * 2, h: r * 2, life: 0.2, pw: CHAIN.whirlPw, el: isKael() ? 'ice' : 'fire', pierce: 99, heat: 0, kb: 260 });
      Snd.sfx('bigboom'); shake(5);
      for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; emit(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20, 1, { cols: isKael() ? ['#fffaf0', '#c4e8ff', '#7ab8f0'] : ['#fffaf0', '#ffa630', '#ef6a3a'], ang: a + 1.2, spread: 0.2, smin: 160, smax: 260, grav: 0, size: 5, lmax: 0.4, layer: 1 }); }
    }
  };
}
{ // heat bar notch at 30 (breath cost) + the breath charge ring
  const hud = drawHUD;
  drawHUD = function () {
    hud();
    const h = World.hero; if (!h || Game.top() !== WorldMode) return;
    ctx.fillStyle = UI.ink; ctx.fillRect(HUD.heat.x + R2(HUD.heat.w * BREATH.cost / 100), HUD.heat.y, 2, HUD.heat.h);
    if (h.breath) { // 11차 확인: charge bar under the hero (frame well, accent fill)
      const [sx, sy] = camScr(heroCX(), h.y + h.h), x = sx - 18, y = sy + 6;
      ctx.fillStyle = UI.ink; ctx.fillRect(x, y, 36, 8); ctx.fillStyle = UI.frame; ctx.fillRect(x + 2, y + 2, 32, 4);
      ctx.fillStyle = isKael() ? '#9ad8ff' : UI.accent; ctx.fillRect(x + 2, y + 2, R2(32 * Math.min(1, h.breath.t / BREATH.cast)), 4);
    }
  };
}
