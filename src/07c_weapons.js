// ===================== WEAPONS: unique effects (고유 효과) and weapon skills (무기 기술) =====================
// Stats and passive keys live on EQUIP (05_data.js); passives() merges e.pass. Here: the event hooks and the skill casts.
Object.assign(SFXID, {
  w_lava: { c: ['#ffe070', '#ef6a3a', '#c63a34', '#4a2e22'], shape: '용암 기둥 셋' },
  w_volcano: { c: ['#ffe070', '#ef6a3a', '#6e4630', '#2a1a18'], shape: '포물선 용암탄 → 폭발' },
  w_dragoncut: { c: ['#fffaf0', '#ffa630', '#ef6a3a', '#8e2230'], shape: '돌진 + 큰 초승달' },
  w_backdraft: { c: ['#fffaf0', '#82b6e2', '#ef6a3a', '#4a7eb6'], shape: '서리 섞인 고리 폭발' },
  w_wing: { c: ['#fffaf0', '#ffe070', '#ef6a3a', '#c63a34'], shape: '날개 고리' },
  w_fangrush: { c: ['#fffaf0', '#d4cede', '#ffa630', '#8e2230'], shape: 'X 베기 다섯' },
  w_ignar: { c: ['#fffaf0', '#ffe070', '#ffa630', '#ef6a3a'], shape: '하늘에서 불기둥' },
  w_claw: { c: ['#fffaf0', '#ffa630', '#ef6a3a', '#8e2230'], shape: '발톱 자국 셋' },
  w_oath: { c: ['#fffaf0', '#82b6e2', '#ffa630', '#4e4264'], shape: '내리꽂기 + 양옆 충격파' },
  w_rush: { c: ['#ffe070', '#ef6a3a', '#c63a34', '#5a1424'], shape: '붉은 잔상' },
  wfx: { c: ['#ffe070', '#ef6a3a', '#c63a34', '#5a1424'], shape: '무기 효과' },
});

const wpnId = () => P.eq.wpn;
// called from hitMon after damage lands (o = the hit, d = damage, crit)
function wpnOnHit(m, o, d, crit) {
  const w = wpnId(); if (o.wfx) return; // effects never chain off themselves
  if (w === 'staff2' && crit) { const s = stats(); if (P.mp < s.mp) { P.mp = Math.min(s.mp, P.mp + 3); floatW(heroCX(), World.hero.y - 14, '+3', '#82b6e2', 14); } }
  if (w === 'nightstaff' && m.alive && !m.boss && Math.random() < 0.08) {
    m.stun = Math.max(m.stun || 0, 1); m.vx = 0;
    floatW(m.x + m.w / 2, m.y - 20, '공포', '#8a6aa0', 15);
    fxMark('ring', m.x + m.w / 2, m.y + m.h / 2, 0.3, { cols: ['#c4e8ff', '#8a6aa0', '#3a2a5a', '#1e1830'], r0: 8, r1: 30, th: 4, ci: 1 });
  }
  if (w === 'staff3' && !o.kind && Math.random() < 0.12) {
    const x = m.x + m.w / 2, y = m.y + m.h / 2;
    setTimeoutW(0.08, () => {
      Snd.sfx('boom');
      addHit({ x, y, w: 90, h: 80, life: 0.1, pw: 0.5, el: 'fire', pierce: 99, heat: 0, kb: 80, draw: 'boom', fxid: 'w_volcano', light: 90, wfx: 1 });
      emit(x, y, 8, { cols: fxCols('w_volcano'), smin: 60, smax: 200, size: 4, lmax: 0.4, grav: 500, layer: 1 });
    });
  }
}
function wpnOnKill(m) {
  if (wpnId() === 'sword3') { const h = World.hero; h.heat = Math.min(100, h.heat + 6); }
  if (wpnId() === 'catstaff') healHero(stats().hp * 0.02, true);
}
function wpnOnHurt(src) {
  if (wpnId() !== 'ifritclaw') return;
  const h = World.hero;
  addHit({ x: heroCX(), y: h.y + 34, w: 170, h: 100, life: 0.1, pw: 0.6, el: 'fire', pierce: 99, heat: 0, kb: 160, wfx: 1 });
  for (let i = 0; i < 10; i++) emit(heroCX(), h.y + 40, 1, { cols: fxCols('w_lava'), ang: -Math.PI / 2, spread: 1.3, smin: 120, smax: 300, size: 4, grav: 900, lmax: 0.6, solid: 1, layer: 1 });
}

