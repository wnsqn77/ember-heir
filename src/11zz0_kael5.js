// ===================== KAEL, PART 1, CHAPTER 5 「흰 가면」 and CHAPTER 6 「돌아간 서리골」 =====================
HORDE_OFF.push('kt5', 'kpass', 'kv6'); BIGP_OFF.push('kt5', 'kpass', 'kv6');
NPC_LOOK.whitemask = { mon: 'g2_cultist', still: 'g2_cultist_act', mode: 'pale', ds: BODY_K }; // until REQ-ART-092
NPC_LOOK.g_elda = { k: 'pl_n_woman', mode: 'frost' }; NPC_LOOK.g_mother = { k: 'pl_n_refmother', mode: 'frost' }; NPC_LOOK.g_kid = { k: 'pl_n_refkid', mode: 'frost' }; NPC_LOOK.g_man = { k: 'pl_n_fvsmith', mode: 'frost' };
// ---- 5 ----
MAPS.kt5 = Object.assign({}, MAPS.kt3, { name: '성화의 사원 · 깊은 밤', music: 'silence', dark: () => 0.4, darkCol: '8,8,22', rows: kRows('temple', A => { A.put(11, 11, 'L'); A.put(14, 11, 'A'); A.put(20, 11, 'l'); A.put(2, 11, 'D'); }),
  legend: { 'L': kSp('L'), 'A': MAPS.kt3.legend.A, 'l': OBJ(null, async () => k5Letter(), { r: 40, id: 'k5letter' }), 'D': DOOR('kh4', 't', { r: 40, lock: () => false, locked: async () => (P.flags.k5mask ? k5Leave() : say('카엘', '오늘 밤 성화는 내 차례야. 비우면 안 돼.')) }) } });
MAPS.kpass = {
  name: '흰 산길', theme: 'snow', bg: 'snow', music: 'snow', weather: () => 'snow', noDecor: 1, noSwarm: 1, lv: [13, 15], dark: () => 0.42, darkCol: '10,14,34',
  rows: level(152, 42, A => {
    A.ground(0, 26, 30); A.ground(27, 46, 37); A.ground(47, 70, 26); A.ground(71, 96, 37); A.ground(97, 109, 18); A.ground(110, 151, 8); A.fill(149, 0, 151, 8, '#');
    A.ladder(27, 30, 36); A.ladder(71, 26, 36);
    A.on(3, 'L'); A.on(6, 'c'); A.on(12, '1'); A.on(54, '2'); A.on(100, '3'); A.on(18, 'w'); A.on(22, 'm'); A.on(38, 'p'); A.on(58, 'p'); A.on(66, 'm'); A.on(62, 'w'); A.on(84, 'p'); A.on(90, 'w'); A.on(44, 'C'); A.on(94, 'K'); A.on(113, 'c'); A.on(118, 'B');
  }),
  mons: { w: 'k4wolf', m: 'k5mask', p: 'k4slime' }, props: [['ftree3', 9, 29], ['ftree2', 50, 25], ['ftree1', 68, 25], ['ftree3', 145, 7]],
  legend: { 'L': kSp('L'), 'c': SAVE({ prop: 'campfire' }), 'C': CHEST('k5c1', 'hipotion', 2), 'K': CHEST('k5c2', 'hiether', 2), '1': kAsk(1), '2': kAsk(2), '3': kAsk(3), 'B': TRIG(() => k5Boss(), { w: 3, cond: () => !P.flags.k5won }) },
};
KBOWL.kpass = { el: 'fire', secs: 11, flag: 'k5never', talk: '차가운 화로다. 불을 맞히면 빛이 닿는 곳에 길이 드러난다.', bowls: [
  { x: 24, y: 30, plats: [[29, 32, 29], [35, 38, 28], [41, 44, 27]] }, { x: 69, y: 26, plats: [[74, 77, 24], [80, 83, 22]] }, { x: 82, y: 22, plats: [[86, 89, 20], [92, 95, 19]] }, { x: 104, y: 18, plats: [[101, 103, 14], [105, 107, 11]] }] };
