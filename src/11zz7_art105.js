// ===================== THE ART OF REQ-ART-105~121, 123 AND FREE_20261225/26 (2026-12-26, assets/pipeline/art_105.py) =====================
// Drawing only: hit boxes, speeds, damage and timings are where they were. Pieces that sit inside a file's own block (quarry wall, nest, water, hatch, wind board, slam, prints) are swapped there.
const cellS = (k, i, X, Y, s, flip) => { const m = ASSET_MAN[k]; if (m && IMG[k]) dvCell(k, i, R2(X), R2(Y), m.fw, m.fh, s, flip); }; // the whole cell, top left at X, Y
const cellF = (k, i, X, Y, s, flip) => { const m = ASSET_MAN[k]; if (m) cellS(k, i, X - m.fw * s / 2, Y - m.fh * s, s, flip); }; // feet in the middle at X, Y
for (const [p, k] of [['gale_gate', 'gale_gate'], ['mill_back', 'mill_wall'], ['mill_way', 'mill_door'], ['hoist_gate', 'hoist_gate'], ['pic_mat', 'pic_mat'], ['pic_basket', 'pic_basket'], ['pic_logs', 'pic_logs'], ['web_corner', 'web_corner']]) if (ASSET_MAN[k]) defImgProp(p, k);

// ---- 108 the gargoyle: creeps, crouches, leaps, lands; a cracked shell when its own stone hit it; rubble when it dies ----
if (ASSET_MAN.garg_creep) ENEMIES.gargoyle.sp = Object.assign({}, ENEMIES.gargoyle.sp, { still: m => {
  if (!m.alive) return ['garg_stone', 2]; if (m.g === 'creep') return ['garg_creep', Math.floor(m.t * 7) % 4]; if (m.g === 'wind') return ['garg_leap', 0];
  if (m.g === 'leap') return ['garg_leap', m.gT < 0.18 ? 1 : 2]; if (m.g === 'rec') return m.gT > GRG.rec ? ['garg_stone', 1] : ['garg_leap', 3]; return ['garg_stone', 0]; } });

// ---- 109 the boulder: wedged on its slope, the wedge flies off, it cracks and falls apart ----
if (ASSET_MAN.boulder_break) {
  LOG_KIND.rock.wreck = ['boulder_break', 48, 42]; LOG_KIND.rock.wreckAt = t => t < 0.07 ? 0 : t < 0.16 ? 1 : 2; const rd = LOG_KIND.rock.draw;
  LOG_KIND.rock.draw = (L, cx, cy) => { const X = R2(L.x - cx), Y = R2(L.y - cy); if (X < -140 || X > W + 140) return; if (L.st === 'rest') return dvCell('boulder_chock', 0, X - 38, Y - 80, 60, 42); if (L.st === 'roll' && L.t < 0.12 && L.vx > 0) return dvCell('boulder_chock', 1, X - 38, Y - 80, 60, 42); return rd(L, cx, cy); };
}

// ---- 111 the ice thrower ----
if (ASSET_MAN.icer_walk) {
  const SP = Object.assign(stillSp('icer_walk', BODY_K, m => {
    if (!m.alive || m.stun > 0 || m.hurtT > 0) return ['icer_act', 4]; if (m.icT > 0) return ['icer_act', m.icT > ICT.wind * 0.6 ? 0 : 1];
    const t = gameTime - (m.icAt ?? -9); return t < 0.2 ? ['icer_act', 2] : t < 0.7 ? ['icer_act', 3] : ['icer_walk', Math.abs(m.vx) > 4 ? Math.floor(m.t * 8) % 4 : 1]; }), {});
  const mk0 = icerMake; icerMake = function (m) { const b = m.d.sp && m.d.sp.box, r = mk0.apply(this, arguments), sp = Object.assign({}, SP, b ? { box: b } : {}); m.icD.sp = m.icW.sp = sp; return r; };
}

