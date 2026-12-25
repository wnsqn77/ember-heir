// ===================== MULTI-LAYER MAPS (2026-12-18 user: "맵이 단층으로 이뤄져 있는데 이거 개선해줘") =====================
// planner spec D (handoff/dev_outbox.md REQ-DEV-008). Rows are only ever ADDED at the bottom, so every old x/y, door, save and
// story trigger stays where it was. Each field map gets a high route (platforms above) and a lower tunnel (carved below).
// map fields: surfH = old height (the camera keeps the old framing while the hero is up top), under = first tunnel row.
function deepen(id, newH, f, add = {}) {
  const m = MAPS[id]; if (!m) return;
  const oldH = m.rows.length, w = m.rows[0].length;
  const g = m.rows.map(r => r.split(''));
  for (let y = oldH; y < newH; y++) g.push(Array(w).fill('#'));
  const inb = (x, y) => x >= 0 && y >= 0 && x < w && y < newH;
  const A = {
    fill(x0, y0, x1, y1, ch) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inb(x, y)) g[y][x] = ch; },
    plat(x0, x1, y) { for (let x = x0; x <= x1; x++) if (inb(x, y) && g[y][x] === '.') g[y][x] = '='; },
    ladder(x, y0, y1) { for (let y = y0; y <= y1; y++) if (inb(x, y)) g[y][x] = 'H'; },
    put(x, y, ch) { if (inb(x, y)) g[y][x] = ch; },
  };
  f(A);
  m.rows = g.map(r => r.join(''));
  m.surfH = oldH; if (m.horizon == null) m.horizon = oldH - 2; m.under = add.under;
  if (add.legend) Object.assign(m.legend, add.legend);
  if (add.mons) m.mons = Object.assign({}, m.mons, add.mons);
  if (add.fixedElite) m.fixedElite = add.fixedElite;
}

// ---- 엠버 평원: 쓰러진 고목 다리(위) + 옛 배수로(아래)
deepen('plains', 24, A => {
  A.plat(43, 45, 6); A.plat(48, 51, 3); A.plat(58, 63, 3); A.plat(66, 71, 3); A.plat(74, 78, 5);
  A.put(60, 2, 'd'); A.put(70, 2, 'U');
  A.fill(44, 16, 84, 19, '.');
  A.fill(52, 18, 53, 19, '#');
  A.fill(57, 19, 61, 19, '~'); A.plat(57, 61, 18);
  A.fill(74, 16, 77, 16, '#');
  A.ladder(43, 12, 19); A.fill(66, 12, 67, 15, '.'); A.ladder(84, 11, 19);
  A.put(50, 19, 's'); A.put(70, 19, 'd'); A.put(79, 19, 's'); A.put(82, 19, 'V');
}, { under: 16, legend: { 'U': CHEST('pl3', 'gold', 120), 'V': CHEST('pl4', 'hipotion', 1) }, fixedElite: [[60, 2, 'gale']] });

// ---- 속삭임 숲: 우듬지(위) + 뿌리 굴(아래). 보스 구역(x≥118)과 13행(잿길 표식)은 건드리지 않는다
deepen('forest', 26, A => {
  A.plat(30, 34, 6); A.plat(42, 47, 4); A.plat(50, 56, 4); A.plat(75, 79, 4); A.plat(87, 92, 5);
  A.put(53, 3, 'F'); A.put(77, 3, 'w');
  A.fill(30, 18, 88, 22, '.');
  A.fill(50, 22, 56, 22, '~'); A.plat(50, 56, 20); A.fill(62, 18, 63, 19, '#');
  A.ladder(30, 14, 22); A.fill(79, 14, 80, 17, '.'); A.ladder(87, 14, 22);
  A.put(40, 22, 'x'); A.put(70, 22, 'x'); A.put(58, 22, 'w'); A.put(66, 22, 'G');
}, { under: 18, legend: { 'F': CHEST('f4', 'hiether', 2), 'G': CHEST('f5', 'hipotion', 2) }, fixedElite: [[77, 3, 'gale'], [58, 22, 'fury']] });

// ---- 잿빛 오솔길: 그을린 가지(위) + 불탄 뿌리 굴(아래)
deepen('ashpath', 24, A => {
  A.plat(22, 27, 5); A.plat(30, 36, 4); A.plat(52, 57, 4); A.plat(60, 65, 5); A.plat(67, 71, 4);
  A.put(33, 3, 'F'); A.put(62, 4, 'b');
  A.fill(22, 17, 78, 21, '.');
  A.fill(36, 21, 41, 21, '~'); A.plat(36, 41, 19);
  A.ladder(23, 13, 21); A.fill(61, 13, 62, 16, '.'); A.ladder(77, 13, 21);
  A.put(45, 21, 'g'); A.put(65, 21, 'w'); A.put(70, 21, 'G');
}, { under: 17, legend: { 'F': CHEST('a4', 'gold', 200), 'G': CHEST('a5', 'hipotion', 2) }, fixedElite: [[62, 4, 'fury'], [45, 21, 'iron']] });

