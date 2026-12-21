// ---------- 「고밀도 도트 이펙트 & 캐릭터 연출」 (07t_fxpolish.js) ----------
// Visual-only upgrade layer on top of 07b_skillfx / 07l_fxv2 / 07r_fxweight / 07s_fxweight2.
// Strict ART_GUIDE compliance: 32-color PALETTE only, 2x2 art-pixel grid, stepped alpha (qa),
// zero gradients/blur/glow, zero hitbox/damage/cooldown/timing changes.
{
  const INK = '#0d0a14';
  const _hit0 = {
    ball: HITDRAW.ball,
    meteor: HITDRAW.meteor,
    beam: HITDRAW.beam,
    sun: HITDRAW.sun,
    crescent: HITDRAW.crescent,
    cone: HITDRAW.cone,
    dragonslash: HITDRAW.dragonslash,
    lavapool: HITDRAW.lavapool,
    xslash: HITDRAW.xslash,
  };

  // 1. Fireball projectile: velocity-aligned flame ribbon tail + crisp dark rim + bright core
  HITDRAW.ball = function (o, x, y, k) {
    const c = fxCols(o.fxid || 'fireball');
    const sp = Math.hypot(o.vx || 0, o.vy || 0) || 1;
    const ux = (o.vx || 1) / sp, uy = (o.vy || 0) / sp;
    const px = -uy, py = ux;
    const f = Math.floor(o.t * 18);
    const r = 10 + (f % 2) * 2;
    // stepped ribbon tail opposite travel vector
    for (let i = 5; i >= 1; i--) {
      const sway = Math.sin(o.t * 22 + i * 1.4) * 3;
      const tx = x - ux * (i * 8 + 2) + px * sway;
      const ty = y - uy * (i * 8 + 2) + py * sway;
      const tr = Math.max(2, r - i * 1.6);
      pxDisc(tx, ty, tr + 1, i > 3 ? c[3] : c[2]);
      if (i <= 3) pxDisc(tx, ty, Math.max(2, tr - 2), i === 1 ? c[0] : c[1]);
    }
    // outer ink edge for figure-ground pop on bright/busy backgrounds
    pxDisc(x, y, r + 4, INK);
    pxDisc(x, y, r + 2, c[3]);
    pxDisc(x, y, r, c[2]);
    pxDisc(x - ux * 1, y - uy * 1, r - 4, c[1]);
    pxDisc(x + ux * 2, y + uy * 2, 4, '#fffaf0');
    // orbiting embers
    for (let i = 0; i < 4; i++) {
      const a = o.t * 13 + i * Math.PI / 2;
      pxRect(x + Math.cos(a) * (r + 6) - 2, y + Math.sin(a) * (r + 6) - 2, 4, 4, i % 2 ? '#ffe070' : '#ffa630');
    }
  };

  // 2. Meteor: blazing diagonal comet shroud + cracked basalt boulder + leading bow shock
  HITDRAW.meteor = function (o, x, y, k) {
    const c = fxCols('meteor');
    const sp = Math.hypot(o.vx || 0, o.vy || 1) || 1;
    const ux = (o.vx || 0) / sp, uy = (o.vy || 1) / sp;
    const px = -uy, py = ux;
    const f = Math.floor(o.t * 20);
    // wide stepped comet tail
    for (let i = 7; i >= 1; i--) {
      const wob = ((i + f) % 3 - 1) * 3;
      const tx = x - ux * i * 13 + px * wob;
      const ty = y - uy * i * 13 + py * wob;
      const tr = Math.max(4, 18 - i * 2);
      pxDisc(tx, ty, tr + 2, i > 4 ? '#5a1424' : '#c63a34');
      pxDisc(tx, ty, Math.max(2, tr - 2), i > 3 ? '#ef6a3a' : '#ffa630');
      if (i <= 2) pxDisc(tx, ty, Math.max(2, tr - 6), '#ffe070');
      if (i % 2 === 1) pxRect(tx + px * (tr + 2), ty + py * (tr + 2), 4, 4, '#ffe070');
    }
    // bow-shock crescent ahead of the boulder
    const ang = Math.atan2(uy, ux);
    pxArc(x - ux * 2, y - uy * 2, 20, ang - 0.9, ang + 0.9, 6, '#ffa630');
    pxArc(x - ux * 1, y - uy * 1, 20, ang - 0.65, ang + 0.65, 2, '#fffaf0');
    // basalt core with ink outline and glowing magma cracks
    pxDisc(x, y, 16, INK);
    pxDisc(x, y, 14, c[3]);
    pxDisc(x - ux * 2 + px * 2, y - uy * 2 + py * 2, 10, c[2]);
    pxLine(x - 6, y - 4, x + 4, y + 6, '#ffa630', 2);
    pxLine(x + 2, y - 8, x - 4, y + 2, '#ef6a3a', 2);
    pxDisc(x + ux * 6, y + uy * 6, 4, '#ffe070');
    pxRect(x + ux * 8 - 2, y + uy * 8 - 2, 4, 4, '#fffaf0');
  };

  // 3. Holy Fire Beam: ink-framed multi-band shaft + traveling diamond nodes
  HITDRAW.beam = function (o, x, y, k) {
    const c = fxCols('holyfire');
    const x0 = x - o.w / 2;
    const hh = k < 0.35 ? 14 : k < 0.7 ? 10 : 4;
    // dark contrast framing so bright gold reads sharply on any stage
    pxRect(x0, y - hh - 4, o.w, (hh + 4) * 2, INK);
    for (let i = 0; i < o.w; i += 8) {
      const z = ((Math.floor(i / 8) + Math.floor(o.t * 42)) % 2) * 2;
      pxRect(x0 + i, y - hh - z, 8, (hh + z) * 2, c[3]);
      pxRect(x0 + i, y - Math.max(2, hh - 2) - (z ? 0 : 2), 8, Math.max(4, (hh - 2) * 2), c[2]);
    }
    pxRect(x0, y - Math.max(2, R2(hh * 0.55)), o.w, Math.max(4, R2(hh * 1.1)), c[1]);
    pxRect(x0, y - 2, o.w, 4, c[0]);
    // traveling flare diamonds along the beam
    const step = 48, off = (o.t * 320) % step;
    for (let xx = x0 + off; xx < x0 + o.w - 8; xx += step) {
      pxStar(xx, y, hh > 6 ? 10 : 6, c[0], Math.floor(o.t * 16) % 2);
    }
  };

  // 4. Sunfall: 12-ray stepped rotating corona + pulsing heat rings + bright core
  HITDRAW.sun = function (o, x, y, k) {
    const c = fxCols('sunfall');
    const f = Math.floor(o.t * 12);
    const p = (f % 2) * 2;
    const rot = o.t * 2.2;
    // outer pulsing heat ring
    pxRing(x, y, 56 + p * 2, 2, c[3]);
    // 12 rotating rays (long / short alternating)
    for (let i = 0; i < 12; i++) {
      const a = rot + i * Math.PI / 6;
      const long = i % 2 === 0;
      const l = long ? 86 + (f % 2) * 6 : 64;
      pxLine(x + Math.cos(a) * 38, y + Math.sin(a) * 38, x + Math.cos(a) * l, y + Math.sin(a) * l, long ? c[1] : c[2], long ? 6 : 4);
      if (long) pxLine(x + Math.cos(a) * 44, y + Math.sin(a) * 44, x + Math.cos(a) * (l - 6), y + Math.sin(a) * (l - 6), c[0], 2);
    }
    pxDisc(x, y, 50 + p, INK);
    pxDisc(x, y, 46 + p, c[3]);
    pxDisc(x, y, 38, c[2]);
    pxDisc(x, y, 28 + p, c[1]);
    pxDisc(x - 6, y - 6, 16, c[0]);
    pxStar(x - 8, y - 8, 12, '#fffaf0', 1);
    // orbiting solar sparks
    for (let i = 0; i < 6; i++) {
      const a = -rot * 1.4 + i * Math.PI / 3;
      pxRect(x + Math.cos(a) * 58 - 2, y + Math.sin(a) * 58 - 2, 4, 4, i % 2 ? c[0] : c[1]);
    }
  };

  // 5. Crescent wave (flame blade): tapered ink-backed arc + trailing sparks
  HITDRAW.crescent = function (o, x, y, k) {
    const c = fxCols(o.fxid || 'flameblade');
    const d = o.dir || 1, c0 = x - d * 16;
    const a0 = d > 0 ? -1.15 : Math.PI - 1.15, a1 = d > 0 ? 1.15 : Math.PI + 1.15;
    pxArc(c0 - d * 2, y, 30, a0, a1, 12, INK);
    pxArc(c0 - d * 8, y, 26, a0, a1, 6, c[3]);
    pxArc(c0, y, 29, a0 + 0.06, a1 - 0.06, 8, c[2]);
    pxArc(c0 + d * 2, y, 29, a0 + 0.14, a1 - 0.14, 4, c[1]);
    pxArc(c0 + d * 4, y, 28, a0 + 0.28, a1 - 0.28, 2, c[0]);
    // trailing spark flecks
    for (let i = 0; i < 3; i++) {
      const a = a0 + (a1 - a0) * (0.2 + i * 0.3) + Math.sin(o.t * 25 + i) * 0.08;
      pxRect(c0 + Math.cos(a) * 20 - d * 10 - 1, y + Math.sin(a) * 20 - 1, 4, 4, i === 1 ? c[0] : c[1]);
    }
  };

  // 6. Dragon breath cone: undulating layered flame tongues + rising soot flecks
  HITDRAW.cone = function (o, x, y, k) {
    const c = fxCols('breath');
    const d = o.dir || 1, L = 200;
    const f = Math.floor(o.t * 36);
    const f0 = (f % 2) * 6, f1 = ((f + 1) % 2) * 6;
    const x0 = x - d * (o.w / 2 - 6);
    ctx.globalAlpha = 0.66;
    // outer flame mantle with jagged tips
    pxPoly([
      [x0, y - 6], [x0 + d * L * 0.55, y - 24 - f0], [x0 + d * L, y - 42 + f1],
      [x0 + d * (L + 20), y - 8 + f0], [x0 + d * (L + 12), y + 12 - f1],
      [x0 + d * L, y + 42 - f0], [x0 + d * L * 0.55, y + 24 + f1], [x0, y + 6],
    ], c[3]);
    pxPoly([
      [x0, y - 4], [x0 + d * L * 0.5, y - 16 + f1], [x0 + d * L * 0.88, y - 26 - f0],
      [x0 + d * L * 0.98, y], [x0 + d * L * 0.88, y + 26 + f0], [x0 + d * L * 0.5, y + 16 - f1], [x0, y + 4],
    ], c[2]);
    ctx.globalAlpha = 1;
    // hot inner jet
    pxPoly([
      [x0, y - 3], [x0 + d * L * 0.58, y - 12 - (f % 3) * 2],
      [x0 + d * L * 0.68, y], [x0 + d * L * 0.58, y + 12 + (f % 3) * 2], [x0, y + 3],
    ], c[1]);
    pxPoly([[x0, y - 2], [x0 + d * L * 0.34, y - 5], [x0 + d * L * 0.4, y], [x0 + d * L * 0.34, y + 5], [x0, y + 2]], '#fffaf0');
    // animated flame flecks along the cone
    for (let i = 0; i < 4; i++) {
      const dist = ((o.t * 420 + i * 52) % L);
      const spread = (dist / L) * 32;
      const sy = y + Math.sin(i * 2.3 + o.t * 14) * spread;
      pxRect(x0 + d * dist - 2, sy - 2, 4, 4, i % 2 ? '#ffe070' : '#ffa630');
    }
  };

  // 7. Dragon slash (release): massive ink-backed crimson wave with sharp fangs
  HITDRAW.dragonslash = function (o, x, y, k) {
    const c = fxCols('release');
    const d = o.dir || 1, cx0 = x - d * 150, R = 200;
    const th = k < 0.3 ? 32 : k < 0.6 ? 22 : 10;
    const a0 = d > 0 ? -1.02 : Math.PI - 1.02, a1 = d > 0 ? 1.02 : Math.PI + 1.02;
    ctx.globalAlpha = qa(1 - k * 0.65);
    pxArc(cx0, y, R + 8, a0, a1, th + 10, INK);
    pxArc(cx0, y, R + 4, a0, a1, th + 4, c[3]);
    pxArc(cx0, y, R, a0 + 0.04, a1 - 0.04, th, c[2]);
    pxArc(cx0, y, R - 2, a0 + 0.12, a1 - 0.12, Math.max(4, th - 10), c[1]);
    pxArc(cx0, y, R - th * 0.45, a0 + 0.24, a1 - 0.24, 4, c[0]);
    // jagged inner dragon teeth
    for (let i = 1; i < 9; i++) {
      const a = a0 + (a1 - a0) * i / 9;
      const rx = cx0 + Math.cos(a) * (R - th), ry = y + Math.sin(a) * (R - th);
      pxPoly([[rx, ry - 7], [rx - d * 22, ry], [rx, ry + 7]], c[2]);
      pxPoly([[rx, ry - 3], [rx - d * 12, ry], [rx, ry + 3]], c[0]);
    }
    ctx.globalAlpha = 1;
  };

  // 8. Lava pool: ink stone rim + shifting glowing veins + rising bubbles
  HITDRAW.lavapool = function (o, x, y, k) {
    if (o.life - o.t < 1 && Math.floor(o.t * 8) % 2) return;
    const w = o.w, y0 = y + o.h / 2 - 6, f = Math.floor(o.t * 6);
    pxRect(x - w / 2 - 2, y0, w + 4, 8, INK);
    pxRect(x - w / 2, y0, w, 6, '#5a1424');
    pxRect(x - w / 2 + 6, y0 - 2, w - 12, 4, '#c63a34');
    for (let i = 0; i < w - 16; i += 18) {
      const bx = x - w / 2 + 8 + i + ((f + i) % 2 ? 4 : 0);
      pxRect(bx, y0 - 2, 8, 2, (i + f) % 3 === 0 ? '#ffe070' : '#ffa630');
      if ((i + f) % 5 === 0) pxRect(bx + 2, y0 - 6, 4, 4, '#ffa630'); // lava bubble popping
    }
    if (Math.random() < 0.35) emit(o.x + rnd(-w / 2, w / 2), o.y + o.h / 2 - 8, 1, { cols: ['#fffaf0', '#ffe070', '#ef6a3a'], ang: -Math.PI / 2, spread: 0.3, smin: 20, smax: 75, grav: 200, size: 2, lmax: 0.4, layer: 1 });
  };

  // 9. X-slash (dance): bold ink-outlined crossed cuts + central starburst
  HITDRAW.xslash = function (o, x, y, k) {
    const c = fxCols('dance');
    const s = 42, th = k < 0.35 ? 8 : k < 0.65 ? 4 : 2;
    const col = k < 0.4 ? c[0] : c[1];
    pxLine(x - s, y - s * 0.6, x + s, y + s * 0.6, INK, th + 4);
    pxLine(x - s, y + s * 0.6, x + s, y - s * 0.6, INK, th + 4);
    pxLine(x - s, y - s * 0.6, x + s, y + s * 0.6, col, th);
    pxLine(x - s, y + s * 0.6, x + s, y - s * 0.6, col, th);
    if (k < 0.45) pxStar(x, y, 16, '#fffaf0', 1);
  };

  // 10. Hero ambient elemental aura (subtle staff-tip motes for Rian = ember, Kael = frost)
  let auraT = 0;
  const _fxDrawP = fxDraw;
  fxDraw = function (cx, cy, back) {
    _fxDrawP(cx, cy, back);
    if (back) return;
    const h = World.hero;
    if (!h || h.dead || World.busy) return;
    if (gameTime - auraT < 0.14) return;
    auraT = gameTime;
    const ice = typeof isKael === 'function' && isKael();
    const sx = heroCX() + h.face * 18;
    const sy = h.y + 18 + Math.sin(gameTime * 5) * 2;
    if (Math.random() < 0.55) {
      emit(sx + rnd(-4, 4), sy + rnd(-4, 4), 1, {
        cols: ice ? ['#fffaf0', '#c4e8ff', '#82b6e2'] : ['#fffaf0', '#ffe070', '#ffa630'],
        ang: -Math.PI / 2, spread: 0.45, smin: 14, smax: 38, grav: ice ? 12 : -18,
        lmin: 0.28, lmax: 0.55, size: 2, layer: 1,
      });
    }
  };
}
