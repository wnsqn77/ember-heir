// ===================== 「속 빈 고목」 (IDEAS 52차-4): a climb read by firelight =====================
// A dead tree in the Whispering Forest is hollow. Its bark shelves are always solid but cannot be seen: a lump of resin burns for
// 8 seconds and shows the shelves that belong to it. Read the way, then climb, in the dark if need be. Igni gives away a shelf
// only when Rian is almost on it, so a slow careful climb also works. No damage from falling; wide ledges catch each part.
// Resin is lit by any fire hit, or by ↑. Not on the main road. From the first resin to the knothole the climb is timed.
// New flags only: holSeen (the hint), holTop (first time up), holBest (best time, 1/10 s). Chests hol1, hol2.
const HOL = { burn: 8, t: {}, run: null };
const HOL_SHELF = { // resin → its shelves [x0, x1, y]
  1: [[13, 15, 35], [18, 20, 32], [14, 16, 29]],
  2: [[27, 29, 23], [31, 33, 20], [22, 24, 20], [17, 19, 17]],
  3: [[15, 17, 12], [20, 22, 9]],
  4: [[25, 27, 7]],
};
const HOL_AT = {}; for (const k in HOL_SHELF) for (const [a, b, y] of HOL_SHELF[k]) for (let x = a; x <= b; x++) HOL_AT[x + ',' + y] = +k;
EQUIP.resinbead = { slot: 'acc', name: '송진 구슬', mp: 20, mag: 3, luk: 3, price: 0, uniq: ['속에 옛 숲의 햇빛이 굳어 있다'] };
defProp('hol_door', 34, 40, (R) => { R(3, 6, 28, 34, '#4a2e22'); R(7, 2, 20, 6, '#4a2e22'); R(3, 6, 3, 34, '#6e4630'); R(28, 12, 3, 28, '#2a1a18'); R(9, 10, 16, 30, '#0d0a14'); R(11, 7, 12, 4, '#0d0a14'); R(7, 14, 2, 20, '#94663e'); R(25, 18, 2, 18, '#6e4630'); R(1, 36, 6, 4, '#4a2e22'); R(27, 36, 6, 4, '#2a1a18'); }, { scale: 2 });
defProp('hol_resin', 14, 14, (R) => { R(3, 2, 8, 11, '#c07a2c'); R(2, 5, 10, 7, '#c07a2c'); R(4, 3, 3, 4, '#ffa630'); R(5, 3, 1, 2, '#ffe070'); R(9, 8, 2, 4, '#94663e'); }, { scale: 2 });
defProp('hol_window', 40, 30, (R) => { R(4, 0, 32, 30, '#4a2e22'); R(0, 6, 40, 18, '#4a2e22'); R(6, 4, 28, 22, '#1e1830'); R(4, 8, 32, 14, '#1e1830'); for (const [x, y] of [[9, 8], [16, 13], [24, 7], [29, 15], [12, 19], [21, 20]]) R(x, y, 1, 1, '#fffaf0'); R(26, 11, 4, 4, '#d4cede'); R(4, 6, 2, 16, '#6e4630'); }, { scale: 2, outline: false });
// the inside of the trunk: vertical grain, growth rings bent round knots (fills the room, drawn once)
defProp('hol_back', 448, 576, (R, g, w, h) => {
  R(0, 0, w, h, '#4a2e22');
  for (let x = 0; x < w; x += 8) {
    const c = ['#5a3a28', '#4a2e22', '#3a2418', '#4a2e22', '#6e4630'][(x / 8 * 7) % 5];
    for (let y = 0; y < h; y += 8) { const off = Math.round(Math.sin(y / 46 + x / 31) * 3); R(x + off, y, 5, 8, c); if ((x * 3 + y) % 104 === 0) R(x + off + 1, y, 1, 22, '#2a1a18'); }
  }
  for (const [x, y, r] of [[86, 470, 22], [330, 400, 28], [150, 300, 18], [372, 210, 20], [70, 130, 24], [250, 90, 16]])
    for (let k = r, i = 0; k > 2; k -= 5, i++) { g.fillStyle = ['#2a1a18', '#6e4630', '#3a2418', '#94663e'][i % 4]; for (let yy = -k; yy <= k; yy += 2) { const ww = Math.round(Math.sqrt(k * k - yy * yy) * 0.7); g.fillRect(x - ww, y + yy, ww * 2, 2); } }
  R(0, 0, 10, h, '#2a1a18'); R(w - 10, 0, 10, h, '#2a1a18'); R(10, 0, 6, h, '#3a2418'); R(w - 16, 0, 6, h, '#3a2418');
}, { scale: 2, outline: false });

const resinLit = n => (HOL.t[n] || 0) > 0;
function lightResin(n) {
  if (resinLit(n) && HOL.t[n] > HOL.burn - 0.4) return;
  HOL.t[n] = HOL.burn; Snd.sfx('fire');
  const e = ev('resin' + n); if (e) emit(e.x, e.y - 14, 16, { cols: FIRE, ang: -Math.PI / 2, spread: 0.9, smin: 40, smax: 160, size: 5, lmax: 0.6, layer: 1 });
  if (n === 1) HOL.run = gameTime;
}
const resinObj = n => ({ e: { type: 'obj', id: 'resin' + n, prop: 'hol_resin', get light() { return resinLit(n) ? 300 : 0; }, fire: () => resinLit(n), fireY: 24, fireS: 0.9, fireCols: () => FIRE, talk: async () => lightResin(n) } });

