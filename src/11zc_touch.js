// ===================== 「네 가지 손길」 (IDEAS 49차-1) =====================
// Six small niches in the side corridors, each opened by one attribute at 12 (skills in that tree + weapon):
//   힘 a wedged cart to push (mines1, mines2) · 지능 an old hearth-keeper rune to read (forest, snow1)
//   정신 a grate only the ember spirit can slip through (citadel1) · 인내 a red-hot iron door (snow2)
// Never on the main road, never a gate: too low a value only shows "힘 9/12" and, if a weapon in the bag would do, its name.
// The doorway is rock ('#') in the map until its flag is set; World.load writes the right tiles before building the grid.
// New flags only: tch1..tch6, tchSeen (bit per spot tried), tchDone. Rian's run only.
const TOUCH_NEED = 12;
// wall: column of the closed doorway · floor: lowest open row · dir: which way the niche goes · ext: open cells between the
// corridor and the doorway (ladders and gates hug the walls; ↑ next to a ladder climbs instead of touching)
const TOUCH = [
  { map: 'forest', k: 'int', wall: 27, floor: 22, dir: -1, ext: 2, prop: 'tch_rune', where: '속삭임 숲 아래 굴', box: CHEST('tch1', 'hipotion', 2) },
  { map: 'mines1', k: 'str', wall: 17, floor: 22, dir: -1, ext: 2, prop: 'tch_cart', where: '잿불 광산 상층 아래 굴', box: CHEST('tch2', 'gold', 80) },
  { map: 'mines2', k: 'str', wall: 3, floor: 24, dir: -1, ext: 0, len: 2, prop: 'tch_cart', where: '잿불 광산 심층 아래 굴', box: CHEST('tch3', 'ore', 2) },
  { map: 'snow1', k: 'int', wall: 49, floor: 20, dir: -1, ext: 2, prop: 'tch_rune', where: '서리 설원 아래 굴', box: CHEST('tch4', 'hiether', 2) },
  { map: 'snow2', k: 'end', wall: 75, floor: 22, dir: 1, ext: 0, prop: 'tch_iron', where: '서리의 사당 가는 길 아래 굴', box: CHEST('tch5', 'gold', 120) },
  { map: 'citadel1', k: 'spi', wall: 17, floor: 22, dir: -1, ext: 2, prop: 'tch_grate', where: '얼음 성채 외성 아래 굴', box: CHEST('tch6', 'hipotion', 3) },
];
const TOUCH_TEXT = {
  str: { look: '바퀴 빠진 광석 수레가 옆굴 입구에 꽉 끼어 있다. 힘으로 밀면 움직일 것 같다.', low: '(어깨를 대고 밀어 본다. …꿈쩍도 안 한다.)', ok: '(어깨를 대고, 발꿈치에 힘을 싣는다.)', open: '수레가 끼익 소리를 내며 안쪽으로 밀려나 부서진다. 옆굴이 열렸다.' },
  int: { look: '벽 한 칸에만 옛 화로지기의 룬이 새겨져 있다. 읽을 수 있다면 뜻이 있을 것 같다.', low: '(…아는 글자가 드문드문 보인다. 문장이 이어지지 않는다.)', ok: '(「불씨를 아는 자에게, 돌은 문이다.」 …읽었다.)', open: '룬이 차례로 붉게 빛나고, 벽이 소리 없이 내려앉는다.' },
  spi: { look: '쇠창살 너머에 손잡이가 보인다. 사람은 못 지나가지만, 작은 불씨 하나라면 틈을 지날 수 있겠다.', low: '(불씨를 띄워 보낸다. …창살을 넘기 전에 꺼진다.)', ok: '(숨을 고르고 불씨를 띄운다. 창살 사이로, 천천히.)', open: '불씨가 손잡이에 내려앉아 지그시 누른다. 쇠창살이 위로 말려 올라간다.' },
  end: { look: '벌겋게 달아오른 쇠문이다. 손잡이도 문과 함께 달아 있다. 맨손으로 버텨야 열린다.', low: '(손을 댔다가 바로 뗀다. …아직은 못 버틴다.)', ok: '(이를 물고 손잡이를 쥔다. 뜨겁다. 그래도 놓지 않는다.)', open: '쇠문이 무겁게 돌아간다. 손바닥은 붉지만, 데지는 않았다.' },
};
const TOUCH_COL = { str: ['#94663e', '#bf9058', '#6e6284'], int: ['#ffa630', '#ffe070'], spi: ['#ffa630', '#fffaf0'], end: ['#ef6a3a', '#ffa630', '#6e6284'] };
const touchCount = () => TOUCH.filter((T, i) => P.flags['tch' + (i + 1)]).length;
// the strongest reason to come back: a weapon in the bag that would lift the attribute to the mark
function touchWeapon(k) {
  const now = attrs()[k] - ((EQUIP[P.eq.wpn] || {})[k] || 0);
  return Object.keys(P.owned).filter(id => P.owned[id] > 0 && EQUIP[id] && EQUIP[id].slot === 'wpn' && now + (EQUIP[id][k] || 0) >= TOUCH_NEED)[0] || null;
}
function touchTiles(T, open, set) { for (let r = 0; r < 2; r++) set(T.wall, T.floor - r, open ? '.' : '#'); }

