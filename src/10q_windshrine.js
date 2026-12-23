// ======================= 「바람의 사당 안쪽」 (IDEAS 16차-4 TOP 1, user: "계속 본편 스토리 늘려줘") =======================
// The thin early game gets a dungeon: before the Nightmare Mare at the shrine altar, a wind ward blocks the way; inside the old shrine
// Rian climbs a draughty shaft, finds a mural (Arten beside an ice mage whose face and name were scraped off: the first thread of the
// M5 tomb → M6 Iska → M7 Serin story) and lights three dead lanterns, which calms the ward. The boss stays where it was.
// Old saves skip it (wind ember already taken). Rian's run only.
// Igni only joins after the first ember (forest boss): before that, Rian says the line himself (feedback 2026-12-20 #2)
const igniOr = (igniLine, rianLine) => P.flags.igni ? say('이그니', igniLine) : say(R_(), rianLine);
mainQ.shrineNeeded = () => !P.flags.ember1 && !P.flags.shrineDone && !isKael();
mainQ.lanternsLit = () => [1, 2, 3].filter(i => P.flags['wl' + i]).length;

const lantern = n => ({ e: { type: 'obj', id: 'wl' + n, prop: 'brazier', light: 0, fire: () => !!P.flags['wl' + n], fireY: 30, fireS: 1.2,
  talk: async () => {
    if (P.flags['wl' + n]) return say('', '등불이 바람 속에서도 꿋꿋이 타고 있다.');
    P.flags['wl' + n] = 1; Snd.sfx('fire'); flash('#ffa630', 0.3);
    const e = World.ents.find(o => o.id === 'wl' + n); if (e) { e.light = 140; for (let j = 0; j < 24; j++) emit(e.x + rnd(-8, 8), e.y - 26, 1, { cols: FIRE, ang: -Math.PI / 2, spread: 0.5, smin: 50, smax: 160, size: 5, lmax: 0.7, layer: 1 }); }
    const k = mainQ.lanternsLit();
    await say('', `꺼져 있던 등불에 불을 옮겼다. (${k}/3)`);
    if (k === 1) await igniOr('이 등불, 옛날 화로지기들이 쓰던 거야. 바람을 붙잡아 두는 불이래.', '이 등불… 스승님 책에서 봤어. 옛 화로지기들이 바람을 붙잡아 두던 불이야.');
    if (k === 3) {
      P.flags.shrineDone = 1; shake(4);
      await say('', '사당 전체가 낮게 울린다. 바깥에서 휘몰아치던 바람이 한순간 잦아들었다.');
      await igniOr('바람이 가라앉았어! 위쪽 문도 열렸을 거야. 사당 꼭대기로 나가면 제단 바로 앞이야.', '바람이 가라앉았다! 위쪽 문도 열렸겠지. 사당 꼭대기로 나가면 제단 바로 앞이야.');
      toast('바람의 장벽이 걷혔다 — 사당 제단으로', UI.accent);
    }
  } } });

