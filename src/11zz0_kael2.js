// ===================== KAEL, PART 1, CHAPTER 2 「눈과 불이 내린 밤」 (docs/STORY_KAEL.md) =====================
// kv1 at dusk (a kind guest teaches the children to keep a small fire) -> the wolves' den -> kv2 the same village burning, walked the other way
// -> kcellar three nights with one small flame -> kv3 the ashes, a crying girl, the hunter in white -> Elda digs him out. New flags: k2*.
// What later scenes already say and this must match: the mother's words (11e_roots), three scratches and 「엄마 금방 온댔다」 on the cellar wall, Elda walking past it
// (10zc_frostvale), the scarf (11e_roots), Elda finding a burned child in the snow (11_story). Kael does not learn whose fire it was until chapter 6.
const k2Ladder = '#=H^';
function k2Rows(put) { // the village of chapter 1, same ground, other things standing on it
  const g = MAPS.kv1.rows.map(r => [...r].map(c => (k2Ladder.includes(c) ? c : '.')));
  const on = (x, ch) => { for (let y = 1; y < g.length; y++) if (g[y][x] === '#') { g[y - 1][x] = ch; return; } };
  put({ on, put: (x, y, ch) => { g[y][x] = ch; } }); return g.map(r => r.join(''));
}

// ---- foes ----
const k2White = (ds, box) => Object.assign(newLookSp(['cultist', F3, ds, 7], box, 1), { mode: 'pale' });
ENEMIES.k2scout = { name: '흰 옷의 추격자', sp: k2White(BODY_K, [40, 70]), look: 'cultist', ai: 'walk', hp: 78, atk: 11, def: 3, spd: 55, exp: 14, gold: 0, fire: 1.1, aggro: 300, drop: [['potion', 0.12]] };
ENEMIES.k2ember = Object.assign({}, ENEMIES.bat, { name: '떠도는 불티', sp: { key: 'g2_fireskull', atk: 'g2_fireskull_act', fr: F3, ds: 1, fps: 8, scale: 1, box: [40, 40], gm: 1, g2: 1 }, hp: 44, atk: 10, def: 1, spd: 80, exp: 9, gold: 0, fire: 0.8, drop: [] });
ENEMIES.k2hunter = { name: '흰 옷의 사냥꾼', sp: k2White(2, [60, 104]), look: 'cultist', boss: 'k2hunter', scale: 2, hp: 600, atk: 12, def: 4, exp: 130, gold: 0, fire: 1 };
BOSS_EPI.k2hunter = '빛을 싫어하는 자';

// ---- 「불을 거두다」: a wall of fire stands across the road; Kael takes it into his hands ----
const K2FIRE = [[91, 1], [71, 2], [57, 3], [21, 4]]; // tile x, number
const k2Walls = () => World.id === 'kv2' ? K2FIRE.filter(([, n]) => !P.flags['k2take' + n]) : [];
const k2FloorAt = x => { for (let y = 1; y < World.h; y++) if (World.tileAt(x, y) === '#') return y; return World.h; };
async function k2Take(x, n) {
  const h = World.hero, f = P.flags; if (f['k2take' + n]) return; const wx = x * TS + 16, fy = k2FloorAt(x) * TS; heroFace(Math.sign(wx - heroCX()) || -1);
  Snd.sfx('fire'); for (let i = 0; i < 52; i++) { const t = (i % 26) / 26, sx = lerp(wx, heroCX() + h.face * 14, t), sy = lerp(fy - rnd(20, 170), h.y + 36, t); emit(sx, sy, 5, { cols: FIRE, smin: 10, smax: 60, size: 6, lmax: 0.4, layer: 1 }); h.castT = 0.2; await frame(); }
  f['k2take' + n] = 1; Snd.sfx('heal'); shake(3); const s = stats(); P.hp = Math.min(s.hp, P.hp + Math.round(s.hp * 0.35)); P.mp = s.mp;
  if (n === 1) { await say('카엘', '…뜨겁지 않아. 내 손으로 들어와.'); toast(`불길 앞에서 ${keyName('up')} — 불을 거둔다 (HP·MP 회복)`, '#ffb060'); }
}
// a drawn flame: the top `h` dots of the fire pillar picture (30x96), at 2x, turned over now and then so it flickers
function k2Flame(x, y, h, seed = 0) {
  const im = IMG.fx_s_pillar; if (!im || !im.width) return drawFlame(x, y, h / 16); const t = Math.floor(gameTime * 9 + seed * 3.7), hh = clamp(Math.round(h + [0, 3, -2, 4, 1, -3][t % 6]), 6, 96);
  ctx.save(); ctx.translate(R2(x), R2(y)); if (t % 2) ctx.scale(-1, 1); ctx.drawImage(im, 0, 0, 30, hh, -30, -hh * 2, 60, hh * 2); ctx.restore();
}
const K2SKY = { t: 0, n: 0 };
{
  const up = World.update;
  World.update = function (dt) {
    const r = up.call(this, dt); if (this.id !== 'kv2' || !this.hero) return r; const h = this.hero;
    for (const [x] of k2Walls()) { // nobody walks through, on any height
      const a = x * TS - 6, b = (x + 1) * TS + 6; if (h.x + h.w <= a || h.x >= b) continue; const right = h.x + h.w / 2 > (a + b) / 2;
      h.x = right ? b : a - h.w; if (!this.busy && h.inv <= 0) hurtHero(7, 'mag', { x: x * TS, w: TS }); h.vx = (right ? 1 : -1) * 160;
    }
    // snow and fire come down together
    if (this.wx.length < 110 && Math.random() < 0.6) this.wx.push({ x: rnd(0, W), y: -6, v: rnd(50, 110), s: rnd(-30, 30), z: 3, ember: 1 });
    if (!this.busy && !this.fight && !h.dead && (K2SKY.t -= dt) <= 0) { // a burning beam falls near him: the spot glows first
      K2SKY.t = rnd(2.2, 3.4); const x = heroCX() + rnd(-60, 200) * (Math.random() < 0.5 ? -1 : 1), fy = floorY(x, h.y - 10), at = this.id;
      warn(x - 22, fy - 8, 44, 8, 1, () => { if (World.id !== at) return; haz({ x: x - 12, y: fy - 420, w: 24, h: 24, vy: 380, grav: 500, life: 0.73, atk: 9, kind: 'mag', draw: 'firedrop', one: 1, pad: 0.15, onEnd: () => { Snd.sfx('boom'); shake(2); emit(x, fy, 14, { cols: FIRE, ang: -Math.PI / 2, spread: 1.2, smin: 40, smax: 170, size: 5, layer: 1 }); } }); });
    }
    return r;
  };
  const fx = fxDraw;
  fxDraw = function (cx, cy, back) {
    fx(cx, cy, back); if (back || World.id !== 'kv2') return;
    for (const [x] of k2Walls()) { const fy = k2FloorAt(x) * TS, X = x * TS + 16 - cx; if (X < -80 || X > W + 80) continue; for (const [d, hh] of [[-24, 62], [22, 70], [-2, 94]]) k2Flame(X + d, fy - cy + 4, hh, x + d); if (Math.random() < 0.5) emit(x * TS + rnd(-6, 38), fy - rnd(0, 180), 1, { cols: FIRE, ang: -Math.PI / 2, spread: 0.4, smin: 40, smax: 120, size: 5, lmax: 0.6, layer: 1 }); }
    for (const [x, y, s] of [[5, 6, 30], [8, 5, 44], [38.5, 8, 26], [41, 8, 40], [47, 11, 30], [52, 10, 34], [55, 9, 46], [65, 8, 30], [68, 7, 48], [78, 5, 30], [81, 4, 46], [86, 5, 34], [89, 5, 44]]) { const X = x * TS - cx; if (X > -60 && X < W + 60) k2Flame(X, y * TS - cy, s, x); } // the roofs
  };
}

