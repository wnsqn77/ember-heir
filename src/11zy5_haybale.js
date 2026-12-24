// ===================== 엠버 평원의 「구르는 건초 더미」 (2026-12-23, IDEAS 74차-4·74차-5) =====================
// The first map had nothing to play with. Round bales lie on its rises: hit one and it rolls down (the rolling-log rules). Fire sets it alight: the flame
// grows as it runs, burns what it passes, and at a wall or after a few seconds it bursts. Water puts it out. This is where the game teaches "hit it and it rolls".
const HAY = { r: 44, pw: 1.4, lit: 2, burst: 1.6, life: 3.2, rad: 96 };
function hayLight(L) { L.lit = 0.01; L.pw = HAY.lit; Snd.sfx('fire'); emit(L.x, L.y - 22, 14, { cols: FIRE, ang: -Math.PI / 2, spread: 1, smin: 40, smax: 170, grav: -80, size: 6, lmax: 0.6, layer: 1 }); }
function hayBurst(L) {
  const x = L.x, y = L.y - 22; Snd.sfx('boom'); shake(5); L.lit = 0;
  emit(x, y, 34, { cols: FIRE, smin: 80, smax: 320, grav: 200, size: 8, lmax: 0.8, layer: 1 }); emit(x, y, 14, { cols: ['#e6c48e', '#bf9058', '#94663e'], smin: 60, smax: 240, grav: 500, size: 5, lmax: 0.9, layer: 1 });
  for (const m of World.mons) if (m.alive && !(m.boss && !(World.fight && World.fight.boss === m)) && Math.abs(m.x + m.w / 2 - x) < HAY.rad + m.w / 2 && Math.abs(m.y + m.h / 2 - y) < HAY.rad) { dmgMon(m, { x, y, pw: HAY.burst, kind: 'mag', kb: 220, heat: 1, prop: 'hay' }); if (!L.hit || !L.hit.has(m)) L.n = (L.n || 0) + 1; }
}
LOG_KIND.hay = { w: HAY.r, h: HAY.r, v: 340, name: '건초 더미', cols: ['#e6c48e', '#bf9058', '#94663e', '#6e4630'],
  step(L, dt) {
    if (L.st !== 'roll') {
      L.ang = 0; L.lit = 0; L.pw = HAY.pw;
      if (L.st === 'rest' && !P.flags.hayTip && !World.busy && World.hero.onGround && Math.abs(heroCX() - L.x) < 170 && Math.abs(World.hero.y + World.hero.h - L.y) < 80) { P.flags.hayTip = 1; toast('건초 더미다. 쳐서 굴려 보자', UI.accent); }
      return;
    }
    L.ang = (L.ang || 0) + L.vx * dt / (HAY.r / 2);
    if (Math.random() < dt * 22) emit(L.x - Math.sign(L.vx) * 16, L.y - 4, 1, { cols: L.K.cols, ang: -Math.PI / 2, spread: 1.1, smin: 30, smax: 120, grav: 400, size: 4, lmax: 0.5, layer: 1 });
    if (!L.lit) { for (const o of World.hits) if (!o.dead && o.w && o.el === 'fire' && !(o.delay && o.t < o.delay) && Math.abs(o.x - L.x) < (o.w + HAY.r) / 2 + 10 && Math.abs(o.y - (L.y - 22)) < ((o.h || 8) + HAY.r) / 2 + 10) { hayLight(L); break; } return; }
    L.lit += dt; const wx = Math.floor((L.x + Math.sign(L.vx) * HAY.r * 0.4 + L.vx * dt) / TS), wy = Math.floor((L.y - 22) / TS), c = World.tileAt(Math.floor(L.x / TS), Math.floor((L.y - 6) / TS));
    if (c === '~') { L.lit = 0; Snd.sfx('melt'); return; }
    if (Math.random() < dt * (20 + L.lit * 14)) emit(L.x + rnd(-16, 16), L.y - rnd(8, 40), 1, { cols: FIRE, ang: -Math.PI / 2, spread: 0.5, smin: 40, smax: 130, grav: -90, size: 6, lmax: 0.6, layer: 1 });
    for (const m of World.mons) if (m.alive && !m.boss && L.hit.has(m) && !m.burn) m.burn = { t: 3, k: 0, dps: Math.max(1, Math.round(hstat('mag') * 0.25)), prop: 'hay' };
    if (solidT(wx, wy) || L.lit > HAY.life) { hayBurst(L); L.t = 9; } // logStep ends it this frame
  },
  draw(L, cx, cy) {
    const x = R2(L.x - cx), y = R2(L.y - cy) - 22 + 2; if (x < -80 || x > W + 80) return; const im = hayImg();
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.floor((L.ang || 0) / (Math.PI / 2)) * Math.PI / 2); ctx.drawImage(im, -im.width, -im.height, im.width * 2, im.height * 2); ctx.restore();
    if (L.lit) { const s = 0.9 + Math.min(1.1, L.lit * 0.5); drawFlame(x - 10, y + 6, s * 0.8); drawFlame(x + 9, y + 8, s * 0.7); drawFlame(x, y - 6, s); }
  } };
