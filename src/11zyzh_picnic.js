// ===================== 「톰의 소풍」 (2026-12-25, IDEAS 115차-4) =====================
// The last square of Tom's outing map. With every place on it found, the board has one more line: a walk Tom has put together out of the best of them. One run to the right: planks in the wind (11zyzb), a board
// that moves only while it blows, with a kite scarecrow over it (11zyzf), a wall that only a stone sent back brings down (11zyr), a hoist (11zyzg), and on the hill Tom with the lunch. The clock runs from the
// first step to the hill; the best is kept and three marks pay once. The walk is put back as it was on every visit.
// New flags only: picTip, picSeen, picDone, picBest (tenths of a second), picPay (0..3).
const PIC = { map: 'picnic', B: [], line: [34, 46, 18], v: 5.5, home: 9, w: 96, wall: [70, 71, 8, 17], need: 2, near: 110, block: [66, 68, 15], back: 2.5, hill: 87, n: 0, down: 0, t: 0, run: 0, foeT: 0, pay: [[60, 500], [42, 1000], [30, 2000]], cols: ['#9a90aa', '#6e6284', '#4e4264', '#6e4630'] };
EQUIP.picnicmat = { slot: 'acc', name: '소풍 돗자리', hp: 60, price: 0, uniq: ['가만히 쉬면 HP가 천천히 찬다'] };
const picOpen = () => !isKael() && !P.tale && (P.flags.picSeen || outN() >= outIds.length) /* once opened it stays open, whatever is added to the map */, picHere = () => World.id === PIC.map && World.m && World.hero;
defProp('pic_mat', 76, 6, (R) => { R(4, 0, 68, 1, '#e6c48e'); R(2, 1, 72, 2, '#c63a34'); R(0, 3, 76, 2, '#8e2230'); for (let x = 6; x < 72; x += 12) { R(x, 0, 6, 1, '#c63a34'); R(x - 1, 1, 6, 2, '#e6c48e'); R(x - 3, 3, 7, 2, '#bf9058'); } R(0, 5, 76, 1, '#5a1424'); }, { scale: 2 });
defProp('pic_basket', 22, 20, (R) => { R(5, 0, 12, 2, '#6e4630'); R(4, 1, 2, 8, '#6e4630'); R(16, 1, 2, 8, '#6e4630'); R(1, 8, 20, 11, '#94663e'); R(1, 8, 20, 2, '#e6c48e'); for (let y = 11; y < 18; y += 3) R(1, y, 20, 1, '#6e4630'); for (let x = 4; x < 20; x += 4) R(x, 10, 1, 9, '#6e4630'); R(3, 5, 6, 4, '#fffaf0'); R(9, 4, 6, 5, '#d4cede'); R(4, 7, 3, 2, '#1c3024'); R(11, 7, 3, 2, '#1c3024'); }, { scale: 2 });
defProp('pic_logs', 40, 20, (R) => { R(2, 16, 36, 4, '#4e4264'); R(4, 15, 6, 3, '#6e6284'); R(16, 16, 7, 3, '#6e6284'); R(30, 15, 6, 3, '#6e6284'); R(5, 11, 30, 5, '#4a2e22'); R(5, 11, 30, 2, '#94663e'); R(9, 6, 22, 5, '#6e4630'); R(9, 6, 22, 2, '#bf9058'); R(18, 1, 4, 6, '#94663e'); }, { scale: 2 });
MAPS.picnic = {
  name: '톰의 소풍', theme: 'plains', bg: 'plains', music: 'field', noSwarm: 1, noDecor: 1, lv: [16, 20],
  rows: level(112, 26, A => {
    A.ground(0, 10, 18); A.plat(14, 16, 18); A.plat(23, 25, 18); A.ground(29, 33, 18); A.ground(50, 84, 18); A.fill(PIC.block[0], PIC.block[2], PIC.block[1], 17, '#'); A.fill(PIC.wall[0], PIC.wall[2], PIC.wall[1], PIC.wall[3], '#'); A.fill(PIC.wall[0], 0, PIC.wall[1], 7, '#');
    A.plat(77, 81, 8); A.fill(85, 8, 111, 25, '#'); A.put(3, 17, 'D'); A.put(6, 17, '!'); A.put(97, 7, 'F'); A.put(101, 7, 'T'); A.put(109, 7, 'U');
  }),
  mons: {}, props: [['pic_mat', 100, 7], ['pic_basket', 103, 7], ['bp_big_tree', 106, 7], ['glamp', 60, 17], ['gcrate', 73, 17], ['glamp', 90, 7]],
  legend: { 'D': DOOR('village', [84 * TS - 40, 11 * TS], { sp: 'D', prop: 'gale_gate' }), 'U': DOOR('village', [84 * TS - 40, 11 * TS], { sp: 'U', prop: 'gale_gate' }),
    '!': SIGN('「네가 다녀온 데서 제일 재밌던 것만 골라 이어 놨어. 끝에서 도시락 들고 기다린다. — 톰」'),
    'F': { e: { type: 'obj', id: 'picfire', prop: 'pic_logs', talk: async () => say('', P.flags.picDone ? '모닥불이 잘 타고 있다. 밥 냄새가 난다.' : '장작을 가지런히 쌓아 놓았다. 아직 불이 없다.') } },
    'T': NPC('pictom', 'tom', '톰', () => picTalk(), { face: -1 }) },
  thinAt: (x, y) => y === 18 && x >= 14 && x <= 25, thinDraw: (tx, ty, X, Y) => galePlank(tx, X, Y),
  onEnter: async () => { GALE.t = 0; GALE.st = 0; GALE.n = 0; GALE.y1 = 0; GALE.safe = null; if (!P.flags.picSeen) { P.flags.picSeen = 1; toast('톰이 만든 길이다. 첫걸음부터 시간을 잰다', UI.accent); } },
};
MAP_DIFF.picnic = MAP_DIFF.mines2; NODE_OF.picnic = 'village'; BIGP_OFF.push('picnic'); HORDE_OFF.push('picnic');
GALE.maps.picnic = { y: 18, parts: [[0, 1]], flags: [[9, 18], [24, 18], [31, 18], [52, 18]], end: 50 };
KTE.maps.picnic = [[33, 18]]; HOI.at.picnic = [{ l: 74, r: 82, y: 12.5, s: 4.5, b: 1, st: [['r', 3, 3, 79, 18]] }];
async function picGo() {
  if (!P.flags.picSeen) { await say('톰', '진짜 다 찾았네? 그 많은 데를?'); await say('톰', '그럼 하나 더 있어. 지도에 없는 데. 내가 만들었거든.'); await say('리안', '…재밌겠다.'); await say('톰', '먼저 가서 도시락 펴 놓을게. 떨어지는 데는 진짜 떨어지니까 조심하고!'); }
  return warpTo(PIC.map, 'D');
}
const picTime = () => (P.flags.picBest / 10).toFixed(1) + '초';
function picFire() { const e = World.ents.find(e => e.id === 'picfire'); if (e && P.flags.picDone) { e.prop = 'campfire'; e.light = 150; } }
async function picTalk() {
  if (!P.flags.picDone) {
    await say('톰', '왔다! 하나도 안 빼먹고 다 지나온 거지?'); await say('리안', '벽은 어떻게 쌓은 거야?'); await say('톰', '볼드 아저씨랑 사흘 걸렸어. 네가 부수는 데는 얼마 걸렸어?'); await say('리안', '…조금.'); await say('톰', '주먹밥 싸 왔어. 불 좀 붙여 줄래? 넌 그거 잘하잖아.');
    P.flags.picDone = 1; picFire(); Snd.sfx('fire'); const x = 97 * TS + 16, y = 8 * TS - 16; emit(x, y, 24, { cols: FIRE, ang: -Math.PI / 2, spread: 1, smin: 40, smax: 180, grav: -40, size: 6, lmax: 0.8, layer: 1 }); await wait(0.9);
    await say('톰', '예전엔 네가 불 얘기만 나오면 도망갔잖아.'); await say('리안', '도망은 안 갔어. 빨리 걸었지.'); await say('톰', '하하. 이거 가져가. 어디서든 펴면 소풍이야.'); await give('picnicmat', 1); return;
  }
  await say('톰', `제일 빨랐던 게 ${picTime()}야.${(P.flags.picPay || 0) < 3 ? ` ${PIC.pay[P.flags.picPay || 0][0]}초 안에 오면 ${PIC.pay[P.flags.picPay || 0][1]}G 줄게.` : ' 더 빨리는 나도 못 만들겠다.'}`); await say('톰', '주먹밥 남았으니까 앉아 있다 가.');
}
function picEnd() { // on the hill
  PIC.run = 2; const s = Math.max(1, Math.round(PIC.t * 10)), was = P.flags.picBest || 0; timeNote('picnic', s); /* 11zyzy */ if (!was || s < was) P.flags.picBest = s; floatW(heroCX(), World.hero.y - 60, `도착! ${(s / 10).toFixed(1)}초`, '#ffe070', 24); Snd.tone(659, 0.12, 'square', 0.05); Snd.tone(988, 0.3, 'square', 0.05); if (was && s < was) toast(`소풍 새 기록: ${(s / 10).toFixed(1)}초`, UI.accent);
  let got = 0; while ((P.flags.picPay || 0) < 3 && s <= PIC.pay[P.flags.picPay || 0][0] * 10) { got += PIC.pay[P.flags.picPay || 0][1]; P.flags.picPay = (P.flags.picPay || 0) + 1; } if (got) { P.gold += got; Snd.sfx('coin'); toast(`빠른 발 상금 +${got}G`, UI.accent); }
}
function picMan(again) { packRoom(); const m = spawnMon('kobold', (PIC.block[0] + 1.5) * TS, PIC.block[2] * TS); m.elite = null; m.respawn = false; m.packed = 1; m.pic = 1; m.shotT = 0.8; m.d = Object.assign({}, m.d, { spd: 0, aggro: 460, exp: 0, gold: 0, drop: [], shot: Object.assign({}, m.d.shot, { range: 460, cd: 2 }) }); if (again) m.spawnT = 0.6; }
function picStone(o) { // a stone sent back has burst by the wall
  const [x0, x1, y0, y1] = PIC.wall, x = o.x + o.w / 2, y = o.y + o.h / 2; if (PIC.down || x < x0 * TS - PIC.near || y < y0 * TS) return; PIC.n++; shake(4); emit(x0 * TS, y, 14, { cols: PIC.cols, ang: Math.PI, spread: 1.3, smin: 60, smax: 240, grav: 700, size: 6, lmax: 0.7, layer: 1 });
  if (PIC.n < PIC.need) { Snd.sfx('quake'); floatW(x0 * TS - 20, (y1 - 5) * TS, `벽에 금이 갔다 ${PIC.n}/${PIC.need}`, '#ffa630', 20); return; }
  PIC.down = 1; Snd.sfx('boom'); Snd.sfx('quake'); shake(8); for (let yy = y1 - 5; yy <= y1; yy++) for (let xx = x0; xx <= x1; xx++) { World.grid[yy][xx] = '.'; emit(xx * TS + 16, yy * TS + 16, 6, { cols: PIC.cols, ang: Math.PI, spread: 1.4, smin: 40, smax: 260, grav: 700, size: 8, lmin: 0.4, lmax: 0.9, layer: 1 }); }
}
function picStep(h, dt) { // the board that the wind pushes to and fro
  if (World.id !== PIC.map) return; const [a, b, y] = PIC.line; for (const B of PIC.B) { const x0 = B.x; if (MIL.on === B) B.off = 0; else B.off = (B.off || 0) + dt; if (B.off > 0.7) B.k = Math.max(0, B.k - PIC.home / (b - a) * dt); /* empty, its weight takes it home */ else if (GALE.st === 2) B.k = Math.min(1, B.k + PIC.v / (b - a) * Math.min(1, GALE.t * 5) * dt); B.x = (a + (b - a) * B.k) * TS; B.y = y * TS; if (MIL.on === B && !h.climb && !h.dead) galeShift(h, B.x - x0); }
  if (PIC.run === 0 && Math.abs(h.x - PIC.x0) > 20) PIC.run = 1; if (PIC.run === 1) { PIC.t += dt; if (h.onGround && heroCX() > PIC.hill * TS && h.y < 8 * TS) picEnd(); }
  if (!PIC.down) { const m = World.mons.find(o => o.pic && o.alive); if (m) { if (Math.abs(h.x - m.x) < 460) m.angry = Math.max(m.angry || 0, 0.5); m.x = clamp(m.x, PIC.block[0] * TS + 2, (PIC.block[1] + 1) * TS - m.w - 2); PIC.foeT = 0; } else if ((PIC.foeT += dt) > PIC.back) { PIC.foeT = 0; picMan(1); } }
}
{
  const ld = World.load; World.load = function () { PIC.B = []; const r = ld.apply(this, arguments); if (this.id === PIC.map && this.m && this.hero) { PIC.B = [{ k: 0, x: PIC.line[0] * TS, y: PIC.line[2] * TS, w: PIC.w }]; Object.assign(PIC, { n: 0, down: 0, t: 0, run: this.hero.x > PIC.hill * TS ? 2 : 0, foeT: 0, x0: this.hero.x }); picMan(); picFire(); } return r; };
  const hz = hazUpdate; hazUpdate = function () { const L = picHere() && !PIC.down ? World.haz.filter(o => o.back && !o.dead) : null, r = hz.apply(this, arguments); if (L) for (const o of L) if (o.dead) picStone(o); return r; };
  const dh = drawHits; drawHits = function (cx, cy, back) {
    if (back && picHere()) {
      for (const B of PIC.B) { const x = R2(B.x - cx), y = R2(B.y - cy), w = B.w, a = R2(PIC.line[0] * TS - cx), b = R2(PIC.line[1] * TS + w - cx); ctx.fillStyle = '#4a2e22'; ctx.fillRect(a - 32, y - 104, b - a + 64, 6); ctx.fillStyle = '#bf9058'; ctx.fillRect(a - 32, y - 104, b - a + 64, 2); for (const p of [a - 32, b + 26]) { ctx.fillStyle = '#4a2e22'; ctx.fillRect(p, y - 110, 8, 112); ctx.fillStyle = '#94663e'; ctx.fillRect(p, y - 110, 2, 112); }
        if (IMG.wind_board) { cellS('wind_board', GALE.st === 2 ? 1 : 0, x, y - 104, 2); continue; }
        for (const p of [8, w - 12]) { hoiRope(x + p + 2, y - 98, y); ctx.fillStyle = '#9a90aa'; ctx.fillRect(x + p - 3, y - 106, 10, 10); ctx.fillStyle = '#342a48'; ctx.fillRect(x + p, y - 103, 4, 4); } ctx.fillStyle = '#c63a34'; const f = GALE.st === 2 ? 2 : 0; ctx.fillRect(x + w / 2 - 14 + f, y - 86, 28, 50); ctx.fillStyle = '#e6c48e'; ctx.fillRect(x + w / 2 - 14 + f * 2, y - 70, 28, 8); ctx.fillRect(x + w / 2 - 14 + f * 2, y - 52, 28, 8); ctx.fillStyle = '#4a2e22'; ctx.fillRect(x + w / 2 - 18, y - 90, 36, 4); ctx.fillRect(x + w / 2 - 2, y - 90, 4, 90);
        ctx.fillStyle = '#2a1a18'; ctx.fillRect(x, y, w, 14); ctx.fillStyle = '#6e4630'; ctx.fillRect(x + 2, y + 2, w - 4, 10); ctx.fillStyle = '#e6c48e'; ctx.fillRect(x + 2, y, w - 4, 4); ctx.fillStyle = '#4a2e22'; for (let p = 16; p < w - 6; p += 16) ctx.fillRect(x + p, y + 4, 2, 8); }
      if (!PIC.down && IMG.wall_crack) dvCell('wall_crack', Math.min(2, PIC.n), R2(PIC.wall[0] * TS - cx), R2(PIC.wall[3] * TS + TS - 128 - cy), 32, 48);
    } return dh.apply(this, arguments);
  };
  const hud = drawHUD; drawHUD = function () { const r = hud.apply(this, arguments); if (picHere() && PIC.run === 1 && !World.busy) txt(`${PIC.t.toFixed(1)}초`, W / 2, 84, UI.accent, 24, 'center'); return r; };
  const hu = heroUpdate; heroUpdate = function (h, dt) { const x = h.x, r = hu.apply(this, arguments); if (h !== World.hero || P.eq.acc !== 'picnicmat' || World.busy) return r; h.restT = h.onGround && Math.abs(h.x - x) < 0.5 && !(h.castT > 0) && !(h.hurtT > 0) && !h.dead && h.inv <= 0 ? (h.restT || 0) + dt : 0; if (h.restT > 2 && P.hp > 0) { const m = stats().hp; h.restA = (h.restA || 0) + m * 0.012 * dt; if (h.restA >= 1 && P.hp < m) { P.hp = Math.min(m, P.hp + Math.floor(h.restA)); } h.restA %= 1; } return r; };
}
window.tPic = { S: PIC, open: () => picOpen(), go: () => picGo() }; // tests only
