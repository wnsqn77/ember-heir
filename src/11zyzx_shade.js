// ===================== 「기록의 그림자」 (2026-12-26, IDEAS 131차-5) =====================
// On the sack way (11zyzw) the best run is written down: where he was and how he looked, fifteen times a second. The next time a pale shade runs it beside him, from the same leap; on the second and third ledge he is told how far before or behind it he is.
// The shade touches nothing. A run longer than SHD.max is not written down.
// New save field: P.sackRec { l: look, t: tenths of a second, p: [time on the 2nd ledge, on the 3rd], s: [x, y, frame * 2 + (faces left)] ... }. New flag: shdTip.
const SHD = { hz: 15, max: 40, far: 90, ledge: [27, 54], buf: [], split: [], t: 0 };
const shdOn = () => skwHere() && SKR.on && P.sackRec && P.sackRec.s && P.sackRec.s.length > 5;
function shdAt(t) { // where the shade is at that time; null: it has arrived
  const s = P.sackRec.s, n = s.length / 3, k = t * SHD.hz, i = Math.floor(k); if (i >= n) return null; const j = Math.min(n - 1, i + 1), a = i * 3, b = j * 3, q = Math.abs(s[b] - s[a]) > SHD.far || Math.abs(s[b + 1] - s[a + 1]) > SHD.far ? 0 : k - i; // carried back by the net: no gliding
  return { x: lerp(s[a], s[b], q), y: lerp(s[a + 1], s[b + 1], q), frame: s[a + 2] >> 1, face: s[a + 2] & 1 ? -1 : 1 };
}
function shdSplit(i, t) {
  SHD.split[i] = Math.round(t * 10); const R = P.sackRec; if (!R || !R.p || !R.p[i]) return; shdGap(SHD.split[i] - R.p[i]);
}
function shdGap(d) { // tenths before (-) or behind the shade; also 11zyzz8
  floatW(heroCX(), World.hero.y - 40, d === 0 ? '나란히' : `${(Math.abs(d) / 10).toFixed(1)}초 ${d < 0 ? '앞섬' : '뒤짐'}`, d <= 0 ? '#ffe070' : '#82b6e2', 24);
}
const shdCache = {};
function shdPaint(l, q, cx, cy) { // the look l at q; also 11zyzz8
  const sh = q && heroSheet(l), col = isKael() ? '#ffa630' : '#82b6e2', h = World.hero; if (!sh) return; const key = l + col; if (!shdCache[key]) { shdCache[key] = silhouette(sh, col); shdCache[key].facesLeft = sh.facesLeft; }
  ctx.globalAlpha = 0.5; drawHeroSpriteRaw(shdCache[key], q.frame, q.x + h.w / 2 - cx, q.y + h.h - cy, q.face); ctx.globalAlpha = 1;
}
{
  const hu = heroUpdate; heroUpdate = function (h) {
    const was = SKR.on, r = hu.apply(this, arguments); if (h !== World.hero || !skwHere()) return r;
    if (SKR.on && !was) { SHD.buf = []; SHD.split = []; if (P.sackRec && !P.flags.shdTip) { P.flags.shdTip = 1; toast('옅은 그림자는 가장 빨랐던 때의 나다', UI.accent); } }
    if (SKR.on && !World.busy && !h.dead) {
      while (SHD.buf.length / 3 <= SKR.t * SHD.hz && SHD.buf.length / 3 <= SHD.max * SHD.hz) SHD.buf.push(Math.round(h.x), Math.round(h.y), heroFrame(h) * 2 + (h.face < 0 ? 1 : 0));
      if (h.onGround) SHD.ledge.forEach((x, i) => { if (SHD.split[i] == null && heroCX() >= x * TS) shdSplit(i, SKR.t); });
    }
    return r;
  };
  const sd = skrDone; skrDone = function () { const r = sd.apply(this, arguments), R = P.sackRec; if (SKR.last <= SHD.max * 10 && SHD.split.length === 2 && (!R || SKR.last < R.t)) P.sackRec = { l: heroLook(), t: SKR.last, p: SHD.split.slice(), s: SHD.buf.slice() }; return r; };
  const dh = drawHits; drawHits = function (cx, cy, back) {
    if (back && shdOn()) shdPaint(P.sackRec.l, shdAt(SKR.t), cx, cy);
    return dh.apply(this, arguments);
  };
}
window.tShade = { S: SHD, at: shdAt, on: () => !!shdOn() }; // tests only
