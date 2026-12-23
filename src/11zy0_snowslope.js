// ===================== 「대격변」 5: 서리 설원 다시 짜기 「눈사태 비탈」 + 굴러 커지는 눈덩이 (2026-12-23, IDEAS 67차-4·67차-1) =====================
// Same rules as the other rebuilt maps: only plain terrain cells change; every door, person, save and chest stays where it was.
// The plains go sideways, the forest has storeys, the mine has a shaft: the snowfield is one great slope. A pass stands east of the camp and runs down
// to the road; under it a long ice hall slopes back west, below the camp, and comes up at the foot of the pass.
if (MAPS.snow1) {
  patchCell('snow1', 39, 10, '.'); patchCell('snow1', 44, 8, '.'); // the first pair moves with the ground: the pass stands where their pool was
  reshape('snow1', 46, A => {
    // the pass: three steps up from the camp, then one tile down at a time to the road
    A.ground(35, 36, 10, 13); A.ground(37, 38, 8, 13); A.ground(39, 42, 6, 13);
    [[43, 44, 7], [45, 46, 8], [47, 48, 9], [49, 50, 10], [51, 51, 11]].forEach(([a, b, y]) => A.ground(a, b, y, 13));
    // the high road, from the top of the pass to the far east
    A.plat(46, 49, 4); A.plat(52, 55, 3); A.plat(58, 60, 4); A.plat(97, 100, 4); A.plat(103, 105, 3); A.plat(115, 120, 3); A.plat(123, 126, 4); A.plat(129, 133, 5);
    // under the camp: an old cellar on the way down
    A.room(14, 34, 21, 26); A.plat(20, 24, 23); A.ladder(33, 12, 25);
    // the ice hall: 60 tiles of slope, falling to the west, each step five tiles long
    for (let i = 0; i < 12; i++) { const x1 = 91 - i * 5, f = 28 + i; A.room(x1 - 4, x1, f - 7 < 23 ? 23 : f - 7, f); }
    A.ladder(28, 26, 39); A.plat(74, 77, 26); A.plat(56, 59, 29); A.plat(40, 43, 33);
    // its western end: a frozen lake, a way round above it
    A.room(6, 31, 32, 40); A.ground(6, 11, 38, 45); A.fill(13, 40, 24, 41, '~'); A.plat(15, 18, 37); A.plat(20, 23, 36);
    // east: down from the old tunnel, a hall under the hill, and up again by the road to the shrine
    A.ladder(94, 21, 27); A.room(92, 112, 23, 28); A.plat(99, 102, 25); A.room(113, 133, 25, 32); A.fill(118, 32, 123, 33, '^'); A.plat(118, 120, 29); A.plat(122, 124, 27);
    A.room(134, 146, 19, 30); A.plat(134, 138, 27); A.plat(140, 143, 24); A.ladder(145, 12, 29);
  }, { legend: { 'Ⓓ': CHEST('sn1', 'gold', 420), 'Ⓔ': CHEST('sn2', 'elixir', 1), 'Ⓕ': CHEST('sn3', 'hiether', 2),
    'Ⓢ': SIGN('「눈덩이는 구를수록 커진다. 불을 대면 녹는다. — 등불지기」') }, props: [['frozen_lantern', 31, 25], ['frozen_lantern', 90, 27, 1], ['frozen_lantern', 140, 29], ['bp_broken_wagon', 18, 25]] });
  const m = MAPS.snow1; m.props = m.props.map(p => p[1] === 37 && p[2] === 10 ? [p[0], 41, 5] : p); // the pine climbs up with the ground
  for (const [x, y, ch] of [[44, 6, 'w'], [48, 3, 'p'], [17, 25, 'y'], [27, 25, 'w'], [84, 28, 'w'], [79, 25, 'p'], [70, 31, 'w'], [62, 32, 'y'], [52, 30, 'p'], [48, 35, 'w'], [38, 37, 'y'], [27, 35, 'p'], [104, 27, 'y'], [110, 27, 'w'], [116, 31, 'w'], [129, 31, 'y'], [128, 27, 'p'], [141, 29, 'w']])
    if (m.rows[y][x] === '.') patchCell('snow1', x, y, ch);
  patchCell('snow1', 8, 37, 'Ⓓ'); patchCell('snow1', 132, 4, 'Ⓔ'); patchCell('snow1', 135, 26, 'Ⓕ'); patchCell('snow1', 36, 9, 'Ⓢ');
}

