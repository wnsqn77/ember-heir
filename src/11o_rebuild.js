// ======================= 「다시 서는 하르벤」 (IDEAS 33차-1, user: "본편 스토리·플탐 계속") =======================
// After the cult raid (M6) Harven stays scarred. Each time a main chapter ends and Rian comes home, one villager asks for help
// with one small job, and that spot is drawn mended from then on. Five spots, each opened by an existing chapter flag:
//   1 confess   Tom    three scorched beams on the inn road: warm the ice off each and clear them
//   2 beacon3   Greta  the common brazier: fetch dry wood from the plains (two dogs), then light it
//   3 ember3    Mina   the frozen well pulley: melt it gently (too hard and the rope snaps; try again)
//   4 frostDone Bram   the patrol post: hold off the skulls while the boards go up (one fight)
//   5 rootsDone Elda   the temple bell: hang it back on the beam above the square and ring it once
// Any order, none blocks the main road. All five: an accessory, one line at the eve and one in the ending.
// New flags only: rbSeen1..5 (asked), rb1..5 (mended), rbBeam1..3, rbWood, rbAll. Rian's run only; saves past the ending skip it.
EQUIP.harvenbeam = { slot: 'acc', name: '하르벤 대들보 조각', hp: 40, def: 6, res: 6, price: 0 };
const rbLive = () => !isKael() && !P.flags.ending && !!P.flags.havenRaid;
const RB_OPEN = [() => P.flags.confess, () => P.flags.beacon3, () => P.flags.ember3, () => P.flags.frostDone, () => P.flags.rootsDone];
const rbOpen = n => rbLive() && !!RB_OPEN[n - 1]();
const rbN = () => [1, 2, 3, 4, 5].filter(k => P.flags['rb' + k]).length;
const RB_HINT = ['', '여관 앞 그을린 대들보 셋을 치우자.', '평원에서 마른 장작을 구해 광장 화로에 불을 붙이자.', '우물 도르래의 얼음을 살살 녹이자.', '순찰대 초소(마을 동쪽)를 지키자.', '광장 위 들보에 종을 다시 매달자.'];

// broken / mended looks (props take a 5th cond)
MAPS.village.props.push(
  ['blog', 46, 10, 0, () => rbLive() && !P.flags.rb1], ['blog', 48, 10, 1, () => rbLive() && !P.flags.rb1],
  ['bash', 17, 10, 0, () => rbLive() && !P.flags.rb2], ['brazier', 17, 10, 0, () => !!P.flags.rb2],
  ['bash', 76, 10, 1, () => rbLive() && !P.flags.rb4], ['gcrate', 75, 10, 0, () => !!P.flags.rb4], ['banner', 77, 10, 0, () => !!P.flags.rb4]);

async function rbDone(n, who, line) {
  P.flags['rb' + n] = 1; Snd.sfx('item'); emit(heroCX(), World.hero.y + 20, 16, { cols: FIRE, smin: 30, smax: 120, layer: 1 });
  await say(who, line);
  P.gold += 80; await give('hipotion', 1); gainExpW(250);
  toast(`다시 서는 하르벤 ${rbN()}/5`, UI.accent);
  if (rbN() === 5 && !P.flags.rbAll) {
    P.flags.rbAll = 1;
    await say('', '광장을 둘러본다. 지붕도, 화로도, 우물도, 초소도, 종도. 하르벤이 다시 섰다.');
    await say(R_(), '…스승님이 지킨 마을이, 이제 다시 우리 마을이네.');
    await give('harvenbeam');
  }
}

