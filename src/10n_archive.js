// ======================= M7 「얼어붙은 기록관」 (2026-12-19 user: "계속 본편 스토리 늘려줘") =======================
// After the frost ember, before the citadel barrier (M3), Elda sends Rian to the royal hearthkeepers' archive under the shrine.
// Three frozen records explain the erased name from the tomb (M5) and the raid (M6): the Winter Heart was sealed by Arten's fire
// AND Serin's ice; the royal council erased Serin and drove the frost mages north; with no keeper the seal starved, and the heart
// now feeds on Frostvale's grief. The warden's last record is the order that burned Frostvale 15 years ago.
// Old saves skip it: the barrier already open, the sigil already taken, Sirin down, or the ending seen.
mainQ.archiveNeeded = () => P.flags.ember3 && !P.flags.gateCit && !P.flags.citSigil && !P.flags.archiveDone && !P.flags.sirinDone && !P.flags.ending && !isKael();
mainQ.recordsRead = () => [1, 2, 3].filter(i => P.flags['arcRec' + i]).length;

ENEMIES.archguard = { name: '기록관 서리 갑주', sp: { key: 'm_skel_f2', fps: 8, fl: 1, scale: 1 }, art: 'knight', pal: 'knight', ai: 'heavy', hp: 460, atk: 40, def: 16, spd: 50, exp: 70, gold: 26, fire: 1.3 };
ENEMIES.archwarden = { name: '기록관의 파수 오르덴', sp: { key: 'm_skel_f2', fps: 8, fl: 1, scale: 2 } /* natural colours: the ice tints vanish on the blue archive walls */, art: 'knight', pal: 'knight', boss: 'archwarden', scale: 3,
  hp: 5600, atk: 46, def: 20, exp: 1700, gold: 500, fire: 1.2, epi: '지운 것을 지키는 자' };
BOSS.archwarden = Object.assign({}, BOSS.giant, { phases: [{ hp: 0.4, say: '오르덴: 지운 것은… 지운 채로 두어라…! 그것이 화로지기회의 명이다!' }] });
EQUIP.serinpin = { slot: 'acc', name: '세린의 머리핀', mag: 12, mp: 30, res: 10, price: 0 };

const ARC_REC = [
  '「끝나지 않는 겨울은 땅 밑에서 뛰는 하나의 심장이었다. 아르텐의 불이 그것을 몰아넣고, 서리골의 세린이 얼음으로 그 위를 덮어 봉했다.」',
  '「왕궁 화로지기회 결의 — 얼음술사는 불을 꺼뜨릴 수 있는 자다. 세린의 이름을 모든 비석과 기록에서 지우고, 그 족속을 북쪽으로 보낸다.」',
  '「봉인지기 세린이 죽은 뒤로 북쪽의 얼음은 돌보는 이가 없다. 심장은 슬픔을 먹으며 아주 천천히 깨어나고 있다. — 기록관장의 메모」',
];
const ARC_IGNI = [
  '심장을 가둔 건 불만이 아니었어… 불이랑 얼음이 같이 봉한 거야!',
  '불을 꺼뜨릴 수 있는 자라서… 지웠다고? 첫 불을 지켜 준 사람을?',
  '슬픔을 먹는 심장… 카엘의 냉기가 거기서 나온다고 했지. 서리골의 슬픔이라면, 넘쳐날 만큼 있었을 거야.',
];
const arcRec = n => ({ e: { type: 'obj', id: 'arcRec' + n, prop: 'icecolumn', light: 0,
  talk: async () => {
    const k = 'arcRec' + n;
    await say('', P.flags[k] ? '얼음 속 기록을 다시 읽는다.' : '얼음 기둥 속에 낡은 기록이 갇혀 있다. 손을 대자 얼음이 녹으며 글씨가 떠오른다.');
    await say('얼어붙은 기록', ARC_REC[n - 1]);
    if (!P.flags[k]) { P.flags[k] = 1; Snd.sfx('item'); await say('이그니', ARC_IGNI[n - 1]); toast(`얼어붙은 기록 ${mainQ.recordsRead()}/3`, UI.accent); if (mainQ.recordsRead() === 3) await say('', '기록관 깊은 곳에서 무언가 무겁게 풀리는 소리가 들렸다.'); }
  } } });

