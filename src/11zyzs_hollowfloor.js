// ===================== 「소리로 찾는 빈 바닥」 (2026-12-26, IDEAS 126차-1) =====================
// Seven places where the ground is hollow. The step there booms instead of ticking, and dust leaks out of the cracks, so it can be found with the sound off too. A plunge (11zyzj) from the top of a full jump, the quake
// skill or anything else that beats the ground (the golem, a heavy enemy) breaks the lid and a buried chest comes up. All seven: the thud stone, a plunge that counts as two tiles higher.
// New flags only: ub1..7 (the lids), ubTip, ubAll; chests chest_ub1..7. No ground is taken away: it stays as flat as before.
const UBF = { at: [['plains', 27, 29, 'gold', 300], ['forest', 96, 34, 'hipotion', 3], ['mines1', 57, 32, 'gold', 500], ['mines2', 101, 25, 'hiether', 2], ['snow1', 90, 28, 'gold', 700], ['snow2', 31, 42, 'elixir', 1], ['citadel1', 25, 23, 'gold', 900]], // map, middle tile, row of the ground, what is buried
  half: 52, need: 2.3, see: 300, stone: 2, cols: ['#d4cede', '#9a90aa', '#6e6284'], n: 0 };
EQUIP.thudstone = { slot: 'acc', name: '울림돌', def: 4, luk: 4, price: 0, uniq: ['내려찍기가 두 칸 더 높은 데서 떨어진 것처럼 세다'] };
UBF.at.forEach(([id, x, y, item, n], i) => { const ch = '⒜⒝⒞⒟⒠⒡⒢'[i], c = CHEST('ub' + (i + 1), item, n); c.e.cond = () => !!P.flags['ub' + (i + 1)]; MAPS[id].legend[ch] = c; patchCell(id, x, y - 1, ch); });
const ubCount = () => UBF.at.filter((u, i) => P.flags['ub' + (i + 1)]).length;
let ubNow = [], ubMap = null, ubT = 0;
const ubAt = (x, y, more = 0) => ubMap === World.m ? ubNow.find(u => !u.open && Math.abs(x - u.x) < UBF.half + more && Math.abs(y - u.y) < 12) : null;
function ubOpen(u) {
  u.open = 1; P.flags['ub' + (u.i + 1)] = 1; Snd.sfx('boom'); Snd.sfx('quake'); Snd.sfx('chest'); shake(6);
  for (let k = -3; k <= 3; k++) emit(u.x + k * 14, u.y - 4, 6, { cols: UBF.cols.concat('#6e4630'), ang: -Math.PI / 2, spread: 0.9, smin: 120, smax: 380, grav: 800, size: 7, lmin: 0.4, lmax: 0.9, layer: 1 });
  const n = ubCount(); toast(`빈 바닥 밑에서 상자를 찾았다 (${n}/${UBF.at.length})`, UI.accent);
  if (n === UBF.at.length && !P.flags.ubAll) { P.flags.ubAll = 1; give('thudstone', 1, true); toast(`${itemName('thudstone')}을 얻었다. 장비 창에서 낄 수 있다`, UI.accent); }
}
function ubPuff(u, n, x = u.x) { for (let i = 0; i < n; i++) emit(clamp(x + rnd(-1, 1) * (n > 1 ? 30 : 4), u.x - UBF.half, u.x + UBF.half), u.y - 2, 1, { cols: UBF.cols, ang: -Math.PI / 2, spread: 0.25, smin: 30, smax: 90, grav: -20, drag: 0.94, size: n > 1 ? 6 : 5, lmin: 0.6, lmax: 1.2, layer: 1 }); }
FTS_MAKE.hollow = (v, r) => { Snd.tone(150 * r, 0.3, 'triangle', 0.6 * v, 0, null, 88 * r); Snd.tone(300 * r, 0.16, 'triangle', 0.3 * v, 0, null, 190 * r); Snd.noise(0.05, 0.4 * v, 1200, 0, 1, 300); Snd.tone(150 * r, 0.22, 'triangle', 0.16 * v, 0.17, null, 88 * r); }; // the last one comes back from below
{
  const ld = World.load; World.load = function () {
    ubNow = []; ubMap = null; const r = ld.apply(this, arguments); if (!this.m) return r; ubMap = this.m;
    UBF.at.forEach(([id, x, y], i) => { if (id === this.id) ubNow.push({ i, x: (x + 0.5) * TS, y: y * TS, open: P.flags['ub' + (i + 1)] ? 1 : 0 }); }); return r;
  };
  const fk = footKind; footKind = function (h) { return !h.climb && ubAt(heroCX(), h.y + h.h) ? 'hollow' : fk.apply(this, arguments); };
  const hu = heroUpdate; heroUpdate = function (h, dt) {
    const r = hu.apply(this, arguments); if (h !== World.hero || ubMap !== World.m || World.busy || h.dead) return r;
    for (const u of ubNow) { if (u.open) continue; const d = Math.abs(heroCX() - u.x); if (d > UBF.see || Math.abs(h.y + h.h - u.y) > 200) continue;
      if ((ubT -= dt) <= 0) { ubT = rnd(0.1, 0.2); ubPuff(u, 1, u.x + pick([-28, 2, 30])); }
      if (h.footfall && ubAt(heroCX(), h.y + h.h) === u) { ubPuff(u, 5, heroCX()); if (!P.flags.ubTip && !P.young) { P.flags.ubTip = 1; toast(`발밑이 비었다: 높이 뛰어 ${keyName('down')} + 공격`, UI.accent); } } }
    return r;
  };
  const sl = slamLand; slamLand = function (h) { // told before the strike: its own stone counts, and too low a blow only booms
    const u = ubAt(heroCX(), h.y + h.h, 20), r = sl.apply(this, arguments); if (!u || u.open) return r;
    if (SLM.last.n >= UBF.need) ubOpen(u); else { ubPuff(u, 10); if (Snd.ac) FTS_MAKE.hollow(1.6, 0.9); floatW(u.x, u.y - 90, '더 높은 데서', '#ffe070', 24); } return r;
  };
  const gb = groundBlow; groundBlow = function (x, y) { const u = ubAt(x, y, 20); if (u) ubOpen(u); return gb.apply(this, arguments); };
  const qk = A.quake; A.quake = function () { const h = World.hero, r = qk.apply(this, arguments), u = h && ubAt(heroCX(), h.y + h.h, 70); if (u) ubOpen(u); return r; };
  const dh = drawHits; drawHits = function (cx, cy, back) { // three thin cracks; later the broken lid round the chest
    if (!back && ubMap === World.m) for (const u of ubNow) { const X = R2(u.x - cx), Y = R2(u.y - cy); if (X < -80 || X > W + 80 || Y < -20 || Y > VIEW_H + 20) continue;
      if (IMG.hollow_floor) cellS('hollow_floor', u.open ? 1 : 0, X - 52, Y - 2, 2); if (u.open && IMG.hollow_floor) continue;
      if (!u.open) { for (const [dx, d] of [[-28, 1], [2, -1], [30, 1]]) [[0, 0, 4, 6], [d * 4, 6, 4, 6], [d * 2, 12, 2, 6], [d * 8, 10, 6, 2]].forEach(([a, b, w, k]) => { pxRect(X + dx + a, Y + b, w, k, '#0d0a14'); if (k > 4) pxRect(X + dx + a + w, Y + b, 2, k - 2, '#9a90aa'); }); continue; }
      for (const [dx, w] of [[-46, 14], [-30, 10], [20, 12], [34, 14]]) { pxRect(X + dx, Y, w, 4, '#0d0a14'); pxRect(X + dx + 2, Y - 4, w - 6, 4, '#6e6284'); pxRect(X + dx + 2, Y - 4, 4, 2, '#d4cede'); } }
    return dh.apply(this, arguments);
  };
  const ql = questList; questList = function () { const q = ql(), n = ubCount(), all = UBF.at.length; if (n || P.flags.ubTip) q.push(['텅 빈 바닥', n === all ? '완료' : `발소리가 울리고 먼지가 새는 바닥을 높은 데서 내려찍자 (${n}/${all}): ` + UBF.at.filter((u, i) => !P.flags['ub' + (i + 1)]).map(u => MAPS[u[0]].name).join(' · '), n === all]); return q; };
}
window.tHollow = { S: UBF, now: () => ubNow, count: () => ubCount() }; // tests only
