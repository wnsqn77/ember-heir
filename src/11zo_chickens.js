// ===================== 「불로 모는 닭」 (IDEAS 58차-1): herding hens in Harben with near misses =====================
// ↑ at the pen beside Greta. The hens are out on the street; bring them back before the time runs out. Fire that passes over a hen sends her
// four tiles the way it flew. Come within two tiles and she flaps over your head to the far side. A blast scatters every hen near it.
// Second course (after the first is done): two hens and the rooster. He does not mind fire. He charges at Rian, so stand on the pen side
// and jump over him. Nobody is ever hurt. Rian only, once the holy fire is gone. New flags only: chkSeen, chkBest, chkBest2 (seconds), chkMed.
const CHK = { on: 0, t: 0, hens: [], pen: [12.3, 14.7], fl: 11, run: 235, runT: 0.55, near: 58, limit: [45, 60],
  course: [[[24, 0], [33, 0], [42, 0]], [[27, 0], [36, 0], [44, 1]]], med: [[20, 3, '금'], [30, 2, '은'], [99, 1, '동']] };
EQUIP.featherhat = { slot: 'acc', name: '닭 깃털 모자', spd: 3, luk: 2, price: 0, uniq: ['암탉 하나가 아직도 돌려 달라는 눈치다'] };
const chkHen = (f, rooster) => R => { // 18x16, facing right. f: 0 stand, 1 step, 2 wings up, 3 peck
  const b = rooster ? '#8e2230' : '#d4cede', l = rooster ? '#c63a34' : '#fffaf0', d = rooster ? '#4a1420' : '#9a90aa', o = '#0d0a14', hy = f === 3 ? 6 : 0, hx = f === 3 ? 1 : 0;
  R(3, 5, 10, 8, o); R(1, 3, 4, 7, o); R(10 + hx, 1 + hy, 6, 7, o);
  R(4, 6, 8, 6, b); R(4, 6, 8, 2, l); R(2, 4, 2, 5, rooster ? '#2e5284' : b); R(5, 11, 6, 1, d);
  R(11 + hx, 2 + hy, 4, 5, b); R(11 + hx, 2 + hy, 3, 1, l); R(13 + hx, 3 + hy, 1, 1, o); R(15 + hx, 4 + hy, 2, 1, '#ffa630'); R(12 + hx, hy, 3, 2, '#c63a34'); R(14 + hx, 6 + hy, 1, 2, '#c63a34');
  if (rooster) { R(0, 1, 3, 4, '#2e5284'); R(0, 0, 2, 2, '#4a7eb6'); R(11 + hx, hy - 1 < 0 ? 0 : hy - 1, 4, 2, '#ef6a3a'); }
  if (f === 2) { R(4, 0, 6, 7, o); R(5, 1, 4, 6, l); R(5, 5, 4, 1, d); } else R(5, 8, 5, 2, d);
  const a = f === 1 ? 5 : 6, c = f === 1 ? 10 : 9; R(a, 13, 1, 3, '#ffa630'); R(c, 13, 1, 3, '#ffa630'); if (f !== 2) { R(a, 15, 2, 1, '#ffa630'); R(c, 15, 2, 1, '#ffa630'); }
};
for (let f = 0; f < 4; f++) { defProp('chk_hen' + f, 18, 16, chkHen(f, 0), { scale: 2 }); defProp('chk_cock' + f, 18, 16, chkHen(f, 1), { scale: 2 }); }
defProp('chk_pen', 44, 9, R => { for (const x of [0, 20, 40]) { R(x, 0, 4, 9, '#2a1a18'); R(x + 1, 1, 2, 8, '#6e4630'); R(x + 1, 1, 1, 8, '#94663e'); } for (const x of [4, 24]) { R(x, 3, 16, 3, '#2a1a18'); R(x, 3, 16, 2, '#94663e'); } }, { scale: 2 }); // low, so the hens show over it

