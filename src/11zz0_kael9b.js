// ===================== KAEL, PART 1, CHAPTER 10 「서리 교단의 주인」 and CHAPTER 11 「왕좌」 =====================
HORDE_OFF.push('kh10', 'kt10', 'kpeak', 'k10hall', 'k11hall', 'kthrone', 'kinner'); BIGP_OFF.push('kh10', 'kt10', 'kpeak', 'k10hall', 'k11hall', 'kthrone', 'kinner');
// ---- 10: the same days as Rian's story, seen from the other side ----
MAPS.kh10 = Object.assign({}, MAPS.kh3, { name: '하르벤 · 꺼야 할 불', safe: 0, music: 'citadel', weather: () => 'blizzard', noSwarm: 1, lv: [27, 29], dark: () => 0.42, darkCol: '6,8,24', props: KH_PROPS.filter(p => p[0] !== 'brazier'),
  rows: kRows('village', A => { A.put(85, 10, 'L'); A.put(81, 10, 'c'); A.put(23, 10, 't'); for (const x of [70, 60, 48, 40, 31, 18]) A.put(x, 10, 'f'); A.put(8, 10, 'h'); }), mons: { f: 'k10spark' },
  legend: { 'L': kSp('L'), 'c': SAVE({ prop: 'campfire', msg: '마지막으로 불을 쬔다. 왜 쬐는지는 모르겠다. HP와 MP가 회복되고, 여정이 기록되었다.' }), 't': OBJ(null, async () => (P.flags.k10out ? k10Temple() : say('', '사원 문 앞에 등불이 줄지어 있다. 다섯이 다 꺼져야 문이 열린다.')), { r: 50, id: 'k10door' }),
    'h': OBJ(null, async () => { await say('', '문 옆에 작은 장화가 하나 놓여 있다. 먼지 하나 없이.'); await say('카엘', '…왜 버리지 않지. 신을 사람도 없는데.'); P.flags.k10boot = 1; }, { r: 40 }) } });
KBOWL.kh10 = { el: 'ice', secs: 45, flag: 'k10out', talk: '마을의 등불이다. 얼음을 맞히면 한동안 꺼진다. 다섯이 다 꺼져야 한다.', bowls: [{ x: 74, y: 11 }, { x: 56, y: 11 }, { x: 44, y: 11 }, { x: 28, y: 11 }, { x: 14, y: 11 }], all: async () => { toast('마을의 불이 모두 꺼졌다', '#9ad8ff'); await say('', '창문마다 불이 꺼진다. 아이 우는 소리가 난다. 누군가 자장가를 부른다.'); await say('카엘', '…시끄럽군. 사원으로 간다.'); } };
kFoe('k10spark', 'fireskull' in ENEMIES ? 'fireskull' : 'bat', { name: '마을의 불씨', hp: 620, atk: 46, def: 14, exp: 80, fire: 0.5, ice: 1.4 }); NEW_LOOK.k10spark = NEW_LOOK.bat;
MAPS.kt10 = Object.assign({}, MAPS.kt3, { name: '성화의 사원 · 의식의 날', music: 'silence', rows: kRows('temple', A => { A.put(3, 11, 'L'); A.put(14, 11, 'A'); A.put(8, 11, 'T'); }), legend: { 'L': kSp('L'), 'A': { e: { type: 'obj', id: 'k3altar', prop: 'altar', fire: () => !P.flags.k10stole, fireY: 40, fireS: 2, light: 160, talk: async () => {} } }, 'T': TRIG(() => k10Altar(), { w: 1, cond: () => !P.flags.k10stole }) } });
MAPS.kpeak = { name: '얼음 성채 앞 · 눈벌', theme: 'snow', bg: 'snow', music: 'silence', weather: () => 'blizzard', noDecor: 1, noSwarm: 1, rows: level(44, 18, A => { A.ground(0, 43, 13); A.fill(0, 0, 1, 12, '#'); A.fill(42, 0, 43, 12, '#'); A.plat(10, 13, 9); A.plat(29, 32, 9); A.on(28, 'L'); A.on(32, 'c'); A.on(22, 'T'); }), props: [['ftree2', 6, 12], ['ftree3', 38, 12]],
  legend: { 'L': kSp('L'), 'c': SAVE({ prop: 'campfire' }), 'T': TRIG(() => k10Rian1(), { w: 2, cond: () => !P.flags.k10r1 }) } };
MAPS.k10hall = { name: '얼음 성채 · 외성', theme: 'ice', bg: 'citadel', music: 'citadel', noDecor: 1, noSwarm: 1, dark: () => 0.3, darkCol: '4,8,24',
  rows: level(92, 17, A => { A.fill(0, 0, 91, 1, '#'); A.ground(0, 91, 13); A.fill(0, 0, 0, 16, '#'); A.fill(91, 0, 91, 16, '#'); A.ground(34, 46, 11); A.plat(56, 60, 9); A.on(86, 'L'); A.on(82, 'c'); A.on(70, 's'); A.on(53, 'p'); A.on(40, 'b'); A.on(28, 'T'); A.on(24, 'c'); }), props: [['icecolumn', 78, 12], ['icecolumn', 62, 12], ['icecolumn', 48, 12], ['icecolumn', 32, 12], ['icecolumn', 8, 12]],
  legend: { 'L': kSp('L'), 'c': SAVE({ prop: 'campfire' }), 's': NPC('k10sir', 'priest', '시린', async () => k10See('Sir'), { face: 1 }), 'p': NPC('k10pri', 'refmother', '갇힌 여자', async () => k10See('Pri'), { face: 1 }), 'b': OBJ(null, async () => k10See('Bow'), { r: 40, id: 'k10bow' }), 'T': TRIG(() => k10Rian2(), { w: 2, cond: () => k10Saw() === 3 && !P.flags.k10r2 }) } };
