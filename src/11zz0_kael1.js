// ===================== KAEL, PART 1 「눈과 불의 아이」 (2026-12-23 user: docs/STORY_KAEL.md) =====================
// Order: Rian 1 -> Kael 1 -> Rian 2. Kael 1 is the old days, before he was taken: he holds FIRE until chapter 9 turns every skill to ice.
// P.hero 'kaelf' = Kael with fire: every rule asks isKael() for ice, so he plays with Rian's fire tree. P.tale = 1 marks the part and its own save slot.
// Chapter 1 「대장간 집 아이」: Frostvale some weeks before it burned, and the hill behind it. New flags: k1*.
function newKael1() {
  const p = newPlayer();
  Object.assign(p, { hero: 'kaelf', tale: 1, young: 1, name: '카엘', gold: 0, skills: { snowtoss: 1 }, inv: { potion: 2 }, eq: { wpn: null, arm: 'robe0', acc: null }, map: 'kv1' });
  return p;
}
const isTale1 = () => !!P && P.tale === 1;

// ---- the boy: Kael's sheet, smaller, with the ice of his staff turned to ember colours, where the pictures are missing (REQ-ART-091 is in) ----
const KID_K = 0.8, KID_COL = { '#c4e8ff': '#ffe070', '#82b6e2': '#ffa630', '#4a7eb6': '#ef6a3a', '#2e5284': '#8e2230', '#1e3458': '#5a1424', '#121c38': '#2a1a18' };
{
  const hs = heroSheet;
  heroSheet = function (look) {
    if (look !== 'kaelkid' && look !== 'kaelfire') return hs(look); if (heroSheetCache[look]) return heroSheetCache[look];
    const own = IMG['hero_' + look]; if (own && own.width) { const c = mk(own.width, own.height); c.getContext('2d').drawImage(own, 0, 0); quantizeCanvas(c); c.facesLeft = false; return heroSheetCache[look] = c; } // REQ-ART-091, 093
    const im = hs('kael'); if (!im) return null; const c = mk(im.width, im.height), g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const map = {}; for (const k in KID_COL) map[parseInt(k.slice(1), 16)] = hexRgb(KID_COL[k]);
    const d = g.getImageData(0, 0, c.width, c.height), p = d.data;
    for (let i = 0; i < p.length; i += 4) { const r = p[i + 3] && map[(p[i] << 16) | (p[i + 1] << 8) | p[i + 2]]; if (r) { p[i] = r[0]; p[i + 1] = r[1]; p[i + 2] = r[2]; } }
    g.putImageData(d, 0, 0); c.facesLeft = false; return heroSheetCache[look] = c;
  };
  const dh = drawHeroSprite;
  drawHeroSprite = function (h, cx, cy, look, o) {
    if (look !== 'kaelkid' || IMG.hero_kaelkid) return dh(h, cx, cy, look, o);
    const x = R2(h.x + h.w / 2 - cx), y = R2(h.y + h.h - cy); ctx.save(); ctx.translate(x, y); ctx.scale(KID_K, KID_K); ctx.translate(-x, -y); dh(h, cx, cy, look, o); ctx.restore();
  };
}

// ---- before his first fire he can only throw snow ----
SKICON_ALIAS.snowtoss = 'absolutezero'; // the ball of ice stands in until REQ-ART-169
SKILLS.snowtoss = { name: '눈뭉치', tree: 'none', x: 0, y: 0, max: 1, act: 1, basic: 1, icon: 'ball', col: '#fffaf0', heat: 0, mp: () => 0, cd: () => 0.4, pw: () => 0.55, desc: () => `[기본 공격 · ${keyName('atk')}] 눈을 뭉쳐 던진다.`,
  cast() {
    const h = World.hero; Snd.sfx('throw');
    addHit({ x: heroCX() + h.face * 16, y: h.y + 26, w: 14, h: 14, vx: h.face * 430, vy: -90, grav: 620, life: 1.1, pw: 0.55, el: 'phys', pierce: 1, wall: 1, kb: 40, draw: 'snowtoss',
      onEnd: o => emit(o.x, o.y, 8, { cols: ['#fffaf0', '#d4cede', '#c4e8ff'], smin: 30, smax: 120, size: 4, lmax: 0.35, grav: 300, layer: 1 }) });
  } };
HITDRAW.snowtoss = (o, x, y) => { pxDisc(R2(x), R2(y), 6, '#d4cede'); pxDisc(R2(x) - 1, R2(y) - 1, 4, '#fffaf0'); };

