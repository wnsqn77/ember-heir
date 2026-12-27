// ===================== RIAN, PART 2, CHAPTER 1 「서리골의 봄」, 2 「산파」, 3 「나란히」 =====================
// Rian's years so far (part 1 never told them): born the night Frostvale burned (985), carried south, a wayside house until he was ten, then Harbern (995, the winter Kael left).
// 「지워진 이름」: one old stone a chapter, off the road; the wall of the last scene counts them (flags rn1..rn9).
const RNAMES = { 1: ['하겐', '서리골 탑의 문지기'], 2: ['오르웬', '평원에 첫 우물을 판 사람'], 3: ['미렐', '하르벤에 첫 화로를 나른 사람'], 4: ['토렌', '하얀 방에서 나오지 못한 아이'], 5: ['이세트', '왕도의 등불지기'], 6: ['파울', '첫 불의 장작을 팬 사람'], 7: ['니에', '하얀 방의 벽에 줄을 그은 아이'], 8: ['다린', '하르벤 다리를 놓은 사람'], 9: ['엘리', '산꼭대기까지 물을 지고 간 사람'] };
const rNames = () => Object.keys(RNAMES).filter(n => P.flags['rn' + n]).length;
const rName = n => OBJ('rune_obelisk', async () => {
  if (P.flags['rn' + n]) return say('', `「${RNAMES[n][0]}. ${RNAMES[n][1]}.」 손으로 쓸어 낸 자리가 깨끗하다.`); await say('', '글자를 긁어낸 비석이다. 손바닥의 불을 가까이 대자, 긁힌 자국 밑에서 옛 글자가 비친다.'); await say('', `「${RNAMES[n][0]}. ${RNAMES[n][1]}.」`);
  P.flags['rn' + n] = 1; Snd.sfx('learn'); toast(`지워진 이름을 찾았다 — ${RNAMES[n][0]} (${rNames()}/9)`, '#ffd08a'); if (rNames() === 1) await say(P.name, P.hero === 'kael' ? '…누가 일부러 긁었다. 천천히, 한 글자씩.' : '누가 지웠을까요. …제가 기억해 둘게요. 이름 하나쯤은.'); if (rNames() % 3 === 0) { P.sp += 1; P.duo.sp = (P.duo.sp || 0) + 1; toast('이름 셋을 되찾았다 — 둘 다 스킬 포인트 +1', '#ffd08a'); } saveGame();
}, { r: 44, id: 'rn' + n, light: 60 });

// ---- 1 ----
const r1Things = [[80, 12], [47, 17], [17, 15]];
rMap('r1vale', Object.assign({}, MAPS.kv3, { name: '서리골 · 눈이 그친 아침', bg: 'snow', music: 'snow', weather: () => (P.flags.r1won ? null : 'snow'), dark: () => (World.fight ? 0.35 : 0), lv: [33, 34], noSwarm: 1, noDecor: 1,
  rows: k2Rows(A => { A.on(110, 'L'); A.on(106, 'c'); A.on(102, 'S'); A.on(74, 'Z'); A.on(64, 'K'); A.on(9, 'Q'); A.on(34, 'T'); A.put(41, 22, 'C'); A.put(48, 24, 'N'); for (const x of [96, 86, 70, 57, 52, 24, 20]) A.on(x, x % 4 ? 'g' : 'm'); }), mons: { g: 'r1wisp', m: 'r1wolf' },
  legend: { 'L': kSp('L'), 'c': SAVE({ prop: 'campfire' }), 'C': CHEST('r1c1', 'hiether', 3), 'N': rName(1),
    'S': NPC('r1sir', 'sirin', '시린', async () => (P.flags.r1scarf ? say('시린', '집집마다 화로가 하나씩 있어요. 다 식었지만. 불을 넣으면, 사람들이 돌아올 자리가 생기겠죠.') : r1Scarf()), { face: 1 }),
    'Z': NPC('r1smith', 'smith', '돌아온 대장장이', async () => say('돌아온 대장장이', P.flags.r1lit ? '화로가 켜졌어! …열다섯 해 만에 망치를 들어도 되겠군. 첫 물건은 못이야. 집을 지으려면 못부터지.' : '집은 다시 지으면 돼. 근데 이 화로가 안 붙어. 장작 탓이 아니야. 바닥에서 찬 기운이 올라와.'), { face: -1 }),
    'K': NPC('r1kid', 'fvchild', '돌아온 아이', async () => { await say('돌아온 아이', '여기 진짜 봄이 와? 나 봄 본 적 없는데.'); await say('리안', '저도 여기 봄은 처음이에요. 같이 봐요.'); }, { w: 1 }),
    'Q': OBJ('pic_basket', async () => r1Cradle(), { r: 40, id: 'r1cradle' }), 'T': TRIG(() => r1Boss(), { w: 2, cond: () => !!P.flags.r1cradle && !P.flags.r1won }) } }));
