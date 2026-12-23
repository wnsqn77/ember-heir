// ===================== 「대격변」 6: 서리의 사당 다시 짜기 「얼어붙은 폭포」 + 얇은 얼음 (2026-12-23, IDEAS 68차-4·68차-1) =====================
// The plains go sideways, the forest has storeys, the mine a shaft, the snowfield a slope: the shrine road is cut by a gorge. A frozen lake lies over it
// (thin ice: run and it holds, stop and it breaks), a frozen waterfall hangs under the lake, ledges climb it from side to side, and halls lead away below.
// Same rules as the other rebuilt maps: only plain terrain cells change; every door, person, save and chest stays where it was.
const THIN = { snow2: [[33, 56, 14], [83, 88, 38]] }; // x0, x1, row
const THIN_HOLD = 1.0, THIN_BACK = 6, THIN_HEAL = 5;
if (MAPS.snow2) {
  const S = MAPS.snow2;
  patchCell('snow2', 52, 22, '.'); patchCell('snow2', 44, 13, '.'); // these two stood where the gorge opens
  reshape('snow2', 48, A => {
    // the lake and the gorge under it
    A.fill(33, 13, 56, 41, '.'); A.fill(47, 13, 48, 17, '.'); A.fill(33, 14, 56, 14, '='); A.ladder(52, 6, 13);
    A.fill(33, 42, 56, 43, '#'); A.fill(42, 41, 49, 41, '~'); // the pool lies on the floor, as in the other maps: one dug below it kept whoever fell in
    // ledges, three rows apart, from side to side in front of the fall
    [[47, 54, 18], [36, 43, 21], [47, 53, 24], [35, 42, 27], [48, 55, 30], [36, 43, 33], [47, 54, 36], [35, 40, 39]].forEach(([a, b, y]) => A.plat(a, b, y));
    // west: the old cave opens on the gorge; a hall under it with an old camp of the lamp keepers
    A.plat(16, 20, 20); A.plat(23, 27, 19); A.ladder(10, 23, 39);
    A.room(8, 20, 33, 40); A.room(21, 32, 35, 42); A.plat(12, 16, 37); A.plat(24, 28, 39);
    // east: three rooms stepping up under the shrine, joined to the old cave by a ladder
    A.room(57, 70, 34, 42); A.plat(60, 64, 39); A.plat(66, 69, 37); A.ladder(69, 23, 41);
    A.room(71, 82, 31, 40); A.plat(74, 78, 37); A.plat(79, 82, 34);
    A.room(83, 88, 31, 38); A.fill(83, 38, 88, 38, '='); A.room(83, 90, 39, 45); A.fill(84, 44, 86, 44, '#'); // under the second ice: a sunken room
    A.room(89, 92, 31, 38); A.ladder(90, 38, 44); A.room(93, 110, 30, 38); A.plat(96, 100, 35); A.plat(103, 107, 33); A.fill(98, 38, 101, 38, '^');
  }, { legend: { 'Ⓓ': CHEST('sf1', 'gold', 480), 'Ⓔ': CHEST('sf2', 'hiether', 2), 'Ⓕ': CHEST('sf3', 'heatgem', 1), 'Ⓖ': CHEST('sf4', 'elixir', 1),
    'Ⓢ': SIGN('「얼음이 얇다. 달리면 버티고, 멈추면 깨진다. 떨어져도 폭포 옆 선반으로 올라올 수 있다. — 등불지기」') },
    props: [['frozen_lantern', 31, 22], ['frozen_lantern', 58, 41, 1], ['frozen_lantern', 73, 39], ['frozen_lantern', 109, 37], ['bp_broken_wagon', 26, 41], ['bp_ice_pillars', 38, 41], ['bp_ice_pillars', 53, 41, 1]] });
  S.props = S.props.map(p => p[1] === 47 && p[2] === 12 ? [p[0], 12, 13] : p); // the pine stood on the lake
  for (const [x, y, ch] of [[25, 22, 'w'], [50, 17, 'p'], [39, 20, 'y'], [50, 23, 'w'], [51, 29, 'y'], [39, 32, 'w'], [50, 35, 'p'], [36, 41, 'y'], [14, 39, 'w'], [18, 39, 'y'], [27, 41, 'k'], [62, 41, 'w'], [66, 41, 'y'], [76, 39, 'k'], [80, 33, 'p'], [95, 37, 'w'], [105, 37, 'y'], [105, 32, 'p']])
    if (S.rows[y][x] === '.') patchCell('snow2', x, y, ch);
  patchCell('snow2', 9, 39, 'Ⓓ'); patchCell('snow2', 85, 43, 'Ⓔ'); patchCell('snow2', 110, 37, 'Ⓕ'); patchCell('snow2', 37, 26, 'Ⓖ'); patchCell('snow2', 31, 13, 'Ⓢ');
  S.under = 16; S.thinAt = (x, y) => thinAt(x, y);
}