MAPS.archive = {
  name: '얼어붙은 기록관', theme: 'ice', bg: 'citadel', music: 'citadel', dark: 0.25, darkCol: '4,8,24', lv: [20, 23],
  rows: level(96, 20, A => {
    A.fill(0, 0, 95, 1, '#');
    A.ground(0, 14, 17); A.put(2, 16, 'D'); A.on(5, '!'); A.on(9, 'c');
    A.ground(15, 30, 15); A.plat(17, 22, 11); A.put(20, 10, '1'); A.put(25, 8, 'p'); A.on(28, 'g');
    A.ground(31, 44, 17); A.fill(33, 16, 41, 16, '^'); A.plat(32, 35, 13); A.plat(37, 41, 11); A.put(39, 6, 'p'); A.put(34, 12, 'C');
    A.ground(45, 60, 15); A.plat(46, 58, 9); A.ladder(47, 10, 14); A.put(55, 8, '2'); A.on(51, 'g'); A.on(58, 'g'); A.put(52, 5, 'p');
    A.ground(61, 70, 17); A.on(63, 'w'); A.on(67, '3'); A.plat(63, 67, 13); A.put(65, 12, 'E');
    A.fill(71, 2, 71, 16, '#'); A.on(70, 'X');
    A.ground(72, 95, 17); A.on(73, 'Y'); A.on(75, 'k'); A.on(79, 'Q'); A.on(92, 'B');
  }),
  mons: { g: 'archguard', p: 'wisp', w: 'frostwolf' },
  props: [['icecolumn', 8, 16], ['banner', 12, 10], ['icecolumn', 30, 14], ['banner', 52, 4], ['icecolumn', 60, 14], ['banner', 82, 10], ['icecolumn', 94, 16]],
  legend: {
    'D': DOOR('snow2', 'arcJ', { sp: 'D', prop: 'gate' }),
    '!': SIGN('왕궁 화로지기회 북방 기록관 — 허가 없는 자의 열람을 금한다.'),
    'c': SAVE({ prop: 'campfire' }), 'k': SAVE({ prop: 'campfire' }),
    'C': CHEST('ar1', 'megapotion', 2), 'E': CHEST('ar2', 'gold', 900),
    '1': arcRec(1), '2': arcRec(2), '3': arcRec(3),
    'X': DOOR('archive', 'Y', { sp: 'X', prop: 'gate', lock: () => mainQ.recordsRead() >= 3 || !!P.flags.archiveDone,
      locked: async () => say('', `얼음으로 봉한 문이다. 문 위에 기록 세 장의 문양이 새겨져 있다. (${mainQ.recordsRead()}/3)`) }),
    'Y': DOOR('archive', 'X', { sp: 'Y', prop: 'gate' }),
    'Q': TRIG(() => archiveScene(), { w: 1, cond: () => !P.flags.archiveDone }),
    'B': { e: { type: 'sp', id: 'arena' } },
  },
};
// the stair down from the shrine, east of the frost altar
placeObj('snow2', 88, 13, 'Ж', { type: 'door', to: ['archive', 'D'], sp: 'arcJ', prop: 'gate', r: 44,
  cond: () => !isKael() && !!(P.flags.archiveQ || P.flags.archiveDone) });

// the citadel barrier: before the cult sigil (M3), the archive
wrapGate('snow2', 'G', async () => {
  if (!mainQ.archiveNeeded()) return false;
  if (!P.flags.archiveQ) {
    P.flags.archiveQ = 1;
    await say('엘다', '잠깐, 리안. 성채에 들어가기 전에… 하나 더 확인해야 할 것이 있다.');
    await say('엘다', '네가 묘에서 본 얼음술사, 교단 부관이 외쳤다는 지워진 이름. 왕궁에 있을 때 그런 이야기는 한 번도 들은 적이 없었다.');
    await say('엘다', '하지만 왕궁 화로지기회는 이 사당 아래에 기록관을 하나 두었지. 북쪽의 일은 전부 그곳에 묻었다.');
    await say('엘다', '카엘을 마주하기 전에, 나는… 내가 받든 명령이 어디서 왔는지 알아야겠다. 함께 내려가 다오. 문은 제단 동쪽이다.');
    toast('주 임무: 얼어붙은 기록관');
  } else await say('엘다', '기록관 문은 제단 동쪽에 있다. 서두르자꾸나.');
  return true;
});

