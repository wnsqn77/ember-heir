// ---------- 「무게 있는 땅·얼음」 + 원소별 맞음 자국 (IDEAS 14차-2) ----------
// Draw-only, like 07r_fxweight.js: no hitbox, damage or timing changes. Palette colours only, no glow or gradients.

// hit chips by element: fire = embers rising + soot dots, ice = shards falling, earth = clods; physical keeps the white flash only
const _impactW = impactFx;
impactFx = function (m, dir, crit, o) {
  const r = _impactW(m, dir, crit, o);
  if (!o || (World.matT || 0) > gameTime) return r; // throttle ticking auras
  World.matT = gameTime + 0.05;
  const px = m.x + m.w / 2 - dir * m.w * 0.2, py = m.y + m.h * 0.45, n = crit ? 7 : 4;
  if (o.el === 'fire') {
    emit(px, py, n, { cols: [FIRE[1], FIRE[2], FIRE[3]], ang: -Math.PI / 2, spread: 0.9, smin: 50, smax: 140, grav: -60, size: 2, lmin: 0.25, lmax: 0.5, layer: 1 });
    fxMark('char', px, py, 0.5, { dir, seed: (m.x | 0) % 7 });
  } else if (o.el === 'ice') {
    emit(px, py, n + 2, { cols: [ICE[0], ICE[1], ICE[2]], ang: dir > 0 ? -0.4 : Math.PI + 0.4, spread: 0.9, smin: 90, smax: 220, grav: 800, size: 4, lmin: 0.25, lmax: 0.5, solid: 1, layer: 1 });
  } else if (o.mat === 'earth') {
    emit(px, m.y + m.h - 6, n + 2, { cols: ['#bf9058', '#6e4630', '#4e4264'], ang: -Math.PI / 2, spread: 1.1, smin: 80, smax: 220, grav: 900, size: 4, lmin: 0.3, lmax: 0.6, solid: 1, layer: 1 });
  }
  return r;
};

// volcano: the warning fang becomes a glowing crack; each column leaves soot
const _fxMarkW2 = fxMark;
fxMark = function (kind, x, y, life, o = {}) {
  if (kind === 'rockspike' && o.id === 'volcano') {
    _fxMarkW2('crack', x, y - 1, 0.5, { len: 34, back: true });
    _fxMarkW2('lavaglow', x, y, 0.22, {});
    setTimeoutW(0.45, () => _fxMarkW2('soot', x, y - 1, 1.4, { w: 80 }));
    return;
  }
  _fxMarkW2(kind, x, y, life, o);
};

// quake: the floor heaves outward in slabs as the wave passes
const _quakeW = A.quake;
A.quake = function (r) {
  _quakeW(r);
  const h = World.hero, fy = h.y + h.h;
  for (const d of [-1, 1]) for (let i = 0; i < 12; i++) { const x = heroCX() + d * (20 + i * 26); fxMark('slab', x, floorY(x, h.y + 20), 0.32, { t0: gameTime + i * 0.018 }); }
  void fy;
};

// absolute zero: a filled frost wave on detonation and frost creeping in at the screen edges for a second
const _azW = A.absolutezero;
A.absolutezero = function (r) {
  _azW(r);
  setTimeoutW(0.7, () => {
    fxMark('frostwave', heroCX(), World.hero.y + 34, 0.24, { r: 420 });
    fxMark('rime', 0, 0, 1.2, { screen: 1 });
  });
};

