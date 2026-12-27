// ===================== KAEL, PART 1, CHAPTER 3 「하르벤의 견습」 and CHAPTER 4 「가장 어린 화로지기」 =====================
HORDE_OFF.push('kh3', 'kt3', 'ktrial', 'kh4', 'kpl4', 'kt4'); BIGP_OFF.push('kh3', 'kt3', 'ktrial', 'kh4', 'kt4');
const KH_PROPS = MAPS.village.props;
// ---- 3 ----
const k3Got = () => ['Salt', 'Carrot', 'Bone'].filter(k => P.flags['k3' + k]).length;
const k3Give = (key, item, name, lines) => async () => { const f = P.flags; if (!f.k3soup) return say(name, lines[0]); if (f['k3' + key]) return say(name, lines[1]); for (const [w, t] of lines[2]) await say(w, t); f['k3' + key] = 1; Snd.sfx('item'); toast(`${item} (${k3Got()}/3)`, UI.accent); };
MAPS.kh3 = {
  name: '하르벤 · 열 해 전', theme: 'town', bg: 'town', safe: 1, music: 'village', weather: () => 'snow', noDecor: 1,
  rows: kRows('village', A => { A.put(8, 10, 'L'); A.put(5, 10, 'h'); A.put(13, 10, 'E'); A.put(23, 10, 't'); A.put(33, 10, 'b'); A.put(41, 10, 'N'); A.put(59, 10, 'S'); A.put(73, 10, 'B'); A.put(29, 10, 'c'); A.put(82, 10, 'g'); }),
  props: KH_PROPS,
  legend: {
    'L': kSp('L'), 'c': SAVE({ prop: 'campfire' }),
    'h': OBJ(null, async () => say('', '엘다의 집이다. 문 옆에 작은 장화가 하나 놓여 있다. 카엘 것이다.'), { r: 40 }),
    'E': NPC('k3elda', 'elda', '엘다', async () => k3Elda(), { face: 1 }),
    'N': NPC('k3inn', 'inn', '젊은 보리', k3Give('Carrot', '당근', '젊은 보리', ['어, 엘다님네 꼬마. 오늘도 혼자 사원 가니?', '당근은 큼직하게 썰라고 전해 드려라. 잘게 썰면 맛이 도망가.', [['젊은 보리', '당근? 있지. …그런데 꼬마야. 너는 왜 맨날 우리 가게 벽난로 앞에서 안 떠나니?'], ['카엘', '불이 심심해해요. 오늘은 장작이 축축하대요.'], ['젊은 보리', '…허. 진짜네. 이거 젖었잖아. 너, 당근 값은 됐다. 장작 봐 준 값이야.']]]), { face: -1 }),
    'S': NPC('k3shop', 'shop', '한스', k3Give('Salt', '소금', '한스', ['서리골 아이라며? 우리 가게 물건은 얼리지 마라. …농담이야. 얼굴 펴.', '소금은 조금만 넣어라. 비싸서 그러는 게 아니라, 진짜로.', [['한스', '소금? 엘다님 수프에 들어가는 거지? 그분 수프는 솔직히… 음.'], ['카엘', '맛없어요. 근데 매일 끓여 줘요.'], ['한스', '…그래. 그게 중요한 거지. 한 줌 더 가져가라.']]]), { face: -1 }),
    'B': NPC('k3bram', 'bram', '문지기 브람', k3Give('Bone', '국물 뼈', '문지기 브람', ['멈춰라! …아, 너구나. 마을 밖은 안 된다. 요새 서리가 이상해.', '뼈는 오래 고아야 한다. 오래 고으면, 뭐든 우러나는 법이지.', [['문지기 브람', '서리골 아이구나. …나는 그 겨울에 북쪽 문을 지켰다.'], ['카엘', '…그날 불을 봤어요?'], ['문지기 브람', '봤다. 산 너머가 붉더구나. 문을 열고 달려갔어야 했는데, 명령이 없다고 안 갔다. …이 뼈 가져가라. 국물이 진할 거다.']]]), { face: -1 }),
    'b': NPC('k3tom', 'boy', '꼬마 톰', async () => say('꼬마 톰', P.flags.k3soup ? '엘다님 수프? 나 그거 먹고 사흘 앓았어.' : '너 손에서 불 나온다며! 보여 줘, 보여 줘! …안 보여 줘? 치.'), { w: 1 }),
    't': DOOR('kt3', 'L', { r: 50, lock: () => !!P.flags.k3ate, locked: async () => say('카엘', '사원은 저녁 먹고 가기로 했어. 선생님이랑.') }),
    'g': SIGN('하르벤 마을 — 성화가 지키는 화로지기의 마을'),
  },
};
MAPS.kt3 = {
  name: '성화의 사원 · 열 해 전', theme: 'temple', bg: 'temple', safe: 1, music: 'village', noDecor: 1,
  rows: kRows('temple', A => { A.put(4, 11, 'L'); A.put(2, 11, 'D'); A.put(14, 11, 'A'); A.put(19, 11, 'E'); A.put(22, 11, 'X'); }),
  props: MAPS.temple.props,
  legend: { 'L': kSp('L'), 'D': DOOR('kh3', 't', { r: 40 }),
    'A': { e: { type: 'obj', id: 'k3altar', prop: 'altar', fire: () => true, fireY: 40, fireS: 2, light: 160, talk: async () => say('', '성화다. 카엘이 다가서자 불꽃이 살짝 허리를 굽힌다.') } },
    'E': NPC('k3eldaT', 'elda', '엘다', async () => say('엘다', P.flags.k3trial ? '아래에서 다섯 화로를 한꺼번에 켜 보렴. 하나라도 꺼지면 처음부터란다.' : '준비됐니? 그럼 오른쪽 계단으로.'), { face: -1, cond: () => !P.flags.k3done }),
    'X': DOOR('ktrial', 'L', { sp: 'X', r: 44, lock: () => !!P.flags.k3trial, locked: async () => k3Hall() }) },
};
MAPS.ktrial = {
  name: '성화의 사원 · 다섯 화로의 방', theme: 'temple', bg: 'temple', music: 'temple', noDecor: 1, noSwarm: 1, lv: [6, 8], dark: () => 0.35, darkCol: '10,8,20',
  rows: level(104, 34, A => {
    A.fill(0, 0, 103, 33, '#'); A.fill(2, 4, 61, 29, '.'); A.fill(62, 24, 66, 29, '.'); A.fill(67, 14, 101, 29, '.'); // the climbing hall, a passage, the guardian's room
    A.fill(18, 26, 24, 29, '#'); A.fill(36, 22, 42, 29, '#'); A.fill(2, 16, 8, 17, '#'); A.fill(54, 15, 61, 16, '#');
    A.plat(10, 14, 26); A.plat(12, 16, 22); A.plat(27, 32, 26); A.plat(28, 33, 19); A.plat(20, 25, 19); A.plat(11, 15, 18); A.plat(45, 50, 25); A.plat(54, 58, 26); /* the step out of the right-hand floor: 25 is one row too high to jump to, and the door is shut until the bowls burn (2026-12-27) */ A.plat(48, 52, 21); A.plat(44, 51, 17); A.plat(36, 41, 14); A.plat(27, 33, 11); A.plat(16, 21, 13); A.plat(76, 80, 25); A.plat(88, 92, 25);
    A.put(4, 29, 'L'); A.put(7, 29, 'c'); A.put(10, 29, '!'); A.put(30, 29, 'g'); A.put(48, 29, 'g'); A.put(39, 21, 'g'); A.put(30, 18, 'm'); A.put(49, 16, 'm'); A.put(28, 10, 'm'); A.put(4, 15, 'C'); A.put(58, 14, 'g'); A.put(81, 29, 'B'); A.put(98, 29, 'X');
  }),
  mons: { g: 'k3ash', m: 'k3wisp' }, props: [['column', 6, 29], ['column', 34, 29], ['column', 54, 29], ['column', 72, 29], ['column', 96, 29], ['banner', 84, 29]],
  legend: { 'L': kSp('L'), 'c': SAVE({ prop: 'campfire' }), '!': SIGN('다섯 화로가 함께 타는 동안에만 문이 열린다. 불은 서두르되, 꺼뜨리지 말 것.'), 'C': CHEST('k3c1', 'ether', 3),
    'B': TRIG(() => k3Boss(), { w: 3, cond: () => !P.flags.k3won }), 'X': OBJ(null, async () => say('', '석상이 서 있던 자리다. 발밑에 글이 있다. 「지키는 불은 스스로 식을 줄 안다.」'), { r: 50 }) },
};
KBOWL.ktrial = { el: 'fire', secs: 26, flag: 'k3bowls', bowls: [{ x: 21, y: 26 }, { x: 39, y: 22 }, { x: 57, y: 15 }, { x: 39, y: 14 }, { x: 6, y: 16 }], talk: '꺼진 화로다. 다섯이 함께 타야 한다.',
  all: async () => { toast('다섯 화로가 함께 탄다!', '#ffd08a'); k3Gate(true); await say('', '동쪽에서 돌문이 끌리는 소리가 난다.'); } };
