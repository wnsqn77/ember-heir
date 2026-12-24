// ===================== 「대격변」 7: 얼음 성채 외성 다시 짜기 「성벽을 넘는 길」 + 성벽 위 큰 활 (2026-12-23, IDEAS 71차-4·71차-1) =====================
// Three curtain walls cross the road. Each can be climbed over, broken through (an ice gate), or passed underneath: the old jail runs under all three,
// and a new sewer runs under the jail. A great bow stands before each wall: hit it and its ice spear goes through everything in line, gates too.
// Same rules as the other rebuilt maps: only plain terrain cells change; every door, person, save and chest stays where it was.
const IGATE = { citadel1: [{ k: 'cg1', x0: 35, x1: 36, y0: 11, y1: 13 }, { k: 'cg2', x0: 58, x1: 59, y0: 11, y1: 13 }, { k: 'cg3', x0: 107, x1: 108, y0: 11, y1: 13 }] }; // open for good once P.flags[k]
const BALS = { citadel1: [[30, 14], [51, 14], [101, 14], [44, 23], [86, 34]] }; // tile x, floor row
if (MAPS.citadel1) {
  reshape('citadel1', 44, A => {
    // the walls: solid above, a gate three tiles high at the road, a way up on the near side
    A.fill(35, 7, 36, 10, '#'); A.fill(35, 11, 36, 13, '.'); A.ladder(34, 7, 13); A.plat(37, 39, 7);
    A.fill(57, 8, 60, 10, '#'); A.fill(57, 11, 60, 13, '.'); A.plat(61, 63, 8);
    A.fill(106, 6, 109, 10, '#'); A.fill(106, 11, 109, 13, '.'); A.ladder(105, 6, 13); A.plat(110, 112, 6);
    // the sewer: four halls, each at its own depth
    A.room(22, 44, 27, 33); A.fill(33, 32, 41, 32, '~'); A.plat(34, 37, 30); A.plat(40, 43, 29); A.ladder(30, 23, 32);
    A.room(45, 66, 29, 37); A.plat(45, 48, 35); A.plat(51, 55, 33); A.plat(58, 59, 31); A.plat(63, 66, 35); A.ladder(60, 23, 36);
    A.room(67, 92, 27, 34); A.fill(73, 33, 80, 33, '^'); A.plat(73, 75, 31); A.plat(78, 80, 30);
    A.room(93, 125, 30, 38); A.fill(100, 37, 112, 37, '~'); A.plat(93, 96, 36); A.plat(100, 103, 35); A.plat(106, 109, 33); A.plat(112, 115, 35); A.ladder(121, 23, 37);
  }, { legend: { 'Ⓓ': CHEST('cw1', 'gold', 560), 'Ⓔ': CHEST('cw2', 'hiether', 2), 'Ⓕ': CHEST('cw3', 'heatgem', 1), 'Ⓖ': CHEST('cw4', 'elixir', 1),
    'Ⓢ': SIGN('「큰 활을 치면 얼음 창이 나간다. 성문도 뚫는다. 병사가 먼저 잡지 못하게 하라. — 성벽 당번」') },
    props: [['frozen_lantern', 25, 32], ['frozen_lantern', 57, 36], ['frozen_lantern', 90, 33], ['frozen_lantern', 118, 37], ['bp_ice_pillars', 49, 36], ['bp_ice_pillars', 97, 37], ['bp_ice_pillars', 116, 37, 1]] });
  for (const [x, y, ch] of [[27, 32, 'k'], [38, 28, 'w'], [52, 36, 'k'], [56, 36, 'k'], [53, 32, 'p'], [70, 33, 'g'], [84, 33, 'k'], [89, 33, 'k'], [76, 29, 'w'], [98, 37, 'g'], [108, 32, 'p'], [114, 34, 'w'], [118, 37, 'k'], [59, 5, 'k'], [98, 5, 'k']])
    if (MAPS.citadel1.rows[y][x] === '.') patchCell('citadel1', x, y, ch);
  patchCell('citadel1', 23, 32, 'Ⓓ'); patchCell('citadel1', 59, 30, 'Ⓔ'); patchCell('citadel1', 124, 37, 'Ⓕ'); patchCell('citadel1', 111, 5, 'Ⓖ'); patchCell('citadel1', 25, 13, 'Ⓢ');
}

