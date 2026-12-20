// ======================= 「출정 전야」 (IDEAS 21차-1; 2026-12-19 user: "추가한만큼 스토리도 늘어야겠지? 진득하게 플레이하려면?") =======================
// After the roots (M8) the throne door is free, but Kael stops Rian: past that door nobody knows who comes back. Go home once.
// Harven at night: the plaza fire is lit and the people Rian kept promises to come out, one line and a small gift each.
// Then Elda alone at the temple door says what she never said fifteen years ago ("다녀오렴"). Each kept promise also adds one
// line to the ending (ENDING_LINES in 11_story). Old saves past the heart or the ending skip it. Rian's run only.
mainQ.eveNeeded = () => P.flags.rootsDone && !P.flags.eveDone && !P.flags.kaelDone && !P.flags.ending && !isKael();

EQUIP.olenbadge = { slot: 'acc', name: '올렌 대장의 휘장', hp: 50, def: 8, price: 0 };
EQUIP.frostmitt = { slot: 'acc', name: '서리골 털실 장갑', mp: 20, res: 8, price: 0 };

// the promises: [who, condition, look, the farewell, gift, ending line]. find = an NPC already standing in the village.
const EVE_PROMISES = [
  { who: '그레타 할머니', find: e => e.name === '그레타 할머니', look: 'granny', cond: () => P.flags.proBraz,
    say: ['축제 날 화로에 불 붙여 준 거, 이 할미는 기억한다.', '엘다도 그날 밤 꼭 이렇게 떠났지. …수프 남았으니 데워 가거라.'], gift: ['hipotion', 2],
    end: '그레타 할머니는 그 겨울에도 광장 화로 앞에서 아이들에게 수프를 끓였다.' },
  { who: '톰', find: e => e.name === '톰', look: 'tom', cond: () => P.flags.badge1 && P.flags.badge2 && P.flags.badge3,
    say: ['휘장 세 개, 네가 다 찾아 줬잖아. 대장님 것만은… 네 망토에 달아 주고 싶었어.', '돌아오면 순찰대 다시 꾸릴 거야. 너도 명단에 넣어 놨다.'], gift: ['olenbadge', 1],
    end: '톰은 올렌 대장의 휘장을 단 새 순찰대를 꾸렸다. 명단 맨 위에는 아직 돌아오지 않은 대원들의 이름이 있었다.' },
  { who: '미나', find: e => e.name === '미나', look: 'mina', cond: () => P.flags.proLamp && P.flags.havenRaid,
    say: ['오빠가 녹여 준 등불이야. 얼음 속에서도 이거 생각하면서 안 울었어.', '…빌려주는 거야! 꼭 갖고 돌아와야 해.'], gift: null,
    end: '미나의 등불은 그 뒤로 한 번도 꺼지지 않았다.' },
  { who: '문지기 브람', find: e => e.id === 'bram', look: 'refugee', cond: () => P.flags.doorDone,
    say: ['그날 문을 연 건 나였다. 15년을 그 생각만 했지.', '이번엔 내가 문을 지키마. 너는 돌아올 길만 생각해라.'], gift: ['hiether', 2],
    end: '문지기 브람은 북쪽에서 돌아오는 사람들을 위해 마을 문을 밤에도 열어 두었다.' },
  { who: '벨라', find: null, look: 'cultist', cond: () => P.flags.bella3,
    say: ['…왜 그렇게 봐. 오라며. 기억은 해 둔다고 했잖아.', '(서리꽃 매듭이 화롯불에 반짝인다.) 갔다 와, 화로지기. 그 다음 일은 그때 생각할게.'], gift: null,
    end: '봄이 오자, 사원 문 옆에 서리꽃 매듭을 단 아가씨가 자리를 잡았다. 교단 망토는 다시 입지 않았다.' },
  { who: '서리골 피난민', find: null, look: 'refugee', cond: () => P.flags.vaylenDone,
    say: ['그을린 오솔길에서… 베일런 앞을 막아 준 아이지? 우리 셋, 여기 천막에서 살고 있어.', '서리골에서는 먼 길 가는 사람한테 털실 장갑을 떠 준단다. 받아 다오.'], gift: ['frostmitt', 1],
    end: '그을린 오솔길에서 살아남은 사람들은 카엘을 따라 서리골로 돌아가 첫 지붕을 올렸다.' },
  { who: '룬새김꾼 오린', find: e => e.id === 'orin', look: 'carver', cond: () => P.flags.towerDone,
    say: ['탑 꼭대기까지 올라가 스승님 말씀을 전해 줬지. 고맙네.', '이 룬은 「회」. 돌아오는 길을 기억하라는 글자다.'], gift: ['rune_hoe', 1],
    end: null /* his line is the 재의 룬 row already in ENDING_LINES */ },
];
ENDING_LINES.push([() => P.flags.frostDone && (P.flags.eldaEmbers || 0) >= 4, '엘다의 불은 왕좌 앞에서 모두 타 버렸다. 그런데 봄이 오자, 손끝에 촛불 하나만큼의 불이 돌아왔다. 견습생들에게 불을 보여 주기에는 충분했다.']); // Frostvale (10zc): Elda's embers kept
ENDING_LINES.unshift(...EVE_PROMISES.filter(p => p.end).map(p => [p.cond, p.end]));

