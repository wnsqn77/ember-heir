// ===================== 「갈래의 회랑」 (2026-12-27, IDEAS 142차-1) =====================
// A quiet hall beside the ice castle (Kael's story, chapters 10 and 11). Four stones, one for each branch of his tree, each with a lamp of ice; one lit lamp opens the way to the chest, all four give the knot.
// 서리창: the bell rings only for a shot from afar. 빙결: three lamps to be frozen at once. 서리 걸음: from one lamp to the other before it goes out. 얼음 갑옷: stand in the ring while icicles fall.
// Nothing asks for the branch itself: whoever finds another way through passes as well. Flags: gbL gbF gbS gbG (the lamps), gbIn. Things: fourknot.
EQUIP.fourknot = { slot: 'acc', name: '네 갈래 매듭', mag: 9, def: 7, res: 7, hp: 40, mp: 20, price: 0 };
const GB = { far: 14, ice: 1.4, run: 1.25, gap: 12, hold: 8, ring: 84, keys: ['gbL', 'gbF', 'gbS', 'gbG'], S: { fz: [0, 0, 0], run: 0, hold: 0, next: 0 },
  x: { bell: 34, line: 19, fz: [50, 53, 56], a: 70, b: 82, ring: 98, gate: [108, 109] } };
const gbN = () => GB.keys.filter(k => P.flags[k]).length;
const gbLamp = (id, on, talk) => ({ e: { type: 'obj', id, prop: 'mir_lamp0', r: 34, light: 60, gbOn: on, talk } });
const gbStone = (id, name, line, how) => OBJ('rune_obelisk', async () => { await say('', `푸른 돌에 「${name}」이라고 새겨져 있다.`); await say('', line); if (P.flags[id]) await say('', '돌 옆의 등불이 켜져 있다. 꺼지지 않는다.'); else await say('', how); }, { r: 34, id: id + 's' });
HORDE_OFF.push('kbranch'); BIGP_OFF.push('kbranch');
MAPS.kbranch = { name: '얼음 성채 · 갈래의 회랑', theme: 'ice', bg: 'citadel', music: 'silence', noDecor: 1, noSwarm: 1, safe: 1, lv: [28, 32], dark: () => 0.3 - 0.04 * gbN(), darkCol: '4,8,24',
  rows: level(124, 18, A => {
    A.fill(0, 0, 123, 1, '#'); A.ground(0, 40, 13); A.ground(41, 62, 11); A.ground(63, 88, 13); A.ground(89, 107, 11); A.ground(108, 123, 13); A.fill(108, 0, 109, 5, '#'); A.fill(0, 0, 0, 17, '#'); A.fill(123, 0, 123, 17, '#');
    A.on(3, 'L'); A.on(5, 'D'); A.on(9, 'c'); A.on(12, 'N'); A.on(16, '1'); A.on(34, 'b'); A.on(45, '2'); for (const x of GB.x.fz) A.on(x, 'f'); A.on(66, '3'); A.on(70, 'p'); A.on(82, 'q'); A.on(92, '4'); A.on(98, 'r'); A.on(114, 'C'); A.on(118, 'K');
  }),
  props: [['icecolumn', 7, 12], ['icecolumn', 27, 12], ['icecolumn', 43, 10], ['icecolumn', 60, 10], ['icecolumn', 76, 12], ['icecolumn', 90, 10], ['icecolumn', 105, 10], ['icecolumn', 112, 12], ['icecolumn', 121, 12]],
  legend: { 'L': kSp('L'), 'D': { get e() { return { type: 'door', to: [P && P.flags.k11on ? 'k11hall' : 'k10hall', 'B'] }; } }, 'c': SAVE({ prop: 'campfire' }), 'C': CHEST('gbc1', 'hiether', 3),
    'N': OBJ('rune_obelisk', async () => { await say('', '「얼음은 하나다. 걷는 길이 넷일 뿐.」'); await say('', '「등불 하나면 문이 열린다. 넷을 다 켠 이는, 끝에서 손을 내밀라.」'); }, { r: 34, id: 'gbn' }),
    '1': gbStone('gbL', '서리창', '「멀리서 부른 종만 운다.」', '바닥에 가는 금이 그어져 있다. 그 뒤에서 쏜 것만 종에 닿는 모양이다.'), 'b': { e: { type: 'obj', id: 'gbbell', prop: 'bell_ice', r: 34, talk: async () => say('', P.flags.gbL ? '종이 아직 가늘게 떨고 있다.' : '얼어붙은 종이다. 가까이에서 두드려도 소리가 나지 않는다.') } },
    '2': gbStone('gbF', '빙결', '「셋이 함께 얼어야 하나가 켜진다.」', '등불 셋이 나란히 서 있다. 얼려도 금세 녹아 버린다.'), 'f': gbLamp('gbf', 0, async () => say('', '얼음을 기다리는 등불이다. 적을 얼리는 기술이 닿으면 잠깐 켜진다.')),
    '3': gbStone('gbS', '서리 걸음', '「불씨보다 빨리 가는 발.」', '이쪽 등불을 밟으면 켜진다. 꺼지기 전에 저쪽 등불까지 가면 되는 것 같다.'), 'p': gbLamp('gbp', 0, async () => say('', '밟으면 켜지는 등불이다. 오래 가지 않는다.')), 'q': gbLamp('gbq', 0, async () => say('', '저쪽 등불이 살아 있는 동안 여기에 닿아야 한다.')),
    '4': gbStone('gbG', '얼음 갑옷', '「내리는 것을 다 받고도 서 있으라.」', '등불에 손을 얹으면 고드름이 떨어진다. 여덟 숨 동안 자리를 지켜야 한다. 갑옷이나 거울을 두르고 맞는 것은 괜찮다.'), 'r': gbLamp('gbr', 0, async () => gbHold()),
    'K': OBJ('altar', async () => gbKnot(), { r: 44, id: 'gbk' }) } };