// ---------- snowballs: the rolling-log rules, but the further one runs the bigger it gets, and fire melts it ----------
// SNB.sz = side of the ball per size step (the received picture at 1, 1.5 and 2: whole screen dots in the usual 2x view); pw, push per step
const SNB = { sz: [40, 60, 80], pw: [1.3, 2, 3], kb: [200, 280, 380], grow: 210, k: [1, 1.5, 2] };
function snbSet(L, s) { s = clamp(s, 0, 2); if (L.sz === s) return; L.sz = s; L.K = Object.assign({}, LOG_KIND.snow, { w: SNB.sz[s], h: SNB.sz[s] }); L.pw = SNB.pw[s]; L.kb = SNB.kb[s]; }
LOG_KIND.snow = { w: SNB.sz[0], h: SNB.sz[0], v: 350, name: '눈덩이', cols: ['#fffaf0', '#c4e8ff', '#d4cede', '#82b6e2'],
  step(L, dt) {
    if (L.st !== 'roll') { if (L.st === 'rest') { L.run = 0; L.ang = 0; snbSet(L, 0); } return; }
    L.ang = (L.ang || 0) + L.vx * dt / (SNB.sz[L.sz] / 2); L.run = (L.run || 0) + Math.abs(L.vx) * dt;
    if (L.run > SNB.grow * (L.sz + 1) && L.sz < 2) { snbSet(L, L.sz + 1); Snd.sfx('quake'); if (L.sz === 2) shake(3); if (!P.flags.snbTip) { P.flags.snbTip = 1; toast('눈덩이는 구를수록 커진다', UI.accent); } }
    if (Math.random() < dt * 30) emit(L.x - Math.sign(L.vx) * L.K.w * 0.4, L.y - 4, 1, { cols: L.K.cols, ang: -Math.PI / 2, spread: 1, smin: 30, smax: 110, grav: 400, size: 5, lmax: 0.5, layer: 1 });
    if (L.t < 0.3) return; // the hit that sent it off does not count
    for (const o of World.hits) {
      if (o.dead || (o.el !== 'fire' && o.el !== 'ice') || !o.w || (o.snb && o.snb.has(L)) || Math.abs(o.x - L.x) > (o.w + L.K.w) / 2 || Math.abs(o.y - (L.y - L.K.h / 2)) > (o.h + L.K.h) / 2) continue;
      (o.snb = o.snb || new Set()).add(L);
      if (o.el === 'ice') { L.run += SNB.grow; continue; } // Kael's ice packs more on
      Snd.sfx('melt'); emit(L.x, L.y - L.K.h / 2, 14, { cols: ['#fffaf0', '#d4cede', '#9a90aa'], ang: -Math.PI / 2, spread: 0.9, smin: 30, smax: 120, size: 6, lmax: 0.7, layer: 1 });
      if (L.sz === 0) { L.t = 9; return; } L.run = SNB.grow * (L.sz - 1); snbSet(L, L.sz - 1);
    }
  },
  draw(L, cx, cy) {
    const im = IMG.fx_m_snowball, s = L.sz || 0, w = SNB.sz[s], x = R2(L.x - cx), y = R2(L.y - cy - w / 2) + 2; if (x < -80 || x > W + 80) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.floor((L.ang || 0) / (Math.PI / 2)) * Math.PI / 2); // quarter turns: the dots stay square
    const M = ASSET_MAN.fx_m_snowball, k = SNB.k[s]; if (im && M) ctx.drawImage(im, 0, 0, M.fw, M.fh, -M.fw * k / 2, -M.fh * k / 2, M.fw * k, M.fh * k); else { ctx.fillStyle = '#fffaf0'; ctx.fillRect(-w / 2, -w / 2, w, w); }
    ctx.restore();
  } };
LOGS.snow1 = [[42, 6, 'snow'], [109, 10, 'snow'], [88, 28, 'snow'], [65, 33, 'snow']];