let hayCv = null;
function hayImg() { // 24x24 art dots: a bale of loose straw held by two ropes. Stands in until REQ-ART-097
  if (IMG.hay_bale) return IMG.hay_bale; if (hayCv) return hayCv; const c = mk(24, 24), g = c.getContext('2d'), r = n => { const v = Math.sin(n * 91.7) * 9301.3; return v - Math.floor(v); };
  const R = a => 9.8 + r(Math.floor((a + 4) * 5)) * 1.9, inside = (x, y, k) => { const dx = x - 11.5, dy = y - 11.5; return Math.hypot(dx, dy) <= R(Math.atan2(dy, dx)) - k; };
  for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) if (inside(x, y, 0)) { const up = x + y < 19; g.fillStyle = !inside(x, y, 1) ? '#0d0a14' : up ? '#bf9058' : x + y > 28 ? '#6e4630' : '#94663e'; g.fillRect(x, y, 1, 1); }
  for (let i = 0; i < 46; i++) { const x = 2 + r(i) * 19, y = 2 + r(i + 50) * 19, n = 2 + Math.floor(r(i + 99) * 4), s = r(i + 7) < 0.5 ? 1 : -1; g.fillStyle = ['#e6c48e', '#bf9058', '#94663e', '#6e4630'][Math.floor(r(i + 31) * 4)]; for (let k = 0; k < n; k++) { const a = Math.floor(x + k), b = Math.floor(y + s * k * 0.5); if (inside(a, b, 1.2)) g.fillRect(a, b, 1, 1); } }
  for (const x of [7, 16]) for (let y = 0; y < 24; y++) if (inside(x, y, 1)) { g.fillStyle = y < 12 ? '#6e4630' : '#4a2e22'; g.fillRect(x, y, 1, 1); }
  return hayCv = c;
}
LOGS.plains = [[23, 8, 'hay'], [62, 11, 'hay'], [114, 10, 'hay'], [44, 28, 'hay'], [108, 27, 'hay']];

// ---------- 74차-5: hitting a thing back holds the picture for a moment and leaves lines behind it ----------
{
  const lf = logFoe; logFoe = function (L) { const was = L.foe; lf(L); if (was && !L.foe && L.st === 'roll') { L.backT = gameTime; hitStop(0.07, true); } };
  const dh = drawHits; drawHits = function (cx, cy, back) {
    if (back && logMap === World.m) for (const L of logs) if (L.st === 'roll' && !L.foe && gameTime - (L.backT ?? -9) < 0.7) { const d = Math.sign(L.vx), n = L.K.h; ctx.fillStyle = '#ffe070'; for (let i = 0; i < 4; i++) { const len = 24 + ((i * 29) % 40); ctx.fillRect(R2(L.x - cx - d * (L.K.w / 2 + 6) - (d > 0 ? len : 0)), R2(L.y - cy - n * (0.2 + i * 0.22)), len, 2); } }
    return dh.apply(this, arguments);
  };
}
