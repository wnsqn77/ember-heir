// ===================== 그을린 오솔길 (사용자 지시: 맵과 몬스터 추가) =====================
// 속삭임 숲 오른쪽 끝 → 이 맵 → 잿불 광산 상층. 갱도 문은 평원 광산 입구와 같은 얼음이라(gateMine) 어느 쪽에서 녹여도 둘 다 열린다(60차-4).
// 그림은 기존 숲 그림을 'ember' 색으로 바꿔 쓴다. 전용 그림은 handoff/dev_outbox.md REQ-DEV-001/002.
THEMES.ashwood = { top: '#6a4a3a', topL: '#8a6a4a', topD: '#3a2418', dirt: '#3a2418', dirtL: '#52321e', dirtD: '#1e100a', plat: 'wood', bg: 'ashwood' };
TS_SPEC.ashwood = Object.assign({}, TS_SPEC.forest, { mode: 'ember', plat: ['tw_top_wood', 0, 0, 'ember'] });
// 배경: 디자인팀 RES-DSN-004 그을린 숲 3층 + 연기 빛줄기(32색, 불투명 픽셀이라 그냥 덮어 그림)
BG_SPEC.ashwood = { mist: ['#5a1424', 0.45, 40], sky: '#1a0606', canopy: 1, layers: [['burnt_back', 0.08, 60], ['burnt_middle', 0.2, 40], ['burnt_lights', 0.25, 40], ['burnt_front', 0.35, 20]] };
AMBIENT.ashwood = { n: 16, up: 1, w: 2, a: 0.8, cols: ['#ffa630', '#ef6a3a', '#9a90aa'] }; // 떠오르는 불씨와 재
[['btree1', 'cem_tree_1'], ['btree2', 'cem_tree_2'], ['btree3', 'cem_tree_3'], ['bbush', 'cem_bush_large'], ['bbush2', 'cem_bush_small'], ['bstatue', 'cem_statue'], ['bgrave', 'cem_stone_2']].forEach(([n, k]) => defImgProp(n, k, { mode: 'ember' }));
// REQ-ART-008 (제미나이): 그을린 오솔길 소품. 그림 자체가 불탄 색이라 색 바꾸기 없이.
[['bstump', 'ap_burnt_stump'], ['blog', 'ap_burnt_log'], ['bash', 'ap_ash_pile']].forEach(([n, k]) => defImgProp(n, k));
defImgProp('bember', 'ap_ember', { light: [7, 3, 60, 'rgba(255,140,60,'] });

// 새 몬스터 3종 — 숲(늑대 110/14/4)과 광산(해골 광부 170/22/10) 사이 수치. fire < 1 = 화염 내성.
ENEMIES.ashwolf = { name: '잿늑대', sp: { key: 'pl_m_ashwolf', fps: 10, scale: 1 }, art: 'wolf', pal: 'wolf_b', ai: 'dash', hp: 150, atk: 18, def: 6, spd: 85, exp: 18, gold: 10, fire: 0.8, drop: [['potion', 0.08], ['fang', 0.04]], aggro: 260 };
ENEMIES.cinderwisp = { name: '재 망령', sp: { key: 'pl_m_cinderwisp', fps: 6, scale: 1 }, art: 'moth', pal: 'moth', ai: 'fly', hp: 140, atk: 21, def: 7, spd: 90, exp: 18, gold: 11, fire: 0.7, drop: [['ether', 0.08]], aggro: 300 };
ENEMIES.charbrute = { name: '숯덩이 괴물', sp: { key: 'pl_m_charbrute', atk: 'pl_m_charbrute_atk', fps: 6, scale: 1 }, art: 'shroom', pal: 'shroom', ai: 'walk', hp: 200, atk: 24, def: 11, spd: 40, exp: 24, gold: 20, fire: 0.6, drop: [['ore', 0.15], ['hipotion', 0.04]], aggro: 240 };

MAPS.ashpath = {
  name: '그을린 오솔길', theme: 'ashwood', bg: 'ashwood', music: 'forest', warpOk: 1, lv: [11, 13],
  left: ['forest', 'R'],
  dark: 0.3, darkCol: '20,6,4',
  rows: level(84, 16, A => {
    A.ground(0, 14, 13); A.ground(15, 20, 11); A.plat(16, 20, 8); A.ground(21, 30, 13); A.plat(23, 28, 9);
    A.ground(31, 36, 14); A.fill(32, 13, 35, 13, '^'); A.plat(31, 36, 10);
    A.ground(37, 50, 12); A.plat(40, 45, 8); A.plat(46, 50, 5); A.ladder(47, 6, 11);
    A.ground(51, 58, 14); A.plat(52, 57, 10);
    A.ground(59, 83, 13); A.plat(64, 69, 9); A.plat(72, 76, 7);
    A.put(2, 12, '<');
    A.on(5, '!'); A.on(11, 'c'); A.on(18, 'w'); A.put(18, 7, 'C'); A.on(26, 'g'); A.put(25, 6, 'b');
    A.put(34, 8, 'b'); A.on(42, 'w'); A.put(48, 4, 'D'); A.on(54, 'g'); A.put(60, 7, 'b');
    A.on(66, 'w'); A.on(70, 'g'); A.put(74, 6, 'E'); A.put(78, 9, 'b'); A.on(81, 'M');
  }),
  mons: { w: 'ashwolf', b: 'cinderwisp', g: 'charbrute' },
  props: [['btree1', 3, 12], ['bbush', 9, 12], ['btree3', 22, 12], ['bgrave', 29, 12], ['btree2', 39, 11], ['bbush2', 44, 11], ['btree1', 56, 13], ['bstatue', 62, 12], ['btree3', 68, 12], ['bbush', 77, 12],
    ['bstump', 14, 12], ['bash', 25, 12], ['blog', 18, 10], ['bember', 47, 11], ['bstump', 52, 13], ['bash', 65, 12], ['bember', 73, 12]],
  legend: {
    '!': SIGN('그을린 오솔길 — 숲과 광산을 잇던 나무꾼 길. 몇 해 전 산불에 모두 타 버렸다.'),
    'c': SAVE({ prop: 'campfire' }),
    'C': CHEST('a1', 'potion', 3), 'D': CHEST('a2', 'gold', 300), 'E': CHEST('a3', 'hiether', 1),
    'M': DOOR('mines1', 'L', { prop: 'mine', sp: 'R', lock: () => !!P.flags.gateMine,
      locked: () => P.flags.ember1 ? MAPS.plains.legend.M.e.locked() // the same order as the plains gate: tomb, seal, then Igni melts it
        : say('', '무너진 옛 갱도다. 안쪽이 얼음으로 꽉 막혀 있다. 지금 불로는 녹지 않을 것 같다.') }),
  },
};
MAPS.ashpath.legend.M.e.gate = 'gateMine'; // drawn as an ice wall until it melts
// 숲 오른쪽 끝에 출구를 내고, 광산 상층 왼쪽 끝을 이 맵으로 잇는다.
MAPS.forest.right = ['ashpath', 'L'];
MAPS.forest.rows = MAPS.forest.rows.map((r, y) => y === 13 ? r.slice(0, 148) + '>' + r.slice(149) : r);
MAPS.mines1.left = ['ashpath', 'R'];
