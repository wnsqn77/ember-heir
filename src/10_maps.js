// ===================== MAPS (side view) =====================
// rows: '#' ground, '=' one-way platform, 'H' ladder, '^' spikes, '~' liquid, 'I' meltable ice, '.' air,
// '<' / '>' spawn points L / R, lowercase letters = monsters (m.mons), other characters = legend entities.
const NPC = (id, look, name, talk, o = {}) => ({ e: Object.assign({ type: 'npc', id, look, name, talk, wander: o.w || 0 }, o) });
const DOOR = (to, sp, o = {}) => ({ e: Object.assign({ type: 'door', to: [to, sp] }, o) });
const SIGN = text => ({ e: { type: 'sign', text } });
const CHEST = (id, item, n = 1) => ({ e: item === 'gold' ? { type: 'chest', id, gold: n } : { type: 'chest', id, item, n } });
const SAVE = (o = {}) => ({ e: Object.assign({ type: 'save' }, o) });
const SP = id => ({ e: { type: 'sp', id } });
const OBJ = (prop, talk, o = {}) => ({ e: Object.assign({ type: 'obj', prop, talk }, o) });
const TRIG = (fn, o = {}) => ({ e: Object.assign({ type: 'trig', fn }, o) });
// a flame drawn on an entity (altars, braziers)
function drawFlame(x, y, s, cols = FIRE) {
  const t = gameTime;
  const fl = (dx, w, h, c) => { const hh = h * (0.9 + Math.sin(t * 9 + dx) * 0.1) * s; ctx.fillStyle = c; ctx.fillRect(Math.round(x + dx * s - w * s / 2), Math.round(y - hh), Math.round(w * s), Math.round(hh)); };
  fl(0, 10, 14, cols[4]); fl(-3, 4, 10, cols[3]); fl(3, 4, 11, cols[3]); fl(0, 6, 11, cols[2]); fl(0, 3, 7, cols[1]); fl(0, 2, 4, cols[0]);
}
// entities can carry fire: e.fire = () => bool ; drawn after props via hook in drawProp pass
const _ents = () => World.ents;
function entFlames(cx, cy) {
  for (const e of _ents()) if (e.fire && e.fire() && World.vis(e)) {
    drawFlame(e.x - cx, e.y - (e.fireY || 40) - cy, e.fireS || 1.2, e.fireCols ? e.fireCols() : FIRE);
    if (Math.random() < 0.3) emit(e.x + rnd(-6, 6), e.y - (e.fireY || 40) - 12, 1, { ang: -Math.PI / 2, spread: 0.3, smin: 20, smax: 60, lmax: 0.6, size: 4, layer: 1 });
  }
}

// ======================= ELDA'S HOME =======================
MAPS.home = {
  name: '엘다의 집', music: 'village', theme: 'room', bg: 'room', safe: 1,
  rows: [
    '####################',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#..................#',
    '#.D....B..s...E..b.#',
    '#..................#',
    '####################'],
  props: [['gwindow', 4, 4], ['gwindow', 14, 4], ['fireplace', 9, 7], ['table', 12, 7], ['shelf', 7, 7], ['bed', 17, 7]],
  legend: {
    'D': DOOR('village', 'home'),
    'B': OBJ(null, async () => { await say('', '『화로지기 연대기』 — "성화가 꺼지는 날, 잿빛 겨울이 돌아오리라. 그러나 불씨는 결코 홀로 꺼지지 않으니…"'); await say('', '책 사이에 빛바랜 그림이 끼워져 있다. 젊은 엘다와 푸른 머리 소년이 함께 웃고 있다. 뒷면에 「카엘, 열두 살 생일」이라고 적혀 있다.'); }),
    's': SP('start'),
    'E': NPC('elda', 'elda', '엘다', async () => say('엘다', '사원은 마을 한가운데에 있단다. 긴장하지 말거라. 성화는 겁먹은 불꽃도 따뜻하게 안아주니까.'), { cond: () => !P.flags.stolen, face: -1 }),
    'b': OBJ(null, async () => { await say('', '리안의 침대다. 잠시 누워 쉴까?'); if (await choose(['쉰다', '그만둔다'], { cancel: 1 }) === 0) { await fadeTo(1, 3); const s = stats(); P.hp = s.hp; P.mp = s.mp; Snd.sfx('heal'); await wait(0.5); await fadeTo(0, 3); await say('', 'HP와 MP가 모두 회복되었다.'); } }),
  },
};

