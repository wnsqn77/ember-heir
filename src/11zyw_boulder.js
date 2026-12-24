// ===================== 「비탈의 바위」 (2026-12-25, IDEAS 105차-1) =====================
// East of the great shaft in the deep mine: a short gallery that goes down step by step, a boulder at its head and a cracked floor at its foot. Struck, the boulder rolls (the rolling-log rules, 11zv),
// faster with every step, over whatever stands on the way, and what was fast enough goes through the cracked floor for good. Below: a chest, and a gargoyle beside it.
// The quake skill or a slam (11zye) opens that floor too. New flags only: bfloor (and the chest's own chest_bd1).
const BLD = { map: 'mines2', steps: [[91, 94, 31], [95, 98, 32], [99, 102, 33], [103, 106, 34], [107, 110, 35], [111, 118, 36]], floor: [112, 115, 36], room: [107, 121, 38, 42], at: [94, 31], v: 250, up: 260, max: 560, thru: 400, pw: [1.8, 3.2], r: 72 };
EQUIP.rollglove = { slot: 'acc', name: '굴림꾼의 장갑', def: 5, luk: 6, price: 0, uniq: ['굴린 것에 부딪힌 적이 1.3배 아프다'] };
{
  const M = BLD.map, put = (x0, x1, y0, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) patchCell(M, x, y, ch); };
  BLD.steps.forEach(([x0, x1, f], i) => put(x0, x1, Math.max(27, f - 5 - (i ? 1 : 0)), f - 1, '.')); put(...BLD.room, '.'); put(87, 90, 31, 31, '='); put(115, 115, 38, 42, 'H'); // the way back up, at the side: the stones come down in the middle
  const L = MAPS[M].legend; L['㉫'] = CHEST('bd1', 'rollglove', 1); L['㉬'] = SIGN('「낙석 주의. 비탈 아래 바닥에 금이 갔다. 무거운 것을 굴리지 말 것. — 십장」'); patchCell(M, 120, 42, '㉫'); patchCell(M, 91, 30, '㉬');
  for (const [x, y, k] of [[97, 31, 'k'], [101, 32, 'k'], [104, 33, 'g'], [109, 34, 'k'], [113, 35, 'k'], [117, 35, 'k']]) patchCell(M, x, y, k);
  MAPS[M].props = (MAPS[M].props || []).concat([['glamp', 100, 32], ['glamp', 117, 35], ['glamp', 109, 42]]);
  (LOGS[M] = LOGS[M] || []).push([...BLD.at, 'rock']); GRG.at[M].push([117, 43]);
}
LOG_KIND.rock = { w: 66, h: 66, v: BLD.v, name: '바위', prop: 'rock', cols: ['#9a90aa', '#6e6284', '#4e4264', '#342a48'],
  step(L, dt) {
    if (L.st !== 'roll') { L.ang = 0; L.pw = BLD.pw[0]; L.kb = 260; return; }
    const d = Math.sign(L.vx) || 1, v = Math.min(BLD.max, Math.abs(L.vx) + BLD.up * dt); if (!L.thr) L.vx = d * v; L.ang = (L.ang || 0) + L.vx * dt / (BLD.r / 2); L.pw = lerp(BLD.pw[0], BLD.pw[1], clamp((v - BLD.v) / (BLD.max - BLD.v), 0, 1)); L.kb = 220 + v * 0.3;
    if (Math.random() < dt * 26) emit(L.x - d * 24, L.y - 4, 1, { cols: L.K.cols, ang: -Math.PI / 2, spread: 1.1, smin: 30, smax: 130, grav: 450, size: 5, lmax: 0.5, layer: 1 });
    if (L.thr) { if (L.y > (BLD.room[3] + 1) * TS - 4) { L.thr = 0; L.t = 9; } return; } // it bursts on the floor below
    const [x0, x1, y] = BLD.floor; if (World.id === BLD.map && !P.flags.bfloor && !L.foe && v >= BLD.thru && L.x > (x0 + 0.6) * TS && L.x < (x1 + 1) * TS && Math.abs(L.y - y * TS) < 8 && weakFloorHit(L.x, y * TS)) { L.thr = 1; L.vx = d * 60; L.vy = 120; hitStop(0.08, true); }
  },
  draw(L, cx, cy) {
    const X = R2(L.x - cx), Y = R2(L.y - cy) + 2; if (L.st === 'gone' || X < -120 || X > W + 120) return; const i = ((Math.floor((L.ang || 0) / (Math.PI / 2)) % 4) + 4) % 4; dvCell('roll_boulder', i, X - 38, Y - 74, 38, 38);
  } };
{
  const ld = World.load; World.load = function (id) {
    if (id === BLD.map) { const [x0, x1, y] = BLD.floor, open = !!P.flags.bfloor; for (let x = x0; x <= x1; x++) for (const yy of [y, y + 1]) patchCell(id, x, yy, !open ? '#' : x === x1 ? 'H' : '.'); WEAKF[id] = WEAKF[id].filter(f => f[0] !== x0).concat(open ? [] : [[x0, x1, y]]); }
    const r = ld.apply(this, arguments); if (id === BLD.map && P.flags.bfloor && this.id === id) for (const m of this.mons) if (m.id === 'kobold' && Math.floor((m.x + m.w / 2) / TS) >= BLD.floor[0] && Math.floor((m.x + m.w / 2) / TS) <= BLD.floor[1] && m.y > 27 * TS && m.y < BLD.room[2] * TS) { m.x = m.sx = (BLD.floor[1] + 2) * TS; } return r;
  };
  const wh = weakFloorHit; weakFloorHit = function () { const r = wh.apply(this, arguments); if (r && World.id === BLD.map && !P.flags.bfloor && wfs.some(f => f.x0 === BLD.floor[0] && f.y0 === BLD.floor[2] && f.st)) { P.flags.bfloor = 1; for (const y of [36, 37]) World.grid[y][BLD.floor[1]] = 'H'; toast('바닥이 뚫렸다! 아래에 방이 있다', UI.accent); } return r; };
  const dg = dmgMon; dmgMon = function (m, o) { return o && o.prop && LOG_KIND[o.prop] && P.eq.acc === 'rollglove' && o.pw ? dg.call(this, m, Object.assign({}, o, { pw: o.pw * 1.3 })) : dg.apply(this, arguments); };
}
window.tBld = BLD; // tests only
