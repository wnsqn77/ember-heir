// ======================= 「다섯 사슬의 탑」 오린의 장 2막 (IDEAS 20차-4; user: "본편 스토리 늘려줘", "진득하게 플레이하려면?") =======================
// After 「재의 룬」: Orin explains the "five chains". Four are broken; the fifth hangs in the wardens' tower north of the frost shrine.
// A vertical climb of five floors. Each floor ends at a rune pedestal door: name the three runes in the order the floor's inscription
// gives, holding them in the bag (they are keys, not spent). A wrong order wakes a warden statue. One warden's last record per floor.
// At the top the warden chief, turned to stone around the last chain, does not answer yet (his fight is IDEAS 20차-3). Rian's run only.
ENEMIES.towerguard = Object.assign({}, ENEMIES.runeguard2, { name: '탑의 룬 문지기', hp: 1100, atk: 34, def: 18, exp: 160, gold: 60,
  drop: [['rune_hwa', 0.12], ['rune_hoe', 0.12], ['rune_myeong', 0.12]] });
const RUNE_KO = { rune_hwa: '화(火)', rune_hoe: '회(灰)', rune_myeong: '명(明)' };
const TOWER_FLOORS = [ // order of runes at each door, the inscription (riddle) and one warden's last record
  { seq: ['rune_hwa', 'rune_hoe', 'rune_myeong'], hint: '「불이 먼저 타고, 재가 남고, 그 재 위로 빛이 든다.」',
    rec: '수호자 하겐의 기록 — 「사슬 다섯을 묶던 날, 우리는 이름을 하나씩 사슬에 새겼다. 잊지 않는 한 풀리지 않도록.」' },
  { seq: ['rune_myeong', 'rune_myeong', 'rune_hwa'], hint: '「새벽이 두 번 오고 나서야, 비로소 불을 지핀다.」',
    rec: '수호자 이르마의 기록 — 「막내 세린이 처음 얼음으로 사슬을 감쌌다. 불만으로는 녹아 버리던 자리를.」' },
  { seq: ['rune_hoe', 'rune_hwa', 'rune_hoe'], hint: '「재 사이에 불 하나. 꺼지지 않게 양쪽에서 감싼다.」',
    rec: '수호자 브렌의 기록 — 「남쪽 화로지기회가 사슬을 「낡은 미신」이라 불렀다. 지원이 끊겼다.」' },
  { seq: ['rune_myeong', 'rune_hoe', 'rune_hwa'], hint: '「빛이 저물어 재가 되고, 재는 다시 불씨가 된다.」',
    rec: '수호자 솔베의 기록 — 「그 밤, 꼬마 오린을 남쪽으로 보냈다. 스승은 「살아서 글자를 전해라」 하셨다. 아이는 울면서 갔다.」' },
  { seq: ['rune_hwa', 'rune_myeong', 'rune_myeong'], hint: '「불 하나에 빛 둘. 하나는 너의 것, 하나는 돌아올 이의 것.」',
    rec: '수호자장의 기록 — 「넷이 끊어졌다. 마지막 하나는 내 몸으로 묶는다. 세린, 오린… 이 문을 부탁한다.」' },
];
const FLOOR_Y = [80, 66, 52, 38, 24, 10]; // slab tops; the top room sits on 10
const towerOpen = () => !isKael() && !!P.flags.runeDone;