// ---- foes: as strong as the plains, where Rian starts ----
ENEMIES.k1rabbit = Object.assign({}, ENEMIES.swarmrabbit || ENEMIES.slime, { name: '눈토끼', hp: 18, atk: 5, def: 0, exp: 4, gold: 0, spd: 60, drop: [['potion', 0.06]] });
ENEMIES.k1pup = Object.assign({}, ENEMIES.dog, { name: '어린 서리 늑대', sp: { key: 'pl_m_wolf', fps: 9, mode: 'ice', scale: 1 }, hp: 38, atk: 8, def: 1, exp: 6, gold: 0, freeze: 0, aggro: 220 });
ENEMIES.k1wolf = Object.assign({}, ENEMIES.dog, { name: '굶주린 서리 늑대', sp: { key: 'pl_m_wolf', fps: 10, mode: 'ice', scale: 1 }, hp: 62, atk: 11, def: 2, exp: 11, gold: 0, freeze: 0.1, fire: 1.3, aggro: 270 });
ENEMIES.k1alpha = { name: '우두머리 서리 늑대', sp: { key: 'pl_m_wolf', fps: 8, mode: 'ice', scale: 2 }, art: 'wolf', pal: 'wolf_i', boss: 'k1alpha', scale: 2, hp: 440, atk: 10, def: 3, exp: 70, gold: 0, fire: 1.2 };
NEW_LOOK.k1wolf = ['frostwolf', F3, 1, 10]; NEW_LOOK.k1pup = ['frostwolf', F3, 0.75, 10]; NEW_LOOK.k1alpha = ['frostwolf', F3, 2, 8];
BOSS_EPI.k1alpha = '겨울보다 먼저 굶은 어미';
BOSS.k1alpha = { // leap, charge, back-hop and stalk come from 07q_bossmove
  phases: [{ hp: 0.5, say: '우두머리 늑대가 굴 앞을 떠나지 않는다. 무언가를 지키고 있다.' }], gap: 1.15,
  init(m) { m.face = -1; },
  move(m, dt) { m.vy = Math.min(MAXFALL, m.vy + GRAV * dt); m.vx = 0; physStep(m, dt); m.face = Math.sign(heroCX() - m.x - m.w / 2) || m.face; },
  pats: m => m.phase ? ['kick', 'howl', 'kick'] : ['kick', 'howl'],
  async howl(m) { // a howl brings two young ones; the snow on the ledge comes down with it
    m.shake = 0.6; Snd.sfx('roar'); for (let i = 0; i < 3; i++) icicle(rnd(World.arena[0] + 40, World.arena[1] - 40), m, 0.9, 0.9); if (!await bwA(m, 0.8)) return;
    if (World.mons.filter(o => o.add && o.alive).length < 2) addMon('k1pup', clamp(m.x + (m.face > 0 ? -60 : m.w + 60), World.arena[0] + 30, World.arena[1] - 30), World.arenaFloor, m); await bwA(m, 0.8);
  },
  async kick(m) { // three clods of snow along the ground: jump each
    const n = m.phase ? 3 : 2; for (let i = 0; i < n; i++) {
      const d = Math.sign(heroCX() - m.x - m.w / 2) || m.face, x = d > 0 ? m.x + m.w : m.x; m.face = d; warn(d > 0 ? x : x - 90, World.arenaFloor - 26, 90, 26, 0.55, null); if (!await bwA(m, 0.55)) return;
      Snd.sfx('throw'); haz({ x: x - 14, y: World.arenaFloor - 28, w: 28, h: 28, vx: d * 290, life: 2.2, atk: m.d.atk, pw: 0.9, kind: 'phys', draw: 'snowball', one: 1, pad: 0.15, fx: (o, dt) => { o.rot = (o.rot || 0) + d * dt * 9; } }); if (!await bwA(m, 0.35)) return;
    }
    await bwA(m, 0.6);
  },
};

// ---- 「꺼진 산등불」: fire lights a lamp, its warmth melts the ice wall next to it ----
const K1LAMP = { k1hill: [[42, 32, 45, 46, 26], [82, 24, 85, 86, 18], [130, 20, 132, 133, 14]] }; // tile x, floor row, ice from x to x, top row
function k1Ice(L, on) { for (let x = L[2]; x <= L[3]; x++) for (let y = L[4]; y < L[1] + 2; y++) { const g = World.grid; if (!g[y]) continue; if (on && g[y][x] === '.') g[y][x] = 'I'; else if (!on && g[y][x] === 'I') g[y][x] = '.'; } }
const k1LampsLit = () => [1, 2, 3].filter(i => P.flags['k1lamp' + i]).length;
function k1Light(i) {
  const L = K1LAMP[World.id][i], f = 'k1lamp' + (i + 1); if (P.flags[f]) return; P.flags[f] = 1; k1Ice(L, false);
  Snd.sfx('fire'); setTimeoutW(0.25, () => Snd.sfx('melt')); shake(3); const x = L[0] * TS + 16, y = L[1] * TS;
  emit(x, y - 44, 26, { cols: FIRE, ang: -Math.PI / 2, spread: 1, smin: 40, smax: 180, size: 5, lmax: 0.7, layer: 1 });
  for (let k = 0; k < 40; k++) emit(rnd(L[2], L[3] + 1) * TS, rnd(L[4], L[1]) * TS, 1, { cols: ICE, smin: 20, smax: 120, size: 5, lmax: 0.8, grav: 300, layer: 1 });
  toast(`꺼진 산등불 ${k1LampsLit()}/3`, UI.accent); const s = stats(); P.hp = Math.min(s.hp, P.hp + Math.round(s.hp * 0.3)); autoSave();
}
{
  const ld = World.load;
  World.load = function () { const r = ld.apply(this, arguments); (K1LAMP[this.id] || []).forEach((L, i) => { if (!P.flags['k1lamp' + (i + 1)]) k1Ice(L, true); }); return r; };
  const up = World.update;
  World.update = function (dt) {
    const r = up.call(this, dt), A = K1LAMP[this.id];
    if (A && this.hero) A.forEach((L, i) => { if (P.flags['k1lamp' + (i + 1)]) return; const x = L[0] * TS + 16, y = L[1] * TS - 30; if (this.hits.some(o => !o.dead && o.el === 'fire' && Math.abs(o.x - x) < 26 + (o.w || 0) / 2 && Math.abs(o.y - y) < 34 + (o.h || 0) / 2)) k1Light(i); });
    return r;
  };
}
const k1LampObj = n => ({ e: { type: 'obj', id: 'k1lampO' + n, prop: 'brazier', fire: () => !!P.flags['k1lamp' + n], fireY: 40, light: 130, talk: async () => say('', P.flags['k1lamp' + n] ? '산등불이 타고 있다. 눈이 둘레만 녹아 있다.' : P.flags.k1fire ? '꺼진 산등불이다. 불을 맞히면 켜질 것 같다.' : '꺼진 산등불이다. 사냥꾼들이 길을 잃지 않으려고 세웠다고 한다. 불이 없으면 켤 수 없다.') } });

