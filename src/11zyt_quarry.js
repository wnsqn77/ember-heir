// ===================== 「투석 갱도」 (2026-12-25, IDEAS 101차-4) =====================
// East of the ladder in the middle gallery of the deep mine: a short tunnel where two diggers stand on a block and throw. The wall behind them gives way only
// to a stone sent back (11zyr): three of them bring it down for good. While it stands, a fallen digger is replaced (the later ones pay nothing). Behind it a chest.
// New flags only: qwall (and the chest's own chest_qr1).
const QRY = { map: 'mines2', room: [91, 107, 18, 24], block: [105, 107, 22, 24], wall: [108, 109, 18, 21], hole: [110, 114, 18, 21], need: 3, near: 112, back: 3.5, at: [105.5, 107.2], range: 460, n: 0, t: [0, 0], cols: ['#9a90aa', '#6e6284', '#4e4264', '#6e4630'] };
EQUIP.slingband = { slot: 'acc', name: '투석꾼의 팔찌', def: 4, hp: 40, price: 0, uniq: ['되받아친 돌이 더 세고 넓게 터진다'] };
{
  const put = ([x0, x1, y0, y1], ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) patchCell(QRY.map, x, y, ch); };
  put([91, 93, 20, 24], '.'); put([94, 107, 18, 24], '.'); put(QRY.block, '#'); put(QRY.hole, '.');
  const L = MAPS[QRY.map].legend; L['㉧'] = CHEST('qr1', 'slingband', 1); L['㉨'] = SIGN('「돌 던지기 연습 중. 안쪽 벽은 곡괭이도 불도 안 듣는다. 우리가 던진 돌이라면 모를까」'); patchCell(QRY.map, 112, 21, '㉧'); patchCell(QRY.map, 93, 24, '㉨');
  MAPS[QRY.map].props = (MAPS[QRY.map].props || []).concat([['glamp', 96, 24], ['gcrate', 103, 24], ['glamp', 113, 21]]);
}
const qryHere = () => World.id === QRY.map && World.m, qryShut = () => qryHere() && !P.flags.qwall;
const qryIn = (o, pad = 0) => { const [x0, , y0, y1] = QRY.room; return o.x + o.w > x0 * TS - pad && o.y + o.h > y0 * TS - 8 && o.y < (y1 + 1) * TS + 8; };
function qryMan(i, again) {
  packRoom(); const m = spawnMon('kobold', QRY.at[i] * TS, QRY.block[2] * TS); m.elite = null; m.respawn = false; m.packed = 1; m.qry = i + 1; m.shotT = 0.8 + i * 1.3;
  m.d = Object.assign({}, m.d, { spd: 0, aggro: QRY.range, shot: Object.assign({}, m.d.shot, { range: QRY.range }) }, again ? { exp: 0, gold: 0, drop: [] } : {}); if (again) m.spawnT = 0.6; return m;
}
function qryStone(o) { // a stone sent back has burst: near enough to the wall?
  const [wx, , y0, y1] = QRY.wall, x = o.x + o.w / 2, y = o.y + o.h / 2; if (!qryShut() || x < wx * TS - QRY.near || y < y0 * TS - 20 || y > (y1 + 1) * TS + 40) return;
  QRY.n++; const n = QRY.n, X = wx * TS; emit(X, y, 14, { cols: QRY.cols, ang: Math.PI, spread: 1.3, smin: 60, smax: 240, grav: 700, size: 6, lmax: 0.7, layer: 1 }); shake(4);
  if (n < QRY.need) { Snd.sfx('quake'); floatW(X - 20, (y1 + 3) * TS, `벽에 금이 갔다 ${n}/${QRY.need}`, '#ffa630', 20); return; } qryBreak();
}
function qryBreak() {
  P.flags.qwall = 1; const [x0, x1, y0, y1] = QRY.wall; Snd.sfx('boom'); Snd.sfx('quake'); shake(8); toast('벽이 무너졌다! 안쪽에 무언가 있다', UI.accent);
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { World.grid[y][x] = '.'; emit(x * TS + 16, y * TS + 16, 8, { cols: QRY.cols, ang: Math.PI, spread: 1.4, smin: 40, smax: 260, grav: 700, size: 8, lmin: 0.4, lmax: 0.9, layer: 1 }); }
}
{
  const ld = World.load; World.load = function (id) {
    if (id === QRY.map) { const [x0, x1, y0, y1] = QRY.wall; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) patchCell(id, x, y, P.flags.qwall ? '.' : '#'); }
    const r = ld.apply(this, arguments); QRY.n = 0; QRY.t = [0, 0]; if (!qryHere() || !this.hero) return r;
    this.mons = this.mons.filter(m => !qryIn(m)); if (qryShut()) for (const i of [0, 1]) qryMan(i); return r; // no pack in here: the two throwers have it to themselves
  };
  const up = World.update; World.update = function (dt) {
    const r = up.apply(this, arguments), h = this.hero; if (!qryShut() || !h || this.busy) return r; const [a, b] = QRY.block;
    for (const i of [0, 1]) { const m = this.mons.find(o => o.qry === i + 1 && o.alive); if (m) { if (qryIn(h)) m.angry = Math.max(m.angry || 0, 0.5); /* the block is higher than a foe looks */ m.x = clamp(m.x, a * TS + 2, (b + 1) * TS - m.w - 2); QRY.t[i] = 0; } else if (qryIn(h, 200)) { QRY.t[i] += dt; if (QRY.t[i] > QRY.back) { QRY.t[i] = 0; qryMan(i, 1); } } }
    for (const m of this.mons) if (!m.qry && !m.fly && m.alive && qryIn(m)) { m.x = QRY.room[0] * TS - m.w - 1; if (m.vx > 0) m.vx = 0; } // the others stay out of the stones' way
    return r;
  };
  const hz = hazUpdate; hazUpdate = function () { const L = qryShut() ? World.haz.filter(o => o.back && !o.dead) : null, r = hz.apply(this, arguments); if (L) for (const o of L) if (o.dead) qryStone(o); return r; };
  const sf = stoneFly; stoneFly = function () { if (P.eq.acc !== 'slingband') return sf.apply(this, arguments); const { pw, r } = STB; STB.pw = pw * 1.4; STB.r = r + 18; try { return sf.apply(this, arguments); } finally { STB.pw = pw; STB.r = r; } };
  const dh = drawHits; drawHits = function (cx, cy, back) {
    if (back && World.id === QRY.map && IMG.quarry_wall) { const [x0, , y0, y1] = QRY.wall, X = R2((x0 + 1) * TS - cx), Y = R2((y1 + 1) * TS - cy), sh = qryShut(); if (X > -100 && X < W + 100) { cellF('quarry_wall', sh ? Math.min(2, QRY.n) : 3, X, Y + (sh ? 0 : 2), 2); if (sh && QRY.n < 1) cellS('quarry_mark', 0, X - 24, Y - 100, 2); } } // 105: whole, cracked, holed, a heap of stones
    else if (back && qryShut() && IMG.wall_crack) { const [x0, , y0] = QRY.wall, X = R2(x0 * TS - cx), Y = R2(y0 * TS - cy); if (X > -80 && X < W + 80) dvCell('wall_crack', Math.min(2, QRY.n), X, Y + 16, 32, 48); } // each hit opens it wider (REQ-ART-101)
    else if (back && qryShut() && IMG.floor_crack) { const [x0, , y0, y1] = QRY.wall, X = R2(x0 * TS - cx), Y = R2(y0 * TS - cy), H0 = (y1 - y0 + 1) * TS; if (X > -80 && X < W + 80) for (let i = 0; i <= QRY.n; i++) { ctx.save(); ctx.translate(X + 40 + i * 12, Y); ctx.rotate(Math.PI / 2); if (i % 2) { ctx.translate(H0, 0); ctx.scale(-1, 1); } ctx.drawImage(IMG.floor_crack, 8, 0, H0 / 2, 20, 0, 0, H0, 40); ctx.restore(); } }
    return dh.apply(this, arguments);
  };
}
window.tQry = () => ({ Q: QRY, men: World.mons.filter(m => m.qry && m.alive), shut: !!qryShut() }); // tests only
