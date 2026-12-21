// ======================= 「스승의 견습 일지」 (IDEAS 32차-1, user: "본편 스토리·플탐 계속") =======================
// After Elda's confession and the old diary (S3 「엘다의 옛 일기」), Greta brings out one more book: the journal young Elda
// kept as an apprentice, before she ever went to the palace. Three pages point to three spots around Harven:
// the scorched rock by the plains stream (dogs), the old forest brazier (wolves), and the column inside the temple (no fight).
// The last page stops the night before she left for the north. Back at Greta's, Rian chooses what to do with the faded
// apprentice badge: give it back to Elda (she says a few words; the eve farewell gets one more line) or keep it (an accessory,
// and Rian hands it over at the eve). Either way the ending gets a line from Greta. Never blocks the main road.
// New flags only: jrnQ, jrn1..3, jrnDone, jrnGive (1 = returned, 2 = kept), jrnElda (Elda heard it). Rian's run only.
EQUIP.apprbadge = { slot: 'acc', name: '빛바랜 견습 휘장', mag: 5, mp: 16, res: 4, price: 0 };
const jrnOpen = () => !isKael() && !P.flags.ending && !!P.flags.confess && !!P.flags.diaryDone;
const jrnN = () => [1, 2, 3].filter(k => P.flags['jrn' + k]).length;

const JOURNAL = [
  { map: 'plains', x: 30, mons: ['dog', 'dog', 'dog'], fight: '그을린 바위 둘레 풀숲에서 들개들이 몸을 일으킨다.',
    look: '개울가 바위에 그을린 손자국이 있다. 손을 대고 불을 쬐자 글씨가 떠오른다.',
    line: '「불을 처음 손에 올렸다. 뜨거운 게 아니라 무거웠다. 스승님은 그게 맞는 거라고 하셨다.」' },
  { map: 'forest', x: 40, mons: ['wolf', 'wolf'], fight: '꺼진 화로에 불이 붙자, 연기를 맡은 늑대 둘이 다가온다.',
    look: '숲 어귀의 오래된 화로다. 불씨를 넣자 돌 안쪽에 새긴 글씨가 비친다.',
    line: '「그레타가 수프를 들고 여기까지 따라왔다. 화로지기가 되면 수프 값을 갚기로 했다.」' },
  { map: 'temple', x: 3, mons: null,
    look: '사원 첫 기둥 뒤, 돌 틈에 작은 상자가 끼어 있다. 빛바랜 휘장 하나와 마지막 쪽.',
    line: '「내일 북쪽으로 간다. 왕궁이 부르니 가야 한다. 돌아오면—」 (글씨가 여기서 끊겨 있다.)' },
];
JOURNAL.forEach((p, i) => {
  const k = 'jrn' + (i + 1);
  escortPlace(p.map, p.x, 'ⓙⓚⓛ'[i], { type: 'obj', id: 'journal' + (i + 1), prop: null, cond: () => jrnOpen() && P.flags.jrnQ && !P.flags[k],
    talk: async () => {
      if (!jrnOpen() || P.flags[k]) return;
      Snd.sfx('item'); await say('', p.look);
      if (p.mons) {
        await say('', p.fight);
        const h = World.hero, r = await battle(p.mons, { x: h.x + h.face * 240, arena: [h.x - 12 * TS, h.x + 12 * TS], canLose: 1 });
        if (r !== 'win') return;
      }
      P.flags[k] = 1;
      await say('엘다의 견습 일지', p.line);
      if (i === 2) await say(R_(), '…스승님도, 나만 할 때가 있었구나.');
      toast(`견습 일지 ${jrnN()}/3`);
    } });
});