// ---------- ice gates: six hits, or one spear ----------
let igMap = null, igs = [];
const IG_HP = 6, IG_COLS = ['#fffaf0', '#c4e8ff', '#82b6e2', '#4a7eb6'];
function igBreak(g) {
  if (g.hp <= 0) return; g.hp = 0; P.flags[g.k] = 1; Snd.sfx('shatter'); shake(7);
  for (let y = g.y0; y <= g.y1; y++) for (let x = g.x0; x <= g.x1; x++) { World.grid[y][x] = '.'; emit(x * TS + 16, y * TS + 16, 10, { cols: IG_COLS, smin: 60, smax: 300, grav: 600, size: 6, lmax: 0.8, layer: 1 }); }
  toast('성문이 부서졌다');
}
function igHits(dt) {
  for (const o of World.hits) {
    if (o.dead || !o.w || (o.delay && o.t < o.delay)) continue;
    const nx = o.x + (o.vx || 0) * dt, x0 = Math.min(o.x, nx) - o.w / 2 - 4, x1 = Math.max(o.x, nx) + o.w / 2 + 4, y0 = o.y - (o.h || 8) / 2, y1 = o.y + (o.h || 8) / 2; // also where it is about to be: fast shots die on the ice
    for (const g of igs) {
      if (g.hp <= 0 || (o.igs && o.igs.has(g)) || x1 < g.x0 * TS || x0 > (g.x1 + 1) * TS || y1 < g.y0 * TS || y0 > (g.y1 + 1) * TS) continue;
      (o.igs = o.igs || new Set()).add(g); g.hurt = 0.15; const p = clamp(o.x, g.x0 * TS, (g.x1 + 1) * TS);
      if (g.hp <= 1) { igBreak(g); continue; }
      g.hp--; Snd.sfx('ice'); emit(p, o.y, 8, { cols: IG_COLS, smin: 40, smax: 180, grav: 500, size: 5, lmax: 0.5, layer: 1 });
    }
  }
}