MAPS.hollowtree = {
  name: '속 빈 고목', theme: 'forest', bg: 'forest', music: 'forest', dark: 0.62, darkCol: '10,6,8', lv: [5, 8],
  rows: level(40, 42, A => {
    A.fill(0, 0, 39, 1, '#'); A.fill(0, 0, 5, 41, '#'); A.fill(34, 0, 39, 41, '#');
    A.ground(6, 33, 38);
    A.plat(18, 33, 26); A.plat(8, 13, 15); A.plat(28, 33, 4); // the ledges anyone can see
    for (const k in HOL_SHELF) for (const [a, b, y] of HOL_SHELF[k]) A.plat(a, b, y);
    A.on(7, 'D'); A.on(9, '!'); A.on(11, '1'); A.put(31, 25, '2'); A.put(9, 14, '3'); A.put(31, 8, '4');
    A.put(32, 19, 'C'); A.put(30, 3, 'E'); A.put(32, 3, 'U');
    A.put(23, 25, 'm'); A.put(11, 10, 'm'); A.on(26, 'x');
  }),
  mons: { m: 'moth', x: 'shroom' },
  props: [['hol_back', 19.5, 37], ['hol_window', 30, 3]],
  platVis(tx, ty) { // 0 hidden, 1 shown; whole steps only
    const n = HOL_AT[tx + ',' + ty]; if (!n) return 1;
    const t = HOL.t[n] || 0; if (t > 2 || (t > 0 && Math.floor(t * 6) % 2)) return 1;
    const h = World.hero; if (!h) return 0;
    return Math.hypot(tx * TS + 16 - heroCX(), ty * TS - (h.y + h.h)) < 60 ? 0.35 : 0;
  },
  legend: {
    'D': DOOR('forest', 'holIn', { sp: 'D', prop: 'hol_door' }),
    'U': DOOR('forest', 'holIn', { sp: 'U', prop: 'hol_door' }),
    '!': SIGN('나무 속벽에 칼로 새긴 글씨. 「송진에 불을 붙이면 선반이 보인다. 불은 금방 꺼진다. 선반은 그대로다.」'),
    '1': resinObj(1), '2': resinObj(2), '3': resinObj(3), '4': resinObj(4),
    'C': CHEST('hol1', 'gold', 120), 'E': CHEST('hol2', 'resinbead'),
  },
  onEnter: async () => { if (!P.flags.holSeen) { P.flags.holSeen = 1; toast(`불꽃이나 ${keyJ('up', '로')} 송진에 불을 붙이자`, UI.accent); } },
};
MAP_DIFF.hollowtree = MAP_DIFF.forest; NODE_OF.hollowtree = 'forest';
placeObj('forest', 77, 13, 'ⓗ', { type: 'door', to: ['hollowtree', 'D'], sp: 'holIn', prop: 'hol_door', r: 40, cond: () => !isKael() });

{
  const ld = World.load;
  World.load = function () {
    HOL.t = {}; HOL.run = null; const r = ld.apply(this, arguments);
    if (this.id === 'hollowtree') for (const k in HOL_SHELF) for (const [a, b, y] of HOL_SHELF[k]) // each shown shelf catches the firelight
      this.ents.push({ type: 'sp', id: 'holLight', x: (a + b + 1) / 2 * TS, y: y * TS + 20, get light() { const t = HOL.t[k] || 0; return t > 2 || (t > 0 && Math.floor(t * 6) % 2) ? 110 : 0; } });
    return r;
  };
  const up = World.update;
  World.update = function (dt) {
    const r = up.call(this, dt);
    if (this.id !== 'hollowtree' || !this.hero) return r;
    for (const n in HOL.t) if (HOL.t[n] > 0) { const a = HOL.t[n]; HOL.t[n] = Math.max(0, a - dt); if (a <= 2 && Math.floor(a * 2) !== Math.floor(HOL.t[n] * 2)) Snd.tone(300, 0.05, 'triangle', 0.04); }
    for (const e of this.ents) {
      const n = e.id && /^resin\d$/.test(e.id) ? +e.id[5] : 0; if (!n) continue;
      const box = { x: e.x - 20, y: e.y - 36, w: 40, h: 40 };
      for (const o of this.hits) if (!o.dead && o.el === 'fire' && ov(cbox(o), box)) { lightResin(n); break; }
    }
    const h = this.hero;
    if (HOL.run != null && !this.busy && h.onGround && h.y + h.h <= 4 * TS + 2 && heroCX() > 28 * TS) {
      const s = Math.round((gameTime - HOL.run) * 10), f = P.flags, best = f.holBest; HOL.run = null; timeNote('hollow', s); /* 11zyzy */ Snd.sfx('item');
      if (!f.holTop) { f.holTop = 1; gainExpW(120); }
      if (!best || s < best) { f.holBest = s; toast(best ? `고목 오르기 ${(s / 10).toFixed(1)}초 — 새 기록` : `고목 꼭대기 — ${(s / 10).toFixed(1)}초`, UI.accent); } else toast(`고목 오르기 ${(s / 10).toFixed(1)}초 (최고 ${(best / 10).toFixed(1)}초)`);
    }
    return r;
  };
}