function k3Gate(open) { for (let y = 24; y < 30; y++) for (let x = 63; x < 65; x++) World.grid[y][x] = open ? '.' : '#'; }
{ const ld = World.load; World.load = function () { const r = ld.apply(this, arguments); if (this.id === 'ktrial' && !P.flags.k3bowls) k3Gate(false); return r; }; }
kFoe('k3ash', 'tombskel', { name: '재투성이 파수병', hp: 95, atk: 13, def: 4, exp: 16, ai: 'walk', spd: 45, shot: null, fire: 0.9 });
kFoe('k3wisp', 'tombwisp', { name: '심지 도깨비불', hp: 60, atk: 12, def: 2, exp: 12, fire: 1 });
ENEMIES.k3statue = Object.assign({}, ENEMIES.forgekeeper, { name: '사원을 지키는 불 석상', boss: 'k3statue', hp: 1050, atk: 15, def: 6, exp: 190, gold: 0, fire: 1 }); NEW_LOOK.k3statue = NEW_LOOK.forgekeeper; BOSS_EPI.k3statue = '식을 줄 모르는 문지기';
const KFIREC = ['#fffaf0', '#ffe070', '#ffa630', '#ef6a3a'];
BOSS.k3statue = Object.assign({}, BOSS.crystal, { phases: [{ hp: 0.55, say: '석상의 가슴이 하얗게 달아오른다. 불을 먹고 있다!' }],
  pats: m => m.hot ? ['stomp', 'rain', 'laser'] : ['kindle', 'stomp', 'laser', 'rain'],
  async kindle(m) { // glowing: fire barely hurts it. Take in the three lights it leaks and it goes cold
    m.shake = 0.8; Snd.sfx('fire'); emit(m.x + m.w / 2, m.y + m.h / 2, 40, { cols: FIRE, smin: 60, smax: 200, size: 6, lmax: 0.8, layer: 1 }); if (!await bwA(m, 0.8)) return;
    m.hot = 1; if (!m.saidHot) { m.saidHot = 1; World.shout = { text: '석상이 달아올랐다! 떠다니는 불씨 셋을 거두자', t: 0 }; } kOrbs(m, 3, KFIREC, { secs: 13, all: b => { b.hot = 0; b.groggy = BOSS_T.groggy; floatW(b.x + b.w / 2, b.y - 16, '식었다!', '#c4e8ff', 24, 1); Snd.sfx('ice'); } }); setTimeoutW(13, () => { m.hot = 0; }); await bwA(m, 0.6);
  } });
{ const dm = dmgMon; dmgMon = function (m, o) { if (m && m.hot && o.el === 'fire' && !(m.groggy > 0)) { if (Math.random() < 0.3) floatW(m.x + m.w / 2, m.y - 8, '불을 먹는다', '#ffa630', 16); return dm.call(this, m, Object.assign({}, o, { pw: (o.pw || 0) * 0.3, fixed: o.fixed ? o.fixed * 0.3 : o.fixed })); } return dm.apply(this, arguments); }; }
kChapter({ n: 3, title: '하르벤의 견습', sub: '화로지기의 집에서 자란 날들.', lv: 6, map: 'kh3',
  intro: () => narrate(['하르벤에서 맞은 첫 겨울, 카엘은 말을 거의 하지 않았다.', '둘째 겨울, 카엘은 엘다의 수프가 맛없다고 말했다. 엘다는 울다가 웃었다.', '셋째 겨울. 카엘은 열두 살이 되었다.'], { col: '#ffe0b0' }),
  line: () => { const f = P.flags; return f.k3bowls ? '열린 문 너머로 가자.' : f.k3trial ? '다섯 화로의 방에서 화로 다섯을 한꺼번에 켜자. 하나를 켜면 26초 동안 탄다.' : f.k3ate ? '사원 안쪽에서 엘다의 시험을 받자.' : k3Got() === 3 ? '재료를 엘다에게 갖다주자.' : f.k3soup ? `수프 재료를 모으자. 여관의 당근, 잡화점의 소금, 문지기의 뼈. (${k3Got()}/3)` : '엘다와 이야기하자.'; },
  begin: async () => { await say('엘다', '카엘! 생일 아침에 어딜 가려고. 이리 와 보렴.'); } });