async function eveScene() {
  if (!mainQ.eveNeeded() || !P.flags.eveQ) return;
  const h = World.hero, gy = h.y + h.h, plaza = 30 * TS;
  await say('', '밤의 하르벤. 광장 화로에 불이 켜져 있고, 그 둘레에 사람들이 모여 있다.');
  await heroWalk(plaza); heroFace(1);
  await say('이그니', '…다들 기다리고 있었나 봐. 리안이 왕좌로 간다는 소식, 벌써 돌았어.');
  // the plaza fire: a brazier beside Rian, everyone in a loose ring around it (alternating sides, nearest first)
  const fx = plaza + 70;
  World.ents.push({ type: 'obj', id: 'eveFire', prop: 'brazier', x: fx, y: gy, fire: () => true, fireY: 40, fireS: 1.6, light: 220 });
  const kept = EVE_PROMISES.filter(p => p.cond()), slots = [-1, 1, -2, 2, -3, 3, -4];
  kept.forEach((p, i) => {
    let e = p.find ? World.ents.find(p.find) : null;
    if (!e) { e = { type: 'npc', id: 'eve' + i, look: p.look, name: p.who, x: 0, y: gy, face: 1, t: 0, vx: 0, talk: async () => say(p.who, p.say[1]) }; World.ents.push(e); }
    e.x = fx + slots[i] * 64 + (slots[i] < 0 ? -50 : 30); e.wander = 0; e.vx = 0; e.face = slots[i] < 0 ? 1 : -1; e.eveTag = 1;
  });
  World.eveTags = 1;
  if (!kept.length) {
    await say('', '광장에는 낯선 얼굴들뿐이다. 다들 화로 불을 쬐며 조용히 리안을 바라본다.');
    await say('이그니', '…괜찮아, 리안. 지켜야 할 사람들이 있다는 건 똑같아.');
  }
  for (let i = 0; i < kept.length; i++) {
    const p = kept[i];
    const e = World.ents.find(o => o.eveTag && o.name === p.who); if (e) heroFace(e.x < heroCX() ? -1 : 1); World.eveTags = p.who;
    for (const l of p.say) await say(p.who, l);
    if (p.gift) await give(p.gift[0], p.gift[1]);
  }
  if (kept.length) await say(R_(), kept.length >= 5 ? '…다들, 고마워요. 꼭 돌아올게요.' : '…고마워요. 다녀올게요.');
  // Elda at the temple door
  const tx = 23 * TS;
  await heroWalk(tx + 90); heroFace(-1);
  const el = { type: 'npc', id: 'eldaEve', look: 'elda', name: '엘다', x: tx, y: gy, face: 1, t: 0, vx: 0, talk: async () => say('엘다', '다녀오렴, 리안.') };
  World.ents.push(el);
  await say('', '사원 문 앞, 엘다가 혼자 서 있다. 화롯불이 지팡이 끝에 비친다.');
  await say('엘다', kept.length ? `…${kept.length}명이나 나왔구나. 네가 이 마을을 이렇게 데워 놓았어.` : '…조용한 밤이구나.');
  await say('엘다', '15년 전 그 밤, 나는 아무에게도 말하지 않고 북쪽으로 떠났다. 돌아올 자리를 남기지 않았지.');
  await say('엘다', '그래서 돌아와서도, 한참을 이 문 앞에 서 있었다. 들어갈 수가 없어서.');
  await say(R_(), '스승님….');
  await say('엘다', '너는 그러지 마라. 왕좌 너머에서 무엇을 보든, 이 불을 기억해라.');
  await say('엘다', '…다녀오렴, 리안.');
  await say(R_(), '다녀오겠습니다!');
  await give('elixir', 1);
  P.flags.eveDone = 1; World.eveTags = 0;
  Snd.sfx('item');
  toast('주 임무: 왕좌로 — 카엘이 문 앞에서 기다린다');
}

