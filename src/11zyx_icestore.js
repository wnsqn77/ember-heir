// ===================== 「얼음 저장고」 (2026-12-25, IDEAS 106차-1) =====================
// Under the sewers of the outer citadel: blocks of ice roll down a long slope into a pit where a tall crate stands. A chest lies on a shelf too high to jump to.
// Fire melts a block (two hits) and its water runs down into the pit; frost packs more ice on (two hits) and the block jams in the pit whole. Either lifts the crate by one tile; after two a perfect jump does it, after three
// the shelf is in easy reach. A block nobody has touched just breaks against the crate. Rian and Kael each solve it their own way. New flag: only the chest's own chest_ic1.
const ICS = { map: 'citadel1', h: 54, steps: [[47, 52, 43], [53, 57, 44], [58, 62, 45], [63, 67, 46], [68, 76, 47], [82, 96, 48]], pit: [77, 81, 48, 51], ledge: [71, 76, 42], from: 48.2, every: 2.7, v: 170, up: 70, max: 300, atk: 46, r: [20, 26, 32, 38, 46], fill: [], balls: [], runs: [], t: 1.5, sh: 0 };
EQUIP.storescarf = { slot: 'acc', name: '저장고지기의 털목도리', hp: 40, res: 10, price: 0, uniq: ['얼어붙지 않는다'] };
{
  const M = MAPS[ICS.map]; if (M.horizon == null) M.horizon = M.rows.length - 2; // the far pictures stay where they were
  reshape(ICS.map, ICS.h, A => {
    A.room(47, 96, 41, 43); A.room(47, 92, 39, 43); A.room(72, 82, 37, 39); /* head room for the last jump */ for (const [x0, x1, f] of ICS.steps) A.room(x0, x1, 41, f); A.room(77, 81, 41, 48);
    A.fill(71, 37, 71, 42, '#'); A.fill(71, 42, 76, 42, '#'); A.ladder(94, 38, 47);
  }, { legend: { '㉮': CHEST('ic1', 'storescarf', 1), '㉯': SIGN('「얼음은 불에 녹고 서리에 커진다. 구덩이가 차면 궤짝이 떠오른다. — 저장고지기」') }, props: [['frozen_lantern', 90, 47], ['frozen_lantern', 65, 45], ['frozen_lantern', 50, 42]] });
  patchCell(ICS.map, 73, 41, '㉮'); patchCell(ICS.map, 91, 47, '㉯'); patchCell(ICS.map, 60, 44, 'k'); patchCell(ICS.map, 70, 46, 'k');
}
const icsHere = () => World.id === ICS.map && World.m && !World.arena, icsDone = () => !!P.flags.chest_ic1, icsN = () => icsDone() ? 3 : ICS.fill.length, icsTop = () => ICS.pit[2] - icsN();
const icsCrate = (x, y) => { const [x0, x1] = ICS.pit, t = icsTop(); return x >= x0 && x <= x1 && y >= t && y < t + 3; };
function icsGrid() { const [x0, x1, y0, y1] = ICS.pit; for (let y = y0 - 3; y < y1; y++) for (let x = x0; x <= x1; x++) World.grid[y][x] = icsCrate(x, y) ? '#' : '.'; }
function icsFill(kind) { // the pit takes one more: whatever stands on the crate goes up with it
  if (icsN() >= 3) return; const [x0, x1, , y1] = ICS.pit, top = icsTop() * TS, on = o => o && o.x + o.w > x0 * TS && o.x < (x1 + 1) * TS && o.y + o.h > top - 40 && o.y + o.h <= top + 4;
  for (const o of [World.hero, ...World.mons, ...(World.allies || [])]) if (on(o)) o.y -= TS;
  ICS.fill.push(kind); icsGrid(); ICS.sh = 0.3; Snd.sfx(kind === 'w' ? 'melt' : 'ice'); Snd.sfx('quake'); shake(4); const mx = (x0 + x1 + 1) / 2 * TS, wy = (icsTop() + 3) * TS;
  emit(mx, wy, 24, { cols: ICE, ang: -Math.PI / 2, spread: 1.3, smin: 60, smax: 240, grav: 500, size: 5, lmax: 0.8, layer: 1 }); floatW(mx, icsTop() * TS - 40, icsN() === 3 ? '궤짝이 다 떠올랐다!' : `궤짝이 떠오른다 ${icsN()}/3`, '#ffe070', 24);
}
function icsBreak(b, big) { b.dead = 1; Snd.sfx('shatter'); emit(b.x, b.y - ICS.r[b.s], big ? 26 : 14, { cols: ICE, smin: 60, smax: 260, grav: 600, size: 6, lmax: 0.7, layer: 1 }); }
function icsHit(b, el) { // one step smaller or bigger
  b.s += el === 'fire' ? -1 : 1; b.hurt = 0.12; const R = ICS.r[clamp(b.s, 0, 4)]; Snd.sfx(el === 'fire' ? 'melt' : 'ice');
  emit(b.x, b.y - R, 10, { cols: el === 'fire' ? ['#fffaf0', '#d4cede', '#9a90aa'] : ICE, ang: -Math.PI / 2, spread: 1, smin: 30, smax: 130, size: 5, lmax: 0.6, layer: 1 });
  if (b.s <= 0) { b.dead = 1; ICS.runs.push({ x: b.x, y: b.y, t: 0 }); emit(b.x, b.y - 16, 22, { cols: ICE, smin: 40, smax: 180, grav: 600, size: 5, lmax: 0.7, layer: 1 }); } else if (b.s > 4) b.s = 4;
}
const icsFloor = (x, y) => { let ty = Math.max(1, Math.floor(y / TS)); while (ty < World.h - 1 && !solidT(Math.floor(x / TS), ty)) ty++; return ty * TS; };
function icsStep(dt) {
  const h = World.hero, [x0, , y0] = ICS.pit, inn = h.x + h.w > 47 * TS && h.x < 97 * TS && h.y > 38 * TS; ICS.sh = Math.max(0, ICS.sh - dt);
  if (inn && icsN() < 3) { ICS.t -= dt; if (ICS.t <= 0) { ICS.t = ICS.every; ICS.balls.push({ x: ICS.from * TS, y: 41 * TS, vx: ICS.v, vy: 0, s: 2, ang: 0, hurt: 0, set: new Set() }); Snd.noise(0.25, 0.06, 200, 0, 1, 90); } } else if (!inn) ICS.t = Math.min(ICS.t, 0.8);
  for (const b of ICS.balls) {
    const R = ICS.r[b.s]; b.vx = Math.min(ICS.max, b.vx + ICS.up * dt); b.vy = Math.min(700, b.vy + 1300 * dt); b.x += b.vx * dt; b.ang += b.vx * dt / R; b.hurt -= dt; b.y += b.vy * dt; const f = icsFloor(b.x, b.y - R); if (b.y >= f) { b.y = f; if (b.vy > 200) Snd.noise(0.1, 0.07, 160, 0, 1, 80); b.vy = 0; }
    for (const o of World.hits) {
      if (o.dead || o.mine || !o.w || (o.delay && o.t < o.delay) || b.set.has(o) || Math.abs(o.x - b.x) > o.w / 2 + R || Math.abs(o.y - (b.y - R)) > (o.h || 8) / 2 + R) continue;
      b.set.add(o); icsHit(b, o.el === 'fire' || o.el === 'ice' ? o.el : isKael() ? 'ice' : 'fire'); if (b.dead) break;
    }
    if (b.dead) continue; const bx = { x: b.x - R * 0.7, y: b.y - R * 1.6, w: R * 1.4, h: R * 1.5 };
    if (!h.dead && ov(bx, h)) hurtHero(ICS.atk, 'phys', { x: b.x - 20, y: b.y - R, w: 40, h: R }, {});
    for (const m of World.mons) if (m.alive && !m.boss && !b.set.has(m) && ov(bx, m)) { b.set.add(m); dmgMon(m, { x: b.x - 40, y: b.y - 20, pw: 1.2, kind: 'mag', kb: 260, heat: 1 }); }
    if (b.x + R * 0.6 > x0 * TS) { if (b.s === 4) { icsBreak(b, 1); icsFill('i'); } else icsBreak(b); }
  }
  ICS.balls = ICS.balls.filter(b => !b.dead); if (icsN() >= 3 && ICS.balls.length) { for (const b of ICS.balls) icsBreak(b); ICS.balls = []; }
  for (const r of ICS.runs) { r.t += dt; r.x += 330 * dt; if (Math.random() < dt * 40) emit(r.x, r.y - 3, 1, { cols: ICE, ang: -Math.PI / 2, spread: 1, smin: 20, smax: 90, grav: 400, size: 4, lmax: 0.4, layer: 1 }); if (r.x > x0 * TS) { r.dead = 1; icsFill('w'); } else r.y = icsFloor(r.x, r.y - 4); }
  ICS.runs = ICS.runs.filter(r => !r.dead);
}
let icsTiles = false;
function icsDraw(cx, cy) {
  const [x0, x1, y0, y1] = ICS.pit, X = R2(x0 * TS - cx), w = (x1 - x0 + 1) * TS, B = R2(y1 * TS - cy), n = icsN(), S = R2(icsTop() * TS - cy) + (ICS.sh > 0 ? (Math.floor(ICS.sh * 30) % 2) * 2 : 0); if (X < -w - 60 || X > W + 60) return;
  if (n) { // what the pit holds: water, with the jammed blocks in it
    const L = B - n * TS, kinds = icsDone() ? [isKael() ? 'i' : 'w'] : ICS.fill, q = kinds.filter(k => k === 'i').length; ctx.save(); ctx.beginPath(); ctx.rect(X, L, w, B - L); ctx.clip();
    if (IMG.pit_water) { const f = Math.floor(gameTime * 4) % 3; for (let y = L; y < B; y += 96) ctx.drawImage(IMG.pit_water, f * 80, y === L ? 0 : 20, 80, y === L ? 48 : 28, X, y, w, y === L ? 96 : 56); } else {
    ctx.fillStyle = kinds.includes('w') ? '#2e5284' : '#1e3458'; ctx.fillRect(X, L, w, B - L); ctx.fillStyle = '#4a7eb6'; for (let i = 0; i < 7; i++) ctx.fillRect(X + ((i * 47 + Math.floor(gameTime * 6) * 4) % (w + 30)) - 30, L + 12 + (i * 26) % Math.max(10, B - L - 14), 22, 2); }
    const at = icsDone() ? (isKael() ? 3 : 0) : q; [[42, 0], [w - 42, 0], [w / 2, -34]].slice(0, at).forEach(([dx, dy], i) => dvCell('roll_ice4', i, X + dx - 46, B - 92 + dy + 4, 46, 46)); if (!IMG.pit_water) { ctx.fillStyle = '#c4e8ff'; ctx.fillRect(X, L, w, 2); ctx.fillStyle = '#82b6e2'; ctx.fillRect(X, L + 2, w, 2); } ctx.restore();
  }
  // the crate: three tiles of boards in an iron frame (a picture is asked for: REQ-ART-110)
  if (IMG.store_crate) dvCell('store_crate', 0, X, S, w / 2, 48); else {
    const H3 = 3 * TS, R = (a, b, c, d, col) => { ctx.fillStyle = col; ctx.fillRect(X + a, S + b, c, d); }; R(0, 0, w, H3, '#2a1a18');
    for (let i = 0; i < 5; i++) { const y = 10 + i * 16; R(4, y, w - 8, 14, i % 2 ? '#6e4630' : '#94663e'); R(4, y, w - 8, 2, i % 2 ? '#94663e' : '#bf9058'); R(18 + (i * 53) % 90, y + 6, 26, 2, '#4a2e22'); R(50 + (i * 71) % 80, y + 10, 16, 2, '#4a2e22'); }
    R(2, 2, w - 4, 8, '#6e4630'); R(2, 2, w - 4, 2, '#d4cede'); R(2, 4, w - 4, 2, '#bf9058'); R(2, H3 - 8, w - 4, 6, '#4a2e22');
    for (const a of [2, w / 2 - 6, w - 14]) { R(a, 2, 12, H3 - 4, '#4e4264'); R(a, 2, 2, H3 - 4, '#9a90aa'); R(a + 10, 2, 2, H3 - 4, '#342a48'); for (const b of [12, 44, 76]) R(a + 4, b, 4, 4, '#d4cede'); }
  }
  for (const b of ICS.balls) { const k = b.s, c = ICS.r[k], i = ((Math.floor(b.ang / (Math.PI / 2)) % 4) + 4) % 4; dvCell('roll_ice' + k, i, R2(b.x - cx) - c, R2(b.y - cy) - c * 2 + 4 + (b.hurt > 0 ? -2 : 0), c, c); }
  for (const r of ICS.runs) { const x = R2(r.x - cx), y = R2(r.y - cy); if (IMG.melt_run) { cellS('melt_run', Math.floor(r.t * 12) % 4, x - 56, y - 10, 2); continue; } ctx.fillStyle = '#4a7eb6'; ctx.fillRect(x - 44, y - 4, 48, 4); ctx.fillStyle = '#c4e8ff'; ctx.fillRect(x - 30, y - 6, 30, 2); ctx.fillRect(x + 2, y - 6, 6, 4); }
}
{
  const ld = World.load; World.load = function () { ICS.fill = []; ICS.balls = []; ICS.runs = []; ICS.t = 1.5; ICS.sh = 0; const r = ld.apply(this, arguments); if (icsHere()) icsGrid(); return r; };
  const up = World.update; World.update = function (dt) { const r = up.apply(this, arguments); if (icsHere() && this.hero && !this.busy) icsStep(dt); return r; };
  const ta = World.tileAt; World.tileAt = function (x, y) { return icsTiles && x >= ICS.pit[0] && x <= ICS.pit[1] && y >= ICS.pit[2] - 3 && y < ICS.pit[3] ? '.' : ta.call(this, x, y); }; // the tile pass sees no rock where the crate is
  const dr = World.draw; World.draw = function () { icsTiles = icsHere(); try { return dr.apply(this, arguments); } finally { icsTiles = false; } };
  const dh = drawHits; drawHits = function (cx, cy, back) { if (back && icsHere()) icsDraw(cx, cy); return dh.apply(this, arguments); };
  const hh = hurtHero; hurtHero = function (atk, kind, src, o) { if (o && o.freeze && P.eq.acc === 'storescarf') arguments[3] = Object.assign({}, o, { freeze: 0 }); return hh.apply(this, arguments); };
}
window.tIcs = { S: ICS, n: icsN, top: icsTop, fill: icsFill }; // tests only
window.hurtHeroT = window.hurtHeroT || ((...a) => hurtHero(...a));