async function k3Elda() {
  const f = P.flags;
  if (f.k3done) return say('엘다', '손 시리면 들어와. 불은 켜 두마.');
  if (!f.k3soup) {
    await say('엘다', '오늘은 특별한 수프를 끓일 거야. 열두 살 수프.'); await say('카엘', '…어제 것도 특별하다고 했잖아요.'); await say('엘다', '어제 건 연습이었고. 재료 셋만 얻어다 주겠니? 당근, 소금, 국물 뼈.');
    await say('엘다', '사람들이 네 얼굴을 좀 봐야지. 집에만 있으면 다들 네가 얼음으로 된 줄 알아.'); f.k3soup = 1; saveGame(); return;
  }
  if (!f.k3ate) {
    if (k3Got() < 3) return say('엘다', `서두르지 않아도 돼. ${3 - k3Got()}가지만 더.`);
    await fadeTo(1, 0.6); await narrate(['그날 수프는 짰고, 당근은 덜 익었고, 뼈는 너무 컸다.', '카엘은 세 그릇을 먹었다.', '떠돌이 화가가 한 장 그려 주었다. 젊은 화로지기와 흰 머리 소년이 함께 웃고 있다.', '엘다는 뒷면에 적었다. 「카엘, 열두 살 생일」.'], { col: '#ffe0b0' }); await fadeTo(0, 0.8);
    await say('카엘', '선생님. 우리 어머니 수프에는 눈이 들어갔어요. 깨끗한 눈을 한 숟갈 넣으면, 안 뜨거워서 바로 먹을 수 있거든요.'); await say('', '엘다의 숟가락이 멈춘다.'); await say('엘다', '…그랬구나. 내일부터는, 우리도 그렇게 하자.');
    await say('엘다', '자, 배부르지? 오늘은 사원에 가자. 견습 화로지기 시험을 볼 나이야.'); f.k3ate = 1; saveGame(); return;
  }
  return say('엘다', '사원은 마을 한가운데 큰 집이야. 먼저 가 있으렴, 금방 따라가마.');
}
async function k3Hall() {
  const f = P.flags; await say('엘다', '이 아래에 화로가 다섯 있단다. 한꺼번에 타게 해야 문이 열려. 급하게 큰불을 지르면 금세 꺼지지.'); await say('카엘', '작게, 오래. 알아요.');
  await say('엘다', '…그래. 너는 이미 아는구나. 문 너머에는 석상이 있어. 너무 오래 달아올라서, 이제 식는 법을 잊어버린 문지기란다.'); await say('엘다', '이걸 가져가렴. 내가 견습 때 쓰던 지팡이야.');
  kWear('staff1'); Snd.sfx('item'); toast('참나무 지팡이를 들었다', UI.accent); f.k3trial = 1; saveGame(); await kGo('ktrial');
}
async function k3Boss() {
  const f = P.flags; if (f.k3won) return; heroFace(1); Snd.music('silence'); await say('', '석상의 눈에 불이 켜진다. 가슴 한가운데가 벌겋게 달아올라, 돌이 녹아 흐른다.'); await say('사원을 지키는 불 석상', '지…킨…다. 모…두. 태워…서라도.');
  await say('카엘', '지키는 거랑 태우는 건 달라. 내가 식혀 줄게.');
  const r = await battle(['k3statue'], { x: 95 * TS, arena: [78 * TS, 101 * TS], music: 'boss' }); if (r !== 'win') return; f.k3won = 1; Snd.music('sad');
  await say('', '석상이 무릎을 꿇는다. 가슴의 불이 붉은빛에서 노란빛으로, 촛불만 하게 잦아든다.'); await say('사원을 지키는 불 석상', '…아. …따뜻…하다.'); await k3End();
}
async function k3End() {
  await kGo('kt3', 1); const e = ev('k3eldaT'); await heroWalk(e.x - 60, 110); heroFace(1);
  await say('엘다', '봤다. 문틈으로 다 봤어. …석상을 부수지 않고 재웠구나. 나는 그걸 부쉈는데. 스무 살 때.'); await say('카엘', '선생님도 부순 게 있어요?'); await say('', '엘다가 성화를 본다. 오래.');
  await say('엘다', '…있지. 아주 많이.'); await say('카엘', '선생님. 나 크면 찾을 거예요. 우리 마을에 불 지른 사람.'); await say('엘다', '찾아서… 어떻게 하려고.');
  await say('카엘', '물어볼 거예요. 왜 그랬냐고. 그 사람도 불을 쥐는 사람일 거잖아요. 그럼 알 텐데. 안 태울 수도 있다는 거.'); await say('', '엘다가 입을 연다. 닫는다. 성화가 한 번 크게 흔들린다.');
  await say('엘다', '…늦었다. 자러 가자, 카엘.'); await kFinish(3);
}

