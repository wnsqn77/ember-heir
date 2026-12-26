// ===================== 지도의 「갈 곳」 한 줄 (144차-1) =====================
// 할 일 문장에 나온 장소가 지금 있는 맵에서 문 몇 개 너머인지, 먼저 어느 쪽으로 나가야 하는지 세계 지도 위쪽에 적는다.
// 리안 1편에서만 쓴다(카엘의 이야기·리안 2편은 한 줄로 이어진 길이라 필요 없다).
const GOAL_AT = [ // [문장에 든 말, 맵] 위에서부터 먼저 맞는 것
  [/갱도 인장|갱도 문을 녹이자/, 'ashpath'], [/옛 봉화/, () => ['plains', 'forest', 'ashpath'].filter((m, i) => !P.flags['beacon' + (i + 1)])],
  [/얼음 금고/, 'execvault'], [/지하 감옥/, 'citadel1'], [/얼어붙은 기록관/, 'archive'], [/뿌리 굴/, 'roots'],
  [/「서리골」에 가자/, 'frost1'], [/수호자 거리/, 'frost2'], [/서리골 광장/, 'frost3'], [/사당 장벽/, 'snow2'],
  [/첫 화로지기의 묘/, 'tomb'], [/바람의 사당|바람 사당/, 'windshrine'], [/남은 견습 과제|하르벤에 다녀오자|마을로 돌아가자|마을 사람들에게 묻자|단서가 모였다/, 'village'],
  [/사원에 가서|사원의 엘다|성화의 사원/, 'temple'], [/왕좌/, 'throne'], [/잿불 광산/, 'mines2'], [/서리 사당/, 'snow2'],
];
function goalMaps() {
  if (isKael() || P.tale || P.flags.ending) return [];
  const q = questList()[0]; if (!q || q[0] !== '주 임무') return [];
  const g = GOAL_AT.find(([re]) => re.test(q[1])); if (!g) return [];
  return [].concat(typeof g[1] === 'function' ? g[1]() : g[1]).filter(m => MAPS[m]);
}
// ways out of a map, read from its data: [where to, 'left' | 'right' | 'door']
function goalWays(id) {
  const m = MAPS[id], a = []; if (!m) return a;
  for (const s of ['left', 'right']) if (m[s]) a.push([m[s][0], s]);
  for (const c in m.legend || {}) { const e = m.legend[c] && m.legend[c].e; if (e && typeof e !== 'function' && (e.type === 'door' || e.type === 'portal') && e.to && e.to[0] !== id && MAPS[e.to[0]]) a.push([e.to[0], 'door']); }
  return a.filter(([to]) => !(id === 'plains' && to === 'mines1' && !P.flags.gateMine)); // the frozen adit: go round by the ash path until it is open
}
function goalRoute(goals) { // the shortest way from here: [[map, how], ...]; [] = here already, null = none
  const from = World.id, back = { [from]: null }, q = [from];
  while (q.length) {
    const id = q.shift();
    if (goals.includes(id)) { const r = []; for (let k = id; back[k]; k = back[k][0]) r.unshift([k, back[k][1]]); return r; }
    for (const [to, how] of goalWays(id)) if (!(to in back)) { back[to] = [id, how]; q.push(to); }
  }
  return null;
}
function placeLine() {
  const goals = goalMaps(); if (!goals.length) return '';
  const r = goalRoute(goals); if (!r) return '';
  if (!r.length) return `갈 곳: ${MAPS[World.id].name} (바로 여기)`;
  const [next, how] = r[0], e = how === 'door' && World.ents.find(e => e.to && e.to[0] === next);
  const way = how === 'left' ? '왼쪽 끝' : how === 'right' ? '오른쪽 끝' : e ? (e.x + (e.w || 0) / 2 < World.hero.x + World.hero.w / 2 ? '왼쪽' : '오른쪽') + '에 있는 문' : '문';
  return `갈 곳: ${MAPS[r[r.length - 1][0]].name} · 먼저 ${way}으로` + (r.length > 1 ? ` · 맵 ${r.length}개 너머` : '');
}
{
  const mk = makeWorldMap; makeWorldMap = function () {
    const o = mk.apply(this, arguments), line = placeLine(), d = o.draw; if (!line) return o;
    o.placeLine = line; o.draw = function () { const r = d.apply(this, arguments); txt(line, 32, 80, UI.accent, 20); return r; }; return o;
  };
}
