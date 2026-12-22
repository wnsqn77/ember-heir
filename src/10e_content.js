// ===================== MORE CONTENT (2026-12-18 user: "계속 컨텐츠랑 플레이타임 늘려줘") =====================
// planner spec (handoff/dev_outbox.md REQ-DEV-009): 서리골 옛 마을 (after the ending), side dungeon 버려진 용광로 (mid game),
// three side quests on old maps. Old maps are only patched (one cell / one wrapped talk), never moved.
const patchCell = (id, x, y, ch) => { const m = MAPS[id], r = m.rows[y].split(''); r[x] = ch; m.rows[y] = r.join(''); };
const wrapTalk = (id, key, fn) => { const e = MAPS[id].legend[key].e, old = e.talk; e.talk = async ev => { if (await fn(ev) !== false) return; return old(ev); }; };
const valeOpen = () => isKael() ? !!P.flags.k_clear : !!P.flags.ending;

// ---------- new gear / items ----------
Object.assign(EQUIP, {
  valeband: { slot: 'acc', name: '서리골 대장 반지', hp: 40, atk: 6, mag: 6, def: 10, res: 10, price: 0 },
  forgehammer: { slot: 'wpn', name: '용광로 망치', rar: 2, atk: 28, mag: 12, def: 6, hp: 30, crit: 4, price: 0, look: 'great', pass: { burnCh: 0.1, dmgRed: 0.05 }, uniq: ['담금질', '화상 확률 +10%, 받는 피해 -5%'], ws: 'w_lava' },
  minerlamp: { slot: 'acc', name: '광부의 등불', mag: 5, res: 4, luk: 6, price: 0 },
});
ITEMS.bread = { name: '보리빵 꾸러미', desc: '보리가 구운 빵. 설원 야영지의 노인에게 전한다.', price: 0, kind: 'none' };
if (typeof WPN_RAMP !== 'undefined' && WPN_RAMP.sword2) WPN_RAMP.forgehammer = WPN_RAMP.sword2;
Object.assign(MAP_DIFF, { frostvale: { hp: 1.6, atk: 1.6, def: 1.25, exp: 1.3 }, forge1: { hp: 1.4, atk: 1.4, def: 1.15, exp: 1.2 }, forge2: { hp: 1.4, atk: 1.4, def: 1.15, exp: 1.2 } });
LATE_MAPS.push('frostvale');

