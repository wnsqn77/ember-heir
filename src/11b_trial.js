// ======================= 불씨의 시련 (wave-survival arena) =======================
const TRIAL_FIRE = ['#ffffff', '#f0d8ff', '#c090f0', '#8050d0', '#402080'];
const TRIAL_TIERS = [
  ['slime', 'dog', 'moth'], ['shroom', 'wolf', 'dog'], ['bat', 'kobold', 'lavaslime'],
  ['golem', 'kobold', 'bat'], ['frostwolf', 'wisp', 'iceslime'], ['yeti', 'knight', 'priest', 'ghost'],
];
const TRIAL_REWARDS = { 5: 'trial5', 10: 'trial10', 15: 'trial15', 20: 'trial20' };
MAPS.trial = {
  name: '불씨의 시련', theme: 'temple', bg: 'temple', music: 'boss', dark: 0.3, darkCol: '20,8,40',
  rows: [
    '######################',
    '#....................#',
    '#....................#',
    '#....................#',
    '#....................#',
    '#....................#',
    '#....................#',
    '#....................#',
    '#....................#',
    '#....................#',
    '#.D........s.........#',
    '######################'],
  props: [['column', 4, 11], ['column', 17, 11]],
  legend: { 'D': DOOR('temple', 'trialsp'), 's': SP('start') },
};
function trialWave(n) {
  const pool = TRIAL_TIERS[Math.min(TRIAL_TIERS.length - 1, Math.floor((n - 1) / 3))];
  const cnt = Math.min(6, 2 + ((n - 1) % 3) + (n > 18 ? 1 : 0));
  const ids = []; for (let i = 0; i < cnt; i++) ids.push(pick(pool));
  return ids;
}
async function trialTalk() {
  const f = P.flags;
  if (!f.ember1) { await say('', '보랏빛 재가 쌓인 낡은 화로다. 불씨를 하나라도 지니고 있다면 반응할지도 모른다.'); return; }
  if (!f.trialMet) {
    f.trialMet = 1;
    await say('시련의 불꽃', '…불씨를 지닌 자여. 나는 옛 화염술사들이 남긴 「시련의 불꽃」이다.');
    await say('시련의 불꽃', '내 안으로 들어오면 끝없이 밀려오는 환영과 싸우게 된다. 쓰러져도 목숨을 잃지는 않지.');
    await say('시련의 불꽃', '다섯 번째 시련을 넘을 때마다 옛 화염술사의 유물을 내어주마.');
  }
  await say('시련의 불꽃', `최고 기록: ${f.trialBest || 0}번째 시련.  도전하겠느냐?`);
  if (await choose(['도전한다', '그만둔다'], { cancel: 1 }) !== 0) return;
  await trialRun();
}
async function trialRun() {
  P.flags.trialRuns = (P.flags.trialRuns || 0) + 1;
  await warpTo('trial', 'start');
  const L = 2 * TS, R = 20 * TS; let n = 0, res = 'win';
  for (;;) {
    n++;
    World.shout = { text: `제 ${n} 시련${n % 5 === 0 ? ' — 정예가 나타난다!' : ''}`, t: 0 }; Snd.sfx('enc');
    await bw(1.4);
    const ids = trialWave(n), list = [], scale = n > 18 ? 1 + 0.12 * (n - 18) : 1, hy = World.hero.y;
    ids.forEach((id, i) => {
      const x = i % 2 ? rnd(R - 170, R - 40) : rnd(L + 40, L + 170);
      const m = spawnMon(id, x, floorY(x, hy - 40), { respawn: false, angry: 30, spawnT: 0.6, inFight: 1 });
      if (n % 5 === 0 && i === 0) { m.hp = m.max = Math.round(m.max * 3); m.d = Object.assign({}, m.d, { name: '정예 ' + m.d.name, exp: m.d.exp * 3, gold: m.d.gold * 3 }); m.elite = 1; }
      if (scale > 1) { m.hp = m.max = Math.round(m.max * scale); m.d = Object.assign({}, m.d, { atk: Math.round(m.d.atk * scale) }); }
      list.push(m);
    });
    res = await fight(list, { arena: [L - TS, R + TS], canLose: 1 });
    if (res === 'lose') break;
    P.flags.trialBest = Math.max(P.flags.trialBest || 0, n);
    const g = 20 + n * 15; P.gold += g; Snd.sfx('coin'); toast(`제 ${n} 시련 돌파!  +${g}G`, '#d8b0ff');
    const s = stats(); P.hp = Math.min(s.hp, P.hp + Math.round(s.hp * 0.2)); P.mp = Math.min(s.mp, P.mp + Math.round(s.mp * 0.2));
    const rw = TRIAL_REWARDS[n];
    if (rw && !P.flags['trialR' + n]) { P.flags['trialR' + n] = 1; addItem(rw); Snd.sfx('item'); flash('#c090f0', 0.4); await say('시련의 불꽃', `${n}번째 시련을 넘은 증거다. 「${itemName(rw)}」을(를) 받아라.`); }
    if (n % 5 === 0) {
      await say('시련의 불꽃', `${n}번째 시련까지 버텼구나. 더 나아가겠느냐?`);
      if (await choose(['계속한다', '돌아간다']) === 1) break;
    } else await bw(1.2);
  }
  if (res === 'lose') await bw(0.8);
  const s = stats(); P.hp = s.hp; P.mp = s.mp;
  const got = res === 'lose' ? n - 1 : n;
  await warpTo('temple', 'trialsp');
  await say('시련의 불꽃', `이번 기록은 ${got}번째 시련.  최고 기록은 ${P.flags.trialBest || 0}번째다. 언제든 다시 오너라.`);
}