// ======================= VILLAGE =======================
const villageNPCs = {
  'T': NPC('tom', 'tom', '톰', async () => {
    if (!P.flags.stolen) await say('톰', '오늘 의식 잘 치러라, 리안! 끝나면 축하해 줄게. …음료수로.');
    else if (!P.flags.ember1) await say('톰', '동쪽 평원엔 들개랑 거미가 나와. 평원을 쭉 지나면 속삭임 숲이다. 힘들면 여관에서 쉬고 가!');
    else if (!P.flags.ending) await say('톰', '그 작은 불꽃이 불씨의 정령이라고? 와… 곁에 있으니 손이 따뜻해지네.');
    else await say('톰', '성화가 다시 타오르니 보초 서는 것도 즐겁구만! 화로지기님, 오늘도 수고하십니다! 하하.');
  }, { face: -1 }),
  'M': NPC('mina', 'mina', '미나', async () => {
    if (!P.flags.stolen) { await say('미나', '리안 오빠! 오늘 의식 날이지? 성공하면 불꽃으로 하트 만들어줘!'); return; }
    if (P.flags.catDone) { await say('미나', '나비가 오빠 냄새가 좋대! 고소한 불 냄새!'); return; }
    if (P.flags.catFound) {
      await say('미나', '나비야!! …오빠가 찾아준 거야? 몸이 따뜻해! 불꽃으로 녹여준 거지?');
      await say('미나', '이거… 엄마가 준 목걸이인데, 오빠가 가져. 마법사한테 더 필요할 거야!');
      await give('neck1'); P.flags.catDone = 1; Snd.sfx('lvl'); return;
    }
    await say('미나', '흑흑… 우리 고양이 나비가 없어졌어. 추워지니까 무서워서 숲으로 도망간 것 같아…');
    await say('미나', '오빠, 속삭임 숲에 가면 나비 좀 찾아줘! 회색 고양이고, 목에 방울을 달고 있어!');
    P.flags.catQ = 1; toast('퀘스트: 잃어버린 나비');
  }, { w: 2 }),
  'G': NPC('granny', 'granny', '그레타 할머니', async () => {
    if (!P.flags.stolen) await say('그레타 할머니', '성화가 꺼진 적은 천 년 동안 한 번도 없었단다. 그 따뜻함 덕에 우리가 사는 게지.');
    else if (!P.flags.confess) await say('그레타 할머니', '15년 전 북쪽과의 전쟁 때에도 성화만은 꺼지지 않았는데… 그 무렵 엘다는 왕궁의 마법사였지. 사람들은 「홍염의 마녀」라 불렀어. 본인은 그 이름을 싫어하지만.');
    else await say('그레타 할머니', '엘다가 그런 얼굴을 하는 건 처음 봤구나. …리안, 엘다를 너무 미워하지 말아다오. 그 아이도 15년 동안 매일 밤 불 앞에서 기도했단다.');
  }, { w: 1 }),
  'F': NPC('farmer', 'farmer', '농부', async () => {
    if (!P.flags.stolen) await say('농부', '올해는 보리 농사가 풍년이야! 축제 때 보리빵을 잔뜩 구워야지.');
    else if (!P.flags.ending) await say('농부', '밭이 얼어붙기 시작했어… 엘다 님의 결계가 없었으면 벌써 다 죽었을 거야.');
    else await say('농부', '흙이 다시 부드러워졌어! 내년엔 더 큰 풍년이다!');
  }, { w: 3 }),
  'W': NPC('woman', 'woman', '마을 아주머니', async () => {
    if (!P.flags.stolen) await say('마을 아주머니', '엘다 님의 불꽃은 정말 아름다워. 너도 곧 그렇게 되겠지?');
    else if (!P.flags.ending) await say('마을 아주머니', '아이들은 집 안에 두고 있어. 바깥이 너무 추워서… 리안, 너만 믿을게.');
    else await say('마을 아주머니', '화로지기 리안! 우리 애가 너 같은 화염술사가 되겠대.');
  }, { w: 2 }),
  'K': NPC('boy', 'boy', '소년 펠릭', async () => {
    if (!P.flags.stolen) await say('소년 펠릭', '나도 크면 화로지기가 될 거야! 불꽃탄 한 번만 보여줘!');
    else if (!P.flags.ending) await say('소년 펠릭', '카엘이라는 사람, 옛날엔 우리 형이랑 잘 놀아줬대. 착한 사람이었다던데… 왜 그랬을까?');
    else await say('소년 펠릭', '카엘 형이 서리골에 마을을 다시 짓는대! 나 크면 놀러 갈 거야!');
  }, { w: 2 }),
};
MAPS.village = {
  name: '하르벤 마을', theme: 'town', bg: 'town', safe: 1, warpOk: 1,
  music: 'village', cold: () => P.flags.stolen && !P.flags.ending, weather: null,
  rows: [
    '..........................................................................................',
    '..........................................................................................',
    '..........................................................................................',
    '..........................................................................................',
    '..........................................................................................',
    '..........................................................................................',
    '..........................................................................................',
    '.............................................................====........................',
    '..........................................................................................',
    '..........................................................................................',
    '#....h....G.......!....t..........M.....W....i.........K....s.....F.......T....x.........>',
    '##########################################################################################',
    '##########################################################################################'],
  left: null, right: ['plains', 'L'],
  props: [
    ['house_a', 6, 10], ['gbarrel', 11, 10], ['gbarrel', 12, 10, 1], ['glamp', 15, 10],
    ['house_b', 24, 10, 0], ['gwell', 31, 10], ['glamp', 37, 10],
    ['house_c', 44, 10], ['crates', 50, 10], ['wagon', 54, 10, 1], ['glamp', 57, 10],
    ['house_a', 62, 10, 1], ['gcrate', 67, 10], ['gbarrel', 69, 10], ['glamp', 78, 10], ['gsign', 84, 10]],
  legend: Object.assign({
    'h': DOOR('home', 'start', { sp: 'home', r: 40 }),
    't': DOOR('temple', 'start', { sp: 'temple', r: 50 }),
    'i': DOOR('inn', 'start', { sp: 'inn', r: 50 }),
    's': DOOR('shop', 'start', { sp: 'shop', r: 50 }),
    '!': SIGN('하르벤 마을 — 성화가 지키는 화로지기의 마을\n← 엘다의 집   · 성화의 사원   · 여관 「보리의 화덕」   · 한스 잡화점   → 엠버 평원'),
  }, villageNPCs),
  ents: [],
  onEnter: null,
};
MAPS.village.legend['x'] = TRIG(async () => {
  if (P.flags.stolen) return;
  await say('톰', '어이, 리안! 의식도 안 치르고 어딜 가? 성화의 사원은 마을 한가운데 큰 집이야!');
  await heroWalk('-3');
}, { w: 1, cond: () => !P.flags.stolen });

