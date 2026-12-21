// ======================= M5 「첫 화로지기의 묘」 (2026-12-19 user: "본편 스토리 늘려주고 플탐 늘려줘") =======================
// After the wind ember, the mine gate's ice is laced with a cult spell that Igni alone can't burn. Elda opens the tomb under the temple:
// skeleton corridor -> three-brazier order puzzle -> spike crossing -> the tomb warden -> a vision of the first flame (lore).
// Old saves skip it: a save that already opened the mine gate or holds the earth ember never sees the step.
mainQ.tombNeeded = () => P.flags.ember1 && !P.flags.gateMine && !P.flags.ember2 && !P.flags.tombDone && !isKael();

ENEMIES.tombskel = { name: '재 해골병', sp: { key: 'm_skel_f2', fps: 8, mode: 'ember', fl: 1, scale: 1 }, art: 'knight', pal: 'knight', ai: 'walk', hp: 150, atk: 16, def: 7, spd: 45, exp: 16, gold: 9, fire: 0.9 };
ENEMIES.tombwisp = { name: '묘지 불티', sp: { key: 'm_sghost_f2', fps: 8, mode: 'ember', scale: 1 }, art: 'moth', pal: 'moth', ai: 'fly', hp: 110, atk: 15, def: 5, spd: 85, exp: 14, gold: 8, fire: 0.8 };
ENEMIES.tombwarden = { name: '묘지기 그을린 기사', sp: { key: 'm_skel_f2', fps: 8, mode: 'fire', fl: 1, scale: 2 }, art: 'knight', pal: 'knight', boss: 'tombwarden', scale: 3,
  hp: 2600, atk: 20, def: 8, exp: 520, gold: 200, fire: 0.9, epi: '첫 화로지기의 묘를 지키는 자' };
BOSS.tombwarden = Object.assign({}, BOSS.treant, { phases: [{ hp: 0.5, say: '묘지기: …맹세를… 증명하라… 불을 든 자여…!' }],
  async summon(m) { Snd.sfx('roar'); for (let i = 0; i < 2; i++) addMon(m.phase ? 'tombwisp' : 'tombskel', m.x - 40 - i * 70, World.arenaFloor, m); await bwA(m, 0.8); } }); // its own adds, not the forest ones
EQUIP.artenoath = { slot: 'acc', name: '아르텐의 맹세', mag: 8, res: 6, hp: 40, price: 0 };

// the brazier puzzle: light them in the order the mural tells (저녁 -> 한낮 -> 새벽)
const TOMB_ORDER = [3, 2, 1], TOMB_MARK = ['', '새벽', '한낮', '저녁'];
let tombSeq = [];
async function tombBrazier(n) {
  if (P.flags.tombGate) return say('', `「${TOMB_MARK[n]}」의 문양이 새겨진 화로가 타오르고 있다.`);
  if (tombSeq.includes(n)) return say('', '이미 불이 붙어 있다.');
  await say('', `화로에 「${TOMB_MARK[n]}」의 문양이 새겨져 있다. 불을 붙일까?`);
  if (await choose(['붙인다', '그만둔다'], { cancel: 1 }) !== 0) return;
  tombSeq.push(n); Snd.sfx('fire');
  if (TOMB_ORDER[tombSeq.length - 1] !== n) {
    tombSeq = []; Snd.sfx('ice'); flash('#9a90aa', 0.3); shake(3);
    await say('', '불꽃이 푸르게 일그러지더니 모든 화로가 꺼진다. 바닥의 재가 일어선다!');
    const h = World.hero; for (const dx of [-120, 120]) spawnMon('tombskel', h.x + dx, floorY(h.x + dx, h.y - 20) - 40, { respawn: false, angry: 30, spawnT: 0.5 });
    return;
  }
  if (tombSeq.length === 3) {
    P.flags.tombGate = 1; Snd.sfx('door'); shake(4); flash('#ffa630', 0.4);
    await say('', '세 화로가 한꺼번에 높이 타오른다. 안쪽 돌문이 무겁게 갈라진다.');
    await say('이그니', '해가 진 뒤 피어서, 한낮에 자라고, 새벽에 사람들한테 닿은 불… 성화 얘기야!');
  }
}
const tombBraz = n => ({ e: { type: 'obj', id: 'tbraz' + n, prop: 'brazier', fire: () => !!P.flags.tombGate || tombSeq.includes(n), fireY: 40, fireS: 0.9, light: 0, talk: () => tombBrazier(n) } });