// ---- 113 the bridge over the gorge ----
if (ASSET_MAN.bg_gorge) { BG_SPEC.gorge = { mist: ['#9a90aa', 0.4, 46], sky: '#e6c48e', k: 2, layers: [['bg_gorge', 0.06, 0]] }; MAPS.galebridge.bg = 'gorge'; }
if (ASSET_MAN.rope_bridge) {
  galeFlag = function (X, Y, d) { if (X < -100 || X > W + 100) return; const i = GALE.st === 2 ? 3 + Math.floor(gameTime * 12) % 4 : GALE.st === 1 ? (GALE.t < 0.3 ? 1 : 2) : GALE.t < 0.25 ? 1 : 0; cellS('wind_flag', i, d > 0 ? X - 8 : X - 80, Y - 110, 2, d < 0); };
  galePlank = function (tx, X, Y) { // two tiles to a length of the bridge; a torn end where planks are gone
    const gy = (galeC() || GALE).y, eL = World.tileAt(tx - 1, gy) === '.', eR = World.tileAt(tx + 1, gy) === '.', sw = GALE.st === 2 ? Math.round(Math.sin(gameTime * 9 + (tx >> 1))) * 2 : 0; X = R2(X); Y = R2(Y) - 40 + sw;
    const part = (i, sx, w, x) => ctx.drawImage(IMG.rope_bridge, i * 32 + sx, 0, w, 40, x, Y, w * 2, 80); part((tx >> 1) % 4, tx % 2 * 16, 16, X); // the walking line stays: only what is seen sways
    if (eR) { part(4, 10, 18, X + 32); } if (eL) { ctx.save(); ctx.translate(X, 0); ctx.scale(-1, 1); part(4, 10, 18, 0); ctx.restore(); }
  };
}

// ---- 114 the egg room ----
if (ASSET_MAN.egg_sac) {
  webDraw = function () { }; // whole webs are drawn below, with what burns and what is spun again
  eggDraw = function (e, i, X, Y) {
    if (X < -200 || X > W + 200) return; const w = EGR.web[i], [a, b, wy] = EGR.webs[i], wx = X + (a - EGR.at[i]) * TS - 16, top = (EGR.room[2] - EGR.y) * TS, L = (b + 1 - a) * 16;
    const wc = w.st === 0 ? 0 : w.st === 1 ? (w.t < 0.35 ? 1 : 2) : 3; ctx.drawImage(IMG.web_walk, wc * 64, 0, 64, 30, wx, Y + (wy - EGR.y) * TS - 18, L * 2, 60);
    if (w.st === 1 && w.t > 0.35 && w.t < 0.9 && Math.random() < 0.3) emit(EGR.at[i] * TS + rnd(-40, 70), wy * TS + 4, 1, { cols: FIRE, ang: -Math.PI / 2, spread: 0.6, smin: 20, smax: 70, size: 4, lmax: 0.4, layer: 1 });
    const sh = e.st === 1 ? (Math.floor(gameTime * 30) % 2 ? 2 : -2) : R2(Math.sin(gameTime * 1.3 + i * 2) * 1.5), cell = [e.st === 1 ? 1 : 0, 1, e.t < 0.5 ? 2 : 3, 0, 4, 5][e.st];
    if (e.st === 3) { ctx.drawImage(IMG.egg_sac, 34, 20, 34, 40, X - 34, Y - 34 + R2(e.y), 68, 80); return; } // the thread is torn
    pxRect(X - 1 + sh, Y + top, 2, -74 - top + 4, '#d4cede'); cellS('egg_sac', cell, X - 34 + sh, Y - 74, 2);
  };
  const eb = eggBurst; eggBurst = function () { const n = World.mons.length, r = eb.apply(this, arguments); for (const m of World.mons.slice(n)) if (m.brood) { const b = newLookBox('slime'); m.d = Object.assign({}, m.d, { name: '새끼 거미', sp: Object.assign(stillSp('spiderling_walk', 2, o => ['spiderling_walk', Math.floor(o.t * 10) % 4]), { box: b }) }); } return r; };
  MAPS.forest.props = (MAPS.forest.props || []).concat([['web_corner', 122 + 1, 16 + 2]]);
}

