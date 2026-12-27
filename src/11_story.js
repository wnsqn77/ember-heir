// ===================== STORY SCRIPTS =====================
const R_ = () => P.name;
async function introScene() {
  Snd.music('title');
  await narrate([
    '아주 먼 옛날, 끝나지 않는 겨울이 세상을 덮었다.',
    '얼어붙은 대지에서 사람들을 지켜낸 것은 단 하나의 불꽃이었다.',
    '사람들은 그 불꽃을 「성화(聖火)」라 불렀고, 성화를 지키는 화염술사들을 「화로지기」라 불렀다.',
    '천 년이 흐른 지금 — 화로지기의 마을, 하르벤.',
    '그리고 오늘은 견습 화염술사 리안이 진짜 화염술사가 되는 날이다.',
  ], { embers: 1 });
  World.hero = null; World.load('home', 'start');
  Game.stack = [WorldMode];
  FX.fade = 1; await fadeTo(0, 1.5);
  await runScript(async () => {
    await wait(0.4);
    await say('엘다', '리안, 이제야 일어났구나. 해가 벌써 중천이다.');
    await say('엘다', '오늘이 무슨 날인지 잊은 건 아니겠지? 견습의 마지막 의식 날이다.');
    await say(R_(), '잊을 리가요! 어젯밤엔 설레서 한숨도 못 잤다고요.');
    await say('엘다', '사원에 가서 성화 앞에 서거라. 성화가 너를 인정하면, 네 안의 작은 불씨도 진짜 불꽃이 될 게다.');
    await say('엘다', '가는 길에 이것도 챙겨 가렴. 만일을 위해서다.');
    await give('potion', 2);
    await say('', `【조작】 ${keyPair('left', 'right')} 이동 · ${keyBoth('jump')} 점프 · ${keyName('atk')} 공격 · ${keyName('up')} 대화·문 · ${keyName('roll')} 구르기(잠깐 무적) · ${[1, 2, 3, 4].map(i => keyName('s' + i)).join(' ')} 스킬 · ${keyName('ws')} 무기 기술 · ${keyName('hp')}/${keyName('mpot')} 물약 · ${keyName('menu')}/Esc 메뉴`);
    P.flags.intro = 1;
  });
}
async function templeScene() {
  P.flags.tScene = 0;
  const al = ev('altar'), ax = al.x, ay = al.y - 40;
  await heroWalk(al.x - 70); heroFace(1);
  await say('', '성화가 따스하게 타오르고 있다. 손을 뻗자, 불꽃이 리안의 이름을 부르는 것만 같다.');
  await say(R_(), '(성화여… 저를 인정해 주세요. 저도 스승님처럼 누군가를 지키는 불꽃이 되고 싶어요.)');
  Snd.sfx('ice'); flash('#9ad8ff', 0.6); shake(5);
  await wait(0.6);
  await say('???', '…그 불꽃, 잠시 빌려 가겠다.');
  P.flags.tScene = 1; Snd.sfx('door');
  const dx = ev('altar').x - 70 - 300;
  const k = { type: 'npc', id: 'kaelT', look: 'kael', name: '카엘', x: dx - 60, y: al.y, face: 1, t: 0, vx: 0 };
  const a = { type: 'npc', id: 'cultA', look: 'cultist', name: '교단원', x: dx - 130, y: al.y, face: 1, t: 0, vx: 0 };
  const b = { type: 'npc', id: 'cultB', look: 'cultist', name: '교단원', x: dx - 180, y: al.y, face: 1, t: 0, vx: 0 };
  World.ents.push(k, a, b);
  heroFace(-1); await wait(0.3);
  Snd.music('citadel');
  await Promise.all([npcWalk(k, al.x - 170, 60), npcWalk(a, al.x - 250, 60), npcWalk(b, al.x - 300, 60)]);
  await say(R_(), '누, 누구세요? 사원은 화로지기 외에는 출입이…');
  await say('카엘', '알고 있다. 나도 한때 이곳의 화로지기였으니까.');
  await say('카엘', '비켜라, 꼬마. 이 불꽃은 너무 오래 타올랐다.');
  await say(R_(), '안 돼요! 성화가 꺼지면 마을이—');
  // the theft
  Snd.sfx('quake');
  for (let i = 0; i < 70; i++) { emit(ax + rnd(-40, 40), ay + rnd(-10, 50), 2, { cols: ICE, smin: 20, smax: 60, grav: -20, layer: 1 }); shake(2); await frame(); }
  flash('#ffffff', 1); Snd.sfx('bigboom');
  P.flags.stolen = 1;
  for (let k2 = 0; k2 < 3; k2++) { const ang = [Math.PI * 1.1, -Math.PI * 0.5, -0.1][k2]; emit(ax, ay, 40, { ang, spread: 0.15, smin: 250, smax: 500, lmax: 1.2, size: 8, grav: 0, drag: 0.99, layer: 1 }); }
  await wait(1.2);
  await say('카엘', '…흩어졌나. 성화 스스로 몸을 쪼개 달아나다니.');
  await say('카엘', '상관없다. 세 개의 불씨, 하나도 남김없이 얼려주지.');
  await say('카엘', '견습생. 엘다에게 전해라. 「서리골의 밤을 기억하느냐」고.');
  await npcWalk(k, k.x - 400, 90); P.flags.kaelGone = 1; k.cond = () => false;
  a.face = 1;
  await say('교단원', '카엘님의 길을 막는 자는 얼려버리겠다!');
  await say('', `【전투】 ${keyName('atk')} 키를 누르면 「불꽃탄」을 쏜다. 화염 스킬을 쓰거나 피해를 입으면 「열기」가 쌓인다.`);
  a.cond = () => false;
  const r = await battle(['cultist0'], { x: a.x, canLose: 1 });
  if (World.hero.dead) { World.hero.dead = false; World.hero.inv = 2; }
  if (r === 'lose') { const s = stats(); P.hp = Math.max(1, Math.floor(s.hp / 2)); await say('교단원', '흥, 겨우 이 정도인가. 화로지기도 별것 아니군!'); }
  else await say('교단원', '크윽… 견습 주제에…! 후퇴한다!');
  a.cond = b.cond = () => false;
  P.flags.tScene = 2; Snd.sfx('door');
  const el = { type: 'npc', id: 'eldaRun', look: 'elda', name: '엘다', x: ev('altar').x - 520, y: al.y, face: 1, t: 0, vx: 0 };
  World.ents.push(el);
  Snd.music('sad');
  await npcWalk(el, World.hero.x - 50, 140); heroFace(-1);
  await say('엘다', '리안! 무사하냐!');
  await say(R_(), '카엘이라는 사람이었어요. 스승님께… 「서리골의 밤을 기억하느냐」고 전하라고….');
  await say('엘다', '……!');
  await wait(0.6);
  await say('엘다', '…카엘. 결국 그 아이가….');
  await say('엘다', '내 첫 번째 제자였다. 누구보다 불을 잘 다루던… 그리고 누구보다 불을 두려워하던 아이.');
  await say('엘다', '성화는 완전히 꺼지지 않았다. 위험을 느끼고 스스로 세 개의 불씨로 갈라져 달아난 게다.');
  await say('엘다', '옛 화로지기들은 이런 날을 대비해 세 곳에 사당을 지어 두었지. 불씨들은 그곳으로 날아갔을 거다.');
  await say('엘다', '평원 끝 속삭임 숲의 「바람의 사당」. 평원 땅밑 잿불 광산의 「대지의 사당」. 그리고 북쪽 고개 너머 서리 설원의 「서리의 사당」.');
  await say('엘다', '나는 남은 힘으로 마을에 결계를 쳐서 추위를 막아야 한다. 그러니… 리안, 네가 가야 한다.');
  await say('엘다', '의식은 아직 끝나지 않았다. 세 불씨를 모아 성화를 되살려라. 그것이 너의 마지막 시험이다.');
  await give('potion', 3, true); P.gold += 100; Snd.sfx('coin');
  await say('', '회복 물약 3개와 100 골드를 받았다!');
  await say('엘다', '불꽃이 자라면 네 갈래 길이 보일 게다. 소환, 검, 큰 마법, 용암. 하나만 파도 좋고 섞어도 좋다. 손에 맞는 것부터 익히거라. 자, 가거라. 마을 동쪽 길로 나가면 엠버 평원이다.');
  P.flags.tScene = 0;
  await npcWalk(el, ev('eldaT') ? ev('eldaT').x : el.x + 300, 70); el.cond = () => false;
  toast(`메뉴(${keyName('menu')}) → 스킬 트리에서 스킬 포인트를 사용할 수 있다`, '#ffb02e');
  Snd.music('sad');
}
async function treantScene() {
  if (P.flags.ember1) return;
  const al = ev('altar1');
  await heroWalk(al.x - 330); heroFace(1);
  await say('', '사당 위에서 얼어붙은 불씨가 깜빡인다. 그 앞을 검은 말 한 마리가 지키고 있다. 갈기마다 푸른 서리가 타오른다.');
  Snd.sfx('roar'); shake(5);
  await say('서리갈기 악몽마', '…차가워… 추워… 따뜻한 것… 내놔… 그 불씨… 나의 것…!');
  await say(R_(), '저 불씨는 성화의 조각이야. 돌려받겠어!');
  const r = await battle(['treant'], { x: al.x - 80, arena: [126 * TS, 146 * TS], music: 'boss' });
  if (r !== 'win') return;
  P.flags.ember1 = 1;
  await say('', '악몽마의 갈기에서 서리가 녹아내리자, 검은 말은 조용히 잠들 듯 쓰러져 안개처럼 흩어졌다.');
  const ax = al.x, ay = al.y - 40;
  Snd.sfx('learn');
  for (let i = 0; i < 60; i++) { emit(ax, ay, 3, { smin: 20, smax: 90, layer: 1 }); await frame(); }
  flash('#ffb02e', 0.6);
  P.flags.igni = 1;
  await say('???', '…따뜻해. 너, 화로지기의 냄새가 나.');
  await say('이그니', '안녕! 나는 이그니. 성화에서 떨어져 나온 불씨… 「바람의 불씨」야!');
  await say('이그니', '저 말은 원래 사당을 지키던 착한 정령이었어. 누가 뿌린 서리 때문에 미쳐버렸던 거야.');
  await say(R_(), '카엘이야. 성화를 꺼뜨리고, 불씨를 전부 얼리겠다고 했어.');
  await say('이그니', '흐응… 그럼 서둘러야겠다! 다른 형제들이 느껴져. 평원 땅속 깊은 곳에서… 대지의 불씨가 울고 있어.');
  await say('이그니', '평원 한가운데 갱도 입구를 얼음이 막고 있었지? 내 불이면 녹여 볼 수 있을지도 몰라. …교단이 무슨 짓을 해 뒀을지는 모르지만. 같이 가 보자, 리안!');
  const s = stats(); P.hp = s.hp; P.mp = s.mp;
  Snd.sfx('lvl');
  await say('', '바람의 불씨 「이그니」가 함께하게 되었다! 불씨의 온기로 HP와 MP가 회복되었다.');
  await say('이그니', `아, 그리고! 리안 안의 불꽃이 꽤 자랐어. Lv ${PATH_LV}이 되면 스킬 트리의 네 갈래 기술이 열려. 어느 것이든 섞어서 익혀도 돼. 많이 찍은 갈래의 능력치가 오르니까, 네 불꽃 모양은 네가 정하는 거야!`);
}
async function golemScene() {
  if (P.flags.ember2) return;
  const al = ev('altar2');
  await heroWalk(al.x - 360); heroFace(1);
  await say('이그니', '저기야! 대지의 불씨가… 제단 위에서 울고 있어!');
  shake(6); Snd.sfx('quake');
  await say('', '용암 웅덩이가 끓어오르더니, 붉은 갈기를 두른 거대한 마수가 기어 나온다. 불씨에서 새어 나오는 열기를 게걸스럽게 들이켜고 있다.');
  Snd.sfx('roar');
  await say('이그니', '불씨의 열을 먹고 저렇게 커진 거야! 조심해, 리안. 저 녀석은 불을 먹어. 불꽃이 잘 안 통할 거야!');
  await say('이그니', '숨을 들이쉴 때 붉은 줄이 보이면 그 높이를 피해! 바닥이 흔들리면 점프!');
  const r = await battle(['crystal'], { x: al.x - 120, arena: [101 * TS, 121 * TS], music: 'boss' });
  if (r !== 'win') return;
  P.flags.ember2 = 1;
  await say('', '이프리트가 식어 검은 바위가 되어 무너지고, 제단 위의 흙빛 불씨가 천천히 떠올랐다.');
  for (let i = 0; i < 50; i++) { emit(al.x, al.y - 40, 3, { cols: ['#fff0a0', '#ffb040', '#c87a2a'], smin: 20, smax: 90, layer: 1 }); await frame(); }
  Snd.sfx('learn'); flash('#ffd080', 0.6);
  await say('이그니', '형제여…! …응, 응. 하나가 됐어. 대지의 힘이 느껴져!');
  await say('이그니', '…잠깐, 리안. 대지의 불씨가 뭔가를 보여주려고 해. 성화가 지켜본… 오래된 기억이야.');
  Snd.music('sad');
  await narrate([
    '15년 전. 북쪽 서리 왕국과의 전쟁이 한창이던 겨울.',
    '왕국의 궁정 마법사 엘다에게 명령이 내려왔다.',
    '「적군의 보급로인 국경 마을, 서리골을 불태워라.」',
    '엘다는 망설였다. 그러나 명령은 명령이었다.',
    '그날 밤, 서리골은 붉은 불길에 휩싸였다. 군인도, 농부도, 아이도 가리지 않고.',
    '잿더미 속에서 엘다는 한 소년을 발견했다. 온몸에 화상을 입은 채 눈 속에서 떨고 있던 아이.',
    '엘다는 아이를 하르벤으로 데려와 제자로 키웠다. 진실은 끝내 말하지 못한 채로.',
    '그 아이의 이름은 — 카엘이었다.',
  ], { bg: '#1a0604', col: '#ffb09a', embers: 1 });
  await say(R_(), '…스승님이… 서리골을….');
  await say('이그니', '리안….');
  await say('이그니', '불씨는 거짓말을 못 해. 하지만 불씨가 보여주는 건 그날 밤뿐이야. 그 뒤의 15년은… 엘다에게 직접 물어봐야 해.');
  await say('이그니', '마지막 불씨는 북쪽 설원에 있어. 고갯길 빙벽은… 불씨 둘이면 조금은 녹일 수 있을지도 몰라.');
  await say('이그니', '…잠깐. 리안, 하르벤 쪽 하늘에 하얀 연기가 올라. 마을부터 가 보자!');
  const s = stats(); P.hp = s.hp; P.mp = s.mp;
  Snd.music('cave');
  if (P.lv < DEEP_LV) await say('이그니', `그리고 리안, Lv ${DEEP_LV}이 되면 네 갈래마다 깊은 기술 줄이 열릴 거야!`);
}
async function confessScene() {
  Snd.music('sad');
  const el = ev('eldaT');
  if (el) { await heroWalk(el.x - 60); heroFace(1); el.face = -1; }
  await say('엘다', '…돌아왔구나. 그 얼굴을 보니, 불씨가 보여준 모양이구나.');
  await say(R_(), '스승님. 서리골을… 정말 스승님이….');
  await say('엘다', '그래. 내가 불태웠다.');
  await say('엘다', '명령이었다고 변명할 수도 있겠지. 하지만 불을 붙인 건 내 손이었다. 그 밤의 비명은 지금도 귓가에 들린다.');
  await say('엘다', '카엘을 키운 것이 속죄였는지, 내 죄를 덮으려는 비겁함이었는지… 나도 모르겠구나.');
  const c = await choose(['스승님은 카엘을 아꼈잖아요', '왜 말하지 않았어요?']);
  if (c === 0) await say('엘다', '…그래. 그 아이를 아꼈다. 내 자식처럼. 그래서 더 말할 수 없었다. 진실을 알면 그 아이가 떠날까 봐.');
  else await say('엘다', '두려웠다. 그 아이의 눈에서 증오를 보게 될까 봐. …결국 이렇게 될 것을.');
  await say('엘다', '리안. 불은 그런 것이다. 쥐는 자에 따라 마을을 태우기도, 사람을 데우기도 하지.');
  await say('엘다', '카엘은 불이 없는 세상을 원하는 게다. 다시는 누구도 불타지 않는 세상을. 그 마음을… 나는 탓할 자격이 없구나.');
  await say('엘다', '하지만 성화가 사라지면 이 땅의 모든 생명이 얼어 죽는다. 그것만은 막아야 한다.');
  await say('엘다', '가거라, 리안. 마지막 불씨를 찾아라. 그리고… 카엘을 만나거든 전해다오—');
  await say('엘다', '…아니다. 그 말은, 내가 직접 해야겠지.');
  P.flags.confess = 1;
}
async function giantScene() {
  if (P.flags.ember3) return giantAfter(); // lost to Kael right after the giant: he is still here (2026-12-27)
  const al = ev('altar3');
  await heroWalk(al.x - 380); heroFace(1);
  Snd.sfx('quake'); shake(8);
  await say('', '얼음 제단 앞의 눈더미가 들썩이더니, 서리 갈기를 두른 거대한 마수가 몸을 일으킨다.');
  await say('하르둔', '불씨를 가지러 왔나, 작은 불꽃. 카엘과 약속했다. 이 불씨는 영원히 얼려 둔다.');
  await say(R_(), '카엘이 당신에게 뭘 약속했는데?');
  await say('하르둔', '영원한 겨울! 우리 서리 거인들이 다시 대지를 활보할 세상이다! 크하하하!');
  await say('이그니', '속지 마, 리안! 카엘이 거인을 이용하는 거야. …아니, 어쩌면 카엘도 누군가에게 이용당하는 건지도 몰라.');
  const r = await battle(['giant'], { x: al.x - 90, arena: [89 * TS, 109 * TS], music: 'boss' });
  if (r !== 'win') return;
  P.flags.ember3 = 1;
  await say('', '하르둔이 무릎을 꿇자, 얼음 제단 위의 푸른 불씨가 리안에게로 날아들었다.');
  for (let i = 0; i < 50; i++) { const t = i / 50; emit(lerp(al.x, heroCX(), t), lerp(al.y - 40, World.hero.y + 20, t), 3, { cols: ['#ffffff', '#cfeaff', '#7ab8f0'], smin: 10, smax: 50, layer: 1 }); await frame(); }
  Snd.sfx('learn'); flash('#bfe8ff', 0.7);
  await say('이그니', '다 모였어…! 바람, 대지, 그리고 서리. 성화의 세 조각이 전부!');
  await say('이그니', '봐, 리안! 나 엄청 멋있어졌지? 꼬리 끝이 파래!');
  { const s = stats(); P.hp = s.hp; P.mp = s.mp; }
  await giantAfter();
}
const rivalLeft = () => !!P.flags.ember3 && !P.flags.kaelRival && !P.flags.execQ && !P.flags.citSigil && !P.flags.gateCit && !P.flags.sirinDone && !P.flags.ending;
async function giantAfter() {
  if (!P.flags.kaelRival) { await say('', '…갑자기 공기가 얼어붙는다. 제단 반대편에서 서리가 사람의 형체로 뭉친다.'); if (!await kaelRivalFight([89 * TS, 109 * TS], heroCX() + 240)) return; }
  { const s = stats(); P.hp = s.hp; P.mp = s.mp; }
  await say('', '…등 뒤에서 눈 밟는 소리가 들린다.');
  const eS = { type: 'npc', id: 'eldaCome', look: 'elda', name: '엘다', x: World.hero.x - 400, y: World.hero.y + World.hero.h, face: 1, t: 0, vx: 0 };
  World.ents.push(eS); heroFace(-1);
  await npcWalk(eS, World.hero.x - 60, 90);
  await say('엘다', '역시 여기 있었구나. …이 냉기, 카엘이 다녀갔구나.');
  await say(R_(), '네. 싸웠어요. 그런데… 누군가의 목소리가 카엘을 끌고 갔어요.');
  await say(R_(), '스승님! 마을은요? 결계는…');
  await say('엘다', '마을 사람들이 화로마다 장작을 넣으며 결계를 지키고 있다. 이 늙은이 하나 빠진다고 무너지진 않아.');
  await say('엘다', '카엘은 북쪽의 얼음 성채에 있다. 성채를 감싼 장벽은 세 불씨 없이는 꿈쩍도 않겠지. …교단이 그 위에 무엇을 더 걸어 두었을지는 나도 모른다.');
  await say('엘다', '함께 가자, 리안. 이번엔… 내가 그 아이를 마주해야 한다.');
  await say('엘다', '나는 성채 앞에서 기다리마. 준비가 되면 오너라.');
  await npcWalk(eS, ev('eldaS') ? ev('eldaS').x : eS.x + 500, 110); eS.cond = () => false;
}
async function sirinScene() {
  if (P.flags.sirinDone) return;
  const fy = World.hero.y + World.hero.h, sx = 62 * TS;
  const si = { type: 'npc', id: 'sirinS', look: 'sirin', name: '시린', x: sx, y: fy, face: -1, t: 0, vx: 0 };
  World.ents.push(si); Snd.sfx('ice'); flash('#bfe8ff', 0.4);
  await heroWalk(sx - 260); heroFace(1);
  await say('시린', '멈춰라, 하르벤의 화로지기. 이 너머는 카엘님의 왕좌다.');
  await say('시린', '나는 서리골에서 가족을 잃었다. 카엘님은 그런 우리에게 처음으로 「다시는 불타지 않아도 된다」고 말해준 분이다.');
  await say(R_(), '하지만 이 눈보라 때문에 북쪽 사람들도 얼어 죽어 가고 있어요!');
  await say('시린', '…알고 있다. 그래도 나는, 카엘님을 믿는다!');
  if (P.flags.archiveDone) { // M7 payoff: Sirin's name
    await say(R_(), '시린… 당신 이름, 세린에서 온 거죠? 첫 불을 함께 지킨 서리골의 얼음술사.');
    await say('시린', '…어떻게 그 이름을. 화로지기들이 비석에서 깎아 낸 이름을.');
    await say(R_(), '기록관에서 봤어요. 지운 건 잘못이었어요. 그러니까 이번엔 같이 바로잡아요. 얼려서가 아니라.');
    await say('시린', '…늦었다. 심장은 그 이름의 슬픔까지 먹고 자랐어. 나도, 이미….');
  }
  if (P.flags.runeDone) { // 「재의 룬」 payoff: Orin's message
    await say(R_(), '하르벤의 오린 할아버지가 전해 달래요. 도망친 꼬마 오린이 미안하다고. 수호자들은 당신을 잊지 않았다고.');
    await say('시린', '…오린? 그 울보가… 살아 있었어?');
    await say('시린', '(얼음 가면 아래로, 아주 잠깐 사람의 표정이 스친다.)');
  }
  if (P.flags.kaelAlly && [1, 2, 3].some(i => P.flags['br' + i])) { // 50차-1 payoff (11ze): Rian did the bread round
    await say(R_(), '감옥에 빵, 제가 대신 넣었어요. 쪽지도 읽었어요.');
    await say('시린', '…! 얼어 있었을 텐데.');
    await say(R_(), '데웠어요. 다들 집 이야기를 했어요.');
    await say('시린', '…그런가. 그럼 됐다. 이제 내가 어떻게 되든.');
  }
  if (P.flags.kaelAlly) {
    await say('카엘', '시린. 이제 그만해라.');
    await say('시린', '카엘님…? 왜 그 화로지기 곁에…');
    await say('카엘', '심장의 목소리를 듣지 마라. 놈이 원하는 건 구원이 아니라 우리의 슬픔이다.');
    await say('시린', '…이미 늦었습니다. 심장이… 저를 놓아주지 않아요…! 피하세요, 카엘님!');
  }
  si.cond = () => false;
  const r = await battle(['sirin'], { x: si.x, arena: [50 * TS, 70 * TS], music: 'boss' });
  if (r !== 'win') si.cond = null;
  if (r !== 'win') return;
  P.flags.sirinDone = 1;
  if (P.flags.kaelAlly) { await say('카엘', '…쉬어라, 시린. 끝나면 데리러 오마.'); await say('시린', '카엘님… 부디…'); }
  else await say('시린', '…부탁이다. 카엘님은 요즘 그분이 아니야. 저 심장이… 카엘님을…');
  await say('', '시린은 쓰러진 채 왕좌로 향하는 계단을 가리켰다.');
}
async function kaelScene() {
  if (P.flags.kaelAlly) return kaelThroneAlly();
  P.flags.kScene = 1;
  const k = ev('kaelK'), hrt = ev('heartE');
  const el = { type: 'npc', id: 'eldaK', look: 'elda', name: '엘다', x: World.hero.x - 40, y: World.hero.y + World.hero.h, face: 1, t: 0, vx: 0 };
  World.ents.push(el);
  await Promise.all([heroWalk(k.x - 260, 90), npcWalk(el, k.x - 320, 90)]); heroFace(1); el.face = 1; k.face = -1;
  await say('카엘', '왔군, 리안. …그리고, 스승님.');
  await say('엘다', '카엘.');
  await say('카엘', '불씨를 셋 다 모아 왔나. 고맙군. 덕분에 찾으러 다니는 수고를 덜었어.');
  await say('카엘', '스승님. 기억하십니까? 서리골의 밤을.');
  await say('엘다', '하루도 잊은 적 없다.');
  await say('카엘', '그런데 왜 말하지 않았습니까! 15년 동안! 당신의 불꽃이 내 가족을 태웠다는 걸!');
  await say('엘다', '…두려웠다. 네가 나를 미워하게 될까 봐. 그건 변명조차 되지 못한다는 걸 안다.');
  await say('엘다', '카엘. 모든 죄는 나에게 있다. 벌을 내리려거든 나에게 내려라. 세상에 내리지 말고.');
  await say('카엘', '벌? 아니요. 이건 구원입니다.');
  await say('카엘', '불이 있는 한 전쟁은 계속됩니다. 누군가는 또 명령을 받고, 누군가의 마을은 또 불타겠죠.');
  await say('카엘', '그러니 모든 불을 끄겠습니다. 얼어붙은 세상은 고요하니까. 아무도 다시는 불타지 않으니까.');
  const c = await choose(['당신의 슬픔은 이해해요. 하지만…', '얼어붙은 세상에선 아무도 살 수 없어!']);
  if (c === 0) { await say(R_(), '당신의 슬픔은 이해해요. 하지만 불을 모두 끈다고 그 밤이 사라지진 않아요.'); await say('카엘', '…이해한다고? 불에 타 본 적도 없는 네가?'); }
  else { await say(R_(), '얼어붙은 세상에선 아무도 살 수 없어! 그건 구원이 아니라 무덤이야!'); await say('카엘', '무덤이라도 좋다. 적어도 비명은 들리지 않으니까.'); }
  await say('이그니', '리안, 저 사람 뒤의 심장…! 저게 카엘의 슬픔을 먹고 있어! 카엘의 냉기는 전부 저기서 나오는 거야!');
  await say('카엘', '불씨를 내놓아라, 리안. 거부한다면… 너도 얼려주마.');
  k.cond = () => false;
  const r = await battle(['kael'], { x: k.x, arena: [13 * TS, 33 * TS], music: 'boss' });
  if (r !== 'win') { P.flags.kScene = 0; return; }
  Snd.music('silence');
  const ke = { type: 'npc', id: 'kaelDown', look: 'kael', name: '카엘', x: Math.min(World.hero.x + 160, hrt.x - 120), y: hrt.y, face: -1, t: 0, vx: 0 };
  World.ents.push(ke);
  await heroWalk(ke.x - 90, 90); heroFace(1);
  await say('', '카엘이 무릎을 꿇었다. 주위를 뒤덮던 냉기가 조금씩 옅어진다.');
  await say('카엘', '…왜지. 왜 그 불꽃은… 그렇게 따뜻하지.');
  await say(R_(), '불은 태우기만 하는 게 아니에요. 스승님이 가르쳐 주셨어요. 데우기도 한다고.');
  await say('카엘', '…데운다, 라.');
  Snd.sfx('quake'); shake(10); flash('#9ad8ff', 0.6);
  await wait(0.6);
  await say('???', '…약하구나, 그릇이여. 슬픔이 다한 그릇은 쓸모가 없다.', { top: 1 });
  await say('카엘', '크윽…! 심장이… 나를…!');
  await say('겨울의 심장', '천 년 전, 나를 이 땅 밑에 가둔 그 불꽃. 오늘 너희와 함께 영원히 얼려주마.', { top: 1 });
  for (let i = 0; i < 40; i++) { emit(ke.x, ke.y - 40, 3, { cols: ICE, smin: 40, smax: 120, layer: 1, grav: -80 }); emit(hrt.x, hrt.y - 60, 2, { cols: ICE, smin: 60, smax: 160, layer: 1 }); await frame(); }
  await say('엘다', '카엘!!');
  await npcWalk(el, ke.x - 30, 200); el.face = 1;
  Snd.sfx('fire'); flash('#ff7a1a', 0.8);
  for (let i = 0; i < 50; i++) { emit(el.x, el.y - 40, 4, { cols: FIRE, smin: 60, smax: 200, layer: 1 }); emit(el.x + 20, el.y - 60, 2, { cols: ICE, smin: 40, smax: 120, layer: 1 }); await frame(); }
  P.flags.kScene = 2; el.look = 'eldaWeak';
  await say('엘다', '…이번엔, 지켜주마. 그때 지키지 못한 만큼.');
  await say('카엘', '스승님…!');
  await say('엘다', '리안… 지금이다. 세 불씨를… 하나로…!');
  await say('이그니', '리안! 나를 써! 우리 셋을 전부 태워서— 지금 이 순간만큼은, 우리가 성화가 되는 거야!');
  Snd.sfx('learn'); flash('#ffffff', 1); shake(8);
  const hx = heroCX(), hy = World.hero.y + 20;
  for (let i = 0; i < 60; i++) { emit(hx, hy, 6, { cols: [...HOLY, ...FIRE.slice(1, 4)], ang: -Math.PI / 2, spread: 0.5, smin: 100, smax: 300, layer: 1 }); await frame(); }
  await say('', '세 불씨가 리안의 불꽃과 하나가 되었다! 「성화의 가호」 — 모든 능력 상승, HP·MP·열기 최대!');
  const s = stats(); P.hp = s.hp; P.mp = s.mp;
  const H = World.hero; H.heat = 100; H.buffs.mag = { t: 90, v: 0.5 }; H.buffs.def = { t: 90, v: 0.5 };
  ke.cond = () => false; el.cond = () => false;
  const r2 = await battle(['heart'], { x: hrt.x - 40, arena: [13 * TS, 33 * TS], music: 'final' });
  if (r2 !== 'win') { P.flags.kScene = 0; return; }
  P.flags.kaelDone = 1;
  await say('겨울의 심장', '…불꽃이여… 너희는… 언제나… 잠깐… 타오를 뿐…', { top: 1 });
  await say(R_(), '잠깐이면 충분해. 그 잠깐을 끝없이 이어 가는 게, 화로지기니까.');
  Snd.sfx('bigboom'); flash('#ffffff', 1); shake(14);
  await wait(1);
  await endingScene();
}
// conditional ending lines live in one table: [condition, line]. Later chapters push their own rows (11f_eve: kept promises).
const ENDING_LINES = [
  [() => P.flags.archiveDone, '봄이 오기 전, 사원 아래 첫 화로지기의 비석 옆에 천 년 만에 이름 하나가 다시 새겨졌다. 「서리골의 세린」.'],
  [() => P.flags.runeDone, '하르벤의 늙은 룬새김꾼은 그해 봄, 새 비석에 수호자들의 이름을 하나씩 새겼다. 맨 마지막 줄은 비워 두었다. 돌아올 사람을 위해.'],
  [() => P.flags.pilgrimDone, '북쪽 순례길의 봉인 비석 다섯은 그 뒤로 한 번도 갈라지지 않았다. 봉인은 다시 지켜졌다.'],
];
function endingLines() { return ENDING_LINES.filter(r => r[0]()).map(r => r[1]); }
async function endingScene() {
  await fadeTo(1, 1);
  Snd.music('ending');
  await narrate([
    '겨울의 심장이 부서지자, 북쪽 하늘을 뒤덮었던 눈보라가 거짓말처럼 걷혔다.',
    '엘다는 마지막 불꽃을 모두 태워 카엘을 지켜냈고, 다행히 숨은 붙어 있었다.',
    '리안과 이그니, 그리고 두 사람은 함께 하르벤으로 돌아왔다.',
  ], { embers: 1 });
  P.flags.ending = 1; P.flags.eldaLeft = 1;
  World.hero = null; World.load('temple', 'start'); P.map = 'temple';
  { const al0 = ev('altar'); World.hero.x = al0.x - 100; heroFace(1);
    World.ents.push({ type: 'npc', id: 'kaelEnd', look: 'kael', name: '카엘', x: al0.x + 140, y: al0.y, face: -1, t: 0, vx: 0, talk: async () => say('카엘', '…따뜻하군. 이 불을 증오했던 시간이 꿈만 같다.') });
    World.ents.push({ type: 'npc', id: 'eldaEnd', look: 'eldaWeak', name: '엘다', x: al0.x + 80, y: al0.y, face: -1, t: 0, vx: 0, talk: async () => say('엘다', '이제 네가 이 불의 주인이다, 화로지기.') }); }
  Game.stack = [WorldMode];
  P.flags.ending = 0;
  await fadeTo(0, 1);
  await runScript(async () => {
    await say('이그니', '자, 리안. 이제 우리가 돌아갈 차례야.');
    await say(R_(), '이그니… 사라지는 거야?');
    await say('이그니', '아니! 성화가 되는 거지, 사라지는 게 아니야. 언제나 여기서 하르벤을 데우고 있을게.');
    await say('이그니', '…그리고 가끔은 몰래 놀러 나올 거야. 히히.');
    P.flags.igniHide = 1;
    const al = ev('altar');
    const hx = heroCX(), hy = World.hero.y + 20;
    for (let i = 0; i < 40; i++) { const t = i / 40; emit(lerp(hx, al.x, t), lerp(hy, al.y - 40, t), 4, { smin: 10, smax: 40, layer: 1 }); await frame(); }
    P.flags.ending = 1; Snd.sfx('bigboom'); flash('#ffe890', 1);
    for (let i = 0; i < 60; i++) { emit(al.x, al.y - 40, 6, { ang: -Math.PI / 2, spread: 0.6, smin: 60, smax: 240, layer: 1, cols: [...HOLY, ...FIRE.slice(1, 4)] }); await frame(); }
    await say('', '성화가 다시 타올랐다. 그 어느 때보다 밝고, 따뜻하게.');
    await say('엘다', '…따뜻하구나. 천 년 동안 이 불꽃이 지켜 온 온기다.');
    await say('엘다', '내 불은 그 심장 앞에서 전부 타 버렸다. 이제 손끝에 성냥불 하나 피우지 못하겠지.');
    await say('엘다', '괜찮다. 이제 네 차례니까. …리안, 의식을 마치마. 너는 오늘부터 이 성화의 화로지기다.');
    await say('카엘', '…스승님. 저는 서리골로 돌아가겠습니다.');
    await say('카엘', '15년 동안 아무도 돌아가지 않은 땅입니다. 다시 집을 짓고, 흩어진 사람들을 불러 모으고….');
    await say('카엘', '리안. 성화의 불씨를 조금 나눠 줄 수 있겠나? 서리골에도… 화로가 하나쯤 있어야 할 것 같아서.');
    await say(R_(), '물론이죠!');
    await say('카엘', '불을 증오하던 내가 불을 들고 고향에 돌아가는군. …우습지.');
    await say('엘다', '아니, 카엘. 그게 바로 화로지기다.');
    P.flags.igniHide = 0;
    await narrate([
      '그해 겨울, 하르벤에는 다시 성화가 타올랐고,',
      '북쪽의 폐허 서리골에는 15년 만에 처음으로 굴뚝 연기가 피어올랐다.',
      ...endingLines(),
      '불은 태우기도 하고, 데우기도 한다.',
      '그것을 쥔 손이 무엇을 택하느냐에 따라.',
      '— 잿불의 계승자 · 끝 —',
    ], { embers: 1, col: '#ffe0b0' });
    await narrate([`플레이 시간 ${fmtTime(P.time)} · Lv ${P.lv} ${heroTitle()}\n\n끝까지 함께해 주셔서 고맙습니다!`, '엔딩 후에도 모험은 계속됩니다.\n잿불 광산 깊은 곳, 봉인된 돌문이 당신을 기다리고 있습니다…'], { embers: 1, col: '#ffd08a' });
    saveGame();
    toast('자동 저장되었습니다');
    toast('타이틀에 「카엘의 이야기」가 열렸다', '#9ad8ff');
  });
}
async function dragonScene() {
  if (P.flags.dragonDone) return;
  heroFace(1); Snd.sfx('roar'); shake(6); flash('#ff7a1a', 0.4);
  await say('', '둥지 한가운데, 불꽃의 날개를 두른 거대한 존재가 천천히 고개를 든다.');
  await say('이그나르', '…천 년 만이로군, 화로지기여.');
  await say('이그나르', '너희가 성화라 부르는 그 첫 불꽃은, 본디 나의 숨결에서 태어났다.');
  await say('이그나르', '그 불을 이어받을 자격이 있는지 시험해 주마. 나의 비늘은 웬만한 불꽃으로는 그을리지도 않으니, 각오해라!');
  const r = await battle(['dragon'], { x: 32 * TS, arena: [18 * TS, 38 * TS], music: 'boss' });
  if (r !== 'win') return;
  P.flags.dragonDone = 1;
  await say('이그나르', '크하하하! 훌륭하다! 천 년 동안 이토록 뜨거운 불은 처음이로구나.');
  await say('이그나르', '이것을 가져가라. 나의 불꽃이 깃든 지팡이와, 나의 심장의 조각이다.');
  await give('staff5'); await give('dheart');
  await say('이그나르', '잊지 마라, 작은 화로지기. 불은 꺼지지 않는 것이 아니라 — 이어지는 것이다.');
}
