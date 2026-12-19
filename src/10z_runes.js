// ======================= 룬새김꾼 오린 「재의 룬」 (2026-12-19 user: "추가한만큼 스토리도 늘어야겠지? 진득하게 플레이하려면?") =======================
// A story chapter for the new loot: the runes are the script of Frostvale's seal-keepers, the 「재의 수호자」 (Ash Wardens),
// and their seer, the 「잿불 예언자」. Orin, an old refugee carver in Harven, was a wardens' apprentice who fled the night Frostvale burned.
// R1 Orin (village) -> three rune stones guarded by warden statues (forest, mines1, snow1) -> Orin: the wardens' story + 인장
// -> the seer's shrine (snow2): the seer's shade, a prophecy of "two fires" -> Orin: what he never told Sirin. Rian's run only.
NPC_LOOK.carver = { k: 'pl_n_bearded', mode: 'hue260' };
ENEMIES.runeguard1 = { name: '룬 문지기 석상', sp: { key: 'm_skel_f2', fps: 6, fl: 1, scale: 1 }, art: 'knight', pal: 'knight', ai: 'heavy', hp: 420, atk: 18, def: 10, spd: 40, exp: 70, gold: 40, fire: 1, scale: 2.2, aggro: 400 };
ENEMIES.runeguard2 = Object.assign({}, ENEMIES.runeguard1, { hp: 900, atk: 30, def: 16, exp: 140, gold: 70 });
ENEMIES.runeguard3 = Object.assign({}, ENEMIES.runeguard1, { hp: 1500, atk: 44, def: 22, exp: 240, gold: 110 });
ENEMIES.seershade = { name: '잿불 예언자의 그림자', sp: { key: 'm_ghost_f2', atk: 'm_ghostsh_f2', fps: 8, scale: 1 }, art: 'ghost', pal: 'ghost', ai: 'fly', ghost: 1,
  hp: 2600, atk: 50, def: 18, spd: 85, exp: 420, gold: 200, fire: 1.1, holy: 1.4, scale: 2, aggro: 600 };
const runeOn = () => !isKael() && !!P.flags.stolen;
const RUNE_STONES = [
  { n: 1, map: 'forest', x: 88, y: 22, ch: '①', cond: f => f.runeQ, foe: 'runeguard1', gift: 'rune_hoe', where: '속삭임 숲',
    lore: ['돌에 새겨진 룬이 붉게 달아오른다.', '「우리는 재를 지킨다. 불이 꺼진 뒤에도 남는 것을.」'] },
  { n: 2, map: 'mines1', x: 58, y: 22, ch: '②', cond: f => f.runeQ && f.ember1, foe: 'runeguard2', gift: 'rune_myeong', where: '잿불 광산',
    lore: ['룬이 하나씩 깨어난다. 오래된 손자국이 돌에 남아 있다.', '「심장을 묶은 사슬은 다섯. 그 열쇠는 이름. 이름을 잊으면 사슬도 녹는다.」'] },
  { n: 3, map: 'snow1', x: 64, y: 20, ch: '③', cond: f => f.runeQ && f.ember2, foe: 'runeguard3', gift: 'rune_hwa', where: '서리 설원',
    lore: ['눈 밑에서 마지막 룬이 푸르게, 그리고 붉게 빛난다.', '「마지막 수호자 세린에게. 우리가 돌아오지 못하거든, 네가 문을 지켜라.」'] },
];
const runeStonesDone = () => RUNE_STONES.filter(s => P.flags['rs' + s.n]).length;

// ---------- Orin, the carver (village) ----------
placeObj('village', 39, 10, '④', { type: 'npc', id: 'orin', look: 'carver', name: '룬새김꾼 오린', face: 1, wander: 0,
  cond: () => runeOn(),
  talk: async () => {
    const f = P.flags;
    if (!f.runeQ) return orinMeet();
    if (!f.runeMid) {
      if (runeStonesDone() < 3) {
        const left = RUNE_STONES.filter(s => !f['rs' + s.n]).map(s => s.where).join(', ');
        await say('룬새김꾼 오린', `룬 비석은 아직 ${left}에 남아 있네. 석상이 지키고 있을 걸세. 서두르지 말게, 돌은 기다리니까.`);
        return say('룬새김꾼 오린', '박는 건 메뉴의 「세공」에서. 룬은 순서가 곧 뜻이라네. 화 다음에 회, 그런 식으로.');
      }
      return orinMid();
    }
    if (!f.seerDone) return say('룬새김꾼 오린', '서리 사당 깊은 곳, 예언자의 사당. …그분이 아직 거기 계신다면, 내 대신 안부를 전해 주게.');
    if (!f.runeDone) return orinEnd();
    return say('룬새김꾼 오린', pick(['룬은 돌에 새기는 게 아니라네. 잊지 않겠다는 약속을 새기는 거지.', '요즘은 마을 아이들한테 「화」 룬부터 가르치고 있다네. 제일 쉽고, 제일 따뜻하니까.', f.ending ? '세린… 아니, 시린 이야기는 들었네. 늦었지만, 이제 그 아이 이름도 돌에 새길 수 있겠어.' : '북쪽이 춥군. 이 늙은 손도 다시 떨리기 시작했어.']));
  } });