const k10Saw = () => ['Sir', 'Pri', 'Bow'].filter(k => P.flags['k10' + k]).length;
async function k10See(k) {
  const f = P.flags;
  if (k === 'Sir') { if (f.k10Sir) return say('시린', '…목도리는, 그냥 추워서 하는 겁니다. 카엘님.'); await say('시린', '카엘님. 화로지기가 외성까지 들어왔습니다.'); await say('', '대사제의 목에 짧은 목도리가 감겨 있다. 두 번. 끝이 모자란다.'); await say('카엘', '그 목도리. 규율에 없는 물건이다.'); await say('시린', '…예. 아는 사람이 준 겁니다. 문 앞에서 기다리라고 해서, 기다렸는데. 나온 사람이, 저를 모르더군요.'); await say('카엘', '…그자는 어떻게 됐지.'); await say('시린', '아직, 기다리는 중입니다.'); }
  if (k === 'Pri') { if (f.k10Pri) return say('갇힌 여자', '「…바람은 차단다.」 그다음은, 직접 떠올려 보셔요.'); await say('갇힌 여자', '「눈이 오면 불을 지펴라, 아가야. 밤은 길고—」'); await say('카엘', '「—바람은 차단다.」'); await say('', '카엘이 멈춘다. 입이 먼저 움직였다. 어디서 들은 노래인지 모른다.'); await say('갇힌 여자', '…서리골 분이셔요?'); await say('카엘', '그런 마을은 없다. …없어졌다.'); }
  if (k === 'Bow') { if (f.k10Bow) return say('', '얼어붙은 화로다. 안쪽에서 아직 무언가 타고 있는 것 같다.'); await say('', '꺼진 화로다. 손을 대자 오른손이 저절로 오므려진다. 손바닥만 하게. 무언가를 감싸는 모양으로.'); await say('카엘', '…무슨 버릇이지, 이건.'); await say('심장의 목소리', '손을 펴라, 그릇이여. 그 안에는 아무것도 없다.', { top: 1 }); }
  f['k10' + k] = 1; saveGame(); if (k10Saw() === 3) toast('성문 안쪽으로 가자', '#9ad8ff');
}
async function k10Temple() { Snd.sfx('door'); await kGo('kt10'); }
async function k10Altar() {
  const f = P.flags; if (f.k10stole) return; const al = ev('k3altar'), r = kE('k10ri', 'rian', '견습생', al.x - 60, al.y, 1); heroFace(1); await say('', '성화 앞에 견습 옷을 입은 아이가 서 있다. 소매가 조금 길다.'); await say('카엘', '…그 불꽃, 잠시 빌려 가겠다.'); r.face = -1; await say('견습생', '누, 누구세요? 사원은 화로지기 외에는 출입이…'); await say('카엘', '알고 있다. 나도 한때 이곳의 화로지기였으니까.');
  await say('', '그 말이 왜 나왔는지, 카엘은 모른다. 알고 있는 것은 그 한 줄뿐이다. 앞뒤가 없다.'); await heroWalk(al.x - 130, 80); await say('', '성화가 카엘 쪽으로 허리를 굽힌다. 오래 기다린 개처럼.'); await say('카엘', '…보지 마라.');
  Snd.sfx('quake'); for (let i = 0; i < 60; i++) { emit(al.x + rnd(-40, 40), al.y - 40 + rnd(-10, 50), 3, { cols: ICE, smin: 20, smax: 80, layer: 1 }); if (i % 8 === 0) shake(3); await frame(); } flash('#fffaf0', 1); Snd.sfx('bigboom'); f.k10stole = 1;
  for (let k = 0; k < 3; k++) emit(al.x, al.y - 40, 40, { cols: FIRE, ang: [Math.PI * 1.1, -Math.PI * 0.5, -0.1][k], spread: 0.15, smin: 250, smax: 500, lmax: 1.2, size: 8, grav: 0, layer: 1 }); await wait(1); await say('카엘', '…흩어졌나. 상관없다. 세 개의 불씨, 하나도 남김없이 얼려주지.'); await say('카엘', '견습생. 엘다에게 전해라. 「서리골의 밤을 기억하느냐」고.'); await say('', '돌아서는데, 바닥에 떨어진 것이 발에 밟힌다. 사원 문 옆 못에 걸려 있던, 낡은 화로지기 휘장이다. 누가 매일 닦은 것 같다.');
  await fadeTo(1, 1); await narrate(['카엘은 북쪽으로 돌아갔다. 심장이 시키는 대로, 불을 하나씩 껐다.', '그런데 뒤에서 불이 하나씩 다시 켜졌다. 숲에서, 광산에서, 눈벌에서.', '끄면 켜지고, 끄면 또 켜졌다. 그 견습생이었다.'], { col: '#c4e8ff' }); kPut('kpeak', -1); saveGame(); await fadeTo(0, 1);
}
const K10FIRE = (m, x, y, a, sp = 300, pw = 0.9) => eshot(x, y, a, sp, m, pw, 'fireball');
ENEMIES.k10rian = { name: '견습 화로지기 리안', sp: { hero: 'hero0' }, look: 'hero0', boss: 'k10rian', scale: 3, hp: 7200, atk: 56, def: 20, exp: 900, gold: 0, fire: 0.5, ice: 1.1, noLoot: 1 }; BOSS_EPI.k10rian = '끄면 또 켜지는 불';
ENEMIES.k10rian2 = Object.assign({}, ENEMIES.k10rian, { name: '화로지기 리안', boss: 'k10rian2', hp: 8600, atk: 60, def: 22, exp: 1200 }); BOSS_EPI.k10rian2 = '세 불씨를 쥔 사람';
BOSS.k10rian = {
  phases: [{ hp: 0.6, say: '리안: 아직이에요. 저, 아직 서 있어요!' }, { hp: 0.3, say: '리안: 몇 번이든 일어날 거예요. 그게 화로지기니까!' }], gap: 0.95, init(m) { m.face = 1; }, move: K5WALK,
  pats: m => (m.phase ? ['bolts', 'dash', 'rain', 'wall', 'rise'] : ['bolts', 'dash', 'wall']),
  async bolts(m) { for (let k = 0; k < 3 + m.phase; k++) { const x = m.x + m.w / 2, y = m.y + 30; Snd.sfx('bolt'); m.castAt = m.anim; m.castT = 0.2; K10FIRE(m, x, y, aimAt(x, y), 380); if (!await bwA(m, 0.32)) return; } await bwA(m, 0.7); },
  async dash(m) { const [a, b] = World.arena, d = Math.sign(heroCX() - m.x - m.w / 2) || 1, x1 = clamp(heroCX() + d * 120, a + 30, b - 30), x0 = m.x + m.w / 2; warn(Math.min(x0, x1), World.arenaFloor - 56, Math.abs(x1 - x0), 56, 0.6, null); if (!await bwA(m, 0.6)) return; Snd.sfx('dash'); for (let i = 0; i < 12; i++) { m.x += (x1 - m.w / 2 - m.x) * 0.3; emit(m.x + 12, m.y + 50, 4, { cols: FIRE, smin: 20, smax: 90, size: 5, lmax: 0.4, layer: 1 }); haz({ x: m.x - 8, y: m.y + 8, w: 40, h: 60, life: 0.06, atk: m.d.atk, pw: 1.1, kind: 'mag', draw: 'smash' }); if (!await bwA(m, 0.025)) return; } await bwA(m, 0.9); },
  async wall(m) { m.shake = 0.6; if (!await bwA(m, 0.6)) return; const c = m.x + m.w / 2, fy = World.arenaFloor; Snd.sfx('fire'); shockwave(c, fy, -1, m, 1.1, 330, 'firewave'); shockwave(c, fy, 1, m, 1.1, 330, 'firewave'); await bwA(m, 1.1); },
  async rain(m) { for (let i = 0; i < 9; i++) { icicle(i % 3 ? rnd(World.arena[0] + 20, World.arena[1] - 20) : heroCX(), m, 0.7, 1.1, 'firedrop'); if (!await bwA(m, 0.15)) return; } await bwA(m, 0.8); },
  async rise(m) { World.shout = { text: '리안이 손바닥에 작은 불을 모은다', t: 0 }; m.open = 2.4; for (let i = 0; i < 12; i++) { emit(m.x + m.w / 2 + m.face * 14, m.y + 34, 4, { cols: FIRE, ang: -Math.PI / 2, spread: 0.6, smin: 20, smax: 90, size: 5, lmax: 0.6, layer: 1 }); if (!await bwA(m, 0.12)) return; } const x = m.x + m.w / 2, y = m.y + 30; Snd.sfx('fire'); for (let i = 0; i < 10; i++) K10FIRE(m, x, y, i / 10 * Math.PI * 2, 220, 0.9); await bwA(m, 0.9); },
};
BOSS.k10rian2 = Object.assign({}, BOSS.k10rian, {
  phases: [{ hp: 0.66, say: '리안: 카엘! 들리죠? 안에 있죠!' }, { hp: 0.33, say: '심장의 목소리: 쏴라, 그릇이여. 왜 손이 떨리느냐.' }], pats: m => (m.phase ? ['plead', 'bolts', 'dash', 'rain', 'wall'] : ['bolts', 'plead', 'dash', 'wall']),
  async plead(m) { // he lowers his staff. Hold your fire, and the ice on your own arm cracks
    m.plead = 1; m.pleadHp = m.hp; Snd.sfx('heal'); World.shout = { text: '리안이 지팡이를 내렸다. 쏘지 않고 버텨 보자', t: 0 }; floatW(m.x + m.w / 2, m.y - 14, ['카엘, 저예요.', '스승님도 왔어요.', '안 쏠 거죠?'][(m.pn = (m.pn || 0) + 1) % 3], '#ffd08a', 20, 1);
    for (let i = 0; i < 22; i++) { emit(heroCX() + World.hero.face * 12, World.hero.y + 34, 2, { cols: i % 2 ? ICE : FIRE, smin: 20, smax: 80, size: 4, lmax: 0.5, layer: 1 }); if (!await bwA(m, 0.12)) return; if (m.pleadHp - m.hp > m.max * 0.004) break; } m.plead = 0;
    if (m.pleadHp - m.hp > m.max * 0.004) { floatW(m.x + m.w / 2, m.y - 14, '…괜찮아요. 다시 할게요.', '#ffa630', 20, 1); m.hp = Math.min(m.max, m.hp + m.max * 0.03); const x = m.x + m.w / 2, y = m.y + 30; for (let i = -2; i <= 2; i++) K10FIRE(m, x, y, aimAt(x, y) + i * 0.2, 320); await bwA(m, 0.8); return; }
    P.flags.k10hold = (P.flags.k10hold || 0) + 1; const s = stats(); P.hp = Math.min(s.hp, P.hp + s.hp * 0.15); Snd.sfx('melt'); flash('#ffe070', 0.4); emit(heroCX(), World.hero.y + 34, 30, { cols: ICE, smin: 60, smax: 220, size: 6, lmax: 0.7, grav: 300, layer: 1 }); floatW(heroCX(), World.hero.y - 14, '팔의 얼음이 갈라졌다', '#c4e8ff', 20, 1); m.hp = Math.max(1, m.hp - m.max * 0.08); m.groggy = 1.6; await bwA(m, 1.6);
  },
});
async function k10Rian1() {
  const f = P.flags; if (f.k10r1) return; const r = kE('k10r', 'rian', '리안', heroCX() - 330, World.hero.y + 64, 1); heroFace(-1); await npcWalk(r, heroCX() - 190, 80); await say('카엘', '세 불씨를 전부 모았군, 리안. …수고했다. 이제 내놓아라.'); await say('리안', '카엘…! 당신이 성화를 꺼뜨린 거잖아요. 북쪽 사람들까지 얼어 죽어 가는데!'); await say('카엘', '불이 있는 한 누군가는 또 불탄다. 나는 그걸 끝내려는 것뿐이다.'); kDrop(r);
  if (await battle(['k10rian'], { x: heroCX() - 190, arena: [10 * TS, 34 * TS], music: 'boss' }) !== 'win') return; f.k10r1 = 1; Snd.music('silence'); const q = kE('k10q', 'rian', '리안', clamp(heroCX() - 130, 11 * TS, 30 * TS), World.hero.y + 64, 1); heroFace(-1);
  await say('', '견습생이 쓰러진다. 끝났다. 카엘은 돌아선다.'); await say('', '등 뒤에서, 눈 밟는 소리가 난다. 견습생이 일어난다.'); await say('카엘', '…왜 일어나지.'); await say('리안', '스승님이요. 당신한테 하고 싶은 말이 있대요.');
  Snd.sfx('fire'); flash('#ffa630', 0.8); shake(8); await say('', '작은 불이 카엘의 손목에 닿는다. 얼음이 쩍 하고 갈라진다. 무릎이 꺾인 것은, 카엘 쪽이었다.'); await say('카엘', '…왜 마지막 한 발을 쏘지 않았지. 그럴 수 있었을 텐데.'); await say('', '그 말을 하면서, 카엘은 언젠가 다리 위에서 똑같은 것을 본 적이 있다고 생각했다. 어느 다리인지는 모른다.');
  await say('심장의 목소리', '그릇이 흔들리는구나. 돌아와라, 카엘. 너의 슬픔은 아직 다 타지 않았다.', { top: 1 }); await kGo('k10hall', -1); await say('', '눈을 뜨니 성채 안이다. 오른팔이 어깨까지 하얗게 얼어 있다.');
}
async function k10Rian2() {
  const f = P.flags; if (f.k10r2) return; heroFace(-1); const r = kE('k10r', 'rian', '리안', heroCX() - 210, World.hero.y + 64, 1), e = kE('k10e', 'elda', '엘다', heroCX() - 260, World.hero.y + 64, 1); await say('엘다', '카엘.'); await say('카엘', '…불씨를 내놓아라.'); await say('', '입이 움직였다. 카엘이 한 말이 아니다.'); await say('리안', '카엘, 저예요. 스승님도 같이 왔어요. 하고 싶은 말이 있다고 했잖아요.'); await say('심장의 목소리', '그릇은 듣지 않는다. 그 입으로는 이제 내가 말한다.', { top: 1 }); await say('카엘', '(…듣고 있어. 듣고 있다고. 누가, 좀.)'); kDrop(r, e);
  if (await battle(['k10rian2'], { x: heroCX() - 200, arena: [8 * TS, 32 * TS], music: 'boss' }) !== 'win') return; f.k10r2 = 1; Snd.music('silence'); const r2 = kE('k10r2', 'rian', '리안', heroCX() - 120, World.hero.y + 64, 1), e2 = kE('k10e2', 'elda', '엘다', heroCX() - 170, World.hero.y + 64, 1); heroFace(-1);
  await say('', '카엘이 자기 오른팔을 왼손으로 붙잡는다. 얼음 창이 리안의 이마 앞에서 멈춘다.'); await say('카엘', '쏴라. …이번엔, 끝까지.'); await say('리안', '싫어요.'); Snd.sfx('melt'); flash('#ffe070', 0.8); await say('', '리안이 얼어붙은 손을 두 손으로 감싼다. 손바닥만 한 불을, 작게, 오래.'); await npcWalk(e2, heroCX() - 60, 60); await say('엘다', '미안하다, 카엘.');
  await say('엘다', '그 밤의 불은 내 불이었다. 너를 곁에 두고도, 떠나보내고도, 15년 동안 이 한마디를 하지 못했다.'); await say('', '카엘은 이 사람이 누구인지 아직 다 기억하지 못한다. 그런데 눈물이 먼저 나왔다. 뺨에서 얼지 않았다.'); if (f.k10hold) await say('카엘', '…몇 번이나 쏘지 않았습니다. 왜 그랬는지, 이제 조금 알 것 같습니다.'); await say('카엘', '…기다렸습니다. 그 말을.'); await say('리안', '같이 가요, 카엘. 저 안에 있는 거, 끝내러.'); kDrop(r2, e2); await kFinish(10);
}
kChapter({ n: 10, title: '서리 교단의 주인', sub: '빈 자리에 냉기가 들어앉은 뒤.', lv: 28, map: 'kh10', face: -1, skip: () => { for (const k of ['k10out', 'k10stole', 'k10r1', 'k10r2']) P.flags[k] = 1; },
  intro: () => { kWear('robe2'); return narrate(['몇 해가 지났다. 서리 교단은 새 주인을 「카엘님」이라 불렀다.', '흰 가면은 그 뒤로 나타나지 않았다. 카엘은 그런 사람이 있었다는 것도 몰랐다.', '심장이 말했다. 하르벤의 성화를 꺼라.'], { col: '#c4e8ff' }); },
  line: () => { const f = P.flags; return f.k10r1 ? (k10Saw() === 3 ? '서쪽 성문 안으로 가자. 누가 왔다.' : `성채 안을 걸어 보자. (${k10Saw()}/3)`) : f.k10stole ? '눈벌 서쪽에서 견습생이 온다.' : f.k10out ? '사원으로 들어가자.' : '마을의 등불 다섯을 얼음으로 끄자. 45초가 지나면 다시 켜진다.'; } });

