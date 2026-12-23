// ===================== 「지름길 문」 (2026-12-24, IDEAS 75차-4·76차-4) =====================
// The eight big maps run deep and the walk back was long. Each has one old door in its deepest corner that comes out by the entrance. It is boarded up
// from the deep side: one hit (any attack or spell) tears the boards off, and from then on both doors stay open for good.
// Same map on both sides, so nothing reloads: monsters, chests and running events stay as they are.
// New flags only: sc_<map> (boards gone), scTip (first hint). Stand-in drawing until REQ-ART-098 (sc_<theme>_shut / sc_<theme>_open).
const SHORTCUTS = { // map: [entrance x, y, deep x, y, what is said on the entrance side while it is shut]
  plains: [11, 11, 113, 29, '문틈으로 축축한 굴 냄새가 난다.'],
  forest: [5, 13, 104, 36, '문틈으로 젖은 흙냄새가 올라온다.'],
  mines1: [31, 13, 92, 42, '문틈으로 뜨거운 바람이 새어 나온다.'],
  mines2: [3, 14, 81, 36, '문 아래쪽 깊은 곳에서 쇠사슬 소리가 난다.'],
  snow1: [11, 11, 11, 37, '문틈으로 물 흐르는 소리가 들린다.'],
  snow2: [3, 13, 88, 43, '문틈에 고드름이 맺혀 있다. 아래쪽에서 바람이 분다.'],
  citadel1: [13, 13, 112, 37, '하인들이 쓰던 문이다. 아래쪽에서 찬 바람이 올라온다.'],
  citadel2: [8, 13, 57, 44, '하인들이 쓰던 문이다. 아래쪽에서 물소리가 난다.'],
};
const SC_COL = { plains: ['#6e4630', '#4a2e22', '#94663e'], forest: ['#6e4630', '#4a2e22', '#52783a'], cave: ['#6e4630', '#4a2e22', '#6e6284'], snow: ['#6e6284', '#4e4264', '#d4cede'], ice: ['#4a7eb6', '#2e5284', '#c4e8ff'] };
for (const th in SC_COL) for (const open of [0, 1]) {
  const [c, d, hi] = SC_COL[th], n = 'sc_' + th + (open ? '_open' : '_shut');
  if (ASSET_MAN[n]) { defImgProp(n, n); continue; }
  defProp(n, 36, 44, (R) => {
    R(2, 8, 32, 36, '#0d0a14'); R(6, 3, 24, 8, '#0d0a14'); R(3, 9, 30, 35, d); R(7, 4, 22, 6, d); R(3, 9, 5, 35, c); R(28, 9, 5, 35, c); R(7, 4, 22, 4, c); R(7, 4, 22, 1, hi); R(3, 9, 1, 35, hi);
    R(8, 11, 20, 33, '#0d0a14'); R(11, 8, 14, 4, '#0d0a14');
    if (open) { R(10, 38, 16, 2, '#1e1830'); R(9, 40, 18, 2, '#342a48'); R(8, 42, 20, 2, '#4e4264'); } // steps going down
    else [[13, 0], [23, 2], [33, 0]].forEach(([y, k]) => { R(4 + k, y, 28, 6, '#0d0a14'); R(5 + k, y + 1, 26, 4, '#94663e'); R(5 + k, y + 1, 26, 1, '#bf9058'); R(5 + k, y + 4, 26, 1, '#6e4630'); R(7 + k, y + 2, 1, 1, '#d4cede'); R(27 + k, y + 2, 1, 1, '#d4cede'); });
  }, { scale: 2 });
}
const scTheme = id => SC_COL[MAPS[id].theme] ? MAPS[id].theme : /citadel/.test(id) ? 'ice' : 'cave';
const scSpots = {}; // map: { near: entity, deep: entity }
function scBreak(id) {
  const e = scSpots[id].deep, x = e.x, y = e.y - 40; P.flags['sc_' + id] = 1; Snd.sfx('boom'); shake(5); hitStop(0.07, true);
  emit(x, y, 26, { cols: ['#bf9058', '#94663e', '#6e4630'], smin: 80, smax: 320, grav: 620, size: 7, lmax: 0.9, layer: 1 }); emit(x, y + 20, 12, { cols: ['#d4cede', '#9a90aa'], smin: 20, smax: 90, size: 6, lmax: 0.8, layer: 1 });
  toast('지름길이 열렸다. 입구로 바로 올라갈 수 있다', UI.accent);
}
async function scGo(to) {
  const W = World, h = W.hero; Snd.sfx('door'); await fadeTo(1, 5);
  h.climb = null; h.vx = h.vy = 0; h.x = to.x - h.w / 2; h.y = to.y - h.h; h.inv = Math.max(h.inv || 0, 1); liftOut(h);
  for (const a of (W.allies || [])) { a.x = h.x + h.w / 2 - a.w / 2 - h.face * 30; a.y = h.y + h.h - a.h; a.vy = 0; }
  const c = W.camTarget(); W.cam.x = c.x; W.cam.y = c.y; await fadeTo(0, 5);
}
for (const id in SHORTCUTS) {
  const [x0, y0, x1, y1, txt0] = SHORTCUTS[id], m = MAPS[id]; if (!m) continue; const th = scTheme(id), S = scSpots[id] = {};
  [['near', x0, y0, 'ꀀ'], ['deep', x1, y1, 'ꀁ']].forEach(([side, x, y, ch]) => {
    const e = { type: 'obj', id: 'sc_' + id + '_' + side, prop: null, r: 34, scSide: side, talk: async () => {
      if (P.flags['sc_' + id]) return scGo(S[side === 'near' ? 'deep' : 'near']);
      if (side === 'deep') { scBreak(id); return; }
      await say('', '널빤지로 막힌 문이다. 안쪽에서 못을 박아 두어서 이쪽에서는 뜯을 수 없다. ' + txt0);
    } };
    placeObj(id, x, y, ch, e);
    m.rows.forEach((r, py) => { const px = r.indexOf(ch); if (px >= 0) { S[side] = { x: px * TS + TS / 2, y: (py + 1) * TS, tx: px, ty: py }; for (const o of [0, 1]) m.props.push(['sc_' + th + (o ? '_open' : '_shut'), px, py, 0, () => !!P.flags['sc_' + id] === !!o]); } });
  });
}
{
  const up = World.update;
  World.update = function (dt) {
    const r = up.call(this, dt), S = scSpots[this.id], h = this.hero; if (!S || !h || this.busy || !S.deep || !S.near || P.flags['sc_' + this.id]) return r;
    const e = S.deep; if (Math.abs(heroCX() - e.x) > 900) return r;
    if (!P.flags.scTip && Math.abs(heroCX() - e.x) < 150 && Math.abs(h.y + h.h - e.y) < 60) { P.flags.scTip = 1; toast('널빤지로 막힌 문이다. 쳐서 뜯어 보자', UI.accent); }
    for (const o of this.hits) if (!o.dead && o.w && !(o.delay && o.t < o.delay) && Math.abs(o.x - e.x) < (o.w + 56) / 2 && Math.abs(o.y - (e.y - 40)) < ((o.h || 8) + 76) / 2) { scBreak(this.id); break; }
    return r;
  };
}
window.tShort = scSpots; // tests only
