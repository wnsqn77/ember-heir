// ===================== 「자루 길 시간 재기」 (2026-12-26, IDEAS 130차-1, 5) =====================
// The way of 11zyzv against the clock: it starts when he leaves the first ledge and stops when he stands on the last one. A fall into the first gap starts it anew, any other fall only costs time. Three marks, each paid once; the best time stands on Tom's outing map.
// And a struck sack shakes the bough it hangs from: some leaves come down.
// New flags only: sackBest (tenths of a second), sackPay (marks paid).
const SKR = { from: 14, to: 92, pay: [[25, 200], [17, 500], [12, 1000]], on: 0, t: 0, show: 0, last: 0, isNew: 0, leaves: [] };
OUTING.sack.rec = () => P.flags.sackBest ? `${(P.flags.sackBest / 10).toFixed(1)}초` : '';
const skrNext = () => SKR.pay.find(p => !P.flags.sackBest || P.flags.sackBest > p[0] * 10);
function skrDone() {
  SKR.on = 0; SKR.show = 4; const f = P.flags, s = Math.round(SKR.t * 10), was = f.sackBest || 0; SKR.last = s; timeNote('sack', s); /* 11zyzy */ SKR.isNew = !was || s < was ? 1 : 0; if (SKR.isNew) f.sackBest = s;
  let g = 0, n = f.sackPay || 0; while (n < SKR.pay.length && s <= SKR.pay[n][0] * 10) { g += SKR.pay[n][1]; n++; } f.sackPay = n; if (g) { P.gold += g; Snd.sfx('coin'); } else Snd.tone(880, 0.12, 'triangle', 0.05);
  const nx = skrNext(); toast(`자루 길 ${(s / 10).toFixed(1)}초${SKR.isNew && was ? ', 새 기록' : ''}${g ? `, +${g}G` : ''}`, UI.accent); if (nx) toast(`다음 목표는 ${nx[0]}초`, UI.dim);
}
function skrLeaves(m) { for (let i = 0; i < 7; i++) SKR.leaves.push({ x: m.x + m.w / 2 + rnd(-70, 70), y: m.y - rnd(150, 230), v: rnd(46, 84), a: rnd(0, 6), t: 0, c: Math.floor(rnd(0, 3)) }); if (SKR.leaves.length > 60) SKR.leaves.splice(0, SKR.leaves.length - 60); }
{
  const ld = World.load; World.load = function () { SKR.on = SKR.t = SKR.show = SKR.ready = 0; SKR.leaves.length = 0; return ld.apply(this, arguments); };
  const dg = dmgMon; dmgMon = function (m, o) { const r = dg.apply(this, arguments); if (m && m.sk && r > 0) skrLeaves(m); return r; };
  const hu = heroUpdate; heroUpdate = function (h, dt) {
    const r = hu.apply(this, arguments); if (h !== World.hero || !skwHere()) return r; for (const q of SKR.leaves) { q.t += dt; q.y += q.v * dt; q.x += Math.sin(q.t * 3 + q.a) * 40 * dt; } SKR.leaves = SKR.leaves.filter(q => q.t < 4); SKR.show = Math.max(0, SKR.show - dt); if (World.busy || h.dead) return r;
    const c = heroCX() / TS; if (SKR.on) SKR.t += dt; if (h.onGround && c < SKR.from + 0.4) { SKR.on = 0; SKR.t = 0; SKR.ready = 1; } else if (SKR.ready && !h.onGround && c < SKR.from + 6) { SKR.ready = 0; SKR.on = 1; SKR.t = 0; SKR.show = 0; } else if (SKR.on && h.onGround && c >= SKR.to) skrDone();
    return r;
  };
  const dh = drawHits; drawHits = function (cx, cy, back) {
    const r = dh.apply(this, arguments); if (!back && skwHere()) for (const q of SKR.leaves) { const X = R2(q.x - cx), Y = R2(q.y - cy), s = Math.sin(q.t * 3 + q.a) > 0; pxRect(X, Y, s ? 10 : 6, s ? 4 : 8, ['#52783a', '#8cae52', '#8cae52'][q.c]); pxRect(X + (s ? 2 : 0), Y + 2, 2, 2, '#1c3024'); } return r;
  };
  const hd = drawHUD; drawHUD = function () {
    const r = hd.apply(this, arguments); if (!skwHere() || !(SKR.on || SKR.show > 0) || World.busy) return r; const f = P.flags, s = `${(SKR.on ? SKR.t : SKR.last / 10).toFixed(1)}초${f.sackBest ? `   최고 ${(f.sackBest / 10).toFixed(1)}초` : ''}`, w = R2(txtW(s, 24)) + 28;
    win(350, 62, w, 40); txt(s, 364, 70, !SKR.on && SKR.isNew ? UI.accent : UI.text, 24); /* left of the toasts, under the place's name */ return r;
  };
}
window.tSackRun = { S: SKR }; // tests only
