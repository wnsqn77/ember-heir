// ===================== 「돌등쥐 굴」 (2026-12-26, IDEAS 118차-4) =====================
// A burrow off the lower mine where the stone rats (11zyzk) dig. Four walls too hard for any spell: only a rolling rat brings them down. Stand before the wall, let it come, and be gone when it does.
//   the pocket behind the way in (one blow; the first rat rolls that way by itself), the first wall (one), the second with kobolds standing in the way (two), and a low tunnel where nobody can jump over a rat:
//   there a board under a high place in the roof takes the hero out of its path (two). A rat that dies is followed by another while its wall stands, worth nothing. Broken walls stay broken.
// New flags only: denTip, denW (bits), and the chests' own chest_dn1, chest_dn2.
const DEN = { map: 'ratden', back: 2.5, foeT: [0, 0, 0], n: [0, 0, 0, 0], roll: { stun: 0.9, up: 260, again: 1.5 }, cols: ['#e6c48e', '#94663e', '#6e4630', '#4a2e22'],
  walls: [{ x0: 4, x1: 5, y0: 10, y1: 13, need: 1, side: -1 }, { x0: 28, x1: 29, y0: 10, y1: 13, need: 1, side: 1 }, { x0: 53, x1: 54, y0: 10, y1: 13, need: 2, side: 1 }, { x0: 75, x1: 76, y0: 11, y1: 13, need: 2, side: 1 }],
  rats: [{ x: 18, a: 6, b: 27, w: [0, 1] }, { x: 41, a: 34, b: 52, w: [2] }, { x: 61, a: 58, b: 74, w: [3] }] }; // where each lives; the walls it is there for
