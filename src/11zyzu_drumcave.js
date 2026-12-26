// ===================== 「울림 굴」 (2026-12-26, IDEAS 127차-1 「빈 바닥 밑의 굴」) =====================
// Under the hollow floor of the upper mine (11zyzs) a dark cave where water drips on stone slabs. A drop on a sound slab ticks and splashes; on a hollow one it booms and dust falls from under it. A hollow slab breaks as soon as it is stepped on and takes those below it along.
// Three stretches of five steps: two slabs a step, three slabs a step, and two of which only one is dripped on. Which are hollow changes with every visit; a broken one is back after three seconds. A fall costs only the climb: a ladder leads back to the start of the stretch.
// The ring at the end, 「물방울 귀걸이」, tells of windy walls (11zyd) and hollow floors (11zyzs) not found yet. New flags only: drTip, chests chest_du1, chest_du2.
const DRM = { map: 'drumcave', floor: 14, deep: 19, wide: 3, step: 5, n: 5, brk: 0.08, back: 3, every: 2.3, hear: 520, roof: 4, cols: ['#9a90aa', '#6e6284', '#4e4264'],
  parts: [{ x: 11, rows: [11, 14] }, { x: 45, rows: [8, 11, 14] }, { x: 79, rows: [11, 14], one: 1 }], S: [], drops: [] }; // x: the ladder's column
