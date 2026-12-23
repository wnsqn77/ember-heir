// ===================== GROUND DECOR (사용자 지시: 맵의 시각적 밀도가 낮고 단조로움) =====================
// 지면 위에 작은 픽셀 장식(풀, 꽃, 버섯, 돌, 수정, 뼈, 눈더미 …)을 테마별로 흩뿌린다.
// 타일 좌표 해시로 고정 배치(매 프레임 같은 자리), 32색 팔레트만 씀. 충돌·판정과는 무관한 그림뿐.
// 전용 타일·소품 그림은 디자인팀 요청 REQ-DEV-001/005 (handoff/dev_outbox.md).
const DECOR_PAT = { // rows top→bottom, 1 char = 1 art px (2x2 screen px); '.' = empty; 'k' = ink outline
  flower: ['.kkk..', 'kfyfk.', '.kfk..', '..ak.k', '.kak.a', '..ka.k', '..ak..'],
  flowers: ['kk...kk.', 'fyk.kfyk', 'kk.kkkk.', '.ak.kak.', '.akkak..', '..aaak..'],
  rock: ['..kkkk..', '.kSSssk.', 'kSsssssk', 'ksssssdk', 'kssssddk'],
  stones: ['.kkk.....', 'kSsk.kkk.', 'kssdkSssk', 'kssdksssdk'],
  shroom: ['.kkkk..', 'krwrrk.', 'krrrwrk', '.kkakk.', '..kak..', '..kak..'],
  shrooms: ['.kkk.....', 'krwrk.kk.', '.kak.krrk', '.kak..kak', '.kak..kak'],
  fern: ['k.....k', 'ak.k.ka', '.akakak', '..aaa..', 'k.kak.k', 'akkakka', '.aaaaa.'],
  stump: ['.kkkkk.', 'kwwdwwk', 'kwdddwk', 'kwwwwwk', 'kwdwwdk', 'kwdwwdk'],
  embers: ['.k...', 'kek.k', '.k.ke', '....k'],
  ash: ['..kkk..', '.kdddk.', 'kdddddk'],
  crystal: ['..k..', '.kCk.', '.kCck', 'kcCck', 'kcCck', 'kkkkk'],
  bone: ['kk...kk', 'wwkkkww', 'kwwwwwk', 'wwkkkww', 'kk...kk'],
  mound: ['...kkk...', '.kkWWwk..', 'kWWwwwwkk', 'kwwwwwwwk'],
  shard: ['..k.', '.kIk', '.kIi', 'kiIi', 'kiIi', 'kkkk'],
  twig: ['k....k', 'tk..kt', '.tkkt.', '..tt..', '..tk..'],
  candle: ['.y.', 'kyk', 'kwk', 'kwk', 'kwk', 'kkk'],
  rubble: ['..kkk..', '.kSssk.', 'kssskkk', 'kssksSk', 'kkkksdk'],
};
const DECOR_THEME = { // [pattern, colours, weight]; k (ink outline) is added automatically
  plains: [['flower', { f: '#ffe070', y: '#ffa630', a: '#52783a' }, 2], ['flowers', { f: '#d4cede', y: '#ffe070', a: '#52783a' }, 2], ['rock', { s: '#9a90aa', S: '#d4cede', d: '#6e6284' }, 1], ['stones', { s: '#9a90aa', S: '#d4cede', d: '#6e6284' }, 1]],
  town: [['flowers', { f: '#ffa630', y: '#ffe070', a: '#52783a' }, 2], ['stones', { s: '#9a90aa', S: '#d4cede', d: '#6e6284' }, 1]],
  forest: [['fern', { a: '#8cae52' }, 3], ['shroom', { r: '#c63a34', w: '#fffaf0', a: '#e6c48e' }, 2], ['shrooms', { r: '#ef6a3a', w: '#fffaf0', a: '#e6c48e' }, 1], ['rock', { s: '#6e6284', S: '#9a90aa', d: '#4e4264' }, 1], ['stump', { w: '#94663e', d: '#6e4630' }, 1]],
  ashwood: [['stump', { w: '#4a2e22', d: '#2a1a18' }, 2], ['ash', { d: '#6e6284' }, 2], ['embers', { e: '#ffa630' }, 2], ['twig', { t: '#4a2e22' }, 2], ['rock', { s: '#4e4264', S: '#6e6284', d: '#342a48' }, 1]],
  cave: [['rock', { s: '#6e6284', S: '#9a90aa', d: '#4e4264' }, 3], ['stones', { s: '#6e6284', S: '#9a90aa', d: '#4e4264' }, 2], ['crystal', { c: '#ef6a3a', C: '#ffe070' }, 2], ['bone', { w: '#d4cede' }, 1]],
  lair: [['rock', { s: '#8e2230', S: '#c63a34', d: '#5a1424' }, 2], ['crystal', { c: '#ef6a3a', C: '#ffe070' }, 2], ['bone', { w: '#e6c48e' }, 2]],
  snow: [['twig', { t: '#6e4630' }, 2], ['shard', { i: '#4a7eb6', I: '#c4e8ff' }, 2], ['rock', { s: '#6e6284', S: '#d4cede', d: '#4e4264' }, 2], ['mound', { w: '#9a90aa', W: '#fffaf0' }, 1]],
  ice: [['shard', { i: '#4a7eb6', I: '#c4e8ff' }, 3], ['rubble', { s: '#2e5284', S: '#82b6e2', d: '#1e3458' }, 2]],
  throne: [['shard', { i: '#4a7eb6', I: '#c4e8ff' }, 2], ['rubble', { s: '#1e3458', S: '#4a7eb6', d: '#121c38' }, 2]],
  temple: [['rubble', { s: '#6e6284', S: '#9a90aa', d: '#4e4264' }, 2], ['candle', { y: '#ffe070', w: '#e6c48e' }, 1]],
};
// Gemini theme props (REQ-ART-010): '@key' entries draw the image at 2x; wide ones need ground on the next tile too
DECOR_THEME.plains.push(['@prop_plain_bush', 0, 2], ['@prop_plain_rock', 0, 1], ['@prop_plain_fence', 0, 1]);
DECOR_THEME.town.push(['@prop_plain_bush', 0, 1]);
DECOR_THEME.forest.push(['@prop_forest_fern', 0, 3], ['@prop_forest_log', 0, 1], ['@prop_forest_rock', 0, 1]);
DECOR_THEME.cave.push(['@prop_mine_pickaxe', 0, 1], ['@prop_mine_cart', 0, 1]);
DECOR_THEME.snow.push(['@prop_snow_bush', 0, 2], ['@prop_snow_rock', 0, 2], ['@prop_snow_icicle', 0, 1]);
const decorCache = {};
function decorImg(name, cols) {
  const k = name + JSON.stringify(cols); if (decorCache[k]) return decorCache[k];
  cols = Object.assign({ k: '#0d0a14' }, cols); const pat = DECOR_PAT[name], c = mk(pat[0].length, pat.length), g = c.getContext('2d');
  pat.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.' && cols[ch]) { g.fillStyle = cols[ch]; g.fillRect(x, y, 1, 1); } }));
  return decorCache[k] = c;
}
function decorHash(x, y) { let h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return (h ^ (h >>> 16)) >>> 0; }
function drawDecor(cx, cy) {
  const m = World.m, set = DECOR_THEME[m.theme]; if (!set || m.noDecor) return;
  const total = set.reduce((a, d) => a + d[2], 0), dens = m.decor != null ? m.decor : 0.3;
  const tx0 = Math.floor(cx / TS) - 1, tx1 = Math.floor((cx + W) / TS) + 1, ty0 = Math.max(1, Math.floor(cy / TS)), ty1 = Math.min(World.h - 1, Math.floor((cy + VIEW_H) / TS) + 1);
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    if (World.tileAt(tx, ty) !== '#' || World.tileAt(tx, ty - 1) !== '.') continue; // only on open ground surfaces
    const h = decorHash(tx, ty); if ((h % 1000) / 1000 >= dens) continue;
    let r = (h >>> 10) % total, d = set[0]; for (const s of set) { if (r < s[2]) { d = s; break; } r -= s[2]; }
    if ((d[0] === '@prop_forest_log' || d[0] === '@prop_mine_cart') && LOGS[World.id]) continue; // on maps where they roll, only the real ones are shown (11zv)
    const im = d[0][0] === '@' ? IMG[d[0].slice(1)] : decorImg(d[0], d[1]); if (!im || !im.width) continue;
    const w = im.width * 2, hh = im.height * 2;
    if (w > TS && (World.tileAt(tx + 1, ty) !== '#' || World.tileAt(tx + 1, ty - 1) !== '.')) continue; // wide prop: no overhang
    const ox = ((h >>> 20) % (TS - w > 0 ? TS - w : 1)) & ~1;
    if (d[0] === 'embers' && Math.floor(gameTime * 3 + (h & 7)) % 3 === 0) continue; // 불씨는 계단식으로 깜빡임
    ctx.drawImage(im, R2(tx * TS + ox - cx), R2(ty * TS - hh + 4 - cy), w, hh);
  }
}
