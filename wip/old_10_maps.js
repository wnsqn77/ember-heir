// ===================== MAPS & EVENTS =====================
const CHEST_SPR = [
  strSprite(['..wwwwwwwwww..', '.wbbbbbbbbbbw.', 'wbbbbbbbbbbbbw', 'wddddddddddddw', 'wwwwwwyywwwwww', 'wbbbbbyybbbbbw', 'wbbbbbbbbbbbbw', 'wbbbbbbbbbbbbw', 'wddddddddddddw', '.wwwwwwwwwwww.'], { w: '#c89030', b: '#8a4a1a', d: '#5a2a0a', y: '#ffe066' }),
  strSprite(['..wwwwwwwwww..', '.wddddddddddw.', 'wd..........dw', 'wwwwwwwwwwwwww', 'wbbbbbbbbbbbbw', 'wbbbbbbbbbbbbw', 'wbbbbbbbbbbbbw', 'wbbbbbbbbbbbbw', 'wddddddddddddw', '.wwwwwwwwwwww.'], { w: '#c89030', b: '#8a4a1a', d: '#3a1a0a' })];
const NPC = (id, x, y, look, talk, o = {}) => Object.assign({ id, x, y, look, talk, solid: true, dir: o.dir || 0, wander: o.w || 0, cond: o.cond }, o);
const WARP = (map, x, y, dir, pre) => ({ type: 'warp', to: [map, x, y, dir], pre, solid: false });
const SIGN = text => ({ talk: async () => say('', text) });
const CHEST = (key, item, n = 1) => ({
  id: 'ch_' + key, solid: true, spr: () => CHEST_SPR[P.flags['ch_' + key] ? 1 : 0],
  talk: async () => {
    if (P.flags['ch_' + key]) { await say('', '빈 상자다.'); return; }
    P.flags['ch_' + key] = 1; Snd.sfx('chest');
    if (item === 'gold') { P.gold += n; Snd.sfx('coin'); await say('', `상자 안에서 ${n} 골드를 찾았다!`); }
    else await give(item, n);
  }
});
function drawFlame(x, y, s, cols = FIRE, lit = 1) {
  const t = gameTime;
  const fl = (dx, w, h, c) => { const hh = h * (0.9 + Math.sin(t * 9 + dx) * 0.1) * s; ctx.fillStyle = c; ctx.fillRect(Math.round(x + dx * s - w * s / 2), Math.round(y - hh), Math.round(w * s), Math.round(hh)); };
  fl(0, 10, 14, cols[4]); fl(-3, 4, 10, cols[3]); fl(3, 4, 11, cols[3]); fl(0, 6, 11, cols[2]); fl(0, 3, 7, cols[1]); fl(0, 2, 4, cols[0]);
  if (Math.random() < 0.3 * lit) emit(x + rnd(-4, 4) * s + World.cam.x, y - 10 * s + World.cam.y, 1, { ang: -Math.PI / 2, spread: 0.3, smin: 20, smax: 60, lmax: 0.6, size: 4, layer: 1, cols });
}
function altarEv(o) {
  return Object.assign({ solid: true, draw: (e, x, y) => { ctx.drawImage(tileCanvas('A', 0, false, 0), x, y, TS, TS); if (e.lit && e.lit()) drawFlame(x + 16, y + 10, e.big || 1.2, e.cols || FIRE); } }, o);
}
function brazierEv() {
  return { solid: true, light: { r: 60, col: 'rgba(255,160,70,' }, talk: () => ascension(), draw: (e, x, y) => {
    ctx.fillStyle = '#3a3a46'; ctx.fillRect(x + 10, y + 14, 12, 16); ctx.fillStyle = '#8a7a5a'; ctx.fillRect(x + 4, y + 8, 24, 8); ctx.fillStyle = '#c8b88a'; ctx.fillRect(x + 4, y + 8, 24, 2);
    if (P.flags.stolen) drawFlame(x + 16, y + 10, 0.9, CLASSES[P.cls].tier === 1 && P.lv >= 15 && P.flags.ember2 || CLASSES[P.cls].tier === 0 && P.lv >= 7 ? HOLY.concat(['#a82020']) : FIRE, 0.6);
  } };
}
function bigSpr(art, pal, sc) { return (e, x, y) => { const s = monSprite(art, pal).n; const w = s.width * sc, h = s.height * sc; ctx.drawImage(s, Math.round(x + 16 - w / 2), Math.round(y + 32 - h + Math.sin(gameTime * 2) * 2), w, h); }; }
function iceGate(flag, need, msgNo, melt) {
  return { solid: true, cond: () => !P.flags[flag], draw: (e, x, y) => { ctx.drawImage(tileCanvas('I', 1, true, 0), x, y, TS, TS); ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(x + 4, y + 4, 4, 20); },
    bump: async () => { if (!P.flags[need]) { await say('', msgNo); return; } await melt(); } };
}
async function meltGate(flag, line) {
  P.flags.igniHide = 0;
  await say('이그니', line);
  Snd.sfx('melt');
  for (const e of World.ev) if (e.cond && e.draw && !P.flags[flag] && e.flagName === flag) { }
  const gates = World.ev.filter(e => e.gate === flag);
  for (let i = 0; i < 40; i++) { for (const g of gates) emit(g.x * TS + 16, g.y * TS + 16, 3, { cols: [...FIRE.slice(0, 4), ...ICE.slice(1, 3)], smax: 80, layer: 1 }); await frame(); }
  P.flags[flag] = 1; flash('#ffb02e', 0.5);
  await say('', '얼음 장벽이 녹아내렸다!');
}
// ---- builder for organic maps ----
function carveMap(w, h, fill, fn, seed = 1) {
  const g = Array.from({ length: h }, () => Array(w).fill(fill));
  const R = srand(seed);
  const inb = (x, y) => x >= 0 && y >= 0 && x < w && y < h;
  const A = {
    g, R, w, h,
    put(x, y, c) { if (inb(x, y)) g[y][x] = c; },
    get(x, y) { return inb(x, y) ? g[y][x] : null; },
    rect(x, y, ww, hh, c) { for (let j = y; j < y + hh; j++) for (let i = x; i < x + ww; i++) A.put(i, j, c); },
    room(x, y, ww, hh, c, rough = 0.35) {
      A.rect(x, y, ww, hh, c);
      for (let i = x; i < x + ww; i++) { if (R() < rough) A.put(i, y - 1, c); if (R() < rough) A.put(i, y + hh, c); }
      for (let j = y; j < y + hh; j++) { if (R() < rough) A.put(x - 1, j, c); if (R() < rough) A.put(x + ww, j, c); }
    },
    path(pts, wd, c) { for (let k = 0; k < pts.length - 1; k++) { let [x0, y0] = pts[k]; const [x1, y1] = pts[k + 1]; while (x0 !== x1 || y0 !== y1) { A.rect(x0, y0, wd, wd, c); if (x0 !== x1) x0 += Math.sign(x1 - x0); else y0 += Math.sign(y1 - y0); } A.rect(x1, y1, wd, wd, c); } },
    deco(from, to, p, x0 = 0, y0 = 0, x1 = w, y1 = h) { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (g[y][x] === from && R() < p) g[y][x] = to; },
    wallDeco(wall, floor, to, p) { for (let y = 0; y < h - 1; y++) for (let x = 0; x < w; x++) if (g[y][x] === wall && g[y + 1][x] === floor && R() < p) g[y][x] = to; },
    rows() { return g.map(r => r.join('')); },
  };
  fn(A);
  return A.rows();
}

