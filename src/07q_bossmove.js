// 2026-12-19 user: "보스 움직임이 너무 한정적이야, 다양한 패턴이 있으면 좋겠어"
// Movement patterns for every boss, mixed into the deck: 1 in the first phase, 2 in the middle, all of them in the last.
//   ground bosses (treant, crystal/forgekeeper/k_ifrit, giant/k_hardun): leap, charge, hop (back-hop + volley), stalk (close in + swipe)
//   floating casters (sirin/executor, kael): glide (cross the arena dropping shards), blink (appear behind the hero + volley)
//   heart: drift (slides to the far side raining shots)  ·  dragon: strafe (low pass across the arena)
// Each one is warned (0.75 s minimum in boss fights) and has a way out: roll through, jump, or keep distance.
const BMOVE = { leapT: 0.85, chargeSp: 560, stalkSp: 130, pw: 1.0 };
const BMOVE_SET = {
  ground: ['leap', 'charge', 'hop', 'stalk'],
  float: ['glide', 'blink'],
  heart: ['drift'],
  dragon: ['strafe'],
};
function bmoveKind(m) {
  const id = m.d.boss || m.id;
  if (id === 'heart') return 'heart';
  if (id === 'dragon') return 'dragon';
  if (m.fly || m.boss.fly || /^(sirin|kael)/.test(id)) return 'float';
  return 'ground';
}
const bmFire = m => (m.d.fire || 1) < 1 || /crystal|forgekeeper|dragon|executor/.test(m.id);
const bmArena = () => World.arena || [World.hero.x - 400, World.hero.x + 400];
const bmClampX = (m, x) => { const [a, b] = bmArena(); return clamp(x, a + 8, b - m.w - 8); };

// ground movement takes over the boss's own move() while m.gm is set
function bmGroundMove(m, dt) {
  const g = m.gm;
  m.vy = Math.min(MAXFALL, m.vy + GRAV * dt);
  m.vx = g.vx;
  const air = !m.onGround;
  physStep(m, dt);
  const [a, b] = bmArena();
  if (m.x < a + 4 || m.x + m.w > b - 4) { m.x = clamp(m.x, a + 4, b - m.w - 4); g.wall = 1; }
  if (g.vx) m.face = Math.sign(g.vx);
  if (air && m.onGround && g.land) { const f = g.land; g.land = null; f(); }
}

