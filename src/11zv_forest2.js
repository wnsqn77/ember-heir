// ===================== 「대격변」 3: 속삭임 숲 다시 짜기 + 구르는 통나무 (2026-12-23) =====================
// Same rules as the plains (11zt_plains2.js): only plain terrain cells change, every door, save, story spot and the boss ground (x >= 118) stay.
// The plains go sideways, the forest goes up and down: a branch road right across the tree tops, and three storeys of root caves joined by shafts.
if (MAPS.forest) reshape('forest', 40, A => {
  // surface: a hill to climb over in the west, branch road from its top to the far east
  A.ground(17, 18, 12, 13); A.ground(19, 20, 10, 13); A.ground(21, 23, 8, 13);
  A.plat(12, 15, 9); A.plat(25, 28, 5); A.plat(36, 39, 4); A.plat(60, 63, 3); A.plat(68, 71, 3);
  A.plat(82, 85, 3); A.plat(94, 99, 6); A.plat(101, 105, 4); A.plat(108, 112, 5);
  // first root cave: humps, and it now runs on under the pond to a way back up
  A.fill(44, 20, 47, 22, '#'); A.fill(45, 19, 46, 19, '#'); A.fill(74, 20, 77, 22, '#');
  A.room(89, 96, 18, 23); A.room(97, 105, 19, 26); A.room(106, 113, 17, 25);
  A.ladder(111, 13, 24); A.plat(98, 100, 23); A.plat(103, 105, 21);
  // the deep roots: every room has its own ceiling and floor, two tall shafts
  for (const [a, b, c, f] of [[29, 41, 27, 35], [42, 52, 25, 37], [53, 64, 28, 34], [65, 76, 26, 37], [77, 90, 28, 36], [91, 100, 28, 34], [101, 113, 27, 37]]) A.room(a, b, c, f);
  A.ladder(36, 23, 34); A.ladder(60, 23, 33); A.ladder(85, 23, 35); A.fill(107, 25, 108, 26, '.'); A.ladder(112, 25, 36);
  A.fill(44, 37, 50, 37, '~'); A.fill(68, 37, 73, 37, '^');
  A.plat(30, 33, 31); A.plat(43, 46, 33); A.plat(48, 51, 30); A.plat(44, 47, 27); A.plat(55, 58, 31); A.plat(67, 70, 34); A.plat(72, 75, 31); A.plat(66, 69, 29);
  A.plat(79, 82, 33); A.plat(88, 92, 31); A.plat(102, 106, 34); A.plat(107, 110, 31); A.plat(102, 105, 29);
  for (const [x, y, ch] of [[38, 34, 'x'], [55, 33, 's'], [63, 33, 'x'], [66, 36, 's'], [80, 35, 'x'], [89, 35, 's'], [95, 33, 'w'], [103, 36, 'x'], [109, 36, 'w'], [93, 22, 'x'], [101, 25, 's'], [96, 5, 'm'], [83, 2, 'm']]) A.put(x, y, ch);
  A.put(30, 30, 'Ⓓ'); A.put(68, 28, 'Ⓔ'); A.put(103, 3, 'Ⓕ');
}, { legend: { 'Ⓓ': CHEST('fo1', 'gold', 220), 'Ⓔ': CHEST('fo2', 'hipotion', 2), 'Ⓕ': CHEST('fo3', 'hiether', 1) } });

