// ===================== 「발자국을 따라」 (2026-12-25, IDEAS 120차-1) =====================
// On the snowfields a trail of prints that are not the hero's leads to a heap of snow. Small round ones: something was hidden there (coins, now and then a potion, a pelt or an elixir).
// Wide ones with claws: a wolf waits inside, stronger than the others and worth more. A blow opens the heap. One at a time; the next lies somewhere else a while after. New flag only: trailTip.
const TRL = { at: { snow1: [[81, 91, 21], [103, 112, 28], [133, 144, 12], [100, 110, 21], [125, 133, 32]], snow2: [[8, 16, 14], [50, 59, 42]] }, again: 75, away: 700, step: { gift: 24, beast: 42 }, beast: 0.4, see: 300, r: 30, h: 34, gold: 160, pay: 3, cols: ['#fffaf0', '#c4e8ff', '#82b6e2'] }; // first and last tile, row of the ground
let trl = null, trlMap = null, trlT = 0, trlLast = -1;
const trlFlat = ([a, b, y]) => { for (let x = a; x <= b; x++) if (!solidT(x, y) || solidT(x, y - 1) || solidT(x, y - 2)) return false; return true; };
function trlLay(force, kind) {
  const L = TRL.at[World.id] || [], ok = L.map((s, i) => i).filter(i => i !== trlLast && trlFlat(L[i]) && (force || Math.abs((L[i][0] + L[i][1]) / 2 * TS - heroCX()) > TRL.away)); if (!ok.length) return false;
  const i = pick(ok), [a, b, y] = L[i], right = Math.random() < 0.5, from = (right ? a : b + 1) * TS, to = ((right ? b - 1 : a + 2)) * TS, d = right ? 1 : -1, prints = [], kd = kind || (Math.random() < TRL.beast ? 'beast' : 'gift');
  for (let x = from + d * 16, k = 0; (to - x) * d > 34; x += d * TRL.step[kd], k++) prints.push([x + (k % 2 ? 3 : -3), k % 2]);
  trlLast = i; trl = { x: to, y: y * TS, d, kind: kd, prints, st: 'lie', t: 0 }; return true;
}
function trlOpen(o) {
  const T = trl; T.st = 'open'; T.t = 0; trlT = 0; Snd.noise(0.3, 0.12, 900, 0, 1, 300); emit(T.x, T.y - 14, 26, { cols: TRL.cols, ang: -Math.PI / 2, spread: 1.3, smin: 80, smax: 300, grav: 700, size: 6, lmin: 0.3, lmax: 0.8, layer: 1 });
  if (T.kind === 'gift') { const g = Math.round(TRL.gold * rnd(0.8, 1.2)), it = Math.random(); Snd.sfx('coin'); dropGold(T.x, T.y - 20, g); if (it < 0.5) dropItem(T.x, T.y - 20, it < 0.04 ? 'elixir' : it < 0.2 ? 'pelt' : 'hipotion'); floatW(T.x, T.y - 70, '누가 묻어 둔 것이다', '#ffe070', 24); return; }
  packRoom(); const m = T.foe = spawnMon('frostwolf', T.x, T.y, { respawn: false }); m.spawnT = 0; m.packed = 1; m.trail = 1; m.max = m.hp = Math.round(m.max * 1.6); m.d = Object.assign({}, m.d, { gold: m.d.gold * TRL.pay }); m.angry = 9; m.face = Math.sign(heroCX() - T.x) || 1; m.vy = -380; m.vx = m.face * 60; m.onGround = false; Snd.sfx('shatter'); shake(3); floatW(T.x, T.y - 80, '숨어 있었다!', '#ef6a3a', 24);
}
function trlStep(dt) {
  if (!trl) { trlT += dt; if (trlT > TRL.again) { trlT = TRL.again - 5; if (trlLay()) trlT = 0; } return; }
  const T = trl; T.t += dt; if (T.st === 'open') { if (T.t > 1.5) trl = null; return; } if (!trlFlat([Math.floor(T.x / TS) - 1, Math.floor(T.x / TS), T.y / TS])) { trl = null; return; }
  const h = World.hero, near = !h.dead && Math.abs(heroCX() - T.x) < TRL.see && Math.abs(h.y + h.h - T.y) < 90; if (near && !P.flags.trailTip) { P.flags.trailTip = 1; toast('발자국이 눈더미에서 끊긴다. 쳐서 헤쳐 보자', UI.accent); }
  if (T.kind === 'beast' && near && Math.random() < dt * 1.2) { T.shakeT = 0.25; emit(T.x + rnd(-14, 14), T.y - 24, 2, { cols: TRL.cols, ang: -Math.PI / 2, spread: 0.6, smin: 20, smax: 60, grav: 200, size: 4, lmax: 0.4, layer: 1 }); } T.shakeT = Math.max(0, (T.shakeT || 0) - dt);
  for (const o of World.hits) if (!o.dead && o.w && !(o.delay && o.t < o.delay) && Math.abs(o.x - T.x) < o.w / 2 + TRL.r && Math.abs(o.y - (T.y - TRL.h / 2)) < (o.h || 8) / 2 + TRL.h / 2 + 14) { trlOpen(o); break; }
}
function trlDraw(cx, cy) {
  const T = trl, a = T.st === 'open' ? qa(1 - T.t / 1.5) : 1, Y = R2(T.y - cy); if (Y < -20 || Y > VIEW_H + 60) return; ctx.globalAlpha = a;
  for (const [px, k] of T.prints) { const X = R2(px - cx); if (X < -20 || X > W + 20) continue;
    if (IMG.print_claw) cellS(T.kind === 'gift' ? 'print_small' : 'print_claw', k, X - (T.kind === 'gift' ? 9 : 13), Y + 1, 2, T.d < 0);
    else if (T.kind === 'gift') { pxRect(X - 4, Y + 2, 8, 4, '#4a7eb6'); pxRect(X - 4, Y + 6, 8, 2, '#c4e8ff'); if (k) pxRect(X + T.d * 8 - 2, Y + 2, 4, 2, '#82b6e2'); }
    else { pxRect(X - 8, Y + 2, 16, 6, '#2e5284'); pxRect(X - 8, Y + 8, 16, 2, '#c4e8ff'); for (const q of [-6, 0, 6]) pxRect(X + T.d * 12 - 2 + (q ? 0 : T.d * 2), Y + 2 + (q + 6) / 3, 4, 2, '#1e3458'); } }
  if (IMG.snow_heap) cellF('snow_heap', T.st === 'open' ? 3 : T.kind === 'gift' ? 0 : Math.floor(gameTime * 0.7) % 3 === 0 ? 2 : 1, T.x - cx + (T.shakeT > 0 ? (Math.floor(gameTime * 30) % 2 ? 2 : -2) : 0), Y + 4, 2);
  else if (T.st === 'lie') { const X = R2(T.x - cx) + (T.shakeT > 0 ? (Math.floor(gameTime * 30) % 2 ? 2 : -2) : 0); // a stepped heap, light from the upper left
    [[60, 6], [52, 6], [44, 6], [32, 6], [20, 4]].reduce((y, [w, h], i) => { pxRect(X - w / 2 - 2, y - h, w + 4, h, '#2e5284'); pxRect(X - w / 2, y - h, w, h, '#c4e8ff'); pxRect(X - w / 2, y - h, w * 0.6, h, '#fffaf0'); pxRect(X + w / 2 - 8, y - 2, 8, 2, '#82b6e2'); return y - h; }, Y + 4); pxRect(X - 8, Y - 26, 18, 2, '#2e5284');
    if (T.kind === 'gift') { pxRect(X + 4, Y - 18, 8, 4, '#bf9058'); pxRect(X + 4, Y - 18, 8, 2, '#e6c48e'); } else if (Math.floor(gameTime * 0.7) % 3 === 0) { pxRect(X - 8, Y - 14, 4, 2, '#1e1830'); pxRect(X + 2, Y - 14, 4, 2, '#1e1830'); } } // a strap sticks out, or two eyes open now and then
  ctx.globalAlpha = 1;
}
{
  const ld = World.load; World.load = function () { trl = null; trlMap = null; trlT = 0; trlLast = -1; const r = ld.apply(this, arguments); if (this.m && TRL.at[this.id] && !this.arena && !this.fight) { trlMap = this.m; trlLay(); } return r; };
  const hu = heroUpdate; heroUpdate = function (h, dt) { const r = hu.apply(this, arguments); if (trlMap && trlMap === World.m && h === World.hero && !World.busy) trlStep(dt); return r; };
  const dh = drawHits; drawHits = function (cx, cy, back) { if (!back && trl && trlMap === World.m) trlDraw(cx, cy); return dh.apply(this, arguments); };
}
window.tTrail = () => trl; window.tTrailLay = k => { trl = null; return trlLay(1, k); }; window.tTrailS = TRL; window.tTrailT = t => { trlT = t; }; // tests only