wrapTalk('village', 'G', async () => {
  const f = P.flags; if (!jrnOpen() || f.jrnDone) return false;
  if (!f.jrnQ) {
    await say('그레타 할머니', '리안, 잠깐 들어오렴. …옛 일기 말고, 하나가 더 있단다.');
    await say('그레타 할머니', '엘다가 견습 때 우리 집에 두고 간 일지야. 왕궁에 가기도 전, 너만 할 때 쓴 거지.');
    await say('그레타 할머니', '평원 개울가 바위, 숲 어귀 옛 화로, 사원 첫 기둥. 그 애가 불을 배우던 자리들이란다. 이제 네가 읽어도 되겠지.');
    f.jrnQ = 1; toast('퀘스트: 스승의 견습 일지'); return;
  }
  if (jrnN() < 3) return say('그레타 할머니', `${jrnN()}/3쪽이로구나. 그 애 발자국은 하르벤 둘레에 다 있단다.`);
  await say('그레타 할머니', '…끝까지 읽었구나. 그 애는 돌아와서 수프 값을 안 갚았어. 갚을 얼굴이 없었겠지.');
  await say('그레타 할머니', '그 휘장은 네가 정하렴. 엘다 것이지만, 찾은 건 너니까.');
  const c = await choose(['엘다 스승님께 돌려드린다', '내가 갖고 간다']);
  f.jrnDone = 1; f.jrnGive = c === 0 ? 1 : 2;
  if (c === 0) {
    await say(R_(), '스승님께 돌려드릴게요. 이건 스승님이 처음 받은 거잖아요.');
    await say('그레타 할머니', '그래, 그게 좋겠구나. 사원에 있을 게다. …이건 수프 대신이다. 데워 먹으렴.');
    await give('hipotion', 3);
  } else {
    await say(R_(), '제가 갖고 갈게요. 왕좌 너머에서 돌아오면, 그때 스승님께 드릴래요.');
    await say('그레타 할머니', '허허, 그 애랑 똑같은 소리를 하는구나. 이번엔 꼭 돌아와서 주거라.');
    await give('apprbadge');
  }
  gainExpW(600);
});

// returned: Elda at the temple hears it once
wrapTalk('temple', 'E', async () => {
  const f = P.flags; if (isKael() || f.jrnGive !== 1 || f.jrnElda) return false;
  f.jrnElda = 1;
  await say(R_(), '스승님, 이거… 그레타 할머니 댁에 있던 일지랑 같이 찾았어요.');
  await say('엘다', '…견습 휘장이구나. 북쪽에 가던 날 아침, 일부러 두고 갔지. 돌아올 자리라도 남기려고.');
  await say('엘다', '그런데 돌아와서는 그 자리에 갈 수가 없었다. 그레타 얼굴을 볼 수가 없어서.');
  await say('엘다', '고맙다, 리안. …오늘은 그레타네 가서 수프 값부터 갚아야겠구나.');
});

// the eve: Elda remembers the badge, either way
{
  const es = eveScene;
  eveScene = async function () {
    const g = P.flags.jrnGive; if (!g) return es.apply(this, arguments);
    const sayOld = say; let done = false;
    say = async function (who, line) {
      if (!done && who === '엘다' && typeof line === 'string' && line.startsWith('…다녀오렴')) {
        done = true; say = sayOld;
        if (g === 1) await sayOld('엘다', '그레타에게 수프 값은 갚았다. 15년이나 늦었지만. …네 덕분이다.');
        else { await sayOld(R_(), '스승님, 이거요. 돌아와서 드리려고 했는데… 지금 드릴게요.'); await sayOld('엘다', '(빛바랜 휘장을 오래 내려다본다.) …이번엔 내가 기다리마. 돌아오면 같이 그레타네 가자.'); }
      }
      return sayOld.apply(this, arguments);
    };
    try { return await es.apply(this, arguments); } finally { if (say !== sayOld) say = sayOld; }
  };
}
ENDING_LINES.push([() => P.flags.jrnDone, '그레타 할머니는 말했다. 엘다가 처음으로 수프 값을 들고 왔다고. 동전 대신 장작 한 짐이었다고.']);
{ // quest log line
  const ql = questList;
  questList = function () {
    const q = ql(), f = P.flags;
    if (f.jrnQ) q.push(['스승의 견습 일지', f.jrnDone ? '완료' : jrnN() < 3 ? `평원 개울가 바위·숲 어귀 화로·사원 첫 기둥 ${jrnN()}/3` : '그레타 할머니에게 돌아가자.', !!f.jrnDone]);
    return q;
  };
}
