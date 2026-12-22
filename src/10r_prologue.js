// ======================= 프롤로그 「의식 전날의 하르벤」 (IDEAS 16차-1, user: "계속 본편 스토리 늘려줘") =======================
// A new game no longer walks straight to the temple. Elda gives three apprentice tasks first (an old Harven custom: the fire has to
// know whom it keeps): light the festival braziers, walk a short patrol with Tom, fix Mina's frozen lantern. Getting to know the
// village makes the theft, the raid (M6) and Tom's patrol quest (S8) land harder; the frozen lantern is the first hint of the cold.
// Only games started after this exist get it (proQ is set by the intro); old saves with intro already set go straight to the temple.
const proNeeded = () => !!P.flags.proQ && !P.flags.proDone && !P.flags.stolen && !isKael();
const proTasks = () => [!!P.flags.proBraz, !!P.flags.proPatrol, !!P.flags.proLamp];
const proLeft = () => proTasks().filter(v => !v).length;
const proBrazN = () => [1, 2, 3].filter(i => P.flags['proB' + i]).length;
async function proCheck() {
  if (proLeft()) return;
  P.flags.proDone = 1; Snd.sfx('learn');
  await say('', '어디선가 아주 작은 불꽃이 깜빡인 것 같았다. 사원 쪽에서 따스한 바람이 불어온다.');
  toast('과제를 모두 마쳤다 — 성화의 사원으로', UI.accent);
}

{ // the intro: after Elda's lines, the three tasks
  const _intro = introScene;
  introScene = async function () {
    await _intro();
    if (isKael()) return;
    await runScript(async () => {
      P.flags.proQ = 1;
      await say('엘다', '아, 그리고 하나 더. 사원에 가기 전에 할 일이 있다.');
      await say('엘다', '하르벤의 견습은 의식 전날, 마을을 한 바퀴 돌며 사람들 일을 돕는 것이 오랜 관습이란다. 불은 자기가 지킬 사람을 알아야 하거든.');
      await say('엘다', '광장의 축제 화로 셋에 불꽃을 쏘아 불을 붙이고, 톰의 순찰을 한 번 돕고, 미나의 등불을 봐 주거라. 그러고 나면 성화도 너를 반길 게다.');
      await say(R_(), '세 가지요? 의식은 정오인데…! 다녀올게요!');
      toast('주 임무: 견습 마지막 과제');
    });
  };
}

// 1) three festival braziers on the street
const PRO_BRAZ = [[15, 10, '광장 서쪽 축제 화로다.'], [30, 10, '우물 옆 축제 화로다.'], [63, 10, '동쪽 길목 축제 화로다.']];
PRO_BRAZ.forEach(([x, y, line], i) => placeObj('village', x, y, ['Ⅰ', 'Ⅱ', 'Ⅲ'][i], { type: 'obj', id: 'proB' + (i + 1), prop: 'brazier', light: 0,
  fire: () => !!P.flags['proB' + (i + 1)] || !!P.flags.ending, fireY: 30, fireS: 1,
  cond: () => !P.flags.stolen || !!P.flags.ending,
  talk: async () => {
    const k = 'proB' + (i + 1);
    if (P.flags[k] || !proNeeded()) return say('', P.flags.stolen && !P.flags.ending ? '축제 화로가 차갑게 식어 있다.' : '축제 화로가 기분 좋게 타오른다.');
    await say('', line + ' 장작은 쌓여 있는데 불씨가 없다.');
    P.flags[k] = 1; Snd.sfx('fire'); flash('#ffa630', 0.25);
    const e = World.ents.find(o => o.id === k); if (e) { e.light = 120; for (let j = 0; j < 18; j++) emit(e.x + rnd(-8, 8), e.y - 26, 1, { cols: FIRE, ang: -Math.PI / 2, spread: 0.5, smin: 40, smax: 140, size: 5, lmax: 0.6, layer: 1 }); }
    const n = proBrazN();
    await say('', `손끝의 불씨를 옮기자 화로가 활활 타오른다. (${n}/3)`);
    if (n === 1) await say('그레타 할머니', '어이쿠, 리안이로구나. 네 불은 엘다 젊을 때랑 꼭 닮았어. 조금 서두르는 것까지.');
    if (n === 3) { P.flags.proBraz = 1; gainExpW(8); await say(R_(), '축제 화로 셋, 끝!'); await proCheck(); }
  } }));