// ---- 잿불 광산 상층: 비계 길(위) + 무너진 하부 갱(아래)
deepen('mines1', 26, A => {
  A.fill(20, 18, 104, 22, '.');
  A.fill(44, 22, 52, 22, '~'); A.plat(45, 51, 20);
  A.fill(60, 18, 62, 19, '#'); A.fill(66, 21, 68, 22, '#');
  A.fill(88, 22, 93, 22, '~'); A.plat(88, 93, 20);
  A.ladder(28, 14, 22); A.fill(81, 14, 82, 17, '.'); A.ladder(102, 14, 22);
  A.put(36, 22, 'k'); A.put(56, 22, 'l'); A.put(75, 22, 'g'); A.put(97, 22, 'k');
  A.put(64, 22, 'G'); A.put(99, 22, 'J');
  A.plat(61, 70, 6); A.plat(90, 97, 6); A.put(96, 5, 'K');
}, { under: 18, mons: { g: 'golem' }, legend: { 'G': CHEST('m6', 'gold', 250), 'J': CHEST('m7', 'hiether', 1), 'K': CHEST('m8', 'heatgem', 1) }, fixedElite: [[75, 22, 'iron']] });

// ---- 잿불 광산 하층: 옛 광차 레일(위) + 용암 강(아래). 보스 구역(x≥93)은 그대로
deepen('mines2', 28, A => {
  A.plat(36, 41, 5); A.plat(44, 50, 5); A.plat(53, 60, 5); A.plat(64, 70, 4); A.plat(72, 78, 5);
  A.put(67, 3, 'G'); A.put(56, 4, 'b');
  A.fill(4, 20, 90, 24, '.');
  A.fill(30, 24, 46, 24, '~'); A.plat(30, 34, 22); A.plat(37, 41, 22); A.plat(43, 46, 22);
  A.ladder(10, 15, 24); A.fill(52, 15, 53, 19, '.'); A.ladder(91, 15, 24);
  A.put(20, 24, 'g'); A.put(55, 24, 'k'); A.put(70, 24, 'k'); A.put(62, 24, 'l'); A.put(80, 24, 'J');
}, { under: 20, legend: { 'G': CHEST('m9', 'gold', 300), 'J': CHEST('m10', 'heatgem', 2) }, fixedElite: [[56, 4, 'gale'], [20, 24, 'iron']] });

// ---- 서리 설원: 고드름 처마(위) + 얼음 동굴(아래). 야영지(x 0~36)는 그대로
deepen('snow1', 24, A => {
  A.plat(68, 73, 6); A.plat(76, 81, 4); A.plat(90, 95, 5); A.plat(98, 103, 4); A.plat(106, 111, 5);
  A.put(100, 3, 'T'); A.put(78, 3, 'p');
  A.fill(52, 16, 118, 20, '.');
  A.fill(70, 20, 80, 20, '~'); A.plat(70, 80, 18);
  A.ladder(52, 12, 20); A.fill(111, 12, 112, 15, '.'); A.ladder(119, 12, 20);
  A.put(60, 20, 'y'); A.put(88, 20, 'y'); A.put(102, 20, 'p'); A.put(66, 20, 'w'); A.put(95, 20, 'J');
}, { under: 16, legend: { 'T': CHEST('s5', 'hiether', 2), 'J': CHEST('s6', 'gold', 600) }, fixedElite: [[78, 3, 'regen'], [66, 20, 'fury']] });

// ---- 서리 골짜기: 눈 덮인 바위(위) + 얼어붙은 호수(아래). 보스 구역(x≥78)은 그대로
deepen('snow2', 26, A => {
  A.plat(32, 37, 5); A.plat(40, 45, 4); A.plat(58, 63, 4); A.plat(66, 72, 5);
  A.put(42, 3, 'T'); A.put(60, 3, 'p');
  A.fill(4, 18, 74, 22, '.');
  A.fill(34, 22, 42, 22, '~'); A.plat(34, 37, 20); A.plat(39, 42, 20);
  A.ladder(6, 14, 22); A.fill(47, 13, 48, 17, '.'); A.ladder(72, 13, 22);
  A.put(60, 22, 'k'); A.put(20, 22, 'y'); A.put(52, 22, 'y'); A.put(66, 22, 'J');
}, { under: 18, legend: { 'T': CHEST('s7', 'hiether', 2), 'J': CHEST('s8', 'elixir', 1) }, fixedElite: [[60, 3, 'fury'], [60, 22, 'iron']] });