async function towerPedestal(k) {
  const f = P.flags, F = TOWER_FLOORS[k];
  if (f['ct' + k]) return say('', '룬 받침대. 세 홈에서 은은한 빛이 새어 나온다. 위층 문은 열려 있다.');
  await say('', `룬 받침대다. 홈이 세 개 파여 있고, 위에 글이 새겨져 있다. ${F.hint}`);
  const pick = [];
  for (let i = 0; i < 3; i++) {
    const ids = Object.keys(RUNE_KO);
    const c = await choose([...ids.map(id => `${RUNE_KO[id]}의 룬 (가방 ${P.inv[id] || 0})`), '그만둔다'], { cancel: 1 });
    if (c == null || c < 0 || c === 3) return say('', '룬을 거두었다.');
    pick.push(ids[c]);
  }
  const need = {}; for (const r of pick) need[r] = (need[r] || 0) + 1;
  if (Object.keys(need).some(r => (P.inv[r] || 0) < need[r])) { Snd.sfx('bad'); return say('', '가방의 룬이 모자라다. 홈이 차가운 채로 있다. (룬은 몬스터·정예·보스, 탑의 문지기가 떨어뜨린다)'); }
  if (pick.some((r, i) => r !== F.seq[i])) {
    Snd.sfx('bad'); shake(4);
    await say('', '룬이 붉게 번쩍이더니 튕겨 나왔다. 벽의 석상이 몸을 일으킨다!');
    await battle(['towerguard'], { x: World.hero.x - 160, canLose: 1 });
    return;
  }
  Snd.sfx('ult'); flash('#ffa630', 0.35);
  const e = World.ents.find(o => o.id === 'ctped' + k); if (e) for (let j = 0; j < 24; j++) emit(e.x + rnd(-14, 14), e.y - rnd(10, 50), 1, { cols: ['#fffaf0', '#ffe070', '#ffa630'], ang: -Math.PI / 2, spread: 0.5, smin: 40, smax: 140, size: 5, lmax: 0.7, layer: 1 });
  await say('', '세 룬이 차례로 불을 머금는다. 위층으로 가는 문의 사슬이 풀렸다. 룬은 다시 손에 돌아왔다.');
  f['ct' + k] = 1; gainExpW(80 + k * 40);
  toast(`다섯 사슬의 탑 ${k + 1}/5층 문 열림`, UI.accent);
  if (k < 4) setTimeoutW(1.2, () => toast(`새 맹세 「${OATHS[k].name}」 — 메뉴 특성 → 맹세`, '#ffe070'));
}
async function towerTop() {
  const f = P.flags;
  if (f.towerDone && f.chiefTold && !f.chiefDone) return chiefScene();
  if (f.towerDone) return say('', f.chiefDone ? '사슬이 풀린 자리. 돌가루만 남아 있다.' : '사슬을 감은 석상. 가슴의 룬 셋이 아주 느리게 깜빡인다. …오린을 기다리는 것 같다.');
  await say('', '탑 꼭대기. 거대한 석상이 굵은 사슬을 온몸에 감고 서 있다. 사슬 끝은 바닥을 뚫고 북쪽, 성채 쪽으로 이어진다.');
  await say('이그니', '이게… 다섯 번째 사슬. 아직 심장을 붙들고 있어!');
  await say('', '석상의 가슴에 새겨진 룬 셋이 깨어나 리안을 비춘다. 돌 속에서 낮은 목소리가 울린다.');
  await say('???', '…불을 든 아이. 오린은… 어디 있느냐.');
  await say(R_(), '하르벤에 계세요. 룬을 새기고, 아이들한테 글자를 가르치면서요.');
  await say('???', '살았구나…. 그러면 됐다. 사슬은 아직 놓을 수 없다. 심장이 잠들 때까지는.');
  await say('', '빛이 잦아들고, 석상은 다시 돌이 되었다.');
  await say('이그니', '수호자장… 마지막 수호자장이 아직 여기서 문을 지키고 있었어. 오린 할아버지한테 꼭 알려야 해.');
  const id = newGenId(); LOOT_PENDING[id] = Object.assign(genItem(rndi(3, 4), Math.max(18, P.lv + 1)), {}); LOOT_PENDING[id].sock = [null, null]; LOOT_PENDING[id].name = '수호자의 ' + LOOT_BASE[LOOT_PENDING[id].b].name; genMaterialize(id);
  await say('', '석상 발치에 수호자들이 남긴 물건이 놓여 있다.');
  await give(id); await give('gem_ice'); gainExpW(600);
  f.towerDone = 1;
  toast('「다섯 사슬의 탑」 완료', UI.accent);
}