// ---- 115 inside the windmill ----
if (ASSET_MAN.mill_gear0) {
  const turn = a => { const q = Math.PI / 4; return Math.floor(((a % q) + q) % q / q * 8) % 8; };
  millGear = function (X, Y, r, a, n, c) { const k = r < 30 ? 'mill_gear2' : c[0] === '#4a2e22' ? 'mill_gear0' : 'mill_gear1', w = ASSET_MAN[k].fw; if (X < -200 || X > W + 200 || Y < -200 || Y > VIEW_H + 200) return; cellS(k, turn(a), X - w, Y - w, 2); };
  millDraw = function (cx, cy) {
    const [wx, wy, wr] = MIL.wheel, X = R2(wx * TS + 16 - cx), Y = R2(wy * TS + 16 - cy), sh = MIL.st === 1 ? (Math.floor(gameTime * 24) % 2) * 2 : 0, a = MIL.a + sh * 0.01, G = (x, y, r, t, c) => millGear(R2(x * TS - cx), R2(y * TS - cy) + sh, r, t, 0, [c]), WD = '#4a2e22', IR = '#342a48';
    G(12.4, 34.6, 60, a * 1.3, WD); G(15.9, 37, 38, -a * 2 + 0.2, IR); G(25.5, 27, 72, -a * 1.1, WD); G(7.5, 14, 54, a * 1.6, IR);
    for (const [x0, y0, x1, y1] of MIL.lifts) { const A = R2(x0 * TS + 48 - cx), B = R2(x1 * TS + 48 - cx), y = R2(Math.min(y0, y1) * TS - 92 - cy), z = R2(Math.max(y0, y1) * TS + 20 - cy); if (x0 === x1) { for (const d of [-36, 34]) for (let q = y; q < z; q += 12) pxRect(A + d, q, 2, 8, '#4e4264'); } else { pxRect(A - 48, z - 94, B - A + 96, 10, '#2a1a18'); pxRect(A - 48, z - 94, B - A + 96, 8, '#4a2e22'); pxRect(A - 48, z - 94, B - A + 96, 2, '#94663e'); } }
    for (let i = 0; i < 24; i++) { const p = i / 24 * Math.PI * 2, q = (i + 1) / 24 * Math.PI * 2, r = wr * TS; millLine(X + Math.cos(p) * r, Y + Math.sin(p) * r, X + Math.cos(q) * r, Y + Math.sin(q) * r, 8, i % 2 ? '#4a2e22' : '#6e4630'); }
    for (const B of MIL.B) if (B.wh != null) millLine(X, Y, R2(B.x - cx) + B.w / 2, R2(B.y - cy) + 4, 8, '#4a2e22');
    for (const B of MIL.B) { const x = R2(B.x - cx), y = R2(B.y - cy) + (MIL.st === 1 && B !== MIL.on ? sh : 0); if (B.wh != null) cellS('mill_wheel_board', 0, x, y - 2, 2); else cellS('mill_board', B.L[0] !== B.L[2] ? 1 : 0, x, y - 74, 2); }
    millGear(X, Y, 26, a, 8, ['']);
  };
}

