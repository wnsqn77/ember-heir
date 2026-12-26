// ===================== 「오늘의 시간 재기」 (2026-12-26, IDEAS 132차-1) =====================
// Five games off the road keep a time. Once a day (the player's own calendar) Tom picks the next one round that has a record already, and sets a goal a little slower than that record.
// Within the goal: gold, once a day; faster than the record itself: twice that. Every fifth day done: an elixir. A day not played costs nothing. The games tell timeNote(id, tenths of a second) when they end.
// New save field: P.today { d: day, id, goal, best, got, told, n: days done }. New flag: todTip. Rian's run only.
const TOD = { heard: {}, fifth: 5, pay: () => 150 + P.lv * 15, games: {
  hollow: { name: '고목 오르기', best: () => P.flags.holBest, where: '속삭임 숲 가운데의 속 빈 고목', map: 'hollowtree' },
  ember: { name: '불씨 나르기', best: () => Math.round((P.embBest || 0) * 10), where: '설원 아래 얼음 굴의 서쪽 호숫가', map: 'snow1' },
  hens: { name: '암탉 셋 몰기', best: () => Math.round((P.flags.chkBest || 0) * 10), where: '마을의 닭 우리' },
  sack: { name: '자루 길', best: () => P.flags.sackBest, where: '속삭임 숲의 땅을 밟지 않는 길', map: 'sackway' },
  picnic: { name: '톰의 소풍', best: () => P.flags.picBest, where: '이 게시판에서 가는 소풍' } } };
const todDay = () => window.__day != null ? window.__day : Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5), todSec = s => (s / 10).toFixed(1) + '초';
const todIds = () => Object.keys(TOD.games).filter(k => TOD.games[k].best() > 0), todOpen = () => !isKael() && !P.tale && todIds().length >= 2;
function todayNow() { // today's game; picks it when the day is new
  if (!todOpen()) return null; const d = todDay(), T = P.today; if (T && T.d === d && TOD.games[T.id]) return T;
  const L = todIds(), all = Object.keys(TOD.games), at = T ? all.indexOf(T.id) : d, id = all.map((k, i) => all[(((at + 1 + i) % all.length) + all.length) % all.length]).find(k => L.includes(k)), best = TOD.games[id].best(); return P.today = { d, id, best, goal: Math.ceil(best * 1.1) + 10, got: 0, told: 0, n: T ? T.n : 0 };
}
function timeNote(id, s) {
  TOD.heard[id] = s;  if (isKael() || P.tale) return; const T = P.today && !P.today.got ? P.today : todayNow(); if (!T || T.got || T.id !== id) return; // begun before midnight: it still counts
  if (s > T.goal) { toast(`오늘의 목표는 ${todSec(T.goal)}`, UI.dim); return; }
  const rec = s < T.best, g = TOD.pay() * (rec ? 2 : 1); T.got = rec ? 2 : 1; T.n++; P.gold += g; Snd.sfx('coin'); toast(`오늘의 시간 재기 성공${rec ? ', 기록까지' : ''}! +${g}G`, UI.accent); if (T.n % TOD.fifth === 0) { addItem('elixir', 1); toast(`${T.n}번째 성공: ${itemName('elixir')}`, UI.accent); }
}
async function todayTalk() {
  const T = todayNow(); if (!T) return; const G = TOD.games[T.id]; if (!P.flags.todTip) { P.flags.todTip = 1; await say('톰', '시간 재는 놀이가 이렇게 많은데 한 번씩만 하고 마는 건 아깝잖아. 그래서 내가 날마다 하나씩 고르기로 했어.'); }
  if (T.got) { await say('톰', `오늘 건 벌써 해냈잖아.${T.got === 2 ? ' 네 기록까지 깨고!' : ''} 내일 또 골라 둘게.`); return; }
  await say('톰', `오늘은 「${G.name}」! 네 제일 빠른 기록이 ${todSec(T.best)}니까, ${todSec(T.goal)} 안에 들어오면 ${TOD.pay()}G. 기록을 깨면 두 배야.`);
  const left = TOD.fifth - T.n % TOD.fifth; await say('톰', `${G.where}, 알지? ${left === 1 ? '이번에 해내면' : `앞으로 ${left}번 해내면`} ${itemName('elixir')}도 하나 줄게.`);
}
{
  const ld = World.load; World.load = function (id) {
    const r = ld.apply(this, arguments); if (!P || !P.flags || !MAPS[id] || this.id !== id) return r; const T = todayNow(); if (!T || T.got) return r;
    if (id === 'village' && !T.told) { T.told = 1; toast(`오늘의 시간 재기: ${TOD.games[T.id].name}`, UI.accent); if (!P.flags.todTip) toast('게시판에서 톰이 기다린다', UI.accent); } else if (TOD.games[T.id].map === id) toast(`오늘의 목표 ${todSec(T.goal)}`, UI.accent); return r;
  };
}
window.tToday = { S: TOD, now: todayNow, note: (id, s) => timeNote(id, s) }; // tests only