// ---- the three maps ----
HORDE_OFF.push('kv2', 'kv3', 'kcellar'); BIGP_OFF.push('kv2', 'kv3', 'kcellar');
const K2WALK = {}; // they stay in sight while they run off
const k2Save = (n, look, name, lines, o = {}) => NPC('k2res' + n, look, name, async () => { if (P.flags['k2res' + n]) return; for (const [w, t] of lines) await say(w, t); P.flags['k2res' + n] = 1; K2WALK[n] = 1; const e = ev('k2res' + n); if (e) npcWalk(e, e.x + 420, 170); setTimeoutW(2.6, () => { K2WALK[n] = 0; }); gainExpW(12); toast(`서리골 사람들 ${[1, 2, 3].filter(i => P.flags['k2res' + i]).length}/3`, UI.accent); }, Object.assign({ cond: () => !P.flags['k2res' + n] || K2WALK[n] }, o));
const k2Take1 = n => { const w = K2FIRE.find(e => e[1] === n); return OBJ(null, () => k2Take(w[0], n), { id: 'k2w' + n, r: 74, cond: () => !P.flags['k2take' + n] }); };
MAPS.kv2 = {
  name: '서리골 · 불타는 밤', theme: 'snow', bg: 'snow', music: 'boss', weather: () => 'snow', noDecor: 1, noSwarm: 1, lv: [4, 7], dark: () => 0.3, darkCol: '60,8,4', horizon: 19, under: 21,
  rows: k2Rows(A => {
    A.on(116, 'L'); A.on(112, 'c'); A.on(92, '1'); A.on(72, '2'); A.on(58, '3'); A.on(22, '4');
    A.on(80, 'a'); A.on(66, 'n'); A.on(34, 'o'); A.on(50, 'F'); A.on(54, 'm'); A.on(47, 'h'); A.on(12, 'M'); A.on(27, 'c');
    A.on(104, 'e'); A.on(99, 's'); A.on(86, 's'); A.on(77, 'e'); A.on(62, 's'); A.put(40, 7, 'e'); A.on(37, 's'); A.on(30, 's'); A.put(86, 4, 'e'); A.put(47, 10, 'e'); A.on(17, 's'); A.put(41, 22, 'C');
  }),
  mons: { s: 'k2scout', e: 'k2ember' },
  props: [['house_a', 7, 14], ['ftree2', 20, 14], ['gwell', 30, 16], ['house_b', 42, 16], ['house_c', 53, 16], ['prop_anvil', 49, 16], ['house_a', 68, 14], ['house_b', 80, 11], ['house_c', 88, 11], ['ftree3', 95, 8], ['ftree1', 104, 8], ['ftree2', 110, 8]],
  legend: {
    'L': { e: { type: 'sp', id: 'L' } }, 'c': SAVE({ prop: 'campfire', msg: '무너진 울타리 뒤에서 숨을 골랐다. HP와 MP가 회복되고, 여정이 기록되었다.' }), 'C': CHEST('k2c1', 'potion', 3),
    '1': k2Take1(1), '2': k2Take1(2), '3': k2Take1(3), '4': k2Take1(4),
    'a': k2Save(1, 'refmother', '이웃 아주머니', [['이웃 아주머니', '카엘! 문이 불에 막혀서… 네가, 네가 불을 치운 거니?'], ['카엘', '뒷산 쪽은 안 타요. 산등불 따라가면 늑대도 안 나와요!'], ['이웃 아주머니', '너는! 너는 안 가니? …어머니한테 가야지. 그래. 뛰어라!']]),
    'n': k2Save(2, 'fvchild', '노아', [['노아', '카엘… 흰둥이가 안 나와. 문 뒤에 있는데 안 나와.'], ['카엘', '흰둥아, 이리 와! 괜찮아, 이건 내가 치울게.'], ['노아', '나왔다! …카엘, 너 손이 빛나.']]),
    'o': k2Save(3, 'refugee', '노래하는 노인', [['노래하는 노인', '눈과 불이… 함께 내리는구나. 노래가 참말이었어. 이런 뜻인 줄 알았으면 아무한테도 안 불렀을 것을.'], ['카엘', '어르신, 일어나세요! 걸을 수 있어요?'], ['노래하는 노인', '걷고말고. …꼬마야, 네 손이 왜 그러냐. 설마. …아니다. 가거라. 아무한테도 그 손을 보이지 말고.']], { face: 1 }),
    'F': NPC('k2dad', 'smith', '아버지', async () => k2Dad(), { cond: () => !P.flags.k2dad, face: 1 }),
    'm': TRIG(() => k2Midwife(), { w: 2, cond: () => !P.flags.k2midwife }),
    'h': { e: { type: 'obj', id: 'k2hearth', prop: 'brazier', fire: () => true, fireY: 40, fireS: 1.6, light: 200, talk: async () => say('', '아버지의 화덕이다. 온 마을이 타는데, 이 불만 화덕 안에 얌전히 있다.') } },
    'M': NPC('k2mom', 'refmother', '어머니', async () => k2Mom(), { face: 1 }),
  },
};
MAPS.kcellar = {
  name: '눈 창고', theme: 'snow', bg: 'cave', music: 'silence', safe: 1, noDecor: 1, dark: () => 0.6, darkCol: '4,6,16',
  rows: level(40, 16, A => { A.ground(0, 39, 12); A.fill(0, 0, 9, 15, '#'); A.fill(30, 0, 39, 15, '#'); A.fill(0, 0, 39, 5, '#'); A.on(20, 'L'); A.on(17, 'W'); A.on(28, 'X'); }),
  props: [['crate', 12, 11], ['crate', 13, 11], ['barrel', 25, 11], ['barrel', 26, 11]],
  legend: { 'L': { e: { type: 'sp', id: 'L' } },
    'W': OBJ(null, async () => say('', ['벽에 아무것도 없다. 손톱으로 긁으면 자국이 날 것 같다.', '손톱으로 그은 줄 하나.', '줄이 둘. 그 옆에 서툰 글씨: 「엄마 금방 온댔다」.', '줄이 셋. 「엄마 금방 온댔다」.'][k2Night()]), { id: 'k2wall', r: 50 }),
    'X': OBJ(null, async () => k2Door(), { id: 'k2door', r: 50 }) },
};
const k2Night = () => (P.flags.k2n3 ? 3 : P.flags.k2n2 ? 2 : P.flags.k2n1 ? 1 : 0);
MAPS.kv3 = {
  name: '서리골 · 사흘 뒤', theme: 'snow', bg: 'frostvale', music: 'silence', weather: () => 'snow', noDecor: 1, noSwarm: 1, lv: [5, 8], dark: () => (World.fight ? 0.55 : 0.28), darkCol: '10,12,26', horizon: 19, under: 21,
  rows: k2Rows(A => { A.on(13, 'L'); A.on(17, 'c'); A.on(36, 'S'); A.on(34, 'T'); A.on(29, '1'); A.on(41, '2'); A.on(53, '3'); A.on(48, 'h'); A.on(9, 'g'); A.put(41, 22, 'C'); A.on(63, 'w'); }),
  props: [['fhouse', 7, 14], ['ftree2', 20, 14], ['gwell', 25, 16], ['fhouse', 44, 16], ['fwagon', 55, 16], ['prop_anvil', 49, 16], ['fhouse', 66, 14], ['fhouse', 81, 11], ['ftree3', 95, 8], ['fbush', 104, 8], ['ftree1', 111, 8]],
  legend: {
    'L': { e: { type: 'sp', id: 'L' } }, 'c': SAVE({ prop: 'campfire', msg: '타다 남은 기둥에 손을 녹였다. HP와 MP가 회복되고, 여정이 기록되었다.' }), 'C': CHEST('k2c2', 'ether', 2),
    'g': OBJ(null, async () => say('', '집이 있던 자리다. 문고리에 털실 장갑 한 짝이 걸려 있다. 어머니 것이다.'), { r: 56 }),
    'h': { e: { type: 'obj', id: 'k3hearth', prop: 'brazier', fire: () => false, talk: async () => say('', '아버지의 화덕이다. 불이 꺼져 있다. 처음 본다.') } },
    'w': OBJ(null, async () => say('카엘', '…혼자는 못 가. 저기 누가 울고 있어.'), { r: 60, cond: () => !P.flags.k2done }),
    'S': NPC('k2girl', 'refkid', '여자아이', async () => k2Girl(), { cond: () => !P.flags.k2done, face: -1 }),
    'T': TRIG(() => k2Girl(), { w: 2, cond: () => !P.flags.k2girl }),
    '1': k2Lantern(0), '2': k2Lantern(1), '3': k2Lantern(2),
  },
};
function k2Lantern(i) { return { e: { type: 'obj', id: 'k2lan' + i, prop: 'brazier', fire: () => K2LIT[i] > 0, fireY: 40, fireS: 1.5, r: 30, talk: async () => say('', '그을린 화로다. 불을 맞히면 잠깐은 탈 것 같다.') } }; }