{ // the throne door: one more stop after the roots
  const v = MAPS.citadel2.legend.V.e, oldLock = v.lock, oldLocked = v.locked;
  v.lock = () => oldLock() && !mainQ.eveNeeded();
  v.locked = async () => {
    if (!oldLock() || !mainQ.eveNeeded()) return oldLocked();
    if (!P.flags.eveQ) {
      P.flags.eveQ = 1;
      await say('', '뿌리가 풀린 얼음 문이 조금 열려 있다. 그 너머에서 낮은 고동 소리가 들린다.');
      await say('카엘', '…잠깐, 리안.');
      await say('카엘', '이 문을 넘으면 누가 돌아올지 모른다. 열다섯 해 전 나는 작별 인사도 못 하고 모든 걸 잃었다.');
      await say('카엘', '하르벤에 한 번 다녀와라. 기다리는 사람이 있는 곳이잖나. 문은 내가 지키고 있겠다.');
      await say('이그니', '스승님도 마을로 먼저 돌아가셨대. …가자, 리안. 오늘 밤만.');
      toast('주 임무: 출정 전야 — 하르벤으로');
    } else await say('카엘', '문은 내가 지킨다. 하르벤에 먼저 다녀와라.');
  };
}
{ // Harven at night while the eve is on; the scene starts at the village gate
  const m = MAPS.village, prev = m.onEnter;
  m.dark = () => P.flags.eveQ && !P.flags.eveLeft ? 0.5 : 0;
  m.darkCol = '6,6,20';
  m.onEnter = async () => {
    if (P.flags.eveDone && !P.flags.eveLeft) P.flags.eveLeft = 1; // back in daylight after the night is over
    if (mainQ.eveNeeded() && P.flags.eveQ) { await eveScene(); return; }
    if (prev) await prev();
  };
}
{ // the speaker's name over their head while the scene runs (the usual name tag hides during scenes)
  const fd = fxDraw;
  fxDraw = function (cx, cy, back) {
    fd(cx, cy, back); if (back || !World.eveTags) return;
    for (const e of World.ents) if (e.eveTag && e.type === 'npc' && e.name === World.eveTags) {
      const tw = txtW(e.name, 20), X = Math.round(e.x - cx), Y = Math.round(e.y - cy - npcHeight(e) - 30);
      pxRect(X - tw / 2 - 6, Y - 2, tw + 12, 26, UI.ink); txt(e.name, X - tw / 2, Y, UI.text, 20, 'left', false);
    }
  };
}
{ // quest log line
  const ql = questList;
  questList = function () {
    const q = ql();
    if (q[0] && q[0][0] === '주 임무' && mainQ.eveNeeded() && P.flags.eveQ)
      q[0][1] = '왕좌로 가기 전에 하르벤에 다녀오자. 밤의 광장에서 사람들이 기다린다.';
    else if (q[0] && q[0][0] === '주 임무' && P.flags.rootsDone && P.flags.kaelAlly && !P.flags.kaelDone && !P.flags.ending && !isKael())
      q[0][1] = '얼음 성채 내성, 왕좌 문 앞에서 카엘이 기다린다. 함께 왕좌로 가자.';
    return q;
  };
}