async function orinMeet() {
  await say('룬새김꾼 오린', '…불꽃 냄새. 화로지기네 견습이로군. 잠깐 앉았다 가게.');
  await say(R_(), '돌에 새기시는 건… 글자예요?');
  await say('룬새김꾼 오린', '룬이라네. 서리골 말이지. 남쪽 사람들은 이제 읽을 줄도 모르지만.');
  await say('룬새김꾼 오린', '옛날 서리골엔 「재의 수호자」라는 사람들이 있었네. 북쪽 깊은 곳에 묶인 무언가를 지키던 문지기들이지. 이건 그들의 글자야.');
  await say('이그니', '리안, 저 돌… 불씨처럼 따뜻해. 진짜야.');
  await say('룬새김꾼 오린', '눈이 좋은 정령이로군. 룬은 혼자서는 조금 따뜻할 뿐이지만, 순서대로 이어 박으면 「문장」이 되어 깨어난다네.');
  await say('룬새김꾼 오린', '자, 하나 줌세. 그리고 이 지팡이. 홈이 두 개 파여 있지. 거기에 보석이나 룬을 박는 걸 「세공」이라 하네.');
  const id = newGenId(); LOOT_PENDING[id] = Object.assign(genItem(1, Math.max(3, P.lv)), { b: 'staff', name: '오린의 홈 파인 지팡이', sock: [null, null] }); genMaterialize(id);
  await give('rune_hwa'); await give('gem_fire'); await give(id);
  await say('룬새김꾼 오린', '메뉴의 「세공」에서 박을 수 있다네. 한 번 박은 건 빠지지 않으니 신중하게.');
  await say('룬새김꾼 오린', '…그리고 하나 부탁이 있네. 수호자들이 남긴 룬 비석이 세 개 있어. 숲, 광산, 설원. 늙은 다리로는 못 가네.');
  await say('룬새김꾼 오린', '비석 곁엔 수호자들이 세운 석상이 있을 걸세. 주인을 잃은 지 오래라, 누구든 막아설 게야.');
  await say(R_(), '가는 길이니까, 들러 볼게요.');
  await say('이그니', '아, 그리고 리안! 레벨이 오를 때마다 네 안의 불길에도 「맥」이 생겨. 메뉴 「특성」에서 이어 깨울 수 있어. 스킬도 갈고닦을 수 있고!');
  P.flags.runeQ = 1;
}
async function orinMid() {
  await say('룬새김꾼 오린', '…세 비석의 글을 다 읽었다고? 「마지막 수호자 세린에게」… 그렇게 쓰여 있었나.');
  await say('룬새김꾼 오린', '사실을 말하지. 나는 수호자들의 제자였네. 열 살 꼬마였지. 그 밤, 서리골이 불타던 밤에 스승들은 문으로 갔고… 나는 남쪽으로 도망쳤어.');
  await say(R_(), '세린이라는 사람은요?');
  await say('룬새김꾼 오린', '수호자들 중 막내였지. 얼음을 다루던 아이. 그 뒤로 소식은 못 들었네. …살아 있다면 지금쯤 다른 이름을 쓰고 있겠지.');
  await say('이그니', '(…리안, 혹시.)');
  await say('룬새김꾼 오린', '이건 스승이 내게 맡긴 인장일세. 수호자의 갑주와 검과 짝을 이루지. 언젠가 셋이 다 모이면, 재가 너를 지켜 줄 걸세.');
  await give('ash_c');
  await say('룬새김꾼 오린', '그리고 룬 문장 하나. 회, 회, 명. 「재의 장막」. 소켓이 셋인 방어구에 그 순서로 박게.');
  await say('룬새김꾼 오린', '마지막으로… 서리 사당 깊은 곳에 「잿불 예언자」의 사당이 있네. 수호자들에게 앞날을 읽어 주던 분이지. 가 보게. 그분은 자네를 기다렸을지도 몰라.');
  P.flags.runeMid = 1; gainExpW(60);
}
async function orinEnd() {
  await say('룬새김꾼 오린', '예언자를 만났다고. …「두 불, 하나는 얼음으로 타는 불」. 그분 말씀은 늘 그랬지, 수수께끼 같았어.');
  await say(R_(), '시린… 성채의 얼음술사가 세린일지도 몰라요. 카엘 곁에 있어요.');
  await say('룬새김꾼 오린', '……그런가. 그 아이가, 아직 문을 지키고 있었던 게로군. 잘못된 쪽에서.');
  await say('룬새김꾼 오린', '만나거든 전해 주게. 오린이, 도망친 꼬마 오린이 미안하다고. 그리고 수호자들은 너를 잊지 않았다고.');
  await say('룬새김꾼 오린', '이건 마지막 룬 문장일세. 명, 화, 명. 「새벽불」. 밤이 가장 길 때 박는 문장이지.');
  await give('rune_myeong', 2); await give('rune_hwa');
  P.flags.runeDone = 1; gainExpW(150);
  toast('「재의 룬」 완료', UI.accent);
}