async function archiveScene() {
  if (P.flags.archiveDone) return;
  const sx = 88 * TS;
  await say('', '기록관 가장 안쪽. 얼음 책상 앞에 서리 갑주가 서 있다. 그 손에 봉인된 두루마리 하나가 들려 있다.');
  Snd.sfx('ice'); shake(4);
  await say('기록관의 파수 오르덴', '…화로지기가 이곳에 오다니. 무엇을 찾느냐.');
  await say(R_(), '지워진 이름이요. 그리고 15년 전 서리골을 태우라고 한 명령이요.');
  await say('기록관의 파수 오르덴', '지운 것은 지운 채로 두는 것이 이 땅의 평화다. 돌아가라. 아니면 너도 지워 주마!');
  const r = await battle(['archwarden'], { x: sx, arena: [72 * TS, 95 * TS], music: 'boss' });
  if (r !== 'win') return;
  P.flags.archiveDone = 1;
  await say('', '갑주가 무너지며 두루마리가 바닥을 구른다. 봉인 위에 왕궁 화로지기회의 문장이 찍혀 있다.');
  if (P.flags.vaylenDone) await say(R_(), '…이 문장. 봉화 길에서 베일런이 떨어뜨린 인장이랑 똑같아. 불꽃 셋을 둘러싼 고리.');
  Snd.sfx('item');
  await say('봉인된 두루마리', '「서리골에 얼음술사의 피가 다시 돈다는 보고가 있었다. 세린의 일을 되풀이할 수는 없다. 불로 정리하라. — 왕궁 화로지기회」');
  await say('이그니', '…15년 전 날짜야.');
  const el = { type: 'npc', id: 'eldaArc', look: 'elda', name: '엘다', x: World.hero.x - 260, y: World.hero.y + World.hero.h, face: 1, t: 0, vx: 0 };
  World.ents.push(el); heroFace(-1);
  await npcWalk(el, World.hero.x - 60, 90);
  await say('엘다', '…그래. 이 문장이었다. 그날 밤 내 손에 들려 있던 명령서도.');
  await say('엘다', '나는 마을을 지키기 위해서라고 들었다. 얼음술사가 다시 나타나면 불이 꺼진다고. 성화가 꺼지면 모두 죽는다고.');
  await say('엘다', '천 년 전에 한 번, 15년 전에 또 한 번. 우리는 같은 두려움으로 같은 사람들을 태웠구나.');
  await say(R_(), '스승님 잘못만은 아니에요. 하지만… 카엘한테는 이걸 꼭 말해야 해요.');
  await say('엘다', '알고 있다. 이번에는 도망치지 않으마.');
  await say('이그니', '리안, 정리해 보자. 심장은 불이랑 얼음이 같이 봉했고, 얼음 쪽 봉인지기가 지워지면서 약해졌어.');
  await say('이그니', '그리고 서리골의 슬픔을 먹고 깨어났어. 그래서 카엘을 고른 거야. 카엘은… 천 년짜리 상처의 맨 끝에 서 있는 거야.');
  await say(R_(), '그럼 시린도, 교단 사람들도 다 마찬가지네. …싸우러 가는 게 아니라, 끝내러 가는 거야.');
  await say('', '얼음 책상 서랍 안에 작은 머리핀이 남아 있다. 서리꽃 모양이다. 「세린」이라는 글자가 희미하게 새겨져 있다.');
  await give('serinpin'); gainExpW(2000); await give('megapotion', 2);
  World.ents = World.ents.filter(e => e !== el);
  toast('성채의 장벽으로 — 교단 결계가 남아 있다');
}

{ // quest log line
  const ql = questList;
  questList = function () {
    const q = ql();
    if (q[0] && q[0][0] === '주 임무' && mainQ.archiveNeeded() && (P.flags.archiveQ || World.id === 'archive'))
      q[0][1] = `서리의 사당 제단 동쪽 계단 아래 「얼어붙은 기록관」에서 기록 세 장을 읽고 가장 안쪽까지 가자. (${mainQ.recordsRead()}/3)`;
    return q;
  };
}