R2G.r1vale = [{ t: 'lamps', flag: 'r1lit', secs: 900, list: r1Things.map(([x, y]) => ({ x, y, el: 'fire' })), done: rS(async () => { await say('', '세 화로에서 연기가 오른다. 처마 끝의 고드름이 한꺼번에 떨어진다. 물방울 소리가 온 마을에 퍼진다.'); await say('카엘', '…이 소리, 오랜만이군. 봄마다 이랬다. 지붕이 우는 줄 알았지.'); await say('리안', '카엘. 서쪽 끝 집도 가 봐도 돼요? 아까부터, 자꾸 저쪽이 눈에 밟혀요.'); await say('카엘', '…끝집이다. 그래. 네가 먼저 가라.'); }) }];
rFoe('r1wisp', 'k11ghost', { name: '남은 겨울', hp: 1050, atk: 56, def: 14, exp: 120 }); rFoe('r1wolf', 'k8wolf', { name: '녹지 않은 서리 늑대', hp: 1200, atk: 60, def: 18, exp: 130 });
const r1Scarf = rS(async () => {
  const f = P.flags; heroFace(-1); await say('시린', '왔네요, 카엘님. …화로지기님도요.'); await say('카엘', '시린. 물어봐 달라고 했지. 돌아오면.'); await say('시린', '…목도리는요. 기억나요?'); await say('', '카엘이 대답하는 대신, 손을 뻗어 짧은 목도리의 끝을 한 번 감아 준다. 두 번밖에 안 감긴다.');
  await say('카엘', '어머니가 짜던 거다. 끝을 못 맺었어. 재 속에서 너를 찾았을 때, 울음이 안 그쳐서. 줄 게 그것밖에 없었다.'); await say('시린', '…….'); await say('시린', '금방 온다며. 이 거짓말쟁이.'); await say('카엘', '미안하다. 열다섯 해 걸렸다.'); await say('리안', '(…저, 잠깐 저쪽 보고 있을까요?)'); await say('시린', '됐어요. 울 일 없어요. 추워서 그래요, 눈이.');
  await say('시린', '마을 화로가 셋 남았어요. 집터에. 불만 넣으면 되는데, 난 얼음밖에 못 다루니까. 부탁해요, 화로지기님.'); f.r1scarf = 1; saveGame(); toast('식은 화로 셋에 불을 맞히자', UI.accent);
});
const r1Cradle = rS(async () => {
  const f = P.flags; if (!f.r1lit) return say('', '지붕이 무너진 집이다. 문 앞에 눈이 단단히 얼어 있다. 마을이 좀 더 따뜻해지면 들어갈 수 있겠다.'); if (f.r1cradle) return say('', '빈 요람이다. 새긴 글자는 한 자뿐이다. 「리」.');
  await say('', '무너진 집터 한가운데, 요람이 하나 있다. 이상하게도 그을음이 하나도 없다.'); await say('카엘', '끝집 새댁의 집이다. 그 밤에, 산파가 이리로 뛰어가는 걸 봤다. 아기가 나온다고. 하필 이런 밤이라고.'); await say('리안', '…이 집 사람들은요?'); await say('카엘', '아무도 나오지 못했다. 그렇게 알고 있었다. 산파가 아기를 안고 나가는 걸, 내 기억이 돌아오기 전까지는.');
  await say('', '요람 옆면에 칼로 새기다 만 글자가 있다. 「리」. 그다음 글자는 시작도 못 했다.'); await say('리안', '…….'); await say('리안', '저, 어릴 때 기억이 이상해요. 열 살까지 남쪽 길가집에서 자랐어요. 어떤 할머니가 가끔 왔는데. 얼굴이 안 떠올라요. 거기만, 하얘요.'); await say('카엘', '하얗다고.'); await say('리안', '네. 눈 온 것처럼.');
  await say('', '카엘이 말없이 리안을 본다. 자기 머릿속에도, 그런 자리가 네 군데 있었다.'); await say('카엘', '흰 가면이 너에게 말했지. 「너였구나」라고.'); await say('리안', '제가… 여기서 태어났어요? 그 밤에?'); await say('카엘', '산파를 찾자. 살아 있다면, 대답을 들을 수 있는 사람은 그 사람뿐이다.'); f.r1cradle = 1; saveGame(); Snd.sfx('quake'); shake(6); await say('', '동쪽 광장에서 얼음 갈라지는 소리가 난다. 녹던 고드름이, 거꾸로 자라기 시작한다.'); toast('광장으로 가자', UI.accent);
});
rBoss('r1winter', '봄을 싫어하는 것', { name: '무너진 집에 깃든 겨울', sp: rSpr('shade', 3, [84, 110], { fr: [2, 0, 1, 3], mode: 'frost' }), hp: 19000, atk: 86, def: 20, exp: 1500, fire: 1, ice: 0.8 }, {
  phases: [{ hp: 0.5, say: '남은 겨울: 가지 마라… 봄이 오면, 우리는 잊힌다…!' }], gap: 1, init(m) { m.shell = 1; m.face = -1; World.shout = { text: '껍질이 단단하다. 카엘의 얼음이 박힌 곳에 불을 이으면 터진다', t: 0 }; }, move: K5WALK,
  pats: m => (m.phase ? ['spikes', 'half', 'grow', 'rain', 'call'] : ['spikes', 'rain', 'grow']), spikes: m => RP.spikes(m, m.phase ? 5 : 4), rain: m => RP.rain(m, 'icicle', m.phase ? 11 : 8), half: RP.half, call: m => RP.call(m, ['r1wisp']),
  async grow(m) { World.shout = { text: '겨울이 숨을 들이쉰다. 가운데로 끌려간다', t: 0 }; for (let i = 0; i < 26; i++) { const h = World.hero, d = Math.sign(m.x + m.w / 2 - heroCX()); if (Math.abs(m.x + m.w / 2 - heroCX()) > 40) h.x += d * 3.2; emit(heroCX() + rnd(-160, 160), h.y + rnd(0, 60), 2, { cols: ICE, ang: d > 0 ? 0 : Math.PI, spread: 0.2, smin: 90, smax: 220, size: 4, lmax: 0.4, layer: 1 }); if (!await bwA(m, 0.05)) return; } const x = m.x + m.w / 2; warn(x - 110, World.arenaFloor - 90, 220, 90, 0.7, () => { if (!m.alive) return; Snd.sfx('ice'); shake(6); haz({ x: x - 110, y: World.arenaFloor - 90, w: 220, h: 90, life: 0.4, atk: m.d.atk, pw: 1.4, kind: 'mag', draw: 'frostfloor' }); }); await bwA(m, 1.6); },
});
const r1Boss = rS(async () => {
  const f = P.flags; if (f.r1won) return; await say('', '무너진 집들의 그림자가 광장에서 한데 뭉친다. 사람 모양이 되려다가, 되지 못한다.'); await say('카엘', '심장의 찌꺼기다. 조각을 가져간 자가 있으니, 부스러기도 남았겠지.'); await say('리안', '카엘, 얼려 주세요. 제가 이을게요!');
  if (!await rWon('r1winter', 48, 30, 54)) return; f.r1won = 1; Snd.music('silence'); r2Set(); await say('', '그림자가 풀린다. 흩어지는 것이 아니라, 녹는다. 광장 돌 틈으로 물이 흐른다.'); await say('', '눈이 그쳤다. 서리골에 열다섯 해 만의 해가 든다.'); await say('리안', '카엘, 저기. 요람 있던 집 앞에… 풀이 났어요.'); await say('카엘', '…서리골의 봄이다.');
  await say('시린', '난 여기 남을게요. 돌아온 사람들 이름을 적어야 하니까. 문 앞이 아니라, 집 안에서.', { top: 1 }); await say('카엘', '…이번엔 언제 온다고 말하지 않겠다.'); await say('시린', '그래요. 그냥, 와요.', { top: 1 }); await rFinish(1);
});
rChapter({ n: 1, title: '서리골의 봄', sub: '눈이 그친 마을, 빈 요람 하나.', lv: 33, map: 'r1vale', face: -1, skip: f => Object.assign(f, { r1scarf: 1, r1lit: 1, r1cradle: 1, r1won: 1 }),
  intro: () => narrate(['성화 천 년, 봄.', '겨울의 심장은 부서졌다. 그런데 조각이 하나, 모자랐다.', '흰 가면은 리안을 보며 말했다. 「너였구나.」', '그 말이 무슨 뜻인지 알려면, 눈과 불이 함께 내린 밤으로 돌아가야 했다.', '리안은 카엘과 함께 서리골로 갔다.'], { col: '#ffe0b0' }),
  line: () => { const f = P.flags; return f.r1cradle ? '동쪽 광장으로 가자.' : f.r1lit ? '서쪽 끝집에 가 보자.' : f.r1scarf ? '식은 화로 셋에 불을 맞히자.' : '시린과 이야기하자.'; }, begin: rS(async () => { await say('리안', '…조용하네요. 바람 소리밖에 안 나요.'); await say('카엘', '눈이 안 오는 서리골은 나도 오랜만이다. …시린이 기다리고 있을 거다.'); }) });