// ---------- the three rune stones ----------
for (const S of RUNE_STONES) placeObj(S.map, S.x, S.y, S.ch, { type: 'obj', id: 'runestone' + S.n, prop: 'altar', fire: () => !!P.flags.runeQ && !P.flags['rs' + S.n], fireY: 40, fireS: 1.1, light: 90,
  cond: () => runeOn(),
  talk: async () => {
    const f = P.flags;
    if (f['rs' + S.n]) return say('', '룬 비석. 새겨진 글이 은은하게 따뜻하다.');
    if (!S.cond(f)) return say('', f.runeQ ? '룬이 새겨진 비석. 아직 무언가 잠들어 있는 것 같다.' : '알 수 없는 글자가 새겨진 오래된 비석이다.');
    await say('', '비석에 손을 대자, 뒤에 서 있던 석상의 눈에 불이 켜진다.');
    await say('이그니', '움직인다! 리안, 문지기야!');
    const r = await battle([S.foe], { x: World.hero.x + 200, canLose: 1 });
    if (r !== 'win') return;
    for (const l of S.lore) await say('', l);
    await give(S.gift);
    f['rs' + S.n] = 1;
    const n = runeStonesDone();
    if (n < 3) toast(`룬 비석 ${n}/3`, UI.accent); else { toast('룬 비석 3/3 — 오린에게 돌아가자', UI.accent); await say('이그니', '세 개 다 읽었어! 오린 할아버지한테 가 보자.'); }
  } });

// ---------- the seer's shrine (snow2) ----------
placeObj('snow2', 59, 22, '⑤', { type: 'obj', id: 'seershrine', prop: 'altar', fire: () => !!P.flags.runeMid && !P.flags.seerDone, fireY: 40, fireS: 1.4, light: 120,
  cond: () => runeOn(),
  talk: async () => {
    const f = P.flags;
    if (f.seerDone) return say('', '예언자의 사당. 재 위에 작은 발자국 하나가 남아 있다.');
    if (!f.runeMid) return say('', '무너진 사당. 재가 무릎까지 쌓여 있다.');
    const h = World.hero, sx = h.x + 200, sy = h.y + h.h;
    const sh = { type: 'npc', id: 'seerN', look: 'monk', name: '잿불 예언자', x: sx, y: sy, face: -1, t: 0, vx: 0 };
    World.ents.push(sh); flash('#ffa630', 0.3); Snd.sfx('ice'); heroFace(1);
    await say('잿불 예언자', '…왔구나. 불을 든 아이. 천 번은 꿈에서 본 얼굴이다.');
    await say('잿불 예언자', '들어라. 두 불이 북쪽에서 만난다. 하나는 붉게 타고, 하나는 얼음으로 탄다. 둘이 서로를 끄면 심장이 깨어나고, 서로를 데우면 문이 닫힌다.');
    await say(R_(), '얼음으로 타는 불… 카엘 말이에요?');
    await say('잿불 예언자', '이름은 보지 못한다. 나는 그림자일 뿐. …그리고 그림자는 심장의 냉기를 너무 오래 마셨다. 마지막 남은 내가 너를 시험하게 해 다오.');
    World.ents = World.ents.filter(e => e !== sh);
    const r = await battle(['seershade'], { x: sx, canLose: 1 });
    if (r !== 'win') return;
    const sh2 = Object.assign({}, sh, { x: h.x + 140 }); World.ents.push(sh2);
    await say('잿불 예언자', '…따뜻하구나. 오랜만이야, 이런 불은.');
    await say('잿불 예언자', '오린에게 전해라. 도망친 게 아니라, 살아남은 거라고. 수호자들은 그걸 바랐다.');
    await say('잿불 예언자', '그리고 이 눈을 가져가라. 앞날은 못 보여 주지만, 불길이 어디로 번질지는 보일 것이다.');
    World.ents = World.ents.filter(e => e !== sh2); flash('#fffaf0', 0.3);
    for (let j = 0; j < 30; j++) emit(sx + rnd(-20, 20), sy - rnd(0, 70), 1, { cols: ['#fffaf0', '#ffe070', '#ffa630'], smin: 30, smax: 120, grav: -40, size: 6, lmax: 0.9, layer: 1 });
    await give('see_c');
    f.seerDone = 1;
    await say('이그니', '…리안. 「서로를 데우면 문이 닫힌다」. 카엘이랑 싸우는 게 답이 아닐 수도 있어.');
  } });

// ---------- quest log, Sirin's scene and the ending ----------
{
  const ql = questList;
  questList = function () {
    const q = ql(); if (isKael() || !P.flags.runeQ) return q;
    const f = P.flags;
    const d = f.runeDone ? '완료' : f.seerDone ? '하르벤의 오린에게 예언자의 말을 전하자.' : f.runeMid ? '서리 사당 깊은 곳의 「잿불 예언자」 사당을 찾자.' : runeStonesDone() >= 3 ? '하르벤의 오린에게 돌아가자.' : `수호자의 룬 비석을 읽자 (${runeStonesDone()}/3) — 숲, 광산, 설원.`;
    q.push(['재의 룬', d, !!f.runeDone]); return q;
  };
}