// ---------- the tower: 48 x 84, five floors and the top room ----------
MAPS.chaintower = {
  name: '다섯 사슬의 탑', theme: 'ice', bg: 'citadel', music: 'citadel', dark: 0.3, darkCol: '6,10,26', lv: [20, 24], warpOk: 0,
  rows: level(48, 84, A => {
    A.fill(0, 0, 47, 83, '.');
    A.fill(0, 0, 1, 83, '#'); A.fill(46, 0, 47, 83, '#'); // walls
    for (const y of FLOOR_Y) A.fill(2, y, 45, y + 1, '#');
    A.fill(2, 82, 45, 83, '#');
    A.fill(2, 0, 45, 1, '#'); // roof
    // floor 1 (bottom): plain hall, a spike row and two platforms
    A.put(4, 79, 'D'); A.put(9, 79, 'a'); A.fill(18, 79, 21, 79, '^'); A.plat(17, 22, 76); A.put(28, 79, 'g'); A.put(34, 79, 'w'); A.put(38, 79, 'K'); A.put(41, 79, 'P'); A.put(43, 79, 'U');
    // floor 2: broken middle, climb over
    A.put(43, 65, 'V'); A.put(38, 65, 'b'); A.fill(22, 65, 27, 65, '^'); A.plat(21, 28, 62); A.put(32, 65, 'g'); A.put(14, 65, 'w'); A.put(9, 65, 'L'); A.put(6, 65, 'Q'); A.put(3, 65, 'X'); A.put(24, 61, 'p');
    // floor 3: stepping stones over a spike floor
    A.put(4, 51, 'Y'); A.put(8, 51, 'c'); A.fill(12, 51, 33, 51, '^'); A.plat(13, 15, 48); A.plat(19, 21, 46); A.plat(25, 27, 48); A.plat(30, 32, 46);
    A.put(37, 51, 'g'); A.put(40, 51, 'M'); A.put(42, 51, 'R'); A.put(44, 51, 'Z'); A.put(20, 45, 'p');
    // floor 4: high ledges, wraiths
    A.put(43, 37, 'v'); A.plat(30, 35, 33); A.plat(20, 26, 31); A.plat(10, 16, 33); A.put(23, 30, 'C'); A.put(28, 37, 'g'); A.put(16, 37, 'w'); A.put(13, 32, 'p'); A.put(33, 32, 'p'); A.put(7, 37, 'N'); A.put(5, 37, 'T'); A.put(3, 37, 'y');
    // floor 5: narrow hanging ledges over spikes
    A.put(4, 23, 'z'); A.put(8, 23, 'e'); A.fill(11, 23, 38, 23, '^'); A.plat(11, 13, 20); A.plat(17, 19, 18); A.plat(23, 25, 20); A.plat(29, 31, 18); A.plat(35, 37, 20);
    A.put(40, 23, 'O'); A.put(42, 23, 'W'); A.put(44, 23, 'u'); A.put(24, 17, 'p');
    // top room
    A.put(43, 9, 'j'); A.put(24, 9, 'J'); A.put(30, 9, 'f');
  }),
  mons: { g: 'towerguard', w: 'ghost', p: 'wisp' },
  legend: {
    'D': DOOR('snow2', 'ctIn', { sp: 'D', prop: 'gate' }),
    'a': SIGN('「수호자의 탑. 룬을 모르는 자는 오르지 말 것.」 — 아래에 작은 글씨로: 「오린, 화 회 명부터 외워라.」'),
    'b': SAVE({ prop: 'campfire' }), 'c': SAVE({ prop: 'campfire' }), 'e': SAVE({ prop: 'campfire' }),
    'K': SIGN(TOWER_FLOORS[0].rec), 'L': SIGN(TOWER_FLOORS[1].rec), 'M': SIGN(TOWER_FLOORS[2].rec), 'N': SIGN(TOWER_FLOORS[3].rec), 'O': SIGN(TOWER_FLOORS[4].rec),
    'C': CHEST('ct4c', 'rune_myeong'),
    // floor k pedestal and up/down doors
    'P': { e: { type: 'obj', id: 'ctped0', prop: 'altar', fire: () => !!P.flags.ct0, fireY: 40, fireS: 1, talk: () => towerPedestal(0) } },
    'Q': { e: { type: 'obj', id: 'ctped1', prop: 'altar', fire: () => !!P.flags.ct1, fireY: 40, fireS: 1, talk: () => towerPedestal(1) } },
    'R': { e: { type: 'obj', id: 'ctped2', prop: 'altar', fire: () => !!P.flags.ct2, fireY: 40, fireS: 1, talk: () => towerPedestal(2) } },
    'T': { e: { type: 'obj', id: 'ctped3', prop: 'altar', fire: () => !!P.flags.ct3, fireY: 40, fireS: 1, talk: () => towerPedestal(3) } },
    'W': { e: { type: 'obj', id: 'ctped4', prop: 'altar', fire: () => !!P.flags.ct4, fireY: 40, fireS: 1, talk: () => towerPedestal(4) } },
    'U': DOOR('chaintower', 'f1', { sp: 'u0', prop: 'gate', lock: () => !!P.flags.ct0, locked: () => say('', '사슬이 감긴 문. 옆의 룬 받침대가 열쇠인 것 같다.') }),
    'V': DOOR('chaintower', 'u0', { sp: 'f1', prop: 'gate' }),
    'X': DOOR('chaintower', 'f2', { sp: 'u1', prop: 'gate', lock: () => !!P.flags.ct1, locked: () => say('', '사슬이 감긴 문. 옆의 룬 받침대가 열쇠인 것 같다.') }),
    'Y': DOOR('chaintower', 'u1', { sp: 'f2', prop: 'gate' }),
    'Z': DOOR('chaintower', 'f3', { sp: 'u2', prop: 'gate', lock: () => !!P.flags.ct2, locked: () => say('', '사슬이 감긴 문. 옆의 룬 받침대가 열쇠인 것 같다.') }),
    'v': DOOR('chaintower', 'u2', { sp: 'f3', prop: 'gate' }),
    'y': DOOR('chaintower', 'f4', { sp: 'u3', prop: 'gate', lock: () => !!P.flags.ct3, locked: () => say('', '사슬이 감긴 문. 옆의 룬 받침대가 열쇠인 것 같다.') }),
    'z': DOOR('chaintower', 'u3', { sp: 'f4', prop: 'gate' }),
    'u': DOOR('chaintower', 'f5', { sp: 'u4', prop: 'gate', lock: () => !!P.flags.ct4, locked: () => say('', '마지막 사슬 문. 받침대의 룬이 차갑다.') }),
    'j': DOOR('chaintower', 'u4', { sp: 'f5', prop: 'gate' }),
    'J': { e: { type: 'obj', id: 'chief', prop: 'altar', fire: () => !P.flags.chiefDone, fireY: 60, fireS: 1.8, light: 140, fireCols: () => ['#fffaf0', '#c4e8ff', '#82b6e2', '#ffa630'], talk: () => towerTop() } },
    'f': SIGN('사슬에 이름 다섯이 새겨져 있다. 넷은 지워졌고, 마지막 줄만 남았다. 「세린」.'),
  },
};
// the way in: north of the frost shrine
placeObj('snow2', 100, 13, '⑥', { type: 'door', to: ['chaintower', 'D'], sp: 'ctIn', prop: 'gate', r: 44,
  cond: () => towerOpen(), locked: null });
