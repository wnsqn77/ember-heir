// ===================== 48차-1 「얼음 너머의 교대 종」 (본편 장, 대사 판) =====================
// Between the first and second ember (forest → mines) the road had no people. When the cult froze the mine mouth, four
// miners were shut inside. Threads already in the game: Benny "stuck selling to the miners when the ice came", and the
// sign 「제3 갱도 — 출입 금지」.
// ① plains, by the frozen mine mouth (ember1): Rune, a miner's wife, and her child wait — "every morning a shift bell
//    rings behind the ice" → ② mines upper level, at the 제3 갱도 sign: Rian hears the bell answer through the rock
// → ③ once the earth ember is taken (ember2) its heat stops being eaten, the collapse thaws and the four dig out to the
//    upper camp; Heila reads the shift roster (12 went down; foreman Osval and seven others lie in the old collapse,
//    left for the shelter map 48차-4 / boss 48차-3) → ④ back on the plains, the four walk out to Rune and the child.
// Saves that already hold ember2 simply find Rune waiting and the miners at the camp. No fight, no choice.
// New flags only: shQ (Rune told), shHeard (bell answered), shOut (met the four at the camp), shDone. Old flags read only.
EQUIP.shiftcord = { slot: 'acc', name: '교대조의 종끈', hp: 20, res: 4, luk: 3, price: 0, uniq: ['열둘이 내려가 넷이 올라왔다'] };
Object.assign(NPC_LOOK, {
  rune: { k: 'pl_n_woman', mode: 'hue100' }, runekid: { k: 'pl_n_refkid' },
  heila: { k: 'pl_n_woman', mode: 'hue330' }, dorin: { k: 'pl_n_bearded', mode: 'hue20' },
  mag: { k: 'pl_n_hatman', mode: 'hue330' }, pio: { k: 'pl_n_hatman', mode: 'hue30', scale: 1.6 },
});
const shOpen = () => !isKael() && !!P.flags.ember1;
const SH_CREW = [['heila', '조장 헤일라'], ['dorin', '도린'], ['mag', '마그'], ['pio', '피오']];

// ① Rune and the child by the frozen mine mouth (they stay until the chapter ends, then the family stands there together)
placeObj('plains', 51, 11, 'ⓡ', { type: 'npc', id: 'rune', look: 'rune', name: '광부의 아내 루네', face: 1, wander: 0,
  cond: () => shOpen(), talk: () => shRuneTalk() });
placeObj('plains', 49, 11, 'ⓚ', { type: 'npc', id: 'runekid', look: 'runekid', name: '아이', face: 1, wander: 0,
  cond: () => shOpen(),
  talk: () => say('아이', P.flags.shDone ? '아빠 손에서 돌 냄새 나! 따뜻한 돌 냄새!' : P.flags.shOut ? '…진짜야? 아빠 나왔어?' : '종소리 세고 있어. 오늘은 열두 번 울렸어. 아빠가 치는 거야.') });
async function shRuneTalk() {
  const f = P.flags;
  if (f.shDone) return say('루네', '아침마다 종을 치던 사람이 이제 옆에서 코를 골아요. …시끄러워도 좋네요.');
  if (f.shOut) return shReunion();
  if (!f.shQ) {
    await say('광부의 아내 루네', '화로지기님…? 이 얼음, 녹일 수 있어요? 그날 밤 교단 사람들이 갱도 입구를 얼려 버렸어요.');
    await say('광부의 아내 루네', '남편 도린이랑 교대조 넷이 안에 있었어요. 다들 죽었다고 해요. 그런데—');
    await say('광부의 아내 루네', '아침마다 얼음 너머에서 교대 종이 울려요. 아주 작게요. 죽은 사람은 종을 못 치잖아요.');
    await say('이그니', '…리안. 종소리, 나도 들은 것 같아. 바람 사당에서 돌아올 때.');
    f.shQ = 1; toast('새 목표: 얼음 너머의 교대 종', UI.accent); return;
  }
  if (!f.gateMine) return say('광부의 아내 루네', '얼음이 너무 두꺼워요. 화로지기님 불로도 안 되면… 사원에 무슨 방법이 있지 않을까요.');
  if (!f.shHeard) return say('광부의 아내 루네', '안에 들어가셨어요? 교대 종은 「제3 갱도」 쪽에 매달려 있었어요. 거기서 귀를 대 보세요.');
  return say('광부의 아내 루네', '종이 대답했다고요? …살아 있어요. 살아 있는 거예요. 무너진 길만 열리면—');
}