// ---- 2 ----
const r2Clues = () => ['Mil', 'She', 'Fer'].filter(k => P.flags['r2' + k]).length;
const r2Clue = (key, look, name, lines) => NPC('r2n' + key, look, name, rS(async () => { if (P.flags['r2' + key]) return say(name, lines[lines.length - 1][1]); for (const [w, t] of lines) await say(w, t); P.flags['r2' + key] = 1; Snd.sfx('item'); toast(`산파의 집에 대한 기억 ${r2Clues()}/3`, UI.accent); saveGame(); }), { face: -1 });
const r2House = (id, desc, right) => OBJ(null, rS(async () => {
  const f = P.flags; if (f.r2won) return say('', right ? '산파의 집이다.' : '빈집이다.'); await say('', desc); const c = await choose(['문을 두드린다', '그냥 간다'], { cancel: 1 }); if (c !== 0) return;
  if (right) return r2Midwife(); if (f['r2x' + id]) return say('', '아무도 없다. 아까 그대로다.'); f['r2x' + id] = 1; await say('', '문이 안쪽에서 벌컥 열린다. 흰 옷이다.'); await say('흰 옷의 추격자', '…산파인 줄 알았더니. 너희도 그 여자를 찾고 있었나.'); if (await battle(['r2hunt', 'r2hunt'], { music: 'battle' }) !== 'win') return; await say('카엘', '이자들도 산파를 찾고 있다. 서두르자.');
}), { r: 50, id });
rMap('r2plain', { name: '엠버 평원 · 산파의 길', theme: 'plains', bg: 'plains', music: 'field', lv: [33, 35], weather: () => null,
  rows: level(172, 24, A => { A.ground(0, 30, 17); A.ground(31, 44, 14); A.ground(45, 62, 17); A.ground(63, 78, 15); A.ground(79, 171, 17); A.fill(0, 0, 0, 16, '#'); A.fill(171, 0, 171, 16, '#'); A.plat(14, 19, 13); A.plat(22, 26, 10); A.plat(50, 56, 13); A.plat(68, 73, 11); A.plat(84, 88, 13); A.plat(90, 94, 10);
    A.on(3, 'L'); A.on(6, 'c'); A.on(25, '1'); A.on(58, '2'); A.on(82, '3'); A.put(24, 9, 'N'); A.put(92, 9, 'C'); for (const x of [16, 21, 34, 40, 48, 54, 66, 72, 76, 87]) A.on(x, x % 3 ? 'w' : 'h'); A.on(98, 'c'); A.on(104, 'a'); A.on(112, 'b'); A.on(120, 'd'); A.on(128, 'e'); }),
  mons: { w: 'r2dog', h: 'r2hunt' }, props: [['bp_windmill', 29, 16], ['bp_big_tree', 10, 16], ['bp_big_tree', 60, 16], ['house_a', 104, 16], ['house_b', 112, 16], ['house_c', 120, 16], ['house_a', 128, 16, 1], ['bp_big_tree', 160, 16], ['gwell', 116, 16]],
  legend: { 'L': kSp('L'), 'c': SAVE({ prop: 'campfire' }), 'N': rName(2), 'C': CHEST('r2c1', 'hipotion', 3),
    '1': r2Clue('Mil', 'farmer', '방앗간 노인', [['방앗간 노인', '산파? 있었지. 북쪽에서 내려온 여자야. 이 평원 아이 절반은 그 여자가 받았어.'], ['방앗간 노인', '그런데 이상하지. 이름을 물었던 것 같은데, 거기만 하얘. 나이 탓인가.'], ['리안', '집이 어디였는지는요?'], ['방앗간 노인', '문에 파란 천을 걸어 뒀어. 아기 나올 집에서 찾아오기 쉽게.']]),
    '2': r2Clue('She', 'mina', '양치기', [['양치기', '파란 천? 요샌 그 동네 집집마다 걸려 있어. 흰 옷 입은 사람들이 물어보고 다닌 뒤로, 다들 똑같이 걸었거든.'], ['카엘', '…숨겨 준 거군.'], ['양치기', '우리 막내도 그 할머니가 받았으니까. 이름은 까먹었어도, 은혜는 안 까먹어.'], ['양치기', '진짜 집은 굴뚝에서 연기가 안 나. 불빛 보이면 들킨다고, 겨울에도 불을 안 땐대.']]),
    '3': r2Clue('Fer', 'merchant', '떠돌이 상인', [['떠돌이 상인', '그 할머니한테 유리를 판 적이 있어. 창문을 하나만 새로 냈거든. 북쪽으로.'], ['떠돌이 상인', '남쪽으로 내야 해가 든다고 했더니 그러더라고. 「해를 보려는 게 아니야. 북쪽을 봐야 해서.」'], ['리안', '…북쪽을요.'], ['떠돌이 상인', '파란 천, 연기 없는 굴뚝, 북쪽 창문. 내가 말했다고는 하지 마.']]),
    'a': r2House('r2a', '문에 파란 천이 걸려 있다. 굴뚝에서 연기가 난다. 북쪽으로 창이 있다.', 0), 'b': r2House('r2b', '문에 파란 천이 걸려 있다. 굴뚝은 차갑다. 창은 남쪽으로 나 있다.', 0), 'd': r2House('r2d', '문에 파란 천이 걸려 있다. 굴뚝은 차갑다. 북쪽으로 난 창 하나만 유리가 새것이다.', 1), 'e': r2House('r2e', '문에 붉은 천이 걸려 있다. 굴뚝은 차갑다. 북쪽으로 창이 있다.', 0) } });