// ---- 4 ----
MAPS.kpl4 = {
  name: '엠버 평원 · 서리가 내려온 날', theme: 'snow', bg: 'plains', music: 'battle', weather: () => 'blizzard', noSwarm: 1, lv: [9, 11],
  rows: level(150, 26, A => {
    A.ground(0, 34, 19); A.ground(35, 46, 17); A.ground(47, 72, 15); A.ground(73, 80, 17); A.ground(81, 108, 19); A.ground(109, 114, 17); A.ground(115, 149, 16); A.fill(147, 0, 149, 15, '#');
    A.plat(16, 20, 15); A.plat(26, 30, 15); A.plat(52, 56, 11); A.plat(64, 68, 11); A.plat(86, 90, 15); A.plat(98, 102, 15); A.plat(92, 96, 11); A.plat(124, 128, 12); A.plat(136, 140, 12);
    A.on(3, 'L'); A.on(6, 'c'); A.on(12, 'E'); A.on(23, '1'); A.on(60, '2'); A.on(94, '3'); A.on(40, 'w'); A.on(44, 'w'); A.on(76, 's'); A.on(106, 's'); A.on(111, 'w'); A.on(117, 'c'); A.on(122, 'B'); A.put(94, 10, 'C'); A.on(32, 's'); A.on(80, 'w');
  }),
  mons: { w: 'k4wolf', s: 'k4slime' }, props: [['prop_plain_fence', 9, 18], ['wagon', 28, 18], ['house_c', 62, 14], ['wagon', 101, 18]].filter(p => p[0] !== 'prop_plain_fence'),
  legend: { 'L': kSp('L'), 'c': SAVE({ prop: 'campfire' }), 'C': CHEST('k4c1', 'hipotion', 2), 'E': NPC('k4elda', 'elda', '엘다', async () => say('엘다', '봉화 셋이 다 타면 서리가 더는 못 내려온다. 나는 여기서 사람들을 데우고 있으마. 불은 마을 사람들 것이야, 카엘. 네 것이 아니라.'), { face: 1 }),
    '1': kBeacon(1), '2': kBeacon(2), '3': kBeacon(3), 'B': TRIG(() => k4Boss(), { w: 3, cond: () => !P.flags.k4won && k4Lit() === 3 }) },
};
const k4Lit = () => [1, 2, 3].filter(i => P.flags['k4b' + i]).length;
function kBeacon(n) { return { e: { type: 'obj', id: 'k4bea' + n, prop: 'brazier', fire: () => !!P.flags['k4b' + n] || (KBEA.n === n && KBEA.hp > 0), fireY: 40, fireS: 1.9, light: 200, r: 50, talk: async () => (P.flags['k4b' + n] ? say('', '봉화가 힘차게 탄다. 둘레에는 서리가 앉지 못한다.') : k4Defend(n)) } }; }
const KBEA = { n: 0, hp: 0, x: 0, y: 0, out: 0 }; // the beacon being guarded
const K4WAVES = { 1: [['k4slime', 'k4slime', 'k4wolf'], ['k4wolf', 'k4wolf', 'k4slime']], 2: [['k4wolf', 'k4wisp', 'k4wolf'], ['k4wisp', 'k4wolf', 'k4wisp', 'k4slime']], 3: [['k4wolf', 'k4slime', 'k4wisp', 'k4wolf'], ['k4yeti', 'k4wisp', 'k4wisp'], ['k4yeti', 'k4wolf', 'k4wolf']] };
async function k4Defend(n) {
  const f = P.flags, e = ev('k4bea' + n), h = World.hero; await say('', '꺼진 봉화다. 불을 붙이면 온 평원의 서리 짐승이 몰려올 것이다.'); if (await choose(['불을 붙인다', '아직'], { cancel: 1 })) return;
  Object.assign(KBEA, { n, hp: 100, x: e.x, y: e.y, out: 0 }); Snd.sfx('fire'); emit(e.x, e.y - 50, 40, { cols: FIRE, ang: -Math.PI / 2, spread: 0.8, smin: 60, smax: 240, size: 6, lmax: 0.8, layer: 1 }); if (!f.k4tip) { f.k4tip = 1; toast('봉화 곁의 적이 불을 갉아먹는다. 꺼지면 불을 맞혀 다시 켜자', '#ffd08a'); }
  for (const w of K4WAVES[n]) { // half from each side, all of them after the fire
    const list = w.map((id, i) => { const x = clamp(e.x + (i % 2 ? 1 : -1) * (330 + i * 40), 40, World.w * TS - 140); const m = spawnMon(id, x, floorY(x, e.y - 90), { respawn: false, angry: 30, spawnT: 0.6, inFight: 1 }); m.beacon = 1; return m; });
    World.zone = [e.x - 900, e.x + 900]; World.zoneL = list; const r = await fight(list, { music: 'battle' }); World.zone = null; if (r !== 'win') { KBEA.n = 0; return; }
  }
  f['k4b' + n] = 1; const clean = !KBEA.out; KBEA.n = 0; Snd.sfx('learn'); flash('#ffd08a', 0.5); gainExpW(clean ? 60 : 35); toast(clean ? `봉화 ${k4Lit()}/3 — 한 번도 꺼뜨리지 않았다!` : `봉화 ${k4Lit()}/3`, '#ffd08a'); h.inv = 1; saveGame(); if (k4Lit() === 3) await say('카엘', '셋 다 탄다. …동쪽에서 뭐가 온다. 큰 거다.');
}
{
  const up = World.update;
  World.update = function (dt) {
    const r = up.call(this, dt); if (this.id !== 'kpl4' || !KBEA.n || !this.fight) return r; const B = KBEA; let near = 0;
    for (const m of this.mons) { if (!m.alive || !m.beacon) continue; const d = B.x - m.x - m.w / 2; if (Math.abs(d) < 90 && Math.abs(B.y - m.y - m.h) < 110) near++; else if (Math.abs(heroCX() - m.x - m.w / 2) > 130 && !m.stun && !m.fly && m.onGround) { m.x += Math.sign(d) * 36 * dt; m.face = Math.sign(d); } }
    if (B.hp > 0) { B.hp = Math.min(100, B.hp + (near ? -near * 7 : 3) * dt); if (B.hp <= 0) { B.hp = 0; B.out++; Snd.sfx('ice'); toast('봉화가 꺼졌다! 불을 맞혀 다시 켜자', '#82b6e2'); } }
    else if (this.hits.some(o => !o.dead && o.el === 'fire' && Math.abs(o.x - B.x) < 40 && Math.abs(o.y - B.y + 34) < 54)) { B.hp = 45; Snd.sfx('fire'); emit(B.x, B.y - 50, 26, { cols: FIRE, ang: -Math.PI / 2, spread: 0.8, smin: 60, smax: 200, size: 5, lmax: 0.7, layer: 1 }); }
    return r;
  };
  const fx = fxDraw;
  fxDraw = function (cx, cy, back) { fx(cx, cy, back); if (back || World.id !== 'kpl4' || !KBEA.n) return; const x = R2(KBEA.x - cx - 40), y = R2(KBEA.y - cy - 104); ctx.fillStyle = UI.ink; ctx.fillRect(x - 2, y - 2, 84, 10); ctx.fillStyle = KBEA.hp > 35 ? '#ffa630' : '#c63a34'; ctx.fillRect(x, y, R2(80 * KBEA.hp / 100), 6); };
}
kFoe('k4wolf', 'frostwolf', { name: '서리 늑대', hp: 150, atk: 20, def: 6, exp: 24 }); kFoe('k4slime', 'iceslime', { name: '서리 거미', hp: 160, atk: 18, def: 7, exp: 24 }); kFoe('k4wisp', 'wisp', { name: '얼음 정령', hp: 120, atk: 18, def: 4, exp: 24 }); kFoe('k4yeti', 'yeti', { name: '서리 마귀', hp: 330, atk: 26, def: 9, exp: 44 });
ENEMIES.k4beast = Object.assign({}, ENEMIES.yeti, { name: '평원을 덮친 서리 마왕귀', sp: { key: 'pl_m_frostfiend', atk: 'pl_m_frostfiend_atk', fps: 6, scale: 3 }, boss: 'k4beast', scale: 3, hp: 1900, atk: 25, def: 9, exp: 340, gold: 0, fire: 1.2, drop: [] }); BOSS_EPI.k4beast = '눈보라를 등에 진 것';
BOSS.k4beast = Object.assign({}, BOSS.giant, { phases: [{ hp: 0.45, say: '서리 마왕귀가 눈보라를 들이마신다!' }] });
MAPS.kh4 = Object.assign({}, MAPS.kh3, { name: '하르벤 · 다섯 해 뒤', rows: kRows('village', A => { A.put(66, 10, 'L'); A.put(23, 10, 't'); A.put(60, 10, 'S'); A.put(46, 10, 'N'); A.put(34, 10, 'b'); A.put(73, 10, 'B'); A.put(56, 10, 'c'); }),
  legend: { 'L': kSp('L'), 'c': SAVE({ prop: 'campfire' }), 't': DOOR('kt4', 'L', { r: 50 }),
    'S': NPC('k4shop', 'shop', '한스', async () => say('한스', '카엘! 네 불 덕에 가게가 안 얼었다. 사람들이 다 사원에서 기다린다.'), { face: 1 }), 'N': NPC('k4inn', 'inn', '보리', async () => say('보리', '오늘은 공짜다! 평생은 아니고, 오늘만!'), { face: 1 }),
    'b': NPC('k4tom', 'hunter', '톰', async () => say('톰', '화로지기 카엘! …이제 이렇게 불러야 하나? 어색하네.'), { face: 1 }), 'B': NPC('k4bram', 'bram', '문지기 브람', async () => say('문지기 브람', '이번에는 문을 열고 나갔다. 네가 앞에 서 있어서, 나갈 수 있었지.'), { face: -1 }) } });
