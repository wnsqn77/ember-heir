// ======================= 「입김이 보이는 추위」 (IDEAS 35차-5; user 2026-12-21 "캐릭터 모션이 부자연스럽다") =======================
// In cold places a small white puff leaves the mouth every 1.6 s; after running or rolling the breath comes faster and
// bigger, under 30% HP it comes in short broken pairs, and a fire skill sends a burst of steam off the body instead.
// Walking from the cold into a warm room makes the shoulders steam for 1.5 s ("thawing"). Standing NPCs breathe too.
// Cold = snow/ice/throne themes, or an outdoor map whose own cold() is on (Harven and the plains after the flame was
// stolen). Indoors (room/temple/cave) is warm. Kael grew up in Frostvale: his breath is fainter. Feel only, no save data.
let FOG = null;
const FOG_COLS = ['#fffaf0', '#d4cede'], FOG_WARM = { room: 1, temple: 1, cave: 1 };
function fogCold(m = World.m) {
  if (!m || FOG_WARM[m.theme]) return false;
  if (m.theme === 'snow' || m.theme === 'ice' || m.theme === 'throne') return true;
  return typeof m.cold === 'function' ? !!m.cold() : !!m.cold;
}
function fogPuff(x, y, face, big, faint) {
  const n = faint ? 2 : big ? 4 : 3;
  emit(x, y, n, { cols: FOG_COLS, ang: face > 0 ? -0.35 : Math.PI + 0.35, spread: 0.35, smin: big ? 25 : 15, smax: big ? 50 : 32, grav: -28, drag: 0.92, size: 2, lmin: 0.45, lmax: big ? 1.0 : 0.8, layer: 1 });
}
function fogMouth(h) { // just in front of the face; the 64-cell sheet has its face table in 07w_scarf
  const sh = heroSheet(heroLook()), fi = heroFrame(h), f = typeof SCARF_FACE !== 'undefined' && sh && sh.height === 64 && SCARF_FACE[fi];
  if (f) { const flip = (h.face < 0) !== !!sh.facesLeft, fx = flip ? 64 - f[0] : f[0]; return [h.x + h.w / 2 + (fx - 32) * BODY_K + h.face * 4, h.y + h.h + 2 + (f[1] - 62) * BODY_K]; }
  if (sh && sh.height === 96) return [h.x + h.w / 2 + h.face * 5, h.y + h.h + 2 + (heroFaceY(heroLook(), fi) - 94) * BODY_K];
  return [heroCX() + h.face * 6, h.y + 14];
}
{
  const up = heroUpdate;
  heroUpdate = function (h, dt, control) {
    const r = up.apply(this, arguments);
    if (h !== World.hero) return r;
    const cold = fogCold(), F = FOG || (FOG = { t: 0.8, map: World.id, wasCold: cold, steam: 0, cast: h.castAt, run: 0 }); // module state: the hero object is rebuilt on map load
    // warm room after the cold: the body steams for a moment
    if (F.map !== World.id) { if (F.wasCold && !cold) F.steam = 1.5; F.map = World.id; F.wasCold = cold; }
    if (F.steam > 0) {
      F.steam -= dt;
      if (Math.random() < dt * 10) emit(heroCX() + rnd(-8, 8), h.y + rnd(6, 20), 1, { cols: FOG_COLS, ang: -Math.PI / 2, spread: 0.3, smin: 10, smax: 25, grav: -30, drag: 0.95, size: 2, lmin: 0.5, lmax: 0.9, layer: 1 });
    }
    if (!cold || h.dead) { F.cast = h.castAt; return r; }
    // a fire skill: steam off the whole body instead of a breath
    if (h.castAt != null && h.castAt !== F.cast) {
      F.cast = h.castAt;
      if (!isKael()) { for (let i = 0; i < 6; i++) emit(heroCX() + rnd(-10, 10), h.y + rnd(8, h.h - 8), 1, { cols: FOG_COLS, ang: -Math.PI / 2, spread: 0.6, smin: 20, smax: 50, grav: -40, drag: 0.93, size: 2, lmin: 0.4, lmax: 0.8, layer: 1 }); F.t = 1.2; }
    }
    // breath rhythm: calm 1.6 s, after running/rolling 0.6 s, low HP short pairs
    if ((h.onGround && Math.abs(h.vx) > 20) || h.roll || h.dash) F.run = 1.8; else F.run = Math.max(0, F.run - dt);
    F.t -= dt;
    if (F.t <= 0) {
      const low = P.hp / stats().hp < 0.3, [mx, my] = fogMouth(h), faint = isKael();
      fogPuff(mx, my, h.face, F.run > 0, faint);
      if (low) { F.t = 0.25; F.pair = !F.pair; if (!F.pair) F.t = 0.9; }
      else F.t = F.run > 0 ? 0.6 : 1.6;
    }
    // villagers standing in the cold breathe as well (on screen only, slower and out of step)
    F.npc = (F.npc || 0) - dt;
    if (F.npc <= 0) {
      F.npc = 0.4;
      for (const e of World.ents) {
        if (e.type !== 'npc' || !World.vis(e)) continue;
        if (Math.abs(e.x - heroCX()) > 520) continue;
        e._fogT = (e._fogT == null ? Math.random() * 2 : e._fogT) - 0.4;
        if (e._fogT <= 0) { e._fogT = 1.8 + Math.random() * 0.6; fogPuff(e.x + (e.face || 1) * 6, e.y - 46, e.face || 1, false, false); }
      }
    }
    return r;
  };
}
Object.defineProperty(window, "__fog", { get: () => FOG }); // test hook