const BM = {
  // jump onto the hero's spot; landing sends a short shockwave both ways -> run out of the marked spot, jump the waves
  async leap(m) {
    const tx = bmClampX(m, heroCX() - m.w / 2), fy = World.arenaFloor || (m.y + m.h);
    warn(tx, fy - 24, m.w, 24, 0.8, null);
    m.shake = 0.4;
    if (!await bwA(m, 0.8)) return;
    m.shake = 0;
    const T = BMOVE.leapT;
    let landed = false;
    m.gm = { vx: (tx - m.x) / T, land: () => {
      landed = true; Snd.sfx('quake'); shake(9);
      const cx = m.x + m.w / 2, look = bmFire(m) ? 'firewave' : 'wave';
      shockwave(cx, m.y + m.h, -1, m, BMOVE.pw, 300, look); shockwave(cx, m.y + m.h, 1, m, BMOVE.pw, 300, look);
      emit(cx, m.y + m.h, 24, { cols: ['#d4cede', '#9a90aa', '#fffaf0'], ang: -Math.PI / 2, spread: 1.3, smin: 60, smax: 220, grav: 500, layer: 1 });
    } };
    m.vy = -GRAV * T / 2; m.onGround = false; m.y -= 2;
    for (let i = 0; i < 30 && !landed; i++) if (!await bwA(m, 0.05)) break;
    m.gm = null; m.vx = 0;
    await bwA(m, 0.6);
  },
  // warn a lane to the wall, then rush along it; hitting the wall shakes loose falling rocks -> jump over or roll through
  async charge(m) {
    const dir = Math.sign(heroCX() - (m.x + m.w / 2)) || m.face, [a, b] = bmArena(), fy = World.arenaFloor || (m.y + m.h);
    m.face = dir;
    const x0 = dir > 0 ? m.x + m.w : a, x1 = dir > 0 ? b : m.x;
    warn(x0, m.y + m.h * 0.35, Math.max(10, x1 - x0), m.h * 0.65, 0.85, null, { kind: 'beam' });
    m.shake = 0.6; Snd.sfx('roar');
    if (!await bwA(m, 0.85)) return;
    m.shake = 0;
    m.gm = { vx: dir * BMOVE.chargeSp };
    for (let i = 0; i < 60 && m.gm && !m.gm.wall; i++) { if (Math.random() < 0.6) emit(m.x + m.w / 2 - dir * m.w / 2, m.y + m.h, 2, { cols: ['#9a90aa', '#d4cede'], ang: -Math.PI / 2 - dir * 0.6, spread: 0.4, smin: 60, smax: 140, grav: 400, layer: 1 }); if (!await bwA(m, 0.05)) break; }
    const hit = m.gm && m.gm.wall;
    m.gm = null; m.vx = 0;
    if (hit && m.alive) {
      Snd.sfx('quake'); shake(10);
      for (let i = 0; i < 4; i++) icicle(clamp(m.x + m.w / 2 - dir * (80 + i * 70), a + 20, b - 20), m, 0.75, BMOVE.pw, bmFire(m) ? 'firedrop' : undefined);
      m.open = Math.max(m.open || 0, 0.8); // dazed for a moment
    }
    await bwA(m, 0.9);
  },
  // back-hop away from the hero, then a 3-shot fan -> walk into the gap between shots or roll
  async hop(m) {
    const away = -(Math.sign(heroCX() - (m.x + m.w / 2)) || m.face), [a, b] = bmArena();
    const room = away > 0 ? b - (m.x + m.w) : m.x - a, dist = clamp(room - 20, 0, 260);
    let landed = false;
    m.gm = { vx: away * dist / 0.6, land: () => { landed = true; Snd.sfx('step'); } };
    m.vy = -GRAV * 0.3; m.onGround = false; m.y -= 2;
    for (let i = 0; i < 24 && !landed; i++) if (!await bwA(m, 0.05)) break;
    m.gm = null; m.vx = 0;
    m.face = Math.sign(heroCX() - (m.x + m.w / 2)) || m.face;
    const sx = m.x + m.w / 2 + m.face * m.w * 0.35, sy = m.y + m.h * 0.45;
    warn(sx - 18, sy - 18, 36, 36, 0.75, null);
    if (!await bwA(m, 0.75)) return;
    const a0 = aimAt(sx, sy), fire = bmFire(m);
    Snd.sfx(fire ? 'fire' : 'ice');
    for (let i = -1; i <= 1; i++) eshot(sx, sy, a0 + i * 0.3, 280, m, BMOVE.pw, fire ? 'fireball' : 'ice', { w: 22, h: 22 });
    await bwA(m, 0.8);
  },
  // walk in on the hero, then a heavy swipe in front -> back off when it lifts its arm, or roll behind it
  async stalk(m) {
    m.gm = { vx: 0 };
    for (let i = 0; i < 24; i++) {
      const d = heroCX() - (m.x + m.w / 2);
      if (Math.abs(d) < m.w * 0.5 + 60) break;
      if (!m.gm) break; m.gm.vx = Math.sign(d) * BMOVE.stalkSp;
      if (!await bwA(m, 0.05)) { m.gm = null; return; }
    }
    m.gm = null; m.vx = 0;
    m.face = Math.sign(heroCX() - (m.x + m.w / 2)) || m.face;
    const ww = 110 + m.w * 0.3, sx = m.face > 0 ? m.x + m.w * 0.6 : m.x + m.w * 0.4 - ww, top = m.y + m.h * 0.3;
    warn(sx, top, ww, m.y + m.h - top, 0.75, () => {
      if (!m.alive) return; Snd.sfx('quake'); shake(6);
      haz({ x: sx, y: top, w: ww, h: m.y + m.h - top, life: 0.15, atk: m.d.atk, pw: 1.3, kind: 'phys', draw: 'smash', face: m.face });
    });
    m.shake = 0.75;
    await bwA(m, 1.5);
    m.shake = 0;
  },
  // float across to the far side of the hero, dropping shards along the path -> stand where it already passed
  async glide(m) {
    const [a, b] = bmArena(), dir = heroCX() > (a + b) / 2 ? -1 : 1, tx = dir > 0 ? b - m.w - 30 : a + 30, y = m.y;
    const fy = World.arenaFloor || (m.y + m.h + 100), x0 = Math.min(m.x, tx), x1 = Math.max(m.x, tx) + m.w;
    warn(x0, y, x1 - x0, m.h, 0.75, null, { kind: 'beam' });
    if (!await bwA(m, 0.75)) return;
    m.noTouch = false;
    const sx = m.x, steps = 14, fire = bmFire(m);
    for (let i = 1; i <= steps; i++) {
      m.x = lerp(sx, tx, i / steps); m.face = dir;
      if (i % 3 === 0) haz({ x: m.x + m.w / 2 - 9, y: m.y + m.h, w: 18, h: 28, vy: 120, grav: 1300, life: 3, atk: m.d.atk, pw: BMOVE.pw, kind: 'phys', draw: fire ? 'firedrop' : 'icicle', solid: 1, one: 1, freeze: fire ? 0 : 0.2 });
      if (!await bwA(m, 0.06)) return;
    }
    void fy;
    await bwA(m, 0.7);
  },
  // vanish and appear behind the hero, then a short aimed volley -> turn and dash away, or roll through it
  async blink(m) {
    const h = World.hero, side = -(h.face || 1), fy = World.arenaFloor || (h.y + h.h);
    const x = bmClampX(m, heroCX() + side * 170 - m.w / 2) + m.w / 2;
    if (!await teleport(m, x, Math.min(fy, h.y + h.h) - 30)) return;
    const sx = m.x + m.w / 2, sy = m.y + m.h * 0.45;
    warn(sx - 18, sy - 18, 36, 36, 0.75, null);
    if (!await bwA(m, 0.75)) return;
    const a0 = aimAt(sx, sy), fire = bmFire(m);
    Snd.sfx(fire ? 'fire' : 'ice');
    for (let k = 0; k < 3; k++) { eshot(sx, sy, a0 + (k - 1) * 0.12, 320, m, BMOVE.pw * 0.9, fire ? 'fireball' : 'ice'); if (!await bwA(m, 0.15)) return; }
    await bwA(m, 0.8);
  },
  // the heart slides to the far side, shots falling from it -> follow behind it
  async drift(m) {
    const [a, b] = bmArena(), tx = (m.x + m.w / 2 < (a + b) / 2) ? b - m.w - 20 : a + 20, sx = m.x;
    warn(Math.min(sx, tx), m.y + m.h, Math.abs(tx - sx) + m.w, 30, 0.8, null, { kind: 'beam' });
    if (!await bwA(m, 0.8)) return;
    for (let i = 1; i <= 20; i++) {
      m.x = lerp(sx, tx, i / 20);
      if (i % 3 === 0) eshot(m.x + m.w / 2, m.y + m.h * 0.8, Math.PI / 2 + rnd(-0.15, 0.15), 260, m, BMOVE.pw, 'ice');
      if (!await bwA(m, 0.07)) return;
    }
    await bwA(m, 0.6);
  },
  // the dragon swoops low across the arena and climbs back up -> duck under? no: get on a ledge or roll through
  async strafe(m) {
    const [a, b] = bmArena(), fy = World.arenaFloor, dir = m.x + m.w / 2 < (a + b) / 2 ? 1 : -1;
    const startX = dir > 0 ? a - m.w * 0.2 : b - m.w * 0.8, endX = dir > 0 ? b - m.w * 0.8 : a - m.w * 0.2, lowY = fy - m.h * 0.75;
    m.tx = startX; m.ty = fy - 300; m.fast = 4;
    if (!await bwA(m, 0.7)) { m.fast = 0; return; }
    warn(a, lowY + m.h * 0.2, b - a, m.h * 0.55, 0.85, null, { kind: 'beam' });
    if (!await bwA(m, 0.85)) { m.fast = 0; return; }
    m.ty = lowY; m.fast = 6; if (!await bwA(m, 0.3)) { m.fast = 0; return; }
    Snd.sfx('dash'); m.tx = endX; m.fast = 3.2; m.lockFace = 1; m.face = dir;
    for (let i = 0; i < 14; i++) { if (i % 3 === 0) emit(m.x + m.w / 2, m.y + m.h, 6, { cols: FIRE, ang: -Math.PI / 2, spread: 0.6, smin: 60, smax: 160, grav: 300, layer: 1 }); if (!await bwA(m, 0.08)) break; }
    m.lockFace = 0; m.ty = fy - 300; m.fast = 2;
    await bwA(m, 0.8); m.fast = 0;
  },
};
window.BOSS_MOVES = BM;

{
  const _bmFight = fight;
  fight = function (mons, o = {}) {
    const r = _bmFight(mons, o);
    for (const m of mons) if (m.boss && !m.bm) {
      const kind = bmoveKind(m), set = BMOVE_SET[kind]; m.bm = kind;
      const nb = m.boss, p = nb.pats, mv0 = nb.move;
      for (const k of set) nb[k] = BM[k];
      if (kind === 'ground') nb.move = function (mm, dt) { if (mm.gm) return bmGroundMove(mm, dt); if (mv0) return mv0.call(this, mm, dt); mm.vy = Math.min(MAXFALL, mm.vy + GRAV * dt); mm.vx = approach(mm.vx, 0, 600 * dt); physStep(mm, dt); };
      nb.pats = mm => {
        const l = p.call(nb, mm), ph = mm.phase || 0;
        const n = bossFinal(mm) ? set.length : ph >= 1 ? Math.min(2, set.length) : 1;
        // rotate which moves join so every fight sees a different mix
        const off = (mm.bmOff ??= Math.floor(Math.random() * set.length));
        const add = []; for (let i = 0; i < n; i++) add.push(set[(off + i) % set.length]);
        return l.concat(add);
      };
    }
    return r;
  };
}
