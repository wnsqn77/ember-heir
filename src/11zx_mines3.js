// ===================== 「대격변」 5: 잿불 광산 심층 다시 짜기 — 용암 강과 두 길 (2026-12-23, IDEAS 66차-4·66차-5) =====================
// Same rules as before (11zt~11zw): only plain terrain cells change; doors, chests, the diary and the shrine ground (x >= 93) stay.
// New: under the old tunnels a wide cavern with a lava river. The old rail above it is quick and narrow, the islands below are slow and hold the chests;
// they meet at three pillars. Three ways in: a ladder at each bank and a gap in the middle.
if (MAPS.mines2) reshape('mines2', 45, A => {
  // surface: a rise with a cart on it, and the spike pit now has a hole down to the tunnels
  A.fill(24, 11, 28, 11, '.'); A.ground(23, 28, 13, 14); A.plat(23, 26, 9); A.fill(71, 16, 74, 19, '.'); A.plat(72, 74, 17); A.ground(86, 88, 13, 14); A.plat(90, 92, 9);
  A.plat(71, 74, 21); A.plat(16, 20, 22); A.plat(55, 59, 22); A.plat(83, 87, 22);
  // the cavern
  A.room(6, 17, 28, 37); A.room(18, 34, 29, 42); A.room(35, 60, 27, 42); A.room(61, 78, 29, 42); A.room(79, 90, 28, 37);
  for (const [a, b, y] of [[24, 28, 38], [36, 39, 37], [49, 54, 38], [61, 64, 37], [71, 74, 38]]) A.ground(a, b, y, 42);
  for (const [a, b] of [[18, 23], [29, 35], [40, 48], [55, 60], [65, 70], [75, 78]]) A.fill(a, 41, b, 41, '~');
  // lower road: stepping planks between the islands
  for (const [a, b, y] of [[20, 21, 36], [31, 33, 36], [41, 43, 36], [45, 47, 35], [57, 58, 36], [67, 68, 36]]) A.plat(a, b, y);
  // upper road: the old rail, broken in places, and the three meeting places
  for (const [a, b] of [[18, 27], [31, 41], [45, 55], [59, 68], [72, 80]]) A.plat(a, b, 32);
  for (const [a, b, y] of [[13, 16, 34], [25, 27, 35], [51, 53, 35], [72, 73, 35], [81, 84, 34]]) A.plat(a, b, y);
  // ways in and out
  A.ladder(8, 25, 36); A.ladder(86, 25, 36); A.fill(48, 25, 50, 26, '.'); A.plat(48, 50, 25); A.plat(46, 49, 29);
  for (const [x, y, ch] of [[14, 36, 'k'], [22, 31, 'k'], [36, 31, 'k'], [50, 31, 'k'], [63, 31, 'k'], [76, 31, 'k'], [26, 37, 'l'], [52, 37, 'l'], [73, 37, 'l'], [83, 36, 'k'], [31, 30, 'b'], [57, 29, 'b'], [44, 33, 'b'], [87, 36, 'g']]) A.put(x, y, ch);
  A.put(38, 36, 'Ⓓ'); A.put(63, 36, 'Ⓔ'); A.put(89, 36, 'Ⓕ');
}, { legend: { 'Ⓓ': CHEST('md1', 'heatgem', 2), 'Ⓔ': CHEST('md2', 'gold', 350), 'Ⓕ': CHEST('md3', 'hipotion', 3) }, props: [['glamp', 12, 36], ['glamp', 81, 36], ['gbarrel', 10, 36], ['gcrate', 27, 37], ['crates', 53, 37]] });
if (MAPS.mines2) { for (const p of MAPS.mines2.props) if (p[0] === 'glamp' && p[1] === 26 && p[2] === 14) p[2] = 12; } // it stands on the new rise
LOGS.mines2 = [[27, 13, 'cart']];

// ---------- 66차-5 「내려다보기」: stand still and hold ↓ to see what is below ----------
let peekT = 0, peekK = 0;
{
  const hu = heroUpdate;
  heroUpdate = function (h, dt) {
    const r = hu.apply(this, arguments); if (h !== World.hero) return r;
    const on = Input.held.down && P.hp > 0 && h.onGround && !h.climb && Math.abs(h.vx) < 8 && !World.arena && !World.busy;
    peekT = on ? peekT + dt : 0; const to = peekT > 0.45 ? 1 : 0; peekK += (to - peekK) * Math.min(1, dt * 5); if (peekK < 0.01 && !to) peekK = 0; return r;
  };
  const ct = World.camTarget;
  World.camTarget = function () { const t = ct.apply(this, arguments); if (peekK > 0 && !this.arena) t.y = Math.min(t.y + 230 * peekK, Math.max(t.y, this.h * TS - VIEW_H + BOT_PAD)); return t; };
  const zt = camZoomTarget; camZoomTarget = function (W0) { const t = zt.apply(this, arguments); if (peekK > 0 && W0 === World && !W0.arena && t.wy != null) t.wy += 230 * peekK; return t; };
}
window.tPeek = () => peekK; // test hook
