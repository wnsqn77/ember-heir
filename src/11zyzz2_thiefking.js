// ===================== 「들쥐 굴 털기」 and 「들쥐 대장」 (2026-12-26, IDEAS 134차-1, 3) =====================
// Where a thief dug itself in with gold, a heap of earth stays (up to three on a map, kept in the save). A plunge or anything else that beats the ground beside it brings all of that gold up again.
// After every tenth thief caught, the next one is their king: twice as big, with a full sack. It runs from wall to wall, stops for breath at each turn, and every blow shakes gold out of the sack. Lost, it buries what is left and comes again.
// The first king caught gives the drawstring of its sack (coins close by roll to the hero). New save field: P.thfHoles { map: [[x, y, gold]] }. New flags: thfHoleTip, thfKings (kings answered for), thfKingTip, thfCord.
const THK = { every: 10, hp: 16, run: 190, most: 3, turns: 3, rest: 0.9, time: 22, base: 120, per: 16, shake: 0.05, gap: 0.3, near: 46, pull: 190, keep: 3 };
EQUIP.ratcord = { slot: 'acc', name: '쥐 대장의 주머니끈', luk: 6, price: 0, uniq: ['가까이 떨어진 금화가 발밑으로 굴러온다'] };
for (const [id, name] of [['coinrat', '들쥐 대장'], ['coinrabbit', '눈토끼 대장']]) { const b = ENEMIES[id], k = id + 'king'; ENEMIES[k] = Object.assign({}, b, { name, exp: 60, sp: Object.assign({}, b.sp, { ds: BODY_K * 2, fps: 9, box: [110, 68] }) }); HORDE_NO[k] = 1; }
const thkDue = () => Math.floor((P.flags.thfN || 0) / THK.every) > (P.flags.thfKings || 0);
// ---- the heaps ----
const thfHoles = () => ((P.thfHoles || {})[World.id] || []);
thfBury = function (m) {
  const A0 = P.thfHoles = P.thfHoles || {}, L = A0[World.id] = A0[World.id] || [], x = R2(m.x + m.w / 2), y = m.thf.row * TS, o = L.find(q => q[1] === y && Math.abs(q[0] - x) < 70);
  if (o) o[2] += m.thf.g; else { L.push([x, y, m.thf.g]); if (L.length > THK.keep) { const q = L.shift(); L[0][2] += q[2]; } }
  if (!P.flags.thfHoleTip) { P.flags.thfHoleTip = 1; toast(`들쥐가 파고든 흙더미: 그 위에서 높이 뛰어 ${keyName('down')} + 공격`, UI.accent); }
};
function thfDig(x, y, r) { // the ground is beaten at x, y
  const L = thfHoles(); for (const q of L.filter(q => Math.abs(q[1] - y) < 12 && Math.abs(q[0] - x) < THK.near + r * 0.3)) {
    L.splice(L.indexOf(q), 1); const n = clamp(Math.ceil(q[2] / 25), 1, 8); let g = q[2]; for (let i = 0; i < n; i++) { const v = i === n - 1 ? g : Math.floor(q[2] / n); g -= v; dropGold(q[0] + rnd(-16, 16), q[1] - 24, v); }
    Snd.sfx('coin'); floatW(q[0], q[1] - 70, `되찾은 금화 ${q[2]} G`, '#ffe070', 24); emit(q[0], q[1], 26, { cols: ['#94663e', '#6e4630', '#bf9058', '#ffe070'], ang: -Math.PI / 2, spread: 1, smin: 90, smax: 280, grav: 700, size: 6, lmax: 0.8, layer: 1 });
  }
}
{
  const sl = slamLand; slamLand = function (h) { const r = sl.apply(this, arguments); thfDig(heroCX(), h.y + h.h, SLM.last.r); return r; };
  const gb = groundBlow; groundBlow = function (x, y) { thfDig(x, y, 60); return gb.apply(this, arguments); };
  const qk = A.quake; A.quake = function () { const h = World.hero, r = qk.apply(this, arguments); if (h) thfDig(heroCX(), h.y + h.h, 200); return r; };
  const dh = drawHits; drawHits = function (cx, cy, back) {
    if (!back && World.hero) for (const [wx, wy] of thfHoles()) { const X = R2(wx - cx), Y = R2(wy - cy); if (X < -60 || X > W + 60 || Y < -20 || Y > VIEW_H + 40) continue;
      if (IMG.dig_hole) cellF('dig_hole', 2, X, Y + 2, 2); else {
      for (const [a, y, w] of [[-26, -6, 52], [-20, -12, 38], [-10, -16, 20]]) pxRect(X + a, Y + y, w, -y, '#2a1a18'); for (const [a, y, w, k] of [[-24, -4, 48, 4], [-18, -10, 34, 6], [-8, -14, 16, 4]]) pxRect(X + a, Y + y, w, k, '#6e4630');
      pxRect(X - 18, Y - 10, 10, 2, '#94663e'); pxRect(X - 8, Y - 14, 8, 2, '#94663e'); pxRect(X + 6, Y - 6, 6, 2, '#4a2e22'); pxRect(X - 14, Y - 4, 6, 2, '#4a2e22'); } pxRect(X + 2, Y - 12, 6, 6, '#ffa630'); pxRect(X + 2, Y - 12, 4, 4, '#ffe070');
      if (Math.floor(gameTime * 3 + wx) % 3 === 0) { pxRect(X + 4, Y - 20, 2, 14, '#fffaf0'); pxRect(X - 2, Y - 14, 14, 2, '#fffaf0'); } }
    return dh.apply(this, arguments);
  };
}
// ---- the king ----
function thkCrown(m) { // the thief that has just come out is the king instead
  const T = m.thf, id = m.id + 'king', x = m.x + m.w / 2, y = m.y + m.h; World.mons = World.mons.filter(o => o !== m); const k = spawnMon(id, x, y, { respawn: false }); k.elite = null; k.packed = 1; k.noTouch = true; k.hp = k.max = R2(m.max / THF.hits * THK.hp);
  k.thf = Object.assign({}, T, { king: 1, g: THK.base + P.lv * THK.per, took: 0, n: THF.most - THK.most, turn: 0, all: 0, hit: -9 }); k.thf.g0 = k.thf.g; Snd.sfx('roar'); shake(4); thfDust(k, 26);
  if (!P.flags.thfKingTip) { P.flags.thfKingTip = 1; toast('들쥐 대장이다! 때릴 때마다 금화를 흘린다', UI.accent); } else toast(`${k.d.name}이 나타났다`, UI.accent); return k;
}
function thkSack(m, cx, cy, sink) { // a round sack of 4-pixel blocks, slacker as the gold runs out; coins look out of its mouth
  const T = m.thf, k = T.g / T.g0, R = 5 + R2(k * 4), f = m.face, bob = Math.abs(m.vx) > 8 && Math.floor(m.t * 9) % 2 ? -4 : 0, X = R2(m.x + m.w / 2 - cx - f * 16), Y = R2(m.y - cy + 16 + sink) + bob, H = R2(R * 1.7), row = (i, g) => { const u = (i + 0.5) / H * 2 - 1, w = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(u), u > 0 ? 3 : 2))) * R; return Math.max(1, R2(w)) + g; };
  if (IMG.king_sack) return cellF('king_sack', k > 0.75 ? 0 : k > 0.4 ? 1 : k > 0.1 ? 2 : 3, X, Y + 4, 1.5, f < 0);
  for (let i = -1; i <= H; i++) { const w = row(clamp(i, 0, H - 1), i < 0 || i === H ? 0 : 1) * 4; pxRect(X - w, Y - (H - i) * 4, w * 2, 4, '#2a1a18'); }
  for (let i = 0; i < H; i++) { const w = row(i, 0) * 4, y = Y - (H - i) * 4; pxRect(X - w, y, w * 2, 4, '#94663e'); pxRect(X + (f > 0 ? -w : w - 8), y, 8, 4, '#6e4630'); if (i > 0 && i < H * 0.6) pxRect(X + (f > 0 ? w - 12 : -w + 4), y, 8, 4, '#bf9058'); }
  const t = Y - H * 4; pxRect(X - 14, t - 12, 28, 12, '#2a1a18'); pxRect(X - 10, t - 12, 20, 8, '#94663e'); pxRect(X - 12, t - 4, 24, 4, '#c63a34'); pxRect(X + f * 10 - 2, t, 4, 8, '#8e2230');
  if (k > 0.3) for (const [a, b] of [[-10, -18], [2, -20], [-4, -24]]) { pxRect(X + a - 2, t + b - 2, 12, 10, '#2a1a18'); pxRect(X + a, t + b, 8, 8, '#ffa630'); pxRect(X + a, t + b, 6, 4, '#ffe070'); }
  const py = Y - R2(H * 0.45) * 4; pxRect(X - 6, py - 6, 12, 12, '#6e4630'); pxRect(X - 4, py - 4, 8, 8, '#ffa630'); pxRect(X - 4, py - 4, 4, 4, '#ffe070'); if (Math.floor(gameTime * 4) % 2) { pxRect(X - 1, py - 12, 2, 24, '#fffaf0'); pxRect(X - 12, py - 1, 24, 2, '#fffaf0'); }
}
{
  const tc = thfComes; thfComes = function () { const m = tc.apply(this, arguments); return m && thkDue() ? thkCrown(m) : m; };
  const st = thfStep; thfStep = function (m, dt) {
    const T = m.thf; if (!T.king) return st.apply(this, arguments); T.all += dt; const h = World.hero, dh = heroCX() - m.x - m.w / 2;
    if (T.st === 'go' && Math.abs(dh) < THF.brave && Math.abs(h.y + h.h - m.y - m.h) < 120) { T.st = 'run'; T.t = 0; }
    if (T.st !== 'run' && T.st !== 'puff') { if (T.st === 'dig' && T.all < THK.time && !T.last) { T.st = 'run'; T.t = 0; } else return st.apply(this, arguments); }
    m.vx = 0; T.t += dt; if (m.stun > 0) return; T.dir = T.dir || -Math.sign(dh) || 1;
    if (T.st === 'run') { if (T.all > THK.time) { T.last = 1; T.st = 'dig'; T.t = -0.7; return; } if (!thfMove(m, T.dir, THK.run, dt) || T.t > 6) { T.turn++; T.st = 'puff'; T.t = 0; } else if (Math.random() < dt * 12) thfDust(m, 1); return; }
    if (Math.random() < dt * 5) emit(m.x + m.w / 2 + m.face * 46, m.y + 20, 1, { cols: ['#d4cede', '#9a90aa'], ang: -Math.PI / 2, spread: 0.6, smin: 20, smax: 50, size: 6, lmax: 0.6, layer: 1 });
    if (T.t > THK.rest) { if (T.turn > THK.turns) { T.last = 1; T.st = 'dig'; T.t = -0.7; } else { T.dir = -T.dir; T.st = 'run'; T.t = 0; } }
  };
  const dm = dmgMon; dmgMon = function (m) {
    const T = m && m.thf, r = dm.apply(this, arguments); if (!T || !T.king || !m.alive || !(r > 0) || T.g <= 0 || gameTime - T.hit < THK.gap) return r; T.hit = gameTime; const v = Math.min(T.g, Math.ceil(T.g0 * THK.shake)); T.g -= v; dropGold(m.x + m.w / 2, m.y, v); return r;
  };
  const km = killMon; killMon = function (m) {
    const T = m && m.alive && m.thf, r = km.apply(this, arguments); if (!T || m.alive) return r;
    if (!T.king) { const n = P.flags.thfN; if (n % THK.every === 0) toast('들쥐 굴이 술렁인다. 다음에는 대장이 나온다', UI.accent); else floatW(m.x + m.w / 2, m.y - 58, `${n % THK.every} / ${THK.every}`, '#d4cede', 20); return r; }
    const n = 6, g = Math.max(n, T.g + 40 + P.lv * 4), x = m.x + m.w / 2; P.flags.thfKings = Math.floor((P.flags.thfN || 0) / THK.every); for (let i = 0; i < n; i++) dropGold(x + rnd(-30, 30), m.y + 10, i ? Math.floor(g / n) : g - Math.floor(g / n) * (n - 1));
    Snd.sfx('learn'); shake(6); emit(x, m.y + 20, 40, { cols: ['#ffe070', '#ffa630', '#fffaf0', '#94663e'], ang: -Math.PI / 2, spread: 1.2, smin: 90, smax: 320, grav: 600, size: 6, lmax: 0.9, layer: 1 });
    if (!P.flags.thfCord) { P.flags.thfCord = 1; give('ratcord', 1, true); toast(`${itemName('ratcord')}을 얻었다. 장비 창에서 낄 수 있다`, UI.accent); } else floatW(x, m.y - 30, '주머니가 터졌다!', '#ffe070', 24); return r;
  };
  const du = dropsUpdate; dropsUpdate = function (dt) { // the drawstring
    const h = World.hero; if (P.eq.acc === 'ratcord' && h && !h.dead) for (const d of World.drops) { const dx = heroCX() - d.x - 7; if (d.kind === 'gold' && d.onGround && d.t > 0.5 && Math.abs(dx) < THK.pull && Math.abs(d.y - h.y - h.h + 14) < 80) d.vx = Math.sign(dx) * 260; }
    return du.apply(this, arguments);
  };
}
window.tThk = { S: THK, due: () => thkDue(), holes: () => thfHoles(), dig: (x, y, r) => thfDig(x, y, r) }; // tests only