// ---- the two maps ----
HORDE_OFF.push('kv1'); BIGP_OFF.push('kv1');
const k1Char = n => OBJ('barrel', async () => { P.flags['kc' + n] = 1; Snd.sfx('item'); const c = k1Coals(); toast(`숯 ${c}/3`, UI.accent); if (c === 3) await say('카엘', '다 모았다! 아버지한테 가야지.'); }, { id: 'kc' + n, r: 40, cond: () => P.flags.k1dad && !P.flags['kc' + n] });
const k1Coals = () => [1, 2, 3].filter(i => P.flags['kc' + i]).length;
const k1Night = () => !!P.flags.k1alpha && !P.flags.k1done;
MAPS.kv1 = {
  name: '서리골 · 불타기 전', theme: 'snow', bg: 'snow', music: 'village', safe: 1, weather: () => 'snow', noDecor: 1, lv: [1, 2],
  dark: () => k1Night() ? 0.42 : 0, darkCol: '10,14,40', horizon: 19, under: 21,
  rows: level(122, 27, A => {
    A.ground(0, 21, 15); A.ground(22, 58, 17); A.ground(59, 71, 15); A.ground(72, 92, 12); A.ground(93, 121, 9);
    A.plat(24, 27, 14); A.plat(29, 34, 11); A.plat(37, 42, 8); A.plat(45, 49, 11); A.plat(68, 70, 12); A.plat(76, 81, 8); A.plat(84, 88, 5); A.plat(90, 91, 9);
    A.fill(26, 20, 56, 24, '.'); A.fill(38, 23, 44, 24, '#'); A.plat(48, 52, 22); A.ladder(28, 17, 24); A.ladder(55, 17, 24);
    A.on(3, 'L'); A.on(12, 'M'); A.on(17, 'c'); A.on(33, 'f'); A.on(37, 'O'); A.on(50, 'F'); A.on(47, 'h'); A.on(64, 'K'); A.on(98, 'J'); A.on(116, 'G');
    A.put(39, 7, '1'); A.put(41, 22, '2'); A.put(86, 4, '3'); A.on(27, '!'); A.put(34, 24, 'C'); A.on(77, 'n');
  }),
  props: [['house_a', 7, 14], ['ftree2', 20, 14], ['gwell', 30, 16], ['house_b', 42, 16], ['house_c', 53, 16], ['prop_anvil', 49, 16], ['wagon', 57, 16], ['house_a', 68, 14], ['house_b', 80, 11], ['house_c', 88, 11], ['ftree3', 95, 8], ['ftree1', 104, 8], ['ftree2', 110, 8]],
  legend: {
    'L': { e: { type: 'sp', id: 'L' } }, 'c': SAVE({ prop: 'campfire', msg: '마당 모닥불에 손을 녹였다. HP와 MP가 회복되고, 여정이 기록되었다.' }),
    'f': { e: { type: 'obj', id: 'k1square', prop: 'brazier', fire: () => true, fireY: 40, light: 130, talk: async () => say('', '광장 화로다. 서리골에서 불은 여기와 대장간, 두 곳에서만 크게 피운다.') } },
    'h': { e: { type: 'obj', id: 'k1hearth', prop: 'brazier', fire: () => true, fireY: 40, fireS: 1.2, light: 150, talk: async () => say('', P.flags.k1hearthSeen ? '화덕 불이 카엘 쪽으로 살짝 기운다.' : '아버지의 화덕이다. 숯이 얼마 남지 않아 불이 작다.') } },
    'M': NPC('k1mom', 'refmother', '어머니', async () => k1Mom()), 'F': NPC('k1dad', 'smith', '아버지', async () => k1Dad(), { face: -1 }),
    'O': NPC('k1old', 'refugee', '노래하는 노인', async () => k1Old(), { cond: () => !k1Night() }),
    'K': NPC('k1noa', 'fvchild', '노아', async () => k1Noa(), { cond: () => !P.flags.k1alpha || !!P.flags.k1done }),
    'J': NPC('k1hunter', 'fvhunter', '사냥꾼', async () => k1Hunter(), { face: -1 }),
    'n': NPC('k1wom', 'refmother', '이웃 아주머니', async () => say('이웃 아주머니', P.flags.k1hearthSeen ? '네가 만지면 손난로보다 따뜻하다며? 신기하기도 하지. …남쪽 사람들한테는 말하지 말렴.' : '올겨울은 눈이 유난히 일찍 왔구나. 지붕이 안 무너져야 할 텐데.'), { cond: () => !k1Night(), face: -1 }),
    'G': DOOR('k1hill', 'L', { prop: 'gate', lock: () => !!P.flags.k1noa, locked: async () => say('카엘', '뒷산 문이다. 어른 없이 올라가면 혼난다.') }),
    '1': k1Char(1), '2': k1Char(2), '3': k1Char(3), 'C': CHEST('k1c0', 'potion', 2),
    '!': SIGN('서리골. 눈이 오면 서로의 지붕을 쓸어 줄 것.'),
  },
};
MAPS.k1hill = {
  name: '서리골 · 뒷산', theme: 'snow', bg: 'snow', music: 'snow', weather: () => 'snow', noSwarm: 1, lv: [1, 5], dark: () => P.flags.k1fire ? 0.12 : 0.22, darkCol: '10,14,40',
  rows: level(162, 44, A => {
    A.ground(0, 12, 38); A.ground(13, 20, 36); A.ground(21, 27, 34); A.ground(28, 46, 32); A.ground(47, 60, 30); A.ground(61, 64, 28); A.ground(65, 68, 26); A.ground(69, 86, 24);
    A.ground(87, 90, 22); A.ground(91, 95, 19); A.ground(96, 99, 16); // the crest, then one step at a time down into the hollow
    for (let i = 0; i < 7; i++) A.ground(100 + i * 2, 101 + i * 2, 17 + i); A.ground(114, 123, 24); A.ground(124, 127, 22); A.ground(128, 133, 20); A.ground(134, 161, 18); A.fill(158, 0, 161, 17, '#');
    A.plat(15, 18, 32); A.plat(50, 54, 26); A.plat(57, 60, 23); A.plat(72, 76, 20); A.plat(78, 81, 17); A.plat(88, 90, 16); A.plat(105, 109, 14); A.plat(112, 117, 17); A.plat(119, 122, 14);
    A.fill(50, 33, 80, 40, '.'); A.fill(60, 38, 66, 40, '#'); A.fill(72, 36, 76, 40, '#'); A.plat(54, 57, 36); A.plat(67, 70, 35); A.ladder(52, 30, 40); A.ladder(79, 24, 40);
    A.on(3, 'L'); A.on(8, 'c'); A.on(10, '!'); A.on(17, 'r'); A.on(24, 'r'); A.on(30, 'r'); A.on(36, 'S'); A.on(42, '1');
    A.on(53, 'w'); A.on(58, 'p'); A.on(66, 'p'); A.on(74, 'w'); A.on(82, '2'); A.on(89, 'p'); A.on(93, 'w'); A.on(116, 'w'); A.on(120, 'w'); A.on(130, '3'); A.on(126, 'k'); A.on(140, 'B'); A.on(154, 'N');
    A.put(64, 37, 'C'); A.put(121, 13, 'D'); A.put(57, 40, 'p'); A.put(70, 40, 'r'); A.put(77, 40, 'w'); A.put(107, 13, 'r');
  }),
  mons: { r: 'k1rabbit', p: 'k1pup', w: 'k1wolf' },
  props: [['ftree1', 6, 37], ['ftree3', 34, 31], ['ftree2', 56, 29], ['ftree1', 71, 23], ['fbush', 92, 18], ['ftree3', 115, 23], ['ftree1', 129, 19], ['bp_ice_pillars', 152, 17], ['bp_ice_pillars', 156, 17]],
  legend: {
    'L': DOOR('kv1', 'G', { prop: 'gate' }), 'c': SAVE({ prop: 'campfire' }), 'k': SAVE({ prop: 'campfire' }),
    '!': SIGN('뒷산. 산등불이 꺼지면 오르지 말 것. — 사냥꾼 일동'),
    'S': TRIG(() => k1First(), { w: 3, cond: () => isTale1() && !P.flags.k1fire }),
    '1': k1LampObj(1), '2': k1LampObj(2), '3': k1LampObj(3),
    'B': TRIG(() => k1Boss(), { w: 3, cond: () => isTale1() && !P.flags.k1alpha }),
    'N': OBJ(null, async () => say('', P.flags.k1alpha ? '굴 안에서 새끼 늑대들이 빵 부스러기를 핥고 있다. 작은 불이 아직 타고 있다.' : '얼음바위 틈에 난 굴이다.')),
    'C': CHEST('k1c1', 'ether', 2), 'D': CHEST('k1c2', 'potion', 2),
  },
};
LOGS.k1hill = [[98, 16, 'snow'], [66, 26, 'snow']]; // the crest ball runs down into the wolves' hollow