for (const [id, x, y] of [['k10hall', 65, 12], ['k11hall', 18, 14]]) { const M = MAPS[id], put = (c, x) => { if (M.rows[y][x] !== '.') throw new Error('branch door ' + id); M.rows[y] = M.rows[y].slice(0, x) + c + M.rows[y].slice(x + 1); }; put('B', x); put('Y', x + 1); M.legend.B = kSp('B'); M.legend.Y = DOOR('kbranch', 'L', { lock: () => isKael(), locked: async () => say('', '닫혀 있다.') }); }
async function gbHold() {
  if (P.flags.gbG) return say('', '등불이 켜져 있다. 더 떨어지는 것은 없다.'); if (GB.S.hold > 0) return; await say('', '등불에 손을 얹자 천장이 낮게 운다.'); if (await choose(['자리를 지킨다', '물러난다'], { cancel: 1 }) !== 0) return; GB.S.hold = GB.hold; GB.S.next = 0.8; Snd.sfx('quake');
}
async function gbKnot() {
  const f = P.flags, n = gbN(); if (f.gbKnot) return say('', '빈 받침이다. 네 등불이 여기까지 비친다.'); if (n < 4) return say('', `얼음 속에 매듭 하나가 들어 있다. 등불이 ${n}개 켜졌다. 넷이 되면 녹을 것 같다.`);
  Snd.sfx('melt'); f.gbKnot = 1; addItem('fourknot'); await say('', '얼음이 녹고, 네 빛깔 실로 묶은 매듭이 손에 떨어진다.'); await say('카엘', '…따로 배운 게 아니었군. 처음부터 하나였어.'); toast('네 갈래 매듭을 얻었다', UI.accent); saveGame();
}
function gbLight(k, e) { // one of the four is lit for good
  const n0 = gbN(); P.flags[k] = 1; Snd.sfx('learn'); shake(4); if (e) { fxMark('ring', e.x, e.y - 34, 0.5, { cols: ['#fffaf0', '#c4e8ff', '#82b6e2'], r0: 14, r1: 120, th: 6, ci: 1 }); iceDust(e.x, e.y - 34, 30, 220); }
  toast(n0 ? `등불 ${n0 + 1}/4` : '등불이 켜졌다. 동쪽 문이 열린다', '#c4e8ff'); if (!n0) gbGate(0); saveGame();
}
function gbGate(on) { const [a, b] = GB.x.gate; for (let x = a; x <= b; x++) for (let y = 6; y < 13; y++) World.grid[y][x] = on ? 'I' : '.'; if (!on) { Snd.sfx('shatter'); for (let k = 0; k < 40; k++) emit(rnd(a, b + 1) * TS, rnd(6, 13) * TS, 1, { cols: ICE, smin: 20, smax: 130, size: 5, lmax: 0.8, grav: 300, layer: 1 }); } }
{
  const here = () => World.id === 'kbranch' && !!World.hero, ent = id => World.ents.find(e => e.id === id), S = GB.S;
  const ld = World.load; World.load = function () { const r = ld.apply(this, arguments); if (this.id !== 'kbranch') return r; Object.assign(S, { fz: [0, 0, 0], run: 0, hold: 0, next: 0 }); P.flags.gbIn = 1; if (!gbN()) gbGate(1); let i = 0; for (const e of this.ents) if (e.id === 'gbf') e.gi = i++; return r; };
  const ah = addHit; addHit = function (o) { const q = ah.apply(this, arguments) || o; if (World.id === 'kbranch') q.gx = heroCX(); return q; }; // where the hero stood when it left his hand
  const up = World.update; World.update = function (dt) {
    const r = up.call(this, dt); if (!here()) return r; const f = P.flags, h = this.hero, cx = heroCX(), feet = h.y + h.h;
    for (const e of this.ents) if (e.prop === 'mir_lamp0' || e.prop === 'mir_lamp1') { const on = e.id === 'gbf' ? f.gbF || S.fz[e.gi] > 0 : e.id === 'gbp' ? f.gbS || S.run > 0 : e.id === 'gbq' ? f.gbS : f.gbG || S.hold > 0; e.prop = on ? 'mir_lamp1' : 'mir_lamp0'; e.light = on ? 120 : 40; }
    const bell = ent('gbbell'); if (bell) bell.prop = f.gbL ? 'bell_open' : 'bell_ice'; if (this.busy || h.dead) return r;
    for (const o of this.hits) {
      if (o.dead && o.gd || o.delay && o.t < o.delay) continue; if (o.dead) o.gd = 1; const b = cbox(o), over = (e, w, t) => b.x < e.x + w && b.x + b.w > e.x - w && b.y < e.y && b.y + b.h > e.y - t;
      if (!f.gbL && bell && Math.abs(o.vx) > 60 && over(bell, 30, 92)) { if (Math.abs(o.gx - bell.x) >= GB.far * TS) gbLight('gbL', bell); else if (!o.gt) { o.gt = 1; Snd.tone(300, 0.08, 'square', 0.03); if (gameTime - (S.dull || -9) > 1.5) { S.dull = gameTime; floatW(bell.x, bell.y - 104, '너무 가깝다', '#9ad8ff', 20); } } }
      if (!f.gbF && o.frz) for (const e of this.ents) if (e.id === 'gbf' && over(e, 18, 70)) { if (!(S.fz[e.gi] > 0)) { Snd.sfx('ishot'); iceDust(e.x, e.y - 40, 8, 120); } S.fz[e.gi] = GB.ice; if (S.fz.every(v => v > 0)) { gbLight('gbF', this.ents.find(q => q.gi === 1)); break; } }
    }
    for (let i = 0; i < 3; i++) S.fz[i] = Math.max(0, S.fz[i] - dt);
    if (!f.gbS) { const a = ent('gbp'), b = ent('gbq'), on = e => e && Math.abs(cx - e.x) < 20 && Math.abs(feet - e.y) < 40; if (on(a)) { if (!(S.run > 0)) Snd.sfx('ishot'); S.run = GB.run; } else if (S.run > 0) { S.run -= dt; if (on(b)) { S.run = 0; gbLight('gbS', b); } else if (S.run <= 0) { Snd.tone(220, 0.12, 'square', 0.03); if (Math.abs(cx - b.x) < 260) floatW(cx, h.y - 16, '등불이 꺼졌다', '#9ad8ff', 20); } } }
    if (S.hold > 0) {
      const e = ent('gbr'); if (Math.abs(cx - e.x) > GB.ring) { S.hold = 0; floatW(cx, h.y - 16, '자리를 벗어났다', '#9ad8ff', 20); return r; } S.hold -= dt; S.next -= dt; if (S.hold <= 0) { S.hold = 0; for (const q of this.haz) if (q.gb) q.dead = 1; gbLight('gbG', e); return r; }
      if (S.next <= 0 && S.hold > 0.7) { S.next = 1.1; const x = clamp(cx, e.x - GB.ring, e.x + GB.ring), y = e.y; warn(x - 24, y - 12, 48, 12, 0.6, () => { if (!here() || !(S.hold > 0)) return; haz({ x: x - 14, y: y - 230, w: 28, h: 44, vy: 420, grav: 900, life: 1.2, atk: 70, pw: 1, kind: 'mag', draw: 'icicle', solid: 1, one: 1, gb: 1 }); }); }
    }
    return r;
  };
  const hh = hurtHero; hurtHero = function (atk, kind, src) { const h = World.hero, G = src && src.gb && h, guard = G && (h.buffs.wall || h.buffs.mirror), hp = P.hp, r = hh.apply(this, arguments); if (G) { h.kb = 0; h.vx = 0; h.vy = Math.max(0, h.vy); } /* struck from above: he is not thrown out of the ring */ if (G && P.hp < hp && !guard && GB.S.hold > 0) { GB.S.hold = GB.hold; floatW(heroCX(), h.y - 34, '처음부터', '#9ad8ff', 20); } return r; };
  const fd = fxDraw; fxDraw = function (cx, cy, back) {
    fd.apply(this, arguments); if (!back || !here()) return; const f = P.flags;
    if (!f.gbL) { ctx.fillStyle = '#c4e8ff'; ctx.fillRect(R2((GB.x.bell - GB.far) * TS + 14 - cx), R2(13 * TS - cy), 4, 10); } // the line behind which a shot counts
    const tm = (id, v, m) => { const e = ent(id); if (e) bar(R2(e.x - 24 - cx), R2(e.y - 78 - cy), 48, 6, v, m, '#82b6e2'); }; if (S.run > 0) tm('gbp', S.run, GB.run);
    if (S.hold > 0) { tm('gbr', GB.hold - S.hold, GB.hold); const e = ent('gbr'); ctx.fillStyle = '#82b6e2'; for (const d of [-1, 1]) ctx.fillRect(R2(e.x + d * GB.ring - 2 - cx), R2(e.y - 14 - cy), 4, 14); }
  };
}
window.tBranch = () => ({ GB, gbN, addHit, spawnMon, stats, EQUIP }); // tests only
