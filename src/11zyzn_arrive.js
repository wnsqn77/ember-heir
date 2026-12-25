// ===================== 「들어선 자리」 (2026-12-25, test report T-20261225-1) =====================
// Coming into a map at its edge he was hit before he could move, and thrown back out. For a second and a half nothing hits him there, unless he strikes first or goes six tiles in; and a blow
// never carries him over the edge (08_core.js, h.pushT). Spikes, lava and falls hurt as always.
const ARR = 1.5;
{
  const ld = World.load; World.load = function (id, sp) { const r = ld.apply(this, arguments), h = this.hero; if (h) { h.arrT = (sp === 'L' || sp === 'R') && !this.arena && !this.fight ? ARR : 0; h.arrX = h.x; h.pushT = 0; } return r; };
  const hu = heroUpdate; heroUpdate = function (h, dt) { h.arrT = Math.abs(h.x - h.arrX) > 6 * TS ? 0 : Math.max(0, (h.arrT || 0) - dt); h.pushT = Math.max(0, (h.pushT || 0) - dt); return hu.apply(this, arguments); };
  const hh = hurtHero; hurtHero = function (atk, kind, src, o) { const h = World.hero; if (h && h.arrT > 0 && Math.abs(h.x - h.arrX) <= 6 * TS && !(o && o.pct) && !World.fight) return; const k = h && h.kb, r = hh.apply(this, arguments); if (h && h.kb > (k || 0)) h.pushT = 1; return r; };
  const tc = tryCast; tryCast = function () { const h = World.hero, t0 = h && h.castT, r = tc.apply(this, arguments); if (h && h.castT > (t0 || 0)) h.arrT = 0; return r; };
}
