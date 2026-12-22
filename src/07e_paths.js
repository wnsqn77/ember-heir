// ---------- 소환사 (B) and 용암법사 (D) skill actions + the summon (ally) system ----------
// Allies live in World.allies. They never collide with tiles except the golem's floor; they deal damage through addHit like every skill.
function sumMul() { const p = passives(); return 1 + (p.sumDmg || 0); }
function sumDur(t) { return t * (1 + (passives().sumDur || 0)); }
function sumHit(o) { // a summon's hit: summon damage bonus + 영혼의 끈 heal on hit
  o.pw *= sumMul(); o.heat = o.heat ?? 0.5; o.sum = 1; o.tree = o.tree || 'B'; // summons follow 정신
  const heal = passives().sumHeal || 0;
  if (heal) { const prev = o.onHit; o.onHit = (oo, m, d) => { if (prev) prev(oo, m, d); healHero(stats().hp * heal, true); }; }
  return addHit(o);
}
function allies() { return World.allies || (World.allies = []); }
function nearestMon(x, y, range) { let best = null, bd = range; for (const m of World.mons) { if (!m.alive || m.hidden || m.spawnT > 0) continue; const d = Math.hypot(m.x + m.w / 2 - x, m.y + m.h / 2 - y); if (d < bd) { bd = d; best = m; } } return best; }

