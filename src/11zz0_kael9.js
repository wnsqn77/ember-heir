// ===================== KAEL, PART 1, CHAPTER 9 「하얀 방」 =====================
HORDE_OFF.push('kwhite'); BIGP_OFF.push('kwhite');
const KDOORS = [[27, 28], [51, 52], [75, 76], [99, 100]]; // between the five rooms
const kWhiteRows = put => level(128, 16, A => { A.fill(0, 0, 127, 2, '#'); A.ground(0, 127, 12); A.fill(0, 0, 1, 15, '#'); A.fill(126, 0, 127, 15, '#'); for (const x of [15, 39, 63, 87]) { A.plat(x - 6, x - 3, 9); A.plat(x + 4, x + 7, 9); } put(A); });
const kPillars = [6, 22, 32, 46, 56, 70, 80, 94, 104, 120].map(x => ['icecolumn', x, 11]);
function kShut(x0, x1, on) { for (let x = x0; x <= x1; x++) for (let y = 3; y < 12; y++) World.grid[y][x] = on ? 'I' : '.'; if (!on) for (let k = 0; k < 30; k++) emit(rnd(x0, x1 + 1) * TS, rnd(3, 12) * TS, 1, { cols: ICE, smin: 20, smax: 120, size: 5, lmax: 0.8, grav: 300, layer: 1 }); }
const k9Got = () => [1, 2, 3, 4].filter(i => P.flags['k9m' + i]).length;
MAPS.kwhite = {
  name: '하얀 방', theme: 'ice', bg: 'throne', music: 'silence', noDecor: 1, noSwarm: 1, lv: [24, 26], dark: () => 0.16 + 0.05 * k9Got(), darkCol: '212,206,222',
  rows: kWhiteRows(A => { A.on(4, 'L'); A.on(7, 'c'); A.on(15, '1'); A.on(39, '2'); A.on(63, '3'); A.on(87, '4'); A.on(107, 'B'); }), props: kPillars,
  legend: { 'L': kSp('L'), 'c': SAVE({ prop: 'campfire', msg: '하얀 방에서 하나뿐인 불이다. 다가가자 HP와 MP가 회복되고, 여정이 기록되었다.' }), '1': k9Lamp(1), '2': k9Lamp(2), '3': k9Lamp(3), '4': k9Lamp(4), 'B': TRIG(() => k9Boss(), { w: 3, cond: () => !P.flags.k9won }) },
};
{ const ld = World.load; World.load = function () { const r = ld.apply(this, arguments); if (this.id === 'kwhite') KDOORS.forEach(([a, b], i) => { if (!P.flags['k9m' + (i + 1)]) kShut(a, b, true); }); return r; }; }
function k9Lamp(n) { return { e: { type: 'obj', id: 'k9l' + n, prop: 'brazier', r: 44, light: 130, fire: () => !P.flags['k9m' + n], fireY: 40, fireS: 1.3, talk: async () => (P.flags['k9m' + n] ? say('', ['하얗게 식은 화로다. 여기에 뭐가 있었는지 모르겠다.', '하얗게 식은 화로다.'][n > 2 ? 1 : 0]) : k9Take(n)) } }; }
const K9 = { // what each lamp holds: [who stands there, the line, what is left where it was]
  1: { es: [['g_mother', '어머니', 80, -1]], see: ['「눈이 오면 불을 지펴라, 아가야. 밤은 길고 바람은 차단다.」', '카엘이 아는 유일한 노래다.'], who: '어머니', ask: '그 노래가 아프지 않나? 끝까지 듣지 못한 노래가.', gone: '눈이 오면… 눈이 오면, 뭐였더라.' },
  2: { es: [['g_kid', '어린 시린', 80, -1]], see: ['「금방 온다며.」 목도리를 두 번 감은 여자아이가 손을 내민다.', '문밖에서 누가 기다린다고 했다.'], who: '시린', ask: '기다리는 사람이 있으면, 돌아가야 하지. 돌아갈 데가 있으면, 구할 수 없다.', gone: '…누가, 기다린다고 했는데.' },
  3: { es: [['g_man', '사람들', 70, -1], ['g_elda', '젊은 화로지기', 120, -1]], see: ['봉화 셋이 나란히 타는 평원. 사람들이 카엘의 이름을 부른다.', '「혼자 아니에요. 불이 셋이나 있잖아요.」'], who: '하르벤', ask: '이름을 불러 주던 사람들은, 지금 어디에 있지?', gone: '이름. …내 이름은, 카엘. 그건 있다. 누가 불러 줬더라.' },
  4: { es: [['g_elda', '스승님', 80, -1]], see: ['짜고, 덜 익고, 뼈가 너무 큰 수프. 그 옆에 깨끗한 눈이 한 숟갈.', '다리 위에서, 이길 수 있던 불이 꺼진다. 「두 번은, 못 한다.」'], who: '스승님', ask: '마지막이다. 이것만 내려놓으면, 그 밤도 없다.', gone: '수프가, 짰다. …누가 끓였지?' },
};
async function k9Take(n) {
  const f = P.flags, K = K9[n], es = await k6Shadow(K.es); heroFace(1); for (const l of K.see) await say('', l); await say('흰 가면', K.ask, { top: 1 });
  for (let tries = 0; ; tries++) {
    const c = await choose(['내려놓는다', '쥐고 있는다']); if (c === 0) break; f.k9r = (f.k9r || 0) + 1; kDrop(...es); await say('카엘', n === 4 ? '…싫어. 이건, 싫어요.' : '…이건 안 줘요.');
    if (tries >= 1) { await say('흰 가면', '그럼 내가 덜어 주마.', { top: 1 }); break; }
    await say('', '벽에서 하얀 손들이 뻗어 나온다.'); const e = ev('k9l' + n), list = [-1, 1, -1].map((d, i) => { const x = clamp(e.x + d * (150 + i * 60), (n === 1 ? 3 : KDOORS[n - 2][1] + 2) * TS, (KDOORS[n - 1][0] - 1) * TS); return spawnMon('k9hand', x, 11 * TS, { respawn: false, angry: 30, spawnT: 0.6, inFight: 1 }); }); if (await fight(list, { music: 'battle' }) !== 'win') return; Snd.music('silence');
    await say('흰 가면', '쥐고 있어도 문은 열리지 않는다. 내려놓을 때까지, 몇 번이든.', { top: 1 });
  }
  kDrop(...es); f['k9m' + n] = 1; Snd.sfx('ice'); flash('#fffaf0', 0.9); const e = ev('k9l' + n); for (let i = 0; i < 30; i++) { emit(e.x, e.y - 46, 4, { cols: ['#fffaf0', '#ffe070', '#d4cede'], ang: -Math.PI / 2, spread: 0.5, smin: 30, smax: 140, size: 5, lmax: 1, layer: 1 }); await frame(); }
  const lost = k9Seal(n); if (lost.length) toast(`불이 꺼졌다 — ${lost.map(id => SKILLS[id].name).slice(0, 3).join(', ')}${lost.length > 3 ? ` 외 ${lost.length - 3}` : ''}`, '#d4cede'); await say('카엘', K.gone); kShut(...KDOORS[n - 1], false); Snd.sfx('melt'); saveGame();
}
// the fire goes out a quarter at a time; firebolt is the last one left
function k9Seal(n) {
  P.k9bag = P.k9bag || []; const ids = Object.keys(P.skills).filter(id => P.skills[id] > 0 && id !== 'firebolt'), take = ids.slice(0, Math.ceil(ids.length / (5 - n))), g = {}; for (const id of take) { g[id] = P.skills[id]; delete P.skills[id]; } P.k9bag.push(g); return take;
}
ENEMIES.k9hand = { name: '하얀 손', sp: { key: 'pl_m_frostghost', fps: 8, scale: 1, mode: 'pale' }, look: 'cultist', ai: 'fly', ghost: 1, hp: 420, atk: 42, def: 12, spd: 80, exp: 40, gold: 0, fire: 1.2, drop: [], aggro: 500 };
ENEMIES.k9eraser = { name: '기억을 지우는 자', sp: Object.assign(newLookSp(['archwarden', F4, 2, 5], [80, 118], 1), { mode: 'pale' }), look: 'cultist', boss: 'k9eraser', scale: 2, hp: 3700, atk: 42, def: 15, exp: 1100, gold: 0, fire: 1.1, noLoot: 1 }; BOSS_EPI.k9eraser = '이름 없는 하얀 것';
const K9BACK = ['「눈이 오면 불을 지펴라, 아가야…」', '「금방 온다며!」', '「카엘! 화로지기 카엘!」', '「작게, 오래. 알아요.」'];
BOSS.k9eraser = {
  phases: [{ hp: 0.6, say: '기억을 지우는 자: ……….' }, { hp: 0.3, say: '하얀 것이 처음으로 소리를 낸다. 아이 울음소리다.' }], gap: 0.95, init(m) { m.face = -1; }, move: K5WALK,
  pats: m => (m.spilt ? (m.phase ? ['sweep', 'half', 'hands', 'spill'] : ['sweep', 'half', 'spill']) : ['spill']),
  async spill(m) { // the lamps in its chest leak: take the lights in and a memory comes back
    m.spilt = 1; m.shake = 0.6; Snd.sfx('warp'); if (!await bwA(m, 0.6)) return; if (!m.saidS) { m.saidS = 1; World.shout = { text: '빼앗긴 불빛이 새어 나온다. 셋을 모두 거두자', t: 0 }; }
    kOrbs(m, 3, ['#fffaf0', '#ffe070', '#ffa630', '#bf9058'], { secs: 12, all: b => { b.groggy = BOSS_T.groggy; const i = P.k9bag ? P.k9back || 0 : 9, g = P.k9bag && P.k9bag[i]; if (g) { P.k9back = i + 1; Object.assign(P.skills, g); } World.shout = { text: K9BACK[i % 4] || K9BACK[3], t: 0 }; Snd.sfx('learn'); flash('#ffe070', 0.5); } });
    const x = m.x + m.w / 2, y = m.y + m.h * 0.4; for (let i = 0; i < 12; i++) eshot(x, y, i / 12 * Math.PI * 2, 170, m, 0.8); await bwA(m, 1);
  },
  async sweep(m) { const [a, b] = World.arena, n = 6, w = (b - a) / n, d = Math.random() < 0.5 ? 1 : -1, gap = 1 + Math.floor(Math.random() * 4); for (let k = 0; k < n; k++) { const i = d > 0 ? k : n - 1 - k; if (i === gap) continue; const x = a + w * i; warn(x, World.arenaFloor - 200, w, 200, 0.75, () => { if (!m.alive) return; Snd.sfx('ice'); haz({ x, y: World.arenaFloor - 200, w, h: 200, life: 0.25, atk: m.d.atk, pw: 1.1, kind: 'mag', draw: 'frostfloor' }); }); if (!await bwA(m, 0.22)) return; } await bwA(m, 1.4); },
  async half(m) { const [a, b] = World.arena, c = (a + b) / 2, first = heroCX() < c ? 0 : 1; for (let k = 0; k < 2; k++) { const L = (first + k) % 2 === 0; warn(L ? a : c, World.arenaFloor - 70, c - a, 70, 1.0, () => { if (!m.alive) return; Snd.sfx('bigboom'); shake(6); haz({ x: L ? a : c, y: World.arenaFloor - 70, w: c - a, h: 70, life: 0.35, atk: m.d.atk, pw: 1.3, kind: 'mag', draw: 'frostfloor' }); }); if (!await bwA(m, 1.25)) return; } await bwA(m, 0.6); },
  async hands(m) { for (let i = 0; i < 5; i++) { spike(clamp(heroCX() + (i % 2 ? 60 : -10), World.arena[0] + 30, World.arena[1] - 30), 54, 90, 0.75, m, 1.1, 'ice'); if (!await bwA(m, 0.3)) return; } await bwA(m, 0.9); },
};
kChapter({ n: 9, title: '하얀 방', sub: '하나씩, 내려놓는 방.', lv: 25, map: 'kwhite',
  skip: () => { k9Freeze(); P.flags.k9took = 1; for (const i of [1, 2, 3, 4]) P.flags['k9m' + i] = 1; },
  intro: () => narrate(['하얀 방에는 창문이 없었다. 밤도 없었다.', '며칠이 지났는지 세려고 벽에 줄을 그었다. 아침이면 줄이 지워져 있었다.'], { col: '#fffaf0' }),
  line: () => (P.flags.k9won ? '…' : k9Got() === 4 ? '마지막 문 안쪽으로 가자.' : `방마다 화로가 하나씩 타고 있다. (${k9Got()}/4)`), begin: async () => { await say('흰 가면', '화로가 넷 있다. 네가 쥐고 있는 것들이지. 무거우면, 내려놓아라.', { top: 1 }); await say('카엘', '…내려놓으면, 안 아파요?'); await say('흰 가면', '아무것도 안 아프다.', { top: 1 }); } });
