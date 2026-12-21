// ===================== 38차-1 「봉화를 본 사람들」 (본편 짧은 장면, 싸움 없음) =====================
// 리안이 빙벽을 녹이려고 켠 세 봉화는 15년 전 꺼진 "고개를 넘어 내려와도 된다"는 하르벤의 불이었다.
// ① 설원 야영지 피난민 노인(말 걸기로만 시작, 관문 없음) → 리안이 고름(약속/정직)
// ② 엘다(사원 또는 설원 사당 앞): 봉화를 끄라는 명령을 들고 고개에 오른 사람이 자기였다고 말함 → 부싯돌
// ③ 문지기 브람: 봉화를 보고 내려온 사람 둘이 문 옆에 선다.
// 새 플래그만: bfolkQ(①), bfolkPromise(1 약속 / 0 정직), bfolkElda(②), bfolkDone(③). 옛 플래그는 읽기만 한다.
EQUIP.beaconflint = { slot: 'acc', name: '봉화지기의 부싯돌', mag: 6, luk: 4, price: 0, pass: { burnCh: 0.05 }, uniq: ['봉화의 불씨', '화상 확률 +5%'] };

const bfolkOpen = () => !isKael() && mainQ.beaconsLit() >= 3;

wrapTalk('snow1', 'E', async () => {
  const f = P.flags; if (!bfolkOpen() || f.bfolkQ) return false;
  await say('피난민 노인', '젊은이, 저기 남쪽 하늘 좀 보게. …고개 위 봉화 셋이 탔어. 15년 만이야.');
  await say('피난민 노인', '옛날엔 겨울이 독한 해면 하르벤이 저 세 불을 켰지. "고개를 넘어 내려와도 된다"는 뜻이었어.');
  await say('피난민 노인', '그 밤 뒤로 누가 불을 끄고 길을 닫았지. 그런데 이제 다시 켜졌으니… 하르벤이 대답을 한 게지.');
  await say('피난민 아이', '할아버지, 그럼 우리 이제 내려가도 돼? 진짜로?');
  await say('리안', '(…빙벽을 녹이려고 켠 불이었는데.)');
  const c = await choose(['…네. 와도 돼요.', '아직… 모르겠어요.']);
  f.bfolkQ = 1; f.bfolkPromise = c === 0 ? 1 : 0;
  if (c === 0) await say('피난민 노인', '허허… 그 말 한마디를 15년 기다렸네. 고맙네, 젊은이.');
  else await say('피난민 노인', '그래, 정직한 대답이로구먼. 그래도 불은 켜졌어. 그거면 됐네.');
  await say('이그니', '…나 그거 몰랐어. 정말이야.');
  await say('리안', '나도. …그래도 내가 켠 불이야. 엘다 님께 여쭤봐야겠어.');
  toast('새 목표: 봉화를 본 사람들');
});

async function bfolkEldaScene() {
  const f = P.flags;
  await say('엘다', '…봉화 이야기를 들었구나. 그래, 숨기지 않으마.');
  await say('엘다', '서리골의 밤이 지나고, 화로지기회는 고개의 세 불을 끄라고 했다. 그 명령을 들고 고개에 오른 사람이 나였다.');
  await say('엘다', '불을 끄면서 생각했지. 이 불을 보고 내려올 사람이 아직 남아 있으면 어쩌나 하고. …그래도 껐다.');
  if (f.bfolkPromise) { await say('리안', '저는 와도 된다고 했어요. 모르고 켠 불인데도요.'); await say('엘다', '그럼 그 약속은 이제 하르벤의 약속이다. 내가 못 지킨 것을 네가 지키는구나.'); }
  else { await say('리안', '저는 모르겠다고 했어요. 거짓말은 하기 싫어서.'); await say('엘다', '모른다고 한 것도 대답이다. 다음엔 네가 정하거라. 그때는 내가 따르마.'); }
  await say('엘다', '이걸 가져가거라. 봉화지기가 쓰던 부싯돌이다. 나는 이걸로 불을 껐지만, 너는 켜는 데 쓰거라.');
  P.gold += 200; await give('beaconflint'); f.bfolkElda = 1;
  toast('브람에게 가 보자');
}
{ // ② Elda: in the temple (eldaTalk) or before the frost shrine (snow2 'L')
  const et = eldaTalk;
  eldaTalk = async function () { const f = P.flags; if (f.bfolkQ && !f.bfolkElda && !isKael()) { await bfolkEldaScene(); } return et.apply(this, arguments); };
}
wrapTalk('snow2', 'L', async () => { const f = P.flags; if (!f.bfolkQ || f.bfolkElda || isKael()) return false; await bfolkEldaScene(); });

// ③ Bram at the inn door, then two people from the north stand beside him
wrapTalk('village', 'Ⅴ', async () => {
  const f = P.flags; if (!f.bfolkElda || f.bfolkDone) return false;
  await say('문지기 브람', '자네 왔나. 오늘 아침, 북쪽 고개에서 사람이 둘 내려왔네. 봉화를 보고 왔다더군.');
  await say('문지기 브람', '15년 동안 아무도 안 내려왔는데. …문지기 노릇이 다시 일이 되는구먼.');
  await say('리안', '(내가 켠 불이 사람을 움직였어.)');
  f.bfolkDone = 1; gainExpW(600);
});
placeObj('village', 46, 10, 'Ⅺ', { type: 'npc', id: 'bfolk1', look: 'reffather', name: '고개를 넘은 사람', face: 1, wander: 0,
  cond: () => !!P.flags.bfolkDone && !isKael(),
  talk: async () => say('고개를 넘은 사람', P.flags.bfolkPromise ? '봉화 아래에서 누가 "와도 된다"고 했다더군. 그 말을 듣고 짐을 쌌어.' : '불이 켜졌으니 와 봤지. 문이 열려 있어서 다행이야.') });
placeObj('village', 54, 10, 'Ⅻ', { type: 'npc', id: 'bfolk2', look: 'refugee', name: '고개를 넘은 노인', face: -1, wander: 0,
  cond: () => !!P.flags.bfolkDone && !isKael(),
  talk: async () => say('고개를 넘은 노인', '하르벤 빵 냄새는 그대로구먼. 야영지 사람들도 날이 풀리면 내려올 게야.') });

ENDING_LINES.push([() => P.flags.bfolkDone, '고개의 세 봉화는 이제 꺼지지 않는다. 겨울이 독한 해마다 북쪽 사람들이 그 불을 보고 하르벤 문을 두드린다.']);
{ // quest log line
  const ql = questList;
  questList = function () {
    const q = ql(), f = P.flags;
    if (f.bfolkQ) q.push(['봉화를 본 사람들', f.bfolkDone ? '완료' : f.bfolkElda ? '하르벤 여관 앞 문지기 브람에게 가 보자.' : '봉화 이야기를 엘다에게 묻자(사원, 또는 설원 사당 앞).', !!f.bfolkDone]);
    return q;
  };
}
