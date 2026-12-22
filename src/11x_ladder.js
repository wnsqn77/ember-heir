// ======================= 「손으로 오르는 사다리」 (IDEAS 40차-5) =======================
// The ladder keeps its hitbox rules and its average speed (135); it gains a hand-over-hand rhythm and the body
// is dragged onto it, hauled over the top, and steps off at the bottom instead of snapping.
//  grab: the picture slides from where Rian stood to the rungs in 0.08 s (a small knee bend from the ground)
//  climb: 0.24 s beat — pull 0.14 s at x1.35, change hands 0.1 s at x0.5 (average 135)
//  stop: the body settles 2 px over 0.1 s
//  top: the body is drawn coming up from below for 0.2 s, knee dust; input works from the first frame
//  down from the top: drawn starting 12 px higher, turning onto the ladder for 0.15 s
//  bottom: a small squash and a footstep; holding ↓ for over 1 s slides palms at x2 with wood dust
//  hit on the ladder: one hand slips, 2 px shake for 0.2 s
const LAD = { pull: 0.14, swap: 0.1, fast: 1.0 };
{
  const up0 = World.update;
  World.update = function (dt) {
    const h = this.hero, was = h && h.climb, x0 = h && h.x, y0 = h && h.y, hp0 = P.hp;
    const r = up0.call(this, dt);
    if (!h || h.dead) return r;
    const L = h.lad || (h.lad = { ox: 0, oy: 0, t: 0, down: 0, shake: 0, mv: 0 });
    if (h.climb && !was) { // grabbed
      L.ox = x0 - h.x; L.oy = h.y - y0 > 3 ? -12 : 0; L.t = 0; L.down = 0;
      if (h.onGround || L.oy) { h.sqy = 0.94; h.sqx = 1.04; }
    }
    if (h.climb) {
      const dy = h.climbMv >= 0.149 ? Math.sign(h.y - y0) : 0;
      if (dy) {
        L.t += dt; const ph = L.t % (LAD.pull + LAD.swap), f = ph < LAD.pull ? 1.35 : 0.5;
        L.down = dy > 0 ? L.down + dt : 0;
        const fast = L.down > LAD.fast ? 2 : 1, extra = (f * fast - 1) * 135 * dt * dy;
        if (extra) stepY(h, extra);
        if (fast > 1 && Math.random() < 0.5) emit(heroCX() + rnd(-6, 6), h.y + 26, 1, { cols: ['#94663e', '#bf9058', '#ffa630'], ang: -Math.PI / 2, spread: 0.6, smin: 10, smax: 40, grav: 200, size: 2, lmax: 0.35, layer: 1 });
        L.mv = 1;
      } else if (L.mv) { L.mv = 0; L.oy = Math.min(L.oy, -2); L.down = 0; } // settle
      if (P.hp < hp0) L.shake = 0.2;
    } else if (was) { // let go
      L.t = 0; L.down = 0;
      if (h.onGround && h.y < y0 - 2) { L.oy = 20; emit(heroCX(), h.y + h.h, 2, { cols: ['#9a90aa', '#6e6284'], smin: 10, smax: 40, size: 3, lmax: 0.3, layer: 1 }); } // hauled over the top
      else if (h.onGround) { h.sqy = 0.95; h.sqx = 1.04; Snd.sfx('step'); } // stepped off the bottom
      else if (h.vy < 0) { h.sqx = 1.08; h.sqy = 0.94; } // kicked off
    }
    // ease the drawing offsets back to zero
    const k = Math.min(1, dt / 0.08);
    L.ox -= L.ox * k; if (Math.abs(L.ox) < 0.5) L.ox = 0;
    L.oy -= L.oy * Math.min(1, dt / (L.oy > 0 ? 0.2 : 0.12)); if (Math.abs(L.oy) < 0.5) L.oy = 0;
    L.shake = Math.max(0, L.shake - dt);
    return r;
  };
}
{
  const dh0 = drawHeroSprite;
  drawHeroSprite = function (h, cx, cy, look, o) {
    const L = h && h === World.hero && h.lad;
    if (!L || (!L.ox && !L.oy && !L.shake)) return dh0(h, cx, cy, look, o);
    const sx = L.shake ? (Math.floor(gameTime * 30) % 2 ? 2 : -2) : 0;
    ctx.save(); ctx.translate(R2(L.ox + sx), R2(L.oy)); const r = dh0(h, cx, cy, look, o); ctx.restore(); return r;
  };
}