// ---- what to do now ----
{
  const ql = questList;
  questList = function () {
    if (!isTale1()) return ql(); const f = P.flags, q = [];
    const main = f.k1done ? '2장 「눈과 불이 내린 밤」은 아직 만드는 중이다. 서리골과 뒷산을 자유롭게 돌아볼 수 있다.' : f.k1alpha ? '집으로 돌아가 어머니를 만나자.' : f.k1fire ? (k1LampsLit() < 3 ? `노아의 강아지를 찾아 뒷산을 오르자. 꺼진 산등불에 불을 맞히면 얼음벽이 녹는다. (${k1LampsLit()}/3)` : '산꼭대기 굴 앞에서 강아지 소리가 난다.')
      : f.k1noa ? '뒷산에 올라 노아의 강아지 「흰둥이」를 찾자. (마을 동쪽 끝 문)' : f.k1old ? '노아가 울고 있다. 광장 동쪽 언덕으로 가 보자.' : f.k1hearthSeen ? '고친 부젓가락을 광장의 노인에게 갖다드리자.' : f.k1dad ? (k1Coals() < 3 ? `아버지 화덕에 넣을 숯을 모으자. 지붕 위, 광장 아래 움막, 윗길 지붕. (${k1Coals()}/3)` : '숯을 아버지에게 갖다드리자.') : f.k1mom ? '광장 옆 대장간의 아버지에게 빵을 갖다드리자.' : '어머니와 이야기하자.';
    q.push(['카엘의 이야기', main, false]); q.push(['대장간 집 아이', f.k1done ? '완료' : '1장. 서리골에서 보낸 마지막 겨울.', !!f.k1done]); return q;
  };
  CH_MAIN.add('대장간 집 아이'); CH_SKIP.add('카엘의 이야기');
  const wm = makeWorldMap; // the travel map belongs to Rian's days
  makeWorldMap = function () {
    if (!isTale1()) return wm();
    return { update() { if (pr('cancel') || pr('menu') || pr('ok')) { consume('cancel'); consume('menu'); consume('ok'); Snd.sfx('cancel'); Game.pop(this); } },
      draw() { ctx.fillStyle = UI.ink; ctx.fillRect(0, 0, W, H); win(16, 16, W - 32, 44); txt('어린 카엘이 아는 세상', 32, 26, UI.accent, 24);
        [['kv1', '서리골', 300, 380], ['k1hill', '뒷산', 760, 260]].forEach(([id, n, x, y], i) => { if (!i) { ctx.fillStyle = UI.dim; for (let k = 0; k < 20; k++) ctx.fillRect(R2(320 + k * 21), R2(376 - k * 6), 10, 4); } const on = id === 'kv1' ? World.id !== 'k1hill' : World.id === id; win(x - 80, y - 24, 160, 48); txt(n, x, y - 10, on ? UI.accent : UI.text, 20, 'center'); if (on) txt('지금 여기', x, y + 34, UI.accent, 20, 'center'); });
        txt('산 너머는 아직 가 본 적이 없다.', W / 2, 520, UI.dim, 20, 'center'); } };
  };
}