// ======================= VILLAGE =======================
const villageNPCs = [
  NPC('tom', 17, 21, 'tom', async () => {
    if (!P.flags.stolen) await say('톰', '오늘 의식 잘 치러라, 리안! 끝나면 축하해 줄게. …음료수로.');
    else if (!P.flags.ember1) await say('톰', '남쪽 평원엔 들개와 슬라임이 나와. 서쪽으로 쭉 가면 속삭임 숲이다. 힘들면 여관에서 쉬고 가!');
    else if (!P.flags.ending) await say('톰', '그 작은 불꽃이 불씨의 정령이라고? 와… 곁에 있으니 손이 따뜻해지네.');
    else await say('톰', '성화가 다시 타오르니 보초 서는 것도 즐겁구만! 화로지기님, 오늘도 수고하십니다! 하하.');
  }, { dir: 1 }),
  NPC('mina', 11, 15, 'mina', async () => {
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
  }, { w: 1 }),
  NPC('cat', 10, 16, null, async () => { Snd.sfx('talk'); await say('', '나비: 냐아~ (기분 좋게 골골거린다)'); }, { cond: () => P.flags.catDone, spr: () => CAT[Math.floor(gameTime * 2) % 2], w: 1 }),
  NPC('granny', 8, 8, 'granny', async () => {
    if (!P.flags.stolen) await say('그레타 할머니', '성화가 꺼진 적은 천 년 동안 한 번도 없었단다. 그 따뜻함 덕에 우리가 사는 게지.');
    else if (!P.flags.confess) await say('그레타 할머니', '15년 전 북쪽과의 전쟁 때에도 성화만은 꺼지지 않았는데… 그 무렵 엘다는 왕궁의 마법사였지. 사람들은 「홍염의 마녀」라 불렀어. 본인은 그 이름을 싫어하지만.');
    else await say('그레타 할머니', '엘다가 그런 얼굴을 하는 건 처음 봤구나. …리안, 엘다를 너무 미워하지 말아다오. 그 아이도 15년 동안 매일 밤 불 앞에서 기도했단다.');
  }, { w: 1 }),
  NPC('farmer', 24, 17, 'farmer', async () => {
    if (!P.flags.stolen) await say('농부', '올해는 보리 농사가 풍년이야! 축제 때 보리빵을 잔뜩 구워야지.');
    else if (!P.flags.ending) await say('농부', '밭이 얼어붙기 시작했어… 엘다 님의 결계가 없었으면 벌써 다 죽었을 거야.');
    else await say('농부', '흙이 다시 부드러워졌어! 내년엔 더 큰 풍년이다!');
  }, { w: 2 }),
  NPC('woman', 21, 9, 'woman', async () => {
    if (!P.flags.stolen) await say('마을 아주머니', '엘다 님의 불꽃은 정말 아름다워. 너도 곧 그렇게 되겠지?');
    else if (!P.flags.ending) await say('마을 아주머니', '아이들은 집 안에 두고 있어. 바깥이 너무 추워서… 리안, 너만 믿을게.');
    else await say('마을 아주머니', '화로지기 리안! 우리 애가 너 같은 화염술사가 되겠대.');
  }, { w: 1 }),
  NPC('boy', 13, 19, 'boy', async () => {
    if (!P.flags.stolen) await say('소년 펠릭', '나도 크면 화로지기가 될 거야! 불꽃탄 한 번만 보여줘!');
    else if (!P.flags.ending) await say('소년 펠릭', '카엘이라는 사람, 옛날엔 우리 형이랑 잘 놀아줬대. 착한 사람이었다던데… 왜 그랬을까?');
    else await say('소년 펠릭', '카엘 형이 서리골에 마을을 다시 짓는대! 나 크면 놀러 갈 거야!');
  }, { w: 2 }),
];
MAPS.village = {
  name: '하르벤 마을', music: () => P.flags.stolen && !P.flags.ending ? 'village' : 'village', ground: '.', bg: 'plains', warpOk: 0,
  weather: () => P.flags.stolen && !P.flags.ending ? 'snow' : null, tint: null,
  rows: [
    'TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTT......,,.QQQQQQQQ..,,.....TTT',
    'TT..........QQQQQQQQ..........TT',
    'T..RRRRR....QQQQQQQQ...RRRRRR..T',
    'T..RRRRR....#O#OO#O#...RRRRRR..T',
    'T..HOH2H....###1####...HOH3OH..T',
    'T.....=......l.=.l........=....T',
    'T.....=====================....T',
    'T.,,...........==..........,,..T',
    'T..............==..!...........T',
    'T..............==..............T',
    'T..RRRRR.......==....RRRRRR....T',
    'T..RRRRR.~~~~..==....RRRRRR....T',
    'T..HO5OH.~~~~..==....HOH4OH....T',
    'T....=...~~~~..==.......=......T',
    'T....====================......T',
    'T..""..........==......""......T',
    'T..f.f.f.......==..............T',
    'TT..........,..==.......,.....TT',
    'TT.............==.............TT',
    'TTT............==............TTT',
    'TTTT...........==...........TTTT',
    'TTTTT..........==..........TTTTT',
    'TTTTTTTTTTTTTTT66TTTTTTTTTTTTTTT'],
  legend: {
    '1': { t: 'D', e: WARP('temple', 7, 7, 3) },
    '2': { t: 'D', e: WARP('home', 5, 7, 3) },
    '3': { t: 'D', e: WARP('inn', 7, 7, 3) },
    '4': { t: 'D', e: WARP('shop', 5, 7, 3) },
    '5': { t: 'D', e: { solid: true, talk: async () => say('', '문이 잠겨 있다. 안에서 코 고는 소리가 들린다…') } },
    '6': { t: '=', e: WARP('plains', 19, 1, 0, async () => { if (P.flags.stolen) return true; await say('톰', '어이, 리안! 의식도 안 치르고 어딜 가? 사원은 마을 북쪽이야!'); await walkHero('u'); return false; }) },
    '!': { t: 'S', e: SIGN('하르벤 마을 — 성화가 지키는 화로지기의 마을\n↑ 성화의 사원   ← 엘다의 집   → 여관 「보리의 화덕」') },
  },
  ev: villageNPCs,
};
// ======================= INTERIORS =======================
MAPS.home = {
  name: '엘다의 집', music: 'village', ground: 'w', bg: 'temple',
  rows: ['HHHHHHHHHHHH', 'HYYHOHHOHHYH', 'HwwwwwwwwwZH', 'HwwwKKwwwwwH', 'HwwwKKwwwwwH', 'HwmmmmmmwwUH', 'HwwwwwwwwwwH', 'HwwwwwwwwwwH', 'HHHHH7HHHHHH'],
  legend: { '7': { t: 'D', e: WARP('village', 6, 6, 0) } },
  ev: [
    NPC('elda', 7, 4, 'elda', async () => { await say('엘다', '사원은 마을 북쪽 한가운데에 있단다. 긴장하지 말거라. 성화는 겁먹은 불꽃도 따뜻하게 안아주니까.'); }, { cond: () => !P.flags.stolen }),
    { x: 1, y: 1, solid: true, talk: async () => say('', '『화로지기 연대기』 — "성화가 꺼지는 날, 잿빛 겨울이 돌아오리라. 그러나 불씨는 결코 홀로 꺼지지 않으니…"') },
    { x: 2, y: 1, solid: true, talk: async () => say('', '『불꽃 다루는 법 입문』 — "불은 겁내는 자를 태우고, 존중하는 자를 데운다." 스승님의 글씨로 밑줄이 그어져 있다.') },
    { x: 10, y: 1, solid: true, talk: async () => say('', '빛바랜 그림이 끼워진 책이다. 젊은 엘다와 푸른 머리 소년이 함께 웃고 있다. 뒷면에 「카엘, 열두 살 생일」이라고 적혀 있다.') },
    { x: 10, y: 5, solid: true, talk: async () => { if (!P.flags.homeBarrel) { P.flags.homeBarrel = 1; await give('potion'); } else await say('', '말린 사과가 가득 든 통이다.'); } },
    { x: 10, y: 2, solid: true, talk: async () => { await say('', '리안의 침대다. 잠시 누워 쉴까?'); if (await choose(['쉰다', '그만둔다'], { cancel: 1 }) === 0) { await fadeTo(1, 3); const s = stats(); P.hp = s.hp; P.mp = s.mp; Snd.sfx('heal'); await wait(0.5); await fadeTo(0, 3); await say('', 'HP와 MP가 모두 회복되었다.'); } } },
  ],
  onEnter: null,
};
MAPS.temple = {
  name: '성화의 사원', music: () => P.flags.stolen && !P.flags.ending ? 'sad' : 'village', ground: 'e', bg: 'temple',
  rows: ['###############', '###############', '#Eeeeee9eeeeeE#', '#eeeeeemeeeeee#', '#E8eeeemeeeeeE#', '#eeeeeemeeeeee#', '#EeeeeemeeeeeE#', '#eeeeeemeeeeee#', '#######0#######'],
  legend: {
    '9': { t: 'e', e: altarEv({ id: 'altar', big: 2, lit: () => !P.flags.stolen || P.flags.ending, light: { r: 120, col: 'rgba(255,170,80,' }, talk: async () => { if (!P.flags.stolen) await say('', '성화가 고요히 타오르고 있다.'); else if (!P.flags.ending) await say('', '성화가 있던 자리는 차갑게 식어 있다. 희미한 잿불 냄새만이 남아 있다.'); else await say('', '성화가 그 어느 때보다 밝게 타오르고 있다. 이그니의 웃음소리가 들리는 것 같다.'); } }) },
    '8': { t: 'e', e: brazierEv() },
    '0': { t: 'D', e: WARP('village', 15, 6, 0) },
  },
  ev: [
    NPC('eldaT', 6, 3, 'elda', async () => eldaTalk(), { cond: () => P.flags.stolen && !P.flags.ending && !P.flags.eldaLeft }),
    NPC('eldaE', 6, 3, 'eldaWeak', async () => { await say('엘다', '내 불은 다 타버렸지만… 이 성화를 보고 있으면 하나도 아깝지 않구나. 수고했다, 화로지기 리안.'); }, { cond: () => P.flags.ending }),
    NPC('kaelT', 7, 7, 'kael', null, { cond: () => P.flags.tScene === 1 }),
    NPC('cultA', 6, 7, 'cultist', null, { cond: () => P.flags.tScene === 1 }),
    NPC('cultB', 8, 7, 'cultist', null, { cond: () => P.flags.tScene === 1 }),
    NPC('eldaRun', 7, 7, 'elda', null, { cond: () => P.flags.tScene === 2 }),
  ],
  onEnter: async () => { if (P.flags.intro && !P.flags.stolen) await templeScene(); else if (P.flags.ember2 && !P.flags.confess) await confessScene(); },
};
async function eldaTalk() {
  const f = P.flags;
  if (!f.ember1) await say('엘다', '서쪽의 속삭임 숲이다. 마을 남쪽 문으로 나가 평원을 따라 서쪽으로 가거라.');
  else if (!f.ember2) { await say('엘다', '이그니라… 불씨에 의지가 깃들다니, 성화가 너를 정말 마음에 들어 한 모양이구나.'); await say('엘다', '다음은 동쪽 잿불 광산이다. 길을 막은 얼음도 이그니라면 녹일 수 있겠지.'); }
  else if (!f.ember3) await say('엘다', '북쪽 설원으로 가거라. 평원 북동쪽 고개를 넘으면 된다. …나도 곧 뒤따르마.');
  if (CLASSES[P.cls].tier === 0 && P.lv >= 7) await say('엘다', '네 불꽃이 갈림길에 섰구나. 옆의 「전직의 화로」에 손을 얹어 보거라.');
  else if (CLASSES[P.cls].tier === 1 && P.lv >= 15 && f.ember2) await say('엘다', '불꽃이 한층 깊어졌구나. 「전직의 화로」가 너를 부르고 있다.');
  await say('엘다', '잠시 쉬어 가거라. 내 남은 불로 데워주마.');
  const s = stats(); P.hp = s.hp; P.mp = s.mp; Snd.sfx('heal'); toast('HP·MP 회복');
}
// ---- Inn / Shop ----
MAPS.inn = {
  name: '여관 「보리의 화덕」', music: 'village', ground: 'w', bg: 'temple',
  rows: ['HHHHHHHHHHHHHH', 'HYUHOHHHHOHHYH', 'HwwwwwwwwwwwZH', 'HKKKKwwwwwwwZH', 'HwwwKwwwwwwwwH', 'HwwwwwwmmwwwwH', 'HwwUwwwmmwwwUH', 'HwwwwwwmmwwwwH', 'HHHHHHH@HHHHHH'],
  legend: { '@': { t: 'D', e: WARP('village', 26, 6, 0) } },
  ev: [
    NPC('bori', 2, 2, 'inn', async () => {
      await say('보리', '어서 와라! 보리의 화덕이다. 하룻밤 20골드, 쉬어 가겠냐?');
      const c = await choose(['묵는다 (20G)', '그만둔다'], { cancel: 1 });
      if (c !== 0) { await say('보리', '언제든 들러라. 화덕은 늘 따뜻하니까.'); return; }
      if (P.gold < 20) { await say('보리', '돈이 모자라는구먼… 에잇, 오늘은 그냥 재워주마. 대신 성화 꼭 되찾아 와라!'); } else P.gold -= 20;
      await fadeTo(1, 2); Snd.music('silence'); await wait(0.8); const s = stats(); P.hp = s.hp; P.mp = s.mp; Snd.sfx('heal'); await fadeTo(0, 2); Snd.music('village');
      await say('보리', '푹 잤냐? 얼굴이 훨씬 낫구나. 자, 오늘도 힘내라!');
    }, { dir: 0 }),
    NPC('traveler', 10, 5, 'refugee', async () => {
      if (!P.flags.ember2) await say('나그네', '북쪽 설원에는 「서리골」이라는 폐허가 있지. 15년 전 전쟁 때 하룻밤 새 불타버린 마을이야. 누가 불을 질렀는지는… 다들 쉬쉬하더군.');
      else await say('나그네', '설원 야영지에는 북쪽에서 내려온 사람들이 모여 있다더군. 거기 상인은 물건이 좋다고 소문났어.');
    }, { w: 1 }),
  ],
};
const shopStock = () => {
  const s = ['potion', 'ether', 'antidote', 'bomb', 'warp', 'staff1', 'sword1', 'robe1', 'armor1', 'ring1'];
  if (P.flags.ember1) s.push('hipotion', 'heatgem', 'forget');
  if (P.flags.ember2) s.push('hiether', 'staff2', 'sword2', 'robe2', 'armor2');
  return s;
};
MAPS.shop = {
  name: '한스 잡화점', music: 'village', ground: 'w', bg: 'temple',
  rows: ['HHHHHHHHHHHH', 'HYYHOHHOHYYH', 'HwwwwwwwwwwH', 'HKKKKKKwwwUH', 'HwwwwwwwwwwH', 'HwwwwwwwwwwH', 'HUwwwwwwwwUH', 'HwwwwwwwwwwH', 'HHHHH$HHHHHH'],
  legend: { '$': { t: 'D', e: WARP('village', 24, 14, 0) } },
  ev: [
    NPC('hans', 3, 2, 'shop', async () => {
      await say('한스', P.flags.stolen ? '이런 때일수록 준비가 중요하지. 천천히 골라 봐.' : '어서 와, 리안! 의식 전에 부적이라도 하나 사 갈래?');
      await openShop(shopStock(), '한스 잡화점');
    }),
  ],
};
// ======================= PLAINS =======================
MAPS.plains = {
  name: '엠버 평원', music: 'field', ground: '.', bg: 'plains', warpOk: 1,
  weather: () => P.flags.stolen && !P.flags.ending ? 'snow' : null,
  enc: (x, y) => x > 22 ? 'plainsE' : 'plains',
  rows: [
    'TTTTTTTTTTTTTTTTTTT11TTTTTTTTTMMMMM22MMM',
    'TTTTTTTTTTTTTTTT...==...TTTTTTMMMMM==MMM',
    'TTTTTTTTTTT.....,..==.....TTTTMMMMM==MMM',
    'TTTTTTTT......,,,..==.......TTMMMMM==MMM',
    'TTTTTT.......,,,,..==.........MMMMM==MMM',
    'TTTTT....~~..,,,...==.........MMMMM==MMM',
    'TTTT.....~~........==....."...rMMMM==MMM',
    'TTT......~~........==.............r==MMM',
    'TT.......~~........==================MMM',
    'T........~~........==............MMMMMMM',
    'T...,....~~...."...==..........r.MMMMMMM',
    'T..,,,...~~........==...!.......MMMMMMMM',
    'T..,,,...~~........==..........MMMMMMMMM',
    'T........~~........==.........MMMMMMMMMM',
    '3========BB=========================4MMM',
    '3========BB=========================4MMM',
    'T........~~.....................MMMMMMMM',
    'T..""....~~..........,,,.......MMMMMMMMM',
    'TT.......~~........T.....,,,....MMMMMMMM',
    'TT.......~~.......TTT............TMMMMMM',
    'TTT......~~........T.............TTMMMMM',
    'TTT......~~............,,,.......TTTMMMM',
    'TTTT.....~~..................TTTTTTTTTTT',
    'TTTT.....~~....""..........TTTTTTTTTTTTT',
    'TTTTT....~~.......5........TTTTTTTTTTTTT',
    'TTTTT....~~..............TTTTTTTTTTTTTTT',
    'TTTTTT...~~...........TTTTTTTTTTTTTTTTTT',
    'TTTTTTT..~~.......TTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTT.~~...TTTTTTTTTTTTTTTTTTTTTTTTTT',
    'TTTTTTTTT~~TTTTTTTTTTTTTTTTTTTTTTTTTTTTT'],
  legend: {
    '1': { t: '=', e: WARP('village', 15, 22, 3) },
    '2': { t: '=', e: WARP('snow', 19, 28, 3) },
    '3': { t: '=', e: WARP('forest', 38, 14, 1) },
    '4': { t: 'n', e: WARP('mines', 19, 27, 3) },
    '5': { e: CHEST('pl1', 'ether', 2) },
    '!': { t: 'S', e: SIGN('엠버 평원 갈림길\n← 속삭임 숲   → 잿불 광산\n↑ 하르벤   ↗ 서리 설원 고개') },
  },
  ev: [
    Object.assign({ x: 30, y: 14, gate: 'gateMine' }, iceGate('gateMine', 'ember1', '두꺼운 얼음이 광산으로 가는 길을 막고 있다. 평범한 불꽃으로는 녹지 않을 것 같다…', () => meltGate('gateMine', '이 정도 얼음쯤이야! 리안, 잠깐 비켜 봐!'))),
    Object.assign({ x: 30, y: 15, gate: 'gateMine' }, iceGate('gateMine', 'ember1', '두꺼운 얼음이 광산으로 가는 길을 막고 있다. 평범한 불꽃으로는 녹지 않을 것 같다…', () => meltGate('gateMine', '이 정도 얼음쯤이야! 리안, 잠깐 비켜 봐!'))),
    Object.assign({ x: 35, y: 3, gate: 'gateSnow' }, iceGate('gateSnow', 'ember2', '고개를 거대한 빙벽이 막고 있다. 바람의 불씨 하나로는 어림도 없어 보인다.', () => meltGate('gateSnow', '대지의 힘까지 얻었으니까… 이번엔 더 크게 간다아아!'))),
    Object.assign({ x: 36, y: 3, gate: 'gateSnow' }, iceGate('gateSnow', 'ember2', '고개를 거대한 빙벽이 막고 있다. 바람의 불씨 하나로는 어림도 없어 보인다.', () => meltGate('gateSnow', '대지의 힘까지 얻었으니까… 이번엔 더 크게 간다아아!'))),
    NPC('hermit', 16, 20, 'farmer', async () => {
      await say('은둔자', '허허, 화로지기 견습생이로구나. 늙은이의 잔소리 하나 들어보겠나?');
      await say('은둔자', '불꽃은 「열기」를 먹고 자란다. 불을 쓰고, 맞고, 버틸수록 열기가 쌓이지. 가득 찬 열기는 위대한 기술의 연료가 된다네.');
      await say('은둔자', '그리고 불에 강한 놈을 만나면 무작정 태우려 하지 말게. 열점을 노리든, 다른 불을 쓰든, 칼을 들든… 길은 여럿이야.');
    }, { dir: 0 }),
    CHEST.call(null, 'pl2', 'potion', 3) && Object.assign(CHEST('pl2', 'potion', 3), { x: 3, y: 11 }),
  ],
};
// ======================= FOREST =======================
MAPS.forest = {
  name: '속삭임 숲', music: 'forest', ground: '.', bg: 'forest', warpOk: 1, enc: (x, y) => (x <= 11 && y <= 7) ? null : 'forest',
  weather: null, tint: 'rgba(10,40,30,0.18)',
  rows: carveMap(40, 30, 'T', A => {
    A.path([[38, 14], [26, 14]], 2, '.');
    A.room(19, 11, 10, 8, '.');
    A.path([[21, 11], [21, 6]], 2, '.');
    A.room(12, 4, 12, 4, ',');
    A.path([[12, 6], [6, 6], [6, 7]], 2, '.');
    A.rect(2, 1, 9, 5, 'q'); A.rect(6, 6, 2, 2, 'q');
    A.path([[28, 11], [28, 4]], 2, '.');
    A.room(26, 1, 11, 4, '.');
    A.path([[23, 18], [23, 22]], 2, '.');
    A.room(13, 21, 15, 6, '.');
    A.rect(17, 23, 6, 2, '~');
    A.path([[13, 24], [6, 24]], 2, '.');
    A.room(2, 20, 7, 7, '.');
    A.deco('.', ',', 0.18, 12, 0, 40, 30); A.deco('.', '"', 0.04, 12, 0, 40, 30); A.deco(',', '"', 0.05, 12, 0, 40, 30);
    A.rect(38, 14, 2, 2, '.'); A.put(39, 14, '1'); A.put(39, 15, '1');
    A.put(6, 2, '2'); A.put(32, 2, '3'); A.put(15, 25, '4'); A.put(3, 21, '5'); A.put(36, 15, '!');
  }, 42),
  legend: {
    '1': { t: '.', e: WARP('plains', 1, 14, 2) },
    '2': { t: 'q', e: altarEv({ id: 'altar1', lit: () => !P.flags.ember1, cols: FIRE, light: { r: 60, col: 'rgba(255,160,80,' }, talk: async () => { if (P.flags.ember1) await say('', '불씨가 있던 자리에 따뜻한 재가 남아 있다.'); else await say('', '제단 위에서 작은 불씨가 바람에 흔들리고 있다. 거대한 뿌리가 그 앞을 막고 있다.'); } }) },
    '3': { e: CHEST('f1', 'staff1') },
    '4': { e: CHEST('f2', 'potion', 3) },
    '5': { e: CHEST('f3', 'ether', 2) },
    '!': { t: 'S', e: SIGN('속삭임 숲 — 길을 잃으면 바람 소리를 따라가라.\n(북서쪽: 바람의 사당)') },
  },
  ev: [
    { id: 'treant', x: 6, y: 4, solid: true, cond: () => !P.flags.ember1, draw: bigSpr('treant', 'treant', 1.6), talk: async () => treantScene(), bump: async () => treantScene() },
    NPC('nabi', 4, 24, null, async () => {
      Snd.sfx('talk');
      await say('', '덤불 속에서 작은 회색 고양이가 떨고 있다. 목에 달린 방울에 「나비」라고 적혀 있다.');
      await say('', '손바닥에 작은 불꽃을 피워 고양이를 감싸 주었다. 나비는 골골거리며 품에 안겼다.');
      P.flags.catFound = 1; P.flags.catQ = 1; Snd.sfx('item'); toast('나비를 찾았다! 미나에게 데려다주자.');
    }, { cond: () => !P.flags.catFound, spr: () => CAT[Math.floor(gameTime * 2) % 2] }),
    NPC('woodcutter', 22, 13, 'farmer', async () => {
      if (!P.flags.ember1) await say('나무꾼', '이봐, 조심해! 숲 북서쪽 오래된 돌 사당 근처에서 나무가 움직이는 걸 봤어! 나무가 말이야! 게다가 뿌리마다 서리가 잔뜩 끼어 있더라고.');
      else await say('나무꾼', '숲의 공기가 한결 따뜻해졌어. 네가 그 괴물 나무를 달래준 거지? 고맙다!');
    }, { w: 1 }),
  ],
};
// ======================= MINES =======================
MAPS.mines = {
  name: '잿불 광산', music: 'cave', ground: 'g', bg: 'cave', warpOk: 1, dark: 0.82, enc: (x, y) => (y >= 23 && x >= 13 && x <= 26) || y <= 6 ? null : 'mines',
  rows: carveMap(40, 30, 'C', A => {
    A.room(14, 22, 12, 6, 'g', 0.2);
    A.rect(19, 28, 2, 2, 'g'); A.put(19, 29, '1'); A.put(20, 29, '1');
    A.path([[19, 22], [19, 17]], 2, 'g');
    A.room(8, 9, 24, 9, 'g', 0.3);
    A.rect(8, 13, 24, 1, 'L'); A.rect(7, 13, 1, 1, 'L'); A.rect(32, 13, 1, 1, 'L'); A.rect(19, 13, 2, 1, 'B');
    A.rect(26, 15, 4, 1, 'L'); A.rect(10, 11, 3, 1, 'L');
    A.path([[8, 15], [3, 15], [3, 5]], 2, 'g');
    A.room(2, 2, 7, 4, 'g', 0.2);
    A.path([[31, 11], [35, 11], [35, 5]], 2, 'g');
    A.room(31, 2, 7, 4, 'g', 0.2);
    A.rect(33, 4, 3, 1, 'L'); A.rect(34, 4, 1, 1, 'B');
    A.path([[19, 9], [19, 6]], 2, 'g');
    A.rect(14, 1, 12, 5, 'q');
    A.rect(14, 3, 2, 1, 'L'); A.rect(24, 3, 2, 1, 'L');
    A.wallDeco('C', 'g', 'j', 0.12); A.wallDeco('C', 'q', 'j', 0.5);
    A.deco('g', 'X', 0.025, 0, 7, 40, 22);
    A.put(19, 2, '2'); A.put(36, 3, '3'); A.put(4, 3, '4'); A.put(30, 10, '5'); A.put(9, 16, '6');
    A.put(14, 25, '7'); A.put(24, 26, '!');
  }, 7),
  legend: {
    '1': { t: 'g', e: WARP('plains', 35, 14, 1) },
    '2': { t: 'q', e: altarEv({ id: 'altar2', lit: () => !P.flags.ember2, cols: ['#fff6d0', '#ffd080', '#e8a050', '#b06a30', '#6a3a1a'], light: { r: 80, col: 'rgba(255,190,100,' }, talk: async () => { if (P.flags.ember2) await say('', '제단의 돌이 아직 따뜻하다.'); else await say('', '흙빛 불씨가 무겁게 타오르고 있다.'); } }) },
    '3': { t: 'g', e: CHEST('m1', 'robe2') },
    '4': { t: 'g', e: CHEST('m2', 'heatgem', 2) },
    '5': { t: 'g', e: CHEST('m3', 'hipotion', 2) },
    '6': { t: 'g', e: CHEST('m4', 'gold', 400) },
    '7': { t: 'g', e: { solid: true, light: { r: 50, col: 'rgba(255,90,40,' }, draw: (e, x, y) => { ctx.fillStyle = '#3a2a24'; ctx.fillRect(x, y - 16, 32, 48); ctx.fillStyle = '#6a4a3a'; ctx.fillRect(x + 2, y - 14, 28, 44); ctx.fillStyle = P.flags.ending ? '#ff7a1a' : '#8a3a2a'; ctx.fillRect(x + 12, y - 4, 8, 8); ctx.fillRect(x + 14, y - 8, 4, 16); }, talk: async () => {
      if (!P.flags.ending) { await say('', '고대 문자가 새겨진 거대한 돌문이다. 안쪽에서 엄청난 열기가 느껴지지만, 꿈쩍도 하지 않는다.'); return; }
      if (P.flags.dragonDone) { await say('', '돌문 너머에서 고룡의 낮은 숨소리가 들린다.'); }
      else await say('이그니', '리안… 성화가 되살아나니까 문이 반응하고 있어! 안쪽에 엄청나게 오래된 불이 있어. …들어가 볼래?');
      if (await choose(['들어간다', '그만둔다'], { cancel: 1 }) === 0) await warpTo('lair', 10, 13, 3);
    } } },
    '!': { t: 'g', e: { solid: true, draw: (e, x, y) => ctx.drawImage(tileCanvas('S', 0, false, 0), x, y, TS, TS), talk: async () => say('', '잿불 광산 — 낙석 주의! 「불꽃 광석」은 설원 사람들이 비싸게 산다고 함.') } },
  },
  ev: [
    { id: 'golemB', x: 19, y: 4, solid: true, cond: () => !P.flags.ember2, draw: bigSpr('golem', 'golem_c', 1.5), light: { r: 60, col: 'rgba(160,120,255,' }, talk: async () => golemScene(), bump: async () => golemScene() },
    NPC('beni', 22, 24, 'merchant', async () => {
      await say('떠돌이 상인 베니', '흐흐, 이런 곳에서 손님이라니! 광부들 상대로 장사하다 갇혀버렸지 뭐야. 구경이나 하고 가.');
      await openShop(['potion', 'hipotion', 'ether', 'hiether', 'antidote', 'bomb', 'heatgem', 'warp', 'staff2', 'sword2', 'armor2', 'pendant'], '베니의 노점');
    }, { dir: 0 }),
    NPC('bold', 5, 3, 'miner', async () => {
      const f = P.flags;
      if (f.minerDone) { await say('볼드', '다리가 다 나으면 이 광산을 다시 열 거야. 그때 불꽃 광석 공짜로 줄게!'); return; }
      f.minerQ = 1;
      await say('볼드', '으윽… 낙석에 다리가 깔려서… 꼼짝도 못 하겠어. 혹시… 회복 물약 하나만 나눠줄 수 있겠나?');
      if (!(P.inv.potion > 0)) { await say('', '회복 물약이 없다… (회복 물약을 구해 오자)'); return; }
      if (await choose(['회복 물약을 준다', '나중에'], { cancel: 1 }) !== 0) return;
      P.inv.potion--; Snd.sfx('heal');
      await say('볼드', '후우… 살았다! 고맙네, 젊은 화염술사. 이거라도 받아 주게.');
      await give('charm'); f.minerDone = 1;
      await say('볼드', '그리고 하나 알려주지. 사당을 지키는 수정 골렘은 불을 튕겨내. 열기를 모았다가 한 번에 터뜨리든가, 물약을 넉넉히 챙겨 가게.');
    }, { dir: 0 }),
  ],
};
// ======================= LAIR (post-game) =======================
MAPS.lair = {
  name: '고룡의 둥지', music: 'cave', ground: 'g', bg: 'lair', dark: 0.55, darkCol: '30,6,4',
  rows: carveMap(20, 16, 'C', A => { A.room(3, 2, 14, 12, 'g', 0.3); A.rect(2, 7, 3, 2, 'L'); A.rect(15, 5, 3, 3, 'L'); A.rect(9, 14, 2, 2, 'g'); A.put(10, 15, '1'); A.put(9, 15, '1'); A.wallDeco('C', 'g', 'j', 0.3); }, 3),
  legend: { '1': { t: 'g', e: WARP('mines', 15, 25, 0) } },
  ev: [
    { id: 'dragonE', x: 10, y: 5, solid: true, cond: () => !P.flags.dragonDone, draw: bigSpr('dragon', 'dragon', 2), light: { r: 160, col: 'rgba(255,120,40,' }, talk: async () => dragonScene() },
    Object.assign(CHEST('lair1', 'megapotion', 3), { x: 4, y: 3 }),
  ],
};
// ======================= SNOWFIELD =======================
MAPS.snow = {
  name: '서리 설원', music: 'snow', ground: 's', bg: 'snow', warpOk: 1,
  weather: () => P.flags.ending ? 'snow' : 'blizzard',
  enc: (x, y) => (x <= 12 && y >= 18) ? null : 'snow',
  rows: carveMap(40, 30, 's', A => {
    A.rect(0, 0, 40, 1, 'P'); A.rect(0, 29, 40, 1, 'P'); A.rect(0, 0, 1, 30, 'P'); A.rect(39, 0, 1, 30, 'P');
    for (let i = 0; i < 70; i++) { const x = 1 + Math.floor(A.R() * 38), y = 1 + Math.floor(A.R() * 28); A.put(x, y, 'P'); }
    A.rect(3, 4, 8, 6, 'P'); A.rect(22, 18, 6, 4, 'P'); A.rect(30, 22, 8, 6, 'P'); A.rect(1, 1, 3, 3, 'P');
    A.room(14, 10, 10, 5, 'i', 0.4);
    A.room(1, 18, 12, 10, 's', 0); A.rect(1, 18, 12, 1, 'P'); A.rect(12, 18, 1, 6, 'P');
    A.path([[19, 28], [19, 22], [8, 22]], 2, 'p'); A.path([[19, 22], [19, 16]], 2, 'p'); A.path([[19, 9], [19, 1]], 2, 'p');
    A.rect(18, 15, 4, 1, 'p'); A.rect(14, 15, 10, 1, 'p'); A.path([[23, 15], [28, 15], [28, 12]], 1, 'p');
    A.rect(29, 6, 9, 9, 'I'); A.rect(30, 7, 7, 7, 'i'); A.rect(29, 12, 1, 2, 'i'); A.rect(28, 12, 1, 2, 'p');
    A.rect(19, 0, 2, 1, 'p'); A.put(19, 0, '1'); A.put(20, 0, '1'); A.rect(19, 29, 2, 1, 'p'); A.put(19, 29, '2'); A.put(20, 29, '2');
    A.put(3, 20, 'N'); A.put(6, 20, 'N'); A.put(9, 20, 'N'); A.put(6, 24, 'y'); A.put(10, 26, 'U'); A.put(2, 26, 'U');
    A.put(33, 8, '3'); A.put(35, 2, '4'); A.put(2, 12, '5'); A.put(26, 26, '6'); A.put(11, 19, '8'); A.put(17, 27, '!');
  }, 11),
  legend: {
    '1': { t: 'p', e: WARP('citadel', 14, 27, 3) },
    '2': { t: 'p', e: WARP('plains', 35, 1, 0) },
    '3': { t: 'i', e: altarEv({ id: 'altar3', lit: () => !P.flags.ember3, cols: ['#ffffff', '#cfeaff', '#7ab8f0', '#3a70c0', '#20408a'], light: { r: 70, col: 'rgba(140,200,255,' }, talk: async () => { if (P.flags.ember3) await say('', '얼음 제단에 작은 물방울이 맺혀 있다.'); else await say('', '푸른빛을 띤 불씨가 얼음 속에서도 꺼지지 않고 타오르고 있다.'); } }) },
    '4': { t: 's', e: CHEST('s1', 'staff3') },
    '5': { t: 's', e: CHEST('s2', 'hiether', 2) },
    '6': { t: 's', e: CHEST('s3', 'armor3') },
    '8': { t: 's', e: brazierEv() },
    '!': { t: 'S', e: SIGN('서리 설원 — ↙ 북방 피난민 야영지   ↑ 얼음 성채   → 서리의 사당') },
  },
  ev: [
    { id: 'giant', x: 33, y: 11, solid: true, cond: () => !P.flags.ember3, draw: bigSpr('yeti', 'yeti_g', 1.6), talk: async () => giantScene(), bump: async () => giantScene() },
    Object.assign({ x: 19, y: 2, gate: 'gateCit' }, iceGate('gateCit', 'ember3', '하늘까지 닿을 듯한 얼음 장벽이다. 세 불씨가 모두 있어야 녹일 수 있을 것 같다.', () => meltGate('gateCit', '세 불씨의 힘을 하나로…! 간다, 리안!'))),
    Object.assign({ x: 20, y: 2, gate: 'gateCit' }, iceGate('gateCit', 'ember3', '하늘까지 닿을 듯한 얼음 장벽이다. 세 불씨가 모두 있어야 녹일 수 있을 것 같다.', () => meltGate('gateCit', '세 불씨의 힘을 하나로…! 간다, 리안!'))),
    NPC('eldaS', 18, 4, 'elda', async () => { await say('엘다', '준비가 되었느냐? 성채 안에서는 돌아올 수 없을지도 모른다. 상처를 돌보고 가거라.'); const s = stats(); P.hp = s.hp; P.mp = s.mp; Snd.sfx('heal'); toast('HP·MP 회복'); }, { cond: () => P.flags.ember3 && !P.flags.kaelDone }),
    NPC('irma', 4, 23, 'hunter', async () => {
      const f = P.flags;
      if (f.wolfDone) { await say('이르마', '네 덕에 늑대들이 얌전해졌어. 장화는 잘 맞아?'); return; }
      if (!f.wolfQ) {
        await say('이르마', '하르벤에서 왔다고? 불꽃을 다루는 녀석이라니 반갑군. 여긴 북쪽 마을에서 피난 온 사람들의 야영지야.');
        await say('이르마', '서리 늑대들이 밤마다 야영지를 노려. 다섯 마리만 사냥해 주면, 내 아끼는 「신속의 장화」를 주지.');
        f.wolfQ = 1; f.wolfBase = P.kills.frostwolf || 0; toast('퀘스트: 서리 늑대 사냥'); return;
      }
      const n = (P.kills.frostwolf || 0) - f.wolfBase;
      if (n >= 5) { await say('이르마', '다섯 마리 전부? 대단한데! 약속한 장화다. 눈밭에서도 바람처럼 달릴 수 있을 거야.'); await give('boots'); f.wolfDone = 1; }
      else await say('이르마', `아직 ${5 - n}마리 남았어. 설원 어디서든 마주칠 거야.`);
    }, { dir: 0 }),
    NPC('otto', 8, 21, 'merchant', async () => {
      await say('상인 오토', '이런 눈보라 속에서도 장사는 계속되어야지! 북방 최고의 물건들이야.');
      await openShop(['hipotion', 'megapotion', 'hiether', 'elixir', 'antidote', 'bigbomb', 'heatgem', 'warp', 'forget', 'staff3', 'sword3', 'robe3', 'armor3', 'frostring', 'pendant'], '오토의 북방 상점');
    }, { dir: 0 }),
    NPC('elder', 9, 24, 'refugee', async () => {
      if (!P.flags.ember3) { await say('피난민 노인', '카엘… 그 아이를 안다고? 서리골 대장장이의 아들이었지. 그 밤 이후로 죽은 줄로만 알았는데…'); await say('피난민 노인', '그 아이가 성채의 주인이 되어 우리 같은 서리골 생존자들을 거둬줬다는 소문이 있었네. 그런데 이 지독한 눈보라는… 정말 그 아이가 부른 걸까.'); }
      else await say('피난민 노인', '부탁하네, 젊은이. 카엘을… 그 아이를 구해주게. 그 아이는 원래 누구보다 다정한 아이였어.');
    }, { dir: 2 }),
    NPC('kid', 4, 26, 'child2', async () => {
      const f = P.flags;
      if (f.oreDone) { await say('피난민 아이', '광석 난로 덕분에 밤에도 안 추워! 고마워, 불꽃 오빠!'); return; }
      await say('피난민 아이', '추워… 엄마가 「불꽃 광석」만 있으면 따뜻한 난로를 만들 수 있댔어. 세 개만 있으면 되는데…'); f.oreQ = 1;
      if ((P.inv.ore || 0) >= 3) {
        if (await choose(['불꽃 광석 3개를 준다', '나중에'], { cancel: 1 }) === 0) { P.inv.ore -= 3; await say('피난민 아이', '우와아! 따뜻해! 이거, 우리 아빠가 숨겨둔 거야. 오빠 가져!'); await give('elixir'); await give('hiether', 2); f.oreDone = 1; }
      } else await say('', '(불꽃 광석은 광산의 코볼트나 골렘이 가지고 있는 것 같다)');
    }, { dir: 0 }),
    { id: 'campfire', x: 6, y: 24, solid: true, talk: async () => { await say('', '모닥불이 타닥타닥 타오르고 있다. 잠시 쉬어 갈까?'); if (await choose(['쉰다', '그만둔다'], { cancel: 1 }) === 0) { await fadeTo(1, 3); const s = stats(); P.hp = s.hp; P.mp = s.mp; Snd.sfx('heal'); await wait(0.4); await fadeTo(0, 3); await say('', 'HP와 MP가 모두 회복되었다.'); } } },
  ],
};
// ======================= CITADEL =======================
MAPS.citadel = {
  name: '얼음 성채', music: 'citadel', ground: 'F', bg: 'citadel', warpOk: 1, dark: 0.45, darkCol: '4,8,24', enc: (x, y) => (y >= 25) || (y <= 11 && x >= 10 && x <= 19) ? null : 'citadel',
  rows: carveMap(30, 30, 'W', A => {
    A.rect(10, 22, 10, 6, 'F'); A.rect(14, 28, 2, 2, 'F'); A.put(14, 29, '1'); A.put(15, 29, '1');
    A.rect(14, 12, 2, 10, 'F');
    A.rect(3, 16, 24, 3, 'F');
    A.rect(3, 4, 3, 12, 'F'); A.rect(24, 4, 3, 12, 'F');
    A.rect(3, 4, 7, 3, 'F'); A.rect(20, 4, 7, 3, 'F');
    A.rect(10, 2, 10, 10, 'F'); A.rect(14, 1, 2, 1, 'V');
    A.rect(1, 20, 5, 6, 'F'); A.rect(5, 18, 1, 2, 'F');
    A.rect(24, 20, 5, 6, 'F'); A.rect(24, 18, 1, 2, 'F');
    A.rect(14, 3, 2, 9, 'm');
    for (const [x, y] of [[7, 17], [11, 16], [18, 18], [22, 17], [4, 9], [25, 11], [12, 23], [17, 25], [2, 23], [27, 22]]) A.put(x, y, 'I');
    A.wallDeco('W', 'F', 'J', 0.2); A.wallDeco('W', 'm', 'J', 0.6);
    A.put(2, 21, '2'); A.put(27, 21, '3'); A.put(4, 5, '4'); A.put(25, 5, '5'); A.put(27, 25, '6'); A.put(1, 25, '7');
    A.put(14, 1, '9'); A.put(15, 1, '9');
  }, 5),
  legend: {
    '1': { t: 'F', e: WARP('snow', 19, 1, 0) },
    '2': { t: 'F', e: CHEST('c1', 'staff4') },
    '3': { t: 'F', e: CHEST('c2', 'sword4') },
    '4': { t: 'F', e: CHEST('c3', 'robe4') },
    '5': { t: 'F', e: CHEST('c4', 'armor4') },
    '6': { t: 'F', e: CHEST('c5', 'elixir') },
    '7': { t: 'F', e: CHEST('c6', 'megapotion', 2) },
    '9': { t: 'V', e: WARP('throne', 10, 14, 3, async () => { if (P.flags.sirinDone) return true; await say('', '대사제 시린이 길을 막고 있다.'); return false; }) },
  },
  ev: [
    NPC('defector', 26, 23, 'cultist', async () => {
      await say('교단원', '…넌 하르벤의 화염술사구나. 베지 마! 나는 그저… 서리골 출신이라 카엘님을 따랐을 뿐이야.');
      await say('교단원', '요즘 카엘님은 이상해. 왕좌 뒤의 「심장」 앞에서 밤새 이야기를 나누셔. 그런데… 대답하는 목소리가 들려. 카엘님 목소리를 흉내 내는 차가운 목소리가.');
      if (!P.flags.defGift) { P.flags.defGift = 1; await say('교단원', '이거라도 가져가. 카엘님을… 부디 데려와 줘.'); await give('hipotion', 2); }
    }, { dir: 1 }),
    { id: 'rest', x: 15, y: 13, solid: true, light: { r: 80, col: 'rgba(255,170,80,' }, draw: (e, x, y) => { ctx.drawImage(tileCanvas('A', 0, false, 0), x, y, TS, TS); if (P.flags.restLit) drawFlame(x + 16, y + 10, 1, FIRE); }, talk: async () => {
      if (!P.flags.restLit) { await say('이그니', '꺼진 화로다! 잠깐만… 후우~'); P.flags.restLit = 1; Snd.sfx('fire'); flash('#ffb02e', 0.4); }
      await say('', '화로의 불꽃이 몸을 데운다. HP와 MP가 회복되었다.'); const s = stats(); P.hp = s.hp; P.mp = s.mp; Snd.sfx('heal');
      await say('', '모험을 기록할까?'); if (await choose(['기록한다', '그만둔다'], { cancel: 1 }) === 0) { saveGame(); await say('', '기록했다.'); }
    } },
    NPC('sirin', 14, 5, 'priest', async () => sirinScene(), { cond: () => !P.flags.sirinDone, dir: 0, bump: async () => sirinScene() }),
  ],
};
MAPS.throne = {
  name: '서리의 왕좌', music: () => P.flags.kaelDone ? 'citadel' : 'citadel', ground: 'F', bg: 'throne', dark: 0.35, darkCol: '4,8,30',
  rows: carveMap(20, 16, 'W', A => { A.rect(2, 2, 16, 13, 'F'); A.rect(9, 2, 2, 13, 'm'); A.rect(9, 15, 2, 1, 'F'); A.put(9, 15, '1'); A.put(10, 15, '1'); A.wallDeco('W', 'F', 'J', 0.5); A.put(5, 6, 'I'); A.put(14, 6, 'I'); A.put(5, 10, 'I'); A.put(14, 10, 'I'); }, 9),
  legend: { '1': { t: 'F', e: WARP('citadel', 14, 2, 0) } },
  ev: [
    { id: 'heartE', x: 9, y: 2, solid: true, cond: () => !P.flags.kaelDone, draw: (e, x, y) => { const s = monSprite('heart', 'heart').n; const sc = 2 + Math.sin(gameTime * 3) * 0.1; ctx.drawImage(s, Math.round(x + 32 - s.width * sc / 2), Math.round(y + 24 - s.height * sc / 2), s.width * sc, s.height * sc); }, light: { r: 140, col: 'rgba(120,190,255,' } },
    NPC('kaelK', 10, 5, 'kael', null, { cond: () => !P.flags.kaelDone }),
    NPC('eldaK', 10, 14, 'elda', null, { cond: () => P.flags.kScene === 1 }),
    NPC('eldaKw', 10, 6, 'eldaWeak', null, { cond: () => P.flags.kScene === 2 }),
  ],
  onEnter: async () => { if (!P.flags.kaelDone) await kaelScene(); },
};
