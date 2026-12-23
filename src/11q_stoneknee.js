// ======================= 「불씨가 떠난 갱도 마을」 (IDEAS 36차-1, user: "본편 스토리·플탐 계속") =======================
// After the earth ember and Elda's confession, a miner from Stoneknee (돌무릎), the village above the mines, turns up in Harven:
// the ground went cold a month ago, the hot spring with it. "Someone took a fire from the shrine down there."
// Rian can't give the ember back (the sacred flame needs it). So Rian goes up to see what can be done:
//   1 Barka in Harven  2 Stoneknee (new map, cold baths, Moa carrying stones)  3 the cold spring cave (new map, ash bats, frost miners)
//   4 the old common hearth: "an ember can't be split, but fire can be shared": Rian lights it from the earth ember (story only)
//   5 back in the village the bath steams and Moa warms her hands. Barka: "first one who came back to pay."
// Seeds the ending's "sharing the ember with Kael". Never blocks the main road; old saves past the snow can still go.
// New flags only: stoneQ, stoneVil, stoneHearth, stoneDone. Rian's run only. Entry: a side shaft in the upper mines.
const stoneOpen = () => !isKael() && !!P.flags.confess && !!P.flags.ember2;
EQUIP.stonepouch = { slot: 'acc', name: '광부의 불돌 주머니', mag: 10, hp: 30, res: 6, price: 0 };
ENEMIES.ashbat = Object.assign({}, ENEMIES.bat, { name: '재박쥐', hp: 150, atk: 24, exp: 24, gold: 14, sp: { key: 'pl_m_ashbat', fps: 8, scale: 1 } });
// the last warm spots by the old hearth (Gemini free picks)
ENEMIES.emberslime = Object.assign({}, ENEMIES.slime, { name: '불씨 슬라임', hp: 170, atk: 22, def: 8, exp: 24, gold: 12, fire: 0.7, sp: { key: 'pl_m_ember_slime', fps: 8, scale: 1 }, drop: [['ether', 0.08]] });
ENEMIES.cinderhound = Object.assign({}, ENEMIES.dog, { name: '잿불 사냥개', hp: 220, atk: 26, def: 10, exp: 30, gold: 16, fire: 0.7, sp: { key: 'pl_m_cinder_hound', atk: 'pl_m_cinder_hound_atk', fps: 8, scale: 1 } });
ENEMIES.frostminer = Object.assign({}, ENEMIES.kobold, { name: '서리 낀 해골 광부', hp: 260, atk: 28, def: 12, exp: 32, gold: 20, fire: 1.3 });
NPC_LOOK.barka = { k: 'pl_n_bearded', mode: 'hue200' };

const skWarm = () => !!P.flags.stoneHearth;
async function barkaTalk() {
  const f = P.flags;
  if (!stoneOpen()) return say('바르카', '…볼일 없으면 비켜라. 갈 길이 멀다.');
  if (!f.stoneQ) {
    await say('바르카', '네가 사당에서 불씨를 가져간 화로지기 견습이냐. …얼굴 보러 왔다.');
    await say('바르카', '나는 광산 위 돌무릎 사람이다. 우리 마을은 땅속 열로 온천을 데우고 겨울을 났다. 한 달 전부터 땅이 식었다.');
    await say('이그니', '(작게) …대지의 불씨가 그 땅을 데우고 있었구나.');
    await say('문지기 브람', '돌무릎 불돌이 안 내려오면 우리 대장간 화덕도 못 돈다. 남의 일이 아니야, 리안.');
    await say(R_(), '불씨는 돌려드릴 수 없어요. 성화를 살려야 하니까요. …그래도 가 볼게요. 뭘 할 수 있는지.');
    await say('바르카', '흥. 광산 상층, 갱도 입구 옆 옆굴로 올라오면 마을이다. 기대는 안 한다.');
    f.stoneQ = 1; toast('새 이야기: 식어 버린 돌무릎', UI.accent);
    return;
  }
  if (f.stoneDone) return say('바르카', '불돌이 다시 내려간다. 대장간 화덕도 곧 뜨거워질 거다. …고맙다는 말은 한 번만 한다.');
  return say('바르카', '광산 상층, 입구 옆 옆굴이다. 돌무릎에서 보자.');
}
// Barka waits in Harven until Rian reaches Stoneknee, then he is there
placeObj('village', 52, 10, 'ⓧ', { type: 'npc', id: 'barka', look: 'barka', name: '바르카', look0: 'barka', talk: barkaTalk,
  cond: () => stoneOpen() && !P.flags.stoneVil && !P.flags.ending });
