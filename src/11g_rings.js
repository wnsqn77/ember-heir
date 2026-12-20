// IDEAS 28차-1 「세 고리 장벽」 (light version, 2026-12-20, user feedback "열린다더니 또 막힘").
// The first touch of the citadel barrier shows all three locks at once: archive, Frostvale, the cult sigil.
// Archive -> Frostvale keeps its story order; the sigil vault is open from the start.
// New flag barrierSeen only; old saves already in the archive/sigil steps (archiveQ, execQ, citSigil, gateCit) keep the old flow.
{
  const f = () => P.flags;
  const ringsLeft = () => [['기록', f().archiveDone], ['서리골', f().frostDone], ['인장', f().citSigil]].filter(r => !r[1]).map(r => r[0]);
  const ringsOn = () => f().barrierSeen && f().ember3 && !f().gateCit && !f().sirinDone && !f().ending && !isKael();
  // the other two steps no longer wait on the sigil step once the rings are seen
  mainQ.archiveNeeded = () => f().ember3 && !f().gateCit && !(f().citSigil && !f().barrierSeen) && !f().archiveDone && !f().sirinDone && !f().ending && !isKael();
  mainQ.frostNeeded = () => f().archiveDone && !f().frostDone && !((f().execQ || f().citSigil) && !f().barrierSeen) && !f().gateCit && !f().sirinDone && !f().ending && !isKael();
  wrapGate('snow2', 'G', async () => {
    if (isKael() || f().gateCit || f().sirinDone || f().ending || !f().ember3) return false;
    if (!f().barrierSeen) {
      if (f().archiveQ || f().execQ || f().citSigil) return false; // old save: old flow
      f().barrierSeen = 1; f().archiveQ = 1; f().execQ = 1;
      Snd.sfx('ice'); flash('#bfe8ff', 0.3);
      await say('', '세 불씨의 열기가 장벽에 닿자, 얼음 위에 푸른 교단 문장이 떠오른다. 문장을 얼어붙은 고리 셋이 감고 있다.');
      await say('이그니', '고리가… 셋이야. 하나씩 따로 묶여 있어.');
      await say('엘다', '결계가 셋으로 묶여 있구나. 하나는 내가 알아야 할 것, 하나는 내가 봐야 할 곳, 하나는 교단의 힘이다.');
      await say('엘다', '첫째, 제단 동쪽 계단 아래 기록관. 왕궁 화로지기회가 북쪽의 일을 묻어 둔 곳이다. 내가 받든 명령이 어디서 왔는지 알아야 한다.');
      await say('엘다', '둘째는… 기록관을 본 뒤에 말하마. 그걸 읽고 나서야 갈 수 있는 곳이다.');
      await say('엘다', '셋째, 교단 집행자 베르크의 인장. 사당 동쪽 얼음 금고에 있다. 그건 언제 가도 좋다.');
      await say(R_(), '셋 다 풀면, 그땐 정말 열리는 거죠?');
      await say('엘다', '그래. 셋이 다 녹으면 이 장벽은 더 버티지 못한다. 약속하마.');
      toast('주 임무: 세 고리 장벽 — 기록관 · 집행자의 인장');
      return true;
    }
    const left = ringsLeft();
    if (!left.length) return false;                      // all three melted: the barrier's own melt scene
    if (f().archiveDone && !f().frostQ) return false;    // Frostvale's own scene names the second ring
    await say('', `교단 문장의 고리가 아직 얼어 있다. 남은 고리: ${left.join(' · ')} (${3 - left.length}/3)`);
    return true;
  });
  const ql = questList;
  questList = function () {
    const q = ql();
    if (ringsOn() && ringsLeft().length) {
      const st = [['기록관', f().archiveDone], [f().frostQ || f().frostDone ? '서리골' : '???', f().frostDone], ['집행자의 인장', f().citSigil]];
      q.push(['세 고리 장벽', `성채 결계의 고리 셋: ${st.map(([n, d]) => (d ? '[풀림] ' : '') + n).join(' · ')}. 셋 다 풀면 장벽이 녹는다.`]);
      if (q[0] && q[0][0] === '주 임무' && f().archiveDone && !f().frostQ)
        q[0][1] = '기록의 고리가 풀렸다. 서리의 사당 장벽으로 돌아가 엘다가 말한 둘째 고리를 듣자.';
    }
    return q;
  };
}
