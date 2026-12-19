// ======================= 「화롯가 이야기」 (IDEAS 17차-5, user: "계속 본편 스토리 늘려줘") =======================
// At a save campfire (or a lit citadel rest brazier) a short talk can wait: Rian and Igni, later Kael. Each one shows once, the
// first unseen one whose moment has come; a small speech mark over the fire says one is waiting. Rian's run only.
// Each: [id, cond, lines]. A line is [speaker, text]; 'R' = Rian.
const FIRE_TALKS = [
  ['ft1', f => f.igni && !f.ember1, [['이그니', '리안, 사람한테 불은 어떤 느낌이야? 나는 불이니까 잘 모르겠어.'], ['R', '음… 겨울 아침에 스승님이 손을 꼭 쥐어 주던 느낌? 따뜻한데, 조금 간지러워.'], ['이그니', '간지러워? 헤헤. 그럼 나도 좀 간지러운 불이 될래.']]],
  ['ft2', f => f.ember1 && f.muralSeen, [['이그니', '그 사당 벽화 말이야. 얼음 쪽 사람, 얼굴은 긁혀 있었는데… 입꼬리가 조금 남아 있었어.'], ['R', '웃고 있었다는 거야?'], ['이그니', '응. 불이랑 같이 서 있으면서 웃고 있었어. 그런 사람을 왜 지웠을까.']]],
  ['ft3', f => f.ember1 && f.proDone && !f.havenRaid, [['R', '지금쯤 마을은 어떨까. 미나는 등불 잘 켜 두고 있으려나.'], ['이그니', '네가 녹여 준 그 등불? 그건 쉽게 안 꺼질걸. 네 불이 들어갔잖아.'], ['R', '…그럼 다행이고. 빨리 돌아가야지.']]],
  ['ft4', f => f.tombDone, [['R', '「불은 데우고, 얼음은 지킨다.」 …아르텐 님 맹세, 자꾸 생각나.'], ['이그니', '나도. 우린 늘 불이 혼자 지킨다고 배웠잖아.'], ['R', '반쪽만 배운 거였나 봐. 나머지 반쪽은 누가 지웠고.']]],
  ['ft5', f => f.havenRaid && !f.confess, [['R', '미나가 떨던 손이 아직도 생각나. 교단 사람들… 아이한테까지.'], ['이그니', '화났어?'], ['R', '응. 엄청. …근데 화난 채로 불을 쓰면 안 된다고 스승님이 그랬어. 불이 사람을 고르지 못하게 된다고.']]],
  ['ft6', f => f.confess && !f.ember3, [['R', '…스승님이 그날 밤에 서리골을 태웠대. 명령이었다고 해도.'], ['이그니', '리안, 화내도 돼.'], ['R', '화나. 처음으로 스승님한테 화가 나. 근데 그보다… 15년 동안 혼자 그걸 안고 있었다는 게 더 화나.'], ['이그니', '…그건 화가 아니라 걱정 같은데.']]],
  ['ft7', f => f.doorDone, [['R', '브람 할아버지는 무서워서 문을 열었대. 식구를 잃을까 봐.'], ['이그니', '무서운 건 다들 마찬가지야. 엘다도, 화로지기회도, 교단도.'], ['R', '그럼 무서울 때 뭘 하느냐가 다른 거네. …나는 문을 닫는 쪽이 아니라, 여는 쪽이고 싶어.']]],
  ['ft8', f => f.bella3, [['R', '벨라도 서리골 아이였어. 배고파서 교단에 들어갔대.'], ['이그니', '어디서 만나도, 서리골 사람들은 다 그날 밤에 멈춰 있어.'], ['R', '그 밤을 끝내는 게… 우리 일일지도 몰라.']]],
  ['ft9', f => f.kaelRival && !f.kaelAlly, [['이그니', '리안, 아까 카엘한테 마지막 한 발 안 쐈지? 쏠 수 있었는데.'], ['R', '…쐈으면 끝났겠지. 근데 그 사람 눈이, 화난 게 아니라 슬퍼 보였어.'], ['이그니', '슬픈 사람을 이기는 건, 불로는 안 되는 거구나.']]],
  ['ft10', f => f.archiveDone, [['이그니', '리안. 세린이라는 이름 들었을 때… 이상했어. 성화 안에 있을 때 들은 노래 같아.'], ['R', '성화 안에서?'], ['이그니', '응. 아주 오래된 불 속에 누가 남겨 둔 목소리 같은 거. 천 년 동안 불이 그 노래를 지키고 있었나 봐.']]],
  ['ft11', f => f.kaelAlly && !f.kaelDone && KAEL_MAPS.includes(World.id), [['카엘', '…불 앞에 앉으니 생각나는군. 서리골에선 겨울에 얼음 감자 수프를 끓였다.'], ['R', '얼음 감자요?'], ['카엘', '눈 속에 묻어 두면 단맛이 든다. 어머니가 끓이면 온 마을이 냄새를 맡고 왔지.'], ['R', '다 끝나면 끓여 줘요. 저 불 피우는 건 자신 있으니까.'], ['카엘', '…그래. 약속하지.']]],
  ['ft12', f => f.kaelAlly && f.sirinDone && !f.kaelDone && KAEL_MAPS.includes(World.id), [['카엘', '시린은 그 목도리를 열두 해나 했다. 낡아서 실이 다 풀렸는데도.'], ['R', '카엘이 처음 준 거라서요.'], ['카엘', '…나는 그걸 줬다는 것도 잊고 있었다. 그 아이는 잊지 않았는데.']]],
  ['ft13', f => f.rootsDone && !f.kaelDone && KAEL_MAPS.includes(World.id), [['R', '「눈이 오면 불을 지펴라, 아가야…」'], ['카엘', '…그 노래.'], ['R', '아까 뿌리에서 들었어요. 마지막 줄까지 아는 할아버지가 설원 야영지에 계세요.'], ['카엘', '끝나면 듣겠다. 이번엔 창고 안이 아니라, 불 앞에서.']]],
];
const fireTalkNext = () => {
  if (isKael() || !P.flags.igni) return null;
  for (const [id, cond, lines] of FIRE_TALKS) if (!P.flags[id] && cond(P.flags)) return { id, lines };
  return null;
};
async function fireTalkPlay(t) {
  P.flags[t.id] = 1;
  heroFace(1);
  for (const [who, text] of t.lines) await say(who === 'R' ? R_() : who, text);
}