// ======================= 서리골 옛 마을 =======================
async function valeLamp(n) {
  const f = P.flags, k = 'valeLamp' + n;
  if (f[k]) return say('', '등불이 따뜻하게 타오르고 있다.');
  if (!f.valeLampQ) return say('', '차갑게 식은 등불이다.');
  f[k] = 1; Snd.sfx('fire'); const lit = [1, 2, 3, 4, 5].filter(i => f['valeLamp' + i]).length;
  toast(`등불 ${lit}/5`, UI.accent); if (lit === 5) await say('', '다섯 등불이 모두 켜졌다. 하나 할머니에게 알리자.');
}
const valeLampObj = n => ({ e: { type: 'obj', id: 'vlamp' + n, prop: 'brazier', fire: () => !!P.flags['valeLamp' + n], fireY: 40, fireS: 0.8, fireCols: () => isKael() ? ICE : FIRE, talk: () => valeLamp(n) } });
MAPS.frostvale = {
  name: '서리골 옛 마을', theme: 'snow', bg: 'frostvale', music: 'snow', warpOk: 1, weather: () => P.flags.k_clear ? null : snowWeather(),
  horizon: 16, under: 17,
  rows: level(96, 23, A => {
    A.ground(0, 18, 14); A.ground(19, 28, 12); A.ground(29, 43, 14); A.ground(44, 50, 11); A.ground(51, 70, 14);
    A.ground(71, 76, 16); A.fill(71, 15, 76, 15, '~'); A.plat(72, 75, 12); A.ground(77, 95, 13);
    A.plat(8, 13, 10); A.plat(31, 36, 10); A.plat(38, 42, 7); A.plat(44, 46, 6); A.ladder(47, 6, 10); A.plat(48, 50, 6);
    A.plat(54, 60, 10); A.plat(62, 67, 7); A.plat(80, 86, 9);
    A.fill(10, 17, 60, 20, '.'); A.fill(30, 17, 31, 18, '#'); A.fill(40, 20, 46, 20, '~'); A.plat(40, 46, 19);
    A.ladder(12, 14, 20); A.ladder(58, 14, 20);
    A.put(2, 13, '<'); A.on(1, 'D'); A.on(5, '!'); A.on(9, 'c');
    A.on(15, 'N'); A.on(24, 'B'); A.on(35, 'K'); A.on(40, 'G');
    A.put(11, 9, '1'); A.put(45, 5, '2'); A.put(25, 20, '3'); A.put(65, 6, '4'); A.on(88, '5');
    A.put(39, 6, 'V'); A.put(52, 20, 'W'); A.put(84, 8, 'X');
    A.on(62, 'w'); A.on(82, 'w'); A.put(20, 20, 'y'); A.put(48, 20, 'y'); A.put(58, 8, 'p'); A.put(90, 9, 'p');
  }),
  mons: { w: 'frostwolf', y: 'iceslime', p: 'wisp' },
  props: [['fhouse', 10, 13], ['fhouse', 33, 13], ['fwagon', 55, 13], ['ftree2', 68, 13], ['fstatue', 92, 12]],
  legend: {
    'D': DOOR('snow1', 'vale', { prop: 'gate' }),
    '!': SIGN('서리골 — 15년 전 하룻밤에 불탄 마을. 누군가 다시 지붕을 올리고 있다.'),
    'c': SAVE({ prop: 'campfire' }),
    'V': CHEST('v1', 'megapotion', 2), 'W': CHEST('v2', 'gold', 800), 'X': CHEST('v3', 'elixir', 1),
    '1': valeLampObj(1), '2': valeLampObj(2), '3': valeLampObj(3), '4': valeLampObj(4), '5': valeLampObj(5),
    'N': NPC('valeHana', 'granny', '하나 할머니', async () => {
      const f = P.flags;
      if (f.valeLampDone) return say('하나 할머니', '골목마다 불이 켜지니 그 밤의 냄새가 조금 옅어졌어.');
      if (!f.valeLampQ) {
        await say('하나 할머니', '이 마을에도 다시 불이 켜질 날이 올 줄은 몰랐지.');
        await say('하나 할머니', '…등불이 다섯 개 있었단다. 지붕 위에, 종탑 꼭대기에, 무너진 지하실에도. 하나씩 다시 밝혀 주겠니?');
        f.valeLampQ = 1; toast('퀘스트: 다섯 등불'); return;
      }
      const lit = [1, 2, 3, 4, 5].filter(i => f['valeLamp' + i]).length;
      if (lit < 5) return say('하나 할머니', `아직 ${5 - lit}개가 꺼져 있구나. 토비 녀석이 어디 있는지 알 거야.`);
      f.valeLampDone = 1; await say('하나 할머니', '아아… 그날 밤 이후 처음 보는 불빛이구나. 고맙다, 정말 고마워.');
      await give('elixir', 2); await give('megapotion', 2); gainExpW(600);
    }),
    'B': NPC('valeBran', 'farmer', '대장장이 제자 브란', async () => {
      const f = P.flags;
      if (f.valeSmithDone) return say('브란', '이 반지는 그분의 마지막 도안대로 만들었다. 잘 어울리는군.');
      if (!f.valeSmithQ) {
        await say('브란', '카엘 아버지 밑에서 망치를 배웠지. 모루가 식은 지 15년이야.');
        await say('브란', '불꽃 광석 5개와 서리 늑대 가죽 3장이면 다시 불을 넣을 수 있다. 구해다 주겠나?');
        f.valeSmithQ = 1; toast('퀘스트: 식은 모루'); return;
      }
      if ((P.inv.ore || 0) < 5 || (P.inv.pelt || 0) < 3) return say('브란', `광석 ${P.inv.ore || 0}/5, 가죽 ${P.inv.pelt || 0}/3. 광석은 광산 해골 광부·지옥묘, 가죽은 서리 늑대한테서 나오지.`);
      P.inv.ore -= 5; P.inv.pelt -= 3; f.valeSmithDone = 1; Snd.sfx('quake');
      await say('', '쾅, 쾅—. 15년 만에 모루가 울린다.');
      await say('브란', '받아라. 그분이 마지막으로 그려 둔 반지다.');
      await give('valeband'); P.gold += 300; gainExpW(800);
    }),
    'K': NPC('valeKael', 'kael', '카엘', async () => {
      await say('카엘', '왔나, 화로지기. …여기서는 불이 무섭지 않다. 이상하지?');
      await say('카엘', '지붕 하나 올릴 때마다 한 사람씩 돌아온다.');
    }, { cond: () => !isKael() }),
    'G': NPC('valeToby', 'boy', '소년 토비', async () => {
      const L = ['창고 밑 지하실에 옛날 등불이 있어!', '종탑 꼭대기는 사다리로 올라가.', '얼음 연못 건너편 지붕 위에도 하나!'];
      P.flags.valeToby = ((P.flags.valeToby || 0) + 1) % L.length; await say('토비', L[P.flags.valeToby]);
    }),
    'R': NPC('valeRian', 'rian', '리안', async () => {
      await say('리안', '봄이 오니까 여기도 금방 따뜻해지겠다! 스승님 편지도 가져왔어.');
    }, { cond: () => isKael() }),
  },
};
{ // 리안 stands next to 카엘's spot in Kael's run
  const r = MAPS.frostvale.rows, y = r.findIndex(row => row.includes('K')); const row = r[y].split(''); row[37] = 'R'; r[y] = row.join('');
}
// entrance from the snow camp
patchCell('snow1', 29, 11, 'Y');
MAPS.snow1.legend.Y = DOOR('frostvale', 'L', { prop: 'gate', sp: 'vale', lock: valeOpen,
  locked: async () => say('', '북쪽 골짜기로 이어지는 길이 눈더미에 막혀 있다. 아직은 갈 수 없을 것 같다.') });

