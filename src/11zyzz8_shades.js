// ===================== 「고목의 그림자」 (2026-12-26, IDEAS 133차-5) =====================
// The shade of one's best run (11zyzx) on three more timed ways: up the hollow tree (11zh), Tom's outing (11zyzh), the ember run (11zyz). In the tree it stands on shelves that cannot be seen, and carries a pale light: following oneself is a way to read the dark.
// One table: each game gives its clock and two places on the way where the gap is told. The end of a run is heard from timeNote (11zyzy). The first run after this came is written down whatever its time; then only a faster one.
// New save field: P.shades { game: { l, t, p, s } } as P.sackRec, but SDS.hz times a second.
const SDS = { hz: 10, max: 90, far: 140, id: null, t: 0, buf: [], split: [], G: {
  hollow: { map: 'hollowtree', clock: () => HOL.run != null ? gameTime - HOL.run : null, at: [h => h.y + h.h <= 26 * TS + 2, h => h.y + h.h <= 15 * TS + 2], glow: 1 },
  picnic: { map: 'picnic', clock: () => PIC.run === 1 ? PIC.t : null, at: [() => heroCX() > 51 * TS, () => heroCX() > 73 * TS] },
  ember: { map: EMR.map, clock: () => EMR.run ? EMR.t : null, at: [() => EMR.lit[1], () => EMR.lit[2]] } } };
const sdsRec = () => SDS.id && (P.shades || {})[SDS.id] || null;
function sdsAt(R, t) { // null: it has arrived
  const s = R.s, n = s.length / 3, k = t * SDS.hz, i = Math.floor(k); if (i < 0 || i >= n) return null; const j = Math.min(n - 1, i + 1), a = i * 3, b = j * 3, q = Math.abs(s[b] - s[a]) > SDS.far || Math.abs(s[b + 1] - s[a + 1]) > SDS.far ? 0 : k - i;
  return { x: lerp(s[a], s[b], q), y: lerp(s[a + 1], s[b + 1], q), frame: s[a + 2] >> 1, face: s[a + 2] & 1 ? -1 : 1 };
}
const sdsNow = () => { const R = sdsRec(); return R && World.hero ? sdsAt(R, SDS.t) : null; };
function sdsStep(h) {
  const id = Object.keys(SDS.G).find(k => SDS.G[k].map === World.id && SDS.G[k].clock() != null) || null; if (!id) { SDS.id = null; return; } const G = SDS.G[id], t = G.clock();
  if (id !== SDS.id || t < SDS.t) { SDS.id = id; SDS.buf = []; SDS.split = []; if (sdsRec() && !P.flags.shdTip) { P.flags.shdTip = 1; toast('옅은 그림자는 가장 빨랐던 때의 나다', UI.accent); } } // a new run, or the same begun again
  SDS.t = t; const B = SDS.buf; if (h.dead) return; while (B.length / 3 <= t * SDS.hz && B.length / 3 <= SDS.max * SDS.hz) B.push(Math.round(h.x), Math.round(h.y), heroFrame(h) * 2 + (h.face < 0 ? 1 : 0));
  if (h.onGround) G.at.forEach((f, i) => { if (SDS.split[i] == null && f(h)) { SDS.split[i] = Math.round(t * 10); const R = sdsRec(); if (R && R.p && R.p[i]) shdGap(SDS.split[i] - R.p[i]); } });
}
{
  const hu = heroUpdate; heroUpdate = function (h) { const r = hu.apply(this, arguments); if (h === World.hero && World.m && !World.busy) sdsStep(h); return r; };
  const tn = timeNote; timeNote = function (id, s) {
    const r = tn.apply(this, arguments); if (SDS.G[id] && SDS.G[id].map === World.id && SDS.buf.length > 15 && s <= SDS.max * 10) { const A = P.shades = P.shades || {}, R = A[id]; if (!R || s < R.t) A[id] = { l: heroLook(), t: s, p: SDS.split.slice(), s: SDS.buf.slice(0, (Math.floor(s / 10 * SDS.hz) + 2) * 3) }; } SDS.id = null; SDS.buf = []; return r;
  };
  const ld = World.load; World.load = function () { SDS.id = null; SDS.buf = []; const r = ld.apply(this, arguments);
    if (this.m && this.hero && SDS.G.hollow.map === this.id) this.ents.push({ type: 'sp', id: 'sdsLight', get x() { const q = sdsNow(); return q ? q.x + 11 : -999; }, get y() { const q = sdsNow(); return q ? q.y + 40 : -999; }, get light() { return sdsNow() ? 90 : 0; } }); return r; };
  const dh = drawHits; drawHits = function (cx, cy, back) { if (back) { const R = sdsRec(), q = R && sdsNow(); if (q) shdPaint(R.l, q, cx, cy); } return dh.apply(this, arguments); };
}
window.tShades = { S: SDS, now: () => sdsNow(), rec: id => (P.shades || {})[id] }; // tests only