rFoe('r2dog', 'k8wolf', { name: '추격대의 사냥개', hp: 1150, atk: 58, def: 14, exp: 120 }); NEW_LOOK.r2dog = ['wilddog', F3, 1, 9];
rFoe('r2hunt', 'k5mask', { name: '흰 옷의 추격자', sp: rSpr('whitecloak', BODY_K, [40, 70], { fps: 7 }), hp: 1350, atk: 60, def: 20, exp: 150 });
rBoss('r2chief', '빛을 싫어하는 자들의 우두머리', { name: '하얀 옷의 추격대장', sp: rSpr('whitecloak', 2, [60, 104], { fps: 7 }), hp: 17500, atk: 88, def: 22, exp: 1700 }, {
  phases: [{ hp: 0.5, say: '추격대장: 열다섯 해를 찾았다. 여기서 끝낸다!' }], gap: 0.95, init(m) { m.face = -1; }, move: K5WALK, pats: m => (m.phase ? ['fog', 'fan', 'dash', 'spikes', 'call'] : ['fan', 'fog', 'dash', 'spikes']),
  fan: m => RP.fan(m, 'ice', m.phase ? 3 : 2), dash: RP.dash, spikes: RP.spikes, call: m => RP.call(m, ['r2hunt', 'r2hunt']),
  async fog(m) { // white on white: he cannot be seen until both lanterns burn
    if (RD.lamps) return RP.fan(m); const [a, b] = World.arena, fy = World.arenaFloor; Snd.sfx('warp'); m.hideT = 13; World.shout = { text: '하얀 안개 속으로 숨었다. 등불 둘에 불을 맞히자', t: 0 }; r2Lamps([[a + 120, fy, 'fire'], [b - 120, fy, 'fire']], 13, ok => { if (!m.alive) return; m.hideT = 0; if (ok) { m.groggy = 3.2; floatW(m.x + m.w / 2, m.y - 16, '보인다!', '#ffe070', 24, 1); } });
    for (let k = 0; k < 4 && m.hideT > 0; k++) { if (!await teleport(m, clamp(heroCX() + (k % 2 ? 150 : -150), a + 40, b - 40), fy)) return; if (!(m.hideT > 0)) return; const d = Math.sign(heroCX() - m.x - m.w / 2) || 1, x = d > 0 ? m.x + m.w : m.x - 110; warn(x, fy - 70, 110, 70, 0.7, () => { if (!m.alive || !(m.hideT > 0)) return; Snd.sfx('slash'); haz({ x, y: fy - 70, w: 110, h: 70, life: 0.15, atk: m.d.atk, pw: 1.2, kind: 'phys', draw: 'smash' }); }); if (!await bwA(m, 1.2)) return; }
  },
});
async function r2Midwife() {
  const f = P.flags; if (r2Clues() < 3) { await say('', '안에서 기척이 멎는다. 문은 열리지 않는다.'); return say('카엘', '무턱대고 두드려서는 안 열린다. 이 집을 아는 사람들에게 더 물어보자.'); }
  await say('', '문이 한 뼘 열린다. 흰머리 노파가 부지깽이를 들고 서 있다.'); const g = kE('r2wife', 'granny', '산파', 120 * TS, World.hero.y + 64, Math.sign(heroCX() - 120 * TS) || 1); await say('산파', '돌아가. 여긴 산파 없어. 있었던 적도 없고.'); await say('리안', '할머니. …저, 리안이에요.'); await say('', '부지깽이가 바닥에 떨어진다.');
  await say('산파', '…누구라고?'); await say('산파', '모르겠어. 모르겠는데… 왜 눈물이 나지, 이게.'); Snd.sfx('ishot'); shake(3); g.face = 1; await say('추격대장', '오래 숨어 있었군, 서리골의 산파.', { top: 1 }); await say('카엘', '리안. 등불이 필요하다. 저자들은 안개 속에 숨는다.');
  if (!await rWon('r2chief', 142, 131, 155)) { return; } f.r2won = 1; Snd.music('sad'); r2Set(); kDrop(g); const w = kE('r2wife2', 'granny', '산파', clamp(heroCX() + 90, 100 * TS, 168 * TS), World.hero.y + 64, -1); heroFace(1);
  await say('산파', '…이리 와 봐라. 얼굴 좀 보자.'); await say('산파', '군데군데가 하얘. 저것들이 몇 번이나 다녀갔거든. 올 때마다 하나씩 가져갔어. 집 이름, 네 어미 이름, 내 이름까지.'); await say('산파', '그런데 하나는 안 뺏겼다. 두 손으로 이렇게, 입을 막고 버텼어.');
  await say('산파', '「아무한테도 말하지 말자.」 그 말을 내가 했거든. 그 밤에. 담요 속에서 웃고 있는 갓난애한테.'); await say('리안', '그게, 저였어요?'); await say('산파', '남쪽 길가집에 너를 맡겼다. 해마다 다른 옷을 입고 보러 갔지. 저것들이 가까이 왔을 때, 너를 북쪽으로 보냈어. 하르벤으로. 불 옆이 제일 어두운 법이니까.');
  await say('산파', '네 아비가 요람에 이름을 새기다가 말았어. 그래서 내가 마저 지었다. 「리안」. …이것 봐라. 네 이름은 안 뺏겼네.'); await say('', '리안은 한참 동안 아무 말도 하지 못했다. 하얗던 자리에, 주름진 손이 하나 떠올랐다. 겨울마다 귤을 하나 쥐여 주던 손이.'); await say('리안', '…귤. 할머니, 맨날 귤 갖다줬죠.'); await say('산파', '그걸, 기억하니.');
  await say('카엘', '산파님. 그자가 왜 리안을 찾습니까?'); await say('산파', '「눈과 불이 함께 내리는 밤에 난 아이.」 그 소리를 하더라. 데려가야 한다고. 겨울이 끝나면 안 된다고.'); await say('카엘', '…겨울이 끝나면, 안 된다?'); await say('산파', '하르벤으로 가라. 어젯밤부터 그쪽 하늘이 하얘. 눈이 아니야. 저건, 내 머릿속에 있는 거랑 똑같은 색이야.'); f.r2told = 1; kDrop(w); await rFinish(2);
}
rChapter({ n: 2, title: '산파', sub: '하얗게 지워진 기억을 들고 숨은 사람.', lv: 34, map: 'r2plain', skip: f => Object.assign(f, { r2Mil: 1, r2She: 1, r2Fer: 1, r2won: 1, r2told: 1 }),
  intro: () => narrate(['산파는 그 밤, 남쪽으로 갔다. 카엘의 기억은 거기까지였다.', '둘은 눈 녹은 길을 따라 평원으로 내려갔다.', '「북쪽 말씨를 쓰는, 아기 받는 할머니를 아세요?」', '묻는 사람마다 잠깐 멈췄다. 아는데, 생각이 안 난다고 했다.'], { col: '#ffe0b0' }),
  line: () => { const f = P.flags; return r2Clues() < 3 ? `산파를 아는 사람에게 묻자. (${r2Clues()}/3)` : '파란 천, 연기 없는 굴뚝, 북쪽 창문. 그런 집의 문을 두드리자.'; } });