// ======================= 버려진 용광로 (optional dungeon) =======================
ENEMIES.forgekeeper = { name: '용광로 파수꾼', sp: { key: 'm_gato_f4', fps: 8, mode: 'ember', fl: 1, scale: 1 }, art: 'golem', pal: 'golem_r', boss: 'forgekeeper', scale: 4, hp: 3000, atk: 28, def: 14, exp: 600, gold: 500, fire: 0.6 };
BOSS.forgekeeper = Object.assign({}, BOSS.crystal, {
  phases: [{ hp: 0.5, say: '파수꾼의 가슴에서 식었던 용광로가 다시 끓는다!' }],
  pats: m => m.phase ? ['stomp', 'rain', 'laser', 'stomp'] : ['stomp', 'rain'],
});
MAPS.forge1 = {
  name: '버려진 용광로 · 회랑', theme: 'cave', bg: 'cave', music: 'cave', warpOk: 1, dark: 0.45, darkCol: '18,8,4',
  right: ['forge2', 'L'],
  rows: level(64, 16, A => {
    A.fill(0, 0, 63, 1, '#');
    A.ground(0, 10, 13); A.ground(11, 16, 15); A.fill(11, 14, 16, 14, '~'); A.plat(12, 15, 10);
    A.ground(17, 30, 13); A.plat(20, 25, 9); A.ground(31, 36, 11);
    A.ground(37, 44, 15); A.fill(37, 14, 44, 14, '~'); A.plat(38, 40, 10); A.plat(42, 44, 8);
    A.ground(45, 63, 13); A.plat(50, 55, 9);
    A.put(2, 12, '<'); A.put(62, 12, '>'); A.on(1, 'D'); A.on(5, 'c');
    A.on(26, 'g'); A.on(33, 'p'); A.on(48, 'l'); A.on(55, 'k'); A.on(58, 'p'); A.put(22, 6, 'b'); A.put(52, 6, 'b');
    A.put(43, 7, 'C');
  }),
  mons: { g: 'golem', k: 'kobold', l: 'lavaslime', b: 'bat', p: 'crucible' }, fixedElite: [[26, 12, 'iron']],
  legend: { 'D': DOOR('mines1', 'forge', { prop: 'mine' }), 'c': SAVE({ prop: 'campfire' }), 'C': CHEST('fg1', 'hiether', 2) },
};
MAPS.forge2 = {
  name: '버려진 용광로 · 심장부', theme: 'cave', bg: 'cave', music: 'cave', dark: 0.35, darkCol: '18,8,4',
  left: ['forge1', 'R'],
  rows: level(40, 14, A => {
    A.fill(0, 0, 39, 1, '#'); A.ground(0, 39, 11); A.plat(12, 15, 8); A.plat(25, 28, 8);
    A.put(1, 10, '<'); A.on(7, 'Q'); A.on(20, 'B'); A.on(37, 'C');
  }),
  legend: {
    'Q': TRIG(() => forgeScene(), { w: 1, cond: () => !P.flags.forgeDone }),
    'B': { e: { type: 'sp', id: 'arena' } },
    'C': CHEST('fg2', 'gold', 600),
  },
};
async function forgeScene() {
  if (P.flags.forgeDone) return;
  await heroWalk(9 * TS); heroFace(1);
  await say('', '식은 줄 알았던 용광로 안쪽에서 쇳물 끓는 소리가 난다…');
  shake(6); Snd.sfx('roar');
  const r = await battle(['forgekeeper'], { x: 26 * TS, arena: [3 * TS, 38 * TS], music: 'boss' });
  if (r !== 'win') return;
  P.flags.forgeDone = 1;
  await say('', '파수꾼이 식어 무너지자, 모루 위에 망치 하나가 남았다.');
  await give('forgehammer');
}
patchCell('mines1', 21, 22, 'X');
MAPS.mines1.legend.X = DOOR('forge1', 'L', { prop: 'mine', sp: 'forge', lock: () => !!(P.flags.ember2 || P.flags.k_shard1),
  locked: async () => say('', '뜨거운 돌덩이가 쇠문을 막고 있다. 대지의 힘이 있다면 밀어낼 수 있을 것 같다…') });