// ---- 11 ----
kFoe('k11knight', 'knight', { name: '얼음 해골병', hp: 1250, atk: 62, def: 26, exp: 130 }); kFoe('k11ghost', 'ghost', { name: '서리 망령', hp: 900, atk: 58, def: 14, exp: 120 });
MAPS.k11hall = { name: '얼음 성채 · 왕좌로 가는 길', theme: 'ice', bg: 'citadel', music: 'citadel', noDecor: 1, noSwarm: 1, lv: [31, 33], dark: () => 0.3, darkCol: '4,8,24',
  rows: level(110, 20, A => { A.fill(0, 0, 109, 1, '#'); A.ground(0, 20, 15); A.ground(21, 38, 12); A.ground(39, 58, 15); A.ground(59, 74, 11); A.ground(75, 109, 15); A.plat(12, 17, 12); A.plat(42, 47, 11); A.plat(52, 57, 13); A.plat(77, 81, 12); A.plat(86, 92, 11); A.fill(0, 0, 0, 19, '#'); A.fill(109, 0, 109, 19, '#'); A.on(3, 'L'); A.on(6, 'c'); A.on(16, 'k'); A.on(28, 'g'); A.on(34, 'k'); A.on(46, 'g'); A.on(50, 'k'); A.on(64, 'k'); A.on(70, 'g'); A.on(84, 'k'); A.on(90, 'k'); A.put(44, 10, 'C'); A.on(98, 'c'); A.on(104, 'S'); A.on(107, 'X'); }),
  mons: { k: 'k11knight', g: 'k11ghost' }, props: [['icecolumn', 9, 14], ['icecolumn', 30, 11], ['icecolumn', 68, 10], ['icecolumn', 100, 14]],
  legend: { 'L': kSp('L'), 'c': SAVE({ prop: 'campfire' }), 'C': CHEST('k11c1', 'hiether', 3), 'S': NPC('k11sir', 'priest', '시린', async () => k11Sirin(), { face: -1 }), 'X': OBJ(null, async () => (P.flags.k11sir ? k11Throne() : say('카엘', '…문 앞에 누가 서 있다.')), { r: 44, id: 'k11door' }) } };
