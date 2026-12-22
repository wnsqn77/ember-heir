// ======================= 화염구 손질 묶음 (IDEAS 42차-2 · 44차-2 · 45차-2) =======================
// Damage, MP and cooldowns are unchanged; these change where the fire goes and what it is good for.
//  42차-2 「빛나는 틈 쏘기」: while a boss holds a wind-up pose (11u_bossstance) a small light blinks on its upper body.
//          Fire that lands there in that window fills the stagger gauge x1.5 and calls out 「틈!」 (once per pattern).
//  44차-2 「화염구 세 가지 던지기」: hold ↑ to lob the fireball high, ↓ to send it low along the floor. No input = as before.
//  45차-2 「맞불」: a firebolt that meets a small enemy shot (not in boss fights) puts it out with a puff of steam, +1 heat.
//          From firebolt rank 3 (it pierces) the bolt keeps flying; below that it is spent.
// Rian only (Kael's ice skills are untouched).

// ---- 42차-2 ----
const weakWindow = m => m && m.boss && m.alive && m.stance && !m.snapT && !m.stPhase;
const weakPoint = m => [m.x + m.w / 2, m.y + m.h * 0.25];
{
  const dm0 = dmgMon;
  dmgMon = function (m, o) {
    const open = !isKael() && o.el === 'fire' && weakWindow(m) && m.stMark !== m.stT0 && o.y < m.y + m.h * 0.45;
    const d = dm0(m, o);
    if (open && d > 0 && m.stgMax && !(m.groggy > 0)) {
      m.stMark = m.stT0; m.stg = Math.min(m.stgMax, (m.stg || 0) + 200 * d / m.max); // the base adds 400*d/max: x1.5 in all
      const [wx, wy] = weakPoint(m);
      floatW(wx, wy - 10, '틈!', '#ffe070', 24, 1); emit(wx, wy, 10, { cols: ['#ffe070', '#fffaf0'], smin: 40, smax: 140, size: 4, lmax: 0.35, layer: 1 }); Snd.sfx('ok');
    }
    return d;
  };
}
{
  const bu = bossUpdate;
  bossUpdate = function (m, dt) { const s0 = m.stance && m.stT; bu(m, dt); if (m.stance && m.stT < (s0 || 1e9) && !m.stPhase) m.stT0 = gameTime; };
}
{
  const dm0 = drawMon;
  drawMon = function (m, cx, cy) {
    dm0(m, cx, cy);
    if (!isKael() && weakWindow(m) && m.stT > 0.12 && Math.floor(gameTime * 8) % 2 && m.stMark !== m.stT0) {
      const [wx, wy] = weakPoint(m), x = R2(wx - cx), y = R2(wy - cy);
      ctx.fillStyle = UI.ink; ctx.fillRect(x - 4, y - 4, 8, 8); ctx.fillStyle = '#ffe070'; ctx.fillRect(x - 3, y - 3, 6, 6);
    }
  };
}

// ---- 44차-2 ----
{
  const fb0 = A.fireball;
  A.fireball = function (r) {
    const n0 = World.hits.length, out = fb0.apply(this, arguments);
    const o = World.hits.length > n0 ? World.hits[World.hits.length - 1] : null, h = World.hero;
    if (!o || isKael() || o.draw !== 'ball') return out;
    if (Input.held.up && !Input.held.down) { o.vx = h.face * 300; o.vy = -330; o.grav = 520; o.life = 1.3; o.toss = 'up'; }
    else if (Input.held.down && !Input.held.up) {
      if (h.onGround) { o.y = h.y + h.h - 16; o.vx = h.face * 380; o.vy = 0; o.grav = 0; } // skim along the floor
      else { o.vx = h.face * 300; o.vy = 200; o.grav = 120; } // in the air: slant down
      o.toss = 'down';
    }
    return out;
  };
}

// ---- 45차-2 ----
const isEnemyShot = z => !z.hero && !z.harmless && (z.vx || z.vy) && z.w <= 30 && z.h <= 30 && z.life <= 6;
{
  const hu0 = hitsUpdate;
  hitsUpdate = function (dt) {
    hu0(dt);
    if (isKael() || (World.fight && World.fight.boss) || !World.haz.length) return;
    for (const o of World.hits) {
      if (o.dead || o.draw !== 'bolt') continue;
      const b = cbox(o);
      for (const z of World.haz) {
        if (z.dead || !isEnemyShot(z) || !ov(b, z)) continue;
        z.dead = 1;
        const x = z.x + z.w / 2, y = z.y + z.h / 2;
        emit(x, y, 8, { cols: ['#dcd4e4', '#fffaf0', '#9a90aa'], ang: -Math.PI / 2, spread: 1.4, smin: 20, smax: 70, grav: -60, size: 4, lmax: 0.5, layer: 1 });
        if (Snd.noise) Snd.noise(0.18, 0.06, 2600, 0, 0.7, 600);
        const h = World.hero; h.heat = Math.min(100, h.heat + 1);
        if (!(o.pierce > 0)) { endHit(o); break; }
        o.pierce--;
      }
    }
  };
}
