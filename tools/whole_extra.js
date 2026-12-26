// what the bot of whole.js does with fire and ice: every lamp, bowl, ice wall and water of the map gets the element it asks for
(() => {
  let n = 0;
  window.__goal = P => { if (P.tale) return null; const q = (__dbg.questList()[0] || [])[1] || ''; return /왕좌로 가자/.test(q) ? (P.flags.sirinDone || B.visits.citadel2 ? 'citadel2' : 'citadel1') : /얼음 성채」로 가서/.test(q) ? (P.flags.gateCit ? 'citadel1' : 'snow2') : /서리골/.test(q) && P.flags.gateSnow ? 'snow2' : null; };
  window.__page = T => { const s = T && T.ember; if (!s) return false; if (s.res) { __dbg.hold('atk', false); return true; } const n = (T.steps || []).find(([a, b]) => s.t >= a - 0.9 && s.t < b); __dbg.hold('atk', s.f < (n ? 0.24 : 0.75)); return true; }; // the small flame held in two hands: a steady hand
  window.__extra = (B, R) => {
    if (!window.__r2) return false; n++; if (n % 25) return false; const W = __dbg.World, P = __dbg.P, hit = (x, y, el) => __r2.hit(x * 32 + 16, y * 32 - 40, el);
    if (P.tale === 2) { if (R(3) === 0 && P.flags.duoSwap) __dbg.pressKey('duo'), setTimeout(() => __dbg.releaseKey('duo'), 5); for (const G of __r2.R2G[W.id] || []) { if (P.flags[G.flag]) continue; if (G.t === 'ice') hit(G.x[0], G.y[1], 'fire'); else if (G.t === 'water') hit(G.x[0] + 2, G.y, 'ice'); else for (const L of G.list) hit(L.x, L.y, L.el === 'both' ? (n % 50 ? 'ice' : 'fire') : L.el); } }
    const K = __r2.KB[W.id]; if (K && !P.flags[K.flag]) for (const b of K.bowls) hit(b.x, b.y, K.el);
    const el = P.hero === 'kael' ? (n % 50 ? 'ice' : 'fire') : 'fire'; for (const e of W.ents) if (e.type === 'obj' && W.vis(e) && R(3) === 0) __r2.hit(e.x, e.y - 40, el);
    return false;
  };
})();
