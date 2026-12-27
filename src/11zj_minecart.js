// ===================== 「막장 광차 달리기」 (IDEAS 53차-1): a runaway mine cart, played with jump and fire =====================
// An old ore line off the deep mine, on its own map. ↑ at the cart: it rolls by itself (steady speed, faster past the middle).
// Jump the breaks in the track, shoot the boards nailed across it, and catch 15 lumps of ore on the way. Falling or hitting a
// board costs nothing: back to the start for another go. The medal is the ore count, so a clean run is easy and a full one is not.
// Rian only, off the main road. New flags only: cartSeen, cartBest (ore, 0-15), cartMed (1 bronze, 2 silver, 3 gold).
const CART = { sp: 270, sp2: 300, fast: 104, end: 184, on: 0, got: 0, ore: [], gate: [], shake: 0 };
const CART_ORE = [[20, 11], [27, 8], [34, 8], [45, 11], [51, 8], [63, 8], [67, 8], [81, 8], [93, 8], [100, 8], [108, 8], [123, 8], [132, 6], [149, 8], [162, 8]];
const CART_GATE = [40, 76, 112, 146, 153];
const CART_MED = [[15, 3, '금'], [10, 2, '은'], [0, 1, '동']];
EQUIP.railglove = { slot: 'acc', name: '선로지기 장갑', spd: 4, luk: 3, price: 0, uniq: ['손바닥에 선로 자국이 배어 있다'] };
defProp('cart_ore', 12, 10, (R) => { R(2, 1, 8, 8, '#8e2230'); R(1, 3, 10, 5, '#8e2230'); R(3, 1, 5, 5, '#ef6a3a'); R(2, 4, 6, 2, '#ef6a3a'); R(4, 2, 3, 2, '#ffa630'); R(5, 2, 1, 1, '#ffe070'); }, { scale: 2 });
defProp('cart_gate', 14, 80, (R) => { // boards nailed across two posts, floor to over the head
  R(1, 0, 3, 80, '#4a2e22'); R(10, 0, 3, 80, '#4a2e22'); R(1, 0, 1, 80, '#6e4630');
  for (let i = 0; i < 6; i++) { const y = 4 + i * 13, k = i % 2; R(0, y + k, 14, 7, '#6e4630'); R(0, y + k, 14, 2, '#94663e'); R(0, y + k + 6, 14, 1, '#2a1a18'); R(2, y + k + 3, 1, 1, '#d4cede'); R(11, y + k + 3, 1, 1, '#d4cede'); }
}, { scale: 2 });

MAPS.cartrun = {
  name: '막장 선로', theme: 'cave', bg: 'cave', music: 'cave', dark: 0.3, darkCol: '24,8,4', lv: [10, 13], noDecor: 1, // nothing on the track that is not part of the run
  rows: level(194, 18, A => {
    A.fill(0, 0, 193, 2, '#'); A.ground(0, 193, 13);
    for (const [a, b] of [[26, 28], [50, 53], [80, 82], [92, 94], [99, 102], [127, 130], [160, 164]]) { A.fill(a, 13, b, 15, '.'); A.fill(a, 16, b, 16, '~'); }
    A.plat(58, 69, 10); A.plat(120, 125, 10); A.plat(129, 135, 8);
    A.on(2, 'D'); A.on(4, '!'); A.on(7, 'c'); A.on(187, 'r'); A.on(190, 'X');
  }),
  props: [['glamp', 10, 12], ['gcrate', 1, 12], ['glamp', 72, 12], ['glamp', 118, 12], ['glamp', 170, 12], ['gbarrel', 192, 12]],
  legend: {
    'D': DOOR('mines2', 'cartIn', { prop: 'mine' }), 'X': DOOR('mines2', 'cartIn', { sp: 'X', prop: 'mine' }),
    '!': SIGN('「막장 선로. 끊긴 곳은 뛰어넘고, 널판은 불로 쏠 것. 떨어진 광석은 줍는 사람 몫.」'),
    'c': { e: { type: 'obj', id: 'cartGo', cond: () => !CART.on, r: 44, talk: async () => cartStart() } },
    'r': { e: { type: 'obj', id: 'cartBack', cond: () => !CART.on, r: 44, talk: async () => {
      if (await choose(['처음으로 돌아가 다시 탄다', '그만둔다'], { cancel: 1 }) === 0) { await fadeTo(1, 8); cartReset(); await fadeTo(0, 8); }
    } } },
  },
  onEnter: async () => { if (!P.flags.cartSeen) { P.flags.cartSeen = 1; toast(`광차 앞에서 ${keyName('up')}`, UI.accent); } },
};
MAP_DIFF.cartrun = MAP_DIFF.mines2; NODE_OF.cartrun = 'mines2';
placeObj('mines2', 58, 14, 'ⓡ', { type: 'door', to: ['cartrun', 'D'], sp: 'cartIn', prop: 'mine', r: 44, cond: () => !isKael() });

