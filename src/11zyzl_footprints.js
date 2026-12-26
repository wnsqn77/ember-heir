// ===================== 「발자국」 (2026-12-25, IDEAS 119차-5) =====================
// On snow (and on the ash of the scorched path) every step of the run leaves a pressed print for a few seconds. Out of cold water the shoes are wet: dark prints anywhere, smaller and smaller. A fire skill dries them with a puff of steam;
// Kael's ice freezes them white. Look only: nothing is slowed, hurt or saved.
const FPR = { soft: { snow: 'snow', ashwood: 'ash' }, snow: 5, wet: 3.2, wetT: 5, max: 48, list: [], map: null, sole: 6 };
{
  const up = heroUpdate; heroUpdate = function (h) {
    if (FPR.map !== World.m) { FPR.map = World.m; FPR.list.length = 0; h.wetT = 0; }
    const r = up.apply(this, arguments), dt = arguments[1]; if (h.dead || h.climb) return r;
    if (hazardUnder(h) === '~' && THEMES[World.m.theme].liquid !== 'lava') { h.wetT = FPR.wetT; h.iceT = 0; } else h.wetT = Math.max(0, (h.wetT || 0) - dt);
    if (!h.footfall || !h.onGround) return r; // told by 07v_footfeel
    const x = heroCX() - h.face * 4, y = h.y + h.h, tx = Math.floor(x / TS), ty = Math.floor((y + 4) / TS), snow = FPR.soft[World.m.theme] && solidT(tx, ty); if (!snow && !(h.wetT > 0) || !solidT(tx, ty) && !platT(tx, ty)) return r;
    FPR.list.push({ x, y: ty * TS, k: h.wetT > 0 ? 'wet' : FPR.soft[World.m.theme], t: 0, s: h.wetT > 0 ? 0.5 + h.wetT / FPR.wetT / 2 : 1, d: h.face }); if (FPR.list.length > FPR.max) FPR.list.shift(); return r;
  };
  const sp = skillPrep; skillPrep = function (id) {
    const r = sp.apply(this, arguments), h = World.hero, sk = SKILLS[id]; if (!h || !sk || sk.basic || !(h.wetT > 0)) return r; const ice = isKael() && !P.young; h.wetT = 0;
    if (ice) { for (const p of FPR.list) if (p.k === 'wet') { p.k = 'ice'; p.t = 0; } emit(heroCX(), h.y + h.h - 4, 8, { cols: ['#fffaf0', '#c4e8ff', '#82b6e2'], smin: 30, smax: 110, grav: 200, size: 4, lmax: 0.5, layer: 1 }); }
    else { for (const p of FPR.list) if (p.k === 'wet') p.t = Math.max(p.t, FPR.wet - 0.5); for (let i = 0; i < 9; i++) emit(heroCX() + rnd(-12, 12), h.y + rnd(20, h.h), 1, { cols: ['#fffaf0', '#d4cede'], ang: -Math.PI / 2, spread: 0.3, smin: 30, smax: 80, grav: -40, size: 6, lmin: 0.4, lmax: 0.9, layer: 1 }); Snd.noise(0.35, 0.05, 3000, 0, 1, 1200); }
    return r;
  };
  let last = 0; const dh = drawHits; drawHits = function (cx, cy, back) {
    if (!back && FPR.map === World.m && FPR.list.length) {
      const dt = clamp(gameTime - last, 0, 0.1); for (const p of FPR.list) p.t += dt; FPR.list = FPR.list.filter(p => p.t < (p.k === 'wet' ? FPR.wet : FPR.snow));
      for (const p of FPR.list) {
        const T = p.k === 'wet' ? FPR.wet : FPR.snow, X = R2(p.x - cx), Y = R2(p.y - cy) + 2, w = R2(FPR.sole * 2 * p.s); if (X < -20 || X > W + 20) continue; ctx.globalAlpha = qa(Math.min(1, (T - p.t) / (T * 0.4)) * 0.9);
        if (p.k === 'snow' && IMG.print_small) cellS('print_small', p.x & 32 ? 1 : 0, X - 9, Y + 1, 2, p.d < 0);
        else if (p.k === 'snow') { pxRect(X - w / 2, Y + 2, w, 4, '#4a7eb6'); pxRect(X - w / 2, Y + 6, w, 2, '#82b6e2'); } // a dent: shade above, light on the lower lip
        else if (p.k === 'ash') { pxRect(X - w / 2, Y + 2, w, 4, '#1e1830'); pxRect(X - w / 2, Y + 6, w, 2, '#9a90aa'); }
        else if (p.k === 'wet') { pxRect(X - w / 2, Y, w, 4, '#3a5a8a'); pxRect(X - w / 2 + 2, Y, 4, 2, '#a8cce8'); } else { pxRect(X - w / 2, Y - 2, w, 4, '#c4e8ff'); pxRect(X - w / 2 + (Math.floor(gameTime * 4) % 3) * 4, Y - 2, 2, 2, '#fffaf0'); }
      }
      ctx.globalAlpha = 1;
    }
    if (!back) last = gameTime; return dh.apply(this, arguments);
  };
}
window.tFeet = () => FPR.list.map(p => [Math.round(p.x), p.y, p.k, +p.t.toFixed(2)]); // tests only
window.tFeetDry = id => { const k = Object.keys(SKILLS).find(k => !SKILLS[k].basic && k !== id && SKILLS[k].type !== 'passive' && (P.hero === 'kael') === /ice|frost/.test(k)); skillPrep(k); return k; }; // tests only: any skill of the hero's own element