// ======================= TEMPLE =======================
MAPS.temple = {
  name: '성화의 사원', theme: 'temple', bg: 'temple', safe: 1,
  music: () => P.flags.stolen && !P.flags.ending ? 'sad' : 'village',
  rows: [
    '##########################',
    '#........................#',
    '#........................#',
    '#........................#',
    '#........................#',
    '#........................#',
    '#........................#',
    '#........................#',
    '#.D.....8..s..A....E.....#',
    '##########################'],
  props: [['column', 5, 8], ['column', 21, 8], ['banner', 10, 5], ['banner', 18, 5]],
  legend: {
    'D': DOOR('village', 'temple'), 's': SP('start'),
    'A': { e: { type: 'obj', id: 'altar', prop: 'altar', fire: () => !P.flags.stolen || P.flags.ending, fireY: 40, fireS: 2, light: 140,
      talk: async () => { if (!P.flags.stolen) await say('', '성화가 고요히 타오르고 있다.'); else if (!P.flags.ending) await say('', '성화가 있던 자리는 차갑게 식어 있다. 희미한 잿불 냄새만이 남아 있다.'); else await say('', '성화가 그 어느 때보다 밝게 타오르고 있다. 이그니의 웃음소리가 들리는 것 같다.'); } } },
    '8': { e: { type: 'obj', id: 'brazier', prop: 'brazier', fire: () => !!P.flags.stolen, fireY: 40, fireS: 0.9, talk: () => ascension(),
      fireCols: () => (CLASSES[P.cls].tier === 1 && P.lv >= 15 && P.flags.ember2) || (CLASSES[P.cls].tier === 0 && P.lv >= 7) ? HOLY.concat(['#a82020']) : FIRE } },
    'E': NPC('eldaT', 'elda', '엘다', async () => eldaTalk(), { cond: () => P.flags.stolen && !P.flags.ending && !P.flags.eldaLeft && P.flags.tScene !== 1 && P.flags.tScene !== 2, face: -1 }),
  },
  onEnter: async () => { if (P.flags.intro && !P.flags.stolen) await templeScene(); else if (P.flags.ember2 && !P.flags.confess) await confessScene(); },
};
async function eldaTalk() {
  const f = P.flags;
  if (!f.ember1) await say('엘다', '서쪽… 아니, 동쪽 평원 너머 속삭임 숲이다. 마을 동쪽 길로 나가 평원을 따라 가거라.');
  else if (!f.ember2) { await say('엘다', '이그니라… 불씨에 의지가 깃들다니, 성화가 너를 정말 마음에 들어 한 모양이구나.'); await say('엘다', '다음은 잿불 광산이다. 평원 한가운데 얼어붙은 갱도 입구가 있지. 이그니라면 그 얼음도 녹일 수 있겠지.'); }
  else if (!f.ember3) await say('엘다', '북쪽 설원으로 가거라. 평원 끝 고갯길을 넘으면 된다. …나도 곧 뒤따르마.');
  if (CLASSES[P.cls].tier === 0 && P.lv >= 7) await say('엘다', '네 불꽃이 갈림길에 섰구나. 옆의 「전직의 화로」에 손을 얹어 보거라.');
  else if (CLASSES[P.cls].tier === 1 && P.lv >= 15 && f.ember2) await say('엘다', '불꽃이 한층 깊어졌구나. 「전직의 화로」가 너를 부르고 있다.');
  await say('엘다', '잠시 쉬어 가거라. 내 남은 불로 데워주마.');
  const s = stats(); P.hp = s.hp; P.mp = s.mp; Snd.sfx('heal'); toast('HP·MP 회복');
}

