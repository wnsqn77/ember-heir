// ===================== BOUNTY BOARD (2026-12-18 user: "컨텐츠랑 플레이타임 늘려줘") =====================
// 하르벤 마을 동쪽의 의뢰 게시판: 지금 갈 수 있는 지역의 몬스터 사냥 의뢰를 하나씩 맡는다. 반복 가능.
// 진행은 기존 처치 수(P.kills)로 센다. 5건마다 보너스, 명성 등급이 오른다.
const BOUNTY_POOL = [
  // [몬스터, 마릿수, 지역 이름, 열리는 조건]
  ['slime', 8, '엠버 평원', () => true], ['dog', 6, '엠버 평원', () => true],
  ['moth', 6, '속삭임 숲', () => P.flags.stolen], ['shroom', 5, '속삭임 숲', () => P.flags.stolen], ['wolf', 5, '속삭임 숲', () => P.flags.stolen],
  ['ashwolf', 5, '그을린 오솔길', () => P.flags.stolen], ['charbrute', 4, '그을린 오솔길', () => P.flags.stolen],
  ['kobold', 6, '잿불 광산', () => P.flags.gateMine], ['lavaslime', 5, '잿불 광산', () => P.flags.gateMine], ['bat', 6, '잿불 광산', () => P.flags.gateMine], ['golem', 3, '잿불 광산', () => P.flags.gateMine],
  ['frostwolf', 6, '서리 설원', () => P.flags.gateSnow], ['wisp', 5, '서리 설원', () => P.flags.gateSnow], ['iceslime', 5, '서리 설원', () => P.flags.gateSnow], ['yeti', 3, '서리 골짜기', () => P.flags.gateSnow],
  ['knight', 4, '얼음 성채', () => P.flags.gateCit], ['priest', 4, '얼음 성채', () => P.flags.gateCit], ['ghost', 4, '얼음 성채', () => P.flags.gateCit],
];
const BOUNTY_RANK = [[0, '무명'], [3, '견습 사냥꾼'], [8, '사냥꾼'], [15, '숙련 사냥꾼'], [25, '하르벤의 수호자'], [40, '전설의 사냥꾼']];
const BOUNTY_BONUS = ['hipotion', 'hiether', 'heatgem', 'megapotion', 'elixir'];
function bountyRank(n = P.flags.bountyN || 0) { let r = BOUNTY_RANK[0][1]; for (const [k, t] of BOUNTY_RANK) if (n >= k) r = t; return r; }
function bountyOffer(mon, n, where) {
  const d = ENEMIES[mon], lvl = 1 + (P.flags.bountyN || 0) * 0.04;
  return { mon, n, where, exp: Math.round(d.exp * n * 1.8 * lvl), gold: Math.round(d.gold * n * 2.5 * lvl) };
}
function bountyLeft(b) { return Math.max(0, b.n - ((P.kills[b.mon] || 0) - b.base)); }
async function bountyBoard() {
  const f = P.flags, b = f.bounty;
  if (b) {
    const left = bountyLeft(b), nm = ENEMIES[b.mon].name;
    if (left > 0) {
      await say('의뢰 게시판', `맡은 의뢰: ${b.where}의 「${nm}」 ${b.n}마리 처치 — 남은 수 ${left}\n보수: ${b.gold}G, EXP ${b.exp}`);
      if (await choose(['계속한다', '의뢰를 포기한다'], { cancel: 1 }) === 1) { f.bounty = null; Snd.sfx('cancel'); toast('의뢰를 포기했다'); }
      return;
    }
    f.bounty = null; f.bountyN = (f.bountyN || 0) + 1; P.gold += b.gold; Snd.sfx('item');
    await say('의뢰 게시판', `「${nm}」 사냥 의뢰 완료! 보수 ${b.gold}G를 받았다.`);
    gainExpW(b.exp);
    if (f.bountyN % 5 === 0) { const it = BOUNTY_BONUS[Math.min(BOUNTY_BONUS.length - 1, f.bountyN / 5 - 1)]; addItem(it, 1); await say('의뢰 게시판', `${f.bountyN}건째 의뢰 달성 보너스: ${itemName(it)}!`); }
    const was = bountyRank(f.bountyN - 1), now = bountyRank();
    if (now !== was) { toast(`명성: ${now}`, UI.accent); await say('', `마을 사람들이 ${P.name}을(를) 「${now}」(이)라 부르기 시작했다.`); }
    return;
  }
  const open = BOUNTY_POOL.filter(p => p[3]() && ENEMIES[p[0]]);
  // three offers that change after each finished job (stable while you look)
  const seed = (f.bountyN || 0) * 7 + 3, picks = [];
  let st = seed * 2654435761 >>> 0; const rng = () => (st = (st * 1103515245 + 12345) >>> 0) / 4294967296;
  const pool = open.slice(); while (picks.length < 3 && pool.length) picks.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
  const offers = picks.map(p => bountyOffer(p[0], p[1], p[2]));
  await say('의뢰 게시판', `사냥 의뢰가 붙어 있다. (명성: ${bountyRank()}, 완료 ${f.bountyN || 0}건)`);
  const c = await choose(offers.map(o => `${o.where} · ${ENEMIES[o.mon].name} ${o.n}마리 (${o.gold}G)`).concat(['그만둔다']), { cancel: offers.length });
  if (c < 0 || c >= offers.length) return;
  const o = offers[c]; f.bounty = Object.assign(o, { base: P.kills[o.mon] || 0 }); Snd.sfx('ok');
  toast(`의뢰: ${ENEMIES[o.mon].name} ${o.n}마리`, UI.accent);
}
{ // the board stands where the old sign decoration was (east end of the village)
  const m = MAPS.village, r = m.rows[10].split(''); r[84] = 'Y'; m.rows[10] = r.join('');
  m.props = m.props.filter(p => !(p[0] === 'gsign' && p[1] === 84));
  m.legend.Y = OBJ('gsign', async () => bountyBoard(), { name: '의뢰 게시판' });
}
{ // adventure log line
  const ql = questList;
  questList = function () {
    const q = ql(), b = P.flags.bounty;
    if (b) { const left = bountyLeft(b); q.push(['사냥 의뢰', left > 0 ? `${b.where}의 ${ENEMIES[b.mon].name} ${b.n - left}/${b.n} — 끝나면 하르벤 의뢰 게시판으로` : '완료 — 하르벤 의뢰 게시판에 보고하자', left <= 0]); }
    else if (P.flags.stolen) q.push(['의뢰 게시판', `하르벤 마을 동쪽 게시판에서 사냥 의뢰를 맡을 수 있다. (명성: ${bountyRank()})`, false]);
    return q;
  };
}