// ---------- thin ice: two tiles a piece. The first step cracks it; a second step, or standing still, breaks it; it freezes over again ----------
let thinMap = null, thins = [];
function thinReset() { thinMap = World.m; thins = []; for (const [a, b, y] of THIN[World.id] || []) for (let x = a; x <= b; x += 2) thins.push({ x, x1: Math.min(b, x + 1), y, s: 0, t: 0, on: 0, hold: 0 }); }
const thinAt = (x, y) => thinMap === World.m ? thins.find(c => c.y === y && x >= c.x && x <= c.x1) : (THIN[World.id] || []).some(([a, b, r]) => r === y && x >= a && x <= b);
const THIN_COLS = ['#fffaf0', '#c4e8ff', '#82b6e2', '#4a7eb6'];
function thinBreak(c, quiet) {
  if (c.s === 2) return; c.s = 2; c.t = 0; c.on = 0; c.hold = 0;
  for (let x = c.x; x <= c.x1; x++) { if (World.grid[c.y][x] === '=') World.grid[c.y][x] = '.'; if (!quiet) emit(x * TS + 16, c.y * TS + 6, 9, { cols: THIN_COLS, ang: Math.PI / 2, spread: 1.4, smin: 30, smax: 170, grav: 600, size: 6, lmax: 0.8, layer: 1 }); }
  if (!quiet) { Snd.sfx('shatter'); shake(2); }
}
const thinOn = (b, c) => b.onGround && b.x + b.w > c.x * TS + 3 && b.x < (c.x1 + 1) * TS - 3 && Math.abs(b.y + b.h - c.y * TS) < 4;
function thinStep(dt) {
  const h = World.hero;
  for (const c of thins) {
    c.t += dt;
    if (c.s === 2) {
      if (c.t < THIN_BACK) continue;
      const box = b => b.x + b.w > c.x * TS - 4 && b.x < (c.x1 + 1) * TS + 4 && b.y + b.h > c.y * TS - 6 && b.y < c.y * TS + 24; // nobody in the hole
      if (box(h) || World.mons.some(m => m.alive && box(m))) continue;
      for (let x = c.x; x <= c.x1; x++) if (World.grid[c.y][x] === '.') World.grid[c.y][x] = '='; c.s = 0; c.t = 0; continue;
    }
    const big = World.mons.find(m => m.alive && !m.fly && m.w >= 50 && thinOn(m, c)); if (big) { thinBreak(c); continue; }
    const on = !World.busy && !h.climb && thinOn(h, c);
    if (!on) { c.on = 0; c.hold = 0; if (c.s === 1 && c.t > THIN_HEAL) { c.s = 0; c.t = 0; } continue; }
    c.hold += dt;
    if (!c.on) { c.on = 1; if (c.s === 0) { c.s = 1; Snd.sfx('ice'); emit(heroCX(), c.y * TS, 4, { cols: THIN_COLS, ang: -Math.PI / 2, spread: 1.2, smin: 20, smax: 90, grav: 400, size: 4, lmax: 0.4, layer: 1 }); if (!P.flags.thinTip) { P.flags.thinTip = 1; toast('얇은 얼음이다. 멈추면 깨진다', UI.accent); } } else if (c.t > 0.5) { thinBreak(c); continue; } c.t = 0; }
    if (c.hold > THIN_HOLD) thinBreak(c); else c.t = 0;
  }
}
{
  const hu = heroUpdate;
  heroUpdate = function (h, dt) { const r = hu.apply(this, arguments); if (h === World.hero && World.m && THIN[World.id]) { if (thinMap !== World.m) thinReset(); thinStep(dt); } return r; };
  const ld = World.load; World.load = function () { thinMap = null; return ld.apply(this, arguments); };
}
function thinDraw(tx, ty, X, Y) { // the ice platform's own middle, only the slab; cracks are single dots
  const im = IMG.plt_ice, c = thinMap === World.m ? thinAt(tx, ty) : null; if (!im) return;
  const sh = c && c.s === 1 && c.hold > 0.45 ? (Math.floor(gameTime * 24) % 2) * 2 : 0;
  ctx.drawImage(im, 16 + (tx % 4) * 16, 0, 16, 7, X + sh, Y, TS, 14);
  ctx.fillStyle = '#c4e8ff'; ctx.fillRect(X + sh + (tx % 3) * 8, Y + 4, 8, 2);
  if (!c || c.s !== 1) return;
  ctx.fillStyle = '#0d0a14'; const k = tx % 2 ? [[4, 0], [6, 2], [6, 4], [10, 6], [12, 8], [16, 6], [20, 4], [10, 10]] : [[24, 0], [22, 2], [18, 4], [18, 6], [14, 8], [10, 6], [6, 4], [20, 10]];
  for (const [x, y] of k) ctx.fillRect(X + sh + x, Y + y, 4, 2);
}
// ---------- the frozen waterfall: hangs from the lake down to the pool. Drawn from the ice colours until its picture comes (REQ-ART-094) ----------
let fallCv = null;
function fallImg() {
  if (IMG.fall_ice) return IMG.fall_ice; if (fallCv) return fallCv;
  const w = 64, h = 96, c = mk(w, h), g = c.getContext('2d'), cols = ['#1e3458', '#2e5284', '#4a7eb6', '#82b6e2', '#c4e8ff'], r = n => { const v = Math.sin(n * 127.1) * 43758.5; return v - Math.floor(v); };
  for (let x = 0; x < w; x++) { const lane = Math.floor(x / 5), e = Math.min(x, w - 1 - x), base = e < 3 ? 0 : 1 + Math.floor(r(lane) * 2.4); for (let y = 0; y < h; y++) { const s = Math.floor((y + r(lane + 9) * h) % h / 12), v = r(lane * 31 + s * 7), k = x % 5 === 0 ? base - 1 : x % 5 === 1 && v > 0.45 ? base + 2 : v > 0.8 ? base + 1 : base; g.fillStyle = cols[clamp(k, 0, 4)]; if (e > 0 || r(y * 3 + (x ? 1 : 0)) > 0.4) g.fillRect(x, y, 1, 1); } }
  return fallCv = c;
}
const FALLS = { snow2: [[41, 50, 15, 41]] };
{
  const du = drawUnder;
  drawUnder = function (cx, cy) {
    du.apply(this, arguments); const F = FALLS[World.id]; if (!F) return; const im = fallImg(), iw = im.width * 2, ih = im.height * 2;
    for (const [x0, x1, y0, y1] of F) for (let y = y0 * TS - 18; y < (y1 + 1) * TS; y += ih) { if (y - cy > VIEW_H || y + ih < cy) continue; const hh = Math.min(ih, (y1 + 1) * TS - y); ctx.drawImage(im, 0, 0, im.width, hh / 2, R2(x0 * TS + ((x1 - x0 + 1) * TS - iw) / 2 - cx), R2(y - cy), iw, hh); }
  };
}
window.tThin = () => thins;
