// ===================== RIAN, PART 2, CHAPTER 4 「성화 아래의 방」, 5 「왕궁 화로지기회」, 6 「천 년 전의 셋째」, 7 「겨울이 있어야」 =====================
const rRead = (id, prop, lines, o = {}) => OBJ(prop, rS(async () => { for (const [w, t] of lines) await say(w, t); if (P.flags[id]) return; P.flags[id] = 1; Snd.sfx('item'); if (o.toast) toast(o.toast(), UI.accent); saveGame(); if (o.then) await o.then(); }), Object.assign({ r: 44, id, light: 50 }, o.e));
const rDoor = i => ({ x: KDOORS[i], y: [3, 11] });
// ---- 4 ----
rMap('r4temple', Object.assign({}, MAPS.kt3, { name: '성화의 사원 · 떠오르는 이름들', music: 'sad', rows: kRows('temple', A => { A.put(3, 11, 'L'); A.put(6, 11, 'c'); A.put(14, 11, 'A'); A.put(18, 11, 'E'); A.put(10, 11, 'X'); }),
  legend: { 'L': kSp('L'), 'c': SAVE({ prop: 'campfire' }), 'A': MAPS.temple.legend.A, 'E': NPC('r4elda', 'eldaWeak', '엘다', rS(async () => r4Elda()), { face: -1 }), 'X': OBJ('sewer_grate', rS(async () => r4Down()), { r: 40, id: 'r4hole' }) } }));
MAPS.r4temple.legend.A = { e: { type: 'obj', id: 'altar', prop: 'altar', fire: () => true, fireY: 40, fireS: 2, light: 140, talk: async () => { await say('이그니', '리안! 나 요즘 잠을 못 자. 밑에서 자꾸 누가 이름을 불러. 천 명쯤이.'); await say('리안', '이그니. 조금만 더 버텨 줘. 내려가 볼게.'); } } };
const r4Elda = async () => {
  const f = P.flags; if (f.r4told) return say('엘다', '왼쪽 바닥이다. 아르텐의 묘 아래에, 문이 하나 더 있었어. 나는 그걸 천 년 묵은 하수구라고 배웠단다.'); await say('엘다', '왔구나. …보렴. 글자가 바닥 틈에서 올라온다. 어제부터 멈추질 않아.'); await say('', '성화 앞 돌바닥에서 하얀 글자들이 김처럼 피어오른다. 모두 사람 이름이다.');
  await say('엘다', '사십 년을 이 불 곁에서 잤다. 바로 밑에 뭐가 있는지는 한 번도 묻지 않았어. 묻지 말라고 배웠거든.'); await say('카엘', '누가 그렇게 가르쳤습니까?'); await say('엘다', '왕궁 화로지기회. 화로지기를 세우는 것도, 거두는 것도, 거기서 온 편지 한 장이었지.'); await say('엘다', '…나도 같이 가마. 내 발밑이었으니, 내 눈으로 봐야지.'); f.r4told = 1; saveGame(); toast('제단 왼쪽 바닥을 살펴보자', UI.accent);
};
const r4Down = async () => { const f = P.flags; if (!f.r4told) return say('', '쇠살 사이로 찬 바람이 올라온다. 눈 냄새가 난다.'); if (f.r4won) return say('', '이제 아무 소리도 나지 않는다.'); await say('', '쇠살을 들어내자 계단이 나온다. 묘를 지나고, 더 내려간다. 벽이 점점 하얘진다.'); await rGo('r4white', 1); if (!f.r4in) { f.r4in = 1; await say('카엘', '…….'); await say('리안', '카엘? 손이, 떨려요.'); await say('카엘', '창문이 없다. 문고리도 없다. 화로가 넷.'); await say('카엘', '똑같다. 북쪽 성채 안에 있던 방과. 내가… 넷을 내려놓은 방과.'); await say('리안', '같이 있어요. 이번엔 둘이에요.'); } };
rMap('r4white', { name: '성화 아래의 하얀 방', theme: 'ice', bg: 'temple', music: 'silence', lv: [35, 37], dark: () => 0.2, darkCol: '212,206,222', props: kPillars,
  rows: kWhiteRows(A => { A.on(4, 'L'); A.on(7, 'c'); A.on(11, '1'); A.on(34, '2'); A.on(66, '3'); A.on(79, '4'); A.on(45, 'g'); A.on(48, 'b'); A.on(58, 'g'); A.on(71, 'b'); A.on(90, 'g'); A.on(94, 'b'); A.on(97, 'N'); A.on(102, 'c'); A.on(108, 'T'); }), mons: { g: 'r3red', b: 'r3blue' },
  legend: { 'L': kSp('L'), 'c': SAVE({ prop: 'campfire' }), 'N': rName(4), 'T': TRIG(() => r4Boss(), { w: 2, cond: () => !P.flags.r4won }),
    '1': rRead('r4d1', 'shelf', [['', '얇은 책이 빼곡하다. 등마다 해가 적혀 있다. 펼쳐 보면, 한 권에 아이 이름이 하나씩이다.'], ['', '「성화 이백육십 년의 아이. 불을 냄. 겨울은 그대로. 아님.」'], ['', '「성화 사백사십 년의 아이. 불을 냄. 겨울은 그대로. 아님.」'], ['리안', '…아님. 아님. 전부 「아님」이에요.']]),
    '2': rRead('r4d2', 'shelf', [['', '칸이 비어 있다가, 다시 이어진다. 최근 것들이다.'], ['', '「성화 구백사십 년의 아이. 엘다. 불을 냄. 겨울은 그대로. 아님. 두되, 지켜보게 할 것.」'], ['', '글씨 위에 물방울 자국이 하나 있다. 천 년 묵은 책인데, 방금 떨어진 것처럼.']]),
    '3': rRead('r4d3', 'shelf', [['', '「성화 구백팔십오 년의 아이. 카엘. 불을 냄. 겨울은 그대로. 아님.」'], ['', '그 밑에 다른 줄이 있다. 「그릇으로 쓸 것.」'], ['카엘', '…한 줄이었군. 내 열다섯 해가.']]),
    '4': rRead('r4d4', 'shelf', [['', '마지막 책이다. 한 장만 적혀 있다.'], ['', '「성화 구백팔십오 년, 눈과 불이 함께 내린 밤. 아이가 둘이었다. 하나는 언덕 위에. 하나는 담요 속에.」'], ['', '「담요 속의 아이를 찾을 것. 찾을 때까지 겨울을 붙들어 둘 것.」'], ['리안', '…언덕 위는 카엘이고. 담요 속은.'], ['카엘', '너다.']]) } });
