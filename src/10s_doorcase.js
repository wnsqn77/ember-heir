// ======================= 「누가 문을 열었나」 (IDEAS 17차-1, user: "계속 본편 스토리 늘려줘") =======================
// After the raid on Harven (M6) and before Elda's confession, Igni asks how Kael got into the locked temple on the ritual day.
// No fighting: three clues in the village (a lock opened by key then frosted over, a thread of Frostvale wool, a blank line in the
// dawn watch ledger), then Rian names who opened the door. It was Bram, the old gatekeeper, born in Frostvale: the cult promised
// to spare his refugee family. Elda chooses to find his family instead of punishing him ("not again, not like fifteen years ago"),
// and then she has her own confession to make. A small-scale version of the archive's truth (M7): fear of Frostvale people.
// Old saves skip it: the confession already heard, or the frost ember taken. Rian's run only.
mainQ.doorNeeded = () => P.flags.havenRaid && !P.flags.confess && !P.flags.ember3 && !P.flags.doorDone && !isKael();
mainQ.cluesFound = () => [1, 2, 3].filter(i => P.flags['clue' + i]).length;
const clueGot = async (n, line) => {
  if (P.flags['clue' + n]) return;
  P.flags['clue' + n] = 1; Snd.sfx('item');
  await say('', `단서를 찾았다: ${line} (${mainQ.cluesFound()}/3)`);
  if (mainQ.cluesFound() === 3) await say('이그니', '단서가 다 모였어. 열쇠, 서리골 털실, 새벽 보초… 리안, 짚이는 사람 있어?');
};
EQUIP.gatekey = { slot: 'acc', name: '문지기의 열쇠', luk: 8, def: 4, res: 4, price: 0 };

// clue 1: the temple lock
placeObj('village', 25, 10, 'Ⅳ', { type: 'obj', id: 'clueLock', prop: null, cond: () => !!P.flags.doorQ && !P.flags.clue1 && mainQ.doorNeeded(),
  talk: async () => {
    await say('', '사원 문의 낡은 자물쇠다. 겉에 하얀 서리가 얇게 덮여 있다.');
    await say(R_(), '얼음으로 부순 줄 알았는데… 안쪽 걸쇠가 멀쩡해. 누가 열쇠로 연 다음에 겉만 얼려 놓은 거야.');
    await say('이그니', '부순 척한 거네. 열쇠를 가진 사람이 있었다는 거고.');
    await clueGot(1, '열쇠로 연 자물쇠');
  } });
// clue 2: Greta saw a thread on the fence
wrapTalk('village', 'G', async () => {
  if (!P.flags.doorQ || P.flags.clue2 || !mainQ.doorNeeded()) return false;
  await say('그레타 할머니', '사원 문 말이냐? …의식 날 새벽에 사원 울타리에 이게 걸려 있더구나. 회색 털실 한 올.');
  await say('그레타 할머니', '이렇게 꼬아 짜는 건 서리골 사람들뿐이란다. 15년 전에 북쪽에서 내려온 사람들 옷이 다 이랬지.');
  await clueGot(2, '서리골식으로 짠 털실');
});
// clue 3: Tom's watch ledger
wrapTalk('village', 'T', async () => {
  if (!P.flags.doorQ || P.flags.clue3 || !mainQ.doorNeeded()) return false;
  await say('톰', '보초 장부? 여기 있어. 의식 날 새벽 사원 앞 보초는… 어? 이름 칸이 비어 있네.');
  await say('톰', '그 시간은 늘 문지기 브람 영감님 차례였는데. 영감님은 장부를 한 번도 빼먹은 적이 없거든.');
  await clueGot(3, '비어 있는 새벽 보초 칸');
});

// the old gatekeeper by the inn
placeObj('village', 50, 10, 'Ⅴ', { type: 'npc', id: 'bram', look: 'refugee', name: '문지기 브람', face: -1, wander: 0,
  cond: () => !!P.flags.stolen && !isKael(),
  talk: async () => {
    const f = P.flags;
    if (f.doorDone) return say('문지기 브람', f.ending ? '엘다 님이 우리 식구를 찾아 주셨다네. 손녀가 벌써 내 키만 해.' : '…엘다 님이 북쪽에 사람을 보내셨다네. 기다리는 건 15년이나 해 봤으니, 조금 더는 괜찮아.');
    if (!mainQ.doorNeeded() || !f.doorQ) return say('문지기 브람', '…사원 문을 지키는 게 내 일이었지. 그날은… 아니, 아무것도 아닐세.');
    if (mainQ.cluesFound() < 3) return say('문지기 브람', '조사라도 하는 겐가. …늙은이는 아는 게 없네. 다른 사람한테 물어보게.');
    return doorAccuse();
  } });