MAPS.kthrone = { name: '서리의 왕좌', theme: 'throne', bg: 'throne', music: 'silence', noDecor: 1, noSwarm: 1, dark: () => 0.3, darkCol: '4,8,30', rows: kRows('throne', A => { A.put(5, 10, 'L'); A.put(31, 10, 'J'); A.put(12, 10, 'T'); }), props: MAPS.throne.props,
  legend: { 'L': kSp('L'), 'J': { e: { type: 'obj', id: 'k11heart', prop: 'altar', fire: () => !P.flags.k11won, fireY: 46, fireS: 2.2, light: 160, fireCols: () => ['#ffffff', '#cfeaff', '#7ab8f0', '#3a70c0', '#20408a'], talk: async () => {} } }, 'T': TRIG(() => k11Heart(), { w: 2, cond: () => !P.flags.k11won }) } };
MAPS.kinner = { name: '심장 안쪽 · 하얀 방', theme: 'ice', bg: 'throne', music: 'silence', noDecor: 1, noSwarm: 1, dark: () => 0.5 - 0.1 * k11Got(), darkCol: '212,206,222', rows: kWhiteRows(A => { A.on(122, 'L'); A.on(87, '4'); A.on(63, '3'); A.on(39, '2'); A.on(15, '1'); A.on(5, 'X'); }), props: kPillars,
  legend: { 'L': kSp('L'), '1': k11Lamp(1), '2': k11Lamp(2), '3': k11Lamp(3), '4': k11Lamp(4), 'X': OBJ(null, async () => (k11Got() === 4 ? k11Out() : say('', '문고리가 없는 문이다. …아직은.')), { r: 50, id: 'k11x' }) } };
