// 2026-12-18 user: "퀘스트도 좀 많이 넣어줘 메인퀘 서브퀘 / 플탐이 너무 짧아" -- side quests from planner spec D (S1-S4, S6, S7).
// All Rian-run only. Flags are new (checked against existing ones by the planner).
Object.assign(EQUIP, {
  catcharm: { slot: 'acc', name: '방울 부적', luk: 8, spd: 4, price: 0 },
  eldabrooch: { slot: 'acc', name: '홍염의 브로치', mag: 10, mp: 20, res: 6, price: 0 },
  hermitband: { slot: 'acc', name: '은둔자의 끈', heatGain: 15, spd: 4, price: 0 },
});
ITEMS.frostshard = { name: '서리 결정', desc: '얼음 정령이 남긴 차가운 결정. 상인 오토가 찾는다.', price: 0, kind: 'none' };

// put a quest object on the nearest open cell (searching up from the planned spot) that stands on something solid
function placeObj(id, x, y, ch, e) {
  const m = MAPS[id]; if (!m) return;
  const open = (cx, cy) => m.rows[cy] && m.rows[cy][cx] === '.' && m.rows[cy + 1] && /[#=]/.test(m.rows[cy + 1][cx]);
  let px = x, py = y, ok = open(px, py);
  for (let d = 0; !ok && d < 8; d++) for (const [dx, dy] of [[0, -d], [d, 0], [-d, 0], [0, d], [d, -d], [-d, -d]]) if (open(x + dx, y + dy)) { px = x + dx; py = y + dy; ok = true; break; }
  if (!ok) return;
  patchCell(id, px, py, ch); m.legend[ch] = { e };
}
const QN = id => (P.kills[id] || 0);

// S1 순찰 교대: 톰, 들개 10
wrapTalk('village', 'T', async () => {
  const f = P.flags; if (isKael() || !f.ember1 || f.tomPatrolDone) return false;
  if (!f.tomPatrolQ) {
    await say('톰', '리안, 부탁 하나만! 평원 들개가 마을 울타리까지 내려와. 열 마리만 쫓아 줘!');
    if (await choose(['맡는다', '나중에'], { cancel: 1 }) !== 0) return;
    f.tomPatrolQ = 1; f.tomPatrolBase = QN('dog'); toast('퀘스트: 순찰 교대'); return;
  }
  const n = QN('dog') - f.tomPatrolBase;
  if (n < 10) return say('톰', `아직 들개 소리가 들려. ${n}/10.`);
  f.tomPatrolDone = 1; await say('톰', '조용해졌다! 덕분에 오늘 밤은 좀 자겠네. 이거 받아.');
  P.gold += 150; await give('hipotion', 2); gainExpW(150);
});

// S2 나비의 방울: 미나, 평원 아래 굴
placeObj('plains', 64, 19, 'Z', { type: 'obj', id: 'bell', prop: null, cond: () => P.flags.bellQ && !P.flags.bellFound,
  talk: async () => { P.flags.bellFound = 1; Snd.sfx('item'); await say('', '흙 속에서 작은 방울이 딸랑 울린다. 나비의 방울이다!'); toast('미나에게 돌려주자'); } });
wrapTalk('village', 'M', async () => {
  const f = P.flags; if (isKael() || !f.catDone || f.bellDone) return false;
  if (!f.bellQ) { await say('미나', '오빠… 나비 방울이 없어졌어. 평원 아래 굴에서 놀다가 떨어뜨렸대!'); f.bellQ = 1; toast('퀘스트: 나비의 방울'); return; }
  if (!f.bellFound) return say('미나', '평원 가운데쯤 땅이 꺼진 데로 내려가면 굴이 있대. 조심해, 오빠!');
  f.bellDone = 1; await say('미나', '딸랑딸랑! 나비가 좋아해! 이건 내가 만든 부적이야. 행운이 온대!');
  await give('catcharm'); gainExpW(120);
});

// S3 엘다의 옛 일기: 그레타 할머니(G), 세 장
const DIARY = [
  ['forest', 45, 3, '「왕궁의 불은 따뜻하지 않았다. 사람을 지키는 불이 아니라, 왕좌를 지키는 불이었다.」'],
  ['mines2', 65, 3, '「서리골의 아이가 내 손을 잡았다. 손이 얼음처럼 차가웠다. 그 아이에게 불을 가르치기로 했다.」'],
  ['snow1', 80, 3, '「그날 밤 나는 문을 닫았다. 마을을 지킨다는 이유로. …카엘, 미안하다.」'],
];
DIARY.forEach(([id, x, y, line], i) => placeObj(id, x, y, '&', { type: 'obj', id: 'diary' + (i + 1), prop: null, cond: () => P.flags.diaryQ && !P.flags['diary' + (i + 1)],
  talk: async () => { P.flags['diary' + (i + 1)] = 1; Snd.sfx('item'); await say('', '바람에 날려 온 낡은 종이다. 엘다의 글씨다.'); await say('엘다의 일기', line); toast(`엘다의 일기 ${[1, 2, 3].filter(k => P.flags['diary' + k]).length}/3`); } }));
wrapTalk('village', 'G', async () => {
  const f = P.flags; if (isKael() || !f.confess || f.diaryDone) return false;
  const n = [1, 2, 3].filter(k => f['diary' + k]).length;
  if (!f.diaryQ) { await say('그레타 할머니', '엘다가 왕궁 시절에 쓴 일기가 있었는데, 그날 바람에 다 흩어졌다더구나. 숲과 광산, 설원 어딘가 높은 곳에 걸려 있을 게다.'); f.diaryQ = 1; toast('퀘스트: 엘다의 옛 일기'); return; }
  if (n < 3) return say('그레타 할머니', `${n}/3장이로구나. 높은 곳을 잘 살펴보렴.`);
  f.diaryDone = 1; await say('그레타 할머니', '…엘다도 많이 아팠던 게로구나. 이건 엘다가 젊을 때 달던 브로치다. 네가 가지렴.');
  await give('eldabrooch'); gainExpW(700);
});

// S4 서리 결정: 상인 오토(snow1 O?) -- giver is the snow camp merchant; wisps drop shards while the quest is open
{
  const km0 = killMon;
  killMon = function (m) {
    const r = km0(m);
    if (m && m.id === 'wisp' && P.flags.shardQ && !P.flags.shardDone && (P.inv.frostshard || 0) < 5 && Math.random() < 0.25) dropItem(m.x + m.w / 2, m.y + m.h / 2, 'frostshard');
    if (m && m.id === 'golem' && P.flags.hansQ && !P.flags.hansDone) P.flags.hansN = (P.flags.hansN || 0) + 1;
    return r;
  };
}
{
  const giver = MAPS.snow1 && Object.keys(MAPS.snow1.legend).find(k => { const e = MAPS.snow1.legend[k].e; return e && e.type === 'npc' && /otto/.test(e.id || ''); });
  if (giver) wrapTalk('snow1', giver, async () => {
    const f = P.flags; if (isKael() || f.shardDone) return false;
    if (!f.shardQ) { await say('상인 오토', '얼음 정령 결정이면 남쪽에서 비싸게 팔리지. 다섯 개만 구해 오면 값은 섭섭지 않게 쳐 주지.'); if (await choose(['맡는다', '나중에'], { cancel: 1 }) !== 0) return false; f.shardQ = 1; toast('퀘스트: 서리 결정'); return; }
    if ((P.inv.frostshard || 0) < 5) return false;
    P.inv.frostshard -= 5; f.shardDone = 1; await say('상인 오토', '반짝이는군! 약속대로다.'); P.gold += 800; await give('megapotion', 2); gainExpW(500);
  });
}

// S6 지옥묘 사냥: 한스, 지옥묘 3
wrapTalk('shop', 'N', async () => {
  const f = P.flags; if (isKael() || !f.ember1 || f.hansDone) return false;
  if (!f.hansQ) { await say('한스', '지옥묘 수염이 지팡이 재료로 최고라네. 광산의 지옥묘 세 마리만 부탁하지. 대신 앞으로 물건값을 깎아 주겠네.'); if (await choose(['맡는다', '나중에'], { cancel: 1 }) !== 0) return false; f.hansQ = 1; f.hansN = 0; toast('퀘스트: 지옥묘 사냥'); return; }
  if ((f.hansN || 0) < 3) return false;
  f.hansDone = 1; f.hansVip = 1; await say('한스', '훌륭한 수염이로군! 약속대로 앞으로는 단골 값이네.'); P.gold += 300; gainExpW(400);
});

// S7 열기 수련: 은둔자, 완벽 회피 5
{
  const pd0 = perfectDodge;
  perfectDodge = function (h) { const was = h.roll && h.roll.perfect; const r = pd0(h); if (h.roll && h.roll.perfect && !was && P.flags.hermitQ) P.flags.perfectN = (P.flags.perfectN || 0) + 1; return r; };
}
wrapTalk('plains', 'N', async () => {
  const f = P.flags; if (isKael() || !f.stolen || f.hermitDone) return false;
  if (!f.hermitQ) { await say('은둔자', `피하는 것도 불의 길이지. 적의 공격이 닿기 직전에 굴러서(${keyName('roll')}) 잔불을 다섯 번 일으켜 보게.`); f.hermitQ = 1; f.perfectN = 0; toast('퀘스트: 열기 수련'); return; }
  if ((f.perfectN || 0) < 5) return say('은둔자', `${f.perfectN || 0}/5. 맞기 직전, 그 찰나에 구르는 걸세.`);
  f.hermitDone = 1; await say('은둔자', '허허, 이제 불이 바람을 탈 줄 아는구먼. 이 끈을 매게.'); await give('hermitband'); gainExpW(200);
});

{ // quest log lines
  const ql = questList;
  questList = function () {
    const q = ql(), f = P.flags;
    if (f.tomPatrolQ) q.push(['순찰 교대', f.tomPatrolDone ? '완료' : `들개 ${Math.min(10, QN('dog') - f.tomPatrolBase)}/10 — 톰에게`, !!f.tomPatrolDone]);
    if (f.bellQ) q.push(['나비의 방울', f.bellDone ? '완료' : f.bellFound ? '미나에게 돌려주자.' : '엠버 평원 아래 굴에서 방울을 찾자.', !!f.bellDone]);
    if (f.diaryQ) q.push(['엘다의 옛 일기', f.diaryDone ? '완료' : `숲·광산·설원의 높은 곳 ${[1, 2, 3].filter(k => f['diary' + k]).length}/3 — 그레타 할머니에게`, !!f.diaryDone]);
    if (f.shardQ) q.push(['서리 결정', f.shardDone ? '완료' : `얼음 정령의 서리 결정 ${Math.min(5, P.inv.frostshard || 0)}/5`, !!f.shardDone]);
    if (f.hansQ) q.push(['지옥묘 사냥', f.hansDone ? '완료' : `지옥묘 ${Math.min(3, f.hansN || 0)}/3 — 한스에게`, !!f.hansDone]);
    if (f.hermitQ) q.push(['열기 수련', f.hermitDone ? '완료' : `완벽 회피 ${Math.min(5, f.perfectN || 0)}/5 — 은둔자에게`, !!f.hermitDone]);
    return q;
  };
}
