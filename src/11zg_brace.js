// ===================== 「하루 늦은 버팀쇠」 (IDEAS 51차-1, main-road chapter, dialogue version) =====================
// Who left the old furnace, and why. Bern was an apprentice there forty years ago; he believes the pit braces he poured broke
// and buried foreman Osval's shift (48차-1 roster). ① Bern needs a real furnace for the village gate hinge that split when the
// raid's ice thawed → ② two delivery slips on the ledges of the furnace gallery → ③ behind the keeper lie three braces, still
// tied: they never broke, they never left, the cart was a day late → ④ Bern pours the hinge from two of them, the third goes
// to Heila (after 48차-1). Never a gate; the slips are optional; saves that already beat the keeper just walk in.
// New flags only: fnQ, fnTag1, fnTag2, fnBrace, fnDone, fnHeila. Rian's run.
EQUIP.bracering = { slot: 'acc', name: '버팀쇠 고리', hp: 30, def: 6, price: 0, uniq: ['하루 늦었지만 도착했다'] };
defProp('fn_slip', 14, 18, (R) => { R(6, 0, 2, 18, '#4a2e22'); R(1, 2, 12, 10, '#e6c48e'); R(1, 11, 12, 1, '#94663e'); R(3, 5, 8, 1, '#6e4630'); R(3, 7, 6, 1, '#6e4630'); R(8, 9, 3, 2, '#8e2230'); }, { scale: 2 });
defProp('fn_brace', 30, 18, (R) => { for (const y of [2, 7, 12]) { R(1, y, 28, 4, '#6e6284'); R(1, y, 28, 1, '#9a90aa'); R(1, y + 3, 28, 1, '#4a3e62'); R(1, y, 3, 4, '#94663e'); R(26, y, 3, 4, '#94663e'); } R(12, 1, 3, 16, '#e6c48e'); R(12, 1, 1, 16, '#94663e'); }, { scale: 2 });
const fnOpen = () => !isKael() && !!P.flags.ember2 && !mainQ.raidNeeded();

// ② the slips
[[20, 8, 'ⓣ', async () => {
  await say('', '못에 꽂힌 납품표다. 그을음을 털어 내자 글씨가 나온다. 「주문: 제3 갱도 버팀쇠 셋. 반장 오스발」');
  await say('', '밑에 급히 덧쓴 줄이 있다. 「천장이 운다. 서둘러 다오.」');
}], [54, 8, 'ⓤ', async () => {
  await say('', '두 번째 납품표다. 「버팀쇠 셋 완성. 부은 사람: 견습 베른. 검수: 이상 없음. 잘 부었다.」');
  await say('', '도장 옆에 다른 글씨가 있다. 「눈으로 수레길 막힘. 출고를 하루 미룸.」');
  await say('이그니', '…하루를 미뤘대. 그럼 이 버팀쇠는 언제 갱도에 간 거야?');
}]].forEach(([x, y, ch, read], i) => placeObj('forge1', x, y, ch, { type: 'obj', id: 'fnTag' + (i + 1), prop: 'fn_slip',
  cond: () => fnOpen() && !P.flags['fnTag' + (i + 1)],
  talk: async () => { await read(); P.flags['fnTag' + (i + 1)] = 1; Snd.sfx('item'); toast(`용광로 납품표 ${(P.flags.fnTag1 || 0) + (P.flags.fnTag2 || 0)}/2`, UI.accent); } }));

// ③ the braces behind the keeper
placeObj('forge2', 31, 10, 'ⓣ', { type: 'obj', id: 'fnBrace', prop: 'fn_brace', cond: () => fnOpen() && !!P.flags.forgeDone && !P.flags.fnBrace, talk: async () => {
  const f = P.flags;
  await say('', '벽 앞에 굵은 버팀쇠 셋이 삼끈으로 묶인 채 놓여 있다. 녹은 슬었지만 어디 하나 금 간 곳이 없다.');
  await say('', '끈에 달린 꼬리표를 읽는다. 「제3 갱도. 내일 아침 첫 수레로.」 그 밑의 날짜는, 갱도가 무너진 바로 그날이다.');
  await say('이그니', '첫 수레는 다음 날 아침…. 그럼 이 쇠는 갱도에 가 본 적도 없는 거야.');
  await say(R_(), f.fnQ ? '부러진 게 아니었어. 베른 아저씨한테 가져가자.' : '꼬리표에 「견습 베른」이라고 쓰여 있어. 하르벤의 베른 아저씨한테 가져가 보자.');
  f.fnQ = 1; f.fnBrace = 1; Snd.sfx('item'); toast('하르벤의 베른에게 버팀쇠를 보여 주자', UI.accent);
} });