async function doorAccuse() {
  await say('이그니', '리안, 누가 문을 열었다고 생각해?');
  const c = await choose(['떠돌이 상인', '문지기 브람', '톰', '다시 생각해 본다']);
  if (c === 3) return;
  if (c === 0) return say('이그니', '상인은 그날 평원에 있었대. 그리고 사원 열쇠를 가질 수가 없잖아.');
  if (c === 2) return say('이그니', '톰은 장부가 빈 걸 보고 제일 놀랐어. …그리고 톰은 의식 날 내내 광장에 있었잖아.');
  const h = World.hero, f = P.flags;
  await say(R_(), '브람 할아버지. 그날 새벽, 사원 문을 연 건… 할아버지죠?');
  await say('문지기 브람', '…');
  await say('문지기 브람', '그래. 내가 열었네. 열쇠로 열고, 교단 사람이 준 얼음으로 겉을 덮었지.');
  await say('문지기 브람', '나는 서리골에서 태어났네. 15년 전 그 밤에 아들 내외랑 손녀가 북쪽 피난민 야영지로 흩어졌지. 살았는지 죽었는지도 몰랐어.');
  await say('문지기 브람', '그런데 교단 사람이 찾아왔더군. 문을 열면, 야영지에 있는 내 식구들을 겨울에서 지켜 주겠다고.');
  await say('문지기 브람', '…성화가 꺼질 줄은 몰랐네. 아니, 알면서도 모른 척했는지도 모르지. 벌을 받겠네.');
  const el = { type: 'npc', id: 'eldaDoor', look: 'elda', name: '엘다', x: h.x - 260, y: h.y + h.h, face: 1, t: 0, vx: 0 };
  World.ents.push(el); heroFace(-1);
  await npcWalk(el, h.x - 60, 90);
  await say('엘다', '…다 들었다, 브람.');
  await say('문지기 브람', '엘다 님. 이 늙은이를 어떻게 하셔도—');
  await say('엘다', '벌은 없다. 서리골 사람이 무서워서 몰아내고 벌주는 일은… 15년 전에 이미 한 번 했다. 다시는 하지 않는다.');
  await say('엘다', '북쪽 야영지에 사람을 보내 네 식구를 찾겠다. 대신 문지기 일은 계속해 다오. 이번에는 아무도 그 문을 몰래 지나가지 못하게.');
  await say('문지기 브람', '…엘다 님.');
  await say('문지기 브람', '이걸 가져가게, 견습. 아니— 리안. 사원 문 열쇠의 짝일세. 이제 내가 가질 자격은 없으니.');
  await give('gatekey'); gainExpW(600);
  f.doorDone = 1;
  await say('엘다', '리안. 사원으로 오너라. …15년 전 일, 나도 너에게 털어놓을 것이 있다.');
  World.ents = World.ents.filter(e => e !== el);
  toast('성화의 사원으로');
}

{ // the temple door waits for the case (the confession inside follows)
  const t = MAPS.village.legend.t.e, oldLock = t.lock, oldLocked = t.locked;
  t.lock = () => (!oldLock || oldLock()) && !(mainQ.doorNeeded());
  t.locked = async () => {
    if (!mainQ.doorNeeded()) return oldLocked ? oldLocked() : say('', '잠겨 있다.');
    if (!P.flags.doorQ) {
      P.flags.doorQ = 1;
      await say('', '사원 문 앞에서 이그니가 문득 멈춘다.');
      await say('이그니', '리안, 하나 이상한 게 있어. 의식 날 사원 문은 잠겨 있었지? 스승님이 늘 잠가 두잖아.');
      await say('이그니', '근데 카엘은 문을 부수지도 않고 들어왔어. 누가 열어 준 거야. 이 마을 안에서.');
      await say(R_(), '…마을 사람 중에? 그런 말 하지 마. …하지만, 확인은 해야겠지. 스승님께 가기 전에.');
      toast('주 임무: 누가 문을 열었나');
    } else await say('이그니', `문을 연 사람을 먼저 찾자. 자물쇠, 사람들 이야기… (${mainQ.cluesFound()}/3)`);
  };
}
{ // quest log line
  const ql = questList;
  questList = function () {
    const q = ql();
    if (q[0] && q[0][0] === '주 임무' && mainQ.doorNeeded() && P.flags.doorQ)
      q[0][1] = mainQ.cluesFound() < 3 ? `의식 날 사원 문을 연 사람을 찾자. 자물쇠를 살피고 마을 사람들에게 묻자. (단서 ${mainQ.cluesFound()}/3)` : '단서가 모였다. 문을 열었을 사람에게 가서 이야기하자.';
    return q;
  };
}
{ // inside the temple too (a warp skips the street door): Elda's confession waits for the case
  const tm = MAPS.temple, old = tm.onEnter;
  tm.onEnter = async () => { if (mainQ.doorNeeded() && P.flags.ember2 && !P.flags.confess) return; return old && old(); };
}
