// ======================= 「발이 땅을 안다」 (IDEAS 31차-5; 2026-12-21 user: "캐릭터 모션이 부자연스럽다") =======================
// Small traces where the hero's feet meet the ground: a puff and a quiet tick on each footfall of the run cycle,
// dust coloured by the map's ground, a two-stage landing (a hard fall bends the knees longer, doubles the dust and
// nudges the screen 1 px), a skid when turning at speed, and a one-frame arc behind the staff when a skill is thrown.
// Feel only: no speed, timing window or number changes. Old saves unaffected.
const FOOT_DUST = {
  plains: ['#c8b890', '#8a7a58', '#5e8a3a'], forest: ['#a8945e', '#6e5a3a', '#4e7a34'], ashwood: ['#9a90aa', '#6e6284', '#4e4264'],
  cave: ['#a08a6e', '#6e5a48', '#4a3c30'], snow: ['#fffaf0', '#d4e8f4', '#9ab8d4'], ice: ['#e4f2ff', '#a8cce8', '#6e94bc'],
  temple: ['#d4cede', '#9a90aa', '#ffd890'], throne: ['#e4f2ff', '#a8cce8', '#6e94bc'], lair: ['#c8a8a8', '#8a6a6a', '#5a3c3c'],
  room: ['#c8a888', '#8a6a4a', '#5a4030'], town: ['#c8b8a0', '#8a7a68', '#5e5448'],
};
const footDust = () => FOOT_DUST[World.m && World.m.theme] || ['#d4cede', '#9a90aa', '#6e6284'];
{
  const up = heroUpdate;
  heroUpdate = function (h, dt, control) {
    const air0 = !h.onGround, vy0 = h.vy, turn0 = h.turnT || 0, f0 = h.footF == null ? -1 : h.footF; // the frame seen last time: the run picture now moves on while drawing (11zy6), not in here
    h.footF = -1; h.footfall = 0;
    const r = up.apply(this, arguments);
    if (h.dead || h.climb) return r;
    const cols = footDust(), fx = heroCX(), fy = h.y + h.h - 2;
    // footfalls: run frames 4 and 7 are the wide-stride contacts (tools/pl_hero_anim.py run order)
    if (h.onGround && !h.roll && Math.abs(h.vx) > 20) {
      const f1 = heroFrame(h);
      h.footF = f1; if (f1 !== f0 && (f1 === 4 || f1 === 7)) {
        h.footfall = 1;
        emit(fx - h.face * 6, fy, 2, { cols, ang: h.face > 0 ? Math.PI : 0, spread: 0.5, smin: 20, smax: 60, grav: -20, drag: 0.9, size: 2, lmax: 0.25, layer: 1 });
        if (!World.sfxT) Snd.sfx('foot');
      }
    }
    // two-stage landing: a hard fall (> 700 px/s) keeps the knees bent ~2x longer, more dust, a 1 px nudge
    if (air0 && h.onGround && vy0 > 700) {
      h.landT = Math.max(h.landT || 0, 0.16); shake(1); Snd.sfx('land');
      for (const dir of [-1, 1]) emit(fx + dir * 10, fy, 5, { cols, ang: dir < 0 ? Math.PI : 0, spread: 0.3, smin: 60, smax: 160, grav: -20, drag: 0.9, size: 4, lmax: 0.4, layer: 1 });
    } else if (air0 && h.onGround && vy0 > 250) emit(fx, fy, 3, { cols, ang: -Math.PI / 2, spread: 1.4, smin: 20, smax: 60, grav: 80, size: 2, lmax: 0.25, layer: 1 });
    // turn skid: dust kicked forward under the braking foot
    if ((h.turnT || 0) > 0 && turn0 <= 0) emit(fx + h.face * 8, fy, 4, { cols, ang: h.face > 0 ? 0 : Math.PI, spread: 0.25, smin: 60, smax: 140, grav: 40, drag: 0.85, size: 2, lmax: 0.3, layer: 1 });
    return r;
  };
  // staff arc: the tip sweeps from behind-above to the release point in one frame
  const prep = skillPrep;
  skillPrep = function (id) {
    const r = prep.apply(this, arguments), sk = SKILLS[id]; if (!sk || sk.basic) return r;
    const h = World.hero, cx = heroCX(), cy = h.y + 30, col = isKael() ? ['#fffaf0', '#c4e8ff', '#82b6e2'] : ['#fffaf0', '#ffe070', '#ffa630'];
    for (let i = 0; i <= 6; i++) { const a = -Math.PI * 0.85 + i / 6 * Math.PI * 0.85, rr = 26; emit(cx + h.face * Math.cos(a) * rr, cy + Math.sin(a) * rr, 1, { cols: [col[Math.min(2, (6 - i) >> 1)]], smin: 0, smax: 4, grav: 0, size: 2, lmin: 0.06 + i * 0.012, lmax: 0.08 + i * 0.012, layer: 1 }); }
    return r;
  };
}