// world map
Object.assign(MAP_NODE, { frostvale: [104, 40], forge1: [296, 232] });
Object.assign(MAP_LV, { frostvale: [26, 30], forge1: [14, 18] });
NODE_OF.forge2 = 'forge1';
{ const ba = BOSS_AT; BOSS_AT = () => Object.assign(ba(), { forge1: ['forgekeeper'] }); }

// ======================= side quests on old maps =======================
// 보리빵 꾸러미 (delivery): inn 보리 → snow camp elder
wrapTalk('inn', 'B', async () => {
  const f = P.flags; if (isKael() || !f.ember2 || f.breadDone) return false;
  if (!f.breadQ) {
    await say('보리', '아, 리안! 마침 잘 왔다. 설원 야영지 노인 양반한테 빵 좀 갖다 주겠냐? 갓 구운 거라 아직 따뜻하다.');
    if (await choose(['맡는다', '나중에'], { cancel: 1 }) !== 0) return false;
    f.breadQ = 1; addItem('bread'); toast('퀘스트: 보리빵 꾸러미'); return;
  }
  if (f.breadGiven) { f.breadDone = 1; await say('보리', '노인 양반이 잘 받았다고? 하하, 이거 받아라. 수고비다!'); gainExpW(200); return; }
  return false;
});
wrapTalk('snow1', 'E', async () => {
  const f = P.flags; if (!f.breadQ || f.breadGiven || !(P.inv.bread > 0)) return false;
  P.inv.bread--; f.breadGiven = 1;
  await say('피난민 노인', '이건… 보리네 빵이로구먼! 아직도 따뜻해. 고향 냄새가 나는군.');
  P.gold += 300; await give('hipotion', 3); toast('보리에게 알리자');
});
// 광맥의 해골 (hunting): 볼드, after rescuing him
wrapTalk('mines1', 'O', async () => {
  const f = P.flags; if (isKael() || !f.minerDone || f.boldHuntDone) return false;
  if (!f.boldHuntQ) {
    await say('광부 볼드', '놈들이 다시 갱도를 메우고 있어. 해골 광부 15마리만 정리해 주게.');
    f.boldHuntQ = 1; f.boldHuntBase = P.kills.kobold || 0; toast('퀘스트: 광맥의 해골'); return;
  }
  const n = (P.kills.kobold || 0) - f.boldHuntBase;
  if (n < 15) return say('광부 볼드', `아직이야. ${n}/15. 아래 무너진 갱에도 놈들이 우글거리지.`);
  f.boldHuntDone = 1; await say('광부 볼드', '이제야 곡괭이 소리가 다시 울리겠군! 이건 내가 쓰던 등불이야. 가져가게.');
  await give('minerlamp'); P.gold += 400; gainExpW(400);
});
// 나무꾼의 도끼 (finding): forest woodcutter, axe in the root tunnel
patchCell('forest', 84, 22, 'Y');
MAPS.forest.legend.Y = { e: { type: 'obj', id: 'axe', prop: null, cond: () => P.flags.axeQ && !P.flags.axeFound,
  talk: async () => { P.flags.axeFound = 1; Snd.sfx('item'); await say('', '흙 속에 도끼 한 자루가 박혀 있다. 손잡이에 「한」이라고 새겨져 있다.'); toast('나무꾼에게 돌려주자'); } } };
