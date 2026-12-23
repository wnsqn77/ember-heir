// ===================== 「소리로 찾는 보물」 (2026-12-24, IDEAS 81차-1) =====================
// Six rebuilt maps each hide one small room behind two tiles of loose rock. Nothing shows on the map: near it the wind is heard and dust blows out of the
// wall. Any spell on that wall brings it down for good. The room stays solid rock until then, so it is never seen through the wall.
// New flags only: wb1~6, wbTip, wbAll (and the chests' own chest_wb1~6).
const WINDW = [ // map, wall column next to the open side, which way the room lies, lowest open row, what the chest holds
  ['plains', 15, -1, 28, 'gold', 350], ['forest', 28, -1, 34, 'hiether', 2], ['mines1', 21, -1, 38, 'heatgem', 1],
  ['mines2', 91, 1, 36, 'elixir', 1], ['snow1', 13, -1, 25, 'gold', 500], ['snow2', 111, 1, 37, 'elixir', 1],
];
const WW = { hear: 380, thick: 2, room: 6, high: 3, cols: ['#d4cede', '#9a90aa', '#6e6284', '#4e4264'] };
EQUIP.windcharm = { slot: 'acc', name: '바람 듣는 귀걸이', spd: 4, luk: 4, mp: 10, price: 0, uniq: ['벽 너머 바람이 무슨 말을 하는지 알 것 같다'] };
WINDW.forEach(([id, wx, s, y, item, n], i) => { const ch = '㉡㉢㉣㉤㉥㉦'[i], c = CHEST('wb' + (i + 1), item, n); c.e.cond = () => !!P.flags['wb' + (i + 1)]; MAPS[id].legend[ch] = c; patchCell(id, wx + s * 6, y, ch); });
const wwCount = () => WINDW.filter((w, i) => P.flags['wb' + (i + 1)]).length;
const wwBox = ([, wx, s, y]) => ({ x0: Math.min(wx, wx + s * (WW.thick - 1)), x1: Math.max(wx, wx + s * (WW.thick - 1)), y0: y - WW.high + 1, y1: y });
function wwCells(w, open) { // wall and room together
  const [, wx, s, y] = w; for (let k = 0; k < WW.thick + WW.room; k++) for (let h = 0; h < (k < WW.thick ? WW.high : WW.high + 1); h++) World.grid[y - h][wx + s * k] = open ? '.' : '#';
}
let wwNow = null, wwT = 0, wwD = 0;
function wwBreak(w, i) {
  P.flags['wb' + (i + 1)] = 1; wwNow = null; wwCells(w, true); const b = wwBox(w); Snd.sfx('quake'); Snd.sfx('boom'); shake(6);
  for (let x = b.x0; x <= b.x1; x++) for (let y = b.y0; y <= b.y1; y++) emit(x * TS + 16, y * TS + 16, 8, { cols: WW.cols, ang: w[2] < 0 ? 0 : Math.PI, spread: 1.3, smin: 40, smax: 260, grav: 700, size: 7, lmin: 0.3, lmax: 0.9, layer: 1 });
  const n = wwCount(); toast(`숨은 방을 찾았다 (${n}/${WINDW.length})`, UI.accent);
  if (n === WINDW.length && !P.flags.wbAll) { P.flags.wbAll = 1; give('windcharm', 1, true); toast(`${itemName('windcharm')}를 얻었다. 장비 창에서 낄 수 있다`, UI.accent); }
}
{
  const ld = World.load; World.load = function () {
    wwNow = null; const r = ld.apply(this, arguments); if (!this.m) return r;
    WINDW.forEach((w, i) => { if (w[0] !== this.id) return; const open = !!P.flags['wb' + (i + 1)]; wwCells(w, open); if (!open) { wwNow = { w, i, b: wwBox(w), m: this.m }; wwT = 0.4; wwD = 0; } }); return r;
  };
  const hu = heroUpdate; heroUpdate = function (h, dt) {
    const r = hu.apply(this, arguments), N = wwNow; if (h !== World.hero || !N || N.m !== World.m || World.busy) return r;
    const b = N.b, s = N.w[2], ex = (s < 0 ? b.x1 + 1 : b.x0) * TS, ey = (b.y0 + b.y1 + 1) / 2 * TS, d = Math.hypot(ex - heroCX(), ey - h.y - h.h / 2); // ex: the open face of the wall
    if (d < WW.hear) {
      const near = 1 - d / WW.hear; wwT -= dt; wwD -= dt;
      if (wwT <= 0) { wwT = 1.5; Snd.noise(1.1, 0.03 + 0.07 * near, 420, 0, 3, 900); if (d < 200 && !P.flags.wbTip) { P.flags.wbTip = 1; toast('벽 틈에서 바람 소리가 난다', UI.accent); } }
      if (wwD <= 0) { wwD = 0.14; emit(ex, rnd(b.y0 * TS + 8, (b.y1 + 1) * TS - 8), 1, { cols: WW.cols, ang: s < 0 ? 0 : Math.PI, spread: 0.3, smin: 50, smax: 110, grav: -10, size: 4, lmin: 0.5, lmax: 0.9, layer: 1 }); }
    }
    for (const o of World.hits) {
      if (o.dead && o.t > 0.5 || !o.w || (o.delay && o.t < o.delay)) continue; const ow = o.w / 2 + 14, oh = (o.h || 8) / 2;
      if (o.x + ow > b.x0 * TS && o.x - ow < (b.x1 + 1) * TS && o.y + oh > b.y0 * TS && o.y - oh < (b.y1 + 1) * TS) { wwBreak(N.w, N.i); break; }
    }
    return r;
  };
  const ql = questList; questList = function () { const q = ql(), n = wwCount(); if (n || P.flags.wbTip) q.push(['바람이 새는 벽', n === WINDW.length ? '완료' : `벽 틈에서 바람 소리가 나는 곳을 마법으로 치자 (${n}/${WINDW.length}): ` + WINDW.filter((w, i) => !P.flags['wb' + (i + 1)]).map(w => MAPS[w[0]].name).join(' · '), n === WINDW.length]); return q; };
}
window.tWind = () => ({ W: WINDW, now: wwNow && wwNow.i }); // tests only
