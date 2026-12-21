// ======================= 「돌아보는 사람들」 (IDEAS 36차-5; user 2026-12-21 "캐릭터 모션이 부자연스럽다") =======================
// Standing villagers notice Rian: when he comes within 3 tiles they turn to him a beat late (0.3 s), and a second after
// he walks off they turn back the way they were facing. Wandering steps ease in and out and pause before turning
// (in 08_core's NPC wander loop). Only outside scripts (World.busy) so cutscenes keep their own facing. No save data.
{
  const up = heroUpdate;
  heroUpdate = function (h, dt, control) {
    const r = up.apply(this, arguments);
    if (h !== World.hero || World.busy || h.dead) return r;
    const hx = h.x + h.w / 2, hy = h.y + h.h;
    for (const e of World.ents) {
      if (e.type !== 'npc' || !e.look || e.moveTo || e.vx || e.noLook) continue;
      const near = Math.abs(e.x - hx) < 3 * TS && Math.abs(e.y - hy) < 70 && World.vis(e);
      if (near) {
        e.awayT = 0; e.lookT = (e.lookT || 0) + dt;
        const want = hx > e.x ? 1 : -1;
        if (e.lookT > 0.3 && e.face !== want) { if (e.face0 == null) e.face0 = e.face || 1; e.face = want; }
      } else if (e.face0 != null) {
        e.lookT = 0; e.awayT = (e.awayT || 0) + dt;
        if (e.awayT > 1.0) { e.face = e.face0; e.face0 = null; e.awayT = 0; }
      } else e.lookT = 0;
    }
    return r;
  };
}
