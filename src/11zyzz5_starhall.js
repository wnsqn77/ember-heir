// ===================== 「무너진 관측대」 (2026-12-26, IDEAS 136차-4) =====================
// A quiet place behind the temple hill of Harven, no fight in it. In the dome hangs a disc of the night sky, broken into three rings. Each of three telescopes turns its own rings by a sixth; when the rings agree the picture is whole,
// turns itself upright, and steps of starlight come down. Three pictures: each telescope moves one ring; one of them two; every one two. The third opens the roof: a terrace under the real sky.
// Nothing can go wrong for good: any state can be turned right again, nobody is timed or hurt. What a telescope moves is lit as soon as one stands at it. The picture to make is carved in the wall.
// New flags only: starTip, starN (pictures made, 0..3), starGaze, chests chest_st1, chest_st2.
const STH = { map: 'starhall', floor: 38, cx: 21.5, cy: 32.9, R: [34, 66, 98], turn: 0.32, slab: [12.2, 33], top: 15, hole: [33, 38], calm: 3, mul: 1.25,
  steps: [[[37, 35], [33, 32], [37, 29]], [[33, 26], [37, 23]], [[33, 20], [35, 17]]],
  P: [
    { name: '화로', start: [1, 4, 2], move: [[0], [1], [2]], s: [[-62, 8], [62, 8], [38, 52], [-38, 52], [0, -78], [-30, -12], [30, -12]], e: [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [4, 6], [5, 6]], say: '화로자리. 불을 지키는 사람들이 가장 먼저 이름 붙인 별이다.' },
    { name: '늑대', start: [3, 1, 0], move: [[0, 1], [1], [2]], s: [[-86, 14], [-46, -14], [-26, -60], [4, -20], [52, -10], [88, 22], [42, 38], [26, 80], [-8, 26], [-30, 74]], e: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 6], [6, 7], [6, 8], [8, 9], [8, 0]], say: '늑대자리. 겨울밤 내내 북쪽 고개를 지키고 앉아 있다.' },
    { name: '두 사람', start: [1, 3, 2], move: [[0, 1], [1, 2], [2, 0]], s: [[-44, -58], [-44, 0], [-66, 62], [-22, 62], [0, -20], [44, -58], [44, 0], [22, 62], [66, 62], [-84, -28], [84, -28]], e: [[0, 1], [1, 2], [1, 3], [1, 4], [4, 6], [5, 6], [6, 7], [6, 8], [1, 9], [6, 10]], two: 1, say: '손을 잡은 두 사람. 한쪽은 붉고 한쪽은 희다. 누가 이름 붙였는지는 적혀 있지 않다.' },
  ], off: [0, 0, 0], ang: [0, 0, 0], done: 0, t: 0, flash: [0, 0, 0], pts: null };
