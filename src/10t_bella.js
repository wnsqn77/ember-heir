// ======================= 교단 척후 벨라 (IDEAS 16차-3, user: "계속 본편 스토리 늘려줘") =======================
// A named cult scout who shadows Rian from the very start: the east end of the plains (first meeting: she runs once hurt),
// the middle of the forest (a fight with her hounds), and after the raid on Harven (M6), at the north pass, where she says why
// she joined the cult: she was a Frostvale orphan. A face for Iska's "erased Frostvale" line. Rian's run only.
ENEMIES.bella1 = { name: '교단 척후 벨라', sp: { key: 'pl_m_cultist', atk: 'pl_m_cultist_atk', fps: 7, scale: 1 }, look: 'cultist', ai: 'walk',
  hp: 260, atk: 10, def: 3, spd: 70, exp: 40, gold: 30, fire: 1 };
ENEMIES.bella2 = Object.assign({}, ENEMIES.bella1, { hp: 520, atk: 15, def: 5, spd: 75, exp: 80, gold: 50 });
ENEMIES.bella3 = Object.assign({}, ENEMIES.bella1, { hp: 1100, atk: 27, def: 10, spd: 80, exp: 220, gold: 120 });
EQUIP.bellacharm = { slot: 'acc', name: '벨라의 서리꽃 매듭', spd: 4, luk: 6, res: 6, price: 0 };

const bellaNpc = (x, y) => ({ type: 'npc', id: 'bellaN', look: 'cultist', name: '벨라', x, y, face: -1, t: 0, vx: 0 });
async function bellaFlee(b) {
  Snd.sfx('ice'); flash('#cfeaff', 0.4);
  for (let j = 0; j < 30; j++) emit(b.x + rnd(-20, 20), b.y - rnd(0, 60), 1, { cols: ICE, smin: 30, smax: 120, grav: -30, size: 6, lmax: 0.8, layer: 1 });
  World.ents = World.ents.filter(e => e !== b);
}

// 1) the plains, just before the forest
placeObj('plains', 118, 10, 'Ⅵ', { type: 'trig', w: 1, cond: () => !!P.flags.stolen && !P.flags.bella1 && !P.flags.ember1 && !isKael(), fn: async () => {
  if (P.flags.bella1 || isKael()) return;
  const h = World.hero;
  const b = bellaNpc(h.x + 220, h.y + h.h); World.ents.push(b); heroFace(1);
  await say('???', '거기까지. 숲에는 못 들어가.');
  await say('벨라', '교단 척후 벨라. 불씨를 찾으러 온 견습이 너구나? …생각보다 작네.');
  await say(R_(), '성화를 돌려줘! 카엘은 어디 있어?');
  await say('벨라', '알려 줄 리가. 대신 여기서 돌아가게 해 주지.');
  World.ents = World.ents.filter(e => e !== b);
  const r = await battle(['bella1'], { x: b.x, canLose: 1 });
  if (r !== 'win') return;
  const b2 = bellaNpc(h.x + 160, h.y + h.h); World.ents.push(b2);
  await say('벨라', '…윽. 불이 제법 맵잖아. 오늘은 여기까지야.');
  await bellaFlee(b2);
  P.flags.bella1 = 1;
  await say('리안', '달아났어… 저 사람, 또 올 거야. 눈빛이 그랬어.'); // Igni is not met until the first ember
} });

// 2) the middle of the forest
placeObj('forest', 64, 11, 'Ⅶ', { type: 'trig', w: 1, cond: () => !!P.flags.bella1 && !P.flags.bella2 && !P.flags.ember1 && !isKael(),
  fn: async () => {
    if (P.flags.bella2) return;
    const h = World.hero;
    const b = bellaNpc(h.x + 240, h.y + h.h); World.ents.push(b); heroFace(1);
    await say('벨라', '또 만났네, 견습. 이번엔 친구들도 데려왔어.');
    await say('벨라', '숲 끝 사당의 불씨는 교단이 얼려 놨어. 네가 녹이면 나는 혼나. …그러니까 미안하지만.');
    World.ents = World.ents.filter(e => e !== b);
    const r = await battle(['bella2', 'wolf', 'wolf'], { x: b.x, canLose: 1 });
    if (r !== 'win') return;
    const b2 = bellaNpc(h.x + 160, h.y + h.h); World.ents.push(b2);
    await say('벨라', '하… 하하. 진짜 화염술사네. …저기, 견습. 너는 왜 불을 지켜?');
    await say(R_(), '…사람들이 따뜻하게 살 수 있게요.');
    await say('벨라', '「사람들」이라. 그 안에 누가 들어가는지, 잘 생각해 봐.');
    await bellaFlee(b2);
    P.flags.bella2 = 1;
  } });

// 3) after the raid, the north pass
placeObj('plains', 95, 10, 'Ⅷ', { type: 'trig', w: 1, cond: () => !!P.flags.havenRaid && !!P.flags.bella2 && !P.flags.bella3 && !isKael(), fn: async () => {
  if (P.flags.bella3 || isKael()) return;
  const h = World.hero;
  const b = bellaNpc(h.x + 220, h.y + h.h); World.ents.push(b); heroFace(1);
  await say('벨라', '…이스카 님이 졌다며. 마을도 못 태웠고.');
  await say(R_(), '벨라. 너도 그날 마을에 있었어?');
  await say('벨라', '아니. 나는 빠지겠다고 했어. 그래서 지금 여기 있는 거고. 교단은 실패한 사람을 그냥 두지 않거든. …마지막으로 한 판만 하자.');
  World.ents = World.ents.filter(e => e !== b);
  const r = await battle(['bella3', 'raidhound'], { x: b.x, canLose: 1 });
  if (r !== 'win') return;
  const b2 = bellaNpc(h.x + 120, h.y + h.h); World.ents.push(b2);
  await say('벨라', '…졌다. 깔끔하게.');
  await say('벨라', '나 서리골 고아야. 15년 전 그 밤에 엄마 아빠가 다 타 버렸어. 남쪽 사람들은 우리를 받아 주지 않았고, 교단만 빵을 줬어.');
  await say('벨라', '그래서 들어간 거야. 정의 같은 거 아니야. …배고팠으니까.');
  await say(R_(), '…하르벤에 와. 스승님이, 서리골 사람들을 찾고 계셔. 문지기 브람 할아버지 식구도.');
  await say('벨라', '화로지기가? 웃기네. …그래도, 기억은 해 둘게.');
  await say('벨라', '이거 받아. 서리골 애들이 엄마한테 배우는 매듭이야. 나는 더 이상 쓸 데가 없어.');
  await give('bellacharm');
  await bellaFlee(b2);
  P.flags.bella3 = 1;
  await say('이그니', '…서리골 사람들은 어디서 만나도, 다 그날 밤에 멈춰 있네.');
} });
