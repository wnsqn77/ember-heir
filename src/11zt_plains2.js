// ===================== 「대격변」 2: 엠버 평원 다시 짜기 (2026-12-23 user: "맵이 너무 허접한거같고") =====================
// Runs after every file that places something on the plains. Only plain terrain cells ('.', ground, planks, ladders, spikes, water) are changed,
// so doors, saves, chests, story spots and their coordinates stay. New: a crag in the west, a ravine with a plank bridge in the east,
// high ledges, and a second, taller cavern under the old drain (rows 21~30) that joins the crag, the drain and the ravine into loops.
function reshape(id, newH, f, add = {}) {
  const m = MAPS[id]; if (!m) return; const w = m.rows[0].length, g = m.rows.map(r => r.split(''));
  while (g.length < newH) g.push(Array(w).fill('#'));
  const T = '.#=H^~', set = (x, y, ch) => { if (x >= 0 && y >= 0 && x < w && y < newH && T.includes(g[y][x])) g[y][x] = ch; };
  const A = {
    fill(x0, y0, x1, y1, ch) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, ch); },
    ground(x0, x1, top, to) { A.fill(x0, top, x1, to, '#'); },
    plat(x0, x1, y) { for (let x = x0; x <= x1; x++) if (g[y][x] === '.' || g[y][x] === '#') set(x, y, '='); },
    ladder(x, y0, y1) { A.fill(x, y0, x, y1, 'H'); },
    put(x, y, ch) { set(x, y, ch); },
    room(x0, x1, ceil, floor) { A.fill(x0, ceil, x1, floor - 1, '.'); }, // open rows ceil..floor-1
  };
  f(A); m.rows = g.map(r => r.join(''));
  if (add.legend) Object.assign(m.legend, add.legend); if (add.props) m.props = (m.props || []).concat(add.props);
}
reshape('plains', 34, A => {
  // west: a crag to climb over, with a ledge route above it
  A.ground(18, 20, 10, 12); A.ground(21, 24, 8, 12);
  A.plat(12, 15, 9); A.plat(26, 29, 6); A.plat(31, 35, 5);
  // east: high ledges, and the road crosses a ravine on planks
  A.plat(98, 101, 6); A.plat(110, 113, 6); A.plat(116, 120, 4); A.plat(123, 127, 6);
  A.fill(119, 12, 125, 21, '.'); A.plat(119, 124, 12); A.ladder(125, 12, 28);
  // the cavern: every room has its own ceiling and floor
  for (const [a, b, c, f] of [[16, 30, 24, 29], [31, 40, 22, 30], [41, 48, 22, 28], [49, 58, 22, 30], [59, 66, 23, 27], [67, 78, 22, 30], [79, 86, 23, 28], [87, 97, 18, 30], [98, 110, 17, 27], [111, 118, 17, 30], [119, 125, 17, 29]]) A.room(a, b, c, f);
  A.ladder(125, 12, 28); A.ladder(17, 12, 28); A.ladder(46, 20, 27); A.ladder(81, 20, 27);
  A.fill(51, 29, 56, 29, '~'); A.fill(90, 29, 95, 29, '^'); A.fill(102, 26, 105, 26, '^');
  A.plat(33, 37, 27); A.plat(35, 39, 24); A.plat(51, 56, 27); A.plat(69, 72, 27); A.plat(74, 77, 25);
  A.plat(89, 92, 27); A.plat(93, 96, 24); A.plat(89, 93, 21); A.plat(101, 106, 23); A.plat(112, 116, 26); A.plat(112, 116, 21); A.plat(119, 122, 24); A.plat(121, 124, 20); A.plat(119, 121, 16);
  for (const [x, y, ch] of [[26, 28, 's'], [35, 29, 'd'], [44, 27, 's'], [62, 26, 'd'], [73, 29, 'd'], [83, 27, 's'], [99, 26, 'd'], [108, 26, 'd'], [114, 29, 's'], [122, 28, 'd']]) A.put(x, y, ch);
  A.put(20, 28, 'Ⓐ'); A.put(91, 20, 'Ⓑ'); A.put(118, 3, 'Ⓒ');
}, { legend: { 'Ⓐ': CHEST('pl5', 'gold', 150), 'Ⓑ': CHEST('pl6', 'hipotion', 2), 'Ⓒ': CHEST('pl7', 'ether', 1) } });
for (const p of MAPS.plains.props) if (p[0] === 'deadtree3' && p[1] === 124) p[1] = 128; // stood where the ravine is now
