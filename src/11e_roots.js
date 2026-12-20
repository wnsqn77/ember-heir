// ======================= M8 「심장의 뿌리」 (2026-12-19 user: "계속 본편 스토리 늘려줘") =======================
// After Sirin falls and the Frostvale prisoners are free (M4), the throne door still won't give: the heart's roots hold it shut.
// Sirin points Rian and Kael down to the root hollow under the inner citadel. Three roots drink grief; burning each one replays the
// grief it fed on: a mother hiding a boy in a snow cellar (Kael), a girl found in the ashes (Sirin), a hearthkeeper with a shaking
// hand (Elda). Then the root core. Kael walks with Rian the whole way (the hollow joins KAEL_MAPS).
// Old saves skip it: no ally Kael (the old throne fight), the heart down, or the ending seen. Rian's run only.
mainQ.rootsNeeded = () => P.flags.sirinDone && P.flags.kaelAlly && !P.flags.kaelDone && !P.flags.rootsDone && !P.flags.ending && !mainQ.cellsNeeded() && !isKael(); // cellsNeeded is false once Kael is an ally (28차-4)
mainQ.rootsBurnt = () => [1, 2, 3].filter(i => P.flags['root' + i]).length;
KAEL_MAPS.push('roots');

ENEMIES.rootling = { name: '슬픔 먹는 뿌리', sp: { key: 'm_thing_f2', fps: 6, fl: 1, scale: 1 } /* natural colours: the ice tints vanish in the dark hollow */, art: 'shroom', pal: 'shroom', ai: 'walk',
  hp: 640, atk: 56, def: 20, spd: 45, exp: 110, gold: 40, fire: 1.4, drop: [['hiether', 0.1]], aggro: 300 };
ENEMIES.rootcore = { name: '심장의 뿌리', sp: { key: 'm_thing_f2', fps: 6, fl: 1, scale: 3 }, art: 'treant', pal: 'treant', boss: 'rootcore', scale: 4,
  hp: 6800, atk: 58, def: 22, exp: 2200, gold: 900, fire: 1.3, epi: '천 년 동안 슬픔을 빨아올린 것' };
BOSS.rootcore = Object.assign({}, BOSS.treant, { phases: [{ hp: 0.45, say: '심장의 뿌리: …더… 슬퍼해라… 그래야… 겨울이… 끝나지 않는다…!' }],
  async summon(m) { Snd.sfx('roar'); for (let i = 0; i < 2; i++) addMon(m.phase ? 'ghost' : 'rootling', m.x - 40 - i * 70, World.arenaFloor, m); await bwA(m, 0.8); } });
// 28차-3 「창살을 쥔 뿌리」: stands still at the bars and lashes (spd 0), numbers beside the grief-eating root
ENEMIES.cellroot = Object.assign({}, ENEMIES.rootling, { name: '창살을 쥔 뿌리', hp: 720, atk: 54, def: 18, spd: 0, exp: 130, gold: 45, aggro: 260, drop: [] });
EQUIP.rootember = { slot: 'acc', name: '타고 남은 뿌리', mag: 14, hp: 60, res: 12, price: 0 };

// what each root fed on: [the grief, Kael, Igni / Rian]
const ROOT_ECHO = [
  { who: '서리골의 어머니', lines: ['카엘, 여기 들어가 있어. 눈 창고 안에. 무슨 소리가 나도 나오면 안 돼.', '…괜찮아. 엄마는 불 끄러 가는 거야. 금방 올게. 자장가 불러 줄까? 「눈이 오면 불을 지펴라, 아가야…」'],
    kael: ['…어머니 목소리다.', '나는 그 창고에서 사흘을 있었다. 나왔을 때는 아무도… 이 뿌리가 그 사흘을 열다섯 해 동안 빨아먹고 있었던 건가.'],
    rian: '…카엘. 그 노래, 끝까지 들었어요? 노인 한 분이 마지막 줄까지 기억하고 계세요. 끝나면 같이 들으러 가요.' },
  { who: '어린 시린', lines: ['(잿더미 속에서 여자아이가 울고 있다.) …아무도 없어. 다 타 버렸어.', '(검은 머리 소년이 목도리를 벗어 아이에게 감아 준다.) 「…나도 없어. 그러니까 같이 가자.」'],
    kael: ['…시린이다. 그 목도리, 아직도 하고 있었지.', '그 아이는 나를 따라온 게 아니었다. 혼자 남는 게 무서웠던 거다. 그걸 심장이 먹었다.'],
    rian: '시린은 끝까지 당신을 믿었어요. 그건 심장이 먹지 못한 거예요.' },
  { who: '15년 전의 엘다', lines: ['(불타는 마을 한가운데, 젊은 화로지기가 서 있다. 지팡이를 쥔 손이 떨린다.)', '「…이게 정말 지키는 일인가. 화로지기회여, 대답해 다오. …아무도 대답하지 않는구나.」'],
    kael: ['…그 사람도 떨고 있었군.', '열다섯 해 동안 나는 저 손이 떨리지 않았다고 믿었다. 그래야 미워할 수 있었으니까.'],
    rian: '스승님은 그날부터 한 번도 그 밤을 잊은 적이 없어요. 심장은… 스승님의 후회까지 먹고 있었던 거예요.' },
];