// 2) a short patrol with Tom at the east gate
wrapTalk('village', 'T', async () => {
  if (!proNeeded() || P.flags.proPatrol) return false;
  const h = World.hero;
  await say('톰', '리안! 마침 잘 왔다. 순찰 한 바퀴만 같이 돌자. 요즘 평원 들개가 아침마다 울타리까지 와.');
  await say('톰', '올렌 대장님이 그러시는데, 순찰대는 불을 못 써도 불 곁을 지키는 사람들이래. …멋있지? 나도 언젠가 저 휘장 달 거야.');
  if (await choose(['같이 돈다', '나중에'], { cancel: 1 }) !== 0) return;
  await heroWalk(76 * TS); heroFace(1);
  await say('톰', '저기 온다! 셋이야. 불꽃은 너한테 맡길게!');
  const m = World.m; m.safe = 0;
  const r = await battle(['dog', 'dog', 'dog'], { x: 84 * TS, arena: [68 * TS, 88 * TS], canLose: 1 });
  m.safe = 1;
  if (r !== 'win') { const s = stats(); P.hp = Math.max(P.hp, Math.round(s.hp * 0.5)); return say('톰', '괜찮아? …무리하지 마. 숨 좀 돌리고 다시 오자.'); }
  P.flags.proPatrol = 1; gainExpW(10);
  await say('톰', '하하, 역시! 오늘부터 진짜 화염술사라 이거지. 의식 끝나면 꼭 축하해 줄게. …음료수로.');
  await say('톰', '그나저나 이상하지. 요즘 아침마다 평원 풀에 서리가 껴. 봄이 다 됐는데.');
  await proCheck();
});

// 3) Mina's frozen lantern
wrapTalk('village', 'M', async () => {
  if (!proNeeded() || P.flags.proLamp) return false;
  await say('미나', '리안 오빠! 내 등불 좀 봐 줘. 어젯밤에 켜 놨는데 아침에 보니까 꽁꽁 얼어 있었어.');
  await say('', '작은 등불 유리에 하얀 서리꽃이 피어 있다. 심지까지 얼어붙었다.');
  await say(R_(), '(이상하네… 등불이 얼 만큼 춥진 않았는데.)');
  const c = await choose(['살살 녹인다', '한 번에 확!']);
  Snd.sfx('fire'); flash('#ffa630', c ? 0.6 : 0.25);
  if (c) {
    shake(3);
    await say('', '펑! 등불이 단숨에 녹아 활활 타오른다. 미나의 앞머리 끝이 살짝 그을렸다.');
    await say('미나', '…오빠. 의식 날 성화한테도 이렇게 하면 안 돼.');
  } else {
    await say('', '손바닥으로 등불을 감싸자 서리꽃이 천천히 녹고, 작은 불꽃이 하트 모양으로 피어오른다.');
    await say('미나', '와아, 하트다! 약속 지켰네! 의식 끝나면 크게 하나 더 만들어 줘!');
  }
  P.flags.proLamp = 1; gainExpW(8);
  await proCheck();
});

{ // the temple door waits for the tasks
  const t = MAPS.village.legend.t.e, oldLock = t.lock;
  t.lock = () => (!oldLock || oldLock()) && !proNeeded();
  t.locked = async () => {
    const left = ['축제 화로 셋', '톰의 순찰', '미나의 등불'].filter((_, i) => !proTasks()[i]);
    await say(R_(), `(아직 과제가 남았어. ${left.join(', ')}…)`);
  };
}
{ // quest log line
  const ql = questList;
  questList = function () {
    const q = ql();
    if (q[0] && q[0][0] === '주 임무' && proNeeded())
      q[0][1] = `남은 견습 과제: ${[proBrazN() < 3 ? `축제 화로 ${proBrazN()}/3` : '', P.flags.proPatrol ? '' : '톰의 순찰', P.flags.proLamp ? '' : '미나의 등불'].filter(Boolean).join(' · ')}. 다 하면 성화의 사원으로.`;
    return q;
  };
}