// ---- 서리 성채 1: 성벽 회랑(위) + 지하 감옥(아래)
deepen('citadel1', 26, A => {
  A.plat(35, 40, 5); A.plat(43, 48, 5); A.plat(63, 70, 5); A.plat(73, 80, 5); A.plat(86, 94, 5); A.plat(97, 104, 6);
  A.put(67, 4, 'T'); A.put(76, 4, 'g');
  A.fill(20, 18, 122, 22, '.');
  A.ladder(20, 12, 22); A.fill(84, 14, 85, 17, '.'); A.ladder(117, 14, 22);
  A.fill(50, 21, 52, 22, '#'); A.fill(96, 18, 98, 19, '#');
  A.put(40, 22, 'k'); A.put(88, 22, 'k'); A.put(60, 22, 'p'); A.put(70, 22, 'J');
}, { under: 18, legend: { 'T': CHEST('c7', 'hiether', 2), 'J': CHEST('c8', 'elixir', 1) }, fixedElite: [[76, 4, 'regen'], [40, 22, 'iron']] });

// ---- 서리 성채 2: 위 회랑 + 아래 감방. 보스 트리거(x 44)부터는 그대로
deepen('citadel2', 24, A => {
  A.plat(12, 16, 5); A.plat(25, 29, 4); A.plat(37, 40, 6);
  A.put(27, 3, 'T');
  A.fill(2, 18, 39, 21, '.');
  A.ladder(13, 14, 21); A.ladder(39, 14, 21);
  A.put(24, 21, 'k'); A.put(30, 21, 'J');
}, { under: 18, legend: { 'T': CHEST('c9', 'megapotion', 1), 'J': CHEST('c10', 'hipotion', 2) }, fixedElite: [[24, 21, 'iron']] });

// fixed elites: placed monsters that always come back as elites (they still do not respawn)
{
  const re = rollElites;
  rollElites = function (list, hero) {
    const fx = World.m && World.m.fixedElite;
    if (fx && !World.arena && P && P.lv >= 2) for (const [tx, ty, aff] of fx) {
      const m = list.find(o => !o.elite && !o.boss && Math.floor(o.sx / TS) === tx && Math.floor((o.sy - 1) / TS) === ty);
      if (m) makeElite(m, aff);
    }
    return re(list.filter(m => !m.elite), hero);
  };
}
// camera: keep the old framing while the hero is on the surface (no wall of dirt under the field); follow freely underground
{
  const ct = World.camTarget;
  World.camTarget = function () {
    const t = ct.call(this), m = this.m, h = this.hero;
    if (m && m.surfH && h && h.y + h.h <= (m.under - 1) * TS && !this.arena) t.y = Math.min(t.y, m.surfH * TS - VIEW_H + BOT_PAD);
    return t;
  };
}
// underground backdrop: cave wall behind the tunnels (drawn over the sky, under the tiles)
const UNDER_COL = { plains: ['#2a1a18', '#4a2e22'], forest: ['#1c3024', '#2a1a18'], ashwood: ['#2a1a18', '#5a1424'], cave: ['#1e1830', '#342a48'], snow: ['#121c38', '#1e3458'], ice: ['#121c38', '#1e3458'], castle: ['#1e1830', '#342a48'] };
function drawUnder(cx, cy) {
  const m = World.m; if (!m || m.under == null) return;
  const y0 = m.under * TS - cy; if (y0 > VIEW_H) return;
  const C = UNDER_COL[m.theme] || ['#1e1830', '#342a48'];
  const top = Math.max(0, (m.under - 2) * TS - cy);
  ctx.fillStyle = C[0]; ctx.fillRect(0, top, W, VIEW_H - top);
  const lip = (m.under - 2) * TS - cy; if (lip > -4) for (let i = Math.floor(cx / 12) - 1; i <= (cx + W) / 12 + 1; i++) { // a broken edge of rock instead of a ruled line (T-20261225-5)
    const n = Math.sin(i * 0.31) * 9 + Math.sin(i * 0.83 + 2) * 7 + ((i * 7919) >>> 0) % 5 * 2 + 18, h = Math.max(4, Math.round(n / 4) * 4), X = i * 12 - cx; ctx.fillStyle = C[1]; ctx.fillRect(X, lip - h, 12, 4); ctx.fillStyle = C[0]; ctx.fillRect(X, lip - h + 4, 12, h);
  }
  const wa = wallArt(m.theme);
  if (wa) { const w = wa.width * 2, h = wa.height * 2, wy = m.under * TS; for (let y = top - (((cy + top - wy) % h) + h) % h; y < VIEW_H; y += h) for (let x = -(((cx % w) + w) % w); x < W; x += w) { const c = Math.max(0, top - y); ctx.drawImage(wa, 0, c / 2, wa.width, wa.height - c / 2, x, y + c, w, h - c); } return; }
  ctx.fillStyle = C[1]; // loose stone courses
  const tx0 = Math.floor(cx / TS) - 1, tx1 = Math.floor((cx + W) / TS) + 1, ty0 = Math.max(m.under - 2, Math.floor(cy / TS) - 1), ty1 = Math.floor((cy + VIEW_H) / TS) + 1;
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    const hsh = (tx * 73856093 ^ ty * 19349663) >>> 0;
    if (hsh % 5 === 0) ctx.fillRect(tx * TS - cx + (hsh >> 3) % 16, ty * TS - cy + (hsh >> 7) % 20, 12, 4);
  }
}
