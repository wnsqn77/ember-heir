// ===================== 「두레박 승강기」 (2026-12-25, IDEAS 114차-1) =====================
// An old draw-shaft off the upper mine. Two platforms hang from one rope over two wheels: the heavier side goes down, the lighter comes up. Stones hang above one side in nets; a line runs from each net to a knot
// on a post, and striking the knot lets the stone go (striking it again tips the stone out and hangs a new one, so nothing can be spoilt). Three hoists:
//   1 one stone lifts the hero; 2 the stone is on the hero's own platform and has to be broken; 3 a big stone to the middle, a small one from there to the top.
// The boards are ridden as the mill's are (11zyze). New flags only: hoistTip, and the chests' own chest_ho1, chest_ho2.
const HOI = { map: 'oldhoist', v: 150, grace: 0.45, B: [], H: [], K: [], fall: [], was: 0, drop: 5, stun: 0.7, ring: 3.6,
  // left x, right x (first tile of three), middle row, half the way, bias to the left (its own weight), then stones [side, weight, hook row, knot tile x, row of its floor]; self: the stone lies on the platform from the start
  sets: [ { l: 6, r: 14, y: 30.5, s: 4.5, b: 1, st: [['r', 3, 21, 11, 36]] }, { l: 22, r: 30, y: 26, s: 7, b: -2, iron: 1, st: [['l', 2, 0, 0, 0, 'self']] }, { l: 8, r: 16, y: 13, s: 5, b: 2, st: [['r', 3, 4, 13, 19], ['r', 1, 4, 12, 13]] } ] };
