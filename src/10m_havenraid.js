// ======================= M6 「하르벤 습격」 (2026-12-19 user: "본편 스토리 늘려주고 플탐 늘려줘") =======================
// After the earth ember, the cult raids the village while Rian is away. Two waves through the street, Mina frozen at her door,
// then the cult lieutenant Iska, who throws the tomb's lost history back at the hearthkeepers. It leads into Elda's confession.
// The north pass waits for it. Old saves that already heard the confession (or hold the frost ember) skip it.
mainQ.raidNeeded = () => P.flags.ember2 && !P.flags.havenRaid && !P.flags.confess && !P.flags.ember3 && !isKael();

ENEMIES.raidcult = { name: '교단 습격대원', sp: { key: 'pl_m_cultist', atk: 'pl_m_cultist_atk', fps: 6, mode: 'frost', scale: 1 }, look: 'cultist', ai: 'walk', hp: 230, atk: 22, def: 8, spd: 55, exp: 26, gold: 14, fire: 1.1 };
ENEMIES.raidhound = { name: '교단 사냥개', sp: { key: 'pl_m_wolf', fps: 10, mode: 'ice', scale: 1 }, art: 'wolf', pal: 'wolf_i', ai: 'dash', hp: 190, atk: 24, def: 7, spd: 95, exp: 24, gold: 10, fire: 1.2 };
ENEMIES.iska = { name: '교단 부관 이스카', sp: { key: 'm_wiz_f3', atk: 'm_wizcast_f3', fps: 8, mode: 'frost', fl: 1, scale: 1 }, look: 'priest', boss: 'iska', scale: 2.2,
  hp: 3600, atk: 28, def: 11, exp: 900, gold: 350, fire: 1, epi: '시린의 오른팔' };
BOSS.iska = Object.assign({}, BOSS.sirin, { phases: [{ hp: 0.5, say: '이스카: 불을 쥔 손이 얼마나 쉽게 사람을 태우는지, 너희는 모른다!' }] });
EQUIP.havenscarf = { slot: 'acc', name: '하르벤의 목도리', hp: 60, def: 6, res: 6, price: 0 };

