// ===================== DEVICE ART (2026-12-24, REQ-ART-087·088·090·094·095·096, assets/pipeline/dev_087.py) =====================
// Pictures for the things that roll, fall, shoot and break. Only the drawing changes: hit boxes, speeds and damage are where they were.
const dvCell = (k, i, X, Y, w, h, s = 2, flip = false) => { const im = IMG[k]; if (!im) return; if (flip) { ctx.save(); ctx.translate(X + w * s, Y); ctx.scale(-1, 1); ctx.drawImage(im, i * w, 0, w, h, 0, 0, w * s, h * s); ctx.restore(); } else ctx.drawImage(im, i * w, 0, w, h, X, Y, w * s, h * s); };
for (const k of ['crate_pile_brk', 'mine_lamp', 'pass_flag', 'sewer_grate', 'wall_top', 'table_ice', 'chair_ice', 'wine_rack']) if (ASSET_MAN[k]) PROP[k] = { img: k };
if (ASSET_MAN.roll_log) {
  // rolling things: turning cells, and what is left of them for a moment where they broke up
  const roll = (key, n, w, h, bk, bw, bh) => (L, cx, cy) => {
    if (L.st === 'gone') return; const X = R2(L.x - cx), Y = R2(L.y - cy) + 2, i = L.st === 'roll' ? Math.floor(L.t * (n === 2 ? 10 : 12)) % n : 0;
    dvCell(key, L.vx < 0 ? (n - i) % n : i, X - w, Y - h * 2 - (L.st === 'roll' && n === 2 ? (i % 2) * 2 : 0), w, h);
  };
  LOG_KIND.log.draw = roll('roll_log', 4, 54, 24); LOG_KIND.cart.draw = roll('roll_cart', 2, 50, 40);
  LOG_KIND.log.wreck = ['roll_log_brk', 72, 40]; LOG_KIND.cart.wreck = ['roll_cart_brk', 72, 40];
  LOG_KIND.snow.draw = (L, cx, cy) => {
    const s = L.sz || 0, w = [24, 36, 52][s], X = R2(L.x - cx), Y = R2(L.y - cy) + 2; if (L.st === 'gone' || X < -120 || X > W + 120) return;
    dvCell(['ball_small', 'ball_mid', 'ball_big'][s], ((Math.floor((L.ang || 0) / (Math.PI / 2)) % 4) + 4) % 4, X - w, Y - w * 2 + (s === 2 ? 4 : 0), w, w);
  };
  const dh = drawHits;
  drawHits = function (cx, cy, back) {
    if (back && logMap === World.m) for (const L of logs) {
      if (L.st !== 'gone' || L.t > 1.6 || L.n === undefined) continue; const X = R2(L.x - cx), Y = R2(L.y - cy);
      if (L.K.name === '눈덩이') { const i = Math.floor(L.t / 0.09); if (i < 3) dvCell('ball_burst', i, X - 64, Y - 96, 64, 48, 2, L.vx < 0); continue; }
      if (!L.K.wreck || (L.t > 1.1 && Math.floor(L.t * 16) % 2)) continue; const [k, w, h] = L.K.wreck; dvCell(k, L.K.wreckAt ? L.K.wreckAt(L.t) : 0, X - w, Y - h * 2 + 4, w, h);
    }
    return dh.apply(this, arguments);
  };
}
if (ASSET_MAN.crate_pile) { // the pile that shuts the mine road, and its planks on the floor afterwards
  const dp = drawProp; drawProp = function (k, x, y, cx, cy) { if (k === 'crates' && cwDraw && Math.abs(x - (CWALL.x0 + 1) * TS) < 2 && y > CWALL.y0 * TS && World.id === CWALL.map) { if (y === (CWALL.y1 + 1) * TS) dvCell('crate_pile', 0, R2(x - cx) - 34, R2(y - cy) - 132, 34, 66); return; } return dp.apply(this, arguments); };
  MAPS.mines1.props.push(['crate_pile_brk', CWALL.x0 + 1, CWALL.y1, 0, () => !!P.flags.mineWall]);
}
if (ASSET_MAN.shaft_back) MAPS.mines1.wallArt = 'shaft_back';
if (ASSET_MAN.gforest_back) { BG_SPEC.gforest = { mist: ['#6e4630', 0.35, 40], sky: '#1e1830', canopy: 1, layers: [['gforest_back', 0.08, 60], ['gforest_front', 0.3, 20]] }; for (const k in MAPS) if (MAPS[k].bg === 'forest') MAPS[k].bg = 'gforest'; }
if (ASSET_MAN.fall_ice) { // the frozen fall: its head under the lake, the body, and the spray it froze in
  const du = drawUnder; let foot = false;
  drawUnder = function (cx, cy) {
    du.apply(this, arguments); const F = FALLS[World.id]; if (!F) return;
    for (const [x0, x1, y0, y1] of F) { const X = R2((x0 + x1 + 1) / 2 * TS - cx); dvCell('fall_top', 0, X - 160, R2(y0 * TS - 18 - cy), 160, 32); dvCell('fall_foot', 0, X - 170, R2((y1 + 1) * TS - cy) - 92, 192, 48); }
  };
}
if (ASSET_MAN.thin_ice) thinDraw = function (tx, ty, X, Y) {
  const c = thinMap === World.m ? thinAt(tx, ty) : null, on = c && c.s === 1, sh = on && c.hold > 0.45 ? (Math.floor(gameTime * 24) % 2) * 2 : 0, i = !on ? 0 : c.hold > 0.45 ? 2 : 1;
  ctx.drawImage(IMG.thin_ice, i * 32 + (tx & 1) * 16, 0, 16, 12, X + sh, Y, TS, 24);
};
if (ASSET_MAN.plt_ledge && MAPS.snow2) MAPS.snow2.pltAt = ty => ty > 15 ? 'plt_ledge' : null; // the lamp keepers' shelves in the gorge
if (ASSET_MAN.ice_gate) {
  let hide = false; const cell = (x, y) => igs.some(g => g.hp > 0 && x >= g.x0 && x <= g.x1 && y >= g.y0 && y <= g.y1);
  const ta = World.tileAt; World.tileAt = function (x, y) { return hide && igs.length && cell(x, y) ? '.' : ta.call(this, x, y); };
  const dr = World.draw; World.draw = function () { hide = true; try { return dr.apply(this, arguments); } finally { hide = false; } };
  const ib = igBreak; igBreak = function (g) { if (g.hp > 0) g.brk = gameTime; return ib.apply(this, arguments); };
  igDraw = function (g, cx, cy) {
    const X = R2(g.x0 * TS - cx), Y = R2(g.y0 * TS - cy); if (g.hp <= 0) { if (g.brk && gameTime - g.brk < 0.25) dvCell('ice_gate', 3, X, Y, 32, 48); return; }
    dvCell('ice_gate', g.hp >= IG_HP ? 0 : g.hp * 2 > IG_HP ? 1 : 2, X + (g.hurt > 0 ? 2 : 0), Y, 32, 48);
  };
}
if (ASSET_MAN.bal_ice) {
  balDraw = function (b, cx, cy) {
    const X = R2(b.x - cx), Y = R2(b.y - cy); if (X < -120 || X > W + 120) return; const sh = b.st === 'wind' ? (Math.floor(b.t * 30) % 2) * 2 : 0;
    dvCell('bal_ice', b.st === 'empty' ? (b.t < 0.25 ? 2 : 3) : b.st === 'wind' && b.t > 0.3 ? 1 : 0, X - 48 + sh, Y - 62, 48, 32, 2, b.dir < 0);
    if (b.st === 'wind') { ctx.fillStyle = Math.floor(b.t * 10) % 2 ? '#c63a34' : '#ffe070'; for (let i = 0; i < 12; i++) ctx.fillRect(R2(X + b.dir * (56 + i * 34)), Y - 32, 12, 4); } // the line it will fly along
  };
  boltDraw = function (L, cx, cy) { dvCell('bal_bolt', 0, R2(L.x - cx) - 40, R2(L.y - cy) - 9, 40, 9, 2, L.vx < 0); };
}
if (ASSET_MAN.chan_ice) {
  const chain = (c, X, cy, end) => { for (let y = c.top; y < end - 4; y += 12) { const yy = R2(y - cy); if (yy < -12 || yy > VIEW_H) continue; ctx.fillStyle = '#0d0a14'; ctx.fillRect(X - 4, yy, 8, 12); ctx.fillStyle = '#6e6284'; ctx.fillRect(X - 2, yy + 2, 4, 6); } };
  chDraw = function (c, cx, cy) {
    if (c.st === 'gone') return; const X = R2(c.x - cx), Y = R2(c.y - cy); if (X < -130 || X > W + 130) return;
    chain(c, X, cy, c.st === 'hang' ? c.y : c.ty * TS - 24);
    if (c.st === 'down') { if (c.t > 0.9 && Math.floor(c.t * 20) % 2) return; dvCell('chan_break', c.t < 0.1 ? 0 : c.t < 0.3 ? 1 : 2, X - 96, Y + CH.h - 78, 96, 40); return; }
    if (c.st === 'hang') { ctx.fillStyle = '#6e6284'; for (let k = 0; k < 9; k++) { ctx.fillRect(X - 6 - k * 6, Y - 20 + k * 2, 6, 2); ctx.fillRect(X + k * 6, Y - 20 + k * 2, 6, 2); } }
    dvCell('chan_ice', 0, X - 84, Y, 84, 22);
  };
  crkDraw = function (F, cx, cy) { const w = (F.x1 - F.x0 + 1) * TS; ctx.drawImage(IMG.floor_crack, 0, 0, 80, 20, R2(F.x0 * TS - cx), R2(F.y0 * TS - cy) - 4, w, 40); };
}
// set pieces
{
  const put = (id, list) => { if (MAPS[id]) MAPS[id].props = (MAPS[id].props || []).concat(list.filter(p => PROP[p[0]])); };
  put('snow1', [['pass_flag', 44, 7]]);
  put('mines1', [['mine_lamp', 88, 40]]);
  put('citadel1', [['sewer_grate', 37, 31], ['sewer_grate', 53, 35], ['sewer_grate', 108, 36], ['wall_top', 25, 11], ['wall_top', 72, 11]]);
  put('citadel2', [['table_ice', 32, 30], ['table_ice', 45, 32], ['table_ice', 58, 35], ['chair_ice', 36, 30], ['chair_ice', 49, 34], ['wine_rack', 9, 44], ['wine_rack', 15, 44], ['wine_rack', 28, 44], ['wine_rack', 36, 44], ['wine_rack', 51, 44], ['wine_rack', 61, 44]]);
}