// Orin's second act: the five chains (after 「재의 룬」), and his line once the tower is climbed
wrapTalk('village', '④', async () => {
  const f = P.flags; if (!towerOpen() || f.towerTold && !f.towerDone || f.towerOrin) return false;
  if (!f.towerTold) {
    await say('룬새김꾼 오린', '자네, 예언자 말을 기억하나. 「다섯 사슬」. 그건 비유가 아니었네.');
    await say('룬새김꾼 오린', '수호자들은 북쪽 깊은 곳의 무언가를 사슬 다섯으로 묶었어. 넷은 그 밤에 끊어졌지. …하나는 아직 서리 사당 북쪽 「수호자의 탑」 꼭대기에 있을 걸세.');
    await say('룬새김꾼 오린', '탑의 문은 룬으로 잠겨 있네. 층마다 받침대에 룬 셋을 순서대로. 순서는 벽에 수수께끼로 새겨져 있을 게야. 룬은 가방에 들고만 있으면 되네, 쓰이진 않아.');
    await say(R_(), '룬이 열쇠였구나. …다녀올게요.');
    f.towerTold = 1; toast('새 길: 다섯 사슬의 탑 (서리 사당 북쪽 문)');
    return;
  }
  await say(R_(), '탑 꼭대기에… 석상이 있었어요. 사슬을 몸에 감고. 할아버지를 찾았어요. 「살았구나, 그러면 됐다」고.');
  await say('룬새김꾼 오린', '…………스승님.');
  await say('룬새김꾼 오린', '원망하실 줄 알았네. 도망친 제자를. 오십 년 동안 그렇게 믿었어.');
  await say('룬새김꾼 오린', '고맙네, 리안. 언젠가 심장이 잠들면… 내가 직접 올라가 사슬을 풀어 드려야겠지. 그때는 같이 가 주게.');
  f.towerOrin = 1; gainExpW(200);
});
{
  const ql = questList;
  questList = function () {
    const q = ql(); const f = P.flags; if (isKael() || !f.towerTold) return q;
    const n = [0, 1, 2, 3, 4].filter(i => f['ct' + i]).length;
    q.push(['재의 룬 · 2막', f.towerOrin ? '완료' : f.towerDone ? '하르벤의 오린에게 탑 꼭대기의 일을 전하자.' : `서리 사당 북쪽 「다섯 사슬의 탑」을 오르자. 받침대 문 ${n}/5`, !!f.towerOrin]);
    return q;
  };
}