R2G.r4white = [ { t: 'lamps', flag: 'r4a', secs: 14, list: [{ x: 15, y: 12, el: 'fire' }, { x: 22, y: 12, el: 'ice' }], door: rDoor(0) }, { t: 'lamps', flag: 'r4b', secs: 14, list: [{ x: 39, y: 12, el: 'both' }], door: rDoor(1) },
  { t: 'lamps', flag: 'r4c', secs: 10, list: [{ x: 58, y: 9, el: 'ice' }, { x: 69, y: 9, el: 'fire' }], door: rDoor(2) }, { t: 'lamps', flag: 'r4d', secs: 16, list: [{ x: 82, y: 9, el: 'both' }, { x: 93, y: 9, el: 'both' }], door: rDoor(3) } ];
rBoss('r4gate', '명령을 기다리는 문', { name: '하얀 방의 문지기', sp: rSpr('runeguard', 2, [96, 130], { mode: 'pale', fps: 5 }), hp: 16500, atk: 66, def: 26, exp: 2100 }, {
  phases: [{ hp: 0.5, say: '하얀 방의 문지기: 침입자, 둘. 명령을, 기다린다. 명령을….' }], gap: 1, init(m) { m.face = -1; m.need = 'fire'; m.nt = 11; World.shout = { text: '껍질의 색이 바뀐다. 붉을 때는 불, 푸를 때는 얼음', t: 0 }; },
  move(m, dt) { K5WALK(m, dt); m.nt -= dt; if (m.nt <= 0 && !(m.groggy > 0)) { m.need = m.need === 'fire' ? 'ice' : 'fire'; m.nt = m.phase ? 8 : 11; Snd.sfx('warp'); emit(m.x + m.w / 2, m.y + m.h / 2, 30, { cols: m.need === 'fire' ? FIRE : ICE, smin: 60, smax: 220, size: 6, lmax: 0.6, layer: 1 }); floatW(m.x + m.w / 2, m.y - 14, m.need === 'fire' ? '붉은 껍질' : '푸른 껍질', m.need === 'fire' ? '#ffa630' : '#9ad8ff', 20, 1); } },
  pats: m => (m.phase ? ['waves', 'spikes', 'half', 'sweep', 'bolts'] : ['waves', 'spikes', 'half']), waves: m => RP.waves(m, 'wave', m.phase ? 3 : 2), spikes: RP.spikes, half: RP.half, sweep: RP.sweep, bolts: m => RP.bolts(m, 5),
});
const r4Boss = rS(async () => {
  const f = P.flags; if (f.r4won) return; await say('', '마지막 방. 문을 등지고 돌거인이 서 있다. 가슴에 화로지기회의 도장이 찍혀 있다. 엘다의 임명장에 있던 것과 같은 도장이다.'); if (!await rWon('r4gate', 119, 103, 125)) return; f.r4won = 1; Snd.music('sad'); r2Set();
  const e = kE('r4e', 'eldaWeak', '엘다', 104 * TS, World.hero.y + 64, 1); await npcWalk(e, heroCX() - 90, 90); heroFace(-1); await say('', '엘다가 책을 한 권 들고 서 있다. 자기 이름이 적힌 책이다.'); await say('엘다', '「아님. 두되, 지켜보게 할 것.」'); await say('엘다', '…나는 내가 뽑힌 줄 알았단다. 사십 년을. 이 불을 지키라고, 하늘이 나를 부른 줄 알았어.');
  await say('엘다', '그자가 나를 여기 놓아둔 거야. 불 옆에 아이가 나타나면 알리라고. 그리고 나는, 알렸지. 카엘이 불을 냈다고. 자랑스러워서. 편지에 썼어.'); await say('카엘', '스승님.'); await say('엘다', '내가 너를 그자한테 알린 거다, 카엘. 내 손으로.');
  await say('', '긴 침묵. 카엘이 다가가, 스승의 손에서 책을 가져간다.'); await say('카엘', '이 책에는 수프 이야기가 없습니다.'); await say('엘다', '…뭐?'); await say('카엘', '눈 속에서 저를 업고 온 이야기도, 밤새 장갑을 뜨던 이야기도요. 이자는 사십 년을 지켜봤으면서, 아무것도 못 봤습니다.');
  await say('카엘', '거짓말 위에 있었어도, 그 집은 따뜻했습니다. 그건 제가 압니다. 거기 살았으니까.'); await say('', '엘다가 울지 않으려고 하다가, 그만둔다.'); await say('리안', '도장이 왕도 거예요. 이 책들, 전부 거기서 보냈어요.'); await say('엘다', '…화로지기회 본부. 나도 문밖까지밖에 못 가 봤다.');
  await say('이그니', '(위에서 외친다) 리안! 이름 소리 멈췄어! 나 잔다!', { top: 1 }); await say('리안', '…가요, 카엘. 이 편지 쓴 사람 얼굴 좀 보러.'); kDrop(e); await rFinish(4);
});
rChapter({ n: 4, title: '성화 아래의 방', sub: '사십 년 동안 묻지 않은 것.', lv: 36, map: 'r4temple', skip: f => Object.assign(f, { r4told: 1, r4in: 1, r4a: 1, r4b: 1, r4c: 1, r4d: 1, r4won: 1 }), intro: () => narrate(['이름들은 사원 쪽에서 날아왔다.', '하르벤 사람들은 그 불 곁에서 태어나고, 그 불 곁에서 늙었다.', '불 밑에 무엇이 있는지는, 아무도 묻지 않았다.'], { col: '#ffe0b0' }),
  line: () => { const f = P.flags; return !f.r4told ? '성화 앞의 엘다와 이야기하자.' : World.id !== 'r4white' ? '제단 왼쪽 바닥으로 내려가자.' : ['a', 'b', 'c', 'd'].some(k => !f['r4' + k]) ? '화로에 맞는 것을 맞혀 문을 열자. 반씩 칠한 화로는 얼음이 먼저, 그다음이 불.' : '마지막 방으로 가자.'; } });