// ---- 116 the kite scarecrow ----
if (ASSET_MAN.kitecrow) kiteDraw = function (m, cx, cy) {
  if (!m.alive && m.deadT > 0.4) return; const s = BODY_K, sit = m.k === 'sit' || !m.k, w = kiteWind(m.px || m.x), px = R2(m.px - cx), py = R2(m.py - cy), X = R2(m.x + m.w / 2 - cx) + (m.hurtT > 0 ? (m.hitDir || 0) * 4 : 0), Y = R2(m.y + m.h - cy); if (X < -500 || X > W + 500) return;
  const A = !m.alive ? qa(Math.max(0, 1 - m.deadT / 0.4)) : m.spawnT > 0 ? 1 - m.spawnT / 0.6 : 1; ctx.globalAlpha = A;
  if (!sit && m.k !== 'lie' && m.alive) { // what stays behind: the stump, and the cord as long as it holds
    cellF('kite_post', 0, px, py + 2, s); if (m.k !== 'fall') { const x1 = X, y1 = Y - 34, y0 = py - 26, sag = m.k === 'dive' ? 6 : 22; for (let i = 1; i <= 42; i++) { const k = i / 42; pxRect(px + (x1 - px) * k - 1, y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * sag - 1, 2, 2, '#e6c48e'); } }
  }
  if (m.k === 'fall' || m.k === 'lie' && m.kt < 0.8) { const t = m.k === 'fall' ? m.kt : 0.5 + m.kt, f = 1 - t / 1.3; if (f > 0) { ctx.globalAlpha = qa(f) * A; cellF('kite', 1 + Math.floor(gameTime * 8) % 2, X + w.d * (20 + t * 220), Y - 20 - t * 160, s, w.d < 0); ctx.globalAlpha = A; } } // the kite goes with the wind
  const i = !m.alive ? 7 : { up: 2 + Math.floor(gameTime * 6) % 2, back: 2 + Math.floor(gameTime * 6) % 2, land: 3, aim: 4, dive: 5, fall: 6, lie: 7 }[m.k] ?? (w.st === 1 || m.hurtT > 0 ? 1 : 0), sh = sit && m.alive && w.st === 1 ? (Math.floor(gameTime * 24) % 2) * 2 - 1 : 0, M = ASSET_MAN.kitecrow, dw = M.fw * s, dh = M.fh * s, fl = m.face < 0;
  let c = animFrame('kitecrow', i, null); if (m.hurtT > 0 || m.k === 'aim' && Math.floor(gameTime * 20) % 2) c = whiteOf(c); ctx.save(); ctx.translate(X + sh * 2, R2(Y - dh + 2 + (sit || m.k === 'lie' ? 0 : 8))); if (fl) ctx.scale(-1, 1); ctx.drawImage(c, -dw / 2, 0, dw, dh); ctx.restore();
  if (m.burn && m.alive && Math.random() < 0.3) emit(m.x + rnd(0, m.w), m.y + rnd(0, m.h), 1, { ang: -Math.PI / 2, spread: 0.3, smin: 20, smax: 60, size: 4, lmax: 0.4, layer: 1 });
  ctx.globalAlpha = 1; if (m.alive && m.hp < m.max) bar(m.x + m.w / 2 - 18 - cx, m.y - 14 - cy, 36, 4, m.hp, m.max, '#e8504a');
};

// ---- 117 the hoist ----
if (ASSET_MAN.hoist_bucket) {
  hoiStone = function (s, X, Y, net) {
    if (net) return cellF('hoist_stone', s.wt === 3 ? 0 : 1, X, Y, BODY_K); if (s.wt === 3 || s.self) return s.self && s.hp < 2 ? cellF('boulder_break', 0, X, Y + 2, 2) : dvCell('roll_boulder', 0, X - 38, Y - 72, 38, 38); cellF('hoist_stone', 1, X, Y + 1, BODY_K);
  };
  hoiDraw = function (cx, cy) {
    for (const H of HOI.H) {
      const S = H.S, top = R2((S.y - S.s) * TS - 170 - cy), xl = R2(H.l.x + 48 - cx), xr = R2(H.r.x + 48 - cx); if (xr < -200 || xl > W + 200) continue; const x0 = xl - 20, x1 = xr - 36;
      ctx.save(); ctx.beginPath(); ctx.rect(x0 + 56, top - 40, Math.max(0, x1 - x0 - 56), 80); ctx.clip(); for (let x = x0 + 56; x < x1; x += 56) cellS('hoist_beam', 1, x, top - 28, 2); ctx.restore(); cellS('hoist_beam', 0, x0, top - 28, 2); cellS('hoist_beam', 2, x1, top - 28, 2);
      for (const B of [H.l, H.r]) { const x = R2(B.x - cx), y = R2(B.y - cy); hoiRope(x + 48, top + 28, y - 74); if (B === H.r && S.iron) cellF('hoist_stone', 3, x + 48, y + 3, BODY_K); cellS('hoist_bucket', 0, x, y - 78, 2); }
      for (const s of H.st) { const X = R2(s.x - cx); if (s.on) hoiStone(s, X, R2(s.y - cy)); else if (!s.self) { const hy = R2(s.hook * TS - cy), up = s.gone > 0 ? R2(s.gone * 60) : 0; hoiRope(X, hy - 40, hy - up + (s.wt === 3 ? -6 : 12)); if (!(s.gone > 0.6)) hoiStone(s, X, hy + 60 - up, true); } }
    }
    for (const K of HOI.K) { // the post, its knot, and the line up to the net
      const X = R2(K.x - cx), Y = R2(K.y - cy), s = K.s, hx = R2(s.x - cx), hy = R2(s.hook * TS - cy) - 36; cellS('hoist_knot', s.on === 1 ? 2 : K.sw > 0 ? 1 : 0, X - 26 + (K.sw > 0 ? R2(Math.sin(K.sw * 40) * 2) : 0), Y - 30, 2);
      millLine(X, Y - 26, X + 4, hy, 2, '#94663e'); millLine(X + 4, hy, hx, hy, 2, '#94663e');
    }
  };
}