// ---- weapon skills ----
const WA = {
  lava() { // three columns marching forward
    const h = World.hero, f = h.face, x0 = heroCX();
    for (let i = 0; i < 3; i++) setTimeoutW(i * 0.14, () => {
      const x = x0 + f * (70 + i * 80), fy = floorY(x, h.y + 32);
      fxMark('rune', x, fy - 2, 0.15, { id: 'w_lava', w: 48 });
      addHit({ x, y: fy - 70, w: 54, h: 150, delay: 0.1, life: 0.22, pw: SKILLS.w_lava.pw(1), kind: 'hyb', el: 'fire', pierce: 99, heat: 3, kb: 140, draw: 'pillar', fxid: 'w_lava', light: 140,
        onStart: () => { Snd.sfx('boom'); fxMark('scar', x, fy - 2, 1, { id: 'w_lava', w: 56 }); for (let k = 0; k < 8; k++) emit(x + rnd(-18, 18), fy, 1, { cols: fxCols('w_lava'), ang: -Math.PI / 2, spread: 0.3, smin: 200, smax: 420, size: 4, lmax: 0.5, grav: 700, layer: 0 }); } });
    });
  },
  volcano() { // three lava bombs in a fan, each bursts where it lands
    const h = World.hero; Snd.sfx('fire');
    [[300, -380], [420, -300], [200, -440]].forEach(([vx, vy], i) => setTimeoutW(i * 0.07, () => {
      const boom = o => { if (o.boomed) return; o.boomed = 1; Snd.sfx('boom'); addHit({ x: o.x, y: o.y, w: 120, h: 100, life: 0.12, pw: SKILLS.w_volcano.pw(1), el: 'fire', pierce: 99, heat: 3, kb: 180, draw: 'boom', fxid: 'w_volcano', light: 140 }); fxMark('pop', o.x, o.y, 0.4, { id: 'w_volcano', r: 26 }); emit(o.x, o.y, 10, { cols: fxCols('w_volcano'), smin: 60, smax: 240, size: 4, lmax: 0.5, grav: 700, solid: 1, layer: 1 }); };
      addHit({ x: heroCX() + h.face * 14, y: h.y + 20, w: 22, h: 22, vx: h.face * vx, vy, grav: 900, life: 1.4, pw: 0, noDmg: 1, el: 'fire', wall: 1, draw: 'ball', light: 80,
        fx: o => { if (Math.random() < 0.5) emit(o.x, o.y, 1, { cols: ['#6e4630', '#4a2e22', '#2a1a18'], smin: 5, smax: 30, size: 4, lmax: 0.4, grav: -40, layer: 0 }); }, ground: 1, onHitAny: boom, onEnd: boom });
    }));
  },
  dragoncut() { // short invulnerable dash, then one big crescent
    const h = World.hero; Snd.sfx('slash'); heroGhost('#ffa630', 0.25);
    h.dash = { t: 0, dur: 0.18, dir: h.face, sp: 760 }; h.inv = Math.max(h.inv, 0.3);
    setTimeoutW(0.16, () => {
      Snd.sfx('slash'); Snd.sfx('fire'); shake(3);
      addHit({ x: heroCX() + h.face * 46, y: h.y + 30, w: 130, h: 90, life: 0.14, pw: SKILLS.w_dragoncut.pw(1), kind: 'hyb', el: 'fire', pierce: 99, heat: 5, kb: 260, draw: 'slash', fxid: 'w_dragoncut', dir: h.face, big: 1, light: 120 });
      for (let i = 0; i < 12; i++) emit(heroCX() + h.face * rnd(10, 110), h.y + rnd(0, 60), 1, { cols: fxCols('w_dragoncut'), smin: 20, smax: 120, size: 4, lmax: 0.35, layer: 1 });
    });
  },
  backdraft() { // frost-laced burst around the hero; clears status effects
    const h = World.hero; Snd.sfx('bigboom'); shake(5); h.st = {};
    addHit({ x: heroCX(), y: h.y + 32, w: 240, h: 170, life: 0.14, pw: SKILLS.w_backdraft.pw(1), el: 'fire', pierce: 99, heat: 4, kb: 320, draw: 'boom', fxid: 'w_backdraft', light: 200 });
    fxMark('ring', heroCX(), h.y + 32, 0.35, { id: 'w_backdraft', r0: 20, r1: 120, th: 8, ci: 1 });
    fxMark('ring', heroCX(), h.y + 32, 0.35, { id: 'w_backdraft', r0: 10, r1: 90, th: 4, ci: 3, t0: gameTime + 0.06 });
    for (let i = 0; i < 18; i++) emit(heroCX(), h.y + 32, 1, { cols: fxCols('w_backdraft'), smin: 120, smax: 320, size: 4, lmax: 0.45, layer: 1 });
  },
  wing() { // knockback ring + heal + brief invulnerability
    const h = World.hero, s = stats(); Snd.sfx('holy'); Snd.sfx('heal');
    addHit({ x: heroCX(), y: h.y + 32, w: 200, h: 130, life: 0.14, pw: SKILLS.w_wing.pw(1), el: 'fire', pierce: 99, heat: 2, kb: 380, light: 200 });
    healHero(s.hp * 0.15); h.inv = Math.max(h.inv, 1.5);
    for (const d of [-1, 1]) for (let i = 0; i < 4; i++) fxMark('ember', heroCX() + d * (12 + i * 10), h.y + 20 - i * 6, 0.5, { id: 'w_wing', t0: gameTime + i * 0.04, rise: 30 + i * 8 });
    fxMark('ring', heroCX(), h.y + 32, 0.4, { id: 'w_wing', r0: 16, r1: 100, th: 6, ci: 1 });
    heroGhost('#ffe070', 0.4);
  },
  fangrush() { // five quick X-slashes in front
    const h = World.hero;
    for (let i = 0; i < 5; i++) setTimeoutW(i * 0.09, () => {
      if (h.dead) return; Snd.sfx('slash');
      addHit({ x: heroCX() + h.face * 50, y: h.y + 32, w: 110, h: 80, life: 0.08, pw: SKILLS.w_fangrush.pw(1), kind: 'hyb', el: 'fire', pierce: 99, heat: 2, kb: i === 4 ? 220 : 30, dir: i % 2 ? -h.face : h.face });
      fxMark('xslash', heroCX() + h.face * (40 + i * 6), h.y + 30 + (i % 2 ? -6 : 6), 0.18, { id: 'w_fangrush', s: 26 + i * 4 });
    });
    h.castT = 0.5;
  },
  ignar() { // a column of fire on every monster on screen
    const h = World.hero; Snd.sfx('quake'); flash('#ffe070', 0.4); shake(4);
    const cx = World.cam.x, cy = World.cam.y;
    const targets = World.mons.filter(m => m.alive && !m.hidden && m.x + m.w > cx && m.x < cx + W && m.y + m.h > cy && m.y < cy + VIEW_H).slice(0, 10);
    if (!targets.length) for (let i = 0; i < 3; i++) targets.push({ x: heroCX() + h.face * (80 + i * 90) - 10, y: h.y, w: 20, h: 64, fake: 1 });
    targets.forEach((m, i) => setTimeoutW(0.1 + i * 0.06, () => {
      const x = m.x + m.w / 2, fy = m.fake ? floorY(x, h.y + 32) : m.y + m.h;
      addHit({ x, y: fy - 100, w: 60, h: 200, delay: 0.12, life: 0.25, pw: SKILLS.w_ignar.pw(1), el: 'fire', pierce: 99, heat: 0, kb: 120, draw: 'pillar', fxid: 'w_ignar', light: 200,
        onStart: () => { Snd.sfx('boom'); for (let k = 0; k < 8; k++) emit(x + rnd(-20, 20), fy - rnd(0, 160), 1, { cols: fxCols('w_ignar'), ang: Math.PI / 2, spread: 0.2, smin: 200, smax: 420, size: 4, lmax: 0.35, grav: 0, layer: 1 }); } });
    }));
  },
  claw() { // three claw rakes on the nearest enemy (or in front)
    const h = World.hero, m = nearMon(320, false); Snd.sfx('slash');
    for (let i = 0; i < 3; i++) setTimeoutW(i * 0.1, () => {
      if (h.dead) return; const tx = m && m.alive ? m.x + m.w / 2 : heroCX() + h.face * 90, ty = m && m.alive ? m.y + m.h / 2 : h.y + 32;
      Snd.sfx('slash'); addHit({ x: tx, y: ty, w: 70, h: 70, life: 0.08, pw: SKILLS.w_claw.pw(1), el: 'fire', pierce: 99, heat: 2, kb: i === 2 ? 160 : 20 });
      for (let k = 0; k < 3; k++) fxMark('glint', tx - 16 + k * 16 + (i - 1) * 4, ty - 10 + i * 8, 0.18, { id: 'w_claw', r: 8, diag: 1 });
      emit(tx, ty, 5, { cols: fxCols('w_claw'), smin: 40, smax: 140, size: 2, lmax: 0.3, layer: 1 });
    });
  },
  oath() { // slam: invulnerable while the blade goes down, then a shockwave runs out both ways
    const h = World.hero; h.inv = Math.max(h.inv, 0.5); heroGhost('#82b6e2', 0.3); Snd.sfx('slash');
    setTimeoutW(0.15, () => {
      Snd.sfx('quake'); shake(5); const fy = h.y + h.h;
      fxMark('ring', heroCX(), fy - 6, 0.3, { id: 'w_oath', r0: 10, r1: 70, th: 6, ci: 1 });
      for (const d of [-1, 1]) addHit({ x: heroCX() + d * 20, y: fy - 22, w: 44, h: 44, vx: d * 520, life: 0.45, pw: SKILLS.w_oath.pw(1), kind: 'hyb', el: 'fire', pierce: 99, heat: 3, kb: 220, draw: 'crescent', fxid: 'w_oath', dir: d, light: 100,
        fx: o => { if (Math.random() < 0.6) emit(o.x, o.y + 18, 1, { cols: fxCols('w_oath'), ang: -Math.PI / 2, spread: 0.4, smin: 60, smax: 160, size: 4, grav: 600, lmax: 0.4, layer: 1 }); } });
    });
  },
  rush() { // other skills' cooldowns run twice as fast for 6 s
    const h = World.hero; Snd.sfx('buff'); heroGhost('#c63a34', 0.4);
    h.buffs.rush = { t: 6, tick: (b, dt) => { if (Math.random() < dt * 14) emit(heroCX() + rnd(-12, 12), h.y + rnd(10, 60), 1, { cols: fxCols('w_rush'), ang: -Math.PI / 2, spread: 0.3, smin: 30, smax: 90, size: 2, lmax: 0.5, grav: -20, layer: 1 }); } };
    fxMark('ring', heroCX(), h.y + 34, 0.3, { id: 'w_rush', r0: 70, r1: 30, th: 4, ci: 1 });
  },
};

// first-time weapon from a boss
function bossWeapon(m) {
  const w = BOSS_WEAPON[m.id]; if (!w || P.flags['bw_' + m.id]) return;
  P.flags['bw_' + m.id] = 1; addItem(w);
  setTimeoutW(2.2, () => { Snd.sfx('learn'); toast(`[${rarOf(w).name}] ${EQUIP[w].name} 획득!  (${keyName('menu')} → 장비)`, rarOf(w).col); });
}