// ---- 5 ----
const r5Got = () => ['A', 'B', 'C'].filter(k => P.flags['r5' + k]).length;
const r5Ins = (key, name, lines, last) => NPC('r5n' + key, 'cultist', name, rS(async () => { if (P.flags['r5' + key]) return say(name, last); for (const [w, t] of lines) await say(w, t); P.flags['r5' + key] = 1; Snd.sfx('item'); toast(`명령서 ${r5Got()}/3`, UI.accent); saveGame(); if (r5Got() === 3) { await say('리안', '잠깐만요. 1과는 2과에서 받고, 2과는 3과에서 받고, 3과는….'); await say('카엘', '1과에서 받는다. 돌고 돌 뿐이다. 시작이 없어.'); await say('리안', '그럼 이 글씨는 누구 거예요? 셋 다 똑같은 글씨예요.'); await say('카엘', '안쪽에 물어볼 사람이 있겠지. 총감이라고 했다.'); } }), { face: -1 });
rMap('r5city', { name: '왕도 · 등불 거리', theme: 'town', bg: 'town', music: 'town', safe: 1, lv: [36, 37], weather: () => null,
  rows: level(118, 15, A => { A.ground(0, 117, 12); A.fill(0, 0, 0, 11, '#'); A.fill(117, 0, 117, 11, '#'); A.plat(30, 34, 8); A.plat(70, 75, 8); A.on(3, 'L'); A.on(6, 'c'); A.on(13, 'a'); A.on(24, '1'); A.on(38, 'b'); A.on(48, '2'); A.on(62, 'd'); A.on(80, '3'); A.on(90, 'e'); A.put(72, 7, 'N'); A.on(100, 'c'); A.on(108, 'D'); }),
  props: [...[8, 20, 33, 45, 58, 70, 84, 96].map(x => ['glamp', x, 11]), ['house_a', 16, 11], ['house_b', 29, 11], ['house_c', 41, 11], ['house_a', 54, 11, 1], ['house_b', 66, 11], ['house_c', 76, 11, 1], ['house_a', 87, 11], ['banner', 104, 10], ['banner', 112, 10]],
  legend: { 'L': kSp('L'), 'c': SAVE({ prop: 'campfire' }), 'N': rName(5),
    'a': NPC('r5a1', 'woman', '왕도의 아주머니', async () => { await say('왕도의 아주머니', '북쪽에서 왔어요? 거긴 불이 공짜라면서요? 여긴 등불 하나에 석 달 치 세금이에요.'); await say('왕도의 아주머니', '겨울이 길수록 불값이 오르거든요. 올해는 봄이 온다니까, 화로지기회가 난리래요.'); }, { w: 1 }),
    'b': NPC('r5a2', 'merchant', '등불 장수', async () => { await say('등불 장수', '봄? 봄이 오면 이 등불을 누가 사나.'); await say('등불 장수', '…농담이야. 우리 애가 봄을 한 번도 못 봤어. 하나도 안 팔려도 좋으니 왔으면 좋겠네.'); }, { face: -1 }),
    'd': NPC('r5a3', 'fvchild', '왕도의 아이', async () => { await say('왕도의 아이', '형아 손에서 불 나와? 그거 얼마야?'); await say('리안', '안 팔아. 대신 쬐고 가도 돼.'); await say('왕도의 아이', '…공짜로?'); }, { w: 1 }),
    'e': NPC('r5a4', 'granny', '등불 거리 할머니', async () => { await say('등불 거리 할머니', '저 큰 문 안에는 사람이 셋밖에 안 드나들어. 다들 급하게 들어가서, 자기가 뭘 들고 나오는지도 모르고 나오더구먼.'); }, { face: -1 }),
    '1': r5Ins('A', '1과 감찰관', [['1과 감찰관', '북쪽 마을의 불을 거두라는 명령? 전했지. 2과에서 온 봉투를 3과로… 아니, 북쪽으로 넘겼을 뿐이야.'], ['카엘', '서리골을 정리하라는 명령도.'], ['1과 감찰관', '…서리골? 그런 이름은 처음 듣는데. 우리는 번호로만 받아. 985-1. 그게, 마을이었나?'], ['', '감찰관이 봉투를 든 자기 손을 내려다본다. 손이 떨리고 있다.']], '985-1이… 마을이었어. 봉투가 가벼웠는데.'),
    '2': r5Ins('B', '2과 감찰관', [['2과 감찰관', '나는 3과에서 온 걸 1과에 줬어. 내용? 봉해져 있는데 어떻게 아나.'], ['리안', '한 번도 안 궁금했어요?'], ['2과 감찰관', '궁금해한 사람이 하나 있었지. 다음 날 자기 이름을 잊어버렸더군. 그 뒤로는, 아무도.']], '가져가. 그 봉투. 나는 본 적 없는 걸로 할게. …아니, 봤다고 할게.'),
    '3': r5Ins('C', '3과 감찰관', [['3과 감찰관', '우리 과는 1과의 보고를 받아서 명령을 써. 아니, 쓰는 게 아니라… 아침에 오면 책상 위에 쓰여 있어.'], ['카엘', '누가 씁니까?'], ['3과 감찰관', '모르지. 삼십 년을 다녔는데, 밤에 불 켜진 걸 본 적이 없어. 그런데 의자는 늘 따뜻하지 않고, 차가웠어. 얼음처럼.']], '총감님은 안쪽에 계셔. 그분도 모르실 거야. 우리보다 조금 더 열심히 모르실 뿐이지.'),
    'D': OBJ('gwindow', rS(async () => { if (r5Got() < 3) return say('', '화로지기회 본부의 큰 문이다. 거리의 감찰관들에게 먼저 물어보자.'); await say('', '문은 잠겨 있지 않다. 잠글 필요가 없었던 것이다. 아무도 묻지 않았으니까.'); await rGo('r5hall'); }), { r: 48, id: 'r5door' }) } });
