// ======================= 본편 서브퀘 S8·S9 (2026-12-19 user: "계속 본편 스토리 늘려줘") =======================
// Side stories that grow out of the new main steps: the raid (M6) and the archive (M7). Rian's run only.

// S8 「순찰대의 마지막 보고」: Tom asks for the badges of three patrolmen frozen on the raid road; the last one is an ambush
const BADGES = [['plains', 40, 9], ['forest', 92, 8], ['ashpath', 62, 10]];
BADGES.forEach(([id, x, y], i) => placeObj(id, x, y, '¤', { type: 'obj', id: 'badge' + (i + 1), prop: null,
  cond: () => P.flags.badgeQ && !P.flags['badge' + (i + 1)] && !isKael(),
  talk: async () => {
    const n0 = [1, 2, 3].filter(k => P.flags['badge' + k]).length;
    if (n0 === 2) { // the last badge: the cult left someone behind
      await say('', '그을린 흙 속에 순찰대 휘장이 반쯤 묻혀 있다. 손을 뻗는 순간, 덤불 뒤에서 교단 잔당이 뛰쳐나온다!');
      const r = await battle(['raidcult', 'raidhound', 'raidcult'], { canLose: 1 });
      if (r !== 'win') return;
    }
    P.flags['badge' + (i + 1)] = 1; Snd.sfx('item');
    const n = [1, 2, 3].filter(k => P.flags['badge' + k]).length;
    await say('', ['얼어붙은 순찰대 휘장이다. 뒷면에 「하르벤 순찰대 — 마르코」라고 새겨져 있다.', '얼어붙은 순찰대 휘장이다. 뒷면에 「하르벤 순찰대 — 제니」라고 새겨져 있다.', '얼어붙은 순찰대 휘장이다. 뒷면에 「하르벤 순찰대 — 대장 올렌」이라고 새겨져 있다.'][i]);
    toast(`순찰대 휘장 ${n}/3`, UI.accent);
  } }));
wrapTalk('village', 'T', async () => {
  const f = P.flags; if (isKael() || !f.havenRaid || f.badgeDone) return false;
  const n = [1, 2, 3].filter(k => f['badge' + k]).length;
  if (!f.badgeQ) {
    await say('톰', '리안… 부탁이 하나 있어. 습격 날 순찰대 셋이 교단을 막으러 나갔다가 돌아오지 못했어.');
    await say('톰', '마르코, 제니, 그리고 대장님. 교단이 지나간 길—평원, 숲, 그을린 오솔길 어딘가에 쓰러져 있을 거야.');
    await say('톰', '살아 있을 거라곤 생각 안 해. 그래도… 휘장만이라도 가족들한테 돌려주고 싶어.');
    if (await choose(['찾아 올게', '나중에'], { cancel: 1 }) !== 0) return;
    f.badgeQ = 1; toast('퀘스트: 순찰대의 마지막 보고'); return;
  }
  if (n < 3) return say('톰', `${n}/3. …교단이 지나간 길을 따라가 봐. 평원, 숲, 오솔길.`);
  f.badgeDone = 1;
  await say('톰', '…다 찾아 왔구나. 대장님 휘장까지.');
  await say('톰', '대장님이 늘 그랬어. 순찰대는 불을 쓰지 못해도, 불 곁을 지키는 사람들이라고.');
  await say('톰', '이건 대장님 칼집에 달려 있던 거야. 너한테 주라고… 아마 대장님도 그러셨을 거야.');
  P.gold += 400; await give('hiether', 2); await give('heatgem', 1); gainExpW(1100);
});

