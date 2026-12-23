// ======================= never inside the ground (2026-12-23) =======================
// Since the forest was rebuilt, the wind ward pushed the hero into the step at x119~121 and left him there: he could walk neither way.
// liftOut: raise a body to the first free place above. The net below does it for any other push, and for saves made while stuck.
const inRock = h => [8, 32, h.h - 8].every(dy => World.tileAt(Math.floor((h.x + h.w / 2) / TS), Math.floor((h.y + dy) / TS)) === '#');
const anyRock = h => [2, 32, h.h - 2].some(dy => [2, h.w - 2].some(dx => World.tileAt(Math.floor((h.x + dx) / TS), Math.floor((h.y + dy) / TS)) === '#'));
function liftOut(h) {
  if (!anyRock(h)) return false; const y0 = h.y;
  for (let ty = Math.floor((h.y + h.h) / TS); ty > 1; ty--) { h.y = ty * TS - h.h; if (!anyRock(h)) { h.vy = 0; return true; } }
  h.y = y0; return false;
}
{
  let t = 0; const up = World.update;
  World.update = function (dt) {
    const r = up.call(this, dt), h = this.hero;
    if (!h || h.climb || h.dead || this.busy || !(inRock(h) || (h.onGround === false && anyRock(h) && Math.abs(h.vy) < 1))) t = 0;
    else if ((t += dt) > 0.4) { t = 0; liftOut(h); }
    return r;
  };
}