NEW_LOOK.r5ins = NEW_LOOK.k2scout;
rFoe('r5guard', 'k5mask', { name: '화로지기회 문지기', sp: rSpr('captain', BODY_K, [44, 78], { fps: 6 }), hp: 1500, atk: 62, def: 26, exp: 170 });
rMap('r5hall', { name: '화로지기회 본부 · 명령의 복도', theme: 'throne', bg: 'throne', music: 'citadel', lv: [36, 38], dark: () => 0.24, darkCol: '12,8,20',
  rows: level(132, 22, A => { A.ground(0, 33, 14); A.ground(34, 43, 19); A.ladder(34, 14, 18); A.ladder(43, 14, 18); A.ground(44, 131, 14); A.fill(0, 0, 0, 13, '#'); A.fill(131, 0, 131, 13, '#'); A.fill(0, 0, 131, 2, '#'); A.fill(18, 3, 19, 9, '#'); A.fill(86, 3, 87, 9, '#'); A.plat(60, 64, 10); A.plat(70, 74, 10);
    A.on(3, 'L'); A.on(6, 'c'); A.on(11, 'g'); A.on(26, 'g'); A.on(30, 'r'); A.on(48, 'c'); A.on(54, 'r'); A.on(67, 'g'); A.on(80, 'b'); A.on(92, 'g'); A.on(96, 'c'); A.on(99, 'P'); A.on(104, 'T'); }),
  mons: { g: 'r5guard', r: 'r3red', b: 'r3blue' }, props: [...[9, 24, 46, 58, 78, 90, 102, 126].map(x => ['pr_walltorch', x, 11]), ['column', 14, 13], ['column', 52, 13], ['column', 82, 13], ['column', 112, 13]],
  legend: { 'L': kSp('L'), 'c': SAVE({ prop: 'campfire' }), 'P': rRead('r5desk', 'table', [['', '3과의 책상이다. 오늘 날짜의 명령서가 이미 쓰여 있다. 잉크가 얼어 있다.'], ['', '「담요 속의 아이가 왕도에 온다. 맞이할 것.」'], ['리안', '…저, 오늘 온 건데요.']]), 'T': TRIG(() => r5Boss(), { w: 2, cond: () => !P.flags.r5won }) } });
R2G.r5hall = [{ t: 'ice', x: [18, 19], y: [10, 13], flag: 'r5w1' }, { t: 'water', x: [35, 42], y: 14, bot: 19, flag: 'r5w2' }, { t: 'lamps', flag: 'r5w3', secs: 12, list: [{ x: 62, y: 10, el: 'fire' }, { x: 72, y: 10, el: 'ice' }, { x: 67, y: 14, el: 'both' }], door: { x: [86, 87], y: [10, 13] } }];
rBoss('r5chief', '위에서 온 명령', { name: '화로지기회 총감', sp: rSpr('vaylen', 2, [60, 104], { fps: 7 }), hp: 17500, atk: 68, def: 26, exp: 2300 }, {
  phases: [{ hp: 0.5, say: '총감: 명령을… 따르기만 하면… 아무도 다치지 않는다!' }], gap: 0.95, init(m) { m.face = -1; World.shout = { text: '명령대로 하면 맞는다. 거꾸로 하자', t: 0 }; }, move: K5WALK,
  pats: m => (m.phase ? ['order', 'dash', 'order', 'fan', 'rain'] : ['order', 'dash', 'fan']), dash: RP.dash, fan: m => RP.fan(m, 'fire', 2), rain: m => RP.rain(m, 'firedrop', 9),
  async order(m) { // four orders; each one is a lie about where it is safe
    const [a, b] = World.arena, fy = World.arenaFloor, x = m.x + m.w / 2, k = m.ord = ((m.ord ?? -1) + 1) % 4, T = ['총감: 엎드려라!', '총감: 뛰어라!', '총감: 물러서라!', '총감: 앞으로 나와라!'][k], hint = ['(뛰어넘자)', '(땅에 붙어 있자)', '(오히려 곁으로)', '(떨어지자)'][k];
    World.shout = { text: `${T} ${hint}`, t: 0 }; Snd.sfx('roar'); const boom = (x0, y0, w, h) => warn(x0, y0, w, h, 1.2, () => { if (!m.alive) return; Snd.sfx('bigboom'); shake(6); haz({ x: x0, y: y0, w, h, life: 0.35, atk: m.d.atk, pw: 1.35, kind: 'mag', draw: 'fireburst' }); });
    if (k === 0) boom(a, fy - 34, b - a, 34); else if (k === 1) boom(a, fy - 230, b - a, 150); else if (k === 2) { boom(a, fy - 120, Math.max(0, x - 110 - a), 120); boom(x + 110, fy - 120, Math.max(0, b - x - 110), 120); } else boom(x - 170, fy - 120, 340, 120); await bwA(m, 2.1);
  },
});
const r5Boss = rS(async () => {
  const f = P.flags; if (f.r5won) return; await say('화로지기회 총감', '멈춰라. 면회 약속이 없다.'); await say('리안', '서리골을 태우라고 한 사람이 누구예요?'); await say('화로지기회 총감', '위에서 온 명령이다.'); await say('리안', '위가 누군데요?'); await say('화로지기회 총감', '…위는, 위다. 그걸 묻는 건 내 일이 아니다. 서른 해 동안, 한 번도.'); await say('카엘', '그럼 오늘부터 하면 되겠군.');
  if (!await rWon('r5chief', 120, 106, 129)) return; f.r5won = 1; Snd.music('silence'); r2Set(); const c = kE('r5c', 'merchant', '총감', clamp(heroCX() + 90, 108 * TS, 127 * TS), World.hero.y + 64, -1); heroFace(1);
  await say('총감', '…물어본 적이 있어. 딱 한 번. 젊었을 때.'); await say('총감', '맨 위층 방문을 열어 봤지. 하얬어. 책상도, 의자도, 벽도. 아무도 없는데 편지가 쓰이고 있었어.'); await say('총감', '다음 날, 딸아이 이름이 생각나지 않더군. 지금도. …그래서 다시는 묻지 않았다.');
  await say('', '리안이 주머니에서 하르벤에서 주운 하얀 글자들을 꺼낸다. 아직 주인을 못 찾은 것들이다. 그중 하나가, 총감 쪽으로 기운다.'); await say('총감', '…이세트. 이세트. 그래. 그래, 그 애가. 등불을 좋아했는데.'); await say('', '총감이 바닥에 앉아 운다. 서른 해 만에.');
  await say('총감', '아래로 가라. 이 건물 밑에, 이 건물보다 오래된 게 있다. 「첫 화로」라고 부르지. 편지에 늘 적혀 있었어. 첫 화로에는 아무도 들이지 말 것. 그것만은, 봉투 겉면에.'); kDrop(c); await rFinish(5);
});
rChapter({ n: 5, title: '왕궁 화로지기회', sub: '돌고 도는 봉투.', lv: 37, map: 'r5city', skip: f => Object.assign(f, { r5A: 1, r5B: 1, r5C: 1, r5w1: 1, r5w2: 1, r5w3: 1, r5won: 1 }), intro: () => narrate(['왕도에는 겨울에도 등불이 백 개씩 켜져 있었다.', '하나하나에 값이 붙어 있었다.', '북쪽의 모든 불을 정하는 곳. 그런데 리안은, 그 이름을 며칠 전에 처음 들었다.'], { col: '#ffe0b0' }),
  line: () => (World.id === 'r5hall' ? '얼음은 불로 녹이고, 물은 얼려서 건너자. 안쪽에 총감이 있다.' : r5Got() < 3 ? `감찰관 셋에게 누구의 명령인지 물어보자. (${r5Got()}/3)` : '동쪽 끝, 본부의 큰 문으로 들어가자.') });