async function burnRoot(n) {
  const k = 'root' + n; if (P.flags[k]) return say('', '타 버린 뿌리에서 가는 연기가 오른다.');
  const E = ROOT_ECHO[n - 1], h = World.hero;
  await say('', '얼음 속을 파고든 굵은 뿌리가 맥박처럼 고동친다. 손을 대자 차가운 기억이 흘러든다.');
  flash('#cfeaff', 0.4); Snd.sfx('ice');
  for (const l of E.lines) await say(E.who, l);
  await say('카엘', E.kael[0]);
  await say('이그니', '리안, 태워! 기억이 아니라— 그걸 빨아먹는 뿌리를!');
  Snd.sfx('fire'); flash('#ffa630', 0.5); shake(6);
  await say('', '뿌리가 비명처럼 갈라지며 그 틈에서 뿌리 덩이들이 기어 나온다!');
  const r = await battle(n === 2 ? ['rootling', 'ghost', 'rootling'] : ['rootling', 'rootling'], { x: h.x + h.face * 200, arena: [h.x - 10 * TS, h.x + 10 * TS], canLose: 1 });
  if (r !== 'win') return;
  P.flags[k] = 1; Snd.sfx('item');
  await say('카엘', E.kael[1]);
  await say(R_(), E.rian);
  toast(`심장의 뿌리 ${mainQ.rootsBurnt()}/3`, UI.accent);
  if (mainQ.rootsBurnt() === 3) await say('', '굴 가장 깊은 곳에서 무언가 몸부림치는 소리가 울린다. 안쪽 얼음 문의 뿌리가 풀렸다.');
}
// a root knot on an altar stone: frost-blue pulse while it feeds, ember fire once burnt
const rootObj = n => ({ e: { type: 'obj', id: 'root' + n, prop: 'altar', light: 120, fire: () => true, fireY: 40, fireS: 2,
  fireCols: () => P.flags['root' + n] ? ['#fffaf0', '#ffe070', '#ffa630', '#c63a34', '#5a1e1e'] : ['#ffffff', '#cfeaff', '#7ab8f0', '#3a70c0', '#20408a'], talk: () => burnRoot(n) } });

MAPS.roots = {
  name: '심장의 뿌리 굴', theme: 'ice', bg: 'citadel', music: 'citadel', dark: 0.4, darkCol: '4,8,24', lv: [27, 30],
  rows: level(100, 18, A => {
    A.fill(0, 0, 99, 1, '#');
    A.ground(0, 12, 14); A.put(2, 13, 'D'); A.on(6, 'c'); A.on(10, '!');
    A.ground(13, 28, 12); A.plat(16, 23, 8); A.put(20, 7, '1'); A.on(26, 'g'); A.put(17, 7, 'C');
    A.ground(29, 44, 15); A.fill(31, 14, 42, 14, '^'); A.plat(31, 34, 11); A.plat(37, 41, 9); A.put(39, 5, 'p');
    A.ground(45, 60, 13); A.plat(47, 53, 9); A.ladder(50, 10, 12); A.on(57, '2'); A.on(48, 'g'); A.put(52, 8, 'E');
    A.ground(61, 72, 15); A.on(62, 'k'); A.plat(64, 70, 10); A.put(67, 9, '3'); A.put(69, 6, 'p');
    A.fill(73, 2, 73, 14, '#'); A.on(72, 'X');
    A.ground(74, 99, 14); A.on(75, 'Y'); A.on(81, 'Q'); A.on(95, 'B');
  }),
  mons: { g: 'rootling', p: 'ghost' },
  props: [['icecolumn', 8, 13], ['icecolumn', 28, 11], ['icecolumn', 44, 14], ['icecolumn', 60, 12], ['icecolumn', 86, 13], ['icecolumn', 98, 13]],
  legend: {
    'D': DOOR('citadel2', 'rtJ', { sp: 'D', prop: 'gate' }),
    '!': SIGN('얼음 벽에 손톱 자국이 남아 있다. 「여기서부터는 심장의 것이다. — 교단 사제」'),
    'c': SAVE({ prop: 'campfire' }), 'k': SAVE({ prop: 'campfire' }),
    'C': CHEST('rt1', 'megapotion', 2), 'E': CHEST('rt2', 'gold', 1200),
    '1': rootObj(1), '2': rootObj(2), '3': rootObj(3),
    'X': DOOR('roots', 'Y', { sp: 'X', prop: 'gate', lock: () => mainQ.rootsBurnt() >= 3 || !!P.flags.rootsDone,
      locked: async () => say('', `굵은 뿌리가 문을 칭칭 감고 있다. 굴 곳곳의 뿌리를 태워야 풀릴 것 같다. (${mainQ.rootsBurnt()}/3)`) }),
    'Y': DOOR('roots', 'X', { sp: 'Y', prop: 'gate' }),
    'Q': TRIG(() => rootsScene(), { w: 1, cond: () => !P.flags.rootsDone }),
    'B': { e: { type: 'sp', id: 'arena' } },
  },
};
// the way down: a crack in the inner citadel floor, behind Sirin
placeObj('citadel2', 80, 13, 'Ж', { type: 'door', to: ['roots', 'D'], sp: 'rtJ', prop: 'gate', r: 44,
  cond: () => !isKael() && !!(P.flags.rootsQ || P.flags.rootsDone) });