// ---- 120 the plunge: he gathers himself, falls fist (Kael: staff) first, and stays down for a breath ----
if (ASSET_MAN.hero && ASSET_MAN.hero.n >= 63) {
  const sl = slamLand; slamLand = function (h) { const r = sl.apply(this, arguments); h.slamAt = gameTime; return r; };
  const hf = heroFrame; heroFrame = function (h) { const f = hf.apply(this, arguments); if (h.dead || h.hurtT > 0 || P.young) return f; if (h.slam) return h.slam.t < SLM.hang ? 60 : 61; return h.onGround && !h.roll && !h.dash && gameTime - (h.slamAt ?? -9) < 0.22 ? 62 : f; };
}

// ---- 121 the stone rat ----
if (ASSET_MAN.stonerat_ball) ratDraw = function (m, cx, cy) {
  if (!m.alive && m.deadT > 0.4) return; const s = BODY_K, X = R2(m.x + m.w / 2 - cx) + (m.hurtT > 0 ? (m.hitDir || 0) * 3 : 0), Y = R2(m.y + m.h - cy); if (X < -120 || X > W + 120) return; const fl = m.k === 'flip', f = m.face < 0;
  ctx.globalAlpha = !m.alive ? qa(Math.max(0, 1 - m.deadT / 0.4)) : m.spawnT > 0 ? 1 - m.spawnT / 0.6 : 1; ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(X - 26, Y - 3, 52, 4);
  const [k, i, j] = m.k === 'coil' ? ['stonerat_ball', 0, (Math.floor(gameTime * 24) % 2) * 4 - 2] : m.k === 'roll' ? ['stonerat_ball', 1 + Math.floor((m.spin || 0) * 14) % 4, 0] : fl ? ['stonerat_flip', !m.onGround ? 0 : 1 + Math.floor(m.kt * 6) % 2, 0] : ['stonerat', Math.abs(m.vx) > 4 ? Math.floor(m.t * 8) % 4 : 0, 0], M = ASSET_MAN[k], w = M.fw * s, h = M.fh * s;
  let c = animFrame(k, i, null); if (m.hurtT > 0 || m.k === 'coil' && Math.floor(gameTime * 16) % 2) c = whiteOf(c); ctx.save(); ctx.translate(X + j, R2(Y - h) + (k === 'stonerat_ball' ? 4 : 2)); if (f) ctx.scale(-1, 1); ctx.drawImage(c, -w / 2, 0, w, h); ctx.restore();
  if (fl && m.alive) for (let q = 0; q < 3; q++) { const a = gameTime * 5 + q * 2.1; pxRect(X + Math.cos(a) * 20 - 2, Y - 58 + Math.sin(a) * 5, 4, 4, q ? '#ffe070' : '#fffaf0'); }
  ctx.globalAlpha = 1; if (m.burn && m.alive && Math.random() < 0.3) emit(m.x + rnd(0, m.w), m.y + rnd(0, m.h), 1, { ang: -Math.PI / 2, spread: 0.3, smin: 20, smax: 60, size: 4, lmax: 0.4, layer: 1 }); if (m.alive && m.hp < m.max) bar(m.x + m.w / 2 - 20 - cx, m.y - 14 - cy, 40, 4, m.hp, m.max, '#e8504a');
};

