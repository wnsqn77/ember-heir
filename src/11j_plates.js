// IDEAS 25차-1 「마흔두 개의 문패」, small version: six house plates frozen in Frostvale (two per map). Bring them to the
// refugee elder at the snow camp: each plate gets one memory of who lived there; every third plate a reward.
// The Frostvale sign's 「이제 0」 counts the returned plates. Rian's run only, any time after entering Frostvale (also after the ending).
// shortcut: 6 plates and one receiver instead of 12 and four; grow it if players ask for more Frostvale to do.
const PLATES = [ // [map, x, y, the house, what the elder remembers]
  ['frost1', 18, 11, '대장간', '대장간 집이구먼. 카엘 아비가 저녁마다 망치질을 했지. 그 소리가 마을 시계였어.'],
  ['frost1', 74, 11, '털실 가게', '털실 가게 할멈 집이야. 먼 길 가는 사람마다 장갑을 떠 줬지. 하르벤에 있는 그 장갑도 그 할멈 솜씨를 배운 거다.'],
  ['frost2', 30, 11, '빵집', '빵집이로구나! 겨울 축제 날이면 서리꽃 모양 빵을 구웠지. …냄새까지 기억나는구먼.'],
  ['frost2', 98, 11, '우물지기', '우물지기 집. 겨울에 우물이 얼면 제일 먼저 불을 들고 나가던 사람이었어.'],
  ['frost3', 12, 11, '촌장', '촌장 집 문패구먼. 교단이 처음 왔을 때 문을 연 것도, 마지막까지 막아선 것도 그 양반이었다.'],
  ['frost3', 40, 11, '엘다가 묵던 집', '…이건 그 화로지기가 머물던 빈집이야. 그날 밤 전에는, 아이들한테 불 피우는 법을 가르쳐 주던 착한 사람이었지.'],
];
const platesGot = () => PLATES.filter((p, i) => P.flags['plate' + i]).length;
const platesGiven = () => P.flags.platesGiven || 0;
PLATES.forEach(([id, x, y, house], i) => placeObj(id, x, y, 'ㅁ', { type: 'obj', id: 'plate' + i, prop: null,
  cond: () => !P.flags['plate' + i] && !isKael(),
  talk: async () => {
    P.flags['plate' + i] = 1; Snd.sfx('item');
    await say('', `얼음 속에 반쯤 묻힌 나무 문패다. 「${house}」이라고 새겨져 있다.`);
    toast(`서리골 문패 ${platesGot()}/${PLATES.length} — 피난민 야영지의 노인에게`, UI.accent);
  } }));
wrapTalk('snow1', 'E', async () => {
  if (isKael()) return false;
  const todo = PLATES.map((p, i) => i).filter(i => P.flags['plate' + i] && !P.flags['plateG' + i]);
  if (!todo.length) return false;
  await say('피난민 노인', '…그건, 서리골 문패 아니냐? 이리 줘 보거라.');
  for (const i of todo) {
    P.flags['plateG' + i] = 1; P.flags.platesGiven = platesGiven() + 1;
    await say('피난민 노인', PLATES[i][4]);
    gainExpW(300); P.gold += 100;
    const n = platesGiven();
    if (n === 3) await give('megapotion', 2);
    if (n === 6) { await say('피난민 노인', '다 모아 왔구나. …이름이 돌아오면, 집도 돌아오는 법이다. 고맙다, 화로지기.'); await give('elixir', 2); }
  }
  toast(`돌려준 문패 ${platesGiven()}/${PLATES.length}`);
});
{ // the sign at the Frostvale mouth counts them
  const L = MAPS.frost1.legend['!'];
  if (L && L.e) Object.defineProperty(L.e, 'text', { get: () => `서리골 — 이 너머 집 마흔두 채. (누군가 그 밑에 덧붙였다: 「이제 ${platesGiven()}」${platesGiven() ? ' 그 아래 새 글씨: 「기억하는 사람이 있다」' : ''})`, configurable: true });
}
ENDING_LINES.push([() => platesGiven() >= PLATES.length, '서리골 빈집 여섯 채에 다시 문패가 걸렸다. 이름이 돌아온 집부터 사람이 돌아왔다.']);