async function rootsScene() {
  if (P.flags.rootsDone) return;
  const sx = 90 * TS;
  await say('', '굴 가장 안쪽. 수백 갈래의 뿌리가 한데 엉켜 거대한 덩어리를 이루고 있다. 위로 뻗은 굵은 줄기가 천장을 뚫고 왕좌 쪽으로 이어진다.');
  Snd.sfx('roar'); shake(6);
  await say('심장의 뿌리', '…불… 그리고… 그릇… 돌아왔구나… 슬픔을… 더… 가져왔느냐…', { top: 1 });
  await say('카엘', '가져온 건 없다. 돌려받으러 왔다.');
  await say(R_(), '어머니 목소리도, 시린의 울음도, 스승님의 떨리는 손도. 그건 네 먹이가 아니야!');
  const r = await battle(['rootcore'], { x: sx, arena: [74 * TS, 99 * TS], music: 'boss' });
  if (r !== 'win') return;
  P.flags.rootsDone = 1;
  Snd.sfx('bigboom'); flash('#ffffff', 0.6); shake(10);
  await say('', '뿌리 덩어리가 타오르며 무너진다. 천장을 뚫고 오르던 줄기가 위쪽부터 차례로 하얗게 얼어 부서진다.');
  await say('이그니', '왕좌 문을 붙들던 뿌리가 끊겼어! …그리고 리안, 느껴져? 심장이 약해졌어. 먹을 게 줄었거든.');
  await say('카엘', '…리안. 고맙다는 말은, 끝나고 하지.');
  await say('카엘', '열다섯 해 동안 나는 슬픔이 나를 움직인다고 생각했다. 그런데 방금 그게 빠져나가니… 남은 게 있더군.');
  await say(R_(), '뭐가 남았는데요?');
  await say('카엘', '…돌아가서 해야 할 일. 서리골에 다시 불을 피우는 것. 어머니가 하려던 거다.');
  await say('', '타 버린 뿌리 사이에 아직 따뜻한 조각 하나가 남아 있다.');
  await give('rootember'); gainExpW(2400); await give('elixir', 1);
  toast('왕좌의 문이 풀렸다 — 내성으로');
}

{ // the throne door: after the cells (M4), the roots
  const v = MAPS.citadel2.legend.V.e, oldLock = v.lock, oldLocked = v.locked;
  v.lock = () => oldLock() && !mainQ.rootsNeeded();
  v.locked = async () => {
    if (!oldLock() || !mainQ.rootsNeeded()) return oldLocked();
    if (!P.flags.rootsQ) {
      P.flags.rootsQ = 1;
      await say('', '얼음 문에 손을 대자 문틈에서 굵은 뿌리가 꿈틀거리며 문을 다시 조인다.');
      await say('시린', '…역시. 심장은 왕좌를 혼자 지키지 않는다. 그 뿌리가 성채 아래로 뻗어 있다.');
      await say('시린', '뿌리는 슬픔을 빨아올린다. 서리골의 슬픔을. …내 것도, 카엘님 것도. 그걸 태우지 않으면 이 문은 열리지 않는다.');
      await say('카엘', '내려가는 길은.');
      await say('시린', '내 뒤쪽, 바닥이 갈라진 곳이다. …카엘님. 아래에서 무엇을 보시더라도, 그건 심장이 보여 주는 것이다. 흔들리지 마십시오.');
      if (mainQ.cellsFreed() < 3) { // 28차-4: one door scene; the jail is asked as a favour, not a lock
        P.flags.cellQ = 1;
        await say('시린', '…그리고 리안. 외성 지하 감옥에 서리골 사람들이 갇혀 있다. 그 창살도 같은 뿌리가 붙들고 있지. 문과는 상관없다. 부탁이다, 꼭 들러 다오.');
      }
      toast('주 임무: 심장의 뿌리');
    } else await say('', `뿌리가 문을 조이고 있다. 성채 아래 뿌리 굴의 뿌리를 태우자. (${mainQ.rootsBurnt()}/3)`);
  };
}
{ // quest log line
  const ql = questList;
  questList = function () {
    const q = ql();
    if (q[0] && q[0][0] === '주 임무' && mainQ.rootsNeeded() && P.flags.rootsQ)
      q[0][1] = `시린 뒤쪽 갈라진 바닥 아래 「심장의 뿌리 굴」에서 뿌리 셋을 태우고 가장 안쪽 뿌리를 끊자. (${mainQ.rootsBurnt()}/3)`;
    return q;
  };
}