MAPS.kt4 = Object.assign({}, MAPS.kt3, { name: '성화의 사원 · 임명식', rows: kRows('temple', A => { A.put(3, 11, 'L'); A.put(14, 11, 'A'); A.put(17, 11, 'E'); A.put(8, 11, 'T'); }), legend: { 'L': kSp('L'), 'A': MAPS.kt3.legend.A, 'E': NPC('k4eldaT', 'elda', '엘다', async () => {}, { face: -1 }), 'T': TRIG(() => k4Rite(), { w: 1, cond: () => !P.flags.k4done }) } });
EQUIP.k4badge = { slot: 'acc', name: '화로지기 휘장', mag: 6, hp: 25, res: 4, price: 0 };
kChapter({ n: 4, title: '가장 어린 화로지기', sub: '평원에 서리가 내려온 날.', lv: 9, map: 'kpl4',
  intro: async () => { P.young = 0; kWear('nightstaff'); kWear('robe1'); await narrate(['다섯 해가 지났다. 카엘은 열일곱이 되었다.', '키는 엘다보다 커졌고, 수프는 이제 카엘이 끓였다. 눈을 한 숟갈 넣어서.', '그해 겨울, 북쪽의 서리가 처음으로 산을 넘어 엠버 평원까지 내려왔다.'], { col: '#ffe0b0' }); },
  line: () => (P.flags.k4won ? '하르벤의 사원으로 가자.' : k4Lit() === 3 ? '동쪽 끝에서 다가오는 큰 것을 막자.' : `평원의 봉화 셋에 불을 붙이고 지키자. (${k4Lit()}/3)`),
  begin: async () => { await say('엘다', '봉화 셋이 다 꺼졌다. 이대로면 밤새 하르벤까지 언다.'); await say('카엘', '제가 갈게요. 선생님은 사람들을 봐 주세요.'); await say('엘다', '…혼자 다 하려고 하지 마라, 카엘.'); await say('카엘', '혼자 아니에요. 불이 셋이나 있잖아요.'); } });
