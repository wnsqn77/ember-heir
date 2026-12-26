// ===================== DOORS, ROOMS, FIVE ENEMIES, ITEMS, SCREEN FRAMES (2026-12-24, REQ-ART-052~065, 080, 084~086, assets/pipeline/rest_052.py) =====================
// Pictures only. Each enemy keeps the hit box of its old picture (newLookBox, 11zy).
const swapProp = (name, key) => { if (ASSET_MAN[key]) PROP[name] = { img: key, outline: false }; };
for (const [n, k] of [['tch_cart', 'gt_cart0'], ['tch_rune', 'gt_rune0'], ['tch_grate', 'gt_bars0'], ['tch_iron', 'gt_iron0'], ['fn_slip', 'pr_ledger'], ['fn_brace', 'pr_braces'], ['hol_door', 'pr_holdoor'], ['hol_resin', 'pr_holamber'],
  ['cart_ore', 'pr_orepile'], ['cart_gate', 'pr_boards'], ['mir_crank', 'pr_crank'], ['mir_lamp0', 'pr_icelamp'], ['mir_lamp1', 'pr_icelamp1'], ['bed', 'pr_bed'], ['fireplace', 'pr_hearth'], ['shelf', 'pr_books'], ['table', 'pr_table'], ['campfire', 'pr_campfire'],
  ['stonedoor', 'pr_door2']]) swapProp(n, k);
for (const k in ASSET_MAN) if (/^(pr|gt)_/.test(k)) swapProp(k, k);

if (ASSET_MAN.g2_rootling) {
  Object.assign(NEW_LOOK, { rootling: ['rootling', [2, 3, 1, 0], BODY_K, 7], cellroot: ['thornroot', [2, 0, 1, 3], BODY_K, 7], frostroot: ['bogroot', [2, 0, 1, 3], BODY_K, 6], rootcore: ['rootcore', [2, 0, 1, 3], 2, 5], seershade: ['shade', [2, 0, 1, 3], 2, 6], fvshade: ['shade', [2, 0, 1, 3], BODY_K, 6],
    lavacrab: ['crab', [0, 1, 1, 0], BODY_K, 7], crucible: ['crubear', [0, 1, 1, 0], BODY_K, 6], k4slime: ['frostslime', F4, BODY_K, 8] });
  ENEMIES.k4slime.name = '서리 슬라임';
  // half of the ghosts between the roots are gloom wisps: the same fight with another face
  let GLOOM = null;
  const sm = spawnMon; spawnMon = function (id) { const m = sm.apply(this, arguments); if (id === 'ghost' && World.id === 'roots' && Math.floor(m.sx / TS) % 2) { GLOOM = GLOOM || Object.assign({}, ENEMIES.ghost, { name: '그늘 도깨비불', sp: newLookSp(['gloom', [0, 2, 1, 3], BODY_K, 8], [40, 40], 2) }); m.d = GLOOM; } return m; };
  let VENT = null, EMPTY = null;
  const ap = newLookApply; newLookApply = function () {
    if (newLookDone) return; ap(); const c = ENEMIES.lavacrab.sp, u = ENEMIES.crucible.sp; CRAB_COLD.sp = { key: 'g2_crabcool', fps: 1, ds: BODY_K, scale: c.scale, box: c.box };
    VENT = Object.assign({}, ENEMIES.lavacrab, { sp: Object.assign({}, c, { atk: 'g2_crab_act', fr: [2, 2, 2, 2] }) }); EMPTY = Object.assign({}, ENEMIES.crucible, { sp: Object.assign({}, u, { key: 'g2_cruempty', atk: 'g2_cruempty', fr: [0, 1, 3, 0] }) });
    VENT.sp.key = 'g2_crab_act'; // while it blows it stands still
  };
  const dm = drawMon;
  drawMon = function (m, cx, cy) {
    if (m.id === 'lavacrab' && m.d !== CRAB_COLD && m.d.sp.g2 && VENT) { // one crater, not three chimneys: it burns higher with every fire hit, then blows
      const v = m.vent, s = m.stoke, st = m.st, d0 = m.d; m.vent = 0; m.stoke = 0; if (v > 0) { m.d = Object.assign({}, d0, { sp: VENT.sp }); m.st = 'rec'; } try { dm(m, cx, cy); } finally { m.vent = v; m.stoke = s; m.d = d0; m.st = st; }
      if (!m.alive || m.spawnT > 0 || v > 0 || !(s > 0)) return; const h = 4 + s * 4 + (Math.floor(gameTime * 12) % 2) * 2, x = R2(m.x + m.w / 2 - cx - m.face * 14), y = R2(m.y + m.h - cy - 64); ctx.fillStyle = '#ef6a3a'; ctx.fillRect(x - 6, y - h, 12, h); ctx.fillStyle = '#ffe070'; ctx.fillRect(x - 2, y - (h >> 1), 4, h >> 1); return;
    }
    if (m.id === 'crucible' && m.d === ENEMIES.crucible && EMPTY && m.d.sp.g2) { // he carries the pot in his arms and tips it forward
      const sp0 = m.spilt, t0 = m.tipT, st = m.st, wt = m.wT; m.spilt = 1; m.tipT = 0; if (t0 > 0) { m.st = 'dash'; } else if (sp0) m.d = EMPTY;
      try { dm(m, cx, cy); } finally { m.spilt = sp0; m.tipT = t0; m.st = st; m.wT = wt; m.d = ENEMIES.crucible; } return;
    }
    return dm(m, cx, cy);
  };
}