EQUIP.starbead = { slot: 'acc', name: '별지기의 유리알', luk: 4, res: 4, price: 0, uniq: ['3초 동안 숨을 고르면 다음 한 방이 1.25배 세다'] };
defProp('star_scope', 30, 32, (R) => { // a brass telescope on three legs, looking up to the right
  for (let i = 0; i < 9; i++) { R(4 + i * 2, 13 - i, 4, 7, '#94663e'); R(4 + i * 2, 13 - i, 4, 2, '#e6c48e'); R(4 + i * 2, 18 - i, 4, 2, '#6e4630'); } R(20, 2, 5, 10, '#bf9058'); R(20, 2, 5, 2, '#e6c48e'); R(25, 3, 2, 7, '#82b6e2'); R(25, 3, 1, 3, '#fffaf0'); R(2, 15, 3, 5, '#4a2e22');
  R(12, 17, 5, 4, '#6e4630'); R(13, 18, 3, 2, '#ffe070'); for (let i = 0; i < 11; i++) { R(13 - (i >> 1), 21 + i, 2, 1, '#6e4630'); R(15 + (i >> 1), 21 + i, 2, 1, '#94663e'); } R(14, 21, 2, 11, '#4a2e22');
}, { scale: 2 });
MAPS.starhall = {
  name: '무너진 관측대', theme: 'temple', bg: 'temple', music: 'temple', safe: 1, noSwarm: 1, noDecor: 1, dark: 0.22, darkCol: '10,10,30',
  rows: level(46, 44, A => {
    const g = STH.floor, t = STH.top; A.fill(0, t, 45, t + 6, '#'); A.fill(0, t, 1, 43, '#'); A.fill(44, t, 45, 43, '#'); A.fill(0, g, 45, 43, '#'); A.fill(40, 29, 43, 29, '#'); A.fill(26, 23, 30, 23, '#');
    A.put(4, g - 1, 'D'); A.put(8, g - 1, '!'); A.put(16, g - 1, 'A'); A.put(21, g - 1, 'B'); A.put(26, g - 1, 'C'); A.put(42, 28, 'E'); A.put(28, 22, '?'); A.put(20, t - 1, 'F'); A.put(12, t - 1, 'G'); A.put(5, t - 1, 'U');
  }),
  mons: {}, props: [['glamp', 6, 37], ['glamp', 30, 37], ['glamp', 31, 14], ['glamp', 2, 14]],
  legend: { 'D': DOOR('village', 'starIn', { sp: 'D', prop: 'gale_gate' }), 'U': DOOR('village', 'starIn', { sp: 'U', prop: 'gale_gate' }), 'E': CHEST('st1', 'gold', 500), 'F': CHEST('st2', 'starbead'),
    '!': SIGN('「하늘이 세 고리로 깨졌다. 망원경마다 움직이는 고리가 다르다. 벽에 새긴 그림과 같아지면 별이 길을 내준다. — 별지기」'), '?': SIGN('「별을 이은 것은 별이 아니라 사람이다. 불을 지키는 이도, 얼음을 지키는 이도 같은 하늘에 선을 그었다. — 별지기」'),
    'A': OBJ('star_scope', () => sthTurn(0), { id: 'scope1' }), 'B': OBJ('star_scope', () => sthTurn(1), { id: 'scope2' }), 'C': OBJ('star_scope', () => sthTurn(2), { id: 'scope3' }), 'G': OBJ('star_scope', () => sthGaze(), { id: 'gaze' }) },
  onEnter: async () => { if (!P.flags.starTip) { P.flags.starTip = 1; toast('망원경을 돌려 벽의 그림과 같은 별을 만들자', UI.accent); } },
};
NODE_OF.starhall = 'village'; if (MAP_DIFF.village) MAP_DIFF.starhall = MAP_DIFF.village; BIGP_OFF.push('starhall'); HORDE_OFF.push('starhall');
placeObj('village', 28, 10, '⒮', { type: 'door', to: ['starhall', 'D'], sp: 'starIn', prop: 'gale_gate', r: 40, cond: () => P.flags.ember1 });
OUTING.star = { name: '무너진 관측대', on: ['village'], hint: '하르벤 사원 옆에 뒷산으로 오르는 문이 있다. 싸울 일은 없다. 별을 잘 봐라.', done: () => P.flags.chest_st2, door: 'starhall' }; outIds.push('star');
const sthHere = () => World.id === STH.map && World.m && World.hero, sthN = () => Math.min(3, P.flags.starN || 0), sthNow = () => STH.P[Math.min(2, sthN())];
function sthPts(k) { // the picture as points: x, y, ring, star size (0: a point of a line), side
  const Q = STH.P[k]; if (Q.pts) return Q.pts; const L = [], ring = (x, y) => { const r = Math.hypot(x, y); return r < STH.R[0] ? 0 : r < STH.R[1] ? 1 : 2; };
  for (const [a, b] of Q.e) { const [x0, y0] = Q.s[a], [x1, y1] = Q.s[b], n = Math.floor(Math.hypot(x1 - x0, y1 - y0) / 6); for (let i = 1; i < n; i++) { const x = lerp(x0, x1, i / n), y = lerp(y0, y1, i / n); L.push([x, y, ring(x, y), 0, x < 0 ? 0 : 1]); } } Q.s.forEach(([x, y], i) => L.push([x, y, ring(x, y), i % 3 ? 8 : 10, x < 0 ? 0 : 1])); return Q.pts = L;
}
function sthOpen(n, show) { // the steps of the first n pictures stand; after the third the roof is open
  for (let i = 0; i < n; i++) for (const [x, y] of STH.steps[i]) for (const q of [0, 1]) { World.grid[y][x + q] = '='; if (show && i === n - 1) emit((x + q) * TS + 16, y * TS + 8, 8, { cols: ['#fffaf0', '#ffe070', '#c4e8ff'], smin: 20, smax: 90, grav: 0, size: 4, lmin: 0.5, lmax: 1.1, layer: 1 }); }
  if (n >= 3) for (let y = STH.top; y < STH.top + 7; y++) for (let x = STH.hole[0]; x <= STH.hole[1]; x++) { if (World.grid[y][x] === '#') World.grid[y][x] = '.'; if (show) emit(x * TS + 16, y * TS + 16, 3, { cols: ['#d4cede', '#9a90aa', '#6e6284'], smin: 40, smax: 160, grav: 700, size: 8, lmax: 0.9, layer: 1 }); }
}
function sthSet() { const Q = sthNow(); STH.off = sthN() >= 3 ? [0, 0, 0] : [...Q.start]; STH.ang = [...STH.off]; STH.done = 0; STH.t = 0; }
const sthFree = () => !STH.done && STH.ang.every((a, i) => Math.abs(a - STH.off[i]) < 0.12);
function sthTurn(k) {
  if (sthN() >= 3) return say('', '별은 모두 이어졌다. 지붕 위에서 진짜 하늘을 볼 수 있다.'); if (!sthFree()) return; const Q = sthNow(); for (const r of Q.move[k]) { STH.off[r]++; STH.flash[r] = 0.5; } STH.turns = (STH.turns || 0) + 1;
  Snd.tone(196 + 30 * k, 0.09, 'triangle', 0.09); Snd.noise(0.16, 0.05, 900); Snd.tone(392 + 60 * k, 0.12, 'triangle', 0.05, 0.12);
}
const sthWhole = () => STH.off.every(v => (v - STH.off[0]) % 6 === 0);
function sthStep(dt) {
  for (let i = 0; i < 3; i++) { STH.flash[i] = Math.max(0, STH.flash[i] - dt); const d = STH.off[i] - STH.ang[i]; STH.ang[i] += Math.sign(d) * Math.min(Math.abs(d), dt / STH.turn); }
  if (!STH.done && sthN() < 3 && sthFree() && sthWhole()) { STH.done = 1; STH.t = 0; const q = ((STH.off[0] % 6) + 6) % 6, up = q > 3 ? 6 - q : -q; for (let i = 0; i < 3; i++) { STH.ang[i] = q; STH.off[i] = q + up; } [523, 659, 784, 1047].forEach((f, i) => Snd.tone(f, 0.35, 'triangle', 0.07, i * 0.13)); } // whole: it turns itself upright
  if (STH.done) { STH.t += dt; if (STH.done === 1 && STH.t > 1.5) { STH.done = 2; const Q = sthNow(), n = P.flags.starN = sthN() + 1; sthOpen(n, 1); Snd.sfx('learn'); if (n >= 3) { Snd.sfx('quake'); shake(5); } toast(`${Q.name}자리를 이었다${n >= 3 ? '. 지붕이 열렸다' : '. 별의 계단이 내려왔다'}`, UI.accent); STH.last = n - 1; say('', Q.say).then(() => { STH.done = 3; STH.t = 0; }); }
    if (STH.done === 3 && STH.t > 0.8) sthSet(); }
}
async function sthGaze() {
  await say('', '망원경에 눈을 댄다. 화로와 늑대, 그리고 손을 잡은 두 사람이 진짜 하늘에 떠 있다.');
  if (!isKael() && P.flags.igni && !P.flags.starGaze) { await say('이그니', '우와. 불이 저렇게 많아.'); await say('리안', '별이야.'); await say('이그니', '멀리 있는 불이잖아.'); await say('리안', '…그러네. 다들 저 멀리서 꺼뜨리지 않고 있네.'); }
  P.flags.starGaze = 1; const s = stats(); P.hp = s.hp; P.mp = s.mp; Snd.sfx('heal'); toast('마음이 가라앉았다. HP와 MP가 모두 찼다', UI.accent);
}
// ---- drawing ----
function sthPic(k, X, Y, ang, sc, o = {}) { // ang: sixths for each ring
  const c = [0, 1, 2].map(i => { const a = ang[i] * Math.PI / 3; return [Math.cos(a), Math.sin(a)]; }), two = STH.P[k].two && o.lit;
  for (const [x, y, r, s, side] of sthPts(k)) { const px = X + (x * c[r][0] - y * c[r][1]) * sc, py = Y + (x * c[r][1] + y * c[r][0]) * sc, col = o.col || (o.lit ? (two ? (side ? '#c4e8ff' : '#ffa630') : '#ffe070') : '#82b6e2');
    if (!s) { const q = sc < 0.6 ? 2 : 4; pxRect(R2(px) - q / 2, R2(py) - q / 2, q, q, o.col || (o.lit ? col : '#4a7eb6')); continue; }
    if (sc < 0.6) { pxRect(R2(px) - 4, R2(py) - 2, 8, 4, o.star || col); pxRect(R2(px) - 2, R2(py) - 4, 4, 8, o.star || col); continue; } const tw = Math.floor(gameTime * 3 + x) % 4 === 0 ? 2 : 0, q = s + tw, sx = R2(px), sy = R2(py); pxRect(sx - q / 2, sy - 2, q, 4, col); pxRect(sx - 2, sy - q / 2, 4, q, col); pxRect(sx - 2, sy - 2, 4, 4, '#fffaf0'); }
}
function sthDisc(cx, cy) {
  const X = R2(STH.cx * TS - cx), Y = R2(STH.cy * TS - cy), R = STH.R[2] + 6; for (let y = -R; y < R; y += 4) { const w = R2(Math.sqrt(R * R - (y + 2) * (y + 2)) / 2) * 2; pxRect(X - w - 4, Y + y, w * 2 + 8, 4, '#2a1a18'); pxRect(X - w, Y + y, w * 2, 4, '#121c38'); }
  for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 10 + (i * 37) % 86; pxRect(R2(X + Math.cos(a) * r), R2(Y + Math.sin(a) * r), 2, 2, (i + Math.floor(gameTime * 2)) % 7 ? '#2e5284' : '#6e6284'); } // dust of the night
  const e = !World.busy && World.nearEnt(), k = e && /^scope[123]$/.test(e.id) ? +e.id[5] - 1 : -1, on = k >= 0 && sthN() < 3 && !STH.done ? sthNow().move[k] : []; if (on.length) { const x0 = e.x - cx + 18, y0 = e.y - cy - 58; for (let i = 1; i < 8; i++) pxRect(R2(lerp(x0, X, i / 9)), R2(lerp(y0, Y + 60, i / 9)), 2, 2, '#e6c48e'); }
  if (IMG.star_disc) cellS('star_disc', 0, X - 104, Y - 104, 2);
  STH.R.forEach((r, i) => { if (i === 2 && IMG.star_disc && !(STH.flash[2] > 0 || on.includes(2))) return; const lit = STH.flash[i] > 0, near = on.includes(i), n = Math.round(r * 0.9), col = lit ? '#ffe070' : near ? '#bf9058' : '#4a2e22'; for (let j = 0; j < n; j++) { const a = j / n * Math.PI * 2 + STH.ang[i] * Math.PI / 3; pxRect(R2(X + Math.cos(a) * r) - 2, R2(Y + Math.sin(a) * r) - 2, 4, 4, j % 6 === 0 && (lit || near) ? '#fffaf0' : col); } });
  const whole = STH.done > 0 || sthN() >= 3; sthPic(STH.done >= 2 ? STH.last : Math.min(2, sthN()), X, Y, STH.ang, 1, { lit: whole });
  if (sthN() < 3 || STH.done) { const sx = R2(STH.slab[0] * TS - cx), sy = R2(STH.slab[1] * TS - cy); if (IMG.star_slab) cellS('star_slab', 0, sx - 62, sy - 62, 2); else { pxRect(sx - 62, sy - 62, 124, 124, '#2a1a18'); pxRect(sx - 60, sy - 60, 120, 120, '#6e6284'); pxRect(sx - 60, sy - 60, 120, 4, '#9a90aa'); pxRect(sx - 60, sy + 56, 120, 4, '#342a48'); pxRect(sx - 54, sy - 54, 108, 108, '#1e1830'); } sthPic(STH.done >= 2 ? STH.last : sthN(), sx, sy, [0, 0, 0], 0.58, { col: '#d4cede', star: '#ffe070' }); } // the carving
}
function sthSky(cx, cy) { // over the roof: the real night, far away
  const yb = Math.min(H, STH.top * TS - cy); if (yb <= 0) return; pxRect(0, 0, W, yb, '#121c38'); [[-96, 4], [-84, 6], [-72, 8], [-60, 12]].forEach(([q, k]) => pxRect(0, yb + q, W, k, '#1e3458')); pxRect(0, yb - 46, W, 46, '#1e3458');
  const ox = -cx * 0.15; for (let i = 0; i < 130; i++) { const x = (((i * 197 + ox) % W) + W) % W, y = yb - 60 - (i * 89) % 420; if (y > 0) { const b = (i + Math.floor(gameTime * 1.5)) % 9; pxRect(R2(x), R2(y), b === 0 ? 4 : 2, b === 0 ? 4 : 2, i % 5 ? '#4a7eb6' : '#c4e8ff'); } }
  const dx = 17 * TS - cx * 0.9 - 110; sthPic(0, dx - 210, yb - 170, [0, 0, 0], 0.62, { lit: 1 }); sthPic(2, dx, yb - 186, [0, 0, 0], 0.72, { lit: 1 }); sthPic(1, dx + 220, yb - 166, [0, 0, 0], 0.62, { lit: 1 });
  for (let x = -((cx * 0.3) % 16) - 16, i = Math.floor(cx * 0.3 / 16); x < W; x += 16, i++) { const q = R2((Math.sin(i * 0.31) + Math.sin(i * 0.13 + 2) * 1.4 + 2.6) * 9) * 2; pxRect(R2(x), yb - q, 16, q, '#1e1830'); }
}
{
  const ct = camZoomTarget; camZoomTarget = function (W0) { // the whole disc, the carving and the three telescopes in one view; the terrace with its sky
    const T = ct.apply(this, arguments), h = W0.hero; if (W0.id !== STH.map || !h) return T; const z = Math.min(camBase(W0), 1.5), c = (h.x + 11) / TS, fy = (h.y + h.h) / TS, talk = camTalking() ? 60 : 0;
    if (fy <= STH.top + 0.5) return { z, wx: h.x + 11, wy: STH.top * TS - 150 + talk }; if (fy > 34 && c > 9 && c < 31) return { z, wx: 18.7 * TS, wy: STH.floor * TS - 170 + talk }; return T;
  };
  const ld = World.load; World.load = function () { const r = ld.apply(this, arguments); if (sthHere()) { sthOpen(sthN()); sthSet(); } return r; };
  const up = World.update; World.update = function (dt) { const r = up.apply(this, arguments); if (sthHere()) sthStep(dt); return r; };
  const bg = drawBG; drawBG = function (m, cx, cy) { const r = bg.apply(this, arguments); if (World.id === STH.map) sthSky(cx, cy); return r; }; // before the lamps, which stand under this sky
  const dh = drawHits; drawHits = function (cx, cy, back) { if (back && sthHere()) sthDisc(cx, cy); return dh.apply(this, arguments); };
  let calm = 0; const dg = dmgMon; dmgMon = function (m, o) { // the glass bead: a breath held, then one harder blow
    if (P.eq.acc !== 'starbead' || !m || !m.alive || !o || o.dot || o.prop) return dg.apply(this, arguments); const ready = gameTime - calm > STH.calm; if (!ready) { calm = gameTime; return dg.apply(this, arguments); }
    const q = Object.assign({}, o); if (q.fixed) q.fixed *= STH.mul; else q.pw = (q.pw || 1) * STH.mul; const r = dg.call(this, m, q); if (r > 0) { calm = gameTime; emit(m.x + m.w / 2, m.y + m.h / 2, 8, { cols: ['#fffaf0', '#ffe070', '#c4e8ff'], smin: 40, smax: 130, size: 4, lmax: 0.5, layer: 1 }); } return r;
  };
  const dr = drawHits; drawHits = function (cx, cy, back) { const h = World.hero; if (!back && h && !h.dead && P.eq.acc === 'starbead' && gameTime - calm > STH.calm && !World.m.safe) { const a = gameTime * 2, x = R2(heroCX() - cx + Math.cos(a) * 24), y = R2(h.y - cy + 4 + Math.sin(a) * 6); pxRect(x - 3, y - 1, 6, 2, '#ffe070'); pxRect(x - 1, y - 3, 2, 6, '#ffe070'); pxRect(x - 1, y - 1, 2, 2, '#fffaf0'); } return dr.apply(this, arguments); };
}
window.tStar = { S: STH, n: () => sthN(), turn: k => sthTurn(k), free: () => sthFree(), whole: () => sthWhole(), now: () => sthNow() }; // tests only
