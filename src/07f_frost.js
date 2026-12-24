// ===================== FROST (Kael's second story) =====================
// ice element: fire creatures crack under it, frost creatures shrug part of it off; freezing = stun + ice block
const isKael = () => !!P && P.hero === 'kael';
const heatName = () => isKael() ? '냉기' : '열기';
function iceMul(m) { const f = m.d.fire ?? 1; return m.d.ice ?? (f < 1 ? 1.3 : f >= 1.3 ? 0.8 : 1); }
function isFrozen(m) { return (m.frzUntil || 0) > gameTime; }
function freezeMon(m, dur) {
  if (!m.alive || m.boss) return;
  const p = stats().p; dur += p.frzDur || 0;
  m.stun = Math.max(m.stun || 0, dur); m.frzUntil = Math.max(m.frzUntil || 0, gameTime + dur); m.vx = 0;
  emit(m.x + m.w / 2, m.y + m.h / 2, 8, { cols: ICE, smin: 30, smax: 110, size: 4, lmax: 0.4, layer: 1 });
  if (!m.frzFx || gameTime - m.frzFx > 0.6) { m.frzFx = gameTime; floatW(m.x + m.w / 2, m.y - 8, '빙결', '#c4e8ff', 16); }
}
// a translucent ice block over frozen monsters (flat pixel blocks, no glow)
function drawFrozen(m, cx, cy) {
  if (!isFrozen(m)) return;
  const x = R2(m.x - cx - 4), y = R2(m.y - cy - 4), w = R2(m.w + 8), h = R2(m.h + 8), left = m.frzUntil - gameTime;
  if (left < 0.4 && Math.floor(gameTime * 12) % 2) return; // blink before it breaks
  ctx.globalAlpha = 0.32; ctx.fillStyle = '#82b6e2'; ctx.fillRect(x, y, w, h); ctx.globalAlpha = 1;
  ctx.fillStyle = '#c4e8ff'; ctx.fillRect(x, y, w, 2); ctx.fillRect(x, y, 2, h);
  ctx.fillStyle = '#4a7eb6'; ctx.fillRect(x, y + h - 2, w, 2); ctx.fillRect(x + w - 2, y, 2, h);
  ctx.fillStyle = '#fffaf0'; ctx.fillRect(x + 4, y + 4, 4, 2); ctx.fillRect(x + 4, y + 6, 2, 4);
}
// hooks called from dmgMon
function iceDmgMul(m, o, p) {
  let k = 1;
  if (o.el === 'ice') k *= iceMul(m);
  if (p.vsFrozen && isFrozen(m)) k *= 1 + p.vsFrozen;
  return k;
}
// 동결 공명: ice on a frozen foe bursts into shards that spread the cold; fire on a frozen foe flashes into a steam blast
const STEAM = ['#fffaf0', '#d4cede', '#9a90aa', '#6e6284'];
function frostResonance(m, o) {
  if (!isFrozen(m) || o.reso || (m.resoT || 0) > gameTime) return;
  const x = m.x + m.w / 2, y = m.y + m.h / 2;
  if (o.el === 'ice') {
    m.resoT = gameTime + 0.6; Snd.sfx('ishot');
    for (let i = 0; i < 4; i++) { const a = -Math.PI / 2 + (i - 1.5) * 0.9; const sh = addHit({ x, y, w: 12, h: 10, vx: Math.cos(a) * 380, vy: Math.sin(a) * 380, grav: 600, life: 0.45, pw: 0.45, el: 'ice', pierce: 1, wall: 1, heat: 0.5, reso: 1, frz: 0.7, frzCh: 0.5, draw: 'icebolt' }); sh.hitSet.set(m, 0); }
    fxMark('glint', x, y, 0.15, { id: 'shards', r: 10 });
  } else if (o.el === 'fire') {
    m.resoT = gameTime + 0.8; m.frzUntil = 0; m.stun = Math.min(m.stun || 0, 0.15);
    Snd.sfx('boom'); shake(3);
    addHit({ x, y, w: 130, h: 96, life: 0.1, pw: 1.3, fixed: o.fixed ? o.fixed * 1.3 : 0, pierce: 99, heat: 2, kb: 180, reso: 1 });
    emit(x, y, 22, { cols: STEAM, smin: 40, smax: 200, size: 6, lmax: 0.7, grav: -120, drag: 1, layer: 1 });
    fxMark('ring', x, y, 0.3, { cols: STEAM, r0: 16, r1: 70, th: 6, ci: 1 });
    floatW(x, m.y - 44, '증기 폭발!', '#fffaf0', 20);
  }
}
function iceOnHit(m, o, p) {
  if (m.alive) frostResonance(m, o);
  if (o.el !== 'ice' || !m.alive) return;
  if (o.frz && (o.frzCh == null || Math.random() < o.frzCh)) freezeMon(m, o.frz);
  else if (p.freezeCh && Math.random() < p.freezeCh) freezeMon(m, 0.9);
}
HITDRAW.icebolt = function (o, x, y) {
  const d = Math.sign(o.vx) || 1, ang = Math.atan2(o.vy || 0, o.vx || d), cx = Math.cos(ang), cy = Math.sin(ang);
  for (let i = 1; i <= 2; i++) pxRect(x - cx * i * 8 - 1, y - cy * i * 8 - 1, 2, 2, i < 2 ? '#c4e8ff' : '#4a7eb6');
  pxPoly([[x + cx * 10, y + cy * 10], [x - cy * 4, y + cx * 4], [x - cx * 6, y - cy * 6], [x + cy * 4, y - cx * 4]], '#82b6e2');
  pxPoly([[x + cx * 7, y + cy * 7], [x - cy * 2, y + cx * 2], [x - cx * 2, y - cy * 2], [x + cy * 2, y - cx * 2]], '#fffaf0');
};
Object.assign(A, {
  icebolt(r) {
    const h = World.hero; Snd.sfx('ishot');
    const pierce = r >= 5 ? 2 : r >= 3 ? 1 : 0;
    const bx = heroCX() + h.face * 14, by = h.y + 28, [avx, avy] = aimAssist(bx, by + 7, h.face, 560);
    addHit({ x: bx, y: by, w: 18, h: 14, vx: avx, vy: avy, life: 0.72, pw: SKILLS.icebolt.pw(r), el: 'ice', pierce, wall: 1, heat: 2, kb: 50, draw: 'icebolt', light: 40,
      fx: o => { if (Math.random() < 0.3) emit(o.x, o.y, 1, { cols: ICE, smin: 5, smax: 30, lmax: 0.3, size: 2, grav: 30, layer: 0 }); },
      onEnd: o => { emit(o.x, o.y, 5, { cols: fxCols('icebolt'), smin: 30, smax: 110, lmax: 0.3, size: 4, layer: 1 }); fxMark('glint', o.x, o.y, 0.12, { id: 'icebolt', r: 6 }); } });
  },
  shards(r) {
    const h = World.hero; Snd.sfx('ice');
    for (let i = -2; i <= 2; i++) {
      const a = (h.face > 0 ? 0 : Math.PI) + i * 0.16 * h.face;
      addHit({ x: heroCX() + h.face * 12, y: h.y + 28, w: 16, h: 12, vx: Math.cos(a) * 520, vy: Math.sin(a) * 520, life: 0.5, pw: SKILLS.shards.pw(r), el: 'ice', pierce: 2, wall: 1, heat: 1, kb: 40, draw: 'icebolt', light: 30 });
    }
    fxMark('ring', heroCX() + h.face * 18, h.y + 28, 0.18, { id: 'shards', r0: 10, r1: 40, th: 4, ci: 1 });
  },
  glacier(r) {
    const h = World.hero, m = nearMon(380, true);
    const x = m ? m.x + m.w / 2 : heroCX() + h.face * 180, fy = floorY(x, m ? m.y + m.h - 10 : h.y + 32);
    Snd.sfx('ice'); fxMark('rune', x, fy - 2, 0.2, { id: 'glacier', w: 56 });
    addHit({ x, y: fy - 70, w: 56, h: 140, delay: 0.16, life: 0.22, pw: SKILLS.glacier.pw(r), el: 'ice', pierce: 99, heat: 6, frz: 1.2, kb: 60, light: 120,
      onStart: o => { Snd.sfx('quake'); shake(3); fxMark('icespike', x, fy, 0.9, { s: 1.3 }); fxMark('icespike', x - 22, fy, 0.7, { s: 0.7 }); fxMark('icespike', x + 22, fy, 0.75, { s: 0.8 }); for (let i = 0; i < 12; i++) emit(x + rnd(-20, 20), fy, 1, { cols: ICE, ang: -Math.PI / 2, spread: 0.2, smin: 160, smax: 380, size: 4, lmax: 0.4, layer: 0 }); } });
  },
  frostarmor(r) {
    const h = World.hero; Snd.sfx('buff'); Snd.sfx('ice');
    h.buffs.wall = { t: 12, ice: 1, red: 0.15 + 0.05 * r, tickT: 0, tick: (b, dt) => { b.tickT -= dt; if (Math.random() < 0.2) { const a = rnd(0, Math.PI * 2); emit(heroCX() + Math.cos(a) * 30, h.y + 34 + Math.sin(a) * 34, 1, { cols: ICE, ang: Math.PI / 2, spread: 0.3, smin: 10, smax: 40, lmax: 0.4, size: 2, layer: 0 }); } if (b.tickT <= 0) { b.tickT = 0.5; addHit({ x: heroCX(), y: h.y + 32, w: 76, h: 66, life: 0.05, pw: SKILLS.frostarmor.pw(r), el: 'ice', pierce: 99, heat: 1, kb: 40, frz: 0.6, frzCh: 0.35 }); } } };
    fxMark('ring', heroCX(), h.y + 34, 0.25, { id: 'frostarmor', r0: 70, r1: 34, th: 4, ci: 2 });
  },
  absolutezero(r) {
    const h = World.hero, cam = World.cam; Snd.sfx('ice'); flash('#c4e8ff', 0.6); slowMo(0.2, 0.5, 1);
    const ms = World.mons.filter(m => m.alive && !m.hidden && m.x + m.w > cam.x && m.x < cam.x + W);
    for (const m of ms) { freezeMon(m, 3); fxMark('icespike', m.x + m.w / 2, m.y + m.h, 1.2, { s: 1.4 }); }
    fxMark('ring', heroCX(), h.y + 34, 0.5, { id: 'absolutezero', r0: 30, r1: 380, th: 14, ci: 1 });
    setTimeoutW(0.7, () => {
      Snd.sfx('bigboom'); shake(10); hitStop(0.08, true); flash('#fffaf0', 0.8);
      addHit({ x: cam.x + W / 2, y: cam.y + H / 2, w: W + 60, h: H + 60, life: 0.12, pw: SKILLS.absolutezero.pw(r), el: 'ice', pierce: 99, heat: 0, kb: 160 });
      for (let i = 0; i < 50; i++) emit(cam.x + rnd(0, W), cam.y + rnd(0, H), 1, { cols: ICE, smin: 40, smax: 240, size: 6, lmax: 0.7, layer: 1 });
    });
  },
});