// ---- 6 ----
const r6Got = () => [1, 2, 3].filter(i => P.flags['r6m' + i]).length;
const r6Mural = (i, lines) => rRead('r6m' + i, 'ti_mural', lines, { toast: () => `첫 화로의 벽화 ${r6Got()}/3`, e: { r: 60 } });
rFoe('r6stone', 'k11guard', { name: '돌이 된 문지기', hp: 1800, atk: 64, def: 34, exp: 190 });
rMap('r6deep', { name: '왕도 지하 · 첫 화로로 가는 길', theme: 'cave', bg: 'temple', music: 'temple', lv: [37, 38], dark: () => 0.42, darkCol: '12,8,14',
  rows: level(150, 34, A => { A.fill(0, 0, 149, 2, '#'); A.fill(0, 0, 0, 33, '#'); A.fill(149, 0, 149, 33, '#'); A.ground(0, 22, 9); A.ground(23, 40, 13); A.ground(41, 52, 21); A.ladder(41, 13, 20); A.ground(53, 74, 21); A.ground(75, 84, 27); A.ladder(75, 21, 26); A.ladder(84, 21, 26); A.ground(85, 104, 21); A.ground(105, 122, 25); A.ground(123, 148, 25); A.fill(41, 3, 149, 9, '#'); A.fill(60, 10, 61, 16, '#'); A.fill(118, 10, 119, 20, '#'); A.plat(90, 94, 17); A.plat(98, 102, 17); A.plat(46, 50, 17); A.fill(23, 3, 40, 5, '#');
    A.on(3, 'L'); A.on(6, 'c'); A.on(15, '1'); A.on(27, 's'); A.on(33, 'g'); A.on(37, 'b'); A.on(45, 'c'); A.put(48, 16, 'N'); A.on(56, 's'); A.on(67, '2'); A.on(71, 'g'); A.on(88, 'c'); A.on(96, 's'); A.on(108, 's'); A.on(114, '3'); A.on(121, 'c'); A.on(126, 'T'); }),
  mons: { g: 'r3red', b: 'r3blue', s: 'r6stone' }, props: [['ti_pillar', 10, 8], ['ti_pillar', 20, 8], ['ti_pillar', 30, 12], ['ti_pillar', 64, 20], ['ti_pillar', 72, 20], ['ti_pillar', 111, 24], ['ti_pillar', 124, 24], ['ti_pillar', 146, 24]],
  legend: { 'L': kSp('L'), 'c': SAVE({ prop: 'campfire' }), 'N': rName(6), 'T': TRIG(() => r6Boss(), { w: 2, cond: () => !P.flags.r6won }),
    '1': r6Mural(1, [['', '돌벽에 새긴 그림이다. 눈보라 속에 세 사람이 붙어 앉아 있다. 가운데에 손톱만 한 불이 있다.'], ['', '「아르텐이 불을 냈다. 세린이 바람을 얼음으로 막았다. 그리고 셋째가, 밤새 이야기를 했다. 아무도 잠들지 않게.」'], ['리안', '셋째…. 이야기를 했대요.'], ['카엘', '눈 속에서는 잠들면 죽는다. 이야기가 사람을 살린 거다.']]),
    '2': r6Mural(2, [['', '사람들이 줄을 서서 불을 받아 간다. 불을 주는 이는 아르텐, 돌로 화로를 두르는 이는 세린. 그 옆에서 한 사람이, 받아 가는 사람들의 이름을 적는다.'], ['', '「셋째는 이름을 적었다. 한 사람도 빠뜨리지 않았다. 불을 받은 이는 모두, 여기 적힌 이다.」'], ['리안', '이름을 지우는 사람이 아니라… 적는 사람이었어요?']]),
    '3': r6Mural(3, [['', '마지막 그림은 어둡다. 꽃이 피어 있다. 꺼진 화로 앞에 세 사람이 있다. 아무도 줄을 서지 않는다.'], ['', '「봄이 세 번 왔다. 사람들은 화로에 꽃을 심었다. 아무도 이름을 물으러 오지 않았다. 셋째가 말했다. 겨울이 있어야 했다고.」'], ['', '그 밑에, 긁히지 않은 이름이 셋 있다. 아르텐. 세린. 「모르칸」.'], ['카엘', '모르칸.'], ['', '이름을 소리 내어 읽자, 멀리서 무언가가 돌아보는 느낌이 든다.']]) } });