// ---- IDEAS 28차-4 rewards: each freed Frostvale prisoner makes the root hollow easier (Rian's run, Kael as ally) ----
// 1+: a crack the prisoner marked links the hollow entrance to the second root. 2+: the hollow campfire joins the beacon path.
// 3: the heart's root starts 5% weaker (like the pilgrim stones). No new flags: all of it reads cell1~3.
const cellReward = n => P.flags.kaelAlly && !isKael() && mainQ.cellsFreed() >= n;
{ // the marked crack: two ends, both shown once one prisoner is free
  const crack = (key, to) => ({ type: 'door', to: ['roots', to], sp: key, prop: 'gate', r: 40, cond: () => cellReward(1) && !P.flags.rootsDone });
  placeObj('roots', 4, 13, 'ㅅ', crack('rtA', 'rtB'));
  placeObj('roots', 55, 12, 'ㅆ', crack('rtB', 'rtA'));
  placeObj('roots', 9, 13, 'ㅇ', { type: 'sign', cond: () => cellReward(1) && !P.flags.rootsDone,
    text: '얼음 벽에 숯으로 그린 작은 불꽃 표시가 있다. 「이 틈으로 가면 둘째 뿌리 곁이다. — 풀려난 서리골 사람」' });
}
{ // 2+: the hollow campfire on the beacon path
  const pn = pathNodes;
  pathNodes = function () {
    const L = pn();
    if (cellReward(2) && (P.flags.rootsQ || P.flags.rootsDone) && !L.some(n => n[0] === 'roots')) L.push(['roots', 'camp', MAPS.roots.name]);
    return L;
  };
}
{ // 3: the heart's root 5% weaker
  const _spawn = spawnMon;
  spawnMon = function (id) {
    const m = _spawn.apply(this, arguments);
    if (m && id === 'rootcore' && cellReward(3)) { m.hp = Math.round(m.hp * 0.95); toast('풀려난 서리골 사람들의 기도 — 뿌리가 약해졌다', UI.accent); }
    return m;
  };
}
{ // the prisoners say what they leave behind
  const c1 = MAPS.citadel1, gifts = ['뿌리 굴에 내려간다고? 입구 얼음벽에 틈이 하나 있어. 표시를 해 둘게. 둘째 뿌리 곁으로 바로 이어져.',
    '굴 안 모닥불, 우리가 갇히기 전에 피워 둔 거야. 불씨가 아직 살아 있을 거야. 봉화 길로 이어 둘게.',
    '우리 셋이 그 뿌리를 위해 기도할게. 슬픔 말고 다른 걸 먹으면… 조금은 약해지겠지.'];
  [1, 2, 3].forEach(i => {
    const e = c1 && c1.legend[String(i)] && c1.legend[String(i)].e; if (!e || e.id !== 'cell' + i) return;
    const old = e.talk;
    e.talk = async function () {
      const before = mainQ.cellsFreed();
      // 28차-3 light: with the roots quest live, a root clutches each cell's bars and must be burnt first (no node hopping yet)
      if (P.flags.sirinDone && !P.flags['cell' + i] && P.flags.kaelAlly && !isKael() && !P.flags.rootsDone) {
        const h = World.hero;
        await say('', '창살을 칭칭 감은 굵은 뿌리가 꿈틀거리며 몸을 일으킨다!');
        const r = await battle(['cellroot'], { x: h.x + h.face * 160, arena: [h.x - 9 * TS, h.x + 9 * TS], canLose: 1 });
        if (r !== 'win') return;
        await say('', '뿌리가 바닥 아래로 빨려 들어간다. 이 뿌리는 성채 아래에서 왔다.');
      }
      await old.apply(this, arguments);
      const n = mainQ.cellsFreed();
      if (n > before && P.flags.kaelAlly && !isKael() && !P.flags.rootsDone) await say('서리골 사람', gifts[n - 1]);
    };
  });
}