MAPS.tomb = {
  name: '첫 화로지기의 묘', theme: 'temple', bg: 'temple', music: 'cave', dark: 0.35, darkCol: '20,10,6', lv: [9, 11],
  rows: level(90, 16, A => {
    A.fill(0, 0, 89, 1, '#');
    A.ground(0, 12, 13); A.put(2, 12, 'D'); A.on(5, '!'); A.on(9, 'c');
    A.ground(13, 30, 13); A.plat(16, 21, 9); A.put(18, 8, 'C'); A.on(19, 's'); A.put(23, 6, 'b'); A.on(27, 's');
    A.ground(31, 44, 13); A.on(32, 'i'); A.on(35, '1'); A.on(38, '2'); A.on(41, '3'); A.on(43, 'X');
    A.fill(45, 2, 45, 12, '#'); A.ground(45, 45, 13); // T-20261221-6: no void under the wall
    A.ground(46, 60, 13); A.on(47, 'Y'); A.fill(50, 12, 56, 12, '^'); A.plat(49, 52, 9); A.plat(54, 57, 8); A.put(55, 5, 'b'); A.put(53, 4, 'E');
    A.on(59, 's');
    A.ground(61, 89, 13); A.on(63, 'k'); A.on(66, 'Q'); A.on(86, 'B');
  }),
  mons: { s: 'tombskel', b: 'tombwisp' },
  props: [['column', 8, 12], ['column', 30, 12], ['banner', 37, 8], ['column', 46, 12], ['column', 62, 12], ['column', 88, 12], ['banner', 75, 8]],
  legend: {
    'D': DOOR('temple', 'M', { sp: 'D' }),
    '!': SIGN('첫 화로지기 아르텐, 여기 잠들다. 「불을 든 자여, 맹세를 잊지 말라.」'),
    'c': SAVE({ prop: 'campfire' }),
    'C': CHEST('tb1', 'potion', 3), 'E': CHEST('tb2', 'gold', 400),
    'i': SIGN('벽화: 「첫 불은 해가 진 뒤 피었고, 한낮에 자랐으며, 새벽에 사람들에게 닿았다.」'),
    '1': tombBraz(1), '2': tombBraz(2), '3': tombBraz(3),
    'X': DOOR('tomb', 'Y', { sp: 'X', prop: 'gate', lock: () => !!P.flags.tombGate, locked: async () => say('', '무거운 돌문이다. 세 화로가 문과 이어져 있는 것 같다.') }),
    'Y': DOOR('tomb', 'X', { sp: 'Y', prop: 'gate' }),
    'k': SAVE({ prop: 'campfire' }),
    'Q': TRIG(() => tombScene(), { w: 1, cond: () => !P.flags.tombDone }),
    'B': { e: { type: 'sp', id: 'arena' } },
  },
};
// a stair down appears in the temple once Elda opens it
patchCell('temple', 4, 11, 'M');
MAPS.temple.legend['M'] = DOOR('tomb', 'D', { sp: 'M', prop: 'gate', cond: () => !!(P.flags.tombQ || P.flags.tombDone) && !isKael() });

// the mine gate: before the seal (M1), Igni needs the oath
wrapGate('plains', 'M', async () => {
  if (!mainQ.tombNeeded()) return false;
  if (!P.flags.tombHint) {
    P.flags.tombHint = 1;
    await say('이그니', '읏… 녹여 보려는데, 얼음 속에 교단 주문이 엉켜 있어. 내 불이 자꾸 튕겨 나가!');
    await say('이그니', '불씨 하나로는 모자라… 엘다 할머니라면 방법을 알지도 몰라. 사원으로 가 보자!');
    toast('주 임무: 사원의 엘다에게');
  } else await say('이그니', '교단 주문 때문에 아직 못 녹여. 엘다 할머니한테 가 보자.');
  return true;
});