R2G.r6deep = [{ t: 'ice', x: [60, 61], y: [17, 20], flag: 'r6w1' }, { t: 'water', x: [76, 83], y: 21, bot: 27, flag: 'r6w2' }, { t: 'lamps', flag: 'r6w3', secs: 11, list: [{ x: 92, y: 17, el: 'both' }, { x: 100, y: 17, el: 'both' }], door: { x: [118, 119], y: [21, 24] } }];
rBoss('r6arten', '천 년을 서 있던 사람', { name: '돌이 된 첫 화로지기', sp: rSpr('tombwarden', 2, [74, 122], { mode: 'pale', fps: 5 }), hp: 18500, atk: 70, def: 26, exp: 2500 }, {
  phases: [{ hp: 0.5, say: '돌이 된 첫 화로지기: 모르… 칸…. 안 된다… 봄을… 돌려주어라….' }], gap: 1, init(m) { m.shell = 1; m.face = -1; World.shout = { text: '돌 껍질이다. 두 화로에 불과 얼음을 맞히거나, 얼린 뒤 불로 터뜨리자', t: 0 }; }, move: K5WALK,
  pats: m => (m.phase ? ['lamps', 'waves', 'pillars', 'dash', 'fan'] : ['lamps', 'waves', 'pillars']), waves: m => RP.waves(m, 'fire', m.phase ? 3 : 2), dash: m => RP.dash(m, FIRE), fan: m => RP.fan(m, 'fire', 3),
  async lamps(m) { if (RD.lamps || m.shellT > 0) return this.waves(m); const [a, b] = World.arena, fy = World.arenaFloor, s = Math.random() < 0.5; World.shout = { text: '묻혀 있던 화로 둘이 솟았다', t: 0 }; Snd.sfx('quake'); r2Lamps([[a + 90, fy, s ? 'fire' : 'ice'], [b - 90, fy, s ? 'ice' : 'fire']], 16, ok => { if (!m.alive || !ok) return; m.shellT = 9; m.groggy = 3; floatW(m.x + m.w / 2, m.y - 16, '돌이 갈라졌다!', '#ffe070', 24, 1); }); await bwA(m, 1); },
  async pillars(m) { for (let i = 0; i < (m.phase ? 6 : 4); i++) { const x = clamp(heroCX() + rnd(-60, 60), World.arena[0] + 30, World.arena[1] - 30), fy = World.arenaFloor; warn(x - 34, fy - 170, 68, 170, 0.8, () => { if (!m.alive) return; Snd.sfx('fire'); haz({ x: x - 34, y: fy - 170, w: 68, h: 170, life: 0.35, atk: m.d.atk, pw: 1.2, kind: 'mag', draw: 'fireburst' }); }); if (!await bwA(m, 0.4)) return; } await bwA(m, 1); },
});
const r6Boss = rS(async () => {
  const f = P.flags; if (f.r6won) return; if (r6Got() < 3) { await say('리안', '잠깐만요. 아까 지나온 벽화, 아직 다 못 봤어요. 꼭 봐야 할 것 같아요.'); World.hero.x -= 70; return; } await say('', '둥근 방 한가운데, 재 하나 없는 화로가 있다. 천 년 전 첫 불이 옮겨 온 자리다. 그 앞에 돌로 된 사람이 서 있다.'); await say('카엘', '동상이 아니다. …숨을 쉰다.'); await say('돌이 된 첫 화로지기', '……누가… 또… 겨울을… 부르러… 왔느냐….');
  if (!await rWon('r6arten', 141, 126, 147)) return; f.r6won = 1; Snd.music('sad'); r2Set(); await say('', '돌이 부서져 내린다. 그 안에, 늙은 남자의 웃는 얼굴이 잠깐 보인다. 불빛으로만 된 얼굴이다.'); await say('아르텐', '아… 따뜻하구나. 얼음 쥔 손이랑, 불 쥔 손이랑. 나란히 있네. 세린이 보면 좋아했을 텐데.', { top: 1 }); await say('리안', '아르텐… 님. 모르칸이 누구예요?');
  await say('아르텐', '우리 중에 말을 제일 잘하던 친구. 봄이 오니까, 아무도 우리 이야기를 안 들었어. 나는 좋았거든. 불이 필요 없는 날이 온 거니까.', { top: 1 }); await say('아르텐', '그 애는 무서워했어. 잊힐까 봐. 그래서 세린이 재운 심장에서 조각을 하나 꺼냈지. 겨울을 다시 불렀어.', { top: 1 }); await say('아르텐', '말리러 왔다가, 이렇게 됐다. 죽이지는 못하더라. 친구니까. 멈춰 세워 놨지. 천 년을.', { top: 1 });
  await say('카엘', '…왜 이름을 지웠습니까. 이름을 적던 사람이.'); await say('아르텐', '사람들이 화로에 꽃을 심던 날부터. 「나를 잊은 것들이니, 나도 잊어 주겠다」고.', { top: 1 }); await say('아르텐', '얘야. 그 애한테 전해 다오. 나는 안 잊었다고. 이야기, 끝까지 다 못 들었다고.', { top: 1 }); await say('', '불빛이 꺼진다. 빈 화로에, 처음으로 재 한 줌이 남는다.');
  await wait(0.8); Snd.music('silence'); const m = kE('r6m', 'whitemask', '흰 가면', World.hero.x + 220, World.hero.y + 64, -1); heroFace(1); emit(m.x, m.y - 40, 30, { cols: ['#fffaf0', '#d4cede', '#c4e8ff'], smin: 30, smax: 160, size: 5, lmax: 0.8, layer: 1 }); await say('흰 가면', '그 친구는 늘 그랬지. 끝까지 듣지도 않고, 좋은 이야기라고 했다.'); await say('카엘', '모르칸.'); await say('모르칸', '오랜만이군. 그 이름을 소리 내어 듣는 건.');
  await say('모르칸', '아이야. 너에게는 아직 묻지 않았지. 와서, 이야기를 하나 들어 보아라. 끝까지.'); await say('카엘', '리안, 뒤로—'); Snd.sfx('warp'); flash('#fffaf0', 1); shake(8); await say('', '카엘이 손을 뻗는다. 손끝이 닿기 전에, 모든 것이 하얘진다.'); kDrop(m); await rFinish(6);
});
rChapter({ n: 6, title: '천 년 전의 셋째', sub: '긁히지 않은 이름이 셋.', lv: 37, map: 'r6deep', skip: f => Object.assign(f, { r6m1: 1, r6m2: 1, r6m3: 1, r6w1: 1, r6w2: 1, r6w3: 1, r6won: 1 }), intro: () => narrate(['본부 밑의 계단은 본부보다 오래되었다.', '내려갈수록 도장이 없어지고, 손으로 새긴 글자가 나왔다.', '누군가 정성 들여, 한 사람씩 적은 이름들이었다.'], { col: '#ffe0b0' }),
  line: () => (r6Got() < 3 ? `벽에 새긴 옛 그림을 보며 내려가자. (${r6Got()}/3)` : '맨 아래, 첫 화로로 가자.') });