// ---- 106 frost armour: a ring of shards, half behind him, half before ----
if (ASSET_MAN.frostarmor_ring) { const wa = drawWallAura; drawWallAura = function (cx, cy, back) {
  const h = World.hero, b = h && h.buffs.wall; if (!b || !b.ice || h.dead) return wa.apply(this, arguments); if (b.t < 2 && Math.floor(gameTime * 8) % 2) return;
  const i = Math.floor(gameTime * 6) % 4, X = R2(heroCX() - cx) - 44, Y = R2(h.y + h.h - cy) - 98; if (back) ctx.drawImage(IMG.frostarmor_ring, i * 44, 0, 44, 27, X, Y, 88, 54); else ctx.drawImage(IMG.frostarmor_ring, i * 44, 27, 44, 27, X, Y + 54, 88, 54); }; }

// ---- 112 Kael's braziers on the ember run burn with frost ----
if (ASSET_MAN.brazier_frost) {
  for (const k in MAPS.snow1.legend) { const e = MAPS.snow1.legend[k].e; if (e && /^emb\d$/.test(e.id || '')) { const f = e.fire; e.fire = () => !isKael() && f(); } }
  const dp = drawProp; drawProp = function (k, x, y, cx, cy) {
    if (World.id === EMR.map && /^brazier/.test(k) && isKael()) { const i = EMR.at.findIndex(([a, b]) => Math.abs(a * TS + 16 - x) < 2 && Math.abs(b * TS - y) < 40); if (i >= 0) { const X = R2(x - cx) - 28, Y = R2(y - cy) - 92; if (EMR.lit[i]) return cellS('brazier_frost', Math.floor(gameTime * 7) % 3, X, Y, 2); ctx.drawImage(IMG.brazier_frost, 0, 18, 28, 28, X, Y + 36, 56, 56); return; } } return dp.apply(this, arguments); };
}