wrapTalk('forest', 'W', async () => {
  const f = P.flags; if (isKael() || !f.ember1 || f.axeDone) return false;
  if (!f.axeQ) { await say('나무꾼', '이봐, 숲 밑 뿌리 굴로 도끼를 떨어뜨렸어. 손잡이에 내 이름이 새겨져 있지. 찾아다 주겠나?'); f.axeQ = 1; toast('퀘스트: 나무꾼의 도끼'); return; }
  if (!f.axeFound) return say('나무꾼', '뿌리 굴은 숲 가운데 사다리로 내려가면 돼. 늑대 조심하고!');
  f.axeDone = 1; await say('나무꾼', '이거야, 이거! 고맙다. 숲에서 주운 송곳니인데, 네가 더 잘 쓰겠지.');
  await give('fang'); P.gold += 250; gainExpW(120);
});
{ // adventure log
  const ql = questList;
  questList = function () {
    const q = ql(), f = P.flags;
    if (f.valeLampQ) q.push(['다섯 등불', f.valeLampDone ? '완료' : `서리골의 등불 ${[1, 2, 3, 4, 5].filter(i => f['valeLamp' + i]).length}/5`, !!f.valeLampDone]);
    if (f.valeSmithQ) q.push(['식은 모루', f.valeSmithDone ? '완료' : `브란에게 불꽃 광석 5, 서리 늑대 가죽 3 (보유 ${P.inv.ore || 0}/${P.inv.pelt || 0})`, !!f.valeSmithDone]);
    if (f.breadQ) q.push(['보리빵 꾸러미', f.breadDone ? '완료' : f.breadGiven ? '보리에게 알리자.' : '설원 야영지의 피난민 노인에게 빵을 전하자.', !!f.breadDone]);
    if (f.boldHuntQ) q.push(['광맥의 해골', f.boldHuntDone ? '완료' : `해골 광부 처치 ${Math.min(15, (P.kills.kobold || 0) - f.boldHuntBase)}/15`, !!f.boldHuntDone]);
    if (f.axeQ) q.push(['나무꾼의 도끼', f.axeDone ? '완료' : f.axeFound ? '나무꾼에게 돌려주자.' : '속삭임 숲 아래 뿌리 굴에서 도끼를 찾자.', !!f.axeDone]);
    if (valeOpen() && !f.valeLampQ && !f.valeSmithQ) q.push(['서리골', '설원 야영지 북쪽 길이 열렸다. 옛 마을에 사람들이 돌아오고 있다는데…', false]);
    if (f.ember2 && !f.forgeDone && !isKael()) q.push(['???', '광산 아래 무너진 갱 서쪽 끝, 쇠문 너머에서 쇳물 끓는 소리가 들린다.', false]);
    return q;
  };
}