{ // campfires: a talk option first when one is waiting
  const _rest = restSave;
  restSave = async function (e) {
    const t = fireTalkNext();
    if (t) {
      const c = await choose(['불가에서 이야기한다', '쉬면서 기록한다 …', '그만둔다'], { cancel: 2 });
      if (c === 0) return fireTalkPlay(t);
      if (c !== 1) return;
    }
    return _rest(e);
  };
}
// citadel rest braziers (objects, not campfires) get the same option once lit
for (const id of ['citadel1', 'citadel2']) {
  const r = MAPS[id] && MAPS[id].legend.r && MAPS[id].legend.r.e; if (!r) continue;
  const old = r.talk;
  r.talk = async function () {
    const t = P.flags['lit_' + r.id] && fireTalkNext();
    if (t) { const c = await choose(['불가에서 이야기한다', '쉰다'], { cancel: 1 }); if (c === 0) return fireTalkPlay(t); if (c == null || c < 0) return; }
    return old.apply(this, arguments);
  };
}

{ // a small speech mark over a fire while a talk is waiting
  const _fxDrawTalk = fxDraw;
  fxDraw = function (cx, cy, back) {
    _fxDrawTalk(cx, cy, back);
    if (back || !World.ents || Math.floor(gameTime * 1.5) % 3 === 2 || !fireTalkNext()) return;
    for (const e of World.ents) {
      const ok = e.type === 'save' || (e.type === 'obj' && /^rest/.test(e.id || '') && P.flags['lit_' + e.id]);
      if (!ok || !World.vis(e)) continue;
      const x = R2(e.x - cx), y = R2(e.y - cy - 78);
      if (x < -30 || x > W + 30) continue;
      ctx.fillStyle = UI.frame; ctx.fillRect(x - 14, y - 10, 28, 18); ctx.fillRect(x - 4, y + 8, 6, 4);
      ctx.fillStyle = UI.panel; ctx.fillRect(x - 12, y - 8, 24, 14);
      ctx.fillStyle = UI.accent; for (let i = -1; i <= 1; i++) ctx.fillRect(x + i * 7 - 2, y - 2, 4, 4);
    }
  };
}