// ---- the hunter: strong in the dark, seen by the lamps ----
const K2LIT = [0, 0, 0], K2LAMP = { secs: 10, near: 230 }, k2LampX = i => [29, 41, 53][i] * TS + 16;
function k2InLight(m) { const x = m.x + m.w / 2; return K2LIT.some((t, i) => t > 0 && Math.abs(k2LampX(i) - x) < K2LAMP.near); }
function k2LightLamp(i) {
  const fresh = !(K2LIT[i] > 0); K2LIT[i] = K2LAMP.secs; if (!fresh) return; Snd.sfx('fire'); const x = k2LampX(i), fy = 17 * TS; emit(x, fy - 44, 24, { cols: FIRE, ang: -Math.PI / 2, spread: 1, smin: 40, smax: 180, size: 5, lmax: 0.7, layer: 1 });
  const m = World.fight && World.fight.boss; if (!m || m.id !== 'k2hunter' || !m.alive || Math.abs(x - m.x - m.w / 2) > K2LAMP.near) return;
  m.open = Math.max(m.open || 0, 2.2); m.fade = 0; m.vanish = 0; floatW(m.x + m.w / 2, m.y - 16, '드러났다!', '#ffe070', 22, 1);
  if (!m.saidLight) { m.saidLight = 1; World.shout = { text: '흰 옷의 사냥꾼: …불을 꺼라. 꺼라!', t: 0 }; }
}
{
  const up = World.update;
  World.update = function (dt) {
    const r = up.call(this, dt); if (this.id !== 'kv3' || !this.hero) return r;
    for (let i = 0; i < 3; i++) { const e = ev('k2lan' + i); if (e) e.light = K2LIT[i] > 0 ? 260 : 0; if (K2LIT[i] > 0) K2LIT[i] = this.fight ? K2LIT[i] - dt : 1; const x = k2LampX(i), y = 17 * TS - 32; if (this.hits.some(o => !o.dead && o.el === 'fire' && Math.abs(o.x - x) < 28 + (o.w || 0) / 2 && Math.abs(o.y - y) < 40 + (o.h || 0) / 2)) k2LightLamp(i); }
    const m = this.fight && this.fight.boss; if (m && m.id === 'k2hunter' && m.alive && !m.noTouch) m.fade = k2InLight(m) || m.open > 0 ? 0 : 1;
    return r;
  };
}
BOSS.k2hunter = {
  phases: [{ hp: 0.5, say: '흰 옷의 사냥꾼: 재 속에서 살아 있었다…. 이 아이다. 반드시 데려간다.' }], gap: 1.0,
  init(m) { m.face = -1; m.fade = 1; },
  move(m, dt) { m.vy = Math.min(MAXFALL, m.vy + GRAV * dt); m.vx = 0; physStep(m, dt); m.face = Math.sign(heroCX() - m.x - m.w / 2) || m.face; },
  pats: m => (K2LIT.filter(t => t > 0).length > 1 ? ['snuff', 'bolt', 'snuff', 'behind'] : m.phase ? ['bolt', 'behind', 'snare', 'behind'] : ['bolt', 'behind', 'snare']),
  async bolt(m) { // a line, then a fast bolt along it
    for (let k = 0; k < (m.phase ? 3 : 2); k++) {
      const x = m.x + m.w / 2, y = clamp(World.hero.y + 34, World.arenaFloor - 200, World.arenaFloor - 20), d = Math.sign(heroCX() - x) || m.face, [a, b] = World.arena; m.face = d;
      warn(d > 0 ? x : a, y - 6, d > 0 ? b - x : x - a, 12, 0.7, null, { kind: 'beam' }); if (!await bwA(m, 0.7)) return; Snd.sfx('ishot'); eshot(x + d * 20, y, d > 0 ? 0 : Math.PI, 620, m, 1, 'ice'); if (!await bwA(m, 0.35)) return;
    }
    await bwA(m, 0.5);
  },
  async behind(m) { // melts into the dark, steps out behind him; the spot is marked
    const h = World.hero, [a, b] = World.arena; let x = clamp(heroCX() - h.face * 130, a + 50, b - 50); if (Math.abs(x - heroCX()) < 80) x = clamp(heroCX() + h.face * 130, a + 50, b - 50);
    if (!await teleport(m, x, World.arenaFloor)) return; const d = Math.sign(heroCX() - x) || 1; m.face = d; const w = 150, wx = d > 0 ? x : x - w; warn(wx, World.arenaFloor - 80, w, 80, 0.75, () => { if (!m.alive) return; Snd.sfx('throw'); haz({ x: wx, y: World.arenaFloor - 80, w, h: 80, life: 0.18, atk: m.d.atk, pw: 1.3, kind: 'phys', draw: 'smash', dir: d }); }); await bwA(m, 1.35);
  },
  async snare(m) { for (let i = 0; i < 3; i++) { spike(clamp(heroCX() + (i - 1) * 90, World.arena[0] + 30, World.arena[1] - 30), 54, 60, 0.85, m, 1, 'ice'); if (!await bwA(m, 0.25)) return; } await bwA(m, 1.1); },
  async snuff(m) { let k = 0; for (let i = 1; i < 3; i++) if (K2LIT[i] > K2LIT[k]) k = i; const x = k2LampX(k); warn(x - 40, World.arenaFloor - 90, 80, 90, 0.9, null); if (!await bwA(m, 0.9)) return; K2LIT[k] = 0; Snd.sfx('ice'); emit(x, World.arenaFloor - 44, 20, { cols: ICE, smin: 30, smax: 140, size: 5, lmax: 0.6, layer: 1 }); await bwA(m, 0.4); },
};

