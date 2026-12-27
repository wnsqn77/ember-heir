// ======================= 「봉인지기의 순례길」 (IDEAS 17차-4 / 18차 TOP 1, user: "계속 본편 스토리 늘려줘", "ㄱㄱ") =======================
// After the archive (M7), an optional old road from the shrine: five seal stones that Serin tended while she lived. Elda: "let us do a
// little of what Serin did". Rian warms each cracked stone with fire to set its ice again; a root knot of the heart bursts out each
// time, and each stone shows one line of Serin's diary. All five: the Winter Heart starts 5% weaker and the ending gets one more line.
// Skippable; Rian's run only.
mainQ.stonesSet = () => [1, 2, 3, 4, 5].filter(i => P.flags['pstone' + i]).length;
ENEMIES.frostroot = { name: '얼어붙은 뿌리 덩이', sp: { key: 'm_thing_f2', fps: 6, fl: 1, scale: 1 }, art: 'shroom', pal: 'shroom', ai: 'walk',
  hp: 380, atk: 38, def: 14, spd: 45, exp: 60, gold: 22, fire: 1.4, drop: [['hiether', 0.08]], aggro: 280 };
EQUIP.serinring = { slot: 'acc', name: '봉인지기의 반지', mag: 10, res: 16, mp: 20, price: 0 };

const SERIN_DIARY = [
  '「오늘도 비석의 얼음이 갈라졌다. 불을 쬐어 주면 다시 굳는다. 아르텐의 불은 아직 여기 남아 있다.」',
  '「남쪽 사람들은 얼음이 불을 끈다고 한다. 아니다. 얼음은 불이 넘치지 않게 둘레를 지켜 줄 뿐이다.」',
  '「아르텐이 늙었다. 그가 떠나면, 남쪽에서 나를 기억해 줄 사람이 있을까.」',
  '「화로지기회에서 편지가 왔다. 북쪽으로 물러나라고. 비석은 누가 돌보느냐고 물었지만 답이 없다.」',
  '「누군가 이 길을 다시 걷는다면, 불을 쬐어 주길. 불은 데우고, 얼음은 지킨다. 둘 중 하나만으로는 겨울을 넘기지 못한다. — 세린」',
];
const STONE_IGNI = [
  '얼음이 다시 굳었어! 불로 얼음을 지키다니… 이상한데, 기분 좋다.',
  '둘레를 지켜 준다… 불이 넘치지 않게. 우리가 반대로 배운 거였어.',
  '…아르텐은 기억했을 거야. 벽화에 같이 그려 넣었잖아.',
  '답이 없었구나. 그래서 비석이 천 년 동안 갈라지기만 한 거야.',
  '「불은 데우고, 얼음은 지킨다.」 이제 다섯 개 다 지켜졌어, 세린.',
];
async function setStone(n) {
  const k = 'pstone' + n;
  if (P.flags[k]) { await say('봉인 비석', SERIN_DIARY[n - 1]); return; }
  const h = World.hero;
  await say('', '금이 간 얼음 비석이다. 갈라진 틈에서 차가운 바람이 새어 나온다. 표면에 글씨가 반쯤 지워져 있다.');
  Snd.sfx('fire'); flash('#ffa630', 0.35);
  const e = World.ents.find(o => o.id === k); if (e) for (let j = 0; j < 22; j++) emit(e.x + rnd(-10, 10), e.y - rnd(10, 50), 1, { cols: FIRE, ang: -Math.PI / 2, spread: 0.6, smin: 40, smax: 120, size: 5, lmax: 0.6, layer: 1 });
  await say('', '손바닥의 불을 쬐자 갈라진 얼음이 천천히 녹았다가, 다시 단단하게 굳는다—');
  Snd.sfx('quake'); shake(5);
  await say('', '비석 밑에서 무언가 몸부림친다! 심장의 뿌리 덩이가 얼음을 뚫고 튀어나왔다!');
  const r = await battle(n === 5 ? ['frostroot', 'frostroot', 'wisp'] : n % 2 ? ['frostroot'] : ['frostroot', 'frostroot'], { x: h.x + h.face * 180, arena: [h.x - 9 * TS, h.x + 9 * TS], canLose: 1 });
  if (r !== 'win') return;
  P.flags[k] = 1; Snd.sfx('item');
  if (e) e.light = 110;
  await say('', '비석의 글씨가 다시 또렷해졌다.');
  await say('봉인 비석', SERIN_DIARY[n - 1]);
  await say('이그니', STONE_IGNI[n - 1]);
  const c = mainQ.stonesSet();
  toast(`봉인 비석 ${c}/5`, UI.accent);
  if (c === 5) {
    P.flags.pilgrimDone = 1;
    await say('', '길 전체에 낮은 울림이 번진다. 멀리 성채 쪽에서 들리던 고동이 한 박자 느려졌다.');
    await say(R_(), '심장이… 약해졌어. 세린이 천 년 전에 하던 일, 우리가 조금은 이어서 했나 봐.');
    await give('serinring'); gainExpW(1500);
  }
}
const stoneObj = n => ({ e: { type: 'obj', id: 'pstone' + n, prop: 'altar', light: 0, fire: () => !!P.flags['pstone' + n], fireY: 40, fireS: 1.2,
  fireCols: () => ['#ffffff', '#cfeaff', '#ffe070', '#ffa630', '#3a70c0'], talk: () => setStone(n) } });