const chkOpen = () => !isKael() && !!P.flags.stolen && !P.flags.escortQ && !mainQ.raidNeeded();
placeObj('village', 13, 10, 'ⓨ', { type: 'obj', id: 'chkPen', prop: null, r: 40, cond: () => chkOpen() && !CHK.on, talk: () => chkTalk() });
const chkMake = (x, k, penned) => ({ x: x * TS, y: CHK.fl * TS, vx: 0, vy: 0, face: Math.random() < 0.5 ? 1 : -1, k, st: penned ? 'pen' : 'idle', t: rnd(0, 2), seen: new Set() });
function chkIdle() { CHK.on = 0; CHK.hens = [12.9, 13.6, 14.2].map(x => chkMake(x, 0, 1)); }
async function chkTalk() {
  const f = P.flags;
  if (!f.chkSeen) {
    f.chkSeen = 1;
    await say('그레타 할머니', '닭들이 추운지 자꾸 거리로 나가는구나. 네 불이 머리 위로 지나가면, 놀라서 불이 간 쪽으로 뛴단다.');
    await say('그레타 할머니', '너무 바짝 다가가지는 마라. 네 머리를 훌쩍 넘어 도로 달아날 게야.');
  }
  const L = ['암탉 셋을 몬다' + (f.chkBest ? ` (최고 ${f.chkBest.toFixed(1)}초)` : '')]; if (f.chkBest) L.push('암탉 둘과 수탉을 몬다' + (f.chkBest2 ? ` (최고 ${f.chkBest2.toFixed(1)}초)` : '')); L.push('그만둔다');
  const c = await choose(L, { cancel: L.length - 1 }); if (c == null || c < 0 || c === L.length - 1) return;
  CHK.on = 1; CHK.t = 0; CHK.c = c; CHK.hens = CHK.course[c].map(([x, k]) => chkMake(x, k)); Snd.sfx('ok');
  toast(c ? '수탉은 우리 쪽에 서서 뛰어넘자' : '닭 머리 위로 불꽃탄을 쏘자', UI.accent);
}
function chkEnd(win) {
  const f = P.flags, t = CHK.t, key = CHK.c ? 'chkBest2' : 'chkBest', was = f[key];
  if (!win) { Snd.sfx('bad'); toast('시간이 다 됐다. 닭들이 우리로 돌아갔다', UI.dim); chkIdle(); return; }
  if (!CHK.c) timeNote('hens', Math.round(t * 10)); /* 11zyzy */
  const [, med, nm] = CHK.med.find(m => t <= m[0]), hens = CHK.hens; chkIdle(); CHK.hens = hens; Snd.sfx('item');
  toast(`${t.toFixed(1)}초, ${nm}메달${was && t < was ? ' (새 기록)' : ''}`, UI.accent);
  f[key] = Math.round(Math.min(was || 999, t) * 10) / 10;
  if (!was) dropGold(heroCX(), World.hero.y + 20, 60);
  if (med === 3 && (f.chkMed || 0) < 3) runScript(() => give('featherhat'));
  f.chkMed = Math.max(f.chkMed || 0, med);
}
const chkFeather = (c, n) => emit(c.x, c.y - 16, n, { cols: c.k ? ['#c63a34', '#2e5284'] : ['#fffaf0', '#d4cede'], smin: 20, smax: 90, size: 4, grav: 120, lmax: 0.7, layer: 1 });
function chkRun(c, dir) { if (c.st !== 'idle' && c.st !== 'run') return; c.st = 'run'; c.t = CHK.runT; c.face = dir; c.vx = dir * CHK.run; if (c.y >= CHK.fl * TS) c.vy = -150; chkFeather(c, 4); Snd.sfx('talk'); }
function chkUpdate(dt) {
  const h = World.hero, floor = CHK.fl * TS, [p0, p1] = CHK.pen;
  if (CHK.on && !World.busy) { CHK.t += dt; if (CHK.t > CHK.limit[CHK.c]) return chkEnd(0); }
  if (CHK.on) for (const o of World.hits) {
    if (o.dead || o.el !== 'fire') continue;
    const fly = Math.abs(o.vx) > 100, cut = !fly && o.dir && (o.draw === 'slash' || o.kind === 'hyb'), blast = !fly && !cut && o.w >= 90;
    for (const c of CHK.hens) {
      if (c.k || c.seen.has(o) || o.y < floor - 130) continue; const dx = c.x - o.x;
      if ((fly && Math.abs(dx) < 26) || (cut && dx * o.dir > -20 && dx * o.dir < 128)) { c.seen.add(o); chkRun(c, fly ? Math.sign(o.vx) : o.dir); }
      else if (blast && Math.abs(dx) < o.w / 2 + 60) { c.seen.add(o); chkRun(c, Math.sign(dx) || 1); }
    }
  }
  for (const c of CHK.hens) {
    c.t -= dt; c.vy += 900 * dt; c.x += c.vx * dt; c.y += c.vy * dt; if (c.y >= floor) { c.y = floor; c.vy = 0; }
    c.x = clamp(c.x, 3 * TS, 60 * TS);
    if (c.st === 'pen') { if (c.t <= 0) { c.t = rnd(0.6, 2); c.vx = Math.random() < 0.5 ? 0 : (Math.random() < 0.5 ? -1 : 1) * 18; if (c.vx) c.face = Math.sign(c.vx); } if (c.x < p0 * TS + 10 || c.x > p1 * TS - 10) { c.vx = 0; c.x = clamp(c.x, p0 * TS + 11, p1 * TS - 11); } continue; }
    if (CHK.on && c.x < p1 * TS && c.y > floor - 40) { c.st = 'pen'; c.vx = 0; c.t = 0.5; c.x = Math.max(c.x, p0 * TS + 12); chkFeather(c, 8); Snd.sfx('ok'); if (CHK.hens.every(q => q.st === 'pen')) return chkEnd(1); continue; }
    if (!CHK.on || World.busy) { c.vx = 0; continue; }
    const dx = heroCX() - c.x, near = Math.abs(dx) < CHK.near && h.y + h.h > floor - 50;
    if (c.k) { // the rooster: look, lower the head, charge, rest
      if (c.st === 'idle' && c.t <= 0 && Math.abs(dx) < 260) { c.st = 'aim'; c.t = 0.45; c.face = Math.sign(dx) || 1; Snd.sfx('talk'); }
      else if (c.st === 'aim') { c.vx = 0; if (c.t <= 0) { c.st = 'charge'; c.t = 1.0; c.vx = c.face * 290; Snd.sfx('dash'); } }
      else if (c.st === 'charge') {
        if (Math.random() < 0.4) chkFeather(c, 1);
        if (Math.abs(dx) < 24 && h.y + h.h > floor - 24 && !(h.inv > 0) && !h.roll) { h.kb = 0.25; h.vx = c.face * 260; h.vy = -260; h.inv = 0.6; Snd.sfx('hit'); chkFeather(c, 6); c.t = 0; }
        if (c.t <= 0) { c.st = 'idle'; c.t = 0.8; c.vx = 0; }
      }
      continue;
    }
    if (c.st === 'run') { if (c.t <= 0) { c.st = 'idle'; c.t = rnd(1.2, 2.2); c.vx = 0; } }
    else if (c.st === 'over') { if (c.t <= 0 && c.y >= floor) { c.st = 'idle'; c.t = 1.5; c.vx = 0; } }
    if (c.st !== 'over' && near && c.t < CHK.runT - 0.25) { c.st = 'over'; c.t = 0.6; c.face = Math.sign(dx) || 1; c.vx = c.face * (160 + Math.abs(dx)) / 0.8; c.vy = -380; chkFeather(c, 8); Snd.sfx('talk'); }
    else if (c.st === 'idle' && c.t <= 0) { c.t = rnd(1, 2.4); c.vx = Math.random() < 0.6 ? 0 : 26 * (c.face = Math.random() < 0.5 ? -1 : 1); }
  }
}
{
  const ld = World.load;
  World.load = function () { const r = ld.apply(this, arguments); CHK.hens = []; CHK.on = 0; if (this.id === 'village' && chkOpen()) chkIdle(); return r; };
  const up = World.update;
  World.update = function (dt) { const r = up.call(this, dt); if (this.id === 'village' && this.hero && CHK.hens.length) chkUpdate(dt); return r; };
  const da = drawAllies;
  drawAllies = function (cx, cy) {
    if (World.id === 'village' && CHK.hens.length) {
      for (const c of CHK.hens) {
        const air = c.y < CHK.fl * TS - 2, f = air || c.st === 'run' ? (Math.floor(gameTime * 14) % 2 ? 2 : 1) : c.st === 'charge' ? Math.floor(gameTime * 14) % 2 : c.st === 'aim' ? 3 : c.vx ? Math.floor(gameTime * 6) % 2 : Math.floor(gameTime * 1.5 + c.x) % 3 === 0 ? 3 : 0;
        drawProp((c.k ? 'chk_cock' : 'chk_hen') + f, c.x + (c.st === 'aim' && Math.floor(gameTime * 20) % 2 ? 2 : 0), c.y, cx, cy, { flip: c.face < 0, hen: c });
      }
      drawProp('chk_pen', (CHK.pen[0] + CHK.pen[1]) / 2 * TS, CHK.fl * TS, cx, cy);
    }
    da(cx, cy);
  };
  const dw = World.draw;
  World.draw = function () {
    const r = dw.apply(this, arguments);
    if (this.id === 'village' && CHK.on && !this.busy) {
      const n = CHK.hens.filter(c => c.st === 'pen').length, s = `닭 ${n}/${CHK.hens.length}   ${Math.max(0, CHK.limit[CHK.c] - CHK.t).toFixed(1)}초`, w = txtW(s, 24) + 28;
      win(R2(W / 2 - w / 2), 20, R2(w), 40); txt(s, W / 2, 28, CHK.limit[CHK.c] - CHK.t < 10 ? UI.accent : UI.text, 24, 'center');
      const l = CHK.hens.filter(c => c.st !== 'pen').map(c => camScr(c.x, c.y)[0]); // where the hens off the screen are
      if (l.some(x => x < 0)) { ctx.fillStyle = UI.accent; for (let i = 0; i < 4; i++) ctx.fillRect(16 + i * 4, 420 - i * 4, 4, 8 + i * 8); }
      if (l.some(x => x > W)) { ctx.fillStyle = UI.accent; for (let i = 0; i < 4; i++) ctx.fillRect(W - 20 - i * 4, 420 - i * 4, 4, 8 + i * 8); }
    }
    return r;
  };
}
window.CHK = CHK; // test hook