// ② the 제3 갱도 sign on the mines upper level: the bell answers through the rock
if (MAPS.mines1.props) MAPS.mines1.props.push(['bell_ice', 106, 13, 0, () => shOpen() && !!P.flags.shQ && !P.flags.ember2], ['bell_open', 106, 13, 0, () => shOpen() && !!P.flags.shQ && !!P.flags.ember2]);
placeObj('mines1', 106, 13, 'ⓑ', { type: 'obj', id: 'shBellWall', prop: null, cond: () => shOpen() && !!P.flags.shQ && !P.flags.shOut, talk: async () => {
  const f = P.flags;
  if (f.ember2) return say('', '무너진 바위벽이 녹아 물이 흐른다. 안쪽에서 바람이 분다. 사람이 지나간 흔적이 입구 쪽으로 이어진다.');
  if (f.shHeard) return say('', '바위벽에 귀를 대자 먼 곳에서 종이 한 번 울린다. 아직 거기 있다.');
  await say('', '「제3 갱도」 표지판 옆, 녹슨 교대 종이 걸려 있다. 그 뒤 바위벽은 무너져 얼음과 함께 굳어 있다.');
  await say(R_(), '(종을 세 번 친다.)');
  Snd.tone(880, 0.5, 'triangle', 0.06, 0.6); Snd.tone(880, 0.5, 'triangle', 0.05, 1.3); Snd.tone(880, 0.6, 'triangle', 0.04, 2.0);
  await say('', '…땡. …땡. …땡. 바위 너머 아득한 곳에서 종이 세 번 대답한다.');
  await say('이그니', '살아 있어! 그런데 이 벽… 얼음이랑 바위가 같이 굳었어. 안쪽이 너무 차가워. 뭔가가 이 광산의 열을 다 빨아먹고 있는 것 같아.');
  await say(R_(), '광산 깊은 곳의 불씨…. 그걸 찾으면 이 벽도 녹을지 몰라.');
  f.shHeard = 1; toast('광산 깊은 곳의 대지 불씨를 찾자');
} });

// ③ after the earth ember: the four have dug out to the upper camp
SH_CREW.forEach(([id, name], i) => placeObj('mines1', 18 + i * 2, 13, ['ⓗ', 'ⓓ', 'ⓜ', 'ⓟ'][i], { type: 'npc', id: 'sh_' + id, look: id, name, face: 1, wander: 0,
  cond: () => shOpen() && !!P.flags.shQ && !!P.flags.ember2 && !P.flags.shOut,
  talk: () => id === 'heila' ? shCamp() : say(name, [, '루네가… 밖에 있다고? 매일? …바보 같은 사람.', '얼음 벽이 녹아내릴 때 다들 울었지. 나만 안 울었어. 진짜야.', '나 종 쳤어요! 아침마다 열두 번! 조장님이 세지 말래도 셌어요.'][i]) }));
async function shCamp() {
  const f = P.flags;
  await say('조장 헤일라', '화로지기…. 네가 그 불을 가져간 거지? 깊은 데서 열을 빨아먹던 놈이 사라지자, 얼음 벽이 하룻밤에 녹아내렸어.');
  await say('조장 헤일라', '우린 제3 갱도 아래 옛 대피소에 있었어. 바위 틈으로 불씨 열이 아주 조금 새어 들었지. 그게 우릴 살렸고.');
  await say('조장 헤일라', '(낡은 명부를 펼친다) …교대 명부야. 사십 년 전 이 갱도에 열둘이 내려갔대. 반장 오스발과 일곱은 무너진 길 아래 그대로고.');
  await say('조장 헤일라', '대피소 안쪽에서 가끔 누가 수를 셌어. 「…열하나. 하나가 모자라.」 우린 그 소리를 들으며 종을 쳤지. 우리가 아직 여기 있다고.');
  await say('이그니', '…그 사람들 몫까지, 밖에 알려야겠다.');
  await say('조장 헤일라', '부탁 하나만 하자. 평원 입구에 루네가 있지? 우리가 걸어 나간다고 먼저 말해 줘. 갑자기 나타나면 그 사람 기절할 거야.');
  f.shOut = 1; toast('엠버 평원 갱도 입구의 루네에게 알리자');
}