// the callers (wrapTalk: their own lines first, otherwise fall through to whatever they said before)
const RB_CALL = [
  [1, 'village', 'T', '톰', ['리안! 마침 잘 왔어. 여관 앞 대들보가 그날 얼음째로 내려앉았는데, 우리 힘으론 안 녹아.', '네 불로 살살 데워 주면 내가 치울게. 셋이야.']],
  [2, 'village', 'G', '그레타 할머니', ['봉화 셋이 다 켜졌다지? 그런데 정작 광장 화로가 그날 꺼진 채로구나.', '평원 개울 건너 마른 나무 더미가 있단다. 장작을 좀 구해다 주렴. 들개를 조심하고.']],
  [3, 'village', 'M', '미나', ['오빠, 우물이 꽁꽁 얼었어. 도르래가 안 돌아.', '세게 녹이면 줄이 타 버릴 거야. 등불 녹일 때처럼 살살! 알지?']],
];
RB_CALL.forEach(([n, map, key, who, lines]) => wrapTalk(map, key, async () => {
  if (!rbOpen(n) || P.flags['rbSeen' + n] || P.flags['rb' + n]) return false;
  for (const l of lines) await say(who, l);
  P.flags['rbSeen' + n] = 1; toast('퀘스트: 다시 서는 하르벤');
}));
{ // Bram is placed by 10s_doorcase (Ⅴ); Elda's talk lives on the temple 'E'
  const b = MAPS.village.legend['Ⅴ'];
  if (b && b.e && b.e.talk) wrapTalk('village', 'Ⅴ', async () => {
    if (!rbOpen(4) || P.flags.rbSeen4 || P.flags.rb4) return false;
    await say('문지기 브람', '서리골에서 돌아왔구나. …동쪽 순찰대 초소가 그날 무너진 뒤로 밤마다 불 해골이 내려온다.');
    await say('문지기 브람', '판자를 세우는 동안만 막아 다오. 이번엔 서리골 사람들도 같이 망치를 들었다.');
    P.flags.rbSeen4 = 1; toast('퀘스트: 다시 서는 하르벤');
  });
  wrapTalk('temple', 'E', async () => {
    if (!rbOpen(5) || P.flags.rbSeen5 || P.flags.rb5) return false;
    await say('엘다', '뿌리를 태웠구나. …리안, 부탁이 하나 있다.');
    await say('엘다', '습격 날 떨어진 사원 종을 광장 들보 위에 올려 두었다. 내 손으론 이제 못 매단다.');
    await say('엘다', '떠나기 전에 한 번만 울려 다오. 하르벤이 아직 여기 있다고.');
    P.flags.rbSeen5 = 1; toast('퀘스트: 다시 서는 하르벤');
  });
}

// the jobs
[46, 47, 48].forEach((x, i) => placeObj('village', x, 10, 'ⓟⓠⓡ'[i], { type: 'obj', id: 'rbBeam' + (i + 1), prop: null,
  cond: () => rbOpen(1) && P.flags.rbSeen1 && !P.flags.rb1 && !P.flags['rbBeam' + (i + 1)],
  talk: async () => {
    P.flags['rbBeam' + (i + 1)] = 1; Snd.sfx('melt'); emit(x * TS + 16, 10 * TS + 20, 12, { cols: ICE.concat(FIRE), smin: 30, smax: 100, layer: 1 });
    const k = [1, 2, 3].filter(j => P.flags['rbBeam' + j]).length;
    if (k < 3) return say('', `대들보의 얼음이 녹아 흘러내린다. (${k}/3)`);
    await say('', '마지막 대들보가 젖은 나무 소리를 내며 내려앉는다.');
    await rbDone(1, '톰', '좋아, 길이 열렸다! 오늘 밤부터 순찰을 다시 돈다. 대장님이 보셨으면 웃으셨을 거야.');
  } }));
escortPlace('plains', 47, 'ⓢ', { type: 'obj', id: 'rbWood', prop: null, cond: () => rbOpen(2) && P.flags.rbSeen2 && !P.flags.rbWood,
  talk: async () => {
    if (P.flags.rbWood) return;
    await say('', '마른 나무 더미다. 장작을 묶는데 풀숲에서 들개 둘이 이빨을 드러낸다.');
    const h = World.hero, r = await battle(['dog', 'dog'], { x: h.x + h.face * 240, arena: [h.x - 12 * TS, h.x + 12 * TS], canLose: 1 });
    if (r !== 'win') return;
    P.flags.rbWood = 1; Snd.sfx('item'); toast('마른 장작 한 짐 — 광장 화로로');
  } });
placeObj('village', 18, 10, 'ⓣ', { type: 'obj', id: 'rbBraz', prop: null, cond: () => rbOpen(2) && P.flags.rbWood && !P.flags.rb2,
  talk: async () => {
    await say('', '장작을 쌓고 손끝의 불을 옮긴다.'); Snd.sfx('fire');
    await rbDone(2, '그레타 할머니', '아이고, 따뜻해라. 화로가 켜져야 마을이 마을이지. 오늘은 여기서 수프를 끓이마.');
  } });
