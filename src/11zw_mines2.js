// ===================== 「대격변」 4: 잿불 광산 상층 다시 짜기 + 빈 광차 (2026-12-23, IDEAS 65차-1·65차-4) =====================
// Same rules as the plains and the forest: only plain terrain cells change. The plains go sideways, the forest has storeys, the mine has one big shaft:
// the old spike strip is now its mouth, and the galleries on both sides open onto it. Falling never hurts; planks and a ladder lead back up.
if (MAPS.mines1) reshape('mines1', 46, A => {
  // surface: two rises, the scaffold road now runs the whole way
  A.ground(36, 38, 12, 13); A.fill(76, 10, 80, 10, '.'); A.ground(76, 79, 12, 13); A.ground(87, 90, 12, 13);
  A.plat(25, 28, 9); A.plat(28, 31, 6); A.plat(36, 39, 7); A.plat(43, 47, 7); A.plat(74, 77, 6); A.plat(79, 82, 5); A.plat(99, 103, 8);
  // the shaft
  A.room(62, 73, 14, 18); A.fill(66, 21, 73, 25, '.'); A.room(61, 78, 26, 43);
  A.plat(62, 65, 14); A.plat(69, 73, 14); A.plat(62, 65, 17); A.plat(69, 72, 20); A.plat(69, 71, 23); // x 66~68 stays open all the way down
  A.plat(72, 76, 26); A.plat(69, 72, 29); A.plat(61, 65, 32); A.plat(74, 78, 33); A.plat(69, 72, 36); A.plat(62, 65, 39);
  // west: the upper gallery steps down to the shaft, the lower one has the lava
  A.room(36, 45, 26, 30); A.room(46, 60, 26, 32); A.room(22, 39, 34, 39); A.room(40, 60, 35, 41);
  A.fill(46, 41, 52, 41, '~'); A.plat(47, 51, 38); A.plat(33, 37, 36); A.plat(55, 58, 38); A.plat(49, 53, 29);
  A.ladder(40, 23, 29); A.ladder(30, 23, 38);
  // east: a gallery that slopes down to the shaft; at the very bottom a road shut by a pile of crates
  A.room(79, 90, 27, 33); A.room(91, 104, 26, 31); A.plat(83, 87, 30); A.plat(97, 100, 28); A.ladder(95, 23, 30);
  A.room(79, 85, 39, 43); A.room(86, 99, 37, 43); A.plat(89, 92, 40); A.ladder(61, 32, 42);
  for (const [x, y, ch] of [[42, 29, 'k'], [52, 31, 'k'], [57, 28, 'b'], [26, 38, 'l'], [36, 38, 'k'], [43, 40, 'k'], [56, 40, 'l'], [49, 36, 'b'], [68, 34, 'b'], [73, 29, 'b'], [70, 42, 'k'], [84, 32, 'k'], [88, 32, 'l'], [98, 30, 'k'], [93, 28, 'b'], [89, 42, 'k'], [95, 42, 'g']]) A.put(x, y, ch);
  A.put(23, 38, 'Ⓓ'); A.put(103, 30, 'Ⓔ'); A.put(98, 42, 'Ⓕ'); A.put(47, 31, 'Ⓢ');
}, { legend: { 'Ⓓ': CHEST('mu1', 'gold', 300), 'Ⓔ': CHEST('mu2', 'hiether', 1), 'Ⓕ': CHEST('mu3', 'ore', 4),
  'Ⓢ': SIGN('「광차 조심! 치면 멈추지 않는다. 갱 바닥 동쪽 길은 상자 더미로 막아 두었음」') }, props: [['glamp', 58, 31], ['glamp', 81, 32], ['gbarrel', 63, 42], ['gcrate', 28, 38], ['glamp', 33, 38], ['gcrate', 101, 30], ['crates', 92, 42]] });

// ---------- runaway carts (same rules as the rolling logs) and the pile of crates one of them can smash ----------
LOGS.mines1 = [[43, 30, 'cart'], [78, 12, 'cart'], [101, 31, 'cart']];
const CWALL = { map: 'mines1', x0: 84, x1: 85, y0: 39, y1: 42 }; // solid until P.flags.mineWall
const cwShut = () => World.id === CWALL.map && !P.flags.mineWall;
const cwCell = (x, y) => x >= CWALL.x0 && x <= CWALL.x1 && y >= CWALL.y0 && y <= CWALL.y1;
let cwDraw = false;
function cwBreak() {
  P.flags.mineWall = 1; for (let y = CWALL.y0; y <= CWALL.y1; y++) for (let x = CWALL.x0; x <= CWALL.x1; x++) { World.grid[y][x] = '.'; emit(x * TS + 16, y * TS + 16, 9, { cols: ['#bf9058', '#94663e', '#6e4630'], smin: 60, smax: 280, grav: 600, size: 6, lmax: 0.8, layer: 1 }); }
  Snd.sfx('boom'); shake(8); toast('상자 더미가 부서졌다! 막힌 갱도가 열렸다.');
}
LOG_KIND.cart.onWall = L => { if (cwShut() && [L.x - 70, L.x + 70].some(x => cwCell(Math.floor(x / TS), Math.floor((L.y - 20) / TS)))) cwBreak(); };
{
  const ld = World.load;
  World.load = function (id) { if (id === CWALL.map) for (let y = CWALL.y0; y <= CWALL.y1; y++) for (let x = CWALL.x0; x <= CWALL.x1; x++) patchCell(id, x, y, P.flags.mineWall ? '.' : '#'); return ld.apply(this, arguments); };
  // the pile is drawn as crates, not rock: the tile pass sees air there
  const ta = World.tileAt; World.tileAt = function (x, y) { return cwDraw && cwCell(x, y) ? '.' : ta.call(this, x, y); };
  const dr = World.draw; World.draw = function () { cwDraw = cwShut(); try { return dr.apply(this, arguments); } finally { cwDraw = false; } };
  const dh = drawHits;
  drawHits = function (cx, cy, back) {
    if (back && cwShut()) for (const [k, dx, up] of [['crates', 0, 0], ['crates', 0, 64]]) drawProp(k, (CWALL.x0 + 1) * TS + dx, (CWALL.y1 + 1) * TS - up, cx, cy, {});
    return dh.apply(this, arguments);
  };
}