const K5ASK = { 1: ['불은 누구의 것이지?', ['데워지는 사람의 것', '쥔 사람의 것'], ['…착한 대답이다. 착한 불은 늘 남의 손에 쓰이지.', '그래. 그런데 왜 너는, 네 불을 남이 정한 화로에 담아 두지?']],
  2: ['너를 지켜 준 사람이, 너에게 숨기는 것이 있다면?', ['기다린다', '묻는다'], ['몇 해를 기다렸지? 앞으로 몇 해를 더?', '물었더니, 뭐라고 하던가. 전쟁 이야기라고 하던가.']],
  3: ['세상이 너를 쓰고 버린다면, 그래도 구하겠나?', ['그래도 구한다', '모르겠다'], ['…오래 찾아다닌 보람이 있구나.', '솔직하군. 모르는 채로 올라오너라.']] };
function kAsk(n) { return NPC('k5ask' + n, 'whitemask', '흰 가면', async () => { const Q = K5ASK[n]; if (P.flags['k5a' + n]) return say('흰 가면', '위에서 기다리마.'); await say('흰 가면', Q[0]); const c = await choose(Q[1]); await say('카엘', Q[1][c] + (c || n !== 1 ? '.' : '이요.')); await say('흰 가면', Q[2][c]); P.flags['k5a' + n] = 1 + c; if (n === 1) await say('흰 가면', '어둠 속의 화로에 불을 던져라. 네 불이 닿는 동안에만, 길은 있다.'); }, { face: -1 }); }
ENEMIES.k5mask = { name: '흰 옷의 시험꾼', sp: k2White(BODY_K, [40, 70]), look: 'cultist', ai: 'walk', hp: 210, atk: 24, def: 7, spd: 60, exp: 34, gold: 0, fire: 1.05, aggro: 320, drop: [['ether', 0.1]], shot: { kind: 'ice', cd: 2.2, pw: 0.9, sp: 300, range: 320 } };
ENEMIES.k5duel = { name: '산길의 시험 상대', sp: k2White(2, [56, 100]), look: 'cultist', boss: 'k5duel', scale: 2, hp: 1900, atk: 25, def: 9, exp: 420, gold: 0, fire: 1 }; BOSS_EPI.k5duel = '얼굴이 셋, 숨은 하나';
ENEMIES.k5fake = { name: '비친 모습', sp: k2White(2, [56, 100]), look: 'cultist', ai: 'walk', hp: 1, atk: 18, def: 0, spd: 0, exp: 0, gold: 0, fire: 1, drop: [] };
const K5WALK = (m, dt) => { m.vy = Math.min(MAXFALL, m.vy + GRAV * dt); m.vx = 0; physStep(m, dt); m.face = Math.sign(heroCX() - m.x - m.w / 2) || m.face; };
BOSS.k5duel = {
  phases: [{ hp: 0.5, say: '산길의 시험 상대: 눈이 아니라, 불로 보아라.' }], gap: 0.9, init(m) { m.face = -1; }, move: K5WALK,
  pats: m => (m.phase ? ['tri', 'fan', 'step', 'tri', 'rise'] : ['fan', 'tri', 'rise', 'step']),
  async fan(m) { for (let k = 0; k < (m.phase ? 3 : 2); k++) { const x = m.x + m.w / 2, y = m.y + m.h * 0.4, a = aimAt(x, y); Snd.sfx('ishot'); for (let i = -2; i <= 2; i++) eshot(x, y, a + i * 0.18, 300, m, 0.9); if (!await bwA(m, 0.7)) return; } await bwA(m, 0.5); },
  async rise(m) { for (let i = 0; i < 4; i++) { spike(clamp(heroCX() + rnd(-40, 40), World.arena[0] + 30, World.arena[1] - 30), 56, 84, 0.75, m, 1.1, 'ice'); if (!await bwA(m, 0.4)) return; } await bwA(m, 0.9); },
  step: async m => BOSS.k2hunter.behind(m),
  async tri(m) { // three of him: only the real one breathes in the cold
    const [a, b] = World.arena, fy = World.arenaFloor, xs = [0.2, 0.5, 0.8].map(f => a + (b - a) * f), r = Math.floor(Math.random() * 3), hp0 = m.hp; if (!await teleport(m, xs[r], fy)) return;
    const fakes = xs.filter((_, i) => i !== r).map(x => { const o = spawnMon('k5fake', x, fy, { add: 1, respawn: false, spawnT: 0.3 }); o.noTouch = true; o.still = 1; return o; }); if (!m.saidTri) { m.saidTri = 1; World.shout = { text: '셋 중 하나만 숨을 쉰다', t: 0 }; }
    let caught = false; for (let i = 0; i < 26; i++) { emit(m.x + m.w / 2 + m.face * 22, m.y + m.h * 0.22, 2, { cols: ['#fffaf0', '#d4cede'], ang: m.face > 0 ? -0.3 : Math.PI + 0.3, spread: 0.3, smin: 20, smax: 50, size: 4, lmax: 0.7, layer: 1 }); if (!await bwA(m, 0.1)) break; if (hp0 - m.hp > m.max * 0.012) { caught = true; break; } }
    for (const o of fakes) if (o.alive) { o.alive = false; o.gone = 1; emit(o.x + o.w / 2, o.y + o.h / 2, 18, { cols: ICE, smin: 40, smax: 160, size: 5, lmax: 0.5, layer: 1 }); }
    if (!m.alive) return; if (caught) { m.groggy = BOSS_T.groggy; floatW(m.x + m.w / 2, m.y - 16, '찾았다!', '#ffe070', 24, 1); Snd.sfx('learn'); return; }
    floorBand(m, 0.9, 1.4, 'frost'); await bwA(m, 2);
  },
};
{ // a false one that is struck bursts
  const up = World.update;
  World.update = function (dt) { const r = up.call(this, dt); if (this.fight) for (const o of this.mons) if (o.id === 'k5fake') { o.vx = 0; if (!o.alive && !o.gone) { o.gone = 1; const b = this.fight.boss; if (b && b.alive) { Snd.sfx('ice'); for (let i = 0; i < 8; i++) eshot(o.x + o.w / 2, o.y + o.h * 0.4, i / 8 * Math.PI * 2, 210, b, 0.8); } } } return r; };
}
kChapter({ n: 5, title: '흰 가면', sub: '알아봐 주는 사람이 나타난 밤.', lv: 13, map: 'kt5',
  intro: () => narrate(['임명식이 끝나고 한 해.', '화로지기회에서는 답장이 오지 않았다. 카엘은 매일 밤 성화를 지켰고, 매일 아침 휘장을 닦았다.'], { col: '#d4cede' }),
  line: () => (P.flags.k5go ? (P.flags.k5won ? '…' : '흰 산길을 오르자. 화로에 불을 던지면 빛이 닿는 동안 길이 드러난다.') : P.flags.k5mask ? '사원 문을 나서자.' : '성화 옆에 편지가 와 있다.') });