// ---- hens, chicks, the coop, open doors, the cart road ----
if (ASSET_MAN.pr_hen) {
  const dp = drawProp;
  drawProp = function (name, x, y, cx, cy, o = {}) {
    if (name.charCodeAt(0) === 99 && name.startsWith('chk_')) { const m = /^chk_(hen|cock)(\d)$/.exec(name); if (m && o.hen && ASSET_MAN.pr_henw) { const c = o.hen, f = c.y < CHK.fl * TS - 2 || c.st === 'run' || c.st === 'charge' ? 4 + Math.floor(gameTime * 12) % 2 : c.st === 'aim' ? (m[1] === 'hen' ? 0 : 4) : c.vx ? Math.floor(gameTime * 8 + c.x * 0.01) % 4 : 0; drawAnim(m[1] === 'hen' ? 'pr_henw' : 'pr_roosterw', f, x - cx, y - cy, { scale: BODY_K, flip: o.flip }); return; } if (m) { drawAnim(m[1] === 'hen' ? 'pr_hen' : 'pr_rooster', [0, 1, 1, 2][+m[2]], x - cx, y - cy + (m[2] === '2' ? -2 : 0), { scale: BODY_K, flip: o.flip }); return; } }
    return dp.apply(this, arguments);
  };
  if (MAPS.village.props) MAPS.village.props.push(['pr_coop', 16.6, 10]);
  const da = drawAllies;
  drawAllies = function (cx, cy) {
    if (World.id === 'village' && World.hero) for (let i = 0; i < 2; i++) { const t = gameTime * 0.5 + i * 2.1, w = Math.sin(t), go = Math.abs(Math.cos(t)) > 0.5; drawAnim('pr_chick', go ? Math.floor(gameTime * 7 + i) % 2 : 0, 17.6 * TS + i * 22 + w * 20 - cx, 11 * TS - cy, { scale: BODY_K, flip: Math.cos(t) < 0 }); }
    if (!isKael()) TOUCH.forEach((T, i) => { if (T.map !== World.id || !P.flags['tch' + (i + 1)]) return; const k = { tch_cart: 'gt_cart1', tch_rune: 'gt_rune1', tch_grate: 'gt_bars1', tch_iron: 'gt_iron1' }[T.prop]; drawProp(k, T.wall * TS + TS / 2 + (/cart|iron/.test(k) ? 10 : 0), (T.floor + 1) * TS, cx, cy); });
    const road = World.id === 'cartrun', im = IMG.prop_mine_cart, C = PROP.cart_mine; if (road) PROP.cart_mine = { img: 'pr_cart0', outline: false };
    try { da.apply(this, arguments); } finally { if (road) PROP.cart_mine = C; }
    if (road) for (let tx = Math.max(6, Math.floor(cx / TS)) & ~1; tx <= Math.min(CART.end + 2, (cx + W) / TS); tx += 2) for (const ty of [8, 10, 13]) for (let k = 0; k < 2; k++) { const c = World.tileAt(tx + k, ty); if (tx + k >= 6 && (c === '#' || c === '=')) ctx.drawImage(IMG.pr_track, k * 16, 0, 16, 11, R2((tx + k) * TS - cx), R2(ty * TS - cy) - 14, 32, 22); }
  };
  const dh = drawHits; drawHits = function (cx, cy, back) { if (back || World.id !== 'cartrun' || !CART.on) return dh.apply(this, arguments); const im = IMG.prop_mine_cart; IMG.prop_mine_cart = IMG.pr_cartride || (IMG.pr_cartride = (() => { const c = mk(28, 22); c.getContext('2d').drawImage(IMG.pr_cart0, 1, 6, 28, 20, 0, 4, 28, 18); return c; })()); try { return dh.apply(this, arguments); } finally { IMG.prop_mine_cart = im; } };
}
// ---- rooms ----
if (ASSET_MAN.pr_bed) {
  const add = (id, L, win) => { const m = MAPS[id]; if (!m || !m.props) return; if (win) m.props = m.props.map(p => p[0] === 'gwindow' ? ['pr_window', p[1], p[2]] : p); m.props = [...L, ...m.props]; };
  add('home', [['pr_wardrobe', 5, 7], ['pr_chair', 14, 7], ['pr_rug', 11, 7.25], ['pr_candle', 15, 7]], 1);
  add('inn', [['pr_walltorch', 7.6, 4], ['pr_chair', 12.6, 6], ['pr_rug', 8.5, 6.25], ['pr_candle', 16, 6]], 1);
  add('shop', [['pr_cratebar', 3, 6], ['pr_walltorch', 10, 4]], 1);
  if (MAPS.hollowtree) MAPS.hollowtree.props.push(['pr_holshelf', 15, 38]);
  for (const id in MAPS) { const m = MAPS[id]; if (m.props && (m.theme === 'snow' || m.theme === 'ice')) m.props = m.props.map(p => p[0] === 'glamp' ? ['pr_frostlamp', ...p.slice(1)] : p); }
}
// ---- item pictures, 24 px ----
if (ASSET_MAN.ui_items2) {
  const PIC = { eggbread: 26, bread: 26, potion: 24, hipotion: 24, megapotion: 24, ether: 25, hiether: 25, heatgem: 27, ore: 29, stonepouch: 30, gatekey: 31, robe0: 8, armor1: 8, robe1: 9, robe2: 9, robe3: 10, robe4: 9, armor2: 11, armor3: 11, armor4: 11, ash_a: 11, see_a: 12, chain_a: 13, robe: 9, armor: 11,
    windcharm: 18, ring1: 16, frostring: 17, valeband: 17, serinring: 17, ring: 16, bracering: 16, slingband: 16, capbrooch: 20, rollglove: 15, storescarf: 19, emberwraps: 14, pendant: 18, neck1: 19, neck: 19, chain_c: 19, charm: 20, dheart: 20, eldabrooch: 20, trial15: 20, ash_c: 20, featherhat: 21, catcharm: 22, shiftcord: 22, hermitband: 23, havenscarf: 23, boots: 14, eldaglove: 15, frostmitt: 15, bramglove: 15, railglove: 15 };
  const own = { eggbread: 0, windcharm: 1 }; // REQ-ART-101
  const own4 = { slingband: 0, capbrooch: 1, rollglove: 2, storescarf: 3 }; // REQ-ART-105, 107, 109, 110
  const own5 = { ratshell: 0, thudstone: 1, dripring: 2, woodlace: 3, starbead: 4 }; for (const id in own5) if (PIC[id] == null) PIC[id] = 18; // REQ-ART-125~128, 130
  const put = (id, x, y) => { if (own5[id] != null && IMG.ui_items5) { ctx.drawImage(IMG.ui_items5, own5[id] * 24, 0, 24, 24, Math.round(x), Math.round(y), 24, 24); return; } if (own4[id] != null && IMG.ui_items4) { ctx.drawImage(IMG.ui_items4, own4[id] * 24, 0, 24, 24, Math.round(x), Math.round(y), 24, 24); return; } if (own[id] != null && IMG.ui_items3) { ctx.drawImage(IMG.ui_items3, own[id] * 24, 0, 24, 24, Math.round(x), Math.round(y), 24, 24); return; } ctx.drawImage(IMG.ui_items2, PIC[id] * 24, 0, 24, 24, Math.round(x), Math.round(y), 24, 24); };
  const gi = drawItemGlyph, ei = drawEqIcon;
  drawItemGlyph = function (id, x, y) { if (PIC[id] == null) return gi.apply(this, arguments); put(id, R2(x - 6), R2(y - 4)); };
  drawEqIcon = function (id, x, y) { if (PIC[id] == null || wpnIcon(id)) return ei.apply(this, arguments); put(id, x, y); };
}
// ---- frames round the screen pieces: cut in nine so that the corners keep their shape ----
if (ASSET_MAN.ui_panel2) {
  const nine2 = (key, k, x, y, w, h) => {
    const im = IMG[key], K = k * 2, sw = im.width - k * 2, sh = im.height - k * 2, X1 = x + w - K, Y1 = y + h - K; x = Math.round(x); y = Math.round(y);
    const D = (a, b, c, d, X, Y, Z, V) => ctx.drawImage(im, a, b, c, d, X, Y, Z, V);
    D(0, 0, k, k, x, y, K, K); D(k + sw, 0, k, k, X1, y, K, K); D(0, k + sh, k, k, x, Y1, K, K); D(k + sw, k + sh, k, k, X1, Y1, K, K);
    for (let a = 0; a < w - K * 2; a += sw * 2) { const n = Math.min(sw * 2, w - K * 2 - a); D(k, 0, n / 2, k, x + K + a, y, n, K); D(k, k + sh, n / 2, k, x + K + a, Y1, n, K); }
    for (let a = 0; a < h - K * 2; a += sh * 2) { const n = Math.min(sh * 2, h - K * 2 - a); D(0, k, k, n / 2, x, y + K + a, K, n); D(k + sw, k, k, n / 2, X1, y + K + a, K, n); }
  };
  const w0 = win;
  win = function (x, y, w, h, o = {}) { w0.apply(this, arguments); if (o.v || o.border || w < 120 || h < 72) return; x = R4(x); y = R4(y); w = R4(w); h = R4(h); if (w > 1000 && h < 200) nine2('ui_dlg2', 6, x - 2, y - 2, w + 4, h + 4); else nine2('ui_panel2', 7, x - 4, y - 4, w + 8, h + 8); };
  const face = (x, y, d) => nine2('ui_face2', 5, x - 6, y - 6, d + 12, d + 12);
  const df = drawFace; drawFace = function (key, x, y) { df.apply(this, arguments); face(x, y, FACE.s * FACE.k); };
  const sf = slotFrame; slotFrame = function (x, y, sz, edge, bottom) { sf.apply(this, arguments); slotFrame.last = edge; };
  const ring = (x, y, on) => ctx.drawImage(IMG[on ? 'ui_slot3' : 'ui_slot2'], x - 2, y - 2, 42, 42);
  const ss = drawSkillSlot; drawSkillSlot = function (i, x, y, o = {}) { ss.apply(this, arguments); const id = o.id || P.keys[i], k = id && SKILLS[id]; ring(x, y, slotFrame.last === UI.accent || (k && k.ult && skillRank(id) && World.hero && World.hero.heat >= 100)); };
  const ps = drawPotionSlot; drawPotionSlot = function (x, y) { ps.apply(this, arguments); ring(x, y, 0); };
  const hu = drawHUD; drawHUD = function () { hu.apply(this, arguments); const X = 12 + (HUD.shakeT > 0 ? (Math.floor(gameTime * 40) % 2 ? 2 : -2) : 0); nine2('ui_panel2', 7, X - 6, 6, 332, 104); face(X + 3, 15, 86); };
  const bb = drawBossBar; drawBossBar = function () {
    const F = World.fight, m = F && F.boss, I = World.bossIntro; if (!m || (!m.alive && m.deadT > 1) || (I && I.m === m && I.t < BOSS_T.intro)) return bb.apply(this, arguments);
    const G = gauge, T = txt; gauge = (x, y, w, h, f, col, o) => G(x, y + 8, w, h, f, col, Object.assign({}, o, { noFrame: 1 })); txt = function (t, x, y, ...q) { return T(t, x, t === '그로기' || t === '틈' ? y + 22 : y, ...q); };
    ctx.save(); ctx.translate(-32, 0); ctx.fillStyle = UI.ink; ctx.fillRect(W - 342, 44, 330, 26);
    try { bb.apply(this, arguments); ctx.drawImage(IMG.ui_bossbar2, W - 380, 28, 410, 56); } finally { gauge = G; txt = T; ctx.restore(); }
  };
}