// S9 「세린의 자장가」: the old refugee hums a Frostvale lullaby with lines missing; three verses are frozen in the north
const VERSES = [
  ['snow1', 112, 6, '「눈이 오면 불을 지펴라, 아가야. 밤은 길고 바람은 차단다.」'],
  ['snow2', 50, 5, '「불이 너무 뜨거우면 얼음이 그 손을 잡아 주리라.」'],
  ['archive', 30, 12, '「불은 데우고, 얼음은 지킨다— 세린이 그렇게 노래했단다.」'],
];
VERSES.forEach(([id, x, y, line], i) => placeObj(id, x, y, '¥', { type: 'obj', id: 'verse' + (i + 1), prop: null,
  cond: () => P.flags.verseQ && !P.flags['verse' + (i + 1)] && !isKael(),
  talk: async () => {
    P.flags['verse' + (i + 1)] = 1; Snd.sfx('item');
    await say('', '얼음 표면에 손톱으로 긁은 듯한 글씨가 남아 있다. 누군가 잊지 않으려고 새겨 둔 노랫말이다.');
    await say('노랫말', line);
    toast(`자장가 ${[1, 2, 3].filter(k => P.flags['verse' + k]).length}/3`, UI.accent);
  } }));
wrapTalk('snow1', 'E', async () => {
  const f = P.flags; if (isKael() || !f.archiveDone || f.verseDone) return false;
  const n = [1, 2, 3].filter(k => f['verse' + k]).length;
  if (!f.verseQ) {
    await say('피난민 노인', '흠, 흐음… 아, 화로지기 아가씨인가. 서리골 자장가를 흥얼거리고 있었다네.');
    await say('피난민 노인', '어머니가 불러 주던 노래인데, 나이를 먹으니 가사가 자꾸 빠져. 「세린」이라는 이름이 나왔던 것만 기억나.');
    await say(R_(), '세린…! 그 노래, 끝까지 듣고 싶어요.');
    await say('피난민 노인', '서리골 사람들은 잊지 않으려고 얼음 벽에 가사를 새기곤 했지. 야영지 높은 곳, 사당 근처, 그리고 사당 아래 어딘가에.');
    f.verseQ = 1; toast('퀘스트: 세린의 자장가'); return;
  }
  if (n < 3) return say('피난민 노인', `${n}/3절이로군. 높은 곳과 얼음 벽을 잘 살펴보게.`);
  f.verseDone = 1;
  await say('피난민 노인', '그래, 그래… 이거였어. 「불은 데우고, 얼음은 지킨다」.');
  await say('피난민 노인', '화로지기한테서 이 노래를 듣게 될 줄은 몰랐군. …고맙네. 어머니 목소리가 들리는 것 같아.');
  await say('이그니', '(…천 년 동안 비석에서는 지워졌는데, 노래로는 남아 있었구나.)');
  await give('elixir', 1); await give('megapotion', 3); gainExpW(1500);
});

{ // quest log
  const ql = questList;
  questList = function () {
    const q = ql(), f = P.flags;
    if (!isKael()) {
      if (f.badgeQ) q.push(['순찰대의 마지막 보고', f.badgeDone ? '완료' : `교단이 지나간 평원·숲·그을린 오솔길에서 순찰대 휘장을 찾아 톰에게 (${[1, 2, 3].filter(k => f['badge' + k]).length}/3)`, !!f.badgeDone]);
      if (f.verseQ) q.push(['세린의 자장가', f.verseDone ? '완료' : `설원 야영지 높은 곳·사당 근처·기록관의 얼음 벽에서 노랫말을 찾아 피난민 노인에게 (${[1, 2, 3].filter(k => f['verse' + k]).length}/3)`, !!f.verseDone]);
    }
    return q;
  };
}

// pickups with no prop (S8 badges, S9 verses, Elda's diary pages) were invisible: a small pulsing sparkle over each one
{
  const _fxDrawPick = fxDraw;
  fxDraw = function (cx, cy, back) {
    _fxDrawPick(cx, cy, back);
    if (back || !World.ents) return;
    const ph = gameTime % 1.2, k = Math.min(1, ph / 0.7), r = ph < 0.7 ? Math.max(4, R2(14 * (k < 0.5 ? k * 2 : 2 - k * 2))) : 0;
    for (const e of World.ents) if (e.type === 'obj' && e.prop === null && World.vis(e)) {
      const x = R2(e.x - cx), y = R2(e.y - cy - 20 - 2 * Math.round(Math.sin(gameTime * 3)));
      if (x < -20 || x > W + 20) continue;
      if (r) pxStar(x, y, r, '#fffaf0');
      pxRect(x - 3, y - 3, 6, 6, UI.accent);
    }
  };
}
