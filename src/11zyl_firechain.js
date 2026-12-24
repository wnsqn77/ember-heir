// ===================== 「불 놓을 순서」 + 「그을린 자리」 (2026-12-24, IDEAS 91차-1·91차-5) =====================
// The things that burn hand the fire on: a burning bale or log lights the grass it rolls over, burning grass lights what rolls through it, a bursting bale throws
// sparks, a spark lights the grass or the bale it lands on, and a burning monster carries the fire into the grass. Three things or more in one run are counted aloud.
// More dry grass where bales, logs and banners are. Rian is never hurt by any of it. Sparks leave the game's own scorch mark (07r) for a moment.
// Damage of each thing is unchanged; a log only sets alight what it hits. New flag only: chainTip.
GRASS.plains.push([32, 39, 30], [119, 123, 29]); GRASS.forest = [[71, 76, 14], [97, 104, 26]]; GRASS.mines1 = [[31, 38, 23], [74, 81, 23]]; GRASS.mines2 = [[51, 60, 25]];
const FCH = { n: 0, t: -9, gap: 5, stay: 3, sparks: 6 };
function fireLink(x, y) { // one thing has lit another
  FCH.n = gameTime - FCH.t < FCH.gap && gameTime >= FCH.t ? FCH.n + 1 : 1; FCH.t = gameTime; FCH.best = Math.max(FCH.best || 0, FCH.n); if (FCH.n < 2) return;
  floatW(x, y - 70, `불길 ×${FCH.n + 1}`, '#ffa630', 24, 1); if (!P.flags.chainTip) { P.flags.chainTip = 1; toast('불길이 옮겨붙었다! 처음 붙일 자리를 잘 고르자', UI.accent); }
}
const grassAt = (x, y, near = 0) => GRS.cells.find(c => Math.abs(c.x * TS + TS / 2 - x) <= TS / 2 + near && y > c.y * TS - 40 && y < c.y * TS + 12);
function grassCatch(c) { // lit by a thing, not by the grass beside it
  if (!c || c.s) return false; const fresh = !GRS.cells.some(o => o.p === c.p && o.s === 1); grassLight(c); if (fresh) fireLink(c.x * TS + TS / 2, c.y * TS); return true;
}
function baleCatch(L, dir) { // a bale at rest catches fire and breaks loose
  Object.assign(L, { st: 'roll', vx: dir * L.K.v, vy: -140, t: 0, hit: new Set(), n: 0, foe: null }); hayLight(L); fireLink(L.x, L.y);
}
function sootAt(x, y, w = 44) { FCH.marks = (FCH.marks || 0) + 1; fxMark('soot', x, y - 1, FCH.stay, { w }); }
function sparkLand(s) {
  const fy = Math.floor(s.y / TS) * TS; if (s.y - fy < 14) sootAt(s.x, fy); grassCatch(grassAt(s.x, fy));
  const L = logMap === World.m && logs.find(l => l.st === 'rest' && l.K.prop === 'hay' && Math.abs(l.x - s.x) < 40 && Math.abs(l.y - s.y) < 50); if (L) baleCatch(L, Math.sign(s.vx) || 1);
}
{
  const hb = hayBurst; hayBurst = function (L) {
    const r = hb.apply(this, arguments); sootAt(L.x, L.y, 100);
    for (let i = 0; i < FCH.sparks; i++) flagSparks.push({ x: L.x, y: L.y - 30, vx: (i - (FCH.sparks - 1) / 2) * 75 + rnd(-20, 20), vy: rnd(-260, -160), t: 0, prop: 'hay' });
    return r;
  };
  const ls = logStep; logStep = function (L, dt) {
    if (L.st !== 'roll') L.fl = 0;
    else if (!L.foe && (L.K.prop === 'hay' || L.K.prop === 'log')) {
      const hay = L.K.prop === 'hay', c = grassAt(L.x, L.y, 6);
      if (hay ? L.lit : L.fl) { if (c) grassCatch(c); }
      else if (c && c.s === 1) { if (hay) hayLight(L); else { L.fl = 1; Snd.sfx('fire'); } fireLink(L.x, L.y); }
      if (L.fl) {
        if (Math.random() < dt * 24) emit(L.x + rnd(-30, 30), L.y - rnd(8, 34), 1, { cols: FIRE, ang: -Math.PI / 2, spread: 0.5, smin: 40, smax: 130, grav: -90, size: 5, lmax: 0.5, layer: 1 });
        for (const m of L.hit) if (m.alive && !m.boss && !m.burn && (m.d.fire ?? 1) >= 0.5) m.burn = { t: 3, k: 0, dps: Math.max(1, Math.round(hstat('mag') * 0.25)), prop: 'log' };
      }
    }
    return ls.apply(this, arguments);
  };
  const ld = World.load; World.load = function () { FCH.n = 0; FCH.t = -9; return ld.apply(this, arguments); };
  const up = World.update; World.update = function (dt) {
    const r = up.call(this, dt); if (!this.hero || this.busy) return r;
    if (GRS.cells.length) for (const m of this.mons) if (m.alive && m.burn && m.onGround !== false) { const c = grassAt(m.x + m.w / 2, m.y + m.h); if (c && !c.s) grassCatch(c); }
    return r;
  };
  const dh = drawHits; drawHits = function (cx, cy, back) {
    const r = dh.apply(this, arguments);
    if (back && logMap === World.m) for (const L of logs) if (L.fl) { const x = R2(L.x - cx), y = R2(L.y - cy) - 20; if (x > -80 && x < W + 80) { drawFlame(x - 22, y, 1); drawFlame(x + 20, y + 2, 0.9); drawFlame(x, y - 8, 1.3); } }
    return r;
  };
}
window.tChain = () => ({ n: FCH.n, best: FCH.best || 0, marks: FCH.marks || 0, grass: GRS.cells.map(c => [c.x, c.y, c.s, c.p]) }); window.tChain0 = () => { FCH.n = 0; FCH.best = 0; FCH.marks = 0; FCH.t = -9; }; // tests only