MAPS.windshrine = {
  name: '바람의 사당 · 안쪽', theme: 'temple', bg: 'temple', music: 'cave', dark: 0.3, darkCol: '4,14,10', lv: [4, 6],
  rows: level(90, 20, A => {
    A.fill(0, 0, 89, 1, '#');
    A.ground(0, 30, 18); A.put(2, 17, 'D'); A.on(6, '!'); A.on(12, 'x'); A.on(22, 'w'); A.on(28, '1');
    A.plat(23, 27, 14); A.put(25, 13, 'E');
    A.ground(31, 44, 18); A.plat(32, 36, 15); A.plat(39, 43, 12); A.plat(32, 36, 9); A.plat(39, 43, 6);
    A.put(36, 12, 'm'); A.put(41, 9, 'm'); A.put(34, 5, 'm'); A.put(42, 5, '2');
    A.ground(45, 62, 7); A.on(48, 'c'); A.on(53, 'M'); A.on(56, 'x'); A.on(60, '3');
    A.fill(63, 2, 63, 6, '#'); A.on(62, 'X');
    A.ground(64, 89, 7); A.plat(67, 72, 3); A.put(70, 2, 'C'); A.on(74, 'w'); A.on(79, 'm'); A.on(87, 'O');
  }),
  mons: { m: 'moth', x: 'shroom', w: 'wolf' },
  props: [['gstatue', 51, 6], ['gstatue', 58, 6], ['grave2', 84, 6]],
  legend: {
    'D': DOOR('forest', 'shrIn', { sp: 'D', prop: 'gate' }),
    '!': SIGN('「바람은 불을 꺼뜨리기도, 더 크게 하기도 한다. 등불을 지켜라.」 — 옛 화로지기의 새김글'),
    'c': SAVE({ prop: 'campfire' }),
    'C': CHEST('ws1', 'hipotion', 2), 'E': CHEST('ws2', 'gold', 150),
    '1': lantern(1), '2': lantern(2), '3': lantern(3),
    'M': { e: { type: 'obj', id: 'mural', prop: 'altar', light: 0, talk: async () => {
      if (P.flags.muralSeen) return say('', '벽화 속 두 사람이 나란히 불꽃을 받쳐 들고 있다. 한쪽의 얼굴만 깎여 있다.');
      P.flags.muralSeen = 1;
      await say('', '벽 가득 오래된 벽화가 그려져 있다. 붉은 옷을 입은 사람과 푸른 옷을 입은 사람이 함께 작은 불꽃을 받쳐 들고 있다.');
      await say('', '붉은 쪽 발치에는 「아르텐」이라는 이름이 남아 있다. 그런데 푸른 쪽은— 얼굴과 이름이 있던 자리가 칼날로 긁혀 있다.');
      await say(R_(), '첫 화로지기 아르텐… 옆 사람은 누구지? 푸른 옷이면 얼음술사 같은데.');
      await igniOr('이거, 세월에 닳은 게 아니야. 누가 일부러 긁어낸 거야. …불을 지키는 사당에서, 왜 이 사람만 지웠을까.', '…세월에 닳은 게 아니야. 누가 일부러 긁어냈어. 불을 지키는 사당에서, 왜 이 사람만?');
      await say(R_(), '스승님께 여쭤봐야겠다. 사원 아래 옛 묘에 뭔가 남아 있을지도 몰라.');
      gainExpW(60);
    } } },
    'X': DOOR('windshrine', 'Y', { sp: 'X', prop: 'gate', lock: () => mainQ.lanternsLit() >= 3 || !!P.flags.ember1,
      locked: async () => say('', `문틈으로 거센 바람이 새어 나온다. 사당 곳곳의 꺼진 등불을 켜야 할 것 같다. (${mainQ.lanternsLit()}/3)`) }),
    'Y': DOOR('windshrine', 'X', { sp: 'Y', prop: 'gate' }),
    'O': DOOR('forest', 'shrOut', { sp: 'O', prop: 'gate' }),
  },
};
// the way in (west of the shrine sign) and the way out (in front of the altar, west of the boss trigger)
placeObj('forest', 115, 12, 'Ж', { type: 'door', to: ['windshrine', 'D'], sp: 'shrIn', prop: 'gate', r: 44, cond: () => !isKael() });
placeObj('forest', 122, 13, 'Ё', { type: 'door', to: ['windshrine', 'O'], sp: 'shrOut', prop: 'gate', r: 44, cond: () => !isKael() && !!P.flags.shrineDone });

{ // the wind ward in front of the altar
  const q = MAPS.forest.legend.Q.e, old = q.fn;
  q.fn = async () => {
    if (!mainQ.shrineNeeded()) return old();
    const h = World.hero; h.x = 120 * TS - 20; h.vx = 0; liftOut(h); Snd.sfx('dash'); shake(3);
    for (let j = 0; j < 20; j++) emit(h.x + 40 + rnd(0, 40), h.y + rnd(0, h.h), 1, { cols: ['#fffaf0', '#cfeaff'], ang: Math.PI, spread: 0.2, smin: 200, smax: 380, size: 3, lmax: 0.4, layer: 1 });
    if (!P.flags.shrineQ) {
      P.flags.shrineQ = 1;
      await say('', '사당 앞으로 나서자 거센 바람이 벽처럼 몸을 밀어낸다. 제단 위의 얼어붙은 불씨가 바람 너머에서 깜빡인다.');
      await igniOr('바람이 제단을 감싸고 있어. 이대로는 못 지나가. …사당 안쪽에 뭔가 있을 거야. 아까 표지판 옆에 문이 있었지?', '바람이 제단을 감싸고 있어. 이대로는 못 지나가겠다. …사당 안쪽에 뭔가 있을 거야. 아까 표지판 옆에 문이 있었지.');
      toast('주 임무: 바람의 사당 안쪽');
    } else await say('', `바람의 장벽이 길을 막는다. 사당 안쪽의 등불을 켜자. (${mainQ.lanternsLit()}/3)`);
  };
}
{ // quest log line
  const ql = questList;
  questList = function () {
    const q = ql();
    if (q[0] && q[0][0] === '주 임무' && mainQ.shrineNeeded() && P.flags.shrineQ)
      q[0][1] = `속삭임 숲 끝, 사당 표지판 옆 문으로 「바람의 사당 안쪽」에 들어가 꺼진 등불 셋을 켜자. (${mainQ.lanternsLit()}/3)`;
    return q;
  };
}