// ---- drawings: one doorway (32x64), 2 px grid, 32-colour palette (placeholder until REQ-ART-052) ----
defProp('tch_cart', 32, 64, (R) => {
  R(0, 0, 32, 64, '#1e1830'); R(2, 4, 12, 10, '#6e6284'); R(4, 4, 8, 2, '#9a90aa'); R(14, 2, 14, 12, '#4e4264'); R(16, 2, 8, 2, '#6e6284'); R(6, 12, 18, 8, '#6e6284'); R(8, 12, 8, 2, '#9a90aa');
  R(0, 20, 32, 28, '#6e4630'); R(2, 22, 28, 4, '#94663e'); R(2, 32, 28, 2, '#4a2e22'); R(2, 42, 28, 2, '#4a2e22'); R(2, 20, 4, 28, '#4e4264'); R(26, 20, 4, 28, '#4e4264'); R(0, 18, 32, 4, '#6e6284');
  R(4, 48, 24, 4, '#342a48'); R(4, 52, 10, 10, '#4e4264'); R(6, 54, 6, 6, '#9a90aa'); R(20, 56, 10, 6, '#4e4264'); R(22, 58, 6, 2, '#9a90aa');
});
defProp('tch_rune', 32, 64, (R) => {
  R(0, 0, 32, 64, '#4e4264'); R(2, 2, 28, 60, '#6e6284'); R(2, 2, 28, 2, '#9a90aa'); R(2, 2, 2, 60, '#9a90aa'); R(6, 8, 20, 48, '#342a48');
  R(14, 12, 4, 12, '#ef6a3a'); R(10, 16, 4, 4, '#ef6a3a'); R(18, 14, 4, 4, '#ffa630'); // flame
  R(10, 28, 12, 2, '#ef6a3a'); R(10, 28, 2, 8, '#ef6a3a'); R(20, 28, 2, 8, '#ffa630'); R(14, 34, 4, 2, '#ffa630'); // hearth
  R(14, 42, 4, 10, '#ef6a3a'); R(10, 42, 12, 2, '#ffa630'); R(10, 48, 12, 2, '#ef6a3a');
});
defProp('tch_grate', 32, 64, (R) => {
  R(0, 0, 32, 64, '#0d0a14'); R(20, 26, 4, 14, '#94663e'); R(18, 24, 8, 4, '#bf9058');
  for (let x = 2; x < 32; x += 10) { R(x, 0, 4, 64, '#4a7eb6'); R(x, 0, 2, 64, '#82b6e2'); }
  R(0, 6, 32, 4, '#2e5284'); R(0, 48, 32, 4, '#2e5284');
});
defProp('tch_iron', 32, 64, (R) => {
  R(0, 0, 32, 64, '#5a1424'); R(2, 2, 28, 60, '#8e2230'); R(6, 8, 20, 20, '#c63a34'); R(6, 36, 20, 20, '#c63a34'); R(10, 12, 12, 12, '#ef6a3a'); R(10, 40, 12, 12, '#ef6a3a'); R(14, 44, 4, 4, '#ffa630'); R(14, 16, 4, 4, '#ffa630');
  R(0, 30, 32, 4, '#5a1424'); R(4, 28, 6, 8, '#ffa630'); R(4, 28, 6, 2, '#ffe070');
});