// ---- 3 ----
const r3Got = () => ['Han', 'Bor', 'Eld'].filter(k => P.flags['r3' + k]).length;
rFoe('r3red', 'k11ghost', { name: '이름 없는 그림자 (붉은 껍질)', hp: 1000, atk: 58, def: 12, exp: 130, need: 'fire' }); rFoe('r3blue', 'k11ghost', { name: '이름 없는 그림자 (푸른 껍질)', hp: 1000, atk: 58, def: 12, exp: 130, need: 'ice' });
const r3Pack = (n = 2) => battle(['r3red', 'r3blue', 'r3red', 'r3blue'].slice(0, n), { music: 'battle' });
const r3Vic = (key, look, name, before, after, dir) => NPC('r3n' + key, look, '???', rS(async () => {
  const f = P.flags; if (f.r3won) return say(name, after); if (!f.duoSwap) return say('???', '…….'); if (f['r3' + key]) return say('???', '아까 그 글자, 잃어버리지 마. …내 거라며.'); for (const [w, t] of before) await say(w, t); await say('', '발밑의 그림자가 떨어져 나와 일어선다.'); if (await r3Pack(key === 'Eld' ? 4 : 3) !== 'win') return; r2Set();
  f['r3' + key] = 1; Snd.sfx('item'); toast(`이름 조각 ${r3Got()}/3`, '#ffd08a'); saveGame(); if (r3Got() === 3) { Snd.sfx('quake'); shake(6); await say('카엘', '조각 셋이 한쪽으로 기운다. 우물이다.'); } }), { face: dir || -1 });