function cartFill() { CART.on = 0; CART.got = 0; CART.ore = CART_ORE.map(([x, y]) => ({ x: x * TS + 16, y: y * TS + 16, a: 1 })); CART.gate = CART_GATE.map(x => ({ x: x * TS + 16, a: 1 })); }
function cartReset() {
  const h = World.hero; cartFill(); World.hits = [];
  Object.assign(h, { x: 8 * TS, y: 13 * TS - h.h, vx: 0, vy: 0, face: 1, auto: null, roll: null, dash: null, kb: 0 }); h.safe = [h.x, h.y];
  World.cam.x = World.camTarget().x; World.cam.y = World.camTarget().y;
}
function cartStart() {
  const h = World.hero; cartFill(); CART.on = 1;
  Object.assign(h, { x: 7.5 * TS - 11, vx: 0, face: 1, climb: false }); Snd.sfx('door');
  h.auto = { tx: CART.end * TS, sp: CART.sp, r: () => cartDone() };
}
function cartCrash(x, y) {
  CART.on = 0; const h = World.hero; h.auto = null; h.vx = 0; Snd.sfx('boom'); shake(6);
  emit(x, y, 18, { cols: ['#94663e', '#6e4630', '#4a2e22', '#9a90aa'], smin: 80, smax: 240, size: 5, grav: 800, lmax: 0.7, layer: 1 });
  runScript(async () => { await fadeTo(1, 6); cartReset(); await fadeTo(0, 6); });
}
function cartDone() {
  CART.on = 0; const f = P.flags, n = CART.got, [, med, nm] = CART_MED.find(m => n >= m[0]), was = f.cartMed || 0, best = f.cartBest;
  Snd.sfx('item');
  runScript(async () => {
    toast(`광석 ${n}/${CART_ORE.length} — ${nm}메달` + (best != null && n > best ? ' (새 기록)' : best != null ? ` (최고 ${Math.max(best, n)})` : ''), UI.accent);
    f.cartBest = Math.max(best || 0, n); f.cartMed = Math.max(was, med);
    if (!was) await give('heatgem', 3);
    if (med === 3 && was < 3) await give('railglove');
  });
}
{
  const ld = World.load;
  World.load = function () { const r = ld.apply(this, arguments); CART.on = 0; if (this.id === 'cartrun') cartFill(); return r; };
  const hu = heroUpdate;
  heroUpdate = function (h, dt, control) {
    if (!CART.on || World.id !== 'cartrun') return hu(h, dt, control);
    if (h.auto) h.auto.sp = h.x > CART.fast * TS ? CART.sp2 : CART.sp;
    h.kb = 0; hu(h, dt, control);
    if (h.vy < 0 && !Input.held.jump) h.vy += GRAV * 1.3 * dt; // short hops work on the cart too
    if (!CART.on) return;
    if (h.onGround) { CART.air = 0; if (Math.random() < 0.35) emit(h.x - 14, h.y + h.h - 3, 1, { cols: FIRE, ang: Math.PI * 0.85, spread: 0.3, smin: 60, smax: 160, grav: 500, size: 3, lmax: 0.3, layer: 1 }); }
    if (h.y + h.h > 13 * TS + 34) return cartCrash(h.x + 11, h.y + h.h);
    for (const o of CART.ore) if (o.a && Math.abs(o.x - (h.x + 11)) < 30 && o.y > h.y - 14 && o.y < h.y + h.h + 6) { o.a = 0; CART.got++; Snd.sfx('ok'); emit(o.x, o.y, 8, { cols: FIRE, smin: 40, smax: 140, size: 4, lmax: 0.35, layer: 1 }); floatW(o.x, o.y - 20, `${CART.got}`, '#ffe070', 24, 1); }
    for (const g of CART.gate) if (g.a && h.x + 36 > g.x && h.x < g.x) return cartCrash(g.x, h.y + 20);
  };
  const up = World.update;
  World.update = function (dt) {
    const r = up.call(this, dt);
    if (this.id === 'cartrun') for (const g of CART.gate) if (g.a) for (const o of this.hits) if (!o.dead && o.el === 'fire' && Math.abs(o.x - g.x) < 14 + (o.w || 8) / 2 + Math.abs(o.vx || 0) * dt) {
      g.a = 0; if (!o.pierce) o.dead = 1; Snd.sfx('boom'); shake(3);
      emit(g.x, 11 * TS, 24, { cols: ['#94663e', '#6e4630', '#4a2e22', '#ffa630'], smin: 80, smax: 280, size: 6, grav: 900, lmax: 0.7, ry: 60, layer: 1 }); break;
    }
    return r;
  };
  const da = drawAllies;
  drawAllies = function (cx, cy) {
    da(cx, cy); if (World.id !== 'cartrun') return;
    for (let tx = Math.max(6, Math.floor(cx / TS)); tx <= Math.min(CART.end + 3, (cx + W) / TS); tx++) for (const ty of [8, 10, 13]) { // rails
      const c = World.tileAt(tx, ty); if (c !== '#' && c !== '=') continue;
      const x = tx * TS - R2(cx), y = ty * TS - R2(cy);
      ctx.fillStyle = '#4a2e22'; ctx.fillRect(x + 4, y - 2, 8, 4); ctx.fillRect(x + 20, y - 2, 8, 4);
      ctx.fillStyle = '#0d0a14'; ctx.fillRect(x, y - 6, TS, 4); ctx.fillStyle = '#9a90aa'; ctx.fillRect(x, y - 6, TS, 2);
    }
    for (const g of CART.gate) if (g.a) drawProp('cart_gate', g.x, 13 * TS, cx, cy);
    for (const o of CART.ore) if (o.a) drawProp('cart_ore', o.x, o.y + 10 + Math.round(Math.sin(gameTime * 4 + o.x) * 2), cx, cy);
    if (!CART.on) { drawProp('cart_mine', 7.5 * TS, 13 * TS - 4, cx, cy); }
  };
  const dh = drawHits; // the first thing drawn after the hero: the cart's near side covers the legs
  drawHits = function (cx, cy, back) {
    if (!back && World.id === 'cartrun' && CART.on) {
      const h = World.hero, im = IMG.prop_mine_cart; if (im) ctx.drawImage(im, 0, 6, 28, 16, R2(h.x + 11 - 28 - cx), R2(h.y + h.h - 36 - cy + (h.onGround && Math.floor(gameTime * 12) % 2 ? 1 : 0)), 56, 32);
    }
    dh(cx, cy, back);
  };
  const ds = drawHeroSprite; // riding: he stands in the cart, no running legs
  drawHeroSprite = function (h, ...a) {
    if (CART.on && h === World.hero && World.id === 'cartrun') h = Object.assign({}, h, { vx: 0, onGround: true, castT: 0, poseT: 0, landT: 0, launchT: 0, turnT: 0, sqx: 1, sqy: 1, y: h.y - 14 });
    return ds(h, ...a);
  };
  const dw = World.draw;
  World.draw = function () {
    const r = dw.apply(this, arguments);
    if (this.id === 'cartrun' && CART.on) { const s = `광석 ${CART.got}/${CART_ORE.length}`, w = txtW(s, 24) + 28; win(Math.round(W / 2 - w / 2), 20, w, 40); txt(s, Math.round(W / 2 - w / 2) + 14, 28, UI.text, 24); }
    return r;
  };
}
defImgProp('cart_mine', 'prop_mine_cart');