// ---- 7 ----
const r7Q = { // three rooms; whatever he answers, the door opens: it is not a test, he only wants to be agreed with
  1: { look: 'fvchild', name: '봄의 아이', pre: [['', '따뜻한 방이다. 꽃 냄새가 난다. 아이가 식은 화로에 돌멩이를 던져 넣고 있다.'], ['봄의 아이', '이거? 옛날에 불 피우던 데래. 지금은 쓰레기통이야. 불이 왜 필요해? 안 추운데.'], ['모르칸', '겨울이 없는 하르벤이다. 네가 천 년 이긴 끝에 있는 곳이지. 어떠냐.']], opts: ['추운 애가 없네요. 좋은데요.', '…조금 쓸쓸해요.'], re: ['좋다고. 아르텐도 꼭 그렇게 말했다. 그리고 다음 해에, 아무도 그 친구의 문을 두드리지 않았다.', '그렇지. 쓸쓸하지. 그 마음이다. 나는 그 마음 하나로 천 년을 왔다.'] },
  2: { look: 'hunter', name: '톰', pre: [['톰', '어서 와! 처음 보는 얼굴이네. 여행자야?'], ['리안', '…톰. 나야.'], ['톰', '우리 어디서 봤던가? 미안, 요새 아무도 안 위험해서. 구해 준 사람 얼굴 외울 일이 없거든.'], ['모르칸', '추위가 없으면 불을 쥔 자도 없다. 너는 여기서, 그냥 지나가는 아이다.']], opts: ['다시 인사하면 되죠. 안녕, 나는 리안이야.', '기억 못 해도 톰은 톰이에요.'], re: ['…인사를 다시 한다고. 매번? 매 봄마다?', '너는 그걸로 된다고? 불러도 돌아보지 않는데도?'] },
  3: { look: 'eldaWeak', name: '엘다', pre: [['', '엘다의 집이다. 수프 냄비가 없다. 벽난로도 없다.'], ['엘다', '제자요? 불을 가르칠 일이 없으니, 제자도 없었지요.'], ['엘다', '그 아이? 눈 속에서 주웠다는? 눈이 안 왔는걸요. 그런 아이는, 만난 적이 없어요.'], ['모르칸', '겨울이 없었다면 너희는 만나지 않았다. 이래도 겨울이 미우냐.']], opts: ['만난 건 겨울 덕분이 아니에요. 업고 와서예요.', '…그래도, 카엘이 안 추웠으면 좋겠어요.'], re: ['……. 업고 와서, 라고.', '……. 그 아이가 너를 모르게 되어도?'] } };
const r7Got = () => [1, 2, 3].filter(i => P.flags['r7q' + i]).length;
const r7Ask = i => NPC('r7n' + i, r7Q[i].look, r7Q[i].name, async () => {
  const Q = r7Q[i], f = P.flags; if (f['r7q' + i]) return say('', '이제 하얀 그림자일 뿐이다.'); for (const [w, t] of Q.pre) await say(w, t, w === '모르칸' ? { top: 1 } : {}); const c = await choose(Q.opts); await say('리안', Q.opts[c]); await say('모르칸', Q.re[c], { top: 1 });
  if (i > 1) { await say('', '하얀 벽에서 그림자가 떨어져 나온다.'); if (await battle(['r3red', 'r3red', 'r3red'].slice(0, i), { music: 'battle' }) !== 'win') return; } f['r7q' + i] = 1; kShut(...KDOORS[i - 1], false); Snd.sfx('melt'); saveGame(); }, { face: -1 });
rMap('r7white', { name: '하얀 방 · 봄만 있는 이야기', theme: 'ice', bg: 'throne', music: 'silence', lv: [38, 39], dark: () => (World.fight ? 0.2 : 0.12), darkCol: '212,206,222', props: kPillars, rows: kWhiteRows(A => { A.on(4, 'L'); A.on(7, 'c'); A.on(18, '1'); A.on(42, '2'); A.on(66, '3'); A.put(60, 8, 'N'); A.on(86, 'c'); A.on(90, 'M'); A.on(112, 'T'); }),
  legend: { 'L': kSp('L'), 'c': SAVE({ prop: 'campfire' }), '1': r7Ask(1), '2': r7Ask(2), '3': r7Ask(3), 'N': rName(7), 'T': TRIG(() => r7Boss(), { w: 2, cond: () => !P.flags.r7won }), 'M': OBJ(null, async () => { await say('', '벽에 줄이 잔뜩 그어져 있다. 하루에 하나씩. 지워진 자리에 또 긋고, 또 그었다.'); await say('리안', '…니에라는 애만 그런 게 아니에요. 카엘도, 여기에.'); }, { r: 40, id: 'r7wall' }) } });
{ const ld = World.load; World.load = function () { const r = ld.apply(this, arguments); if (this.id === 'r7white') { KDOORS.slice(0, 3).forEach(([a, b], i) => { if (!P.flags['r7q' + (i + 1)]) kShut(a, b, true); }); kShut(...KDOORS[3], false); } return r; }; }
const r7Pats = { phases: [], gap: 0.9, move: K5WALK, sweep: RP.sweep, half: RP.half, spikes: RP.spikes, rain: m => RP.rain(m, 'icicle', 9), fan: m => RP.fan(m, 'ice', 3),
  async step(m) { if (!await teleport(m, clamp(heroCX() - World.hero.face * 120, World.arena[0] + 40, World.arena[1] - 40), World.arenaFloor)) return; await RP.fan(m, 'ice', 1); },
  async page(m) { // lines of a story fall across the room; the empty line is the way through
    const [a, b] = World.arena, fy = World.arenaFloor, n = 5, w = (b - a) / n; World.shout = { text: '하얀 글줄이 내려온다. 빈칸으로', t: 0 }; let g = Math.floor(Math.random() * n); for (let k = 0; k < (m.phase ? 3 : 2); k++) { for (let i = 0; i < n; i++) { if (i === g) continue; const x = a + i * w; warn(x, fy - 220, w, 220, 0.95, () => { if (!m.alive) return; Snd.sfx('ice'); haz({ x: x + 4, y: fy - 220, w: w - 8, h: 220, life: 0.25, atk: m.d.atk, pw: 1.2, kind: 'mag', draw: 'frostfloor' }); }); } g = clamp(g + (Math.random() < 0.5 ? -1 : 1), 0, n - 1); if (!await bwA(m, 1.35)) return; } await bwA(m, 0.7); } };