defProp('drum_hole', 56, 14, (R) => { R(6, 8, 44, 6, '#0d0a14'); R(10, 6, 36, 2, '#0d0a14'); R(0, 9, 8, 5, '#4e4264'); R(1, 8, 6, 3, '#6e6284'); R(1, 8, 3, 1, '#9a90aa'); R(48, 8, 8, 6, '#4e4264'); R(49, 7, 6, 3, '#6e6284'); R(49, 7, 3, 1, '#9a90aa'); R(21, 0, 2, 14, '#94663e'); R(33, 0, 2, 14, '#6e4630'); R(21, 3, 14, 2, '#bf9058'); R(21, 9, 14, 2, '#94663e'); }, { scale: 2 }); // the end of a ladder over a broken floor
EQUIP.dripring = { slot: 'acc', name: '물방울 귀걸이', luk: 6, mp: 20, price: 0, uniq: ['바람이 새는 벽과 텅 빈 바닥이 남은 곳을 알려 준다'] };
MAPS.drumcave = {
  name: '울림 굴', theme: 'cave', bg: 'cave', music: 'cave', lv: [11, 14], noSwarm: 1, noDecor: 1, dark: 0.36, darkCol: '10,10,24',
  thinAt: (x, y) => DRM.S.some(s => s.y === y && x >= s.x && x < s.x + DRM.wide), thinDraw: () => {}, // drawn whole below
  rows: level(124, 24, A => {
    A.fill(0, 0, 123, DRM.roof - 1, '#'); A.fill(0, 4, 0, 23, '#'); A.fill(123, 4, 123, 23, '#'); A.ground(0, 123, DRM.floor);
    for (const p of DRM.parts) { A.fill(p.x, DRM.floor, p.x + 2 + DRM.n * DRM.step - 1, DRM.deep - 1, '.'); A.ladder(p.x, DRM.floor, DRM.deep - 1); }
    A.put(3, 13, 'D'); A.put(7, 13, '!'); A.put(41, 13, 'C'); A.put(75, 13, '?'); A.put(112, 13, 'E'); A.put(118, 13, 'U'); for (const p of DRM.parts) { A.put(p.x + 10, DRM.deep - 1, 's'); A.put(p.x + 20, DRM.deep - 1, 's'); }
  }),
  mons: { s: 'slime' }, props: [['glamp', 5, 13], ['glamp', 39, 13], ['glamp', 73, 13], ['glamp', 109, 13], ['gbarrel', 115, 13]],
  legend: { 'D': DOOR('mines1', 'drumIn', { sp: 'D', prop: 'den_hole' }), 'U': DOOR('mines1', 'drumIn', { sp: 'U', prop: 'den_hole' }), 'C': CHEST('du1', 'gold', 500), 'E': CHEST('du2', 'dripring'),
    '!': SIGN('「물방울 소리를 들어라. 딱 하고 튀면 디딜 돌, 텅 하고 먼지가 지면 빈 돌이다. 빈 돌은 밟는 순간 꺼지고 그 아래 돌까지 깬다. 아래로 갈 때는 낮게 뛰어라. — 광부」'), '?': SIGN('「여기서부터는 물이 둘 중 하나에만 떨어진다. 하나를 알면 다른 하나도 안다. — 같은 광부」') },
  onEnter: async () => { if (!P.flags.drTip) { P.flags.drTip = 1; toast('물방울이 떨어지는 소리를 듣고 디딜 돌을 고르자', UI.accent); } },
};
MAP_DIFF.drumcave = MAP_DIFF.mines1; NODE_OF.drumcave = 'mines1'; BIGP_OFF.push('drumcave'); HORDE_OFF.push('drumcave');
{ const d = { e: { type: 'door', to: ['drumcave', 'D'], sp: 'drumIn', prop: 'drum_hole', r: 40, cond: () => !!P.flags.ub3 } }; MAPS.mines1.legend['⒣'] = d; patchCell('mines1', 54, 31, '⒣'); }
OUTING.drum = { name: '울림 굴', on: ['mines1'], hint: '광산 상층의 텅 빈 바닥 밑에 굴이 있다. 물방울 소리를 들으면 디딜 돌을 안다.', done: () => P.flags.chest_du2, door: 'drumcave' }; outIds.splice(outIds.indexOf('hoist') + 1, 0, 'drum');
const drmHere = () => World.id === DRM.map && World.m && World.hero;
function drmLay() { // which slabs are sound: a way must always be open, never more than one row up or down from step to step
  DRM.S = []; DRM.drops = [];
  DRM.parts.forEach((p, k) => { const N = p.rows.length; let good = N - 1; for (let i = 0; i < DRM.n; i++) {
    good = N === 2 ? Math.floor(Math.random() * 2) : clamp(good + pick([-1, -1, 0, 1, 1]), 0, N - 1); const wet = Math.floor(Math.random() * N);
    p.rows.forEach((y, r) => DRM.S.push({ k, i, r, x: p.x + 2 + i * DRM.step, y, bad: r !== good, drip: !p.one || r === wet, ph: ((i * 0.37 + r / N) % 1) * DRM.every, st: 0, t: 0 })); } });
  for (const s of DRM.S) drmSet(s, '=');
}
const drmSet = (s, ch) => { for (let x = s.x; x < s.x + DRM.wide; x++) World.grid[s.y][x] = ch; }, drmX = s => (s.x + 0.5 + s.r % DRM.wide) * TS; // where its drop lands: beside the slab over it
const drmTop = s => { const up = DRM.S.find(o => o.k === s.k && o.i === s.i && o.r === s.r - 1 && !o.st); return up ? up.y * TS + 20 : DRM.roof * TS; };
function drmDust(s, n) { for (let i = 0; i < n; i++) emit(s.x * TS + rnd(6, DRM.wide * TS - 6), s.y * TS + 20, 1, { cols: DRM.cols, ang: Math.PI / 2, spread: 0.4, smin: 10, smax: 60, grav: 260, size: 5, lmin: 0.4, lmax: 0.8, layer: 1 }); }
function drmDrip(s) { // the drop has landed
  const x = drmX(s), d = Math.hypot(x - heroCX(), s.y * TS - World.hero.y - 32), v = clamp(1.15 - d / DRM.hear, 0, 1); s.n = (s.n || 0) + 1;
  if (s.bad) { drmDust(s, 7); DRM.drops.push({ x, y: s.y * TS, t: 0 }); if (v > 0 && Snd.ac) FTS_MAKE.hollow(0.75 * v, 1.1); }
  else { emit(x, s.y * TS - 2, 6, { cols: ['#c4e8ff', '#82b6e2', '#4a7eb6'], ang: -Math.PI / 2, spread: 1, smin: 50, smax: 130, grav: 600, size: 4, lmax: 0.35, layer: 1 }); if (v > 0 && Snd.ac) { Snd.tone(1500, 0.06, 'triangle', 0.2 * v, 0, null, 2300); Snd.noise(0.02, 0.14 * v, 5000); } }
}
function drmBreak(s) { for (const o of DRM.S) if (o.k === s.k && o.i === s.i && o.r > s.r && o.st !== 2) { o.st = 2; o.t = 0; drmSet(o, '.'); drmDust(o, 16); } /* it takes those under it along: else the topmost would always be safe */ s.st = 2; s.t = 0; drmSet(s, '.'); Snd.sfx('boom'); shake(3); drmDust(s, 16); emit((s.x + DRM.wide / 2) * TS, s.y * TS + 8, 14, { cols: DRM.cols, ang: Math.PI / 2, spread: 1.4, smin: 40, smax: 220, grav: 800, size: 9, lmin: 0.5, lmax: 0.9, layer: 1 }); }
function drmStep(dt) {
  const h = World.hero, fy = h.y + h.h; for (const o of DRM.drops) o.t += dt; DRM.drops = DRM.drops.filter(o => o.t < 0.4);
  for (const s of DRM.S) {
    if (s.st === 2) { s.t += dt; const over = h.x + h.w > s.x * TS - 4 && h.x < (s.x + DRM.wide) * TS + 4 && fy > s.y * TS - 40 && h.y < s.y * TS + 40; if (s.t > DRM.back && !over) { s.st = 0; s.t = 0; drmSet(s, '='); } }
    else if (s.bad && !h.dead && h.onGround && Math.abs(fy - s.y * TS) < 3 && h.x + h.w > s.x * TS && h.x < (s.x + DRM.wide) * TS) { if (!s.st) { s.st = 1; s.t = 0; if (Snd.ac) FTS_MAKE.hollow(1.2, 0.9); } if ((s.t += dt) > DRM.brk) drmBreak(s); }
    else if (s.st === 1) drmBreak(s); // a touch is enough
    if (s.drip) { const p0 = s.ph; s.ph += dt; if (s.ph >= DRM.every) { s.ph -= DRM.every; if (s.st !== 2 && p0 < DRM.every) drmDrip(s); } }
  }
}
const drmLeft = id => WINDW.map((w, i) => w[0] === id && !P.flags['wb' + (i + 1)] ? { k: 'wall', x: (w[1] + 0.5) * TS, y: (w[3] - 1) * TS } : null).concat(UBF.at.map(([m, x, y], i) => m === id && !P.flags['ub' + (i + 1)] ? { k: 'floor', x: (x + 0.5) * TS, y: y * TS - 8 } : null)).filter(Boolean);
let drmT = 0, drmTold = null;
{
  const ld = World.load; World.load = function () { const r = ld.apply(this, arguments); if (drmHere()) drmLay(); drmT = 1.2; drmTold = null; return r; };
  const uo = ubOpen; ubOpen = function (u) { const r = uo.apply(this, arguments); if (UBF.at[u.i][0] === 'mines1') toast('구멍 하나가 아래로 이어진다', UI.accent); return r; };
  const fk = footKind; footKind = function (h) { if (drmHere() && platT(Math.floor(heroCX() / TS), Math.floor((h.y + h.h + 4) / TS)) && !h.climb) { const s = DRM.S.find(s => Math.abs(s.y * TS - h.y - h.h) < 4 && heroCX() > s.x * TS - 12 && heroCX() < (s.x + DRM.wide) * TS + 12); if (s) return s.bad ? 'hollow' : 'stone'; } return fk.apply(this, arguments); };
  const hu = heroUpdate; heroUpdate = function (h, dt) {
    const r = hu.apply(this, arguments); if (h !== World.hero || World.busy) return r; if (drmHere()) drmStep(dt);
    if (P.eq.acc === 'dripring' && (drmT -= dt) <= 0) { // the ring: a drop flies from his ear the way to the nearest place not found yet
      drmT = 2.6; const L = drmLeft(World.id); if (drmTold !== World.m) { drmTold = World.m; if (L.length) toast(`물방울이 떨린다: 숨은 곳 ${L.length}`, UI.accent); }
      const near = L.sort((a, b) => Math.hypot(a.x - heroCX(), a.y - h.y) - Math.hypot(b.x - heroCX(), b.y - h.y))[0]; DRM.point = near || null; if (near) { const a = Math.atan2(near.y - h.y - 20, near.x - heroCX()); for (let i = 0; i < 5; i++) emit(heroCX() + Math.cos(a) * (16 + i * 9), h.y + 18 + Math.sin(a) * (16 + i * 9), 1, { cols: [i > 3 ? '#fffaf0' : '#82b6e2'], ang: a, spread: 0, smin: 46, smax: 50, grav: 0, size: 4 + (i > 2 ? 2 : 0), lmin: 0.7, lmax: 0.8, layer: 1 }); Snd.tone(1900, 0.05, 'triangle', 0.03); }
    }
    return r;
  };
  const dh = drawHits; drawHits = function (cx, cy, back) {
    if (back && drmHere()) {
      for (const s of DRM.S) { const X = R2(s.x * TS - cx), Y = R2(s.y * TS - cy), w = DRM.wide * TS; if (X < -120 || X > W + 20) continue;
        if (s.st !== 2 && IMG.drum_slab) cellS('drum_slab', 0, X, Y + (s.st === 1 ? 2 : 0), 2); else if (s.st !== 2) { const j = s.st === 1 ? 2 : 0; pxRect(X + 2, Y + j, w - 4, 20, '#0d0a14'); pxRect(X + 4, Y + 2 + j, w - 8, 14, '#6e6284'); pxRect(X + 4, Y + 2 + j, w - 8, 4, '#9a90aa'); pxRect(X + 6, Y + 2 + j, 26, 2, '#d4cede'); pxRect(X + 4, Y + 14 + j, w - 8, 4, '#4e4264'); pxRect(X + 30 + s.i % 3 * 10, Y + 8 + j, 14, 2, '#4e4264'); pxRect(X + 12, Y + 20 + j, 10, 4, '#342a48'); pxRect(X + w - 30, Y + 20 + j, 14, 4, '#342a48'); }
        if (s.drip) { const left = DRM.every - s.ph, x = R2(drmX(s) - cx), y0 = drmTop(s) - cy, end = s.st === 2 ? (DRM.deep * TS - cy) : Y; if (left < 0.45) { const k = 1 - left / 0.45, y = R2(lerp(y0, end, k * k)); pxRect(x - 2, y - 10, 4, 6, '#82b6e2'); pxRect(x - 2, y - 4, 4, 4, '#c4e8ff'); } else if (left < 1.1) pxRect(x - 2, R2(y0), 4, R2(2 + (1.1 - left) * 8), '#82b6e2'); } }
      for (const o of DRM.drops) { const k = Math.floor(o.t / 0.1), w = 20 + k * 22, X = R2(o.x - cx), Y = R2(o.y - cy); for (const d of [-1, 1]) { pxRect(X + d * w / 2 - 6, Y - 4 - k * 2, 12, 2, k < 3 ? '#d4cede' : '#6e6284'); } } // the boom to be seen: a ring that opens
    }
    return dh.apply(this, arguments);
  };
}
window.tDrum = { S: DRM, left: id => drmLeft(id), lay: () => drmLay(), step: drmStep }; // tests only