// ---- 「손바닥만 한 불」: hold to feed the flame, let go to make it small. Steps overhead: keep it small. Never let it go out. ----
const EMB = { up: 0.62, down: 0.42, hide: 0.38, want: 0.45 };
function makeEmber(o) {
  const win0 = o.steps || [], T = o.secs; const st = { f: 0.5, w: 0.8, s: 0, t: 0, held: 0, stepT: 0, over: 0, res: null, best: 0 };
  const inStep = t => win0.find(([a, b]) => t >= a && t < b), soon = t => win0.find(([a]) => t < a && a - t < 1.4);
  return { ember: st, opaque: false, steps: win0, secs: T,
    update(dt) {
      if (st.res) { if ((st.over += dt) > 0.7) { const r = st.res; Game.pop(this); o.done(r); } return; }
      st.t += dt; const hold = !!(Input.held.ok || Input.held.atk || Input.held.up), k = o.easy ? 0.7 : 1; st.held = hold;
      st.f = clamp(st.f + (hold ? EMB.up : -EMB.down * k) * dt, 0, 1); const now = inStep(st.t), near = now || soon(st.t);
      st.w = clamp(st.w + (st.f - EMB.want) * 0.17 * dt * (st.f < EMB.want ? k : 1), 0, 1);
      st.s = clamp(st.s + (now && st.f > EMB.hide ? 0.9 * k : -0.5) * dt, 0, 1);
      if (near && (st.stepT -= dt) <= 0) { st.stepT = 0.42; Snd.sfx('step'); if (now) Snd.tone(90, 0.06, 'triangle', 0.1); }
      if (Math.random() < st.f) emit(heroCX() + World.hero.face * 12, World.hero.y + 34, 1, { cols: FIRE, ang: -Math.PI / 2, spread: 0.4, smin: 10, smax: 40, size: 4, lmax: 0.4, layer: 1 });
      if (st.f <= 0) st.res = 'out'; else if (st.w <= 0) st.res = 'cold'; else if (st.s >= 1) st.res = 'found'; else if (st.t >= T) st.res = 'win';
      if (st.res) Snd.sfx(st.res === 'win' ? 'heal' : 'hurt');
    },
    draw() {
      const h = World.hero, [cx, cy] = camScr(heroCX() + h.face * 12, h.y + 36), R = 60 + st.f * 190 + Math.sin(gameTime * 9) * 4, now = inStep(st.t), near = !now && soon(st.t);
      for (const [r, a] of [[R, 0.72], [R * 0.72, 0.4]]) { ctx.fillStyle = `rgba(6,8,18,${a})`; for (let y = 0; y < H; y += 4) { const d = y + 2 - cy, w = Math.abs(d) < r ? R4(Math.sqrt(r * r - d * d)) : 0; if (!w) ctx.fillRect(0, y, W, 4); else { ctx.fillRect(0, y, R4(cx - w), 4); ctx.fillRect(R4(cx + w), y, W, 4); } } }
      k2Flame(cx, cy + 6, 10 + st.f * 44);
      if (now) { ctx.fillStyle = '#0d0a14'; const p = (st.t * 90) % 240; ctx.fillRect(R4(W / 2 - 160 + p), 300, 60, 12); ctx.fillRect(R4(W / 2 - 100 + p), 300, 24, 12); }
      win(W / 2 - 250, 112, 500, 148);
      const row = (y, name, v, col, mark) => { txt(name, W / 2 - 226, y - 4, UI.text, 20); ctx.fillStyle = UI.ink; ctx.fillRect(W / 2 - 110, y, 330, 16); ctx.fillStyle = col; ctx.fillRect(W / 2 - 108, y + 2, R2(326 * v), 12); if (mark) { ctx.fillStyle = '#fffaf0'; ctx.fillRect(R2(W / 2 - 108 + 326 * mark), y - 4, 2, 24); } };
      row(132, '불', st.f, now && st.f > EMB.hide ? '#c63a34' : '#ffa630', EMB.hide); row(162, '온기', st.w, st.w < 0.3 ? '#4a7eb6' : '#ef6a3a'); row(192, '들킴', st.s, '#c4e8ff');
      txt(`${keyName('ok')} 누르고 있기: 불 키우기   떼기: 줄이기`, W / 2, 224, UI.dim, 20, 'center');
      const msg = st.res ? { win: '버텼다', out: '불이 꺼졌다', cold: '손이 곱아 버렸다', found: '문이 열린다' }[st.res] : now ? '발소리! 불을 줄여라' : near ? '발소리가 다가온다…' : st.w < 0.35 ? '춥다. 불을 키우자' : ''; if (msg) txt(msg, W / 2, 272, now || st.res ? '#ffe070' : UI.text, 24, 'center');
      ctx.fillStyle = UI.ink; ctx.fillRect(W / 2 - 200, 96, 400, 8); ctx.fillStyle = '#82b6e2'; ctx.fillRect(W / 2 - 200, 96, R2(400 * Math.min(1, st.t / T)), 8); txt(o.title, W / 2, 62, UI.accent, 24, 'center');
    } };
}
const emberGame = o => new Promise(done => Game.push(makeEmber(Object.assign({}, o, { done }))));