// ---- scenes ----
async function kael1Intro() {
  Snd.music('title');
  await narrate(['아주 먼 옛날부터, 서리골에는 노래가 하나 있었다.', '「성화 구백팔십오 년, 눈과 불이 함께 내리는 밤」', '「서리골에서 한 아이가 난다. 그 아이가 끝나지 않는 겨울을 끝낸다」', '이것은 성화 구백팔십오 년, 겨울이 막 시작된 서리골의 이야기.', '아직 아무것도 불타지 않았고, 카엘은 불을 무서워하지 않았다.'], { col: '#ffe0b0' });
  World.hero = null; World.load('kv1', 'L'); P.map = 'kv1'; Game.stack = [WorldMode]; FX.fade = 1; await fadeTo(0, 1.4);
  await runScript(async () => { heroFace(1); await say('어머니', '카엘! 일어났으면 이리 좀 와 보렴.'); P.flags.intro = 1; saveGame(); toast('카엘의 이야기 1장 「대장간 집 아이」', '#ffd08a'); });
}
async function k1Wake() { // fallen: home while there is a home, later the start of the place he was in
  const s = stats(), night = !/^(kv1|k1hill)$/.test(P.map) && !!MAPS[P.map], to = night ? P.map : 'kv1'; P.hp = s.hp; P.mp = s.mp; World.hero = null; World.load(to, 'L'); P.map = to; await fadeTo(0, 3);
  if (night) { if (!P.flags.k9took) await say('카엘', '…아직, 안 꺼졌어. 일어나야 해.'); } else await say('어머니', '정신이 드니? 사냥꾼 아저씨가 업고 내려왔단다. …조금만 더 누워 있으렴.');
}
async function k1Mom() {
  const f = P.flags;
  if (!f.k1mom) {
    await say('어머니', '손 좀 보자. …또 장갑 안 끼고 나갔구나. 그런데 왜 이렇게 따뜻하니.');
    await say('카엘', '안 추워요. 나는 원래 안 추워요.');
    await say('어머니', '그래, 우리 난로. 이 빵 두 개, 하나는 아버지 드리고 하나는 네가 먹어라.');
    await say('어머니', '아버지가 또 화덕 앞에서 아침을 잊었을 거야. 광장 옆 대장간, 알지?');
    f.k1mom = 1; Snd.sfx('item'); toast('어머니의 빵 두 개를 받았다', UI.accent); return;
  }
  if (f.k1alpha && !f.k1done) return k1End();
  if (f.k1done) return say('어머니', '눈이 또 오네. 창문 닫고, 이리 와서 앉으렴.');
  await say('어머니', f.k1noa ? '뒷산? 사냥꾼 아저씨가 같이 간다고? …해 지기 전에 와야 한다.' : '아버지한테 빵 갖다드렸니? 광장으로 내려가면 바로 오른쪽이야.');
}
async function k1Dad() {
  const f = P.flags;
  if (!f.k1mom) return say('아버지', '카엘이냐. 어머니가 찾더라. 집에 먼저 들러라.');
  if (!f.k1dad) {
    await say('카엘', '아버지, 아침이요! 어머니가 또 잊었을 거래요.');
    await say('아버지', '허, 들켰구나. 거기 두어라. 이 부젓가락만 고치고 먹으마.');
    await say('아버지', '그런데 불이 영 힘이 없다. 숯이 다 떨어져 간다. 남는 숯통 셋을 어디 두었더라….');
    await say('아버지', '하나는 광장 지붕 위, 하나는 광장 아래 움막, 하나는 윗길 지붕이다. 가져다주겠니?');
    f.k1dad = 1; toast('숯통 셋을 찾자', UI.accent); return;
  }
  if (k1Coals() < 3) return say('아버지', `숯통가 아직 ${3 - k1Coals()}개 남았다. 지붕에서 떨어지지 않게 조심해라.`);
  if (!f.k1hearthSeen) return k1Hearth();
  if (f.k1done) return say('아버지', '네 불씨로 만든 못이 제일 단단하더라. 거짓말 아니다.');
  await say('아버지', f.k1alpha ? '어머니한테 먼저 가 봐라. 걱정하고 있다.' : f.k1old ? '노래? 그 어르신 노래는 반만 믿어라. 나머지 반은 술이다.' : '부젓가락은 광장 화로 앞 어르신께 드려라.');
}
async function k1Hearth() {
  const f = P.flags, hx = ev('k1hearth').x, hy = ev('k1hearth').y;
  await say('카엘', '아버지, 숯이요. 셋 다 찾았어요!');
  await say('아버지', '잘했다. 자, 화덕에 부어라. 뜨거우니까 손은 멀리….');
  await heroWalk(hx + 40, 90); heroFace(-1); await wait(0.3);
  Snd.sfx('fire'); for (let i = 0; i < 46; i++) { const t = i / 46, x = lerp(hx, heroCX() - 12, t), y = hy - 46 - Math.sin(t * Math.PI) * 34; emit(x, y, 4, { cols: FIRE, smin: 8, smax: 40, size: 5, lmax: 0.5, layer: 1 }); await frame(); }
  await say('', '화덕의 불이 혀를 내밀 듯 길게 늘어나, 카엘의 손바닥을 따라 움직인다. 손은 데지 않는다.');
  await say('카엘', '…아버지. 불이 나를 따라와요.');
  await say('', '아버지의 망치가 멈춘다.');
  await say('아버지', '…이리 온. 데었니? 안 아파?');
  await say('카엘', '안 아파요. 간지러워요.');
  await say('아버지', '서리골은 얼음을 다루던 사람들 마을이다. 불을 쥐는 아이가 나왔다는 말은, 할아버지의 할아버지한테도 못 들었다.');
  await say('아버지', '무서운 게 아니다. 좋은 거다. 다만… 아직은 우리끼리만 알자. 남쪽 사람들은 자기들 말고 불을 쥔 사람을 좋아하지 않는단다.');
  await say('아버지', '자, 부젓가락 다 고쳤다. 광장 화로 앞 어르신께 갖다드려라. 네 불로 달군 거다.');
  f.k1hearthSeen = 1; Snd.sfx('item'); toast('고친 부젓가락을 받았다', UI.accent); saveGame();
}
async function k1Old() {
  const f = P.flags;
  if (!f.k1hearthSeen) return say('노래하는 노인', '흐음, 흠… 대장간 집 꼬마구나. 내 부젓가락은 아직 멀었느냐?');
  if (f.k1old) return say('노래하는 노인', f.k1done ? '눈과 불이 함께 내리는 밤이라…. 눈이야 매일 오지. 불은 어디서 온다는 걸까.' : '「서리골에서 한 아이가 난다」… 난다였나, 일어난다였나. 나이가 드니 원.');
  await say('카엘', '어르신, 부젓가락이요. 아버지가 다 고쳤어요.');
  await say('노래하는 노인', '오냐, 고맙다. 심부름값으로 노래 하나 들려주마. 아주 먼 옛날 노래란다.');
  await say('노래하는 노인', '「성화 구백팔십오 년, 눈과 불이 함께 내리는 밤. 서리골에서 한 아이가 난다. 그 아이가 끝나지 않는 겨울을 끝낸다.」');
  await say('카엘', '구백팔십오 년이면… 올해잖아요!');
  await say('노래하는 노인', '그렇지. 그래서 다들 이 노래를 쉬쉬한단다. 세상을 구할 아이라니, 온 세상이 탐낼 것 아니냐.');
  await say('노래하는 노인', '그런데 말이다. 노래가 하도 오래되어서, 아이가 「난다」인지 「일어난다」인지 이제 아는 사람이 없어. 새로 태어난다는 건지, 있던 아이가 일어선다는 건지.');
  await say('카엘', '그게 많이 달라요?');
  await say('노래하는 노인', '아무렴. 한 글자에 사람 하나가 달라지지. …그나저나 저기 언덕에서 누가 우는구나. 노아 아니냐?');
  f.k1old = 1; saveGame();
}
async function k1Noa() {
  const f = P.flags;
  if (f.k1done) return say('노아', '흰둥이가 네 손만 핥아! 네 손에서 빵 냄새 나나 봐.');
  if (!f.k1old) return say('노아', '카엘! 흰둥이랑 눈사람 만들 건데 너도 할래? …심부름? 에이.');
  if (f.k1noa) return say('노아', '흰둥이는 겁이 많아. 큰 소리가 나면 더 숨어. …꼭 찾아 줘.');
  await say('노아', '흑… 카엘. 흰둥이가 없어졌어. 뒷산에서 늑대가 울었는데, 그 소리를 듣고 뛰어 올라갔어.');
  await say('카엘', '늑대 소리를 듣고 따라갔다고? 도망간 게 아니라?');
  await say('노아', '응. 이상하지. 어른들은 산등불이 꺼져서 못 간대. 내일 가 준대. 내일이면 얼어 죽어!');
  await say('카엘', '…내가 갔다 올게. 나는 안 추우니까.');
  f.k1noa = 1; toast('뒷산에서 흰둥이를 찾자', UI.accent); saveGame();
}
async function k1Hunter() {
  const f = P.flags;
  if (f.k1done) return say('사냥꾼', '산등불 셋이 다 켜져 있더구나. 누가 켰는지는… 안 물으마.');
  if (f.k1alpha) return say('사냥꾼', '무사했구나! 어머니가 찾으신다. 얼른 내려가.');
  if (!f.k1noa) return say('사냥꾼', '뒷산은 안 된다. 산등불이 다 꺼졌어. 기름이 얼어서 불이 붙지를 않아.');
  await say('사냥꾼', '강아지를 찾으러? 안 돼, 라고 말하고 싶은데… 네 눈을 보니 몰래라도 가겠구나.');
  await say('사냥꾼', '산 아래 모닥불까지만이다. 늑대가 보이면 눈을 뭉쳐 던지고 뛰어 내려와. 알았지?');
}
const k1Npc = (id, look, name, x, y, face = -1) => { const e = { type: 'npc', id, look, name, x, y, face, t: 0, vx: 0 }; World.ents.push(e); return e; };
async function k1First() { // the first fire
  const f = P.flags, h = World.hero; if (f.k1fire) return; heroFace(1); Snd.music('silence');
  await say('', '눈 위에 작은 발자국이 이어져 있다. 그리고 그 위를, 커다란 발자국 여럿이 덮었다.');
  Snd.sfx('roar'); shake(3); await say('카엘', '…늑대다.');
  const L = [[170, 'k1pup'], [240, 'k1wolf'], [-190, 'k1pup']].map(([dx, id]) => spawnMon(id, h.x + dx, floorY(h.x + dx, h.y - 40), { respawn: false, spawnT: 0.4, inFight: 1 }));
  await wait(0.6); await say('', '앞에 둘, 뒤에 하나. 카엘은 눈을 뭉쳐 던졌다. 늑대는 피하지도 않는다.');
  heroFace(1); for (let i = 0; i < 2; i++) { SKILLS.snowtoss.cast(); await wait(0.35); }
  await say('카엘', '저리 가…! 저리 가란 말이야!');
  await say('', '늑대가 뛰어오른다. 카엘은 눈을 감고 두 손을 앞으로 뻗었다. 손바닥이, 화덕처럼 뜨거워졌다.');
  Snd.sfx('ult'); flash('#ffb060', 0.9); shake(9);
  for (let i = 0; i < 40; i++) { emit(heroCX() + h.face * 16, h.y + 34, 8, { cols: FIRE, ang: h.face > 0 ? 0 : Math.PI, spread: 0.9, smin: 80, smax: 320, size: 6, lmax: 0.6, layer: 1 }); await frame(); }
  for (const m of L) { m.vx = Math.sign(m.x - h.x) * 260; m.vy = -200; }
  f.k1fire = 1; delete P.skills.snowtoss; P.skills.firebolt = Math.max(1, P.skills.firebolt || 0); P.sp += 2; h.cd = {}; const s = stats(); P.hp = s.hp; P.mp = s.mp;
  await say('카엘', '…불이다. 내 손에서 불이 났어.');
  toast(`카엘이 불을 피울 수 있게 되었다 — [${keyName('atk')}] 불꽃탄`, '#ffb060');
  for (const m of L) { m.alive = false; m.respawn = false; }
  const r = await battle(['k1pup', 'k1wolf', 'k1pup'], { x: h.x + 260, music: 'battle' }); if (r !== 'win') return;
  await say('', '늑대들이 꼬리를 말고 산 위로 달아난다. 저 위에서 강아지 짖는 소리가 들린다.');
  await say('카엘', '흰둥이다! …이 등불들, 이제 켤 수 있을지도 몰라.');
  await say('', `[${keyName('menu')}] 메뉴의 스킬 트리에서 불꽃 기술을 배울 수 있다. 꺼진 산등불에 불을 맞히면 옆의 얼음벽이 녹는다.`); saveGame();
}
async function k1Boss() {
  const f = P.flags, h = World.hero; if (f.k1alpha) return; heroFace(1); Snd.music('silence');
  const dog = k1Dog(153 * TS); await say('', '산꼭대기 얼음바위 틈에 굴이 있다. 굴 앞에서 흰둥이가 짖는다. 카엘이 아니라, 굴 안쪽을 보며.');
  await say('카엘', '흰둥아! 이리 와, 집에 가자!');
  Snd.sfx('roar'); shake(8); await say('', '바위가 움직였다. 아니, 바위인 줄 알았던 것이 일어섰다.');
  dog.hideT = 1; const r = await battle(['k1alpha'], { x: 147 * TS, arena: [135 * TS, 157 * TS], music: 'boss' });
  if (r !== 'win') { World.ents = World.ents.filter(e => e !== dog); return; }
  Snd.music('sad'); await heroWalk(149 * TS, 110); heroFace(1);
  await say('', '늑대가 쓰러지며 굴 쪽으로 고개를 돌린다. 굴 안에서 작은 울음소리가 셋. 흰둥이가 그 앞에 배를 깔고 엎드려 있다.');
  await say('카엘', '…새끼들이 있었구나. 배가 고팠던 거야. 흰둥이는 그 소리를 듣고 온 거고.');
  await say('', '늑대는 아직 숨을 쉰다. 카엘은 주머니에서 빵을 꺼냈다. 어머니가 네가 먹으라던 하나.');
  Snd.sfx('fire'); const fx = 154 * TS, fy = floorY(fx, h.y); for (let i = 0; i < 40; i++) { emit(fx, fy - 8, 4, { cols: FIRE, ang: -Math.PI / 2, spread: 0.5, smin: 20, smax: 90, size: 5, lmax: 0.6, layer: 1 }); await frame(); }
  await say('카엘', '이거 먹어. 불도 하나 두고 갈게. 이건 안 무서운 불이야.');
  await say('', '늑대가 카엘의 손을 한참 보다가, 물지 않고 고개를 내려놓는다.');
  f.k1alpha = 1; gainExpW(20); await fadeTo(1, 1); World.ents = World.ents.filter(e => e !== dog);
  await narrate(['불은 태우기도 하고, 데우기도 한다.', '카엘은 그날 그것을 누구에게도 배우지 않고 알았다.'], { col: '#ffe0b0' });
  World.hero = null; World.load('kv1', 'G'); P.map = 'kv1'; World.hero.face = -1; const s = stats(); P.hp = s.hp; P.mp = s.mp; saveGame(); await fadeTo(0, 1);
  await say('카엘', '노아한테 흰둥이는 데려다줬고. …어머니한테 혼나겠다.');
}
function k1Dog(x) { const e = { type: 'npc', id: 'k1dog', look: 'k1dog', name: '', x, y: floorY(x, World.hero.y - 60), face: 1, t: 0, vx: 0 }; World.ents.push(e); return e; }
NPC_LOOK.k1dog = { mon: 'pl_m_wolf', mode: 'pale', ds: 0.6 }; // a small white dog, until REQ-ART-091
async function k1End() {
  const f = P.flags; heroFace(-1); Snd.music('sad');
  await say('어머니', '카엘! 이 시간까지 어디를…. 손이 왜 이래. 그을음이잖아.');
  await say('카엘', '어머니. 나, 손에서 불이 나요. 늑대가 왔는데, 불이 나서, 그런데 늑대도 배가 고팠던 거라서….');
  await say('', '어머니는 아무 말 없이 카엘의 두 손을 잡고, 오래 들여다본다.');
  await say('어머니', '그 불로 누굴 태웠니?'); await say('카엘', '아니요. 빵 옆에 두고 왔어요. 추울까 봐.');
  await say('어머니', '…그럼 됐다. 그거면 됐어.');
  await say('어머니', '카엘, 이 일은 우리 셋만 알자. 누가 물어도, 누가 다정하게 물어도. 약속할 수 있지?'); await say('카엘', '네. …어머니, 자장가 불러 줘요.');
  await fadeTo(1, 0.8);
  await narrate(['「눈이 오면 불을 지펴라, 아가야. 밤은 길고 바람은 차단다.」', '「불이 너무 뜨거우면 얼음이 그 손을 잡아 주리라.」', '그 뒤에 한 줄이 더 있었다. 카엘은 늘 그 줄을 듣기 전에 잠들었다.'], { col: '#ffe0b0' });
  await narrate(['같은 시각, 뒷산 꼭대기.', '흰 옷을 입은 사람 둘이, 켜진 산등불 셋을 내려다보고 있었다.', '「기름이 얼어 붙은 등에 불이 붙었습니다. 서리골에, 불을 쥔 아이가 있습니다.」', '「…올해가 며칠 남았지.」', '「스무 날입니다.」', '「남쪽에 전해라. 구백팔십오 년이 가기 전에, 서리골을 찾겠다고.」'], { col: '#d4cede' });
  f.k1done = 1; P.sp += 1; World.hero = null; World.load('kv1', 'L'); P.map = 'kv1'; const s = stats(); P.hp = s.hp; P.mp = s.mp; saveGame(); await fadeTo(0, 1.2);
  await say('', '카엘의 이야기 1장 「대장간 집 아이」 끝. 2장 「눈과 불이 내린 밤」으로 이어진다.'); toast('1장 끝 — 스킬 포인트 +1', '#ffd08a');
}
window.__k1 = { start: () => { P = newKael1(); }, go: n => { ({ intro: kael1Intro, first: k1First, boss: k1Boss, end: k1End })[n](); } }; // test hook