// Elda opens the tomb
const _eldaTalkTomb = eldaTalk;
eldaTalk = async function () {
  const f = P.flags;
  if (mainQ.tombNeeded() && f.tombHint && !f.tombQ) {
    await say('엘다', '교단 주문이 섞인 얼음이라… 그건 불씨 하나의 힘으로는 녹지 않는다.');
    await say('엘다', '불씨가 진짜 힘을 내려면, 불씨를 품은 자가 화로지기의 맹세를 해야 하지.');
    await say(R_(), '맹세요? 의식 날 하려던 그거요?');
    await say('엘다', '그래. 성화가 사라진 지금, 맹세를 받아 줄 수 있는 건 단 한 사람뿐이다. 첫 화로지기, 아르텐.');
    await say('엘다', '이 사원 아래에 아르텐의 묘가 있다. 천 년 동안 아무도 들이지 않은 곳이지만… 지금은 너를 보내야겠구나.');
    Snd.sfx('door'); shake(3);
    await say('', '엘다가 제단 옆 바닥돌에 손을 얹자, 아래로 내려가는 계단이 드러났다.');
    await say('엘다', '묘지기가 아직 깨어 있을지도 모른다. 조심하거라, 리안.');
    f.tombQ = 1; toast('주 임무: 첫 화로지기의 묘'); return;
  }
  if (mainQ.tombNeeded() && f.tombQ) { await say('엘다', '계단은 제단 왼쪽에 있다. 아르텐에게 네 불꽃을 보여 주거라.'); const s = stats(); P.hp = s.hp; P.mp = s.mp; Snd.sfx('heal'); toast('HP·MP 회복'); return; }
  if (f.tombDone && !f.tombTold) {
    f.tombTold = 1;
    await say(R_(), '스승님, 묘에서 첫 불이 피던 날을 봤어요. 아르텐 곁에 서리골에서 온 얼음술사가 있었어요.');
    await say('엘다', '…그런 이야기는 어떤 책에도 없었다. 왕궁의 기록에도, 사원의 기록에도.');
    await say('엘다', '누군가 일부러 지웠겠지. 불이 혼자 세상을 지켰다고 믿고 싶은 자들이.');
    await say('엘다', '(…서리골. 하필이면.)');
    await say('엘다', '가거라. 이제 이그니의 불이 교단 주문을 태울 수 있을 게다.');
  }
  return _eldaTalkTomb();
};

async function tombScene() {
  if (P.flags.tombDone) return;
  const h = World.hero, sx = 80 * TS;
  await say('', '묘실 끝, 무너진 관 앞에 그을린 갑옷이 무릎 꿇고 있다. 투구 틈에서 잿불이 깜빡인다.');
  Snd.sfx('roar'); shake(4);
  await say('묘지기 그을린 기사', '…천 년… 기다렸다… 불을 든 자… 맹세할 자격이… 있는가…');
  await say(R_(), '성화를 되찾으려면 아르텐의 맹세가 필요해요. 길을 비켜 주세요!');
  await say('묘지기 그을린 기사', '말로는… 증명되지 않는다…!');
  const r = await battle(['tombwarden'], { x: sx, arena: [61 * TS, 89 * TS], music: 'boss' });
  if (r !== 'win') return;
  P.flags.tombDone = 1;
  await say('', '기사의 갑옷이 재가 되어 무너지며, 안에서 따뜻한 빛이 피어오른다.');
  Snd.sfx('learn'); flash('#ffe070', 0.6);
  await narrate([
    '— 천 년 전, 끝나지 않는 겨울.',
    '눈보라 속에서 한 여인이 작은 불씨를 두 손으로 감싸고 있었다. 첫 화로지기, 아르텐.',
    '불씨는 너무 뜨거워 그녀의 손을 태웠다. 그때, 서리골에서 온 한 얼음술사가 그 손을 감싸 얼려 주었다.',
    '「불은 데우고, 얼음은 지킨다.」 두 사람은 그렇게 첫 불을 피웠다.',
    '…그러나 그 얼음술사의 이름은 어떤 비석에도 남지 않았다.',
  ], { embers: 1 });
  await say('아르텐', '불을 든 아이야. 불은 혼자 타지 못한다. 누군가 곁에서 지켜 주어야 꺼지지 않는다.');
  await say('아르텐', '그것을 잊지 않겠다면, 내 맹세를 가져가렴.');
  await say(R_(), '…잊지 않을게요. 꼭.');
  await give('artenoath'); gainExpW(900);
  await say('이그니', '리안, 지금 그거 봤어? 성화는… 혼자 피운 불이 아니었어.');
  await say(R_(), '서리골에서 온 얼음술사… 카엘도 서리골 사람이라고 했지.');
  await say('이그니', '누가 그 이름을 지운 걸까…? 어쨌든! 맹세 덕분에 몸이 뜨끈해. 이제 교단 주문 따위 태워 버릴 수 있어!');
  const s = stats(); P.hp = s.hp; P.mp = s.mp;
  toast('광산 입구로 — 엘다에게 들러도 좋다');
}

{ // quest log line
  const ql = questList;
  questList = function () {
    const q = ql();
    if (q[0] && q[0][0] === '주 임무' && mainQ.tombNeeded()) {
      if (!P.flags.tombHint) return q;
      q[0][1] = !P.flags.tombQ ? '광산 입구의 얼음에 교단 주문이 섞여 있다. 사원의 엘다에게 방법을 묻자.'
        : '사원 제단 왼쪽 계단 아래 「첫 화로지기의 묘」에서 아르텐의 맹세를 받자.';
    }
    return q;
  };
}