// ======================= INN / SHOP =======================
MAPS.inn = {
  name: '여관 「보리의 화덕」', theme: 'room', bg: 'room', music: 'village', safe: 1,
  rows: [
    '##################',
    '#................#',
    '#................#',
    '#................#',
    '#................#',
    '#................#',
    '#.D.s...B....t...#',
    '##################'],
  props: [['fireplace', 6, 6], ['table', 11, 6], ['table', 14, 6], ['gbarrel', 9, 6], ['gwindow', 3, 4], ['gwindow', 15, 4]],
  legend: {
    'D': DOOR('village', 'inn'), 's': SP('start'),
    'B': NPC('bori', 'inn', '보리', async () => {
      await say('보리', '어서 와라! 보리의 화덕이다. 하룻밤 20골드, 쉬어 가겠냐?');
      const c = await choose(['묵는다 (20G)', '그만둔다'], { cancel: 1 });
      if (c !== 0) { await say('보리', '언제든 들러라. 화덕은 늘 따뜻하니까.'); return; }
      if (P.gold < 20) { await say('보리', '돈이 모자라는구먼… 에잇, 오늘은 그냥 재워주마. 대신 성화 꼭 되찾아 와라!'); } else P.gold -= 20;
      await fadeTo(1, 2); Snd.music('silence'); await wait(0.8); const s = stats(); P.hp = s.hp; P.mp = s.mp; Snd.sfx('heal'); saveGame(); await fadeTo(0, 2); Snd.music('village');
      await say('보리', '푹 잤냐? 얼굴이 훨씬 낫구나. 자, 오늘도 힘내라! (기록되었다)');
    }),
    't': NPC('traveler', 'refugee', '나그네', async () => {
      if (!P.flags.ember2) await say('나그네', '북쪽 설원에는 「서리골」이라는 폐허가 있지. 15년 전 전쟁 때 하룻밤 새 불타버린 마을이야. 누가 불을 질렀는지는… 다들 쉬쉬하더군.');
      else await say('나그네', '설원 야영지에는 북쪽에서 내려온 사람들이 모여 있다더군. 거기 상인은 물건이 좋다고 소문났어.');
    }, { w: 1 }),
  },
};
const shopStock = () => {
  const s = ['potion', 'ether', 'antidote', 'bomb', 'warp', 'staff1', 'sword1', 'robe1', 'armor1', 'ring1'];
  if (P.flags.ember1) s.push('hipotion', 'heatgem', 'forget');
  if (P.flags.ember2) s.push('hiether', 'staff2', 'sword2', 'robe2', 'armor2');
  return s;
};
MAPS.shop = {
  name: '한스 잡화점', theme: 'room', bg: 'room', music: 'village', safe: 1,
  rows: [
    '################',
    '#..............#',
    '#..............#',
    '#..............#',
    '#..............#',
    '#..............#',
    '#.D.s.....N....#',
    '################'],
  props: [['shelf', 8, 6], ['shelf', 12, 6], ['crate', 5, 6], ['gbarrel', 14, 6]],
  legend: {
    'D': DOOR('village', 'shop'), 's': SP('start'),
    'N': NPC('hans', 'shop', '한스', async () => {
      await say('한스', P.flags.stolen ? '이런 때일수록 준비가 중요하지. 천천히 골라 봐.' : '어서 와, 리안! 의식 전에 부적이라도 하나 사 갈래?');
      await openShop(shopStock(), '한스 잡화점');
    }),
  },
};

