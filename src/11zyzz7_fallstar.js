// ===================== 「별이 가리키는 곳」 (2026-12-26, IDEAS 138차-1) =====================
// Once a day the telescope on the roof of the star hall (11zyzz5) shows a star falling on one of the hunting maps he knows, and roughly where. There, star dust drifts from him towards it and it rings quicker the nearer he is.
// Three blows break its crust; the splinter inside becomes a star of a fourth picture in the sky over the terrace: twelve of them, the last two are its eyes. A star not found lies there until he looks again on another day.
// Every place in the table can be walked to (worked out over the tiles, checked again by the test) and is far from the places on Tom's map that something shuts.
// New save fields: P.star { d, id, x, y, got }, P.starPc (splinters). New flags: fstTip, fstEnd.
const FST = { need: 12, blows: 3, ring: 760, t: 0, chT: 0, fall: 0, last: 0, S: null, M: [], fifth: 5, pay: () => 250 + P.lv * 20,
  at: { plains: [[34, 5], [39, 30], [58, 18], [75, 11], [85, 28], [112, 6], [122, 29]], forest: [[26, 5], [40, 23], [61, 3], [78, 36], [99, 11], [146, 14]], ashpath: [[23, 5], [44, 8], [56, 4], [59, 22]], mines1: [[25, 23], [27, 39], [30, 6], [49, 38], [50, 20], [64, 32], [82, 43]],
    mines2: [[16, 37], [18, 22], [44, 22], [54, 32], [66, 25], [73, 38]], snow1: [[24, 26], [41, 6], [50, 36], [84, 29], [91, 5], [124, 10]], snow2: [[15, 23], [17, 40], [27, 7], [38, 21], [48, 36], [59, 4], [75, 40]], citadel1: [[31, 10], [36, 30], [59, 6], [65, 35], [91, 23], [126, 14]], citadel2: [[15, 5], [23, 22], [31, 45], [51, 32], [61, 45], [67, 14]] },
  pic: [[0, -70], [16, -44], [36, -20], [42, 10], [32, 38], [8, 54], [-16, 52], [-38, 34], [-42, 6], [-26, -22], [-12, 16], [12, 16]], ringOf: 10 };
