// ======================= 「목도리가 바람을 탄다」 (IDEAS 34차-5; user 2026-12-21 "캐릭터 모션이 부자연스러운데") =======================
// A short scarf tail drawn in code behind Rian's neck. It follows the body one beat late (a small verlet rope: gravity,
// drag, a pull from the wind), so running blows it back, stopping swings it forward, jumping lifts and drops it, and a
// fire cast flicks it forward. Indoors it barely moves; on windy maps it keeps fluttering. Only on the 64-cell Rian sheet
// (Kael and old 48-cell sheets are left alone). No save data, no balance change.
// Neck points per frame: the face centre found on hero.png (tools: skin colour, top rows), moved to the back of the collar.
// 2026-12-21: the Gemini sheet (REQ-ART-026) draws its own scarf, so the code scarf is off (SCARF_ON). The face table is
// still used by 07x_breathfog; values printed by assets/pipeline/hero_gemini.py (face centre x, y per frame).
const SCARF_ON = false;
const SCARF_FACE = [[33, 26], [33, 23], [33, 26], [33, 25], [33, 25], [33, 26], [33, 24], [33, 25], [33, 26], [33, 25], [33, 25], [33, 20], [33, 29], [33, 30], [33, 27], [33, 17], [33, 26], [33, 26], [33, 28], [33, 31], [33, 25], [33, 30], [33, 20], [33, 26], [33, 23], [33, 23], [33, 24], [33, 17]];
const SCARF_N = 6, SCARF_SEG = 3.2, SCARF_COL = ['#0d0a14', '#ef6a3a', '#ffa630'];
const scarfWind = () => {
  const m = World.m || {}, th = m.theme || '';
  if (th === 'temple' || th === 'mine' || th === 'cave' || th === 'tomb') return 0.15;
  if (/wind|snow|ice|frost/.test(th) || m.weather === 'snow' || m.weather === 'wind') return 1.6;
  return 0.6;
};
function scarfStep(h, ax, ay, flip) {
  let s = h._scarf; const now = gameTime;
  if (!s || s.world !== World.id || Math.abs(s.pts[0].x - ax) > 80 || Math.abs(s.pts[0].y - ay) > 80) {
    s = h._scarf = { world: World.id, t: now, pts: Array.from({ length: SCARF_N }, (_, i) => ({ x: ax - (flip ? -1 : 1) * i * SCARF_SEG, y: ay + i, px: ax - (flip ? -1 : 1) * i * SCARF_SEG, py: ay + i })) };
  }
  const dt = Math.min(0.05, Math.max(0, now - s.t)); s.t = now; if (dt <= 0) return s;
  const back = flip ? 1 : -1, w = scarfWind(), cast = h.castT > 0 ? 1 : 0;
  const p = s.pts; p[0].px = p[0].x; p[0].py = p[0].y; p[0].x = ax; p[0].y = ay;
  for (let i = 1; i < SCARF_N; i++) {
    const q = p[i], vx = (q.x - q.px) * 0.9, vy = (q.y - q.py) * 0.9; q.px = q.x; q.py = q.y;
    let fx = back * (90 + 120 * w * (0.6 + 0.4 * Math.sin(now * 7 + i))), fy = 260;
    if (cast) { fx += -back * 900; fy -= 200; } // the fire gust flicks it forward
    q.x += vx + fx * dt * dt; q.y += vy + fy * dt * dt;
  }
  for (let k = 0; k < 3; k++) for (let i = 1; i < SCARF_N; i++) { // keep the links SCARF_SEG apart
    const a = p[i - 1], b = p[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, f = (d - SCARF_SEG) / d;
    b.x -= dx * f; b.y -= dy * f;
  }
  return s;
}
{
  const dh0 = drawHeroSprite;
  drawHeroSprite = function (h, cx, cy, look, o = {}) {
    const sh = heroSheet(look);
    if (SCARF_ON && sh && sh.height === 64 && !/^kael/.test(look) && !h.dead && o.frame == null && !o.white && h === World.hero) {
      const fi = heroFrame(h), f = SCARF_FACE[fi];
      if (f) {
        const flip = (h.face < 0) !== !!sh.facesLeft, fx = flip ? 64 - f[0] : f[0];
        // the back of the collar: a few px behind the face, whichever way the sheet is drawn
        const ax = h.x + h.w / 2 + (fx - 32 - (h.face < 0 ? -5 : 5)) * BODY_K, ay = h.y + h.h + 2 + (f[1] - 57) * BODY_K;
        const s = scarfStep(h, ax, ay, h.face < 0);
        for (const [c, r] of [[SCARF_COL[0], 2], [SCARF_COL[1], 1]]) {
          ctx.fillStyle = c;
          for (let i = 1; i < SCARF_N; i++) { const q = s.pts[i], wv = i < SCARF_N - 1 ? r + 1 : r; ctx.fillRect(R2(q.x - cx - wv), R2(q.y - cy - wv), wv * 2, wv * 2); }
        }
        ctx.fillStyle = SCARF_COL[2]; const q1 = s.pts[1]; ctx.fillRect(R2(q1.x - cx - 1), R2(q1.y - cy - 2), 2, 2);
      }
    }
    return dh0.apply(this, arguments);
  };
}
