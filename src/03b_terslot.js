// ===================== TERRAIN ART SLOTS (2026-12-23 user: 그림은 다 제미나이) =====================
// One picture of a whole land mass per theme is cut into edges and a repeating middle, so the painter never has to make tiles that join.
//   ter_<theme> 160x104 art px: 8 rows of overhang (grass, snow) + 10x6 tiles. Columns 0,1 = left edge, 2..7 repeat, 8,9 = right edge. Rows 0,1 = surface, 2,3 repeat, 4,5 = underside.
//   plt_<theme> 96x24: a platform. 16 left end, 64 repeating middle, 16 right end; the deck's top is row 0.
//   leg_<theme> 16x32: a post that repeats downward, drawn behind everything under the platform's ends.
// A theme without a picture keeps the old tiles, so the pictures can arrive one at a time.
const TER_LEG = 10; // longest post, in tiles
const terImg = (kind, th) => IMG[kind + '_' + th] || null;
function terTile(im, tx, ty, open) { // -> [sx, sy, sh, dyTop]
  const near = (dx, dy) => { for (let k = 1; k <= 2; k++) if (open([tx + dx * k, ty + dy * k])) return k - 1; return 2; };
  const l = near(-1, 0), r = near(1, 0), u = near(0, -1), d = near(0, 1), m6 = ((tx % 6) + 6) % 6;
  const col = l < 2 && l <= r ? l : r < 2 ? 9 - r : 2 + m6, row = u < 2 ? u : d < 2 ? 5 - d : 2 + (((ty % 2) + 2) % 2);
  return row === 0 ? [col * 16, 0, 24, -16] : [col * 16, 8 + row * 16, 16, 0];
}
function drawTerPlats(m, cx, cy, tx0, tx1, ty0, ty1) {
  const im = terImg('plt', m.theme); if (!im || m.platVis) return;
  const leg = terImg('leg', m.theme), at = (x, y) => World.tileAt(x, y);
  for (const pass of [0, 1]) for (let ty = Math.max(0, ty0 - TER_LEG); ty <= Math.min(World.h - 1, ty1); ty++) for (let tx = tx0; tx <= tx1; tx++) {
    if (at(tx, ty) !== '=') continue;
    if (m.thinAt && m.thinAt(tx, ty)) { if (pass) (m.thinDraw || thinDraw)(tx, ty, tx * TS - cx, ty * TS - cy); continue; }
    const L = at(tx - 1, ty) !== '=', R = at(tx + 1, ty) !== '=', X = tx * TS - cx, Y = ty * TS - cy;
    const im2 = (m.pltAt && IMG[m.pltAt(ty)]) || im; if (pass) { ctx.drawImage(im2, L ? 0 : R ? 80 : 16 + (((tx % 4) + 4) % 4) * 16, 0, 16, 24, X, Y, TS, 48); continue; }
    if (!leg || im2 !== im || !(L || R)) continue;
    let n = 1; while (n <= TER_LEG && ty + n < World.h && !['#', 'I', '='].includes(at(tx, ty + n))) n++;
    if (n > TER_LEG || ty + n >= World.h) continue; // nothing to stand on: no post
    for (let k = 1; k < n; k++) ctx.drawImage(leg, 0, ((k - 1) % 2) * 16, 16, 16, X, Y + k * TS, TS, TS);
  }
}
// REQ-ART-077: ladders, spikes, liquids, ice blocks, tunnel walls. No picture -> the old drawn tile.
const COLD_TH = { snow: 1, ice: 1, throne: 1, frostvale: 1 };
const ladArt = th => terImg('lad', COLD_TH[th] ? 'ice' : th === 'forest' || th === 'ashwood' ? 'rope' : 'wood');
const spkArt = th => terImg('spk', COLD_TH[th] ? 'ice' : ['plains', 'forest', 'ashwood'].includes(th) ? 'thorn' : 'iron'); // the thorns are red since the second picture: green ones were lost in the grass
const wallArt = th => (World.m && World.m.wallArt && IMG[World.m.wallArt]) || terImg('wall', COLD_TH[th] ? 'ice' : ['plains', 'forest', 'ashwood'].includes(th) ? 'dirt' : 'mine');
const drawTile16 = (im, old, sx, sy, X, Y) => im ? ctx.drawImage(im, sx, sy, 16, 16, X, Y, TS, TS) : ctx.drawImage(old, X, Y, TS, TS);
function iceCut(W, tx, ty) { // the 32x64 block is cut by where the tile stands in its own mass
  let l = 0, u = 0; while (W.tileAt(tx - l - 1, ty) === 'I' && l < 40) l++; while (W.tileAt(tx, ty - u - 1) === 'I' && u < 40) u++;
  const r = W.tileAt(tx + 1, ty) !== 'I', d = W.tileAt(tx, ty + 1) !== 'I';
  return [l && r ? 16 : (l & 1) * 16, u === 0 ? 0 : d ? 48 : 16 + ((u - 1) & 1) * 16];
}
window.TERIMG = IMG;
