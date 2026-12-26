// ===================== 「한꺼번에」 기록판 (2026-12-24, IDEAS 75차-1·78차-1) =====================
// The eight rebuilt maps each have one thing to hit, roll or drop. The most monsters it ever caught in one go is kept per map: shown on the world map and
// on the Harven notice board, where each entry also says where such a thing lies. 3, 5 and 8 for the first time in a map pay a little; five in every map pays once.
// New save field: P.sweep { map: best }. New flag: sweepAll. Called where the count was already shown (11zv, 11zy2, 11zy3).
const ONEGO = { // map: [name, where to look]
  plains: ['건초 더미', '언덕 위에 놓인 둥근 건초 더미를 비탈 쪽으로 친다. 불을 붙이면 터지면서 한 번 더 휩쓴다.'],
  forest: ['통나무', '높은 턱 위에 쌓인 통나무를 친다. 굴러 내려가는 길에 버섯과 늑대가 모여 있다.'],
  mines1: ['광차', '레일 위의 빈 광차를 민다. 갱도 끝까지 달린다.'],
  mines2: ['바위와 광차', '동쪽 비탈의 바위나 용암 강 위쪽 턱의 광차를 민다.'],
  snow1: ['눈덩이', '비탈 꼭대기의 눈덩이를 친다. 구를수록 커진다.'],
  citadel1: ['얼음 창', '성벽 위 큰 활을 쏜다. 한 줄로 선 적을 모두 꿰뚫는다.'],
  citadel2: ['샹들리에', '연회장 천장의 샹들리에를 떨어뜨린다. 밑에 적이 모였을 때가 좋다.'],
};
const ONEGO_PAY = [[3, 80, null, 0], [5, 200, 'hipotion', 1], [8, 500, 'heatgem', 1]]; // count, gold, item, how many
function sweepNote(n) {
  const S = ONEGO[World.id]; if (!S || !(n >= 2)) return; P.sweep = P.sweep || {}; const was = P.sweep[World.id] || 0; if (n <= was) return;
  P.sweep[World.id] = n; if (n < 3) return;
  let gold = 0; const got = []; for (const [k, g, it, q] of ONEGO_PAY) if (was < k && n >= k) { gold += g; if (it) { addItem(it, q); got.push(itemName(it)); } }
  P.gold += gold; Snd.sfx('coin'); toast(`한꺼번에 기록: ${S[0]} ×${n}` + (gold ? ` (+${gold}G${got.length ? ', ' + got.join(', ') : ''})` : ''), UI.accent);
}
async function sweepBoard() {
  const ids = Object.keys(ONEGO), B = P.sweep || {};
  if (!P.flags.sweepAll && ids.every(id => B[id] >= 5)) {
    P.flags.sweepAll = 1; await say('톰', '여덟 군데 전부 다섯 넘게? 게시판에 못을 박아 둬야겠다. 이 줄은 아무도 못 지우게.');
    P.gold += 1500; await give('elixir', 2);
  }
  let i = 0; const known = id => B[id] > 1 || nodeSeen(id); // no names of places not reached yet, as on the world map
  for (;;) {
    i = await choose(ids.map(id => !known(id) ? '???' : `${MAPS[id].name} · ${ONEGO[id][0]}  ${B[id] > 1 ? '×' + B[id] : '아직 없음'}`).concat(['그만둔다']), { cancel: ids.length });
    if (i >= ids.length) return;
    if (!known(ids[i])) { await say('톰의 기록판', '아직 가 보지 못한 곳이다.'); continue; }
    const id = ids[i], nx = ONEGO_PAY.find(p => (B[id] || 0) < p[0]);
    await say('톰의 기록판', ONEGO[id][1] + (nx ? `\n다음 목표: 한 번에 ${nx[0]}마리` : '\n더 적을 자리가 없다. 대단하다.'));
  }
}
{
  const bb = bountyBoard; bountyBoard = async function () {
    const L = [['의뢰를 본다', () => bb.apply(this, arguments)]]; // one list for everything pinned on the board
    if (P.sweep && Object.values(P.sweep).some(n => n >= 3)) L.push(['「한꺼번에」 기록판을 본다', sweepBoard]);
    if (huntNow()) L.push([`오늘의 사냥터: ${MAPS[P.hunt.id].name}`, huntBoard]); // 11zyf
    if (P.tbook || P.tbest) L.push(['톰의 사냥 수첩을 본다', tomBookOpen]); // 11zyk
    if (outOpen()) L.push([`톰의 소풍 지도를 본다 (${outN()}/${outIds.length})`, outingPage]); // 11zyzd
    if (picOpen()) L.push(['톰의 소풍에 간다', picGo]); // 11zyzh
    if (betOpen()) L.push([P.bet && P.bet.on ? `톰의 내기 (${P.bet.got}/${P.bet.n})` : '톰의 내기', betBoard]); // 11zyn
    if (yardOpen()) L.push(['톰의 연습장에 간다', yardGo]); // 11zyp
    if (todayNow()) L.push([`오늘의 시간 재기: ${TOD.games[P.today.id].name}${P.today.got ? ' (끝)' : ''}`, todayTalk]); // 11zyzy
    if (L.length < 2) return bb.apply(this, arguments);
    const c = await choose(L.map(a => a[0]).concat(['그만둔다']), { cancel: L.length }); if (L[c]) return L[c][1]();
  };
}
window.tSweep = n => sweepNote(n); // tests only