// stronger lava column (used by 화산 강림 and 불기둥): jagged stepped body, top cap, base splash
const _drawHitsW = drawHits;
drawHits = function (cx, cy, back) {
  for (const o of World.hits) if (o.draw === 'pillar') { o.draw = 'pillar2'; o._p2 = 1; }
  _drawHitsW(cx, cy, back);
  for (const o of World.hits) if (o._p2) {
    o.draw = 'pillar';
    if (!!(typeof HIT_BACK !== 'undefined' && HIT_BACK.pillar) !== !!back) continue; // same layer the stock column used
    const t2 = (o.t - (o.delay || 0)) / o.life; if (t2 < 0 || t2 > 1) continue;
    const x = R2(o.x - cx), top = R2(o.y - o.h / 2 - cy), bot = R2(o.y + o.h / 2 - cy), hw = R2(o.w / 2);
    const grow = Math.min(1, t2 / 0.2), y0 = R2(bot - (bot - top) * grow), fade = t2 > 0.7;
    for (let y = y0; y < bot; y += 4) {
      const j = Math.floor(y / 4 + o.t * 30), wob = (j % 3) * 2 - 2;
      const w0 = fade ? hw - 8 : hw;
      pxRect(x - w0 + wob, y, w0 * 2, 4, FIRE[4]);
      pxRect(x - w0 * 0.68 - wob, y, w0 * 1.36, 4, FIRE[2]);
      if (!fade) pxRect(x - w0 * 0.25, y, w0 * 0.5, 4, j % 4 ? FIRE[1] : FIRE[0]);
    }
    if (!fade) for (let i = 0; i < 3; i++) pxRect(x - hw * 0.6 + i * hw * 0.5 + ((Math.floor(o.t * 20) + i) % 2) * 4, y0 - 6 - (i % 2) * 6, 6, 6, i % 2 ? FIRE[2] : FIRE[3]);
    pxRect(x - hw - 8, bot - 4, hw * 2 + 16, 4, FIRE[3]);
  }
};

const _fxDrawW2 = fxDraw;
fxDraw = function (cx, cy, back) {
  _fxDrawW2(cx, cy, back);
  const now = gameTime;
  for (const m of FXM) {
    if (!!m.back !== !!back) continue;
    const k = (now - m.t0) / m.life; if (k < 0 || k >= 1) continue;
    const x = R2(m.x - cx), y = R2(m.y - cy);
    switch (m.kind) {
      case 'char': { // a few scorch dots stuck on the target spot
        for (let i = 0; i < 4; i++) pxRect(x + ((i * 5 + m.seed) % 9) - 4 - m.dir * i * 3, y + ((i * 7 + m.seed) % 7) - 3, 2, 2, i % 2 ? '#342a48' : FIRE[3]);
        break;
      }
      case 'lavaglow': { // flat bright slot in the crack just before the column
        if (Math.floor(now * 20) % 2) pxRect(x - 18, y - 4, 36, 4, FIRE[1]); else pxRect(x - 12, y - 4, 24, 4, FIRE[2]);
        break;
      }
      case 'slab': { // a floor slab lifts and drops back
        const lift = R2(10 * Math.sin(k * Math.PI));
        pxRect(x - 12, y - lift, 24, 8, '#6e4630'); pxRect(x - 12, y - lift, 24, 2, '#bf9058');
        if (lift > 3) pxRect(x - 10, y - lift + 8, 20, lift, '#0d0a14');
        break;
      }
      case 'frostwave': { // 1 white frame, 1 ice frame, then a broken shard rim
        const r = m.r;
        if (k < 0.25) pxDisc(x, y, r * 0.6, ICE[0]);
        else if (k < 0.5) { pxDisc(x, y, r * 0.75, ICE[1]); pxDisc(x, y, r * 0.4, ICE[0]); }
        else { const rr = r * (0.8 + (k - 0.5) * 0.4); for (let i = 0; i < 24; i++) if (i % 3) { const a = i / 24 * Math.PI * 2; pxRect(R2(x + Math.cos(a) * rr) - 4, R2(y + Math.sin(a) * rr) - 4, 8, 8, i % 2 ? ICE[2] : ICE[1]); } }
        break;
      }
    }
  }
  if (back) return;
  for (const m of FXM) if (m.kind === 'rime') { // frost at the screen edges, steps out at the end
    const k = (now - m.t0) / m.life; if (k < 0 || k >= 1) continue;
    const d = k < 0.15 ? k / 0.15 : k > 0.75 ? (1 - k) / 0.25 : 1, VH = typeof VIEW_H !== 'undefined' ? VIEW_H : H;
    for (let i = 0; i < 40; i++) {
      const L = R2((14 + ((i * 37) % 23)) * d), s = i * 32;
      if (L < 2) continue;
      const c = i % 3 ? ICE[1] : ICE[0];
      if (s < W) { pxRect(s, 0, 32, L, c); pxRect(s, VH - L, 32, L, c); }
      if (s < VH) { pxRect(0, s, L, 32, c); pxRect(W - L, s, L, 32, c); }
    }
  }
};
