// ===================== EXIT MARKERS (사용자 지시: 포탈이 잘 안 보임 → 눈에 띄게) =====================
// doors had no drawing of their own outside town art, and map-edge exits were invisible.
// Every exit now shows a flat pixel marker (no glow): a stone arch for doors, chevrons for edges,
// a bobbing arrow when close, and the destination's name on a small plate.
const EXIT_ART = { stone: '#4e4264', stoneL: '#6e6284', stoneD: '#342a48', key: '#ffa630', keyL: '#ffe070' };
function exitDest(to) { const m = to && MAPS[to[0]]; return m ? m.name : null; }
function exitPlate0(label, x, y) {
  setFont(20); const w = R2(txtW(label, 20) + 20);
  win(R2(x - w / 2), R2(y), w, 32, { border: 'dim' });
  txt(label, R2(x), R2(y + 6), UI.text, 20, 'center');
}
function drawExitArrow(x, y, dir) { // dir: 'up' | 'left' | 'right'; two-step bob on the 2 px grid
  const b = Math.floor(gameTime * 4) % 2 ? 2 : 0, c = Math.floor(gameTime * 2) % 2 ? EXIT_ART.keyL : EXIT_ART.key;
  ctx.fillStyle = UI.ink;
  if (dir === 'up' && keyName('up') !== '↑') { const s = keyName('up'), w = R4(txtW(s, 20) + 16), yy = R2(y - b); nine('panel', R2(x - w / 2), yy - 10, w, 28); txt(s, x, yy - 6, c, 20, 'center'); return; } // another key goes in: its name instead of the arrow
  if (dir === 'up') { const yy = R2(y - b); for (let i = 0; i < 5; i++) ctx.fillRect(R2(x - i * 2 - 2), yy + i * 2 - 2, i * 4 + 4, 4); ctx.fillStyle = c; for (let i = 0; i < 4; i++) ctx.fillRect(R2(x - i * 2), yy + i * 2, i * 4, 2); ctx.fillRect(R2(x - 2), yy + 8, 4, 6); }
  else { // a solid 14x24 pixel triangle, ink outline, pointing out of the map
    const sg = dir === 'left' ? -1 : 1, xx = R2(x + sg * b), yy = R2(y);
    for (let pass = 0; pass < 2; pass++) { ctx.fillStyle = pass ? c : UI.ink; const o = pass ? 0 : 2;
      for (let r = 0; r < 12; r++) { const len = (12 - Math.abs(r - 5.5) * 2 | 0) + 2; const x0 = sg > 0 ? xx : xx - len; ctx.fillRect(x0 - o, yy + r * 2 - o, len + o * 2, 2 + o * 2); } }
  }
}
// the plate keeps its size however close the camera is, and slides to stay on the screen; x, y = map point minus the camera corner
let exitPlates = [];
function exitPlate(t, x, y) { exitPlates.push([t, x, y]); }
function exitPlatesFlush() { const L = exitPlates; exitPlates = []; for (const a of L) exitPlateDraw(...a); }
function exitPlateDraw(t, x, y) {
  const sx = x + World.cam.x, [px] = camScr(sx, 0), half = txtW(t, 20) / 2 + 20, dx = clamp(px, half, W - half) - px;
  unzoom(x, y + 28, () => exitPlate0(t, dx, -28));
}
function drawExits(cx, cy) {
  exitPlates = [];
  const h = World.hero, hx = h.x + h.w / 2, m = World.m;
  // doors / portals
  for (const e of World.ents) {
    if (e.type !== 'door' && e.type !== 'portal') continue;
    if (!World.vis(e) || e.hidden || e.noMark) continue;
    const X = e.x - cx, Y = e.y - cy; if (X < -80 || X > W + 80) continue;
    const locked = e.lock && !e.lock(), d = Math.abs(hx - e.x);
    if (m.theme !== 'town' && !e.gate && !e.prop) { // a stone arch so the doorway reads as a way through
      const th = m.theme, ak = th === 'forest' || th === 'ashwood' ? 'ex_arch_wood' : th === 'ice' || th === 'snow' || th === 'throne' || th === 'lair' ? 'ex_arch_ice' : 'ex_arch_stone', im = IMG[ak];
      if (im && im.width) { // REQ-ART-007 themed arch, drawn 2x like props
        const w2 = im.width * 2, h2 = im.height * 2, ix = R2(X - w2 / 2), iy = R2(Y - h2);
        ctx.drawImage(im, ix, iy, w2, h2);
        ctx.fillStyle = UI.ink; ctx.fillRect(R2(X) - 5, iy + 3, 10, 8);
        ctx.fillStyle = locked ? '#8e2230' : EXIT_ART.key; ctx.fillRect(R2(X) - 4, iy + 4, 8, 6); // keystone: orange = open, red = locked
      } else {
      const ax = R2(X - 26), ay = R2(Y - 88);
      ctx.fillStyle = UI.ink; ctx.fillRect(ax - 2, ay - 2, 56, 92);
      ctx.fillStyle = EXIT_ART.stoneD; ctx.fillRect(ax + 8, ay + 10, 36, 78); // dark passage
      ctx.fillStyle = EXIT_ART.stone; ctx.fillRect(ax, ay, 8, 88); ctx.fillRect(ax + 44, ay, 8, 88); ctx.fillRect(ax, ay, 52, 10);
      ctx.fillStyle = EXIT_ART.stoneL; ctx.fillRect(ax, ay, 2, 88); ctx.fillRect(ax + 44, ay, 2, 88); ctx.fillRect(ax, ay, 52, 2);
      ctx.fillStyle = locked ? '#8e2230' : EXIT_ART.key; ctx.fillRect(ax + 22, ay + 2, 8, 6); // keystone: orange = open, red = locked
      }
    }
    if (d < 260 && !World.busy) drawExitArrow(X, Y - 116, 'up');
    if (d < 110 && !World.busy) { const nm = exitDest(e.to); if (nm) exitPlate((locked ? '잠김 · ' : '') + nm, X, Y - 152); }
  }
  // map-edge exits
  for (const [side, dir] of [['left', 'left'], ['right', 'right']]) {
    const to = m[side]; if (!to) continue;
    const ex = side === 'left' ? 0 : World.w * TS, X = ex - cx; if (X < -40 || X > W + 40) continue;
    const ix = side === 'left' ? 4 : World.w * TS - 4, gy = Math.max(floorY(ix, h.y) - cy, side === 'left' && typeof CAMZ === 'object' ? (146 - CAMZ.oy) / CAMZ.z - cy + 168 : -1e9); /* the plate stays below the corner window */
    const ax = side === 'left' ? X + 30 : X - 30;
    const nm = Math.abs(hx - ex) < 220 && !World.busy && exitDest(to); // with the name on show there is one arrow under it (the plate used to cover the lower of the two)
    if (nm) drawExitArrow(ax, gy - 126, dir); else for (let k = 0; k < 2; k++) drawExitArrow(ax, gy - 150 - k * 34, dir);
    { if (nm) exitPlate(nm, side === 'left' ? X + 45 : X - 45, gy - 168); }
  }
}