MAPS.pilgrim = {
  name: '봉인지기의 순례길', theme: 'ice', bg: 'snow', music: 'snow', dark: 0.15, darkCol: '8,12,30', lv: [20, 23], warpOk: 1,
  rows: level(110, 22, A => {
    A.fill(0, 0, 109, 0, '.');
    A.ground(0, 14, 20); A.put(2, 19, 'D'); A.on(7, '!'); A.on(12, 'w');
    A.ground(15, 20, 18); A.ground(21, 26, 16); A.ground(27, 32, 14); A.on(30, '1'); A.on(24, 'w');
    A.ground(33, 46, 21); A.fill(33, 20, 46, 20, '^'); A.plat(35, 37, 13); A.plat(40, 42, 13); A.plat(44, 46, 12); A.plat(33, 34, 17); A.plat(45, 46, 17); A.put(41, 8, 'p'); // the two low ledges lead out of the spikes (nobody could climb out until 2026-12-27)
    A.ground(47, 60, 12); A.on(50, 'c'); A.on(57, '2'); A.on(54, 'r');
    A.ground(61, 78, 14); A.on(64, 'w'); A.on(70, '3'); A.on(75, 'r'); A.put(68, 9, 'p'); A.put(73, 7, 'p');
    A.ground(79, 84, 12); A.ground(85, 90, 10); A.on(88, '4'); A.on(82, 'w');
    A.ground(91, 109, 8); A.plat(95, 99, 4); A.put(97, 3, 'C'); A.on(100, '5'); A.on(93, 'r'); A.on(106, 'O'); A.put(84, 11, 'E');
  }),
  mons: { w: 'frostwolf', p: 'wisp', r: 'frostroot' },
  props: [['icecolumn', 10, 19], ['icecolumn', 29, 13], ['icecolumn', 52, 11], ['icecolumn', 63, 13], ['icecolumn', 67, 13], ['icecolumn', 73, 13], ['icecolumn', 77, 13], ['icecolumn', 104, 7]],
  legend: {
    'D': DOOR('snow2', 'pilJ', { sp: 'D', prop: 'gate' }),
    'O': DOOR('snow2', 'pilJ', { sp: 'O', prop: 'gate' }),
    '!': SIGN('「봉인지기 외에는 이 길을 걷지 말 것」 — 그 아래, 누군가 「봉인지기」를 긁어내고 「화로지기회」라고 덧새겼다.'),
    'c': SAVE({ prop: 'campfire' }),
    'C': CHEST('pg1', 'elixir'), 'E': CHEST('pg2', 'megapotion', 2),
    '1': stoneObj(1), '2': stoneObj(2), '3': stoneObj(3), '4': stoneObj(4), '5': stoneObj(5),
  },
};
// the way in: west of the archive stair, by the shrine
placeObj('snow2', 80, 13, 'Щ', { type: 'door', to: ['pilgrim', 'D'], sp: 'pilJ', prop: 'gate', r: 44,
  cond: () => !isKael() && !!P.flags.archiveDone && !P.flags.ending,
  locked: null });
{ // Elda's suggestion, once, the first time Rian passes the shrine after the archive
  const g = MAPS.snow2.legend.G && MAPS.snow2.legend.G.e;
  if (g) wrapGate('snow2', 'G', async () => {
    if (isKael() || !P.flags.archiveDone || P.flags.pilgrimTold || P.flags.ending) return false;
    P.flags.pilgrimTold = 1;
    await say('엘다', '리안. 기록관에서 나오는 길에 옛 표지를 봤다. 사당 서쪽으로 봉인지기들이 걷던 순례길이 남아 있다더구나.');
    await say('엘다', '세린이 돌보던 봉인 비석이 아직 그 길에 있을 게다. 천 년 동안 아무도 불을 쬐어 주지 않았겠지.');
    await say('엘다', '서두를 일은 아니다. 다만… 세린이 하던 일을 우리가 조금이라도 해 둔다면, 심장도 그만큼 약해질 게다.');
    toast('새 길: 봉인지기의 순례길 (사당 서쪽 문)');
    return false; // then the barrier's own message
  });
}
{ // all five stones: the heart starts 5% weaker
  const _spawn = spawnMon;
  spawnMon = function (id, x, y, o) {
    const m = _spawn.apply(this, arguments);
    if (m && id === 'heart' && P.flags.pilgrimDone && !isKael()) { m.hp = Math.round(m.hp * 0.95); }
    return m;
  };
}
{ // quest log
  const ql = questList;
  questList = function () {
    const q = ql();
    if (!isKael() && P.flags.pilgrimTold && !P.flags.ending) q.push(['봉인지기의 순례길', P.flags.pilgrimDone ? '완료' : `사당 서쪽 문 너머 옛길의 봉인 비석에 불을 쬐어 다시 굳히자. (${mainQ.stonesSet()}/5)`, !!P.flags.pilgrimDone]);
    return q;
  };
}