// ---- what to do now ----
{
  const ql = questList;
  questList = function () {
    const q = ql(), f = P.flags; if (!isTale1() || !f.k1done) return q; const n = [1, 2, 3].filter(i => f['k2res' + i]).length;
    q[0][1] = f.k2done ? '…' : f.k2out ? (f.k2girl ? '흰 옷의 사냥꾼을 물리치자. 화로에 불을 맞히면 모습이 드러난다.' : '우는 소리가 나는 광장으로 가 보자.') : f.k2hide ? `눈 창고에서 버티자. (${k2Night()}/3밤)`
      : f.k2night ? (f.k2dad ? `집으로 가서 어머니를 찾자. 가는 길에 갇힌 사람들을 구하자. (${n}/3)` : `불길을 거두며 서쪽 집으로 가자. 갇힌 사람들을 구하자. (${n}/3)`) : f.k2lesson ? '해가 지기 전에 뒷산 굴의 새끼 늑대들에게 빵을 갖다주자.' : '광장에 남쪽에서 온 손님이 있다. 이야기를 들어 보자.';
    q.push(['눈과 불이 내린 밤', f.k2done ? '완료' : '2장. 성화 구백팔십오 년의 마지막 밤들.', !!f.k2done]); return q;
  };
  CH_MAIN.add('눈과 불이 내린 밤');
}