// ---------- the great bow ----------
const BAL = { w: 72, h: 44, v: 900, back: 6, pw: 2.8, wind: 0.95, see: 460 };
let bals = [], bolts = [];
function balReset() {
  igMap = World.m; bolts = []; bals = (BALS[World.id] || []).map(([x, y]) => ({ x: x * TS + TS / 2, y: y * TS, st: 'ready', t: 0, dir: 1, by: null }));
  igs = (IGATE[World.id] || []).map(g => Object.assign({ hp: P.flags[g.k] ? 0 : IG_HP, hurt: 0 }, g));
  for (const g of igs) for (let y = g.y0; y <= g.y1; y++) for (let x = g.x0; x <= g.x1; x++) World.grid[y][x] = g.hp > 0 ? 'I' : '.';
}
function balShoot(b, who) {
  Object.assign(b, { st: 'empty', t: 0, by: null }); Snd.sfx('ishot'); shake(3);
  bolts.push({ x: b.x + b.dir * 30, y: b.y - 30, vx: b.dir * BAL.v, who, hit: new Set(), n: 0, t: 0 });
}
function balStep(b, dt) {
  b.t += dt; const h = World.hero;
  if (b.st === 'empty') { if (b.t > BAL.back) { b.st = 'ready'; b.t = 0; Snd.sfx('step'); } return; }
  for (const o of World.hits) {
    if (o.dead || !o.w || (o.delay && o.t < o.delay) || Math.abs(o.x - b.x) > (o.w + BAL.w) / 2 || Math.abs(o.y - (b.y - BAL.h / 2)) > ((o.h || 8) + BAL.h) / 2) continue;
    b.dir = Math.sign(o.vx || o.dir || b.x - heroCX()) || h.face; balShoot(b, 'hero'); if (!P.flags.balTip) { P.flags.balTip = 1; toast('큰 활이 얼음 창을 쏜다', UI.accent); } return;
  }
  const dx = heroCX() - b.x, near = Math.abs(dx) < BAL.see && Math.abs(dx) > 90 && Math.abs(h.y + h.h - b.y) < 50 && !World.busy && !h.dead;
  if (b.st === 'ready') {
    if (b.t < 1.5 || !near) return; // a guard standing at it takes aim
    const m = World.mons.find(m => m.alive && m.id === 'knight' && !(m.stun > 0) && m.onGround && Math.abs(m.x + m.w / 2 - b.x) < 60 && Math.abs(m.y + m.h - b.y) < 12);
    if (m) { b.st = 'wind'; b.t = 0; b.by = m; b.dir = Math.sign(dx) || 1; Snd.sfx('buff'); }
    return;
  }
  const m = b.by; if (!m || !m.alive || m.stun > 0 || Math.abs(m.x + m.w / 2 - b.x) > 90) { b.st = 'ready'; b.t = 0; b.by = null; return; } // knocked away: no shot
  m.vx = 0; m.face = b.dir; if (b.t > BAL.wind) balShoot(b, m);
}
function boltStep(L, dt) {
  L.t += dt; const nx = L.x + L.vx * dt, tip = nx + Math.sign(L.vx) * 26;
  if (Math.random() < dt * 40) emit(L.x - Math.sign(L.vx) * 20, L.y, 1, { cols: IG_COLS, smin: 10, smax: 50, size: 4, lmax: 0.4, layer: 1 });
  for (const g of igs) if (g.hp > 0 && tip > g.x0 * TS && tip < (g.x1 + 1) * TS && L.y > g.y0 * TS && L.y < (g.y1 + 1) * TS) { if (L.who === 'hero') igBreak(g); else L.dead = 1; }
  if (solidT(Math.floor(tip / TS), Math.floor(L.y / TS)) || L.t > 2.5) L.dead = 1;
  L.x = nx;
  if (L.who === 'hero') for (const m of World.mons) {
    if (!m.alive || L.hit.has(m) || Math.abs(m.x + m.w / 2 - L.x) > m.w / 2 + 28 || m.y > L.y + 10 || m.y + m.h < L.y - 10) continue;
    L.hit.add(m); L.n++; dmgMon(m, { x: L.x - Math.sign(L.vx) * 40, y: L.y, pw: BAL.pw, kind: 'mag', kb: m.boss ? 0 : 300, heat: 1, prop: 'spear' });
  } else { const h = World.hero; if (!L.hit.has(h) && Math.abs(heroCX() - L.x) < h.w / 2 + 24 && h.y < L.y + 6 && h.y + h.h > L.y - 6) { L.hit.add(h); hurtHero(Math.round((L.who.d ? L.who.d.atk : 60) * 1.4), 'phys', L.who); } }
  if (L.dead) { Snd.sfx('ice'); emit(L.x, L.y, 14, { cols: IG_COLS, smin: 50, smax: 220, grav: 500, size: 5, lmax: 0.6, layer: 1 }); if (L.n >= 3) floatW(L.x, L.y - 50, `얼음 창 ×${L.n}`, '#ffa630', 24, 1); if (L.who === 'hero') sweepNote(L.n); }
}
{
  const hu = hitsUpdate; hitsUpdate = function (dt) { if (igs.length && igMap === World.m) igHits(dt); return hu.apply(this, arguments); };
  const he = heroUpdate; heroUpdate = function (h, dt) {
    const r = he.apply(this, arguments);
    if (h === World.hero && World.m && igMap === World.m && bals.length) { for (const g of igs) g.hurt = Math.max(0, g.hurt - dt); for (const b of bals) balStep(b, dt); for (const L of bolts) boltStep(L, dt); bolts = bolts.filter(L => !L.dead); }
    return r;
  };
  const ld = World.load; World.load = function () { igMap = null; bals = []; bolts = []; igs = []; const r = ld.apply(this, arguments); if (this.m && (BALS[this.id] || IGATE[this.id])) balReset(); return r; };
  const dh = drawHits; drawHits = function (cx, cy, back) { if (back && igMap === World.m) { for (const g of igs) igDraw(g, cx, cy); for (const b of bals) balDraw(b, cx, cy); } const r = dh.apply(this, arguments); if (!back) for (const L of bolts) boltDraw(L, cx, cy); return r; };
}
function igDraw(g, cx, cy) { // cracks over the ice blocks: more with every hit
  if (g.hp <= 0) return; const X = R2(g.x0 * TS - cx), Y = R2(g.y0 * TS - cy), w = (g.x1 - g.x0 + 1) * TS, h = (g.y1 - g.y0 + 1) * TS;
  if (g.hurt > 0) { ctx.fillStyle = '#fffaf0'; ctx.fillRect(X, Y, w, 4); ctx.fillRect(X, Y, 4, h); ctx.fillRect(X + w - 4, Y, 4, h); }
  ctx.fillStyle = '#121c38'; for (let i = 0; i < IG_HP - g.hp; i++) { let x = 8 + (i * 23) % (w - 16), y = (i * 37) % (h - 40); for (let k = 0; k < 9; k++) { ctx.fillRect(X + x, Y + y, 4, 4); x = clamp(x + [2, 4, -4, -2, 4][(k + i) % 5], 2, w - 6); y += 4; } }
}
function boltDraw(L, cx, cy) {
  const im = IMG.fx_m_ice_shard, X = R2(L.x - cx), Y = R2(L.y - cy); if (!im) { ctx.fillStyle = '#c4e8ff'; ctx.fillRect(X - 26, Y - 4, 52, 8); return; }
  ctx.save(); ctx.translate(X, Y); ctx.rotate(L.vx > 0 ? -Math.PI / 2 : Math.PI / 2); ctx.drawImage(im, 0, 0, 10, 30, -10, -30, 20, 60); ctx.restore();
}
let balCv = null;
function balImg() { // 36x24 art dots, facing right: a wooden frame with an ice bow. Stands in until REQ-ART-095
  if (IMG.bal_ice) return IMG.bal_ice; if (balCv) return balCv; const c = mk(36, 24), g = c.getContext('2d'), R = (col, x, y, w, h) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  R('#0d0a14', 5, 13, 26, 5); R('#6e4630', 6, 14, 24, 3); R('#94663e', 6, 14, 24, 1); // stock
  for (const [x, d] of [[10, -1], [22, 1]]) for (let i = 0; i < 7; i++) { R('#0d0a14', x + d * i * 0.5 - 1 | 0, 17 + i, 5, 1); R('#4a2e22', x + d * i * 0.5 | 0, 17 + i, 3, 1); } // legs
  R('#0d0a14', 6, 22, 5, 2); R('#0d0a14', 24, 22, 5, 2);
  const arc = [[27, 1], [29, 2], [30, 3], [31, 5], [32, 7], [32, 9], [32, 11], [32, 13], [32, 15], [32, 17], [31, 19], [30, 20], [28, 21]];
  for (const [x, y] of arc) R('#0d0a14', x - 1, y - 1, 5, 4); for (const [x, y] of arc) R('#4a7eb6', x, y, 3, 2); for (const [x, y] of arc) R('#c4e8ff', x, y, 1, 1);
  R('#9a90aa', 12, 11, 4, 4); return balCv = c;
}
function balDraw(b, cx, cy) {
  const X = R2(b.x - cx), Y = R2(b.y - cy); if (X < -120 || X > W + 120) return; const im = balImg(), sh = b.st === 'wind' ? (Math.floor(b.t * 30) % 2) * 2 : 0;
  ctx.save(); ctx.translate(X + sh, Y - 46); if (b.dir < 0) ctx.scale(-1, 1);
  ctx.drawImage(im, -36, 0, 72, 48);
  ctx.fillStyle = '#d4cede'; const pull = b.st === 'empty' ? 22 : -14; for (let i = 0; i <= 10; i++) { const k = i <= 5 ? i / 5 : (10 - i) / 5; ctx.fillRect(R2(22 + (pull - 22) * k), 2 + i * 4, 2, 4); } // string
  if (b.st !== 'empty') { ctx.fillStyle = '#0d0a14'; ctx.fillRect(-14, 20, 56, 8); ctx.fillStyle = '#82b6e2'; ctx.fillRect(-12, 22, 50, 4); ctx.fillStyle = '#fffaf0'; ctx.fillRect(-12, 22, 50, 2); ctx.fillRect(38, 22, 4, 2); }
  ctx.restore();
  if (b.st === 'wind') { const on = Math.floor(b.t * 10) % 2; ctx.fillStyle = on ? '#c63a34' : '#ffe070'; for (let i = 0; i < 12; i++) ctx.fillRect(R2(X + b.dir * (56 + i * 34)), Y - 32, 12, 4); } // the line it will fly along
}
window.tBal = () => ({ bals, bolts, igs });