async function k5Letter() {
  const f = P.flags; if (f.k5mask) return say('', '편지다. 「…인정할 수 없다.」 다시 읽어도 같은 글자다.');
  await say('', '「하르벤의 엘다에게. 서리골 출신의 임명은 인정할 수 없다. 휘장을 회수하여 반송할 것. — 화로지기회」'); await say('카엘', '…선생님은 이걸 왜 말 안 했지.'); Snd.sfx('door'); Snd.music('citadel');
  const m = kE('k5m', 'whitemask', '흰 가면', 2 * TS, World.hero.y + 64, 1); heroFace(-1); await npcWalk(m, heroCX() - 110, 60);
  await say('흰 가면', '좋은 불이다. 이 성화가, 한 사람 앞에서만 고개를 숙이는 것을 아나?'); await say('카엘', '누구세요. 밤에는 아무도 못 들어와요.'); await say('흰 가면', '아무도 너를 알아보지 못할 때부터, 너를 알아본 사람이지.');
  await say('흰 가면', '그들은 너를 몰라본다, 카엘. 견습이라 부르고, 서리골 아이라 부르지. 너는 세상을 구할 아이다.'); await say('카엘', '…왜 저를 그렇게 불러요?'); await say('흰 가면', '천 년 전부터 적혀 있었으니까. 믿으라고는 하지 않으마. 흰 산길로 오너라. 올라오면, 보여 주지.');
  await npcWalk(m, 2 * TS, 80); kDrop(m); f.k5mask = 1; saveGame(); await say('카엘', '…선생님께 말하고 갈까. …아니. 선생님도, 말 안 했잖아.');
}
async function k5Leave() { P.flags.k5go = 1; await kGo('kpass'); }
async function k5Boss() {
  const f = P.flags; if (f.k5won) return; heroFace(1); await say('산길의 시험 상대', '마지막이다. 나를 찾아보아라. 찾으면, 네 이름을 돌려주마.'); const r = await battle(['k5duel'], { x: 133 * TS, arena: [116 * TS, 140 * TS], music: 'boss' }); if (r !== 'win') return; f.k5won = 1; Snd.music('silence');
  const m = kE('k5m2', 'whitemask', '흰 가면', 146 * TS, World.hero.y + 64, -1); await npcWalk(m, heroCX() + 100, 60); heroFace(1);
  await say('흰 가면', '훌륭하다. 하르벤에서는 아무도 네 불이 어디까지 닿는지 묻지 않았지.'); await say('흰 가면', '읽어 보아라. 첫 화로지기 아르텐의 예언이다. 「눈과 불이 함께 내리는 밤, 서리골에서 한 아이가 난다. 그 아이가 끝나지 않는 겨울을 끝낼 것이다.」');
  await say('카엘', '…사원에 있는 책에는 「난다」가 아니라 「일어난다」였는데요.'); await say('', '가면이 아주 잠깐, 멈춘다.'); await say('흰 가면', '…옮겨 쓴 자의 실수겠지. 한 글자다.');
  await say('흰 가면', '눈과 불이 함께 내린 밤. 서리골. 너 말고 누가 있느냐.'); await say('카엘', '그 밤에… 불을 낸 사람이 누군지, 알아요?'); await say('흰 가면', '내 입으로 들으면 믿지 않을 거다. 돌아가 보아라, 서리골로. 재는 거짓말을 하지 않으니.');
  await npcWalk(m, 147 * TS, 70); kDrop(m); await say('카엘', '…세상을 구할 아이.'); await say('', '카엘은 그 말을 소리 내어 한 번 말해 보았다. 처음으로, 누가 불러 준 것 같았다.'); await kFinish(5);
}