// ---- carve and place ----
TOUCH.forEach((T, i) => {
  const m = MAPS[T.map], n = i + 1, len = T.len || 3, put = (x, y, ch) => patchCell(T.map, x, y, ch);
  for (let r = 0; r < 3; r++) {
    for (let j = 1; j <= len; j++) put(T.wall + T.dir * j, T.floor - r, '.');
    for (let j = 1; j <= T.ext; j++) put(T.wall - T.dir * j, T.floor - r, '.');
  }
  const box = String.fromCharCode(0xE100 + i * 2), door = String.fromCharCode(0xE101 + i * 2); // private-use letters: never clash with a map legend
  put(T.wall + T.dir * len, T.floor, box); m.legend[box] = T.box;
  put(T.wall - T.dir, T.floor, door);
  m.legend[door] = { e: { type: 'obj', id: 'touch' + n, x: T.wall * TS + TS / 2, r: 48, prop: T.prop, cond: () => !isKael() && !P.flags['tch' + n], talk: () => touchTalk(T, n) } };
});
{
  const ld = World.load;
  World.load = function (id) {
    TOUCH.forEach((T, i) => { if (T.map === id) touchTiles(T, !isKael() && P.flags['tch' + (i + 1)], (x, y, c) => patchCell(id, x, y, c)); });
    return ld.apply(this, arguments);
  };
}

async function touchTalk(T, n) {
  const f = P.flags, v = attrs()[T.k], nm = ATTR[T.k].name, X = TOUCH_TEXT[T.k];
  await say('', X.look);
  if (v < TOUCH_NEED) {
    await say(R_(), X.low);
    const w = touchWeapon(T.k);
    toast(`${nm} ${v}/${TOUCH_NEED}`, ATTR[T.k].col);
    if (w) toast(`가방의 「${EQUIP[w].name}」 — 이 무기라면 열 수 있다`, UI.accent);
    else if (!f.tchSeen) toast(`${nm}: ${BRANCH_NAME[ATTR[T.k].tree]} 기술이나 무기로 오른다`, UI.dim);
    f.tchSeen |= 1 << (n - 1); return;
  }
  await say(R_(), X.ok);
  f.tchSeen |= 1 << (n - 1); f['tch' + n] = 1;
  touchTiles(T, true, (x, y, c) => { World.grid[y][x] = c; });
  Snd.sfx(T.k === 'int' ? 'learn' : 'boom'); shake(T.k === 'str' ? 5 : 3);
  emit(T.wall * TS + TS / 2, (T.floor + 1) * TS - 32, 22, { cols: TOUCH_COL[T.k], smin: 40, smax: 150, grav: T.k === 'spi' ? -60 : 260, size: 4, lmax: 0.7, layer: 1 });
  await say('', X.open);
  if (touchCount() < TOUCH.length || f.tchDone) return;
  f.tchDone = 1; gainExpW(300);
  await say('이그니', '이걸로 여섯 군데 다야! 밀고, 읽고, 띄우고, 버티고… 리안, 네 손은 하나가 아니구나?');
  await say(R_(), '하나 맞아. 배운 게 여러 개인 거지.');
  toast('네 가지 손길 6/6 · EXP 300', UI.accent);
}
{ // quest log line (side)
  const ql = questList;
  questList = function () {
    const q = ql(), f = P.flags;
    if (f.tchSeen && !isKael()) {
      const known = TOUCH.filter((T, i) => (f.tchSeen >> i & 1) && !f['tch' + (i + 1)]); // tried but still shut
      q.push(['네 가지 손길', f.tchDone ? '완료' : `능력치 ${TOUCH_NEED}로 여는 옆굴 (${touchCount()}/${TOUCH.length})` + (known.length ? `: ${known.slice(0, 2).map(T => `${T.where}(${ATTR[T.k].name})`).join(' · ')}` : ''), !!f.tchDone]);
    }
    return q;
  };
}