rMap('r3haven', Object.assign({}, MAPS.kh3, { name: '하르벤 · 이름이 지워지는 병', safe: 0, music: () => (P.flags.r3won ? 'village' : 'sad'), noSwarm: 1, weather: () => null, dark: () => (P.flags.r3won ? 0 : 0.3), darkCol: '200,196,212', lv: [34, 36],
  rows: kRows('village', A => { A.put(86, 10, 'L'); A.put(82, 10, 'c'); A.put(78, 10, 'B'); A.put(72, 10, 'M'); A.put(66, 10, 'T'); A.put(59, 10, 'h'); A.put(43, 10, 'i'); A.put(12, 10, 'E'); A.put(31, 10, 'W'); A.put(63, 6, 'N'); A.put(47, 10, 'c'); }),
  legend: { 'L': kSp('L'), 'c': SAVE({ prop: 'campfire' }), 'N': rName(3), 'B': NPC('r3bram', 'bram', '문지기', rS(async () => { if (P.flags.r3won) return say('문지기 브람', '내 이름은 브람이다! …미안하다. 오늘만 스무 번째 말하는 거다.'); await say('문지기', '멈춰라! 이름을 대라! …그런데 말이다. 나는, 누구더라?'); }), { face: 1 }),
    'M': NPC('r3tom', 'hunter', '???', rS(async () => (P.flags.r3won ? say('톰', '톰! 톰이라고! 와, 이거 진짜 좋은 이름이었네.') : r3Tom())), { face: 1 }), 'T': TRIG(() => r3First(), { w: 2, cond: () => !P.flags.duoSwap }),
    'h': r3Vic('Han', 'shop', '한스', [['???', '이 가게 주인? 글쎄. 간판에 이름이 있었는데, 오늘 아침에 보니 하얘.'], ['리안', '한스 아저씨예요. 물건값 깎아 달라고 하면 코부터 만지는.'], ['???', '…내가 코를 만진다고? …만지고 있네.']], '한스 잡화점, 다시 엽니다! 오늘은 깎아 준다. 딱 오늘만.'),
    'i': r3Vic('Bor', 'inn', '보리', [['???', '수프를 끓이는데, 누구 줄 건지 모르겠어. 그릇은 스무 개나 꺼냈는데.'], ['카엘', '…보리 아저씨. 저는 큼직하게 썬 당근을 받았습니다. 장작을 봐 준 값이라면서.'], ['???', '장작… 벽난로 앞에서 안 떠나던 꼬마…. 아, 있었는데. 있었는데, 그런 애가.']], '카엘. 그 꼬마가 너였구나. …당근 값은 아직도 안 받는다.'),
    'E': r3Vic('Eld', 'eldaWeak', '엘다', [['???', '손님이군요. 앉으세요. 수프가 있는데, 간을 못 봤어요.'], ['리안', '스승님. 저예요.'], ['???', '스승… 내가요? 누구를 가르쳤을까. 손끝에 불도 없는데.'], ['', '엘다가 두 사람을 번갈아 본다. 다정하고, 모르는 얼굴이다.'], ['???', '그런데 이상하지요. 두 사람을 보니까, 꼭 해야 할 말이 있었던 것 같아요.'], ['카엘', '…들었습니다. 이미. 그러니 괜찮습니다.']], '리안. 카엘. …몇 번 더 불러도 되겠니. 그냥, 입에 붙여 두고 싶어서.', 1),
    'W': TRIG(() => r3Boss(), { w: 3, cond: () => r3Got() === 3 && !P.flags.r3won }) } }));