placeObj('mines1', 17, 13, 'ⓨ', { type: 'door', to: ['stoneknee', 'D'], sp: 'ⓨ', prop: 'mine', cond: () => stoneOpen() && !!P.flags.stoneQ });

MAPS.stoneknee = {
  name: '돌무릎 마을', theme: 'snow', bg: 'snow', music: () => skWarm() ? 'stonewarm' : 'stoneknee', safe: 1, dark: 0.15, darkCol: '10,12,26', lv: [14, 17],
  cold: () => !P.flags.stoneHearth,
  right: ['hotcave', 'L'],
  rows: level(90, 16, A => {
    A.ground(0, 89, 12);
    A.on(2, 'D'); A.on(6, 'c'); A.on(10, '!'); A.on(16, 'Q');
    A.on(22, 'v'); A.on(34, 'M'); A.on(40, 'B'); A.on(48, 'w'); A.on(60, 'o'); A.on(72, 'R');
    A.put(88, 11, '>');
  }),
  props: [['house_a', 20, 11], ['crates', 28, 11], ['gwell', 38, 11], ['sk_bath_cold', 43, 11, 0, () => !skWarm()], ['sk_bath_warm', 43, 11, 0, skWarm], ['sk_stones', 32, 11], ['house_c', 54, 11], ['glamp', 64, 11],
    ['house_b', 70, 11], ['crates', 80, 11], ['brazier', 38, 11, 0, skWarm]],
  legend: {
    'D': DOOR('mines1', 'ⓨ', { sp: 'D', prop: 'mine' }),
    'c': SAVE({ prop: 'campfire' }),
    '!': SIGN('돌무릎 — 땅이 데워 주는 마을. (그 밑에 새로 긁어 쓴 글: 「요즘은 아니다」)'),
    'Q': TRIG(() => stoneArrive(), { w: 2, cond: () => !!P.flags.stoneQ && !P.flags.stoneVil && !isKael() }),
    'v': NPC('skv1', 'miner', '광부', async () => skWarm()
      ? say('광부', '바닥이 따뜻하다. 장화를 벗고 서 있어 봤다. …한 달 만이야.')
      : say('광부', '…불씨 가져간 게 너라며. 할 말 없다. 지나가라.')),
    'M': NPC('moa', 'moa', '모아', async () => skWarm()
      ? say('모아', '손이 따뜻해! 목욕간에서 김이 나. 오빠, 내일도 와?')
      : say('모아', '(언 손으로 돌을 나른다.) 이거 다 쌓으면 바람이 덜 들어온대. …오빠도 추워?')),
    'B': NPC('skbath', 'woman', '목욕간 주인', async () => skWarm()
      ? say('목욕간 주인', '물이 다시 데워졌어. 첫 물은 너 줄게. …아니, 모아 먼저다.')
      : say('목욕간 주인', '온천이 식으니 목욕간이 얼음 창고가 됐지. 이 마을은 땅이 데워 주지 않으면 아무것도 아니야.')),
    'w': NPC('skold', 'farmer', '노인', async () => skWarm()
      ? say('노인', '옛 광부들 말이 맞았구나. 빌려 쓰고, 나눠 돌려준다. …불 든 아이가 그걸 알 줄이야.')
      : say('노인', '굴 안쪽에 옛 공동 화로가 있다. 우리 할아비 때 꺼졌지. 땅이 따뜻하니 쓸 일이 없었거든.')),
    'o': NPC('skbarka', 'barka', '바르카', async () => stoneBarkaVil(), { cond: () => !!P.flags.stoneVil }),
    'R': SIGN('→ 온천굴. 「열이 빠진 뒤로 박쥐가 산다 · 들어가지 말 것」'),
  },
};
MAPS.hotcave = {
  name: '식은 온천굴', theme: 'cave', bg: 'cave', music: 'cave', dark: 0.45, darkCol: '12,10,24', lv: [14, 17],
  left: ['stoneknee', 'R'],
  rows: level(110, 18, A => {
    A.fill(0, 0, 109, 1, '#');
    A.ground(0, 16, 14); A.ground(17, 24, 12); A.ground(25, 38, 14); A.plat(28, 34, 10);
    A.ground(39, 46, 16); A.fill(39, 15, 46, 15, '^'); A.plat(40, 45, 11);
    A.ground(47, 62, 14); A.plat(51, 56, 10); A.plat(57, 61, 7); A.ladder(54, 7, 13);
    A.ground(63, 70, 12); A.ground(71, 84, 14); A.plat(74, 80, 10);
    A.ground(85, 109, 14);
    A.put(1, 13, '<');
    A.on(5, 'c'); A.on(10, '!'); A.put(20, 8, 'b'); A.on(30, 'k'); A.put(31, 9, 'b'); A.put(43, 8, 'b'); A.on(50, 'k'); A.put(59, 6, 'C');
    A.put(66, 7, 'b'); A.on(76, 'k'); A.put(78, 7, 'b'); A.on(82, 'k'); A.on(87, 'e'); A.on(90, 'c'); A.on(93, 'd'); A.on(96, '?'); A.on(101, 'Z');
  }),
  mons: { b: 'ashbat', k: 'frostminer', e: 'emberslime', d: 'cinderhound' },
  props: [['crates', 8, 13], ['glamp', 26, 13], ['gbarrel', 48, 13], ['glamp', 72, 13], ['sk_hearth_off', 101, 13, 0, () => !P.flags.stoneHearth], ['sk_hearth_on', 101, 13, 0, () => !!P.flags.stoneHearth]],
  legend: {
    'c': SAVE({ prop: 'campfire' }),
    '!': SIGN('온천 물길. 바닥이 차다. 물 대신 서리가 고여 있다.'),
    'C': CHEST('sk1', 'hiether', 2),
    '?': SIGN('화로 둘레 벽에 옛 광부들이 새긴 말: 「땅의 불을 빌려 쓴다. 다 쓰면 나눠 돌려준다.」'),
    'Z': { e: { type: 'obj', id: 'skHearth', prop: null, fire: () => !!P.flags.stoneHearth, fireY: 10, fireS: 1.3, talk: () => stoneHearthScene() } },
  },
};
Object.assign(MAP_NODE, { stoneknee: [392, 176] });
Object.assign(MAP_LV, { stoneknee: [14, 17] });
NODE_OF.hotcave = 'stoneknee';