EQUIP.ironplumb = { slot: 'acc', name: '무쇠 추', def: 7, price: 0, uniq: ['높은 데서 내려서면 둘레의 적이 잠깐 멈춘다'] };
defProp('hoist_gate', 44, 48, (R) => { R(4, 4, 6, 44, '#4a2e22'); R(4, 4, 2, 44, '#94663e'); R(34, 4, 6, 44, '#4a2e22'); R(34, 4, 2, 44, '#94663e'); R(0, 2, 44, 7, '#6e4630'); R(0, 2, 44, 2, '#bf9058'); R(10, 9, 24, 39, '#0d0a14'); R(17, 5, 10, 10, '#9a90aa'); R(19, 7, 6, 6, '#342a48'); R(21, 15, 2, 14, '#bf9058'); R(16, 29, 12, 8, '#6e4630'); R(16, 29, 12, 2, '#bf9058'); }, { scale: 2 });
MAPS.oldhoist = {
  name: '옛 두레박 굴', theme: 'cave', bg: 'cave', music: 'cave', lv: [10, 13], noSwarm: 1, noDecor: 1, dark: 0.22, darkCol: '16,10,20',
  rows: level(40, 40, A => {
    A.fill(0, 0, 39, 1, '#'); A.fill(0, 0, 3, 39, '#'); A.fill(35, 0, 39, 39, '#'); A.ground(4, 34, 36); A.fill(21, 2, 34, 13, '#');
    A.plat(9, 13, 26); A.plat(17, 21, 26); A.plat(25, 28, 19); A.plat(11, 21, 19); A.plat(4, 7, 19); A.plat(4, 6, 13); A.plat(12, 12, 13); A.plat(11, 14, 8);
    A.put(21, 35, 'D'); A.put(18, 35, '!'); A.put(5, 12, 'C'); A.put(12, 7, 'E'); A.put(14, 7, 'U'); A.put(27, 35, 'k'); A.put(32, 35, 'k');
  }),
  mons: { k: 'kobold' }, props: [['glamp', 19, 25], ['glamp', 27, 18], ['glamp', 20, 18], ['glamp', 4, 18], ['gbarrel', 33, 35], ['glamp', 24, 35]],
  legend: { 'D': DOOR('mines1', 'hoistIn', { sp: 'D', prop: 'hoist_gate' }), 'U': DOOR('mines1', 'hoistIn', { sp: 'U', prop: 'hoist_gate' }), 'C': CHEST('ho1', 'gold', 500), 'E': CHEST('ho2', 'ironplumb'), '!': SIGN('「무거운 쪽이 내려가고 가벼운 쪽이 올라온다. 매듭을 치면 돌이 떨어진다. 잘못됐으면 한 번 더 쳐라. — 물 긷던 이」') },
  onEnter: async () => { if (!P.flags.hoistTip) { P.flags.hoistTip = 1; toast('매듭을 치면 매달린 돌이 떨어진다', UI.accent); } },
};
MAP_DIFF.oldhoist = MAP_DIFF.mines1; NODE_OF.oldhoist = 'mines1'; BIGP_OFF.push('oldhoist'); HORDE_OFF.push('oldhoist');
MAPS.mines1.legend['㉺'] = { e: { type: 'door', to: ['oldhoist', 'D'], sp: 'hoistIn', prop: 'hoist_gate', r: 40 } }; patchCell('mines1', 76, 42, '㉺');
OUTING.hoist = { name: '옛 두레박 굴', on: ['mines1'], hint: '광산 상층의 가장 깊은 바닥에 나무 문이 있다. 무거운 쪽이 내려간다.', done: () => P.flags.chest_ho2, door: 'oldhoist' }; outIds.splice(6, 0, 'hoist');
HOI.at = { oldhoist: HOI.sets }; // other maps may hang their own (11zyzh)
const hoiOn = () => HOI.at[World.id] && World.hero && HOI.B.length > 0;
function hoiReset() {
  HOI.B = []; HOI.H = []; HOI.K = []; HOI.fall = []; MIL.on = null;
  HOI.at[World.id].forEach((S, i) => { const mk = (x, side) => ({ x: x * TS, y: 0, w: 96, side, set: i }), H = { S, l: mk(S.l, 'l'), r: mk(S.r, 'r'), k: S.b > 0 ? -1 : 0, ride: 9, st: S.st.map(([side, wt, hook, kx, ky, self]) => ({ side, wt, hook, self, on: self ? 1 : 0, y: 0, vy: 0, hp: 2, gone: 0, t: 0, i })) };
    H.st.forEach((s, j) => { if (!s.self) HOI.K.push({ H, s, x: S.st[j][3] * TS + 16, y: S.st[j][4] * TS - 56, cd: 0, sw: 0 }); s.x = (s.side === 'l' ? S.l : S.r) * TS + 48 + (H.st.length > 1 ? (j ? 26 : -14) : 0); }); HOI.H.push(H); HOI.B.push(H.l, H.r); hoiPut(H); });
}
function hoiPut(H) { H.l.y = (H.S.y - H.S.s * H.k) * TS; H.r.y = (H.S.y + H.S.s * H.k) * TS; } // k: -1 the left side is down, 1 it is up
function hoiWeigh(H) { // more on the right: the left goes up
  let l = H.S.b + (H.side === 'l' && H.ride < HOI.grace ? 1 : 0), r = H.side === 'r' && H.ride < HOI.grace ? 1 : 0; for (const s of H.st) if (s.on === 1) { if (s.side === 'l') l += s.wt; else r += s.wt; } return Math.sign(r - l);
}
function hoiBreak(s, x, y) { Snd.sfx('shatter'); shake(2); emit(x, y, 18, { cols: ['#9a90aa', '#6e6284', '#4e4264'], ang: -Math.PI / 2, spread: 1.3, smin: 60, smax: 240, grav: 700, size: 6, lmax: 0.7, layer: 1 }); s.on = 0; s.gone = 1.6; s.hp = 2; }
function hoiStep(h, dt) {
  for (const H of HOI.H) {
    const on = MIL.on; H.ride += dt; if (on === H.l || on === H.r) { H.ride = 0; H.side = on.side; }
    const k0 = H.k, y0 = on && on.y; H.to = hoiWeigh(H); H.k = approach(H.k, H.to, HOI.v / (H.S.s * TS) * dt); hoiPut(H); if (H.k !== k0 && Math.random() < dt * 7) Snd.tone(rnd(90, 130), 0.08, 'triangle', 0.02); if (H.k !== k0 && Math.abs(H.k) === 1) { Snd.sfx('step'); shake(1); }
    if (on && (on === H.l || on === H.r) && !h.climb && !h.dead) { const ny = h.y + on.y - y0; let free = 1; for (let tx = Math.floor((h.x + 2) / TS); tx <= Math.floor((h.x + h.w - 2) / TS); tx++) if (solidT(tx, Math.floor(ny / TS))) free = 0; if (free) h.y = ny; }
    for (const s of H.st) {
      const B = H[s.side]; if (s.gone > 0) { if (s.self ? H.ride > 1.2 && Math.abs(H.k) < 0.05 || (s.gone > 1.2) : true) s.gone -= dt; if (s.gone <= 0) { s.gone = 0; if (s.self) { s.on = 2; s.y = B.y - 260; s.vy = 0; } } continue; }
      if (s.on === 2) { s.vy = Math.min(MAXFALL, s.vy + GRAV * dt); s.y += s.vy * dt; if (s.y >= B.y) { s.on = 1; Snd.sfx('quake'); shake(4); emit(s.x, B.y, 12, { cols: ['#9a90aa', '#bf9058'], ang: -Math.PI / 2, spread: 1.3, smin: 40, smax: 160, size: 5, lmax: 0.4, layer: 1 }); } } else if (s.on === 1) s.y = B.y;
    }
  }
  for (const K of HOI.K) { K.cd = Math.max(0, K.cd - dt); K.sw = Math.max(0, K.sw - dt); }
  for (const o of World.hits) { // a knot, or a stone on the hero's own platform
    if (o.noDmg && !o.pw || o.delay && o.t < o.delay) continue; const b = { x: o.x - o.w / 2, y: o.y - o.h / 2, w: o.w, h: o.h }, set = o.hoi || (o.hoi = new Set());
    for (const K of HOI.K) if (!(K.cd > 0) && !set.has(K) && ov(b, { x: K.x - 20, y: K.y - 26, w: 40, h: 80 })) {
      set.add(K); K.cd = 0.6; K.sw = 0.5; const s = K.s; Snd.sfx('hit'); emit(K.x, K.y, 8, { cols: ['#e6c48e', '#bf9058'], smin: 40, smax: 140, size: 4, lmax: 0.35, layer: 1 }); if (s.on === 1) hoiBreak(s, s.x, K.H[s.side].y - 20); else if (!s.on && !s.gone) { s.on = 2; s.y = s.hook * TS + 60; s.vy = 0; } }
    for (const H of HOI.H) for (const s of H.st) if (s.self && s.on === 1 && !set.has(s) && ov(b, { x: s.x - 40, y: s.y - 60, w: 80, h: 60 })) { set.add(s); if (--s.hp <= 0) hoiBreak(s, s.x, s.y - 24); else { Snd.sfx('hit'); emit(s.x, s.y - 30, 8, { cols: ['#9a90aa', '#6e6284'], smin: 40, smax: 160, size: 4, lmax: 0.4, layer: 1 }); } }
  }
}
{
  const ld = World.load; World.load = function () { HOI.B = []; const r = ld.apply(this, arguments); if (HOI.at[this.id] && this.m) hoiReset(); return r; };
  // the iron plumb: a long drop ends in a thud
  const hu = heroUpdate; heroUpdate = function (h, dt) {
    const r = hu.apply(this, arguments); if (h !== World.hero) return r; if (h.onGround || h.climb || h.dead) { if (P.eq.acc === 'ironplumb' && h.onGround && !h.climb && h.y - (h.topY ?? h.y) > HOI.drop * TS && World.id === h.topM) { const x = heroCX(), y = h.y + h.h; Snd.sfx('quake'); shake(4); emit(x, y, 20, { cols: ['#9a90aa', '#bf9058', '#6e6284'], ang: -Math.PI / 2, spread: 1.5, smin: 60, smax: 240, size: 5, lmax: 0.5, layer: 1 });
      for (const m of World.mons) if (m.alive && !m.boss && !m.fly && Math.abs(m.x + m.w / 2 - x) < HOI.ring * TS && Math.abs(m.y + m.h - y) < 2 * TS) { m.stun = Math.max(m.stun || 0, HOI.stun); m.hurtT = 0.12; } } h.topY = h.y; h.topM = World.id; } else h.topY = Math.min(h.topY ?? h.y, h.y); return r;
  };
  const dh = drawHits; drawHits = function (cx, cy, back) { if (back && hoiOn()) hoiDraw(cx, cy); return dh.apply(this, arguments); };
}
function hoiRope(x, y0, y1) { if (y1 <= y0) return; ctx.fillStyle = '#4a2e22'; ctx.fillRect(x - 2, y0, 4, y1 - y0); ctx.fillStyle = '#bf9058'; for (let y = y0 - (y0 % 8); y < y1; y += 8) if (y >= y0) ctx.fillRect(x - 1, y, 2, 5); }
function hoiStone(s, X, Y, net) { // feet at Y
  if (s.wt === 3 || s.self) { dvCell('roll_boulder', s.hp < 2 ? 2 : 0, X - 38, Y - 72, 38, 38); if (s.self && s.hp < 2) for (const [a, b, c, d] of [[-14, -52, 4, 20], [-10, -36, 14, 4], [4, -34, 4, 18]]) { ctx.fillStyle = '#0d0a14'; ctx.fillRect(X + a, Y + b, c, d); } }
  else { const R = (a, b, c, d, k) => { ctx.fillStyle = k; ctx.fillRect(X + a, Y + b, c, d); }; R(-18, -26, 36, 26, '#1e1830'); R(-14, -30, 28, 30, '#1e1830'); R(-16, -26, 32, 22, '#4e4264'); R(-12, -28, 24, 26, '#6e6284'); R(-12, -28, 16, 8, '#9a90aa'); R(-10, -28, 6, 4, '#d4cede'); }
  if (net) { const w = s.wt === 3 ? 34 : 18, h = s.wt === 3 ? 66 : 30; ctx.fillStyle = '#bf9058'; for (let i = -w; i <= w; i += 12) ctx.fillRect(X + i, Y - h * (1 - Math.abs(i) / w * 0.3), 2, h * (1 - Math.abs(i) / w * 0.3)); ctx.fillRect(X - w, Y - R2(h * 0.4), w * 2, 2); ctx.fillRect(X - R2(w * 0.8), Y - R2(h * 0.75), R2(w * 1.6), 2); }
}
function hoiDraw(cx, cy) {
  for (const H of HOI.H) {
    const S = H.S, top = R2((S.y - S.s) * TS - 170 - cy), xl = R2(H.l.x + 48 - cx), xr = R2(H.r.x + 48 - cx); if (xr < -200 || xl > W + 200) continue;
    ctx.fillStyle = '#2a1a18'; ctx.fillRect(xl - 40, top - 14, xr - xl + 80, 14); ctx.fillStyle = '#6e4630'; ctx.fillRect(xl - 40, top - 14, xr - xl + 80, 10); ctx.fillStyle = '#94663e'; ctx.fillRect(xl - 40, top - 14, xr - xl + 80, 3); ctx.fillStyle = '#bf9058'; ctx.fillRect(xl, top + 4, xr - xl, 3);
    for (const x of [xl, xr]) millGear(x, top + 14, 18, H.k * 9, 8, ['#342a48', '#6e6284', '#9a90aa']);
    for (const B of [H.l, H.r]) {
      const x = R2(B.x - cx), y = R2(B.y - cy), w = B.w, R = (p, q, c, d, k) => { ctx.fillStyle = k; ctx.fillRect(x + p, y + q, c, d); }; hoiRope(x + 48, top + 30, y - 92); for (const p of [2, w - 6]) millLine(x + 48, y - 92, x + p + 2, y - 30, 4, '#bf9058'); for (const p of [0, w - 6]) { R(p, -30, 6, 34, '#4a2e22'); R(p, -30, 2, 34, '#94663e'); } R(0, -14, w, 3, '#6e4630');
      if (B === H.r && S.iron) { R(22, -40, 52, 40, '#1e1830'); R(24, -38, 48, 36, '#4e4264'); R(24, -38, 48, 6, '#9a90aa'); R(24, -20, 48, 3, '#342a48'); R(42, -48, 12, 10, '#6e6284'); R(45, -45, 6, 7, '#1e1830'); }
      R(0, 0, w, 16, '#2a1a18'); R(2, 2, w - 4, 12, '#6e4630'); R(2, 0, w - 4, 4, '#e6c48e'); R(2, 4, w - 4, 2, '#bf9058'); for (let p = 16; p < w - 6; p += 16) R(p, 4, 2, 10, '#4a2e22'); R(0, 0, 6, 16, '#9a90aa'); R(w - 6, 0, 6, 16, '#9a90aa');
    }
    for (const s of H.st) { const X = R2(s.x - cx); if (s.on) hoiStone(s, X, R2(s.y - cy)); else if (!s.self) { const hy = R2(s.hook * TS - cy), up = s.gone > 0 ? R2(s.gone * 60) : 0; hoiRope(X, hy - 40, hy - up); if (!(s.gone > 0.6)) hoiStone(s, X, hy + 60 - up, true); } }
  }
  for (const K of HOI.K) { // the post, its knot, and the line up to the net
    const X = R2(K.x - cx), Y = R2(K.y - cy), sw = K.sw > 0 ? R2(Math.sin(K.sw * 40) * 4) : 0, s = K.s, hx = R2(s.x - cx), hy = R2(s.hook * TS - cy) - 36; ctx.fillStyle = '#4a2e22'; ctx.fillRect(X - 5, Y - 26, 10, 82); ctx.fillStyle = '#94663e'; ctx.fillRect(X - 5, Y - 26, 3, 82); ctx.fillStyle = '#2a1a18'; ctx.fillRect(X - 10, Y + 50, 20, 6);
    millLine(X + sw, Y - 20, X + 4, hy, 2, '#94663e'); millLine(X + 4, hy, hx, hy, 2, '#94663e');
    const c = s.on === 1 ? ['#6e4630', '#94663e'] : ['#c63a34', '#ffa630']; ctx.fillStyle = '#2a1a18'; ctx.fillRect(X - 13 + sw, Y - 15, 26, 26); ctx.fillStyle = c[0]; ctx.fillRect(X - 11 + sw, Y - 13, 22, 22); ctx.fillStyle = c[1]; ctx.fillRect(X - 11 + sw, Y - 9, 22, 4); ctx.fillRect(X - 11 + sw, Y + 1, 22, 4); ctx.fillStyle = '#ffe070'; ctx.fillRect(X - 7 + sw, Y - 13, 4, 4); ctx.fillStyle = c[0]; ctx.fillRect(X - 6 + sw, Y + 11, 4, 12); ctx.fillRect(X + 3 + sw, Y + 11, 4, 9);
  }
}
window.tHoist = { S: HOI, weigh: hoiWeigh }; // tests only