// ---- what came unasked: chests of black glass where the ground burns, the crescent of the flame blade, frost that bursts, moths over the snow, things by the road ----
if (ASSET_MAN.chest_obs) { defImgProp('chest_obs', 'chest_obs'); defImgProp('chest_obsO', 'chest_obsO'); const dp = drawProp; drawProp = function (k) { if ((k === 'chest' || k === 'chestO') && World.m && ['ashwood', 'lair', 'throne'].includes(World.m.theme)) arguments[0] = k === 'chest' ? 'chest_obs' : 'chest_obsO'; return dp.apply(this, arguments); }; }
if (ASSET_MAN.slash_arc) { const cr = HITDRAW.crescent; HITDRAW.crescent = function (o, x, y) { if (isKael() || o.el === 'ice') return cr.apply(this, arguments); const t = o.t / o.life; ctx.save(); ctx.translate(R2(x), R2(y)); if ((o.dir || 1) < 0) ctx.scale(-1, 1); ctx.globalAlpha = qa(Math.min(1, (1 - t) * 3)); ctx.drawImage(IMG.slash_arc, -44, -45, 90, 90); ctx.restore(); ctx.globalAlpha = 1; }; }
if (ASSET_MAN.frost_shatter) {
  const km = killMon; killMon = function (m) { const f = m && m.alive && isFrozen(m), r = km.apply(this, arguments); if (f && !m.alive) fxMark('frostburst', m.x + m.w / 2, m.y + m.h / 2, 0.4, { big: m.w > 70 }); return r; };
  const fd = fxDraw; fxDraw = function (cx, cy, back) { const r = fd.apply(this, arguments); if (!back) for (const f of FXM) if (f.kind === 'frostburst') { const k = (gameTime - f.t0) / f.life; if (k >= 0 && k < 1) { const s = f.big ? 3 : 2; cellS('frost_shatter', Math.floor(k * 5), f.x - cx - 29 * s, f.y - cy - 29 * s, s); } } return r; };
}
const MOTH = { map: ['snow1', 'snow2'], L: [], every: 19 };
if (ASSET_MAN.frost_moth) { // they keep over one spot, and rise when someone runs under them
  const ld = World.load; World.load = function () { const r = ld.apply(this, arguments); MOTH.L = []; if (this.m && MOTH.map.includes(this.id) && !this.arena) for (let x = 9; x < this.w - 6; x += MOTH.every) { for (let y = 5; y < this.h - 2; y++) if (solidT(x, y) && !solidT(x, y - 1) && !solidT(x, y - 4)) { MOTH.L.push({ x: x * TS, y: (y - 3) * TS, u: 0, p: x * 1.7 }); break; } } return r; };
  const dh = drawHits; drawHits = function (cx, cy, back) { if (back && MOTH.L.length && World.hero && MOTH.map.includes(World.id)) for (const q of MOTH.L) { const t = gameTime + q.p, x = q.x + Math.sin(t * 0.7) * 50, y = q.y + Math.sin(t * 1.9) * 12 - q.u, X = x - cx; if (X < -60 || X > W + 60) continue; q.u = approach(q.u, Math.abs(heroCX() - x) < 90 && Math.abs(World.hero.y - q.y) < 160 ? 90 : 0, 1.6); cellF('frost_moth', Math.floor(t * 9) % 4, X, y - cy, 1.5, Math.cos(t * 0.7) < 0); } return dh.apply(this, arguments); };
}
const BYROAD = { plains: [['ember_post', 3, 4]], forest: [['ember_post', 3, 4]], cave: [['warn_bell', 3, 4], ['ore_cart', 3, 4], ['ash_crystal', 3, 4]], ashwood: [['anvil_shrine', 3, 4], ['ash_crystal', 3, 4]], lair: [['ember_bowl', 3, 4], ['ash_crystal', 3, 4]], temple: [['ember_bowl', 3, 4]] }; // picture, tiles of flat ground, clear tiles above
for (const th in BYROAD) BYROAD[th] = BYROAD[th].filter(([n]) => ASSET_MAN[n] && (defImgProp(n, n), 1));
{ // after the big scenery has its places, and well away from it and from everything one can use
  const ld = World.load; World.load = function () {
    const r = ld.apply(this, arguments), m = this.m, L = m && BYROAD[m.theme]; if (!L || !L.length || m.byroad || m.noDecor || GALE.maps[this.id] || BIGP_OFF.includes(this.id) || this.arena) return r; m.byroad = 1; const put = [], near = (m.bigp || []).concat(m.props || []).map(p => [p[1], p[2]]).concat(this.ents.filter(e => e.type !== 'trig').map(e => [e.x / TS, e.y / TS - 1]));
    for (let x = 6; x < this.w - 6; x++) for (let y = 5; y < this.h - 1; y++) { if (this.tileAt(x, y) !== '.' || !solidT(x, y + 1) || this.id === NEST.map && x >= NEST.room[0] && x <= NEST.pass[1] && y >= NEST.room[2] && y <= NEST.pass[3]) continue; const [n, w, h] = L[put.length % L.length]; let ok = 1; for (let i = -2; i <= 2 && ok; i++) { if (this.tileAt(x + i, y + 1) !== '#') ok = 0; for (let u = 0; u < h && ok; u++) if (this.tileAt(x + i, y - u) !== '.') ok = 0; }
      if (ok && !near.some(q => Math.abs(q[0] - x) < 5 && Math.abs(q[1] - y) < 5) && !put.some(q => Math.abs(q[1] - x) < 56 && Math.abs(q[2] - y) < 12)) put.push([n, x, y]); }
    m.bigp = (m.bigp || []).concat(put); return r; };
}
window.tArt105 = { moths: () => MOTH.L, pose: h => heroFrame(h || World.hero) }; // tests only