async function stoneArrive() {
  const f = P.flags; if (f.stoneVil) return;
  f.stoneVil = 1; heroFace(1);
  await say('', '바람이 쇳가루 냄새를 싣고 온다. 집집 문틈에 서리가 끼어 있고, 목욕간 굴뚝에선 김이 오르지 않는다.');
  await say('이그니', '…여기 사람들, 다 우리를 보고 있어.');
  await say(R_(), '숨길 거 없어. 불씨를 가져간 건 나야. 그러니까 내가 와야 했던 거고.');
  toast('돌무릎 — 온천굴 안쪽 옛 공동 화로를 찾자');
}
async function stoneBarkaVil() {
  const f = P.flags;
  if (f.stoneDone) return say('바르카', '가져간 걸 갚으러 온 놈은 처음이다. …다음에 오면 목욕간 첫 물은 네 거다. 모아가 양보한다면.');
  if (f.stoneHearth) return stoneFinish();
  return say('바르카', '온천굴 안쪽이다. 박쥐 떼 때문에 우리 광부들은 못 들어간다. …네 불이면 쫓을 수 있겠지.');
}
async function stoneHearthScene() {
  const f = P.flags; if (f.stoneHearth || isKael()) return say('', '옛 공동 화로가 따뜻하게 타고 있다. 물길을 따라 김이 흐른다.');
  if (!f.stoneQ) return say('', '오래 꺼져 있던 돌 화로다. 재가 돌처럼 굳어 있다.');
  heroFace(1);
  await say('', '돌로 쌓은 커다란 화로. 재가 굳어 돌이 되어 있다. 둘레 벽에 글이 새겨져 있다.');
  await say('이그니', '리안. 불씨는 쪼갤 수 없어. 그런데 불은… 나눌 수 있어.');
  await say(R_(), '…나눠도 돼? 성화를 살릴 몫이 줄지 않아?');
  await say('이그니', '불은 나누면 줄지 않아. 옮겨 붙을 뿐이야. 대지의 불씨도 그걸 원해.');
  Snd.sfx('fire'); flash('#ffd080', 0.4);
  const h = World.hero;
  for (let i = 0; i < 40; i++) { emit(h.x + h.w / 2 + 40 * (i / 40), h.y + 10, 2, { cols: FIRE, smin: 20, smax: 80, layer: 1 }); await frame(); }
  f.stoneHearth = 1; Snd.sfx('heal');
  await say('', '불티 하나가 지팡이 끝에서 떨어져 화로로 옮겨 붙는다. 굳은 재가 붉게 갈라지고, 물길을 따라 김이 흐르기 시작한다.');
  await say(R_(), '스승님은 15년 전에 불로 빼앗았어. …나는 돌려줄게. 다 돌려주지는 못해도.');
  toast('불을 나눴다 — 돌무릎 바르카에게 돌아가자', UI.accent);
}
async function stoneFinish() {
  const f = P.flags; if (f.stoneDone) return;
  await say('바르카', '…목욕간에서 김이 오른다. 바닥도 데워지고 있어. 네가 했냐.');
  await say(R_(), '불씨는 못 돌려드려요. 그래서 불을 나눴어요. 옛 화로에요.');
  await say('모아', '오빠! 손 봐, 안 빨개! 따뜻해!');
  await say('바르카', '가져간 걸 갚으러 온 놈은 처음이다. …받아라. 광부들이 불돌 넣고 다니는 주머니다.');
  f.stoneDone = 1;
  P.gold += 250; await give('stonepouch'); gainExpW(900);
  await say('이그니', '나눠도 안 줄었어. 신기하지?');
  toast('「식어 버린 돌무릎」 완료', UI.accent);
}
// the village steams once the hearth is lit
{
  const wu = World.update.bind(World);
  World.update = function (dt) {
    wu(dt);
    if (this.id === 'stoneknee' && P.flags.stoneHearth && Math.random() < dt * 6)
      emit(38 * TS + TS / 2 + rnd(-30, 30), 11 * TS, 1, { cols: ['#fffaf0', '#d4cede'], ang: -Math.PI / 2, spread: 0.4, smin: 20, smax: 50, grav: -30, size: 6, lmax: 1.2 });
  };
}
ENDING_LINES.push([() => P.flags.stoneDone, '돌무릎 온천에는 봄 김이 오른다. 목욕간 첫 물은 여전히 모아 차지라고, 바르카가 대장간에 불돌을 내려오며 투덜댄다.']);
{ // quest log line
  const ql = questList;
  questList = function () {
    const q = ql(), f = P.flags;
    if (f.stoneQ) q.push(['식어 버린 돌무릎', f.stoneDone ? '완료' : f.stoneHearth ? '돌무릎 바르카에게 돌아가자.' : f.stoneVil ? '온천굴 안쪽 옛 공동 화로를 찾자.' : '광산 상층 입구 옆 옆굴로 돌무릎에 가자.', !!f.stoneDone]);
    return q;
  };
}
// the eve: Barka sends a word (only if the chapter is done)
{
  const es = eveScene;
  eveScene = async function () {
    if (!P.flags.stoneDone) return es.apply(this, arguments);
    const sayOld = say; let done = false;
    say = async function (who, line) {
      if (!done && who === '엘다' && typeof line === 'string' && line.startsWith('…다녀오렴')) {
        done = true; say = sayOld;
        await sayOld('문지기 브람', '돌무릎 바르카가 불돌 한 짐을 두고 갔다. 「화로지기 견습한테 대장간 불은 꺼뜨리지 말라고 해라」래.');
      }
      return sayOld.apply(this, arguments);
    };
    try { return await es.apply(this, arguments); } finally { if (say !== sayOld) say = sayOld; }
  };
}