// ======================= LEVEL BUILDER =======================
function level(w, h, f) {
  const g = Array.from({ length: h }, () => Array(w).fill('.'));
  const inb = (x, y) => x >= 0 && y >= 0 && x < w && y < h;
  const A = {
    w, h,
    ground(x0, x1, top, ch = '#') { for (let x = x0; x <= x1; x++) for (let y = top; y < h; y++) if (inb(x, y)) g[y][x] = ch; },
    fill(x0, y0, x1, y1, ch) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inb(x, y)) g[y][x] = ch; },
    plat(x0, x1, y) { for (let x = x0; x <= x1; x++) if (inb(x, y)) g[y][x] = '='; },
    ladder(x, y0, y1) { for (let y = y0; y <= y1; y++) if (inb(x, y)) g[y][x] = 'H'; },
    put(x, y, ch) { if (inb(x, y)) g[y][x] = ch; },
    top(x) { for (let y = 1; y < h; y++) if (g[y][x] === '#' && g[y - 1][x] !== '#') return y; return h; }, // first ground surface below air (skips ceilings)
    on(x, ch) { A.put(x, A.top(x) - 1, ch); }, // place on the ground surface
  };
  f(A);
  return g.map(r => r.join(''));
}

// ======================= EMBER PLAINS =======================
async function meltGate(flag, line) {
  if (P.flags.igni) await say('이그니', line);
  Snd.sfx('melt');
  const g = World.ents.filter(e => e.gate === flag);
  for (let i = 0; i < 50; i++) { for (const e of g) emit(e.x + rnd(-20, 20), e.y - rnd(0, 90), 2, { cols: [...FIRE.slice(0, 4), ...ICE.slice(1, 3)], smax: 90, layer: 1 }); await frame(); }
  P.flags[flag] = 1; flash('#ffb02e', 0.5);
  await say('', '얼음 장벽이 녹아내렸다!');
}
const iceDoor = (flag, need, msgNo, line, to, sp) => ({ e: { type: 'door', gate: flag, to: [to, sp], r: 44,
  lock: () => !!P.flags[flag],
  locked: async () => { if (!P.flags[need]) { await say('', msgNo); return; } await meltGate(flag, line); },
  prop: to === 'mines1' ? 'mine' : 'gate' } });
MAPS.plains = {
  name: '엠버 평원', theme: 'plains', bg: 'plains', music: 'field', warpOk: 1,
  cold: () => P.flags.stolen && !P.flags.ending,
  left: ['village', 'R'], right: ['forest', 'L'],
  rows: level(132, 16, A => {
    A.ground(0, 22, 12); A.ground(23, 24, 11); A.ground(25, 33, 10); A.ground(34, 35, 11);
    A.ground(36, 41, 13); A.fill(36, 12, 41, 12, '~'); A.plat(37, 40, 9);
    A.ground(42, 64, 12); A.plat(46, 50, 9); A.plat(53, 56, 6); A.ground(58, 64, 11);
    A.ground(65, 72, 12); A.ground(73, 90, 11); A.plat(80, 84, 8); A.ladder(86, 8, 10); A.plat(85, 89, 7);
    A.ground(91, 96, 13); A.fill(92, 12, 95, 12, '^'); A.plat(92, 95, 9);
    A.ground(97, 131, 12); A.ground(110, 116, 10); A.plat(104, 108, 9);
    A.put(1, 11, '<'); A.put(130, 11, '>');
    A.on(8, 'N'); A.on(14, 's'); A.on(28, 'd'); A.on(45, 'c'); A.on(55, 'M'); A.put(54, 5, 'C');
    A.on(48, 's'); A.on(62, 'd'); A.on(69, 'S'); A.on(77, 's'); A.on(88, 'K'); A.put(87, 6, 'D');
    A.on(100, 'd'); A.on(113, 's'); A.on(122, 'd'); A.on(127, '!');
  }),
  mons: { s: 'slime', d: 'dog' },
  props: [['gbush', 5, 11], ['gbush2', 18, 11], ['deadtree1', 30, 9], ['gbush', 44, 11], ['grave1', 60, 10], ['gbush2', 67, 11], ['deadtree2', 76, 10], ['gstatue', 99, 11], ['gbush', 119, 11], ['deadtree3', 124, 11]],
  legend: {
    'N': NPC('hermit', 'farmer', '은둔자', async () => {
      await say('은둔자', '허허, 화로지기 견습생이로구나. 늙은이의 잔소리 하나 들어보겠나?');
      await say('은둔자', '불꽃은 「열기」를 먹고 자란다. 불을 쓰고, 맞고, 버틸수록 열기가 쌓이지. 가득 찬 열기는 위대한 기술의 연료가 된다네.');
      await say('은둔자', '높은 곳은 X나 Space로 뛰어오르고, 발판 위에서 ↓+점프면 아래로 내려설 수 있지. 사다리는 ↑↓로 오르내리게.');
      await say('은둔자', '그리고 불에 강한 놈을 만나면 무작정 태우려 하지 말게. 열점을 노리든, 다른 불을 쓰든, 칼을 들든… 길은 여럿이야.');
    }),
    'c': SAVE({ prop: 'campfire' }),
    'C': CHEST('pl2', 'potion', 3),
    'D': CHEST('pl1', 'ether', 2),
    'M': iceDoor('gateMine', 'ember1', '두꺼운 얼음이 갱도 입구를 막고 있다. 평범한 불꽃으로는 녹지 않을 것 같다…', '이 정도 얼음쯤이야! 리안, 잠깐 비켜 봐!', 'mines1', 'L'),
    'K': iceDoor('gateSnow', 'ember2', '고갯길을 거대한 빙벽이 막고 있다. 바람의 불씨 하나로는 어림도 없어 보인다.', '대지의 힘까지 얻었으니까… 이번엔 더 크게 간다아아!', 'snow1', 'L'),
    'S': SIGN('← 하르벤 마을    ↑ 잿불 광산 (갱도)    ↑ 북쪽 고갯길 · 서리 설원    → 속삭임 숲'),
    '!': SIGN('이 앞 속삭임 숲. 밤에는 나무들이 속삭인다는 소문이 있다.'),
  },
};