// ---- 6 ----
MAPS.kv6 = Object.assign({}, MAPS.kv3, { name: '서리골 · 열 해가 지난 뒤', music: 'sad', lv: [16, 18], dark: () => (World.fight ? 0.5 : 0.34),
  rows: k2Rows(A => { A.on(110, 'L'); A.on(106, 'c'); A.on(9, '3'); A.on(47, '2'); A.on(80, '1'); A.on(34, 'T'); A.put(41, 22, 'C'); A.on(98, 'g'); A.on(90, 'm'); A.on(70, 'g'); A.on(62, 'm'); A.on(55, 'g'); A.on(24, 'm'); A.on(17, 'g'); }), mons: { g: 'k6shade', m: 'k6wolf' },
  legend: { 'L': kSp('L'), 'c': SAVE({ prop: 'campfire' }), 'C': CHEST('k6c1', 'hiether', 2), '1': k6Ember(1), '2': k6Ember(2), '3': k6Ember(3), 'T': TRIG(() => k6Truth(), { w: 2, cond: () => k6Got() === 3 && !P.flags.k6done }) } });
kFoe('k6shade', 'ghost', { name: '재의 그림자', sp: { key: 'pl_m_wraith', fps: 5, scale: 1, mode: 'pale' }, hp: 240, atk: 30, def: 6, exp: 44, ai: 'fly', spd: 70, shot: null }); kFoe('k6wolf', 'frostwolf', { name: '굶주린 서리 늑대', hp: 270, atk: 32, def: 9, exp: 44 });
const k6Got = () => [1, 2, 3].filter(i => P.flags['k6e' + i]).length;
function k6Ember(n) { return { e: { type: 'obj', id: 'k6em' + n, prop: 'brazier', r: 44, light: 110, fire: () => !P.flags['k6e' + n], fireY: 34, fireS: 0.8, talk: async () => (P.flags['k6e' + n] ? say('', '식은 재다. 이제 아무것도 보이지 않는다.') : k6Echo(n)) } }; }
async function k6Shadow(list) { const es = list.map(([look, name, dx, face], i) => kE('k6g' + i, look, name, heroCX() + dx, World.hero.y + 64, face)); Snd.sfx('warp'); for (const e of es) emit(e.x, e.y - 40, 24, { cols: ['#d4cede', '#82b6e2', '#9a90aa'], smin: 20, smax: 90, size: 5, lmax: 0.8, layer: 1 }); await wait(0.6); return es; }
async function k6Echo(n) {
  const f = P.flags; await say('', '열 해가 지났는데, 재 밑에 불씨가 하나 살아 있다. 카엘이 손을 대자 불씨가 손바닥으로 기어오른다.'); flash('#d4cede', 0.6);
  if (n === 1) { const es = await k6Shadow([['g_man', '대장장이', 90, 1], ['g_kid', '아이', 130, -1]]); await say('아버지의 그림자', '뒤로 가! 물로는 안 꺼진다! 이건… 이건 보통 불이 아니야!'); await say('카엘', '…아버지.'); await say('', '그림자는 카엘을 보지 못한다. 아이를 안고 불 속에서 나와, 다시 불 속으로 들어간다.'); kDrop(...es); }
  if (n === 2) { const es = await k6Shadow([['g_kid', '어린 카엘', 70, 1], ['g_elda', '손님', 120, -1]]); await say('손님의 그림자', '작게, 오래. 제일 추운 밤에 사람을 살리는 건, 안 꺼지는 불이야.'); await say('어린 카엘의 그림자', '네, 선생님!'); await say('카엘', '…그날 아침이다. 선생님이 우리 마을에 왔던.'); await say('카엘', '…왜 왔었지? 한 번도, 안 물어봤어.'); kDrop(...es); }
  if (n === 3) { const es = await k6Shadow([['g_mother', '어머니', 80, 1]]); await say('어머니의 그림자', '「눈이 오면 불을 지펴라, 아가야. 밤은 길고 바람은 차단다.」'); await say('', '카엘은 다음 줄을 기억하지 못한다. 어머니의 그림자는 거기서 노래를 멈추고, 문 쪽을 본다. 문밖이 하얗게 밝아진다.'); await say('카엘', '…저 불빛. 저 색을, 나는 알아.'); kDrop(...es); }
  f['k6e' + n] = 1; Snd.sfx('fire'); toast(`재 속의 불씨 ${k6Got()}/3`, '#ffd08a'); saveGame(); if (k6Got() === 3) await say('카엘', '세 개가 한 방향으로 기울어. …광장이다.');
}
async function k6Truth() {
  const f = P.flags; if (f.k6done) return; if (f.k6seen) return k6Fight(); heroFace(1); Snd.music('silence'); await say('', '세 불씨가 손바닥 위에서 하나로 합쳐진다. 광장이 그 밤으로 돌아간다.'); flash('#ffd08a', 0.8); shake(5);
  const [e] = await k6Shadow([['g_elda', '화로지기', 150, 1]]); await say('', '광장 한가운데에 젊은 화로지기가 서 있다. 한 손에 두루마리를, 한 손에 지팡이를 들고. 울고 있다.'); Snd.sfx('fire'); flash('#ffa630', 0.7);
  for (let i = 0; i < 50; i++) { emit(e.x, e.y - 60, 6, { cols: FIRE, ang: -Math.PI / 2, spread: 0.9, smin: 80, smax: 320, size: 6, lmax: 1, layer: 1 }); await frame(); }
  await say('', '지팡이 끝에서 불이 인다. 그 불의 빛깔을 카엘은 안다. 매일 아침, 난로에서 보던 빛깔이다.'); await say('카엘', '…….'); await say('카엘', '…선생님.'); kDrop(e);
  const m = kE('k6m', 'whitemask', '흰 가면', heroCX() + 170, World.hero.y + 64, -1); emit(m.x, m.y - 40, 24, { cols: ICE, smin: 30, smax: 120, layer: 1 }); await say('흰 가면', '재는 거짓말을 하지 않는다고 했지.'); await say('카엘', '왜요. 선생님이 왜… 누가, 누가 시킨 거예요? 두루마리를 들고 있었어요!');
  await say('', '눈밭에 타다 만 두루마리 조각이 있다. 흰 가면이 한 걸음 옮겨, 그 위에 발을 올린다.'); await say('흰 가면', '글쎄. 나는 불을 쥔 손만 보았다.'); await say('흰 가면', '열 해 동안 한 지붕 아래 살면서, 그 사람은 한 번도 말하지 않았나?'); await say('카엘', '그만…!');
  f.k6seen = 1; saveGame(); Snd.sfx('bigboom'); shake(14); flash('#ff7a1a', 1); for (let i = 0; i < 40; i++) { emit(heroCX(), World.hero.y + 30, 8, { cols: FIRE, smin: 100, smax: 420, size: 7, lmax: 0.9, layer: 1 }); await frame(); } kDrop(m);
  await say('', '카엘의 불이 터져 나온다. 불빛이 커지자, 무너진 집들의 그림자가 일어선다.'); await k6Fight();
}
async function k6Fight() {
  const f = P.flags, r = await battle(['k6night'], { x: 48 * TS, arena: [30 * TS, 54 * TS], music: 'boss' }); if (r !== 'win') return; Snd.music('sad');
  await say('', '그림자가 걷힌다. 카엘은 이긴 것이 아니다. 불을 껐을 뿐이다.'); await say('', '눈밭이 까맣게 타 있다. 카엘이 태운 것이다. 그 밤과 똑같은 모양으로.'); await say('카엘', '…나도, 똑같이 할 수 있구나.');
  await say('', '카엘은 손을 눈 속에 넣었다. 차가웠다. 처음으로, 그게 마음이 놓였다.'); await say('카엘', '…물어봐야 해. 선생님한테.'); f.k6fear = 1; await kFinish(6);
}
ENEMIES.k6night = { name: '그 밤의 그림자들', sp: { key: 'pl_m_wraith', fps: 5, scale: 3, mode: 'pale' }, boss: 'k6night', scale: 3, hp: 3100, atk: 35, def: 10, exp: 560, gold: 0, fire: 1 }; BOSS_EPI.k6night = '불이 셀수록 커지는 것';
BOSS.k6night = {
  phases: [{ hp: 0.5, say: '그림자들: 뜨겁다… 뜨겁다…! 불을 꺼 다오…!' }], gap: 0.9,
  init(m) { m.fly = true; m.ghost = true; m.grow = 0.2; m.lull = 0; World.shout = { text: '불이 세지면 그림자도 커진다. 손을 멈추면 줄어든다', t: 0 }; },
  move(m, dt) { m.face = Math.sign(heroCX() - m.x - m.w / 2) || m.face; m.lull += dt; if (m.lull > 0.9) m.grow = Math.max(0, m.grow - 0.4 * dt); const ty = World.arenaFloor - 40 - m.h; m.y += (ty - m.y) * Math.min(1, dt * 1.5); m.x = clamp(m.x + m.face * 26 * dt, World.arena[0] + 10, World.arena[1] - m.w - 10); },
  pats: m => (m.phase ? ['wail', 'hands', 'drift', 'fall', 'hands'] : ['hands', 'wail', 'drift']),
  async hands(m) { const n = 3 + Math.round(m.grow * 4); for (let i = 0; i < n; i++) { spike(clamp(heroCX() + (i % 2 ? 70 : 0) * (i % 4 > 1 ? 1 : -1), World.arena[0] + 30, World.arena[1] - 30), 50, 80, 0.75, m, 1, 'root'); if (!await bwA(m, 0.28)) return; } await bwA(m, 0.9); },
  async wail(m) { const n = 8 + Math.round(m.grow * 8); for (let k = 0; k < 2; k++) { const x = m.x + m.w / 2, y = m.y + m.h / 2; Snd.sfx('warp'); for (let i = 0; i < n; i++) eshot(x, y, i / n * Math.PI * 2 + k * 0.25, 170, m, 0.9, 'spore'); if (!await bwA(m, 0.9)) return; } await bwA(m, 0.5); },
  async drift(m) { const d = Math.sign(heroCX() - m.x - m.w / 2) || 1, [a, b] = World.arena, x = clamp(heroCX() + d * 150, a + 60, b - 60); warn(Math.min(m.x, x), World.arenaFloor - 120, Math.abs(x - m.x) + m.w, 120, 0.7, null); if (!await bwA(m, 0.7)) return; Snd.sfx('dash'); for (let i = 0; i < 14; i++) { m.x += (x - m.w / 2 - m.x) * 0.22; if (!await bwA(m, 0.03)) return; } await bwA(m, 0.8); },
  async fall(m) { for (let i = 0; i < 9; i++) { icicle(rnd(World.arena[0] + 20, World.arena[1] - 20), m, 0.7, 1, 'firedrop'); if (!await bwA(m, 0.16)) return; } await bwA(m, 0.7); },
};
{
  const dm = dmgMon; dmgMon = function (m, o) { if (m && m.id === 'k6night' && m.alive && !o.dot) { const k = clamp(1.45 - m.grow * 1.15, 0.3, 1.45); m.lull = 0; m.grow = Math.min(1, m.grow + 0.07); o = Object.assign({}, o, { pw: (o.pw || 0) * k, fixed: o.fixed && o.fixed < 9999 ? o.fixed * k : o.fixed }); } return dm.call(this, m, o, ...[...arguments].slice(2)); };
  const fx = fxDraw; fxDraw = function (cx, cy, back) { const m = World.fight && World.fight.boss; if (back && m && m.id === 'k6night' && m.alive) { const x = R2(m.x + m.w / 2 - cx), y = R2(m.y + m.h / 2 - cy), r = R2(44 + m.grow * 90); ctx.globalAlpha = 0.5; pxDisc(x, y, r, '#0d0a14'); ctx.globalAlpha = 0.75; pxDisc(x, y, R2(r * 0.7), '#1e1830'); ctx.globalAlpha = 1; } fx(cx, cy, back); };
}
kChapter({ n: 6, title: '돌아간 서리골', sub: '재는 거짓말을 하지 않는다.', lv: 16, map: 'kv6', face: -1,
  intro: () => { kWear('staff2'); return narrate(['카엘은 엘다에게 말하지 않고 하르벤을 나왔다.', '북쪽 고개를 넘는 데 나흘이 걸렸다. 열 해 전에는 엘다의 등에 업혀 넘은 길이었다.', '서리골에는 아직도 재 냄새가 났다.'], { col: '#c4e8ff' }); },
  line: () => (P.flags.k6seen ? '그 밤의 그림자들을 가라앉히자. 불이 셀수록 커진다.' : k6Got() === 3 ? '광장으로 가자. 세 불씨가 그쪽으로 기운다.' : `재 속에 남은 불씨를 찾아보자. (${k6Got()}/3)`),
  begin: async () => { await say('카엘', '…다녀왔습니다.'); await say('', '아무도 대답하지 않는다. 눈이 온다.'); } });