function summonSpirits(r) {
  const h = World.hero, n = 1 + (passives().sumCount || 0), life = sumDur(16);
  const list = allies().filter(a => a.kind === 'spirit');
  for (let i = 0; i < n; i++) {
    let a = list[i];
    if (!a) { a = { kind: 'spirit', x: heroCX(), y: h.y, t: 0, shotT: 0.3 + i * 0.2, slot: i }; allies().push(a); }
    a.r = r; a.life = life; a.t0 = gameTime;
    fxMark('ring', a.x, a.y + 10, 0.3, { id: 'spirit', r0: 6, r1: 30, th: 4, ci: 1 });
  }
}
function allyUpdate(dt) {
  const h = World.hero; if (!World.allies || !h) return;
  for (const a of World.allies) {
    a.t += dt; a.life -= dt;
    if (a.kind === 'spirit') {
      // float beside the hero's shoulder, a little behind
      const tx = heroCX() + h.face * (14 - a.slot * 34), ty = h.y - 30 - a.slot * 6 + Math.sin(a.t * 3 + a.slot) * 5; // over the hero's head (Igni keeps the space behind)
      a.x += (tx - a.x) * Math.min(1, dt * 6); a.y += (ty - a.y) * Math.min(1, dt * 6);
      a.shotT -= dt * (1 + (passives().sumRate || 0));
      if (a.shotT <= 0) {
        const m = pairMarked(a, 320) || nearestMon(a.x, a.y, 320); // 어울림 지능+정신 (06c)
        if (m) {
          a.shotT = 0.9; const ang = Math.atan2(m.y + m.h / 2 - a.y, m.x + m.w / 2 - a.x);
          sumHit({ x: a.x, y: a.y, w: 14, h: 14, vx: Math.cos(ang) * 420, vy: Math.sin(ang) * 420, life: 0.9, pw: SKILLS.spirit.pw(a.r), el: 'fire', wall: 1, draw: 'bolt', light: 40 });
          if (!World.sfxT) Snd.sfx('fire');
        } else a.shotT = 0.2;
      }
      if (Math.random() < dt * 8) emit(a.x, a.y + 6, 1, { cols: fxCols('firebolt'), ang: Math.PI / 2, spread: 0.4, smin: 10, smax: 30, grav: -60, size: 2, lmax: 0.3, layer: 1 });
    } else if (a.kind === 'kael') { kaelAllyUpdate(a, dt); continue;
    } else if (a.kind === 'elda') { eldaAllyUpdate(a, dt); continue;
    } else if (a.kind === 'rian') { rianAllyUpdate(a, dt); continue;
    } else if (a.kind === 'golem') {
      const m = pairGuard(a, 420) || nearestMon(a.x + a.w / 2, a.y + a.h / 2, 420); // 어울림 정신+인내 (06c)
      a.atkT -= dt;
      if (a.slamT > 0) a.slamT -= dt;
      if (a.rushT > 0) pairRush(a, dt); // 어울림 힘+정신 (06c)
      else if (a.st === 'wind') { a.vx = 0; a.wT -= dt; if (a.wT <= 0) { a.st = 'move'; a.atkT = 1.3; a.slamT = 0.3; golemSlam(a); } }
      else if (m) {
        const dx = m.x + m.w / 2 - (a.x + a.w / 2); a.face = Math.sign(dx) || a.face;
        if (Math.abs(dx) < m.w / 2 + 50 && a.atkT <= 0) { a.st = 'wind'; a.wT = 0.35; }
        else a.vx = Math.abs(dx) > 30 ? a.face * 120 : 0;
      } else { const dx = heroCX() - h.face * 50 - (a.x + a.w / 2); a.vx = Math.abs(dx) > 30 ? Math.sign(dx) * 140 : 0; if (a.vx) a.face = Math.sign(a.vx); }
      a.vy = Math.min(MAXFALL, a.vy + GRAV * dt); physStep(a, dt);
      if (a.y > World.h * TS || Math.abs(heroCX() - a.x) > 700) { a.x = heroCX() - a.w / 2 - h.face * 40; a.y = h.y + h.h - a.h; a.vy = 0; }
      // it soaks enemy shots that touch it
      for (const z of World.haz) if (z.one && !z.dead && ov(a, z)) { z.dead = 1; z.life = 0; a.hitT = 0.12; emit(z.x + z.w / 2, z.y + z.h / 2, 6, { cols: ['#fffaf0', '#9a90aa'], smin: 40, smax: 120, size: 4, lmax: 0.25, layer: 1 }); }
      a.hitT = Math.max(0, (a.hitT || 0) - dt);
    }
    if (a.life <= 0) { a.dead = 1; emit(a.x + (a.w || 0) / 2, a.y + (a.h || 0) / 2, 10, { cols: ['#ffa630', '#9a90aa', '#4e4264'], smin: 30, smax: 120, size: 4, lmax: 0.4, layer: 1 }); }
  }
  World.allies = World.allies.filter(a => !a.dead);
}
function golemSlam(a) {
  Snd.sfx('quake'); shake(3);
  const x = a.x + a.w / 2 + a.face * 40;
  sumHit({ x, y: a.y + a.h - 24, w: 110, h: 60, life: 0.1, pw: SKILLS.golem.pw(a.r), el: 'fire', pierce: 99, kb: 220, heat: 1, mat: 'earth' });
  fxMark('ring', x, a.y + a.h - 4, 0.25, { id: 'golem', r0: 10, r1: 56, th: 4, ci: 1 });
  emit(x, a.y + a.h, 14, { cols: ['#bf9058', '#6e4630', '#ef6a3a'], ang: -Math.PI / 2, spread: 1.2, smin: 60, smax: 200, grav: 600, size: 4, lmax: 0.5, solid: 1, layer: 1 });
}
// keep summons when the map changes: put them back beside the hero
function alliesFollow() {
  const h = World.hero; if (!World.allies || !h) return;
  for (const a of World.allies) { if (a.kind === 'golem' || a.kind === 'kael' || a.kind === 'rian' || a.kind === 'elda') { a.x = heroCX() - a.w / 2 - h.face * 40; a.y = h.y + h.h - a.h; a.vy = 0; } else { a.x = heroCX(); a.y = h.y; } }
}
// ---- drawing (pixel shapes on the 2x grid, palette colours only) ----
function drawAllies(cx, cy) {
  if (!World.allies) return;
  for (const a of World.allies) {
    const fade = a.life < 1.5 && Math.floor(gameTime * 8) % 2;
    if (a.kind === 'kael') { drawHeroSprite(a, cx, cy, 'kael'); continue; }
    if (a.kind === 'elda') { if (!a.away) drawNPC({ look: 'elda', x: a.x + a.w / 2, y: a.y + a.h, face: a.face, t: a.anim, vx: a.vx }, cx, cy); continue; }
    if (a.kind === 'rian') { drawHeroSprite(a, cx, cy, a.look || 'hero0'); continue; }
    if (a.kind === 'spirit') {
      if (fade) ctx.globalAlpha = 0.5;
      if (ASSET_MAN.pl_s_spirit2) drawAnim('pl_s_spirit2', a.t * 8 + a.slot, a.x - cx, a.y - cy + 26, { scale: 2, flip: World.hero.face < 0 }); // PixelLab ember wisp, 2x like the other spell effects
      ctx.globalAlpha = 1;
    } else if (a.kind === 'golem') {
      // PixelLab lava golem: walk strip, wind-up = atk frames 0-2, slam follow-through = 3-5
      const key = a.st === 'wind' || a.slamT > 0 ? 'pl_s_golem_atk' : 'pl_s_golem';
      const fi = a.st === 'wind' ? Math.min(2, Math.floor((0.35 - a.wT) / 0.35 * 3)) : a.slamT > 0 ? 3 + Math.min(2, Math.floor((0.3 - a.slamT) / 0.1)) : Math.abs(a.vx) > 5 ? Math.floor(a.t * 8) : 0;
      const bx = a.x + a.w / 2 - cx + (a.st === 'wind' ? (Math.floor(gameTime * 30) % 2 ? 1 : -1) : 0), by = a.y + a.h - cy + 2, y = R2(by - 86);
      if (fade) ctx.globalAlpha = 0.5;
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(R2(a.x - cx + 4), R2(a.y + a.h - cy - 3), a.w - 8, 4);
      const gs = (window.FXW && FXW.golemScale) || 1; // drawn bigger than its hitbox so it reads as heavier than a spider
      if (a.hitT > 0) { const fr = animFrame(key, fi); ctx.save(); ctx.translate(R2(bx - 32 * gs) + (a.face < 0 ? 64 * gs : 0), R2(by - 64 * gs)); ctx.scale(a.face < 0 ? -gs : gs, gs); ctx.drawImage(whiteOf(fr), 0, 0); ctx.restore(); }
      else drawAnim(key, fi, bx, by, { scale: gs, flip: a.face < 0 });
      ctx.globalAlpha = 1;
      // life bar in the ally colour
      const bw = 36, f = clamp(a.life / a.max, 0, 1); ctx.fillStyle = UI.ink; ctx.fillRect(R2(a.x + a.w / 2 - cx - bw / 2 - 2), y - 10, bw + 4, 6); ctx.fillStyle = '#8cae52'; ctx.fillRect(R2(a.x + a.w / 2 - cx - bw / 2), y - 8, R2(bw * f), 2);
    }
  }
}