placeObj('village', 31, 10, 'ⓤ', { type: 'obj', id: 'rbWell', prop: null, cond: () => rbOpen(3) && P.flags.rbSeen3 && !P.flags.rb3,
  talk: async () => {
    await say('', '도르래와 두레박줄이 하얗게 얼어붙어 있다.');
    const c = await choose(['손을 대고 살살 녹인다', '불꽃을 한 번에 세게 쏜다']);
    if (c === 1) { Snd.sfx('boom'); await say('', '얼음은 녹았지만 줄이 불에 그을려 툭 끊어졌다. 미나가 새 줄을 가져온다.'); await say('미나', '…살살이라니까! 새 줄 맸어. 다시 해 봐.'); return; }
    Snd.sfx('melt'); await say('', '얼음이 천천히 물방울이 되어 떨어진다. 도르래가 끼익, 하고 돈다.');
    await rbDone(3, '미나', '돌아간다! 오빠 최고! 이제 아줌마들이 물 길으러 평원까지 안 가도 돼.');
  } });
placeObj('village', 75, 10, 'ⓥ', { type: 'obj', id: 'rbPost', prop: null, cond: () => rbOpen(4) && P.flags.rbSeen4 && !P.flags.rb4,
  talk: async () => {
    await say('', '서리골 사람들이 판자를 세우기 시작한다. 동쪽 하늘에서 불 해골들이 내려온다!');
    const h = World.hero, r = await battle(['bat', 'bat', 'dog', 'dog'], { x: h.x + h.face * 260, arena: [h.x - 12 * TS, h.x + 12 * TS], canLose: 1 });
    if (r !== 'win') return;
    await rbDone(4, '문지기 브람', '초소가 섰다. 하르벤 사람과 서리골 사람이 같이 세운 첫 지붕이다. …15년 걸렸군.');
  } });
placeObj('village', 62, 6, 'ⓦ', { type: 'obj', id: 'rbBell', prop: null, cond: () => rbOpen(5) && P.flags.rbSeen5 && !P.flags.rb5,
  talk: async () => {
    await say('', '들보 위에 금 간 사원 종이 놓여 있다. 줄을 걸어 다시 매단다.');
    Snd.sfx('holy'); shake(1);
    await say('', '데앵— 하르벤 하늘에 종소리가 퍼진다. 광장 사람들이 하나둘 고개를 든다.');
    await rbDone(5, '엘다', '(사원 쪽에서 들리는 목소리) …고맙다, 리안. 이 소리를 다시 들을 줄은 몰랐구나.');
  } });

// the eve and the ending remember it
{
  const es = eveScene;
  eveScene = async function () {
    if (!P.flags.rbAll) return es.apply(this, arguments);
    const sayOld = say; let done = false;
    say = async function (who, line) {
      if (!done && who === '' && typeof line === 'string' && line.startsWith('사원 문 앞')) {
        done = true; say = sayOld;
        Snd.sfx('holy'); await sayOld('', '다시 매단 종이 한 번 울린다. 광장 화로, 우물, 동쪽 초소까지 불빛이 이어져 있다.');
      }
      return sayOld.apply(this, arguments);
    };
    try { return await es.apply(this, arguments); } finally { if (say !== sayOld) say = sayOld; }
  };
}
ENDING_LINES.push([() => P.flags.rbAll, '하르벤의 지붕은 겨울이 오기 전에 다 올라갔다. 광장 종은 금이 간 채로, 그래서 더 맑게 울렸다.']);
{ // quest log line: the next open job
  const ql = questList;
  questList = function () {
    const q = ql(), f = P.flags;
    if ([1, 2, 3, 4, 5].some(k => f['rbSeen' + k])) {
      const cur = [1, 2, 3, 4, 5].find(k => f['rbSeen' + k] && !f['rb' + k]);
      q.push(['다시 서는 하르벤', f.rbAll ? '완료' : `${rbN()}/5 — ${cur ? RB_HINT[cur] : '장을 마치고 하르벤에 들르면 또 부를 것이다.'}`, !!f.rbAll]);
    }
    return q;
  };
}