async function k4Boss() {
  const f = P.flags; if (f.k4won) return; heroFace(1); Snd.sfx('roar'); shake(10); await say('', '눈보라가 걸어온다. 자세히 보니, 눈보라를 등에 진 짐승이다.'); await say('카엘', '여기서부터는 불이 있는 땅이야. 돌아가.');
  const r = await battle(['k4beast'], { x: 138 * TS, arena: [120 * TS, 144 * TS], music: 'boss' }); if (r !== 'win') return; f.k4won = 1; Snd.music('village');
  await say('', '짐승이 무너지자 눈보라가 걷힌다. 봉화 셋이 나란히 타고, 그 불빛을 따라 마을 사람들이 뛰어온다.'); await say('문지기 브람', '살았다…! 저 애가, 서리골 아이가 막았어!'); await say('카엘', '…카엘이에요. 서리골의 카엘.'); await kGo('kh4', -1);
}
async function k4Rite() {
  const f = P.flags; if (f.k4done) return; const al = ev('k3altar'); await heroWalk(al.x - 70, 100); heroFace(1); Snd.music('village');
  await say('엘다', '하르벤의 견습 카엘. 성화 앞에서 묻겠다. 불은 무엇을 하는가.'); await say('카엘', '데웁니다. …그리고 태웁니다. 어느 쪽일지는, 쥔 사람이 정합니다.');
  Snd.sfx('learn'); flash('#ffe070', 0.5); for (let i = 0; i < 40; i++) { emit(al.x, al.y - 50, 5, { cols: [...HOLY, ...FIRE], ang: -Math.PI / 2, spread: 0.7, smin: 60, smax: 220, size: 5, lmax: 0.9, layer: 1 }); await frame(); }
  await say('', '성화가 제단 아래까지 허리를 굽힌다. 사원 안의 모든 촛불이 함께 켜진다.'); await say('엘다', '…성화가 답했다. 오늘부터 너는 하르벤의 화로지기다. 천 년 역사에, 가장 어린.');
  kWear('k4badge'); Snd.sfx('item'); toast('화로지기 휘장을 달았다', UI.accent);
  const v = kE('k4insp', 'vaylen', '왕궁 감찰관', 2 * TS + 16, al.y, 1); Snd.sfx('door'); Snd.music('silence'); await npcWalk(v, al.x - 190, 80); heroFace(-1);
  await say('왕궁 감찰관', '화로지기회에서 왔소. 서리골 아이가 성화를 지킨다고? 농담이 지나치군.'); await say('왕궁 감찰관', '그 마을은 이미 정리된 마을이오. 정리된 곳에서 나온 것이 제단에 서면, 기록이 지저분해지지.'); await say('카엘', '…정리됐다고요?');
  await say('엘다', '그만하시오!'); await say('왕궁 감찰관', '엘다. 당신이 제일 잘 알 텐데. 하긴, 그래서 곁에 두는 건가. 임명은 인정하지 않겠소. 그 휘장은 장난감으로 알고 달고 다니시오.'); await npcWalk(v, 2 * TS, 100); kDrop(v);
  await say('카엘', '선생님이 뭘 잘 알아요?'); await say('엘다', '…전쟁 이야기다. 오래된.'); const c = await choose(['더 묻는다', '묻지 않는다']);
  if (c === 0) { await say('카엘', '그 밤 이야기면, 저도 알아야 해요.'); await say('엘다', '카엘, 내가… 내가 너한테 할 말이—'); await say('', '사람들이 문을 열고 쏟아져 들어온다. 보리가 술통을, 톰이 북을 들고 있다. 엘다의 말은 노랫소리에 묻힌다.'); }
  else await say('', '카엘은 묻지 않았다. 묻지 않은 것을, 나중에 오래 생각하게 된다.');
  await fadeTo(1, 0.8); await narrate(['그날 밤, 카엘은 사원 서고에서 낡은 책 한 권을 찾았다. 첫 화로지기 아르텐이 남긴 책이었다.', '「성화 구백팔십오 년, 눈과 불이 함께 내리는 밤. 서리골에서 한 아이가 일어난다.」', '「난다」가 아니라 「일어난다」였다. 카엘은 그 한 글자를 오래 들여다보았다.', '창밖에서, 흰 가면을 쓴 사람이 그 불빛을 오래 들여다보고 있었다.'], { col: '#d4cede' }); await kFinish(4);
}