async function havenRaidScene() {
  if (!mainQ.raidNeeded()) return;
  const f = P.flags, m = MAPS.village, h = World.hero;
  m.safe = 0; World.m.safe = 0; // no town regen while the street is a battlefield
  Snd.music('boss'); Snd.sfx('ice'); flash('#c4e8ff', 0.5); shake(5);
  await say('', '마을 어귀가 하얗게 얼어붙어 있다. 지붕마다 고드름이 칼날처럼 자라고, 어딘가에서 비명이 들린다.');
  await say('톰', '리안! 왔구나! 교단 놈들이 마을에 들이닥쳤어! 순찰대는 다 얼어붙었고…!');
  await say('이그니', '불씨를 둘이나 찾았다는 걸 알고 쳐들어온 거야! 리안, 막아야 해!');
  let r = await battle(['raidcult', 'raidhound', 'raidcult'], { x: h.x - 200, arena: [60 * TS, 89 * TS], canLose: 1 });
  if (r !== 'win') { m.safe = 1; return; }
  await say('톰', '저쪽 광장에도 더 있어! 미나네 집 쪽이야!');
  await heroWalk(44 * TS);
  r = await battle(['raidhound', 'raidcult', 'raidcult', 'raidhound'], { x: 38 * TS, arena: [28 * TS, 58 * TS], canLose: 1 });
  if (r !== 'win') { m.safe = 1; return; }
  const mina = World.ents.find(e => e.name === '미나');
  if (mina) { await heroWalk(mina.x + 60); heroFace(-1); }
  await say('', '미나가 집 문 앞에서 얼음 기둥 속에 갇혀 있다. 얼음 너머로 눈을 꼭 감고 있다.');
  await say(R_(), '미나! 조금만 참아!');
  Snd.sfx('melt'); for (let i = 0; i < 40; i++) { emit((mina ? mina.x : h.x), (mina ? mina.y : h.y) - rnd(0, 60), 2, { cols: [...FIRE.slice(0, 3), ...ICE.slice(1, 3)], smax: 80, layer: 1 }); await frame(); }
  await say('미나', '…오빠? 추웠어… 하얀 옷 입은 사람이, 불을 가진 사람은 다 얼려 버리겠대…');
  await say('미나', '그 사람, 사원 쪽으로 갔어! 할아버지 할머니들도 거기로 도망갔는데…!');
  // the lieutenant at the temple stairs
  await heroWalk(30 * TS);
  const iska = { type: 'npc', id: 'iskaS', look: 'priest', name: '이스카', x: 18 * TS, y: h.y + h.h, face: 1, t: 0, vx: 0 };
  World.ents.push(iska); Snd.sfx('ice');
  await say('이스카', '역시 왔군, 꼬마 화로지기. 불씨 두 개라… 시린 님께 좋은 선물이 되겠어.');
  await say(R_(), '마을 사람들을 얼린 건 당신이에요? 다들 불이랑 아무 상관 없는 사람들이라고요!');
  await say('이스카', '상관없다고? 이 마을은 천 년 동안 성화의 온기로 살았다. 그 온기가 무엇을 태우고 얻은 건지도 모른 채.');
  await say('이스카', '천 년 전 첫 불을 함께 피운 서리골의 이름을 비석에서 깎아 낸 건 누구지? 너희 화로지기다!');
  await say('이그니', '(…묘에서 본 그 얼음술사 얘기야.)');
  await say(R_(), '…그래도 그게 아이를 얼릴 이유는 안 돼요!');
  await say('이스카', '말로는 안 되겠군. 서리골의 이름으로!');
  iska.cond = () => false;
  r = await battle(['iska'], { x: 18 * TS, arena: [4 * TS, 40 * TS], music: 'boss', canLose: 1 });
  if (r !== 'win') { iska.cond = null; m.safe = 1; return; }
  f.havenRaid = 1; m.safe = 1; World.m.safe = 1;
  await say('', '이스카의 몸이 서리 안개로 흩어진다. 안개 속에서 마지막 목소리가 들린다.');
  await say('이스카', '…기억해 둬라. 시린 님은 복수를 하려는 게 아니다. 바로잡으려는 거다… 천 년 동안 지워진 것을.');
  Snd.music('village');
  await say('그레타 할머니', '리안… 고맙구나. 사원 안으로 피한 덕에 늙은이들은 다 무사하단다.');
  await say('그레타 할머니', '엘다가 제단에 남은 불을 전부 끌어다 문을 지켰어. 지금은… 많이 지쳐 있을 게다. 어서 가 보렴.');
  await say('톰', '이거, 우리 순찰대 목도리야. 마을을 지켜 준 사람한테 주는 거래. …이번엔 네 차례다, 리안.');
  await give('havenscarf'); gainExpW(1200); await give('hipotion', 3);
  toast('사원의 엘다에게');
}

{ // run it on entering the village
  const m = MAPS.village, prev = m.onEnter;
  m.onEnter = async () => { if (mainQ.raidNeeded()) { await havenRaidScene(); return; } if (prev) await prev(); };
}
// the north pass waits for the raid (before the beacons, M2)
wrapGate('plains', 'K', async () => {
  if (!mainQ.raidNeeded()) return false;
  await say('이그니', '리안, 잠깐! 마을 쪽 하늘이… 하얀 연기가 올라와. 하르벤에 무슨 일이 생긴 것 같아!');
  toast('주 임무: 하르벤으로');
  return true;
});
// Elda after the raid, before the confession scene takes over at the temple
{
  const ql = questList;
  questList = function () {
    const q = ql();
    if (q[0] && q[0][0] === '주 임무' && mainQ.raidNeeded()) q[0][1] = '하르벤 쪽 하늘에 하얀 연기가 오른다. 마을로 돌아가자.';
    else if (q[0] && q[0][0] === '주 임무' && P.flags.havenRaid && !P.flags.confess && !isKael()) q[0][1] = '교단의 습격을 막아 냈다. 사원의 엘다에게 가 보자.';
    return q;
  };
}
