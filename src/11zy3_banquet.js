// ===================== 「대격변」 8: 얼음 성채 내성 다시 짜기 「가라앉은 연회장」 + 떨어지는 샹들리에 (2026-12-23, IDEAS 72차-4) =====================
// Under the cells lies the old banquet hall. The castle sank on its east side, so the whole floor leans that way. Above it hang four chandeliers: things to
// stand on, and to bring down: a hit cuts the chain, and what is below is under it. One hangs over a cracked floor and goes on into the wine cellar.
// Same rules as the other rebuilt maps: only plain terrain cells change; every door, person, save and chest stays where it was. Sirin's hall is untouched.
const CHAN = { citadel2: [[33, 28], [45, 29], [56, 30], [67, 31]] }; // centre tile, row; five tiles wide
const CRKF = { citadel2: { k: 'bqHole', x0: 54, x1: 58, y0: 36, y1: 39 } }; // open for good once P.flags[k]
if (MAPS.citadel2) {
  const C2 = MAPS.citadel2;
  reshape('citadel2', 48, A => {
    // the kitchen, west
    A.room(3, 19, 27, 32); A.plat(11, 15, 30); A.ladder(17, 22, 31);
    // the hall: eight steps of seven tiles, falling to the east
    for (let i = 0; i < 8; i++) A.room(20 + i * 7, 26 + i * 7, 24, 31 + i);
    A.fill(20, 24, 21, 26, '#'); A.ladder(26, 22, 30);
    A.plat(29, 31, 30); A.plat(38, 41, 30); A.plat(49, 52, 32); A.plat(60, 63, 33); A.plat(71, 74, 34); // tables that froze where they slid, and beams
    for (const [x, y] of CHAN.citadel2) A.plat(x - 2, x + 2, y);
    // east of it: the pantry gallery
    A.room(76, 92, 32, 40); A.fill(82, 39, 87, 39, '~'); A.plat(78, 81, 37); A.plat(84, 87, 35); A.plat(89, 92, 36);
    // the wine cellar under everything
    A.room(4, 66, 40, 45); A.ladder(8, 32, 44); A.ladder(48, 35, 44); A.plat(13, 17, 42); A.plat(32, 36, 42); A.plat(61, 64, 42); A.fill(22, 44, 28, 44, '~'); A.fill(40, 40, 41, 41, '#');
  }, { legend: { 'Ⓓ': CHEST('bq1', 'gold', 620), 'Ⓔ': CHEST('bq2', 'hiether', 2), 'Ⓕ': CHEST('bq3', 'heatgem', 1), 'Ⓖ': CHEST('bq4', 'elixir', 1),
    'Ⓢ': SIGN('「연회장 등의 사슬이 삭았다. 치지 마라. 금 간 바닥 위에서는 더욱.」') },
    props: [['gbarrel', 6, 31], ['crates', 14, 31], ['bp_tattered_banner', 23, 30], ['bp_tattered_banner', 52, 34], ['bp_tattered_banner', 72, 37], ['bp_frozen_knight', 36, 32], ['bp_frozen_knight', 65, 36, 1],
      ['gbarrel', 12, 44], ['gbarrel', 19, 44], ['gbarrel', 34, 44], ['gbarrel', 38, 44], ['gbarrel', 63, 44], ['frozen_lantern', 30, 44], ['frozen_lantern', 53, 44], ['frozen_lantern', 80, 39]] });
  Object.assign(C2.mons, { g: 'ghost', w: 'wisp' });
  for (const [x, y, ch] of [[7, 31, 'k'], [13, 29, 'p'], [24, 30, 'k'], [33, 31, 'k'], [35, 32, 'k'], [38, 28, 'g'], [44, 33, 'k'], [47, 33, 'k'], [50, 31, 'p'], [56, 35, 'k'], [59, 35, 'k'], [62, 27, 'w'], [66, 36, 'k'], [68, 36, 'k'], [73, 33, 'p'], [79, 39, 'k'], [90, 39, 'g'], [15, 44, 'k'], [31, 44, 'g'], [44, 44, 'k'], [51, 44, 'p'], [60, 44, 'k']])
    if (C2.rows[y][x] === '.') patchCell('citadel2', x, y, ch);
  patchCell('citadel2', 4, 31, 'Ⓓ'); patchCell('citadel2', 91, 35, 'Ⓔ'); patchCell('citadel2', 65, 44, 'Ⓕ'); patchCell('citadel2', 5, 44, 'Ⓖ'); patchCell('citadel2', 28, 31, 'Ⓢ');
  C2.thinAt = (x, y) => CHAN.citadel2.some(([a, b]) => b === y && Math.abs(x - a) < 3); C2.thinDraw = () => {}; // drawn whole below
}
let chMap = null, chans = [], crkF = null;
const CH = { w: 168, h: 40, back: 12, pw: 3.4, cols: ['#fffaf0', '#c4e8ff', '#82b6e2', '#6e6284'] };
function chCells(c, on) { for (let x = c.tx - 2; x <= c.tx + 2; x++) if (World.grid[c.ty][x] === (on ? '.' : '=')) World.grid[c.ty][x] = on ? '=' : '.'; }
function chReset() {
  chMap = World.m; chans = (CHAN[World.id] || []).map(([x, y]) => { let u = y - 1; while (u > 0 && !solidT(x, u)) u--; return { tx: x, ty: y, x: x * TS + TS / 2, y: y * TS, top: (u + 1) * TS, vy: 0, st: 'hang', t: 0, hit: null, n: 0 }; });
  crkF = CRKF[World.id] || null; if (crkF && P.flags[crkF.k]) crkCells(crkF);
}
function crkCells(F) { for (let y = F.y0; y <= F.y1; y++) for (let x = F.x0; x <= F.x1; x++) World.grid[y][x] = '.'; }
function chCrush(c, r) {
  for (const m of World.mons) {
    if (!m.alive || c.hit.has(m) || m.x > c.x + r || m.x + m.w < c.x - r || m.y > c.y + CH.h + 12 || m.y + m.h < c.y - 6) continue;
    c.hit.add(m); c.n++; dmgMon(m, { x: c.x, y: c.y, pw: CH.pw, kind: 'mag', kb: m.boss ? 0 : 200, heat: 1, prop: 'chan' }); if (m.alive && !m.boss) m.stun = Math.max(m.stun || 0, 1.2);
  }
}
function chDrop(c) { Object.assign(c, { st: 'fall', vy: 0, t: 0, hit: new Set(), n: 0 }); chCells(c, false); Snd.sfx('crit'); emit(c.x, c.y - 20, 8, { cols: CH.cols, smin: 40, smax: 160, grav: 500, size: 4, lmax: 0.4, layer: 1 }); if (!P.flags.chanTip) { P.flags.chanTip = 1; toast('샹들리에가 떨어진다! 밑에 적을 몰아넣자', UI.accent); } }
function chStep(c, dt) {
  c.t += dt; const h = World.hero;
  if (c.st === 'hang') {
    if (c.t > 0.5) for (const o of World.hits) {
      if (o.dead || !o.w || (o.delay && o.t < o.delay)) continue; const ow = o.w / 2, oh = (o.h || 8) / 2;
      const body = Math.abs(o.x - c.x) < ow + CH.w / 2 && o.y + oh > c.y + 2 && o.y - oh < c.y + CH.h, chain = Math.abs(o.x - c.x) < ow + 6 && o.y - oh < c.y && o.y + oh > c.top;
      if (body || chain) { chDrop(c); break; }
    }
    return;
  }
  if (c.st === 'fall') {
    c.vy = Math.min(900, c.vy + 1500 * dt); c.y += c.vy * dt; chCrush(c, CH.w / 2);
    const ty = Math.floor((c.y + CH.h) / TS), F = crkF;
    if (F && !P.flags[F.k] && ty >= F.y0 && c.tx >= F.x0 && c.tx <= F.x1) {
      P.flags[F.k] = 1; crkCells(F); c.vy *= 0.5; Snd.sfx('boom'); shake(9); for (let x = F.x0; x <= F.x1; x++) emit(x * TS + 16, F.y0 * TS + 8, 12, { cols: ['#4a7eb6', '#2e5284', '#c4e8ff'], smin: 60, smax: 280, grav: 600, size: 7, lmax: 0.9, layer: 1 }); toast('바닥이 꺼졌다. 밑에 술 창고가 있다'); return;
    }
    if (solidT(c.tx, ty)) { c.y = ty * TS - CH.h; c.st = 'down'; c.t = 0; chCrush(c, CH.w / 2 + 34); Snd.sfx('quake'); Snd.sfx('shatter'); shake(6); for (let i = -2; i <= 2; i++) emit(c.x + i * 32, c.y + CH.h, 9, { cols: CH.cols, ang: -Math.PI / 2, spread: 1.3, smin: 60, smax: 280, grav: 600, size: 6, lmax: 0.8, layer: 1 }); if (c.n >= 3) floatW(c.x, c.y - 40, `샹들리에 ×${c.n}`, '#ffa630', 24, 1); sweepNote(c.n); c.last = c.n; }
    else if (c.y > World.h * TS) { c.st = 'gone'; c.t = 0; }
    return;
  }
  if (c.st === 'down') { if (c.t > 1.4) { c.st = 'gone'; c.t = 0; emit(c.x, c.y + 20, 16, { cols: CH.cols, smin: 20, smax: 120, size: 5, lmax: 0.6, layer: 1 }); } return; }
  if (c.t > CH.back && Math.abs(heroCX() - c.x) > 130) { Object.assign(c, { y: c.ty * TS, vy: 0, st: 'hang', t: 0 }); chCells(c, true); } // hung again by nobody
}
{
  const hu = heroUpdate; heroUpdate = function (h, dt) { const r = hu.apply(this, arguments); if (h === World.hero && World.m && chMap === World.m) for (const c of chans) chStep(c, dt); return r; };
  const ld = World.load; World.load = function () { chMap = null; chans = []; crkF = null; const r = ld.apply(this, arguments); if (this.m && CHAN[this.id]) chReset(); return r; };
  const dh = drawHits; drawHits = function (cx, cy, back) { if (back && chMap === World.m) { if (crkF && !P.flags[crkF.k]) crkDraw(crkF, cx, cy); for (const c of chans) if (c.st === 'hang') chDraw(c, cx, cy); } const r = dh.apply(this, arguments); if (!back && chMap === World.m) for (const c of chans) if (c.st !== 'hang') chDraw(c, cx, cy); return r; }; // a falling one is in front of what it hits
}
function crkDraw(F, cx, cy) { const X = R2(F.x0 * TS - cx), Y = R2(F.y0 * TS - cy), w = (F.x1 - F.x0 + 1) * TS; ctx.fillStyle = '#0d0a14'; for (let i = 0; i < 5; i++) { let x = 10 + i * (w - 20) / 4, y = 2; for (let k = 0; k < 10; k++) { ctx.fillRect(X + R2(x), Y + y, 4, 4); x = clamp(x + [4, 2, -4, 4, -2][(k + i) % 5], 0, w - 4); y += 4; } } }
let chCv = null;
function chImg() { // 84x20 art dots: an iron ring under ice with frozen candles hanging below. Stands in until REQ-ART-096
  if (IMG.chan_ice) return IMG.chan_ice; if (chCv) return chCv; const c = mk(84, 20), g = c.getContext('2d'), R = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  R('#0d0a14', 0, 0, 84, 6); R('#342a48', 1, 1, 82, 4); R('#6e6284', 1, 1, 82, 1); R('#c4e8ff', 1, 0, 82, 1); for (let x = 4; x < 82; x += 9) R('#4a7eb6', x, 2, 5, 2);
  for (const x of [8, 25, 42, 59, 76]) { R('#0d0a14', x - 4, 6, 9, 9); R('#4e4264', x - 3, 6, 7, 2); R('#d4cede', x - 2, 8, 5, 5); R('#fffaf0', x - 2, 8, 2, 5); R('#82b6e2', x - 1, 13, 3, 2); R('#c4e8ff', x, 15, 1, 4); }
  for (const x of [16, 34, 50, 68]) { R('#82b6e2', x, 6, 2, 5); R('#c4e8ff', x, 6, 1, 8); } return chCv = c;
}
function chDraw(c, cx, cy) {
  if (c.st === 'gone') return; const X = R2(c.x - cx), Y = R2(c.y - cy); if (X < -120 || X > W + 120) return; const im = chImg();
  const end = c.st === 'hang' ? c.y : c.ty * TS - 24; for (let y = c.top; y < end - 4; y += 12) { const yy = R2(y - cy); if (yy < -12 || yy > VIEW_H) continue; ctx.fillStyle = '#0d0a14'; ctx.fillRect(X - 4, yy, 8, 12); ctx.fillStyle = '#6e6284'; ctx.fillRect(X - 2, yy + 2, 4, 6); }
  if (c.st === 'down' && c.t > 0.9 && Math.floor(c.t * 20) % 2) return;
  if (c.st !== 'fall') { ctx.fillStyle = '#6e6284'; for (let k = 0; k < 9; k++) { ctx.fillRect(X - 6 - k * 6, Y - 20 + k * 2, 6, 2); ctx.fillRect(X + k * 6, Y - 20 + k * 2, 6, 2); } }
  ctx.drawImage(im, X - im.width, Y, im.width * 2, im.height * 2);
}
window.tChan = () => chans;