// ---------- rolling logs: any hit sends one off; it runs down the hill, knocks the pack over, breaks up at a wall and is back a little later ----------
const LOGS = { forest: [[22, 8], [69, 12], [92, 23]] }; // tile x, floor row
const LOG_KIND = {
  log: { img: 'prop_forest_log', k: 3, w: 81, h: 36, v: 330, turn: 1, name: '통나무', cols: ['#bf9058', '#94663e', '#6e4630', '#52783a'] },
  cart: { img: 'prop_mine_cart', k: 3, w: 84, h: 60, v: 380, name: '광차', cols: ['#9a90aa', '#6e6284', '#94663e', '#6e4630'] }, // 11zw_mines2.js
};
const LOG = { pw: 2.2, back: 12 }; // k: draw scale of the received log picture (a bigger one is requested, REQ-ART-087)
let logMap = null, logs = [];
function logReset() { logMap = World.m; logs = (LOGS[World.id] || []).map(([x, y, kind]) => ({ K: LOG_KIND[kind || 'log'], hx: x * TS + TS / 2, hy: y * TS, x: x * TS + TS / 2, y: y * TS, vx: 0, vy: 0, st: 'rest', t: 0, hit: null })); }
function logStep(L, dt) {
  const K = L.K; L.t += dt; if (K.step) K.step(L, dt);
  if (L.st === 'gone') { const d = Math.abs(heroCX() - L.hx); if (L.t > LOG.back && d > 100) Object.assign(L, { x: L.hx, y: L.hy, vx: 0, vy: 0, st: 'rest', t: 0 }); return; }
  if (L.st === 'rest') {
    for (const o of World.hits) {
      if (o.dead || o.mine || (o.delay && o.t < o.delay) || !o.w || Math.abs(o.x - L.x) > (o.w + K.w) / 2 || Math.abs(o.y - (L.y - K.h / 2)) > (o.h + K.h) / 2) continue;
      const dir = Math.sign(o.vx || o.dir || L.x - heroCX()) || 1;
      Object.assign(L, { st: 'roll', vx: dir * K.v, vy: -140, t: 0, hit: new Set(), n: 0, foe: null }); Snd.sfx('quake'); shake(3); return;
    }
    return;
  }
  L.vy = Math.min(700, L.vy + 1300 * dt);
  const nx = L.x + L.vx * dt, side = nx + Math.sign(L.vx) * K.w * 0.4;
  let ny = L.y + L.vy * dt, land = false;
  if (L.vy > 0) { // too heavy for planks: only solid ground carries it
    const ty = Math.floor(ny / TS), tx = Math.floor(nx / TS);
    if (ty * TS >= L.y - 2 && (solidT(tx, ty) || (World.tileAt(tx, ty) === 'H' && World.tileAt(tx, ty - 1) !== 'H'))) { ny = ty * TS; land = true; } // a ladder's top end carries it too
  }
  const wall = solidT(Math.floor(side / TS), Math.floor((L.y - K.h * 0.5) / TS)), cell = World.tileAt(Math.floor(L.x / TS), Math.floor((L.y - 6) / TS));
  if (land) { if (L.vy > 260) { Snd.sfx('quake'); shake(3); emit(nx, ny, 8, { cols: K.cols, ang: -Math.PI / 2, spread: 1.3, smin: 40, smax: 160, grav: 500, size: 4, lmax: 0.5, layer: 1 }); } L.vy = L.vy > 200 ? -L.vy * 0.25 : 0; }
  L.x = nx; L.y = ny;
  if (L.foe) logFoe(L); // sent by a monster (11zy4_pushers.js): it hurts the hero instead
  else for (const m of World.mons) {
    if (!m.alive || m.boss || L.hit.has(m) || m.x > L.x + K.w / 2 || m.x + m.w < L.x - K.w / 2 || m.y > L.y || m.y + m.h < L.y - K.h - 14) continue;
    L.hit.add(m); L.n++; dmgMon(m, { x: L.x - Math.sign(L.vx) * 40, y: L.y - 20, pw: L.pw || LOG.pw, kind: 'mag', kb: L.kb || 260, heat: 1, prop: K.prop });
  }
  if (wall || cell === '~' || cell === '^' || L.t > 7 || L.x < 0 || L.x > World.w * TS || L.y > World.h * TS) {
    emit(L.x, L.y - 16, 22, { cols: K.cols, smin: 60, smax: 240, grav: 500, size: 6, lmax: 0.7, layer: 1 });
    if (wall && K.onWall && !L.foe) K.onWall(L);
    Snd.sfx('boom'); if (L.n >= 3) floatW(L.x, L.y - 60, `${K.name} ×${L.n}`, '#ffa630', 24, 1); if (!L.foe) sweepNote(L.n); L.last = L.n; L.st = 'gone'; L.t = 0; L.foe = null;
  }
}
{
  const hu = heroUpdate;
  heroUpdate = function (h, dt) { const r = hu.apply(this, arguments); if (h === World.hero && World.m) { if (logMap !== World.m) logReset(); for (const L of logs) logStep(L, dt); } return r; };
  const ld = World.load; World.load = function () { logMap = null; return ld.apply(this, arguments); };
  const dh = drawHits;
  drawHits = function (cx, cy, back) {
    if (back && logMap === World.m && logs.length) {
      for (const L of logs) {
        if (L.K.draw) { if (L.st !== 'gone') L.K.draw(L, cx, cy); continue; }
        const K = L.K, im = recolor(K.img); if (!im || L.st === 'gone') continue; const w = im.width * K.k, h = im.height * K.k, x = R2(L.x - cx - w / 2), odd = L.st === 'roll' && Math.floor(L.t * 14) % 2, up = K.turn && odd; // it rolls towards the viewer's side: flipping the bark reads as turning
        if (up) { ctx.save(); ctx.translate(x, R2(L.y - cy) + 2); ctx.scale(1, -1); ctx.drawImage(im, 0, 0, w, h); ctx.restore(); } else ctx.drawImage(im, x, R2(L.y - cy) - h + (odd ? 0 : 2), w, h);
      }
    }
    return dh.apply(this, arguments);
  };
}
window.tLogs = () => logs; // test hook