const k11Got = () => [1, 2, 3, 4].filter(i => P.flags['k11m' + i]).length;
{ const ld = World.load; World.load = function () { const r = ld.apply(this, arguments); if (this.id === 'kinner') KDOORS.forEach(([a, b], i) => { if (!P.flags['k11m' + (i + 1)]) kShut(a, b, true); }); return r; }; }
function k11Lamp(n) { return { e: { type: 'obj', id: 'k11l' + n, prop: 'brazier', r: 44, light: 150, fire: () => !!P.flags['k11m' + n], fireY: 40, fireS: 1.3, talk: async () => { if (!P.flags['k11m' + n]) await k11Take(n); } } }; }
const K11 = { 4: ['스승님', '수프가 짰다. 스승님이 끓였다. 매일. 눈을 한 숟갈 넣어서.', '…그리고 어떤 날은, 봉투 앞에서 밤을 새우셨다. 다 알고 있었어. 말만, 듣고 싶었던 거야.'], 3: ['하르벤', '봉화 셋. 「저 애가 막았어!」 보리 아저씨가 공짜라고 소리쳤다.', '내 이름을 불러 준 사람들이 있었다. 휘장을 내려놓고 온 건, 나였어.'], 2: ['시린', '「금방 온다며.」', '…문 앞에 있겠다고 했다. 몇 해를. 나를 모르는 나를, 지키면서.'], 1: ['어머니', '「눈이 오면 불을 지펴라, 아가야. 밤은 길고 바람은 차단다.」', '「불은 데우고, 얼음은 지킨단다. 그러니 울지 말고, 일어나렴.」 …이게, 마지막 줄이었어.'] };
async function k11Take(n) {
  const f = P.flags, K = K11[n], es = await k6Shadow(K9[n].es.map(([l, nm, dx, fc]) => [l, nm, -dx, 1])); heroFace(-1); await say('', '하얗게 식은 화로다. 카엘이 오른손을 오므린다. 손바닥만 하게. 이번에는, 왜 그러는지 안다.'); await say('', K[1]); await say('카엘', K[2]); kDrop(...es);
  f['k11m' + n] = 1; const e = ev('k11l' + n); Snd.sfx('fire'); flash('#ffe070', 0.6); emit(e.x, e.y - 46, 36, { cols: FIRE, ang: -Math.PI / 2, spread: 0.7, smin: 40, smax: 180, size: 6, lmax: 0.9, layer: 1 }); toast(`돌아온 기억 — ${K[0]} (${k11Got()}/4)`, '#ffd08a'); kShut(...KDOORS[n - 1], false); Snd.sfx('melt'); kFull(); saveGame();
}
async function k11Sirin() { const f = P.flags; if (f.k11sir) return say('시린', '다녀오세요. 이번에도, 문 앞에 있을게요.'); await say('시린', '멈춰라. 이 너머는—'); await say('시린', '…카엘님? 왜 그 화로지기 곁에….'); await say('카엘', '시린. 비켜 다오.'); await say('시린', '…….'); await say('시린', '방금. 이름, 불렀어요?'); await say('카엘', '이름만 돌아왔다. 나머지는, 저 안에 있는 것 같다.'); await say('시린', '…목도리는요. 기억나요?'); await say('카엘', '아직. 돌아와서, 다시 물어봐 다오.'); await say('시린', '…금방 온다고 하지 마요. 그냥, 와요.'); f.k11sir = 1; saveGame(); }
async function k11Throne() { await kGo('kthrone'); }
{ const ra = rianAllyCheck; rianAllyCheck = function () { if (P.tale !== 1) return ra(); const want = P.flags.k11on && !P.flags.k11done && !P.flags.k11won && /^(k11hall|kthrone)$/.test(World.id), L = allies(), have = L.find(a => a.kind === 'rian'); if (want && !have && World.hero) { const h = World.hero; L.push({ kind: 'rian', look: 'hero0', x: h.x - 60, y: h.y, w: 22, h: 64, vx: 0, vy: 0, face: h.face, t: 0, anim: 0, life: 1e9, atkT: 1, wardT: 0, onGround: false }); } if (!want && have) World.allies = L.filter(a => a !== have); }; }
ENEMIES.k11heart = Object.assign({}, ENEMIES.heart, { name: '겨울의 심장', boss: 'k11heart', hp: 12500, atk: 66, def: 24, noLoot: 1 }); BOSS_EPI.k11heart = '빈 그릇을 기다리는 것';
BOSS.k11heart = Object.assign({}, BOSS.heart, { phases: [{ hp: 0.5, say: '겨울의 심장: 돌아왔구나, 그릇이여. 비어 있는 채로 있어라. 그 편이 덜 아프다.', pal: 'heart2' }] });
ENEMIES.k11heart2 = Object.assign({}, ENEMIES.k11heart, { boss: 'k11heart2', hp: 20000, atk: 70 }); BOSS_EPI.k11heart2 = '천 년 묵은 겨울';
BOSS.k11heart2 = Object.assign({}, BOSS.heart, { phases: [{ hp: 0.66, say: '겨울의 심장: 어째서 그릇 안에… 불이…!', pal: 'heart2' }, { hp: 0.33, say: '겨울의 심장: 불과 얼음이… 나란히…! 그런 것은 천 년 전에 끝났을 텐데!' }] });
async function k11Heart() {
  const f = P.flags, hrt = ev('k11heart'); if (f.k11won) return; heroFace(1); if (f.k11inner) return k11Second();
  await heroWalk(hrt.x - 330, 100); await say('겨울의 심장', '돌아왔구나, 그릇이여. 불씨까지 손수 데리고서.', { top: 1 }); await say('카엘', '그릇은 깨졌다. 네게 줄 슬픔은 더 없다.'); await say('리안', '가요, 카엘!');
  if (await battle(['k11heart'], { x: hrt.x - 40, arena: [11 * TS, 34 * TS], music: 'final' }) !== 'win') return; Snd.music('silence'); await say('', '심장에 금이 간다. 그 틈으로, 하얀 빛이 카엘의 오른팔을 붙잡는다.'); await say('겨울의 심장', '비어 있는 그릇은, 언제든 다시 채울 수 있다.', { top: 1 }); await say('리안', '카엘!!'); Snd.sfx('warp'); flash('#fffaf0', 1);
  await fadeTo(1, 0.8); f.k11in = 1; kPut('kinner', -1); saveGame(); await fadeTo(0, 1.2); await say('', '창문이 없다. 밤도 없다. 이 방을, 카엘은 안다.'); await say('카엘', '…여기서, 넷을 내려놓았지.'); await say('카엘', '다시 가져가겠다. 전부.');
}
async function k11Out() {
  const f = P.flags; heroFace(-1); Snd.sfx('fire'); for (let i = 0; i < 50; i++) { emit(heroCX() - 14, World.hero.y + 34, 3, { cols: FIRE, ang: -Math.PI / 2, spread: 0.4, smin: 20, smax: 90, size: 5, lmax: 0.7, layer: 1 }); await frame(); } await say('', '카엘의 손바닥에 불이 앉아 있다. 꺼졌던 불이다. 작다. 그래도, 안 꺼진다.'); await say('카엘', '…제일 추운 밤에 사람을 살리는 건.'); await say('', '문고리가 없던 문에, 손바닥을 댄다. 문이 녹는다.'); f.k11inner = 1; f.k11fire = 1; await kGo('kthrone'); await k11Second();
}
async function k11Second() {
  const f = P.flags, hrt = ev('k11heart'); heroFace(1); if (!f.k11sec) { f.k11sec = 1; await say('리안', '카엘! 갑자기 멈춰 서서… 어, 그 손에.'); await say('카엘', '늦어서 미안하다. 데우는 법을, 기억해 내느라.'); await say('', '이제 카엘의 얼음이 닿은 자리에, 작은 불이 뒤따라 핀다.'); }
  await heroWalk(hrt.x - 330, 120); if (await battle(['k11heart2'], { x: hrt.x - 40, arena: [11 * TS, 34 * TS], music: 'final' }) !== 'win') return; f.k11won = 1; rianAllyCheck(); await k11End();
}
{ // his own small fire follows the ice
  const dm = dmgMon; dmgMon = function (m, o) { const h0 = m && m.hp, r = dm.apply(this, arguments); if (isTale1() && P.flags.k11fire && o.el === 'ice' && !o.echo && m && m.alive && h0 - m.hp > 0) { const d = Math.max(6, Math.round((h0 - m.hp) * 0.35)); setTimeoutW(0.14, () => { if (!m.alive) return; emit(m.x + m.w / 2 + rnd(-20, 20), m.y + m.h * 0.5, 8, { cols: FIRE, ang: -Math.PI / 2, spread: 0.8, smin: 30, smax: 130, size: 5, lmax: 0.5, layer: 1 }); dm(m, { fixed: d, el: 'fire', echo: 1 }); }); } return r; };
}
const KAEL1_CLEAR = 'ember_heir_kael1_clear', kael1Cleared = () => { try { return !!localStorage.getItem(KAEL1_CLEAR); } catch (e) { return false; } };
async function k11End() {
  const f = P.flags, H = World.hero; H.x = clamp(H.x, 10 * TS, 24 * TS); Snd.sfx('bigboom'); flash('#fffaf0', 1); shake(14); Snd.music('silence'); await say('겨울의 심장', '…불꽃이여… 그리고 배신한 그릇이여… 너희는… 언제나… 잠깐… 타오를 뿐….', { top: 1 }); await wait(0.6);
  const r = kE('k11r', 'rian', '리안', heroCX() - 60, H.y + 64, 1); await say('리안', '…끝났어요? 끝났죠? 카엘?'); await say('', '카엘이 멈춰 서 있다. 심장이 부서진 자리에서, 하얀 불빛 넷이 떠오른다. 그리고 다섯째가.'); flash('#fffaf0', 0.8); Snd.sfx('warp');
  await narrate(['물 묻은 담요를 안고 뛰던 산파. 그 안에서 웃던 아기.', '재를 밟고 선 흰 옷자락. 두루마리 위에 올려놓던 발.', '하얀 방. 「이 아이가 아니었군.」 틀린 열쇠를 내려놓는 소리.', '다섯째 불빛은 기억이 아니었다. 답이었다.'], { col: '#fffaf0' });
  await say('카엘', '…심장이 아니었다.'); await say('리안', '네?'); await say('카엘', '심장은 그 밤에 땅 밑에 있었다. 두루마리를 쓴 손이 따로 있어. 스승님께 명령을 보낸 것도, 재 속을 뒤진 것도, 나를 이 성채로 부른 것도… 전부, 한 사람이다.');
  await say('카엘', '화로지기회의 문장으로 불을 지르고, 서리 교단의 옷을 입고 재를 뒤졌다. 둘 다, 그 사람 것이었던 거야.'); await say('리안', '그 사람이, 누군데요?'); await say('카엘', '…얼굴을 모른다. 흰 가면을 쓰고 있었다.'); await say('', '박수 소리가 난다. 천천히, 세 번.');
  Snd.music('citadel'); const m = kE('k11m', 'whitemask', '흰 가면', heroCX() + 190, H.y + 64, -1); emit(m.x, m.y - 40, 30, { cols: ICE, smin: 30, smax: 140, size: 5, lmax: 0.8, layer: 1 }); heroFace(1); await say('흰 가면', '기억을 되찾은 그릇은 처음 본다. 역시, 버리기엔 아까웠어.'); await say('카엘', '리안. 내 뒤로 와라.'); await say('', '흰 가면은 카엘을 보지 않는다. 허리를 굽혀, 부서진 심장 조각을 하나 줍는다. 떨어뜨린 단추를 줍듯이.');
  await say('카엘', '「눈과 불이 함께 내리는 밤, 서리골에서 한 아이가 난다.」 그렇게 읽어 줬지. 책에는 「일어난다」라고 적혀 있었다. 네가 틀린 거다.'); await say('흰 가면', '…그래. 한 글자였다. 태어나는 아이가 아니라, 일어나는 아이. 쓰러져도, 또 일어나는.'); await say('', '가면이 천천히 고개를 돌린다. 카엘의 어깨 너머로. 몇 번을 쓰러져도 다시 일어서던, 그 견습생에게로.');
  Snd.music('silence'); await wait(1); await say('흰 가면', '너였구나.'); await say('리안', '…저요?'); Snd.sfx('ishot'); for (let i = 0; i < 24; i++) { emit(lerp(m.x, r.x, i / 24), m.y - 44, 3, { cols: ICE, smin: 20, smax: 80, layer: 1 }); await frame(); } Snd.sfx('fire'); flash('#ffa630', 0.7); await say('', '카엘의 손바닥에서 작은 불이 타오른다. 얼음이 그 앞에서 벽이 된다. 불과 얼음이, 나란히.'); await say('카엘', '이번에는 내가 막는다.');
  await say('흰 가면', '서두르지 않는다. 천 년을 기다렸으니.'); for (let i = 0; i < 30; i++) { emit(m.x, m.y - 40, 4, { cols: ['#fffaf0', '#d4cede', '#c4e8ff'], smin: 30, smax: 160, size: 5, lmax: 0.9, layer: 1 }); await frame(); } kDrop(m); await say('', '왕좌는 비어 있다. 심장 조각이 하나, 모자란다.'); await say('리안', '카엘. 방금 그 사람이 저한테….'); await say('카엘', '돌아가자. 시린에게 목도리 이야기를 해 줘야 한다. 스승님께는, 수프 이야기를.'); await say('카엘', '그리고 너에게는… 어느 밤에 태어난 아기 이야기를.');
  await kFinish(11); try { localStorage.setItem(KAEL1_CLEAR, '1'); } catch (e) { } await fadeTo(1, 1.5); Snd.music('ending'); await narrate(['카엘 1편 「서리골의 아이」 — 끝.', '그 밤에 태어난 아기는, 자기가 태어난 밤의 이야기를 아직 모른다.', '리안 2편 「그 밤에 태어난 아이」가 열렸다.'], { embers: 1 }); Snd.music('title'); World.hero = null; World.allies = []; Game.stack = [TitleMode]; TitleMode.enter(); TitleMode.i = 0; FX.fade = FX.fadeTarget = 0;
}
kChapter({ n: 11, title: '왕좌', sub: '내려놓은 것을, 전부 되찾으러.', lv: 32, map: 'k11hall', intro: () => { kWear('frostheart'); return narrate(['얼음이 갈라진 손을, 리안이 놓지 않았다.', '「왕좌까지 같이 가요.」 카엘은 대답하는 데 오래 걸렸다. 같이 가자는 말을, 오랜만에 들어서.'], { col: '#ffe0b0' }); },
  line: () => { const f = P.flags; return f.k11inner ? '리안과 함께 겨울의 심장을 끝내자.' : f.k11in ? (k11Got() === 4 ? '서쪽 끝의 문으로 가자.' : `하얀 방의 식은 화로를 다시 켜자. (${k11Got()}/4)`) : f.k11sir ? '왕좌로 들어가자.' : '리안과 함께 왕좌로 가자.'; } });
// ---- the title: part two of Rian's story has opened (row in 12_main.js) ----
const RIAN2 = '리안 2편';
async function rian2Teaser() { FX.fade = FX.fadeTarget = 0; await narrate(['성화 천 년, 봄.', '눈이 그친 서리골에서, 한 아이가 자기가 태어난 집터를 찾아간다.', '리안 2편 「그 밤에 태어난 아이」', '이 이야기는 지금 만드는 중이다.'], { embers: 1 }); Game.stack = [TitleMode]; TitleMode.enter(); TitleMode.ready = true; }
Object.assign(window.__k1, { cleared: kael1Cleared, end11: () => runScript(k11End) });
