// ===================== 「알주머니 천장」 (2026-12-25, IDEAS 110차-1) =====================
// Off the long ladder shaft in the forest: three webs are the only way over to a ledge with a chest, and over each hangs a spider's egg sac. Whoever walks under one shakes it loose, and it bursts into
// young spiders. Fire at it from a distance ends it quietly, but the embers fall and burn the web below: it is spun again after some seconds, so the order is burn, wait, cross. Fire along a web burns it too.
// Kael's frost keeps a sac shut for as long as he stays on the map, and does nothing to a web. The floor below is harmless: back up the steps. All three ended quietly in one visit pays once.
// New flags only: eggTip, eggQuiet (and the chest's own chest_eg1).
const EGR = { map: 'forest', room: [114, 147, 16, 25], webs: [[126, 129, 21], [132, 135, 21], [138, 141, 21]], at: [127.5, 133.5, 139.5], y: 18, warn: 0.9, near: 58, away: 6.5, spin: 1, brood: 3, eggs: [], web: [], quiet: 0 };
EQUIP.silkcord = { slot: 'acc', name: '거미줄 허리끈', mp: 12, spd: 4, price: 0, uniq: ['느려지는 시간이 절반이다'] };
{
  const M = EGR.map, put = (x0, x1, y0, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) patchCell(M, x, y, ch); };
  put(114, 116, 21, 24, '.'); put(117, 119, 18, 24, '.'); put(120, 121, 17, 22, '.'); put(122, 124, 16, 21, '.'); put(125, 142, 16, 25, '.'); put(125, 125, 24, 25, '#'); put(143, 147, 16, 20, '.'); // in, up two steps, the room, the ledge
  for (const [a, b, y] of EGR.webs) put(a, b, y, y, '=');
  const L = MAPS[M].legend; L['㉷'] = CHEST('eg1', 'silkcord', 1); L['㉸'] = SIGN('「머리 위를 봐라. 알주머니 밑을 지나면 떨어진다. 멀리서 태우면 거미줄도 타지만, 거미는 다시 짠다.」'); patchCell(M, 146, 20, '㉷'); patchCell(M, 118, 24, '㉸');
  const o = MAPS[M].thinAt, od = MAPS[M].thinDraw; MAPS[M].thinAt = (x, y) => EGR.webs.some(([a, b, r]) => r === y && x >= a && x <= b) || (o ? o(x, y) : false); MAPS[M].thinDraw = (x, y, X, Y) => EGR.webs.some(([a, b, r]) => r === y && x >= a && x <= b) ? webDraw(x, y, X, Y) : od && od(x, y, X, Y);
  MAPS[M].props = (MAPS[M].props || []).concat([['glamp', 116, 24], ['glamp', 144, 20]]);
}
const egrHere = () => World.id === EGR.map && World.m && EGR.eggs.length > 0, egrIn = (o, pad = 0) => { const [x0, x1, y0, y1] = EGR.room; return o.x + o.w > x0 * TS - pad && o.x < (x1 + 1) * TS && o.y + o.h > y0 * TS && o.y < (y1 + 1) * TS + 8; };
function webSet(i, on) { const [a, b, y] = EGR.webs[i]; for (let x = a; x <= b; x++) World.grid[y][x] = on ? '=' : '.'; }
function webBurn(i) {
  const w = EGR.web[i]; if (w.st) return; w.st = 1; w.t = 0; webSet(i, false); const [a, b, y] = EGR.webs[i]; Snd.sfx('fire'); emit((a + b + 1) / 2 * TS, y * TS + 6, 30, { cols: FIRE, ang: -Math.PI / 2, spread: 1.5, smin: 30, smax: 190, grav: -30, size: 5, lmax: 0.8, layer: 1 });
}
function eggEnd(i, how) { // 'fire' | 'ice' | 'fall'
  const e = EGR.eggs[i], x = EGR.at[i] * TS + 16, y = EGR.y * TS; if (e.st > 1) return;
  if (how === 'ice') { e.st = 4; Snd.sfx('ice'); emit(x, y, 18, { cols: ICE, smin: 30, smax: 150, size: 5, lmax: 0.6, layer: 1 }); }
  else if (how === 'fire') { e.st = 2; e.t = 0; Snd.sfx('fire'); emit(x, y, 24, { cols: FIRE, ang: -Math.PI / 2, spread: 1.4, smin: 40, smax: 180, size: 6, lmax: 0.8, layer: 1 }); }
  else { e.st = 3; e.t = 0; e.y = 0; e.vy = 0; Snd.noise(0.2, 0.08, 900, 0, 1, 300); }
  if (how !== 'fall') { EGR.quiet++; if (EGR.quiet === 3 && !P.flags.eggQuiet) { P.flags.eggQuiet = 1; P.gold += 300; Snd.sfx('coin'); toast('거미를 하나도 깨우지 않았다 +300G', UI.accent); } }
}
function eggBurst(i) {
  const e = EGR.eggs[i], x = EGR.at[i] * TS + 16, y = EGR.y * TS + e.y; e.st = 5; Snd.sfx('squish'); shake(3); emit(x, y, 26, { cols: ['#fffaf0', '#d4cede', '#8cae52'], smin: 60, smax: 240, grav: 500, size: 6, lmax: 0.7, layer: 1 });
  for (let k = 0; k < EGR.brood; k++) { packRoom(); const m = hordeWeak(spawnMon('slime', x + (k - 1) * 26, y + 20)); m.elite = null; m.respawn = false; m.packed = 1; m.brood = 1; m.spawnT = 0; m.vy = -160; m.d = Object.assign({}, m.d, { aggro: 420 }); }
}
function egrStep(h, dt) {
  const feet = h.y + h.h;
  EGR.eggs.forEach((e, i) => {
    const x = EGR.at[i] * TS + 16, wy = EGR.webs[i][2] * TS; e.t += dt;
    if (e.st === 0 && egrIn(h) && Math.abs(heroCX() - x) < EGR.near && feet > (EGR.y + 1) * TS && feet < wy + 6) /* on the web, not below it */ { e.st = 1; e.t = 0; Snd.noise(0.5, 0.06, 1800, 0, 2, 900); if (!P.flags.eggTip) { P.flags.eggTip = 1; floatW(x, EGR.y * TS - 40, isKael() ? '떨어진다! 얼려라' : '떨어진다! 태워라', '#ffe070', 20); } }
    else if (e.st === 1 && e.t > EGR.warn) eggEnd(i, 'fall');
    else if (e.st === 2 && !e.dr && e.t > 0.55) { e.dr = 1; webBurn(i); } // the embers reach the web
    else if (e.st === 3) { e.vy += 1300 * dt; e.y += e.vy * dt; const b = EGR.y * TS + e.y + 30; if (b > (EGR.web[i].st === 1 ? EGR.room[3] + 1 : EGR.webs[i][2]) * TS) eggBurst(i); }
  });
  EGR.web.forEach((w, i) => { if (!w.st) return; w.t += dt; if (w.st === 1 && w.t > EGR.away) { w.st = 2; w.t = 0; Snd.noise(0.6, 0.04, 2400, 0, 3, 1500); } else if (w.st === 2 && w.t > EGR.spin) { w.st = 0; webSet(i, true); } });
  if (!egrIn(h, 200)) return;
  for (const o of World.hits) {
    if (o.dead && o.t > 0.5 || !o.w || (o.delay && o.t < o.delay)) continue; const el = o.el === 'fire' || o.el === 'ice' ? o.el : isKael() ? 'ice' : 'fire', hw = o.w / 2, hh = (o.h || 8) / 2;
    EGR.eggs.forEach((e, i) => { const x = EGR.at[i] * TS + 16, y = EGR.y * TS; if (e.st < 2 && Math.abs(o.x - x) < hw + 24 && Math.abs(o.y - y) < hh + 34) { eggEnd(i, el); if (!(o.pierce > 0) && o.vx) o.dead = true; } });
    if (el === 'fire') EGR.webs.forEach(([a, b, r], i) => { if (!EGR.web[i].st && o.x + hw > a * TS && o.x - hw < (b + 1) * TS && Math.abs(o.y - r * TS - 6) < Math.min(hh, 40) * 0.8 + 6) webBurn(i); });
  }
}
{
  const ld = World.load; World.load = function (id) {
    EGR.eggs = []; const r = ld.apply(this, arguments); if (this.id !== EGR.map || !this.m) return r; EGR.quiet = 0; EGR.web = EGR.webs.map(() => ({ st: 0, t: 0 })); EGR.eggs = EGR.at.map(() => ({ st: 0, t: 0, y: 0, vy: 0 })); EGR.webs.forEach((w, i) => webSet(i, true));
    if (this.m.bigp) this.m.bigp = this.m.bigp.filter(p => p[1] < EGR.room[0] || p[2] < EGR.room[2] || p[2] > EGR.room[3] + 1); this.mons = this.mons.filter(m => !egrIn(m)); return r;
  };
  const up = World.update; World.update = function (dt) { const r = up.apply(this, arguments); if (egrHere() && this.hero && !this.busy) egrStep(this.hero, dt); return r; };
  const hu = heroUpdate; heroUpdate = function (h, dt) { if (P.eq.acc === 'silkcord' && h === World.hero && h.st.slow > dt * 2) h.st.slow -= dt; return hu.apply(this, arguments); };
  const dh = drawHits; drawHits = function (cx, cy, back) { if (back && egrHere()) EGR.eggs.forEach((e, i) => eggDraw(e, i, R2(EGR.at[i] * TS + 16 - cx), R2(EGR.y * TS - cy))); return dh.apply(this, arguments); };
}
function webDraw(tx, ty, X, Y) {
  const i = EGR.webs.findIndex(([a, b]) => tx >= a && tx <= b), [a, b] = EGR.webs[i]; X = R2(X); Y = R2(Y); const R = (p, q, c, d, k) => { ctx.fillStyle = k; ctx.fillRect(X + p, Y + q, c, d); }, k = (tx - a) * 32;
  R(0, 0, 32, 4, '#fffaf0'); R(0, 4, 32, 2, '#9a90aa'); const n = (b + 1 - a) * 32; for (let q = 0; q < 32; q += 4) { const u = (k + q) / n, s = R2(Math.sin(u * Math.PI) * 9) * 2; R(q, 8 + s, 4, 2, '#d4cede'); if (s > 8) R(q, 6 + R2(s / 4) * 2, 4, 2, '#9a90aa'); if ((k + q) % 16 === 4) R(q, 6, 2, s + 2, '#9a90aa'); } // strands hang in a bow under the walk
  if (tx === a) for (let q = 0; q < 4; q++) R(-q * 8 - 8, -q * 6 - 4, 8, 2, '#d4cede'); if (tx === b) for (let q = 0; q < 4; q++) R(32 + q * 8, -q * 6 - 4, 8, 2, '#d4cede'); // stays up to the rock
}
function eggDraw(e, i, X, Y) {
  if (X < -160 || X > W + 160) return; const R = (p, q, c, d, k) => { ctx.fillStyle = k; ctx.fillRect(X + R2(p), Y + R2(q), R2(c), R2(d)); }, w = EGR.web[i], [a, b, wy] = EGR.webs[i];
  if (w.st === 2) { const n = R2((b + 1 - a) * TS * w.t / EGR.spin), x0 = (a - EGR.at[i]) * TS - 16; R(x0, (wy - EGR.y) * TS, n, 2, '#d4cede'); }
  const top = (EGR.room[2] - EGR.y) * TS; if (e.st === 5) return R(-1, top, 2, 20, '#9a90aa'); const sh = e.st === 1 ? (Math.floor(gameTime * 30) % 2 ? 3 : -3) : R2(Math.sin(gameTime * 1.3 + i * 2) * 1.5), y = e.st === 3 ? e.y : 0;
  if (e.st === 2 && e.t > 0.7) return R(-1, top, 2, 24, '#4e4264'); if (e.st !== 3) R(-1, top, 2, -top - 28, '#d4cede');
  const ice = e.st === 4, C = ice ? ['#1e3458', '#82b6e2', '#c4e8ff', '#fffaf0', '#4a7eb6'] : e.st === 2 ? ['#2a1a18', '#ef6a3a', '#ffa630', '#ffe070', '#8e2230'] : ['#342a48', '#9a90aa', '#d4cede', '#fffaf0', '#6e6284'];
  const S = [[-8, -32, 16], [-16, -26, 32], [-22, -18, 44], [-24, -8, 48], [-24, 4, 48], [-20, 14, 40], [-12, 22, 24]]; for (const [p, q, c] of S) R(p - 2 + sh, q - 2 + y, c + 4, 16, C[0]); for (const [p, q, c] of S) { R(p + sh, q + y, c, 12, C[1]); R(p + sh, q + y, c * 0.55, 12, C[2]); }
  R(-14 + sh, -14 + y, 8, 6, C[3]); for (const [p, q] of [[-4, -20], [6, -8], [-12, 4], [4, 8], [12, -2]]) R(p + sh, q + y, 6, 6, C[4]); // the young show through
  if (ice) { R(-24 + sh, 24, 4, 10, C[2]); R(-4 + sh, 30, 4, 12, C[2]); R(14 + sh, 26, 4, 8, C[2]); }
}
window.tEgg = { S: EGR, end: eggEnd, burn: webBurn }; // tests only