// ======================= WHISPERING FOREST =======================
MAPS.forest = {
  name: '속삭임 숲', theme: 'forest', bg: 'forest', music: 'forest', warpOk: 1,
  left: ['plains', 'R'],
  rows: level(150, 18, A => {
    A.ground(0, 18, 14); A.ground(19, 23, 12); A.plat(24, 28, 10); A.ground(29, 40, 14); A.plat(31, 35, 11); A.plat(36, 40, 8);
    A.ground(41, 44, 11); A.ground(45, 58, 14); A.fill(47, 13, 52, 13, '^'); A.plat(46, 53, 10);
    A.ground(59, 70, 12); A.ladder(66, 6, 11); A.plat(60, 65, 6); A.plat(67, 72, 6);
    A.ground(71, 88, 14); A.plat(74, 78, 11); A.plat(80, 85, 9); A.ground(89, 96, 12);
    A.ground(97, 104, 15); A.fill(97, 14, 104, 14, '~'); A.plat(98, 103, 11);
    A.ground(105, 118, 13); A.plat(108, 112, 10); A.ground(119, 121, 12);
    A.ground(122, 149, 14); A.fill(0, 0, 149, 0, '.');
    A.put(1, 13, '<');
    A.on(10, 'W'); A.on(16, 'm'); A.on(26, 'x'); A.on(33, 's'); A.put(38, 7, 'C');
    A.on(43, 'w'); A.on(56, 'x'); A.on(63, 'm'); A.put(62, 5, 'm'); A.put(70, 5, 'D');
    A.on(76, 'w'); A.on(84, 'x'); A.on(92, 'c'); A.on(101, 'm'); A.on(107, 'w'); A.on(114, 'x');
    A.on(117, 'n'); A.on(120, '!'); A.on(126, 'Q'); A.on(140, 'A'); A.on(130, 'B'); A.put(110, 9, 'E');
  }),
  mons: { m: 'moth', x: 'shroom', w: 'wolf', s: 'slime' },
  props: [['deadtree1', 6, 13], ['gbush', 14, 13], ['deadtree3', 34, 13], ['gbush2', 50, 13], ['deadtree2', 77, 13], ['gbush', 86, 13], ['deadtree1', 112, 12], ['gstatue', 136, 13], ['grave2', 132, 13], ['grave3', 145, 13]],
  dark: 0.25, darkCol: '4,12,10',
  legend: {
    'W': NPC('woodcutter', 'farmer', '나무꾼', async () => {
      if (!P.flags.ember1) await say('나무꾼', '이봐, 조심해! 숲 끝 오래된 돌 사당 근처에서 검은 말이 날뛰는 걸 봤어! 갈기에서 푸른 서리가 피어오르더라고.');
      else await say('나무꾼', '숲의 공기가 한결 따뜻해졌어. 네가 그 괴물 말을 달래준 거지? 고맙다!');
    }, { w: 1 }),
    'n': NPC('nabi', null, null, async () => {
      Snd.sfx('talk');
      await say('', '덤불 속에서 작은 회색 고양이가 떨고 있다. 목에 달린 방울에 「나비」라고 적혀 있다.');
      await say('', '손바닥에 작은 불꽃을 피워 고양이를 감싸 주었다. 나비는 골골거리며 품에 안겼다.');
      P.flags.catFound = 1; P.flags.catQ = 1; Snd.sfx('item'); toast('나비를 찾았다! 미나에게 데려다주자.');
    }, { cond: () => !P.flags.catFound, cat: 1 }),
    'c': SAVE({ prop: 'campfire' }),
    'C': CHEST('f1', 'staff1'), 'D': CHEST('f2', 'potion', 3), 'E': CHEST('f3', 'ether', 2),
    '!': SIGN('바람의 사당 — 옛 화로지기들이 세운 첫 번째 사당'),
    'Q': TRIG(() => treantScene(), { w: 1, cond: () => !P.flags.ember1 }),
    'A': { e: { type: 'obj', id: 'altar1', prop: 'altar', fire: () => !P.flags.ember1, fireY: 40, fireS: 1.3, fireCols: () => ICE.concat(['#fff']), talk: async () => say('', P.flags.ember1 ? '바람의 사당. 이제 고요하다.' : '사당 위에서 얼어붙은 불씨가 희미하게 깜빡인다.') } },
    'B': { e: { type: 'sp', id: 'arena' } },
  },
};