// ---- scenes ----
const k2Open = () => isTale1() && !!P.flags.k1done && !P.flags.k2night; // the days between
placeObj('kv1', 35, 16, '①', NPC('k2elda', 'elda', '남쪽에서 온 손님', async () => k2Elda(), { cond: k2Open, face: 1 }).e);
placeObj('kv1', 38, 16, '②', NPC('k2kid', 'refkid', '마을 아이', async () => say('마을 아이', '엘다 선생님이 불 피우는 법 가르쳐 준대! 나는 연기만 나.'), { cond: k2Open, face: -1 }).e);
{ // the den on the hill
  const L = MAPS.k1hill.legend.N.e, t0 = L.talk; L.id = 'k1den';
  L.talk = async () => (P.flags.k2lesson && !P.flags.k2night ? k2Den() : t0());
}
async function k2Elda() {
  const f = P.flags;
  if (f.k2lesson) return say('엘다', '…아직 안 갔구나, 카엘. 어두워지기 전에 다녀와서, 오늘은 일찍 자렴. 창문을 꼭 닫고.');
  await say('남쪽에서 온 손님', '어머, 새 학생이구나. 나는 엘다라고 해. 저 빈집에 잠깐 묵는 화로지기란다.');
  await say('카엘', '화로지기요? 불을 지키는 사람이요?');
  await say('엘다', '그래. 다들 큰 불만 배우고 싶어 하는데, 나는 작은 불을 먼저 가르쳐. 크게 피우는 건 누구나 해. 작게, 오래 피우는 게 어렵지.');
  await say('엘다', '손을 이렇게 오므려 봐. …장작도 부싯돌도 없는데. 너, 지금….');
  await say('', '카엘의 손바닥에 불이 앉아 있다. 엘다는 주위를 한 번 둘러보고, 자기 소매로 그 손을 가려 준다.');
  await say('엘다', '…괜찮아. 아무한테도 말 안 할게. 자, 그 불을 꺼뜨리지 말고 작게 만들어 봐. 손바닥만 하게.');
  let r = await emberGame({ title: '손바닥만 한 불', secs: 9, steps: [[4.5, 7]], easy: 1 });
  while (r !== 'win') { await say('엘다', r === 'out' ? '꺼졌네. 괜찮아. 숨을 너무 오래 참지 말고, 조금씩 먹여 줘.' : r === 'found' ? '조금 크구나. 발소리가 나면, 손안에 숨길 만큼만.' : '손이 식었네. 가끔은 크게 키워서 손을 녹여야 해.'); r = await emberGame({ title: '손바닥만 한 불', secs: 9, steps: [[4.5, 7]], easy: 1 }); }
  await say('엘다', '…잘했어. 나는 그걸 배우는 데 두 해가 걸렸는데.'); await say('엘다', '기억해 두렴. 제일 추운 밤에 사람을 살리는 건 큰 불이 아니라, 안 꺼지는 불이야.');
  await say('카엘', '네, 선생님!'); Snd.sfx('step'); await say('', '말 탄 사람이 광장으로 들어온다. 엘다에게 봉인된 두루마리 하나를 건네고, 아무 말 없이 돌아간다.');
  await say('', '두루마리를 읽는 엘다의 얼굴에서 핏기가 가신다.');
  await say('카엘', '선생님? 나쁜 편지예요?'); await say('엘다', '…아니. 아니야. 카엘. 오늘 밤은 일찍 자렴. 창문을 꼭 닫고. 아니, 차라리… 어디 먼 데 심부름 갈 일은 없니?');
  await say('카엘', '뒷산 굴에 빵 갖다주러 갈 거예요! 늑대 새끼가 셋이나 있어요.'); await say('엘다', '…그래. 그거 좋겠다. 천천히 다녀와. 아주 천천히.');
  f.k2lesson = 1; saveGame();
}
async function k2Den() {
  const f = P.flags; Snd.music('silence'); await say('', '굴 앞에 빵을 놓자 새끼 늑대 셋이 기어 나온다. 어미는 카엘을 보고도 일어나지 않는다. 꼬리만 한 번 움직인다.');
  await say('카엘', '많이 컸네. …어? 왜 그래?'); await say('', '어미 늑대가 벌떡 일어나 산 아래를 본다. 털이 곤두선다.');
  flash('#ff7a1a', 0.5); Snd.sfx('bigboom'); shake(6); await say('', '산 아래가 붉다. 해는 벌써 졌는데, 마을 쪽 하늘만 붉다.');
  await say('카엘', '…눈이 빨개. 아니야. 눈이랑, 불이… 같이 내려.'); await say('카엘', '어머니!');
  f.k2night = 1; await fadeTo(1, 0.6); World.hero = null; World.load('kv2', 'L'); P.map = 'kv2'; World.hero.face = -1; const s = stats(); P.hp = s.hp; P.mp = s.mp; saveGame(); await fadeTo(0, 0.8); toast('카엘의 이야기 2장 「눈과 불이 내린 밤」', '#ffd08a');
  await say('카엘', '집은 서쪽 끝이야. …불이 길을 막았어. 화덕 불처럼, 나를 따라와 줄까?');
}
async function k2Midwife() {
  const f = P.flags; if (f.k2midwife) return; f.k2midwife = 1; const h = World.hero, e = k1Npc('k2wife', 'granny', '산파', h.x - 460, floorY(h.x - 200, h.y - 30), 1); npcWalk(e, h.x - 60, 210); await wait(1.6);
  await say('산파', '비켜라, 얘야! 비켜! 아기가 나온단다! 하필이면 이런 밤에!'); await say('카엘', '누구네 아기요? 도와줄까요?'); await say('산파', '끝집 새댁이야! 넌 네 어머니나 찾아가!');
  npcWalk(e, h.x + 620, 230); await wait(1.4); await say('', '산파는 불똥을 맞으면서도 뛰었다. 물 묻힌 담요를 품에 안고, 동쪽으로.'); World.ents = World.ents.filter(o => o !== e);
}
async function k2Dad() {
  const f = P.flags; if (f.k2dad) return; heroFace(Math.sign(ev('k2dad').x - heroCX()) || 1);
  await say('', '아버지가 어깨로 대장간 기둥을 받치고 있다. 그 밑으로 사람들이 기어 나온다.'); await say('카엘', '아버지! 내가 불을 치울게요!');
  await say('아버지', '카엘! 안 돼, 이건 불이 아니라 지붕이야. 내가 놓으면 뒤에 있는 사람들이 못 나온다.');
  await say('아버지', '잘 들어라. 어머니한테 가. 네 불을… 흰 옷 입은 사람들한테 보이지 마라. 너를 찾고 있다.');
  await say('카엘', '아버지는요?'); await say('아버지', '이 사람들만 다 나오면 간다. 네가 갖다준 숯이 아직 남았잖니. 내일도 불을 때야지.');
  await say('', '아버지가 웃는다. 카엘은 그 얼굴을 오래 보고 싶었지만, 아버지가 고갯짓을 한다. 가라고.');
  f.k2dad = 1; Snd.sfx('quake'); shake(8); emit(50 * TS, 14 * TS, 40, { cols: [...FIRE, '#4a2e22'], smin: 40, smax: 220, size: 7, lmax: 0.9, layer: 1 }); saveGame();
}
async function k2Mom() {
  const f = P.flags; if (f.k2hide) return; heroFace(-1); Snd.music('sad');
  await say('어머니', '카엘! 아아, 카엘. 다친 데는, 다친 데는 없니.'); await say('카엘', '어머니, 불이 내 말을 들어요. 내가 다 거둘 수 있어요. 마을 전부…!');
  await say('어머니', '아니야. 너는 아직 아이야. 마을 전부는, 네가 들 짐이 아니야.'); await fadeTo(1, 0.8);
  World.hero = null; World.load('kcellar', 'L'); P.map = 'kcellar'; f.k2hide = 1; World.hero.face = 1; const e = k1Npc('k2momC', 'refmother', '어머니', 23 * TS, 12 * TS, -1); await fadeTo(0, 0.8);
  await say('어머니', '카엘, 여기 들어가 있어. 눈 창고 안에. 무슨 소리가 나도 나오면 안 돼.'); await say('카엘', '어머니는요?');
  await say('어머니', '…괜찮아. 엄마는 불 끄러 가는 거야. 금방 올게. 자장가 불러 줄까?'); await say('어머니', '「눈이 오면 불을 지펴라, 아가야. 밤은 길고 바람은 차단다.」');
  await npcWalk(e, 27 * TS, 70); await say('어머니', '…금방 올게.'); await npcWalk(e, 29 * TS, 90); World.ents = World.ents.filter(o => o !== e); Snd.sfx('step');
  await say('', '문이 닫힌다. 카엘은 손을 오므려 작은 불을 만들었다. 손바닥만 하게. 배운 대로.'); saveGame(); await k2Nights();
}
const K2NIGHTS = [
  { title: '첫째 밤', secs: 18, steps: [[5, 8], [12, 15]], pre: '밖에서 타는 소리가 들린다. 누군가 이름을 부르며 뛰어간다. 발소리가 들리면 불을 줄여야 한다.',
    post: ['발소리 하나가 지팡이를 짚으며 문 앞을 지나간다. 멈추지 않는다. 숨죽여 우는 소리 같기도 하다.', '카엘은 벽에 손톱으로 줄을 하나 그었다.'] },
  { title: '둘째 밤', secs: 21, steps: [[4, 7], [10, 12.5], [16, 19.5]], pre: '타는 소리가 멎었다. 이제 너무 조용하다. 문틈으로 흰 옷자락이 지나간다.',
    post: ['「재 속을 다시 뒤져라. 불을 쥔 아이가 있을 것이다.」', '카엘은 줄을 하나 더 긋고, 그 옆에 썼다. 「엄마 금방 온댔다」.'] },
  { title: '셋째 밤', secs: 24, steps: [[3.5, 6.5], [9, 12], [14.5, 17], [19.5, 22.5]], pre: '배고픈 것도 잊었다. 손바닥의 불만 본다. 이 불이 꺼지면, 아무도 안 온다는 뜻이 될 것 같다.',
    post: ['불은 꺼지지 않았다. 문틈이 하얗게 밝아 온다.', '카엘은 셋째 줄을 그었다. 어머니는 오지 않았다.'] },
];
async function k2Nights() {
  const f = P.flags; Snd.music('silence');
  for (let i = k2Night(); i < 3; i++) {
    const N = K2NIGHTS[i]; await say('', N.pre); let r, bad = 0;
    while ((r = await emberGame({ title: N.title, secs: N.secs, steps: N.steps, easy: bad >= 2 })) !== 'win') { bad++; await say('', { out: '불이 꺼졌다. 깜깜하다. 카엘은 언 손을 비벼 다시 작은 불을 만들었다.', cold: '손끝에 느낌이 없다. 카엘은 입김을 불며 다시 불을 키웠다.', found: '문고리가 덜컹거린다. …바람이었다. 다음에는 정말로 들킬지도 모른다.' }[r]); }
    f['k2n' + (i + 1)] = 1; for (const l of N.post) await say('', l); await fadeTo(1, 0.6); saveGame(); await fadeTo(0, 0.6);
  }
  await say('카엘', '…엄마. 나 이제 나갈게.');
}
async function k2Door() {
  const f = P.flags; if (k2Night() < 3) return k2Nights();
  f.k2out = 1; await fadeTo(1, 0.8); World.hero = null; World.load('kv3', 'L'); P.map = 'kv3'; World.hero.face = 1; const s = stats(); P.hp = s.hp; P.mp = s.mp; saveGame(); await fadeTo(0, 1.4);
  await say('', '눈이 온다. 불은 다 꺼졌다. 지붕이 하나도 없다. 소리도 하나 없다.'); await say('카엘', '…어머니? 아버지?'); await say('', '광장 쪽에서, 아주 작게, 우는 소리가 들린다.');
}
async function k2Girl() {
  const f = P.flags; if (f.k2girl) return f.k2done || World.fight ? undefined : k2Hunt(); const g = ev('k2girl'); await heroWalk(g.x - 56, 100); heroFace(1); Snd.music('sad');
  await say('', '잿더미 속에서 여자아이가 울고 있다.'); await say('여자아이', '…아무도 없어. 다 타 버렸어.');
  await say('', '카엘은 붉은 목도리를 벗어 아이에게 감아 준다.'); await say('카엘', '…나도 없어. 그러니까 같이 가자.');
  await say('여자아이', '…따뜻해. 이거 왜 이렇게 따뜻해?'); await say('카엘', '내 손이 원래 그래. 나는 카엘이야. 너는?'); await say('여자아이', '시린. …시린이야.'); f.k2girl = 1; saveGame(); await k2Hunt();
}
async function k2Hunt() {
  const f = P.flags, h = World.hero; Snd.music('silence'); K2LIT.fill(0); const g = ev('k2girl');
  Snd.sfx('step'); await say('???', '찾았다.'); await say('', '아무도 없는 곳에서 목소리가 났다. 눈 위에 발자국만, 하나씩 늘어난다.');
  await say('흰 옷의 사냥꾼', '재 속에서 사흘. 그런데도 살아 있군. 손을 보여 다오, 아이야. 불을 쥐고 있지?'); await say('카엘', '시린, 우물 뒤에 숨어. …선생님이 그랬어. 안 꺼지는 불이면 돼.');
  if (g) { await npcWalk(g, 25 * TS + 30, 150); g.face = 1; } toast('화로에 불을 맞히면 어둠 속의 사냥꾼이 드러난다', '#ffd08a');
  const r = await battle(['k2hunter'], { x: 50 * TS, arena: [27 * TS, 57 * TS], music: 'boss' }); if (r !== 'win') return;
  Snd.music('sad'); await say('흰 옷의 사냥꾼', '…좋다. 틀림없군. 재에서… 다시 태어난 아이….'); await say('', '사냥꾼이 쓰러지며 불탄 기둥을 붙든다. 기둥이 기운다. 시린이 있는 쪽으로.');
  Snd.sfx('quake'); shake(8); await say('카엘', '시린!'); if (g) await heroWalk(g.x + 40, 260); Snd.sfx('bigboom'); flash('#ff7a1a', 0.8); shake(12);
  emit(heroCX(), h.y + 20, 60, { cols: [...FIRE, '#4a2e22', '#2a1a18'], smin: 60, smax: 260, size: 8, lmax: 1, layer: 1 });
  await say('', '카엘은 시린을 밀어냈다. 잔불을 품은 기둥이 등 위로 무너졌다.'); await say('카엘', '…뜨거워.'); await say('', '태어나서 처음으로, 불이 뜨거웠다.');
  await fadeTo(1, 1); await k2End();
}
async function k2End() {
  const f = P.flags;
  await narrate(['살아남은 서리골 사람들이 돌아와 아이 하나를 찾았다.', '붉은 목도리를 두른 아이는, 무너진 기둥을 가리키며 울었다.', '「저기 카엘이 있어. 카엘이 저기 있단 말이야.」', '아무도 그 기둥을 들 수 없었다. 수레는 북쪽으로 떠났다.', '…그리고 한 사람이 돌아왔다.'], { col: '#d4cede' });
  World.hero = null; World.load('kv3', 'L'); P.map = 'kv3'; const h = World.hero; h.x = 33 * TS; h.y = 17 * TS - h.h; h.poseT = 0; World.ents = World.ents.filter(e => e.id !== 'k2girl'); World.cam.x = World.camTarget().x; World.cam.y = World.camTarget().y;
  const e = k1Npc('k2eldaE', 'eldaWeak', '엘다', 38 * TS, 17 * TS, -1); Snd.music('sad'); await fadeTo(0, 1.4);
  await say('', '손톱이 다 부러지도록 기둥을 치우던 사람이, 멈춘다.'); await say('엘다', '…숨을 쉰다. 숨을 쉬어. 살아 있어….');
  await say('카엘', '…엘다 선생님?'); await say('', '엘다의 손이 떨린다. 소매가 그을려 있다. 불 냄새가 난다.');
  await say('카엘', '선생님도 불 끄러 왔어요? 어머니도 불 끄러 갔는데. 금방 온댔어요.'); await say('엘다', '…….'); await say('카엘', '나, 안 꺼뜨렸어요. 사흘 동안. 작은 불. 선생님이 가르쳐 준 거.');
  await say('', '엘다는 대답하지 못한다. 무언가를 말하려다가, 말하지 못하고, 카엘을 외투로 감싸 안는다.'); await say('엘다', '…가자. 따뜻한 데로 가자, 카엘.');
  await fadeTo(1, 1.2);
  await narrate(['같은 밤, 남쪽으로 난 눈길.', '산파가 물 묻은 담요를 들춰 보았다. 갓 태어난 아기는 울지 않고, 눈송이를 보며 웃고 있었다.', '「너는 태어난 날이 하필 이런 밤이구나. 아무한테도 말하지 말자. 아무한테도.」'], { col: '#ffe0b0' });
  await narrate(['그리고 북쪽 산마루.', '흰 가면을 쓴 사람이 잿더미를 내려다보고 있었다.', '「눈과 불이 함께 내린 밤. 재 속에서 아이 하나가 살아 나왔다.」', '「화로지기가 데려갔습니다. 쫓을까요.」', '「두어라. 불은 화로지기가 잘 키운다. …다 자라면, 그때 데리러 가지.」'], { col: '#d4cede' });
  f.k2done = 1; P.sp += 1; saveGame(); await fadeTo(0, 1); World.ents = World.ents.filter(o => o !== e); await say('', '카엘의 이야기 2장 「눈과 불이 내린 밤」 끝. 3장 「하르벤의 견습」으로 이어진다.'); toast('2장 끝 — 스킬 포인트 +1', '#ffd08a');
}
Object.assign(window.__k1, { ember: o => new Promise(done => Game.push(makeEmber(Object.assign({}, o, { done })))), lit: K2LIT, two: n => ({ mom: k2Mom, hunt: k2Hunt, end: k2End, nights: k2Nights })[n]() });