// ① and ④ Bern. While the errand is open he still forges as before.
wrapTalk('village', 'f', async () => {
  const f = P.flags;
  if (!fnOpen() || !f.bernMet || f.fnDone) return false;
  if (f.fnBrace) return fnEnd();
  if (f.fnQ) return false;
  await say('베른', '마침 잘 왔다. 습격 때 얼었던 마을 문 경첩이 녹으면서 쩍 갈라졌어. 새로 부어야 하는데, 마을 화덕으론 그만한 쇠를 못 녹인다.');
  await say(R_(), '큰 용광로가 있으면 되는 거예요? 광산 아래에서 쇠문을 본 적이 있어요.');
  await say('베른', '……. 거기는 안 된다.');
  await say('베른', '내가 견습으로 있던 곳이다. 사십 년 전 갱도에 넣을 버팀쇠를 내 손으로 부었지. 며칠 뒤에 그 갱도가 무너졌고, 사람들이 못 나왔다.');
  await say('베른', '내 쇠가 부러진 거다. 스승님은 용광로 문을 닫으면서 아무 말씀도 안 하셨어. 그 뒤로 사람 목숨이 걸린 쇠는 안 붓는다.');
  await say('이그니', '리안. 저 사람, 부러진 쇠를 직접 본 적은 있는 걸까?');
  f.fnQ = 1; toast('새 목표: 광산 아래 버려진 용광로를 살펴보자', UI.accent);
});
async function fnEnd() {
  const f = P.flags, e = ev('bern');
  await say('', '묶인 채로인 버팀쇠 셋을 모루 옆에 내려놓는다. 베른이 꼬리표를 오래 들여다본다.');
  await say('베른', '…이 매듭, 내가 묶은 거다. 풀린 적이 없어.');
  if (f.fnTag1 && f.fnTag2) {
    await say(R_(), '납품표도 읽었어요. 눈 때문에 하루를 미뤘대요. 그리고 「잘 부었다」고 쓰여 있었어요.');
    await say('베른', '스승님이… 그렇게 쓰셨다고? 그 양반, 평생 나한테는 그 말을 안 했는데.');
  } else await say(R_(), '갱도에 간 적이 없어요. 하루 늦어서 못 실은 거예요. 부러진 게 아니에요.');
  await say('베른', '부러진 게 아니라, 늦은 거였나. …그게 더 나은 건지는 모르겠다. 하루만 일렀으면 살았을 사람들이야.');
  await say(R_(), '늦었지만 아직 쓸 데가 있어요. 문이 갈라졌다면서요.');
  await say('베른', '……. 불을 다오, 화로지기. 센 걸로. 이번엔 안 미룬다.');
  const x = e ? e.x - 60 : heroCX(), y = e ? e.y - 26 : World.hero.y + 30;
  for (let i = 0; i < 3; i++) { Snd.sfx('boom'); shake(3 + i); emit(x, y, 14, { cols: ['#fffaf0', '#ffe070', '#ffa630', '#ef6a3a'], ang: -Math.PI / 2, spread: 1.1, smin: 60, smax: 190, grav: 320, size: 4, lmax: 0.6, layer: 1 }); await wait(0.45); }
  await say('', '쾅, 쾅, 쾅. 버팀쇠 둘이 마을 문의 경첩이 되었다. 사십 년 만에, 누군가를 지키는 자리에 섰다.');
  await say('베른', '남은 토막으로 만든 거다. 네가 가져라. …꼬리표는 내가 갖지.');
  f.fnDone = 1; await give('bracering'); P.gold += 200; floatW(heroCX(), World.hero.y - 10, '+200 G', '#ffe070', 20, 1); gainExpW(700);
  await say('베른', '하나는 남겨 뒀다. 평원 갱도 앞에 광부들이 나와 있거든 전해 다오. 원래 거기 갈 물건이었으니까.');
  toast('하루 늦은 버팀쇠 — 완료', UI.accent);
}

// after the chapter: the third brace goes to the miners (needs 48차-1 finished)
wrapTalk('plains', 'ⓗ', async () => {
  const f = P.flags;
  if (isKael() || !f.fnDone || f.fnHeila) return false;
  await say(R_(), '하르벤 대장장이 베른 아저씨가 보냈어요. 사십 년 전에 제3 갱도로 갈 버팀쇠였대요.');
  await say('조장 헤일라', '…오스발 반장이 주문한 거로군. 명부 뒷장에 적혀 있었어. 「버팀쇠, 내일 온다.」 거기서 끝이었지.');
  await say('조장 헤일라', '대피소 안쪽 천장이 요즘 울어. 여기부터 받치면 되겠어. (버팀쇠를 두드려 본다.) 좋은 쇠야. 이번엔 제때 왔네.');
  f.fnHeila = 1; await give('hiether', 2); gainExpW(200); toast('베른의 버팀쇠가 제3 갱도로 갔다', UI.accent);
});

ENDING_LINES.push([() => P.flags.fnDone, '하르벤 마을 문은 여닫을 때마다 낮게 울었다. 베른은 그 소리를 들으면 하던 망치질을 잠깐 멈추었다.']);
CH_MAIN.add('하루 늦은 버팀쇠');
{ // quest log line
  const ql = questList;
  questList = function () {
    const q = ql(), f = P.flags;
    if (f.fnQ && !isKael()) q.push(['하루 늦은 버팀쇠', f.fnDone ? '완료' : f.fnBrace ? '하르벤의 대장장이 베른에게 버팀쇠를 보여 주자.' : f.forgeDone ? '버려진 용광로 심장부, 파수꾼이 서 있던 안쪽 벽을 살펴보자.' : `잿불 광산 상층 아래의 버려진 용광로에서 베른이 부은 버팀쇠를 찾자. (납품표 ${(f.fnTag1 || 0) + (f.fnTag2 || 0)}/2)`, !!f.fnDone]);
    return q;
  };
}