const fstN = () => P.starPc || 0, fstOn = () => P.star && !P.star.got ? P.star : null, fstAt = n => { const S = fstOn(); return !!S && nodeOf(S.id) === n; };
function fstWhere(S) { const m = MAPS[S.id], w = m.rows[0].length, h = m.rows.length, a = S.x / w, b = S.y / h; return `「${m.name}」 ${a < 0.36 ? '서쪽' : a > 0.64 ? '동쪽' : '가운데'} ${b < 0.34 ? '위' : b > 0.62 ? '아래' : '중간 높이'}`; }
function fstNew() { // a star for today, or null when today's has fallen already
  const d = todDay(), old = P.star; if (old && old.d === d) return null; let L = Object.keys(FST.at).filter(id => MAPS[id] && nodeSeen(id)); if (L.length > 1 && old) L = L.filter(id => id !== old.id); if (!L.length) return null;
  const id = L[Math.floor(Math.random() * L.length)], q = FST.at[id][Math.floor(Math.random() * FST.at[id].length)]; return P.star = { d, id, x: q[0], y: q[1], got: 0 };
}
sthGaze = (g => async function () {
  const n = fstN(), S = fstNew(); if (S) { FST.fall = 1.6; Snd.tone(1568, 0.5, 'triangle', 0.05, 0, null, 392); Snd.tone(2093, 0.3, 'triangle', 0.03, 0.05, null, 523); } await g.apply(this, arguments);
  if (S) { await say('', `그때 별 하나가 꼬리를 끌며 떨어졌다. ${fstWhere(S)}쯤이다.`); toast('떨어진 별을 찾아보자. 별 가루가 길을 알려 준다', UI.accent); }
  else if (fstOn()) await say('', `떨어진 별은 아직 ${fstWhere(P.star)}쯤에 있다.`); else await say('', n >= FST.need ? '작은 불꽃 자리가 눈을 뜨고 이쪽을 내려다본다. 오늘 떨어질 별은 더 없다.' : '오늘 떨어질 별은 더 없다. 내일 밤에 다시 보자.');
  if (n >= FST.need && !P.flags.fstEnd) { P.flags.fstEnd = 1; if (!isKael() && P.flags.igni) { await say('이그니', '저거… 나야?'); await say('리안', '눈이 똑같네.'); await say('이그니', '나 하늘에 있어! 리안, 나 하늘에 있어!'); await say('리안', '여기도 있잖아. 둘 다 있으면 되지.'); } P.gold += 2000; Snd.sfx('coin'); toast('작은 불꽃 자리를 다 이었다 +2000G', UI.accent); }
})(sthGaze);
function fstLay() { // put it on the ground of this map
  FST.S = null; const S = fstOn(); if (!S || S.id !== World.id || !World.hero || P.young || P.tale) return; let q = [S.x, S.y]; if (!thfFirm(...q)) q = FST.at[S.id].find(p => thfFirm(...p)); if (!q) return; S.x = q[0]; S.y = q[1];
  FST.S = { x: q[0] * TS + 16, y: q[1] * TS, n: 0, z: 0, vz: 0, hit: 0 }; FST.t = FST.chT = 0; toast(`떨어진 별: ${fstWhere(S).split('」 ')[1]}. 별 가루를 따라가자`, UI.accent);
}
const fstGlit = (x, y, n, v) => emit(x, y, n, { cols: ['#fffaf0', '#ffe070', '#c4e8ff'], smin: 30, smax: v, grav: 120, size: 5, lmin: 0.4, lmax: 1, layer: 1 });
function fstBlow(s) {
  s.n++; s.vz = -230; s.hit = 0.15; fstGlit(s.x, s.y - 20, 12, 200); Snd.tone(784 + s.n * 196, 0.25, 'triangle', 0.08); Snd.noise(0.08, 0.05, 2200); if (s.n < FST.blows) { floatW(s.x, s.y - 70, `껍질에 금이 갔다 ${s.n}/${FST.blows}`, '#c4e8ff', 20); return; }
  FST.S = null; P.star.got = 1; const n = P.starPc = fstN() + 1, g = FST.pay(); P.gold += g; shake(4); fstGlit(s.x, s.y - 24, 50, 340); [784, 988, 1175, 1568].forEach((f, i) => Snd.tone(f, 0.35, 'triangle', 0.07, i * 0.09)); Snd.sfx('coin');
  floatW(s.x, s.y - 80, '별 조각!', '#ffe070', 24); toast(n <= FST.need ? `별 조각 ${n}/${FST.need} +${g}G` : `별 조각 +${g}G`, UI.accent); if (n === 1) toast('관측대 지붕 위 하늘에 별이 하나 켜졌다', UI.accent); else if (n === FST.need) toast('마지막 별이 켜졌다. 관측대에 가 보자', UI.accent);
  if (n % FST.fifth === 0) { addItem('elixir', 1); toast(`${n}번째 별 조각: ${itemName('elixir')}`, UI.accent); }
}
function fstStep(dt) {
  const s = FST.S, h = World.hero; if (!s || h.dead) return; s.hit = Math.max(0, s.hit - dt); if (s.vz || s.z) { s.vz += 900 * dt; s.z += s.vz * dt; if (s.z > 0) { s.z = 0; s.vz = 0; } }
  for (const o of World.hits) { if (o.dead || o.noDmg || (o.delay && o.t < o.delay) || o.fstS === s.n + 1 || o.fstD) continue; if (ov(cbox(o), { x: s.x - 22, y: s.y - 54, w: 44, h: 54 })) { o.fstD = 1; if (gameTime - (s.at || -9) < 0.18) continue; s.at = gameTime; fstBlow(s); if (!FST.S) return; } }
  const dx = s.x - heroCX(), dy = s.y - 20 - (h.y + 32), d = Math.hypot(dx, dy); if ((FST.t -= dt) <= 0 && d > 120) { FST.t = d < FST.ring ? 0.45 : 0.8; const a = Math.atan2(dy, dx); FST.M.push({ x: heroCX() + Math.cos(a) * 26, y: h.y + 24 + Math.sin(a) * 26 + rnd(-10, 10), a, t: 0 }); }
  for (const m of FST.M) { m.t += dt; const v = 60 + m.t * 260; m.x += Math.cos(m.a) * v * dt; m.y += Math.sin(m.a) * v * dt; } FST.M = FST.M.filter(m => m.t < 1);
  if ((FST.chT -= dt) <= 0 && d < FST.ring) { FST.chT = 0.5 + d / FST.ring * 1.4; Snd.tone(1318, 0.22, 'triangle', 0.02 + 0.03 * (1 - d / FST.ring)); if (d < 240 && !P.flags.fstTip) { P.flags.fstTip = 1; toast('떨어진 별이다. 세 번 쳐서 껍질을 깨자', UI.accent); } }
}
function fstDust(cx, cy) { // darts of star dust with a tail and a dark edge: to be seen by day and in caves
  if (IMG.star_dust) { for (const m of FST.M) { ctx.save(); ctx.translate(R2(m.x - cx), R2(m.y - cy)); ctx.rotate(m.a); ctx.drawImage(IMG.star_dust, Math.min(2, Math.floor(m.t * 3)) * 14, 0, 14, 8, -20, -8, 28, 16); ctx.restore(); } return; }
  for (const m of FST.M) for (const p of [1, 0]) for (let i = 4; i >= 0; i--) { const q = [8, 6, 6, 4, 4][i], x = R2(m.x - Math.cos(m.a) * i * (3 + m.t * 7) - cx), y = R2(m.y - Math.sin(m.a) * i * (3 + m.t * 7) - cy); if (m.t > 0.75 && i % 2) continue; if (p) pxRect(x - q / 2 - 2, y - q / 2 - 2, q + 4, q + 4, '#1e1830'); else pxRect(x - q / 2, y - q / 2, q, q, i === 0 ? '#fffaf0' : i < 3 ? '#ffe070' : '#ffa630'); }
}
function fstDraw(cx, cy) {
  const s = FST.S; if (!s) return; const X = R2(s.x - cx), Y = R2(s.y - cy), k = Math.floor(gameTime * 4); if (X < -80 || X > W + 80) return;
  for (let i = 0; i < 14; i++) if ((i * 5 + k) % 4) pxRect(X - 1 + ((i * 7 + k) % 5 - 2) * 4, Y - 60 - i * 18, 2, 10, i % 3 ? '#82b6e2' : '#fffaf0'); // light going up from it: seen from below and from afar
  if (IMG.fallen_star) { cellS('star_dent', 0, X - 32, Y - 8, 2); let c = animFrame('fallen_star', Math.min(2, s.n), null); if (s.hit > 0) c = whiteOf(c); ctx.drawImage(c, X - 26, Y - 56 + R2(s.z), 52, 52); return; }
  pxRect(X - 28, Y - 4, 56, 4, '#1e1830'); pxRect(X - 22, Y - 6, 14, 2, '#4e4264'); pxRect(X + 8, Y - 6, 14, 2, '#4e4264'); pxRect(X - 26, Y - 6, 4, 2, '#6e6284'); pxRect(X + 22, Y - 6, 4, 2, '#6e6284'); // the dent
  const y = Y - 26 + R2(s.z), hot = s.hit > 0; const rows = [[2, 2], [2, 4], [2, 6], [2, 18], [2, 16], [2, 12], [2, 10], [2, 10], [2, 12], [2, 14]]; let q = y - 20; // a five-pointed star in a crust
  for (const [h, w] of rows) { pxRect(X - w - 2, q, w * 2 + 4, h * 2, '#0d0a14'); q += h * 2; } q = y - 20; rows.forEach(([h, w], i) => { pxRect(X - w, q, w * 2, h * 2, hot ? '#fffaf0' : i < 4 ? '#ffe070' : '#ffa630'); if (!hot) pxRect(X - w, q, Math.max(2, (w >> 2) * 2), h * 2, '#fffaf0'); if (i > 6) pxRect(X - (i - 6) * 2, q, (i - 6) * 4, h * 2, '#0d0a14'); q += h * 2; });
  if (!hot) { const c = '#6e4630'; [[-14, -10, 10, 6], [4, -14, 6, 6], [6, -4, 8, 6], [-8, 2, 8, 6], [-4, -16, 6, 4], [-16, -14, 6, 4]].slice(s.n * 2).forEach(([a, b, w, h]) => { pxRect(X + a, y + b, w, h, c); pxRect(X + a, y + b, w, 2, '#94663e'); }); } // crust, less after each blow
}
function fstSky(X, Y, sc) { // the fourth picture, as far as it goes
  const n = Math.min(FST.need, fstN()); if (!n) return; const R = FST.ringOf, dot = (x, y, q, c) => { const px = R2(X + x * sc), py = R2(Y + y * sc); pxRect(px - q / 2, py - 2, q, 4, c); pxRect(px - 2, py - q / 2, 4, q, c); };
  for (let i = 0; i < R; i++) { const j = (i + 1) % R; if (i >= n || (j ? j >= n : n < R)) continue; const [x0, y0] = FST.pic[i], [x1, y1] = FST.pic[j], k = Math.floor(Math.hypot(x1 - x0, y1 - y0) / 6); for (let a = 1; a < k; a++) pxRect(R2(X + lerp(x0, x1, a / k) * sc) - 2, R2(Y + lerp(y0, y1, a / k) * sc) - 2, 4, 4, '#ef6a3a'); }
  FST.pic.forEach(([x, y], i) => { if (i < n) { dot(x, y, i % 3 ? 8 : 10, i >= R ? '#fffaf0' : '#ffa630'); if (i < R) pxRect(R2(X + x * sc) - 2, R2(Y + y * sc) - 2, 4, 4, '#fffaf0'); } else pxRect(R2(X + x * sc) - 2, R2(Y + y * sc) - 2, 2, 2, '#4a7eb6'); });
}
{
  const sk = sthSky; sthSky = function (cx, cy) {
    const r = sk.apply(this, arguments), yb = Math.min(H, STH.top * TS - cy), dt = clamp(gameTime - FST.last, 0, 0.1); FST.last = gameTime; if (yb <= 0) return r; const dx = 17 * TS - cx * 0.9 - 110; fstSky(dx + 368, yb - 166, 0.72);
    if (FST.fall > 0) { FST.fall -= dt; const k = 1 - FST.fall / 1.6, x = dx - 60 + k * 420, y = yb - 330 + k * k * 250; for (let i = 0; i < 12; i++) { const q = Math.max(2, 10 - i); pxRect(R2(x - i * 12), R2(y - i * (4 + k * 7)), q, q, i < 2 ? '#fffaf0' : i < 6 ? '#ffe070' : '#c4e8ff'); } } return r;
  };
  const ld = World.load; World.load = function (id) { FST.S = null; FST.M = []; const r = ld.apply(this, arguments); if (this.id === id && P && P.flags) fstLay(); return r; };
  const up = World.update; World.update = function (dt) { if (FST.S && this.hero && !this.busy && !this.fight) fstStep(dt); return up.apply(this, arguments); }; // before the blows of this step are spent
  const dh = drawHits; drawHits = function (cx, cy, back) { if (back && FST.S) fstDraw(cx, cy); if (!back && FST.S && !World.busy) fstDust(cx, cy); return dh.apply(this, arguments); };
}
window.tStarFall = { S: FST, now: () => fstOn(), here: () => FST.S && [FST.S.x, FST.S.y, FST.S.n], make: () => fstNew(), where: () => fstWhere(P.star), at: n => fstAt(n) }; // tests only