Object.assign(A, {
  // ----- B: 소환사 -----
  spirit(r) { Snd.sfx('learn'); summonSpirits(r); },
  golem(r) {
    const h = World.hero, life = sumDur(12);
    let a = allies().find(o => o.kind === 'golem');
    if (!a) { a = { kind: 'golem', w: 40, h: 52, vx: 0, vy: 0, face: h.face, t: 0, atkT: 0.5, st: 'move' }; allies().push(a); }
    a.x = heroCX() + h.face * 50 - a.w / 2; a.y = h.y + h.h - a.h - 40; a.vy = 0; a.r = r; a.life = a.max = life;
    Snd.sfx('quake'); shake(3);
    emit(a.x + a.w / 2, a.y + a.h + 40, 20, { cols: ['#ffe070', '#ef6a3a', '#bf9058'], ang: -Math.PI / 2, spread: 1, smin: 80, smax: 240, grav: 400, size: 4, lmax: 0.5, layer: 1 });
  },
  // ----- D: 용암법사 -----
  spikes(r) {
    const h = World.hero, f = h.face; Snd.sfx('quake');
    for (let i = 0; i < 4; i++) setTimeoutW(0.04 + i * 0.07, () => {
      const x = heroCX() + f * (60 + i * 52), fy = floorY(x, h.y + 20);
      addHit({ x, y: fy - 30, w: 46, h: 60, life: 0.1, pw: SKILLS.spikes.pw(r), pierce: 99, heat: 3, kb: 60, mat: 'earth', lift: 1 });
      fxMark('rockspike', x, fy, 0.45, { id: 'spikes', s: 0.8 + i * 0.12 });
      emit(x, fy, 6, { cols: ['#d4cede', '#bf9058', '#6e4630'], ang: -Math.PI / 2, spread: 0.9, smin: 60, smax: 180, grav: 700, size: 4, lmax: 0.5, solid: 1, layer: 1 });
      if (i === 0) shake(2);
    });
  },
  magma(r) {
    const h = World.hero, f = h.face; Snd.sfx('throw');
    addHit({ x: heroCX() + f * 14, y: h.y + 20, w: 20, h: 20, vx: f * 300, vy: -300, grav: 1100, life: 1.4, pw: 0, noDmg: 1, el: 'fire', wall: 1, draw: 'ball', ground: 1, light: 70,
      onEnd: o => {
        const fy = floorY(o.x, o.y - 10); Snd.sfx('fire');
        const pool = addHit({ x: o.x, y: fy - 14, w: 170, h: 28, life: 4, pw: SKILLS.magma.pw(r), el: 'fire', pierce: 99, heat: 1, tick: 0.4, draw: 'lavapool', light: 90, burnBonus: 0.1 });
        emit(o.x, fy, 14, { cols: fxCols('meteor'), ang: -Math.PI / 2, spread: 1, smin: 60, smax: 200, grav: 700, size: 4, lmax: 0.5, solid: 1, layer: 1 });
        void pool;
      } });
  },
  quake(r) {
    const h = World.hero; Snd.sfx('bigboom'); shake(8); kick(0, 4);
    const fy = h.y + h.h;
    for (const m of World.mons) if (m.alive && !m.fly && Math.abs(m.x + m.w / 2 - heroCX()) < 330 && Math.abs(m.y + m.h - fy) < 80) m.stun = Math.max(m.stun, m.boss ? 0 : 0.8);
    addHit({ x: heroCX(), y: fy - 40, w: 660, h: 80, life: 0.12, pw: SKILLS.quake.pw(r), pierce: 99, heat: 4, kb: 120, stun: 0.8, ground: 1, grounded: 1, mat: 'earth' });
    for (const d of [-1, 1]) for (let i = 1; i <= 6; i++) setTimeoutW(i * 0.03, () => { const x = heroCX() + d * i * 52; fxMark('rockspike', x, floorY(x, h.y + 20), 0.35, { id: 'spikes', s: 0.85 }); }); // quake hit is 80 tall
    fxMark('ring', heroCX(), fy - 4, 0.3, { id: 'quake', r0: 20, r1: 150, th: 6, ci: 1 });
  },
  volcano(r) {
    const h = World.hero, x0 = World.cam.x + 40, span = W - 80;
    for (let i = 0; i < 8; i++) setTimeoutW(0.15 + i * 0.12, () => {
      const m = World.mons.filter(o => o.alive && !o.hidden)[i]; const x = m ? m.x + m.w / 2 : x0 + ((i * 0.618 + 0.2) % 1) * span;
      const fy = floorY(x, (m ? m.y : h.y) - 10);
      fxMark('rockspike', x, fy, 0.3, { id: 'volcano', s: 0.6 });
      setTimeoutW(0.2, () => {
        Snd.sfx('boom'); shake(3);
        addHit({ x, y: fy - 90, w: 70, h: 180, life: 0.3, pw: SKILLS.volcano.pw(r), el: 'fire', pierce: 99, heat: 0, kb: 200, draw: 'pillar', light: 180 });
        emit(x, fy, 16, { cols: fxCols('meteor'), ang: -Math.PI / 2, spread: 0.6, smin: 120, smax: 360, grav: 800, size: 6, lmax: 0.7, solid: 1, layer: 1 });
      });
    });
  },
});