EQUIP.ratshell = { slot: 'acc', name: '돌등딱지', def: 9, price: 0, uniq: ['구르면 부딪힌 적이 넘어진다'] };
defProp('den_hole', 44, 40, (R) => { R(2, 14, 40, 26, '#4a2e22'); R(6, 6, 32, 34, '#4a2e22'); R(12, 2, 20, 6, '#4a2e22'); R(4, 14, 6, 5, '#94663e'); R(8, 7, 8, 5, '#94663e'); R(16, 3, 12, 3, '#bf9058'); R(29, 7, 7, 4, '#94663e'); R(35, 15, 5, 5, '#6e4630'); R(10, 14, 24, 26, '#0d0a14'); R(14, 9, 16, 6, '#0d0a14'); R(3, 30, 6, 4, '#6e4630'); R(35, 28, 6, 4, '#6e4630'); R(18, 24, 3, 2, '#ffa630'); R(24, 24, 3, 2, '#ffa630'); }, { scale: 2 });
MAPS.ratden = {
  name: '돌등쥐 굴', theme: 'cave', bg: 'cave', music: 'cave', lv: [13, 17], noSwarm: 1, noDecor: 1, dark: 0.22, darkCol: '16,10,20',
  rows: level(90, 20, A => {
    A.fill(0, 0, 89, 6, '#'); A.ground(0, 89, 14); A.fill(0, 7, 0, 13, '#'); A.fill(89, 7, 89, 13, '#'); A.fill(1, 7, 5, 9, '#'); for (const w of DEN.walls) A.fill(w.x0, w.y0 - 3 < 7 ? 7 : w.y0 - 3, w.x1, w.y1, '#');
    A.fill(55, 7, 76, 10, '#'); A.fill(62, 7, 66, 10, '.'); A.plat(62, 66, 12); A.plat(36, 38, 11);
    A.put(2, 13, 'C'); A.put(9, 13, 'D'); A.put(12, 13, '!'); A.put(47, 13, 'k'); A.put(50, 13, 'k'); A.put(82, 13, 'E'); A.put(86, 13, 'U');
  }),
  mons: { k: 'kobold' }, props: [['glamp', 14, 13], ['glamp', 24, 13], ['glamp', 33, 13], ['glamp', 45, 13], ['glamp', 57, 13], ['glamp', 71, 13], ['glamp', 79, 13], ['gbarrel', 84, 13]],
  legend: { 'D': DOOR('mines2', 'denIn', { sp: 'D', prop: 'den_hole' }), 'U': DOOR('mines2', 'denIn', { sp: 'U', prop: 'den_hole' }), 'C': CHEST('dn1', 'gold', 600), 'E': CHEST('dn2', 'ratshell'), '!': SIGN('「곡괭이로 석 달을 쳐도 안 뚫린 벽을 저놈이 한 번에 뚫었다. 벽 앞에 서서 부르고, 오면 비켜라. — 광부」') },
  onEnter: async () => { if (!P.flags.denTip) { P.flags.denTip = 1; toast('금 간 벽은 마법으로 안 부서진다. 구르는 돌등쥐를 불러라', UI.accent); } },
};
MAP_DIFF.ratden = MAP_DIFF.mines2; NODE_OF.ratden = 'mines2'; BIGP_OFF.push('ratden'); HORDE_OFF.push('ratden');
MAPS.mines2.legend['㉻'] = { e: { type: 'door', to: ['ratden', 'D'], sp: 'denIn', prop: 'den_hole', r: 40 } }; patchCell('mines2', 51, 24, '㉻');
OUTING.den = { name: '돌등쥐 굴', on: ['mines2'], hint: '심층 가운데 층의 서쪽에 큰 쥐구멍이 있다. 벽은 네가 아니라 쥐가 뚫는다.', done: () => P.flags.chest_dn2, door: 'ratden' }; outIds.splice(outIds.indexOf('hoist') + 1, 0, 'den');
const denHere = () => World.id === DEN.map && World.m && World.hero, denUp = i => !((P.flags.denW || 0) >> i & 1);
function denClear(i, dust) { const w = DEN.walls[i]; if (dust) w.fell = gameTime; for (let y = w.y0; y <= w.y1; y++) for (let x = w.x0; x <= w.x1; x++) { World.grid[y][x] = '.'; if (dust) emit(x * TS + 16, y * TS + 16, 6, { cols: DEN.cols, ang: w.side > 0 ? 0 : Math.PI, spread: 1.4, smin: 40, smax: 260, grav: 700, size: 8, lmin: 0.4, lmax: 0.9, layer: 1 }); } }
function denRat(i, again) { packRoom(); const R = DEN.rats[i], m = spawnMon('stonerat', R.x * TS + 16, 14 * TS); m.elite = null; m.respawn = false; m.packed = 1; m.den = i; ratSet(m, 'walk'); m.cd = 0.8; if (again) { m.spawnT = 0.6; m.d = Object.assign({}, m.d, { exp: 0, gold: 0, drop: [] }); } }
function denBump(m) { // a rat has rolled into something: one of the walls?
  const c = Math.floor((m.hitWall > 0 ? m.x + m.w + 4 : m.x - 4) / TS), y = Math.floor((m.y + m.h - 8) / TS), i = DEN.walls.findIndex((w, k) => denUp(k) && c >= w.x0 && c <= w.x1 && y >= w.y0 && y <= w.y1); if (i < 0) return; const w = DEN.walls[i], X = (w.side > 0 ? w.x0 : w.x1 + 1) * TS;
  if (++DEN.n[i] < w.need) { floatW(X - w.side * 30, w.y0 * TS - 6, `벽에 금이 갔다 ${DEN.n[i]}/${w.need}`, '#ffa630', 20); emit(X, y * TS, 14, { cols: DEN.cols, ang: w.side > 0 ? Math.PI : 0, spread: 1.3, smin: 60, smax: 240, grav: 700, size: 6, lmax: 0.7, layer: 1 }); return; }
  P.flags.denW = (P.flags.denW || 0) | 1 << i; denClear(i, 1); Snd.sfx('boom'); shake(8); floatW(X, w.y0 * TS - 6, '뚫렸다!', '#ffe070', 24);
}
{
  const ld = World.load; World.load = function () { const r = ld.apply(this, arguments); if (this.id === DEN.map && this.m && this.hero) { DEN.n = [0, 0, 0, 0]; DEN.foeT = [0, 0, 0]; DEN.walls.forEach((w, i) => { if (!denUp(i)) denClear(i); }); DEN.rats.forEach((R, i) => denRat(i)); } return r; };
  const mu = monUpdate; monUpdate = function (m, dt) {
    if (!denHere()) return mu.apply(this, arguments); if (m.id === 'kobold') { const r = mu.apply(this, arguments), R = DEN.rats[1]; m.elite = null; m.x = clamp(m.x, 30 * TS, (R.b + 1) * TS - m.w); return r; } // the men of the second stretch do not follow into the tunnel
    if (m.den == null) return mu.apply(this, arguments); const R = DEN.rats[m.den], c = heroCX() / TS; if (c < R.a - 5 || c > R.b + 1) m.cd = Math.max(m.cd || 0, 0.4); /* it does not roll at one behind the wall before, nor after one who has gone on */ else m.angry = Math.max(m.angry || 0, 0.5); // and sees further than its kin outside: it can be called to a wall
    const k = m.k, r = mu.apply(this, arguments); if (k === 'roll' && m.k === 'flip' && m.hitWall) denBump(m); m.x = clamp(m.x, R.a * TS, (R.b + 1) * TS - m.w); /* each keeps to its own stretch */ return r;
  };
  const hu = heroUpdate; heroUpdate = function (h, dt) {
    const r = hu.apply(this, arguments); if (h !== World.hero) return r;
    if (denHere()) DEN.rats.forEach((R, i) => { if (!R.w.some(denUp) || World.mons.some(m => m.den === i && m.alive)) DEN.foeT[i] = 0; else if ((DEN.foeT[i] += dt) > DEN.back) { DEN.foeT[i] = 0; denRat(i, 1); } });
    if (h.roll && P.eq.acc === 'ratshell') for (const m of World.mons) { // the shell on his own back
      if (!m.alive || m.boss || m.fly || m.spawnT > 0 || gameTime - (m.shT ?? -9) < DEN.roll.again || !ov(h, m)) continue; m.shT = gameTime; Snd.sfx('hit'); emit(m.x + m.w / 2, m.y + m.h / 2, 8, { cols: ['#fffaf0', '#e6c48e', '#94663e'], smin: 60, smax: 180, size: 4, lmax: 0.35, layer: 1 });
      if (m.id === 'stonerat') ratFlip(m, heroCX()); else if (!(m.elite || HORDE_NO[m.id] || m.d.ai === 'heavy')) { m.stun = Math.max(m.stun || 0, DEN.roll.stun); m.vy = -DEN.roll.up; m.onGround = false; } else m.stun = Math.max(m.stun || 0, 0.25);
    }
    return r;
  };
  const dh = drawHits; drawHits = function (cx, cy, back) {
    if (back && denHere() && IMG.den_wall) { denWalls(cx, cy); return dh.apply(this, arguments); } if (back && denHere() && IMG.wall_crack) DEN.walls.forEach((w, i) => { if (!denUp(i)) return; const x = R2((w.side > 0 ? w.x0 : w.x1) * TS - cx), y = R2(w.y0 * TS - cy), hh = (w.y1 - w.y0 + 1) * TS; if (x < -80 || x > W + 80) return; ctx.save(); ctx.beginPath(); ctx.rect(x - 32, y, 96, hh); ctx.clip(); dvCell('wall_crack', w.need > 1 ? DEN.n[i] : 1, x, y + hh - 112, 32, 48); ctx.restore(); });
    return dh.apply(this, arguments);
  };
}
window.tDen = { S: DEN, up: denUp }; // tests only