async function k9Boss() {
  const f = P.flags; if (f.k9won) return; heroFace(1); await say('', '마지막 방에 키 큰 하얀 것이 서 있다. 가슴에 화로 네 개의 불빛이 갇혀 있다. 방금까지, 카엘의 것이던 빛이다.'); await say('카엘', '…그거.'); await say('카엘', '뭔지 모르겠는데. 내 거야. 돌려줘.');
  P.k9back = 0; const r = await battle(['k9eraser'], { x: 119 * TS, arena: [103 * TS, 125 * TS], music: 'boss' });
  if (r !== 'win') { if (P.k9back) for (const g of P.k9bag.slice(0, P.k9back)) for (const id in g) delete P.skills[id]; P.k9back = 0; return; } f.k9won = 1; Snd.music('silence');
  await say('', '하얀 것이 부서진다. 갇혀 있던 불빛 넷이 방 안에 떠오른다. 손을 뻗으면 닿을 곳이다.'); await say('카엘', '이겼다. …그런데.'); await say('카엘', '…왜, 싸우고 있었지?'); await wait(1);
  const m = kE('k9m0', 'whitemask', '흰 가면', 123 * TS, World.hero.y + 64, -1); await npcWalk(m, heroCX() + 100, 60); heroFace(1); await say('', '흰 가면이 떠 있는 불빛들을 하나씩 손으로 쥐어 끈다. 카엘은 그것을 본다. 말리지 않는다. 말려야 한다는 것을, 모른다.');
  await say('흰 가면', '자, 아이야. 성화 구백팔십오 년의 아이. 일어나 보아라. 겨울을 끝낼 불을 보여 다오.'); await say('', '카엘이 손바닥을 편다. 아무것도 나오지 않는다. 하얗고 차가운 김만, 손가락 사이로 새어 나온다.'); Snd.sfx('ice'); for (let i = 0; i < 30; i++) { emit(heroCX() + World.hero.face * 14, World.hero.y + 34, 3, { cols: ICE, smin: 10, smax: 60, size: 5, lmax: 0.9, layer: 1 }); await frame(); }
  await say('흰 가면', '……….'); await say('흰 가면', '이 아이가 아니었군.'); await say('', '그 말에는 실망도 없었다. 틀린 열쇠를 내려놓는 소리 같았다.'); await say('흰 가면', '…버리기엔 아깝지. 이만큼 슬픈 그릇은 드무니. 심장에게 데려가라.'); kDrop(m); await fadeTo(1, 1);
  f.k9took = 1; await narrate(['얼음 왕좌 뒤에서, 무언가가 숨을 쉬고 있었다.', '그것은 카엘의 가슴이 비어 있는 것을 보고, 그 자리에 들어와 앉았다.', '불이 있던 자리에 냉기가 찼다. 손끝에서 서리가 피었다.', '「불이 있는 한, 누군가는 또 불탄다.」 카엘은 그 말이 자기 생각인 줄 알았다.'], { col: '#c4e8ff' }); await fadeTo(0, 1); /* the window is not seen over the black */ await say('', '냉기가 네 갈래로 몸을 흐른다. 어느 쪽이 가장 익숙한가?'); const i = await choose(['서리창 — 멀리서 꿰뚫는다', '빙결 — 얼리고 깨뜨린다', '서리 걸음 — 파고들어 베고 빠진다', '얼음 갑옷 — 막고 되돌려 준다'], {}); flash('#c4e8ff', 0.6); k9Freeze(KTREES[i] || 'KF'); Snd.sfx('ice'); Snd.sfx('learn'); await wait(0.6); await say('', `카엘의 불꽃 기술이 모두 얼음 기술로 바뀌었다. 지금까지 쌓은 스킬 포인트는 「${BRANCH_NAME[KTREES[i] || 'KF']}」에 들어갔다. 다음 포인트부터는 [${keyName('menu')}] 스킬 트리에서 어느 갈래에든 넣을 수 있다.`); await kFinish(9);
}
// fire to ice: every point he had goes into the ice tree, what does not fit stays in the hand
function k9Freeze(pick) {
  if (P.hero === 'kael') return; let n = 0; for (const g of [P.skills, ...(P.k9bag || []).slice(P.k9back || 0)]) for (const id in g) if (SKILLS[id]) n += g[id];
  Object.assign(P, { hero: 'kael', cls: 'icemage', path: 'K', young: 0, skills: {}, locked: {} }); delete P.k9bag; delete P.k9back; if (P.keys) for (const k in P.keys) if (P.keys[k] && !skillRank(P.keys[k])) P.keys[k] = null;
  const left = P.sp; P.sp = n; kaelFill(pick); P.sp += left; const sp = P.sp; awakenCheck(); P.sp = sp; kWear('kaelstaff'); kWear('frostring'); for (const k in charCache) if (k.startsWith('hero')) delete charCache[k]; kFull();
}
Object.assign(window.__k1, { freeze: k9Freeze });