const r7Look = rSpr('eraser', 2, [76, 128], { fps: 5 });
rBoss('r7mask', '끝까지 듣기를 바라는 자', { name: '모르칸의 흰 가면', sp: r7Look, hp: 8200, atk: 66, def: 24, exp: 1200 }, Object.assign({}, r7Pats, { init(m) { m.face = -1; }, pats: () => ['page', 'spikes', 'step', 'half'] }));
rBoss('r7mask2', '끝까지 듣기를 바라는 자', { name: '모르칸의 흰 가면', sp: r7Look, hp: 15500, atk: 72, def: 26, exp: 1900 }, Object.assign({}, r7Pats, { phases: [{ hp: 0.45, say: '모르칸: 문은 없었다. 그 방에는, 문이 없었단 말이다!' }], init(m) { m.shell = 1; m.face = -1; World.shout = { text: '가면의 껍질도 얼음 뒤의 불에 깨진다', t: 0 }; }, pats: m => (m.phase ? ['page', 'step', 'sweep', 'rain', 'half'] : ['page', 'step', 'spikes', 'half']) }));
const r7Boss = async () => {
  const f = P.flags; if (f.r7won) return; heroFace(1);
  if (!f.r7half) {
    const m = kE('r7m', 'whitemask', '모르칸', 119 * TS, World.hero.y + 64, -1); await say('모르칸', '다 보았느냐.'); await say('리안', '네.'); await say('모르칸', '네가 겨울을 끝내면, 누가 불을 고마워하겠느냐.'); await say('', '리안은 한참 생각했다. 정말로 생각해 보았다. 이 사람이, 대답을 천 년 기다린 것 같아서.');
    await say('리안', '고마워 안 해도 돼요. 안 추우면 됐죠.'); await say('모르칸', '…….'); await say('모르칸', '아르텐도 그랬다. 세린도. 다들 그렇게 쉽게 말하고, 나만 남기고 갔다.'); await say('모르칸', '그럼 여기 있어라. 이야기가 마음에 들 때까지.'); kDrop(m); if (!await rWon('r7mask', 118, 103, 125)) return; f.r7half = 1; saveGame();
    Snd.music('silence'); await say('', '가면에 금이 간다. 그런데 방이 닫힌다. 벽이 하얘지고, 문이 있던 자리가 사라진다.'); await say('모르칸', '여기서는 네가 이겨도 끝나지 않는다. 문이 없으니까. 아무도 오지 않는다. 카엘에게도, 아무도 오지 않았다.', { top: 1 }); await say('리안', '…….'); await wait(1);
  } else await say('모르칸', '아직도 서 있느냐. 문은 없다고 했다.', { top: 1 });
  Snd.sfx('quake'); shake(10); await say('', '쿵.'); Snd.sfx('quake'); shake(14); await say('', '쿵.'); Snd.sfx('bigboom'); shake(20); flash('#9ad8ff', 1); kShut(...KDOORS[3], true); await wait(0.4); kShut(...KDOORS[3], false); await say('카엘', '…문이 없으면.', { top: 1 }); f.duoOff = 0; delete f.duoOff; r2Full(); r2Set(1); kaelAllyCheck(); { const a = rAlly(); if (a) { a.x = 101 * TS; a.y = World.hero.y; } } await say('카엘', '만들면 된다.'); await say('리안', '카엘!'); await say('카엘', '늦었나.'); await say('리안', '아니요. 딱 맞춰 왔어요.');
  await say('카엘', '이 방에서 나는 넷을 내려놓았다. 아무도 오지 않아서.'); await say('카엘', '그래서 문을 부수는 법만큼은, 열다섯 해 동안 생각했지.'); if (!await rWon('r7mask2', 118, 103, 125, 'final')) return; f.r7won = 1; Snd.music('sad'); r2Set(1);
  const m = kE('r7m2', 'whitemask', '모르칸', clamp(heroCX() + 150, 104 * TS, 123 * TS), World.hero.y + 64, -1); await say('', '가면 반쪽이 떨어진다. 그 밑의 얼굴은 스무 살쯤이다. 천 년 전에 멈춘, 그냥 사람의 얼굴이다.'); await say('모르칸', '…하나도 안 늙었지. 우습지 않으냐. 이야기를 해 줄 사람은 다 늙어 죽었는데.');
  await say('리안', '아르텐 님이 전해 달래요. 안 잊었다고. 이야기 끝까지 못 들었다고.'); await say('', '모르칸이 아주 잠깐, 숨을 멈춘다.'); await say('모르칸', '…거짓말을 잘하는구나. 그 친구는 그런 말을 할 줄 모른다.'); await say('모르칸', '첫 불이 있던 산으로 가겠다. 조각은 다 모였다. 이번 겨울은 끝나지 않을 것이다. 모두가 불 곁에 앉아, 다시는 일어나지 않게.');
  emit(m.x, m.y - 40, 40, { cols: ['#fffaf0', '#d4cede', '#c4e8ff'], smin: 30, smax: 200, size: 6, lmax: 0.9, layer: 1 }); kDrop(m); Snd.sfx('warp'); await say('', '방이 무너진다. 하얀 벽 너머로, 밤하늘이 보인다. 눈이 온다. 봄이었는데.'); await say('카엘', '산은 하르벤 북쪽이다. 다리를 건너야 한다.'); await rFinish(7);
};
rChapter({ n: 7, title: '겨울이 있어야', sub: '문이 없는 방의 두 번째 손님.', lv: 38, map: 'r7white', skip: f => { Object.assign(f, { r7q1: 1, r7q2: 1, r7q3: 1, r7half: 1, r7won: 1 }); delete f.duoOff; }, intro: () => { P.flags.duoOff = 1; return narrate(['눈을 떴을 때, 카엘은 없었다.', '창문도, 문고리도 없는 방이었다.', '어디선가 이야기하는 소리가 들렸다. 아주 듣기 좋은 목소리였다.'], { col: '#fffaf0' }); },
  line: () => { const f = P.flags; return f.r7half ? '카엘과 함께 모르칸을 막자.' : r7Got() < 3 ? `방마다 이야기를 하나씩 들려준다. (${r7Got()}/3)` : '동쪽 끝 방으로 가자.'; }, begin: async () => { await say('리안', '카엘? …카엘!'); await say('모르칸', '앉아서 들어도 되고, 서서 들어도 된다. 다만 끝까지만 들어 다오.', { top: 1 }); } });