// ④ the four walk out to Rune
async function shReunion() {
  const f = P.flags, h = World.hero;
  await say(R_(), '루네 아주머니. 다 나왔어요. 넷 다요.');
  await say('광부의 아내 루네', '…네?');
  const crew = SH_CREW.map(([id, name], i) => ({ type: 'npc', id: 'shw_' + id, look: id, name, x: 55 * TS + 16 + i * 26, y: h.y + h.h, face: -1, t: 0, vx: 0 }));
  World.ents.push(...crew); heroFace(1);
  await say('이그니', '리안, 갱도 쪽! 녹은 얼음 사이로 등불이 넷!');
  await Promise.all(crew.map((c, i) => npcWalk(c, 52 * TS + 40 + i * 24, 60)));
  AudioF.jingle('jg_shiftbell', 7);
  await say('도린', '…루네. 종소리 들었어?');
  await say('광부의 아내 루네', '매일 들었어요. 매일. …바보, 바보 같은 사람.');
  await say('아이', '아빠! 오늘은 종 안 쳤잖아! 그래서 무서웠어!');
  await say('조장 헤일라', '오늘은 종 대신 우리가 왔지. …화로지기. 명부에 네 이름도 적어 둘게. 교대조에.');
  await say('조장 헤일라', '이건 교대 종 줄을 잘라 만든 끈이야. 열둘이 내려가서 넷이 올라왔다는 표시지. 나머지 여덟은… 언젠가 우리가 데리러 갈 거야.');
  await say('이그니', '엘다가 그랬잖아. 불은 자기가 지킬 사람을 알아야 한다고. …이번엔 알았어. 리안.');
  await give('shiftcord'); P.gold += 100; floatW(h.x + 11, h.y - 10, '+100 G', '#ffe070', 20, 1); gainExpW(250);
  f.shDone = 1;
  World.ents = World.ents.filter(e => !crew.includes(e));
  toast('얼음 너머의 교대 종 — 완료', UI.accent);
}
// afterwards the crew stands with the family by the thawed mine mouth
SH_CREW.forEach(([id, name], i) => placeObj('plains', [38, 40, 45, 47][i], 11, ['ⓗ', 'ⓓ', 'ⓜ', 'ⓟ'][i], { type: 'npc', id: 'shp_' + id, look: id, name, face: -1, wander: i === 3 ? 1 : 0,
  cond: () => shOpen() && !!P.flags.shDone,
  talk: () => say(name, [P.flags.ember3 ? '설원 쪽 고개도 얼었다며? 우리 곡괭이 빌려줄까?' : '대피소 안쪽은 아직 못 열었어. 반장님 일행은… 우리가 언젠가 꼭.', '루네가 종소리 세는 걸 알았으면, 더 세게 쳤을 텐데.', '밖이 이렇게 밝았나. 눈이 아파.', '나 이제 교대조예요! 막내지만!'][i]) }));

ENDING_LINES.push([() => P.flags.shDone, '잿불 광산의 교대 종은 다시 아침마다 울렸다. 명부 맨 끝에는 화로지기의 이름이 교대조 열셋째로 적혀 있었다.']);
CH_MAIN.add('얼음 너머의 교대 종');
{ // quest log line
  const ql = questList;
  questList = function () {
    const q = ql(), f = P.flags;
    if (f.shQ && !isKael()) q.push(['얼음 너머의 교대 종', f.shDone ? '완료' : f.shOut ? '엠버 평원 갱도 입구의 루네에게 광부들이 나온다고 알리자.' : f.ember2 ? '잿불 광산 상층 입구 쪽에서 나온 광부들을 만나자.' : f.shHeard ? '광산 깊은 곳의 대지 불씨를 찾으면 막힌 제3 갱도가 녹을지도 모른다.' : '잿불 광산 상층 「제3 갱도」 표지판 쪽에서 교대 종 소리를 찾아보자.', !!f.shDone]);
    return q;
  };
}