// ======================= EMBER MINES =======================
const minesNPCs = {
  'N': NPC('beni', 'merchant', '떠돌이 상인 베니', async () => {
    await say('떠돌이 상인 베니', '흐흐, 이런 곳에서 손님이라니! 광부들 상대로 장사하다 얼음에 갇혀버렸지 뭐야. 구경이나 하고 가.');
    await openShop(['potion', 'hipotion', 'ether', 'hiether', 'antidote', 'bomb', 'heatgem', 'warp', 'staff2', 'sword2', 'armor2', 'pendant'], '베니의 노점');
  }, { face: 1 }),
  'O': NPC('bold', 'miner', '광부 볼드', async () => {
    const f = P.flags;
    if (f.minerDone) { await say('볼드', '다리가 다 나으면 이 광산을 다시 열 거야. 그때 불꽃 광석 공짜로 줄게!'); return; }
    f.minerQ = 1;
    await say('볼드', '으윽… 낙석에 다리가 깔려서… 꼼짝도 못 하겠어. 혹시… 회복 물약 하나만 나눠줄 수 있겠나?');
    if (!(P.inv.potion > 0)) { await say('', '회복 물약이 없다… (상인 베니에게서 살 수 있을 것 같다)'); return; }
    if (await choose(['회복 물약을 준다', '나중에'], { cancel: 1 }) !== 0) return;
    P.inv.potion--; Snd.sfx('heal');
    await say('볼드', '후우… 살았다! 고맙네, 젊은 화염술사. 이거라도 받아 주게.');
    await give('charm'); f.minerDone = 1;
    await say('볼드', '그리고 하나 알려주지. 맨 아래 옛 제단에 용암 마수가 살아. 불을 먹고 자라는 놈이라 불꽃이 잘 안 먹혀. 물약을 넉넉히 챙겨 가게.');
  }, { face: -1 }),
};
MAPS.mines1 = {
  name: '잿불 광산 · 상층', theme: 'cave', bg: 'cave', music: 'cave', warpOk: 1,
  right: ['mines2', 'L'],
  dark: 0.45, darkCol: '18,8,4',
  rows: level(112, 18, A => {
    A.fill(0, 0, 111, 1, '#');
    A.ground(0, 20, 14); A.ground(21, 26, 12); A.ground(27, 38, 14); A.plat(30, 35, 10);
    A.ground(39, 46, 16); A.fill(39, 15, 46, 15, '~'); A.plat(40, 45, 11);
    A.ground(47, 60, 14); A.ladder(55, 6, 13); A.plat(51, 59, 6); A.fill(50, 2, 60, 3, '#');
    A.ground(61, 70, 15); A.fill(62, 14, 69, 14, '^'); A.plat(62, 69, 11);
    A.ground(71, 90, 14); A.plat(76, 80, 10); A.plat(83, 88, 7); A.ground(91, 96, 16); A.fill(91, 15, 96, 15, '~'); A.plat(92, 95, 11);
    A.ground(97, 111, 14);
    A.put(4, 13, '<'); A.put(110, 13, '>');
    A.on(2, 'D'); A.on(9, 'c'); A.on(13, 'N'); A.on(24, 'k'); A.on(33, 'k'); A.put(33, 9, 'C');
    A.put(43, 8, 'b'); A.on(50, 'l'); A.put(57, 5, 'O'); A.put(53, 5, 'E');
    A.on(74, 'k'); A.put(66, 7, 'b'); A.on(85, 'l'); A.put(86, 6, 'F'); A.on(100, 'k'); A.put(104, 9, 'b'); A.on(108, 'S');
  }),
  mons: { k: 'kobold', b: 'bat', l: 'lavaslime' },
  props: [['crates', 6, 13], ['gbarrel', 16, 13], ['gcrate', 29, 13], ['glamp', 49, 13], ['gbarrel', 73, 13], ['crates', 98, 13], ['glamp', 106, 13]],
  legend: Object.assign({
    'D': DOOR('plains', 'M', { prop: 'mine' }),
    'c': SAVE({ prop: 'campfire' }),
    'C': CHEST('m1', 'robe2'), 'E': CHEST('m3', 'hipotion', 2), 'F': CHEST('m2', 'heatgem', 2),
    'S': SIGN('↓ 제3 갱도 — 옛 화로지기의 제단. 「출입 금지 · 뜨거움 주의」'),
  }, minesNPCs),
};
MAPS.mines2 = {
  name: '잿불 광산 · 심층', theme: 'cave', bg: 'cave', music: 'cave', warpOk: 1,
  left: ['mines1', 'R'],
  dark: 0.42, darkCol: '30,8,2',
  rows: level(128, 20, A => {
    A.fill(0, 0, 127, 1, '#');
    A.ground(0, 14, 15); A.ground(15, 20, 17); A.fill(15, 16, 20, 16, '~'); A.plat(16, 19, 12);
    A.ground(21, 34, 15); A.plat(24, 28, 11); A.plat(30, 34, 8); A.ladder(29, 8, 14);
    A.ground(35, 50, 17); A.fill(35, 16, 50, 16, '~'); A.plat(36, 39, 13); A.plat(42, 44, 11); A.plat(47, 50, 13);
    A.ground(51, 66, 15); A.plat(56, 62, 11); A.ground(63, 66, 12);
    A.ground(67, 76, 17); A.fill(68, 16, 75, 16, '^'); A.plat(68, 75, 12);
    A.ground(77, 92, 15); A.ladder(84, 6, 14); A.plat(80, 88, 6);
    A.ground(93, 127, 16);
    A.put(1, 14, '<');
    A.on(6, 'g'); A.on(22, 'k'); A.put(32, 7, 'C'); A.on(45, 'b'); A.put(43, 10, 'b'); A.on(55, 'g'); A.on(60, 'l');
    A.on(79, 'k'); A.put(82, 5, 'D'); A.on(90, 'g'); A.on(94, '!'); A.on(97, 'Q'); A.on(116, 'A'); A.on(110, 'B'); A.on(125, 'X'); A.on(123, 'Y');
  }),
  mons: { k: 'kobold', b: 'bat', l: 'lavaslime', g: 'golem' },
  props: [['gcrate', 9, 14], ['glamp', 26, 14], ['gbarrel', 54, 14], ['crates', 89, 14], ['column', 100, 15], ['column', 122, 15]],
  legend: {
    'C': CHEST('m4', 'gold', 400), 'D': CHEST('m5', 'hipotion', 2),
    '!': SIGN('대지의 사당 — 두 번째 불씨가 잠든 곳'),
    'Q': TRIG(() => golemScene(), { w: 1, cond: () => !P.flags.ember2 }),
    'A': { e: { type: 'obj', id: 'altar2', prop: 'altar', fire: () => !P.flags.ember2, fireY: 40, fireS: 1.3, fireCols: () => ['#fff0a0', '#ffb040', '#c87a2a', '#8a4a1a', '#4a2a10'], talk: async () => say('', P.flags.ember2 ? '대지의 사당. 바위 틈으로 따뜻한 기운이 새어 나온다.' : '사당 위에서 흙빛 불씨가 무겁게 깜빡인다.') } },
    'B': { e: { type: 'sp', id: 'arena' } }, 'Y': SP('lairsp'),
    'X': { e: { type: 'obj', id: 'lairdoor', prop: 'gate', talk: async () => {
      if (!P.flags.ending) { await say('', '고대 문자가 새겨진 거대한 돌문이다. 안쪽에서 엄청난 열기가 느껴지지만, 꿈쩍도 하지 않는다.'); return; }
      if (P.flags.dragonDone) await say('', '돌문 너머에서 고룡의 낮은 숨소리가 들린다.');
      else await say('이그니', '리안… 성화가 되살아나니까 문이 반응하고 있어! 안쪽에 엄청나게 오래된 불이 있어. …들어가 볼래?');
      if (await choose(['들어간다', '그만둔다'], { cancel: 1 }) === 0) await warpTo('lair', 'L');
    } } },
  },
};
// ======================= DRAGON LAIR (post-game) =======================
MAPS.lair = {
  name: '고룡의 둥지', theme: 'lair', bg: 'cave', music: 'cave', dark: 0.4, darkCol: '40,8,4',
  rows: level(44, 16, A => {
    A.fill(0, 0, 43, 1, '#'); A.ground(0, 43, 13); A.plat(6, 10, 9); A.plat(33, 37, 9);
    A.put(2, 12, '<'); A.on(1, 'D'); A.on(22, 'Q'); A.put(8, 8, 'C');
  }),
  props: [['column', 14, 12], ['column', 30, 12]],
  legend: {
    'D': DOOR('mines2', 'lairsp'),
    'C': CHEST('lair1', 'megapotion', 3),
    'Q': TRIG(() => dragonScene(), { w: 2, cond: () => !P.flags.dragonDone }),
  },
};