const r3Tom = async () => { await say('???', '저기. 이상한 거 물어봐도 돼? 나… 이름이 뭐였지?'); await say('리안', '톰이잖아. 장난치지 마.'); await say('???', '톰? 톰…. 아니, 들어도 모르겠어. 물에 쓴 글자 같아. 들으면 바로 번져.'); await say('리안', '…톰.'); };
const r3First = rS(async () => {
  const f = P.flags; if (f.duoSwap) return; heroFace(-1); if (!f.r3saw) { f.r3saw = 1; await r3Tom(); } await say('', '톰의 그림자가 길에 붙은 채 일어선다. 껍질이 하나는 붉고, 하나는 푸르다.'); await say('리안', '불이 안 먹혀요! 푸른 쪽은 튕겨 나와요!'); await say('카엘', '붉은 껍질은 불로, 푸른 껍질은 얼음으로 깨야 하는 모양이다.'); await say('카엘', '리안. 내가 앞에 서마. 부르면 바꿔라.'); await say('리안', '네! …잠깐, 부르는 건 누가 해요?'); await say('카엘', '먼저 숨찬 쪽이.');
  f.duoSwap = 1; saveGame(); toast(`${keyName('duo')} 키 — 리안과 카엘을 바꾼다`, '#ffd08a'); World.shout = { text: `${keyJ('duo', '로')} 바꿔 가며, 껍질과 같은 색으로 때리자`, t: 0 }; if (await r3Pack(2) !== 'win') { f.duoSwap = 0; return; } r2Set(); await say('', '그림자가 흩어진 자리에 하얀 글자 조각이 남는다. 「ㅌ」.'); await say('카엘', '이름이다. 먹다 흘린 거야.'); await say('리안', '다른 사람들도 이럴 거예요. 한스 아저씨, 보리 아저씨… 스승님도.'); toast('이름을 잃은 사람들을 찾아가자', UI.accent);
});
rBoss('r3eater', '부르는 소리를 삼키는 입', { name: '이름을 먹는 것', sp: rSpr('gloom', 4, [130, 92], { fr: [0, 2, 1, 3], fps: 8 }), hp: 18500, atk: 92, def: 20, exp: 1900 }, {
  phases: [{ hp: 0.5, say: '이름을 먹는 것: 톰… 한스… 보리… 맛있는 이름… 더….' }], gap: 0.95, init(m) { rFloat.init(m); World.shout = { text: '이름을 빼앗기면 둘을 바꿀 수 없다. 글자를 모두 되찾자', t: 0 }; }, move: rFloat.move, pats: m => (m.phase ? ['eat', 'bite', 'ring', 'rain', 'call'] : ['bite', 'eat', 'ring']),
  ring: async m => { for (let k = 0; k < 2 + m.phase; k++) { const x = m.x + m.w / 2, y = m.y + m.h / 2; Snd.sfx('ishot'); for (let i = 0; i < 12; i++) eshot(x, y, i / 12 * Math.PI * 2 + k * 0.26, 180, m, 0.9); if (!await bwA(m, 0.7)) return; } await bwA(m, 0.6); }, rain: m => RP.rain(m, 'icicle', 9), call: m => RP.call(m, ['r3red', 'r3blue']),
  async bite(m) { const cy = m.cy; m.tx = heroCX() - m.w / 2; if (!await bwA(m, 0.7)) return; const x = heroCX(); warn(x - 80, World.arenaFloor - 100, 160, 100, 0.65, null); m.tx = x - m.w / 2; m.fast = 500; if (!await bwA(m, 0.65)) { m.fast = 0; m.cy = cy; return; } m.cy = World.arenaFloor - m.h - 4; Snd.sfx('quake'); shake(6); haz({ x: x - 80, y: World.arenaFloor - 100, w: 160, h: 100, life: 0.2, atk: m.d.atk, pw: 1.3, kind: 'phys', draw: 'smash' }); await bwA(m, 1.1); m.cy = cy; m.fast = 0; },
  async eat(m) { if (KORB.length) return this.ring(m); m.shake = 0.8; World.shout = { text: `${P.name}의 이름을 삼켰다! 떠다니는 글자 셋을 거두자`, t: 0 }; Snd.sfx('warp'); if (!await bwA(m, 0.8)) return; RD.lock = 1; kOrbs(m, 3, ['#fffaf0', '#ffe070', '#ffa630', '#bf9058'], { secs: 14, all: b => { RD.lock = 0; b.groggy = 3.4; Snd.sfx('learn'); flash('#ffe070', 0.5); World.shout = { text: P.name === '카엘' ? '리안: 카엘! 카엘, 들려요?' : '카엘: 리안!', t: 0 }; } }); await bwA(m, 1.2); },
});
{ const up = World.update; World.update = function (dt) { const r = up.call(this, dt); if (RD.lock && !KORB.length) RD.lock = 0; return r; }; }
const r3Boss = rS(async () => {
  const f = P.flags; if (f.r3won) return; await say('', '우물 속에서 소리가 난다. 온 마을 사람들의 목소리로, 온 마을 사람들의 이름을 부르고 있다.'); await say('리안', '…제 이름도 불렀어요. 방금.'); await say('카엘', '대답하지 마라. 부르는 건 우리끼리 한다.'); if (!await rWon('r3eater', 31, 19, 43)) return; f.r3won = 1; Snd.music('silence'); r2Set();
  await say('', '그것이 터지자, 삼켰던 이름들이 눈처럼 쏟아진다. 톰. 한스. 보리. 엘다. 브람. 글자가 주인을 찾아 날아간다.'); await say('톰', '톰! 나 톰이야! 야, 리안! 나 톰이라고!', { top: 1 }); await say('리안', '알아! 아까부터 알았어!'); await say('', '아직 떨어지는 글자가 있다. 아주 오래된 글자들이다. 천 년 치는 되어 보인다.');
  await say('', '「아르텐」. 「세린」. 그리고 세 번째 이름이 하나. 글자가 다 닳아서, 읽을 수가 없다.'); await say('카엘', '…셋이었나. 첫 불을 피운 사람이.'); await say('리안', '벽화에는 둘뿐이었어요. 얼굴 긁힌 세린이랑, 아르텐이랑.'); await say('엘다', '얘들아.', { top: 1 }); await say('엘다', '그 이름들, 사원 쪽에서 날아왔다. 성화 밑에서.', { top: 1 }); await say('', '엘다의 얼굴이 하얗게 질려 있다. 천 년 동안 화로지기들이 지킨 불. 그 밑에서.'); await rFinish(3);
});
rChapter({ n: 3, title: '나란히', sub: '부를 이름이 있다는 것.', lv: 35, map: 'r3haven', face: -1, skip: f => Object.assign(f, { duoSwap: 1, r3saw: 1, r3Han: 1, r3Bor: 1, r3Eld: 1, r3won: 1 }),
  intro: () => narrate(['하르벤이 보였다. 연기도 나고, 불빛도 있었다.', '그런데 아무도 서로를 부르지 않았다.', '마을이 그렇게 조용한 것은, 처음이었다.'], { col: '#fffaf0' }), line: () => { const f = P.flags; return !f.duoSwap ? '마을 안으로 들어가자.' : r3Got() < 3 ? `이름을 잃은 사람들을 찾아가자. 잡화점, 여관, 엘다의 집 앞. (${r3Got()}/3)` : '우물로 가자.'; } });
