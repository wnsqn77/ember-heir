// ======================= 「지워진 이름의 묘실」 (IDEAS 30차-4; user: "본편 스토리·플탐 계속 늘리기") =======================
// After the archive (M7, Serin's hairpin), the scraped mural in Arten's tomb (M5) answers the pin: Rian carves 「세린」
// into the empty name and the wall opens on the other half of the tomb, the ice room Serin kept.
// Rules: fire melts the ice blocks 'I'. A melted block's water refreezes 3 s later as an ice ledge one cell lower when
// that cell is open air (hanging blocks become stepping stones). The bridge over the spike pit is ice too: Rian's fire
// and the fire skulls that brush it melt it; bridge cells grow back after 6 s, so nothing can lock the way.
// End: Serin's empty coffin with one frozen flower. New flags only: tombName, tombIceDone. Rian's run only.
EQUIP.serinfrost = { slot: 'acc', name: '세린의 서리꽃', res: 16, mp: 20, def: 4, price: 0 };
mainQ.tombIceOpen = () => !isKael() && !!P.flags.archiveDone && !!P.flags.tombDone;

MAPS.tombice = {
  name: '첫 화로지기의 묘 · 얼음의 방', theme: 'temple', bg: 'temple', music: 'cave', dark: 0.3, darkCol: '6,10,24', lv: [24, 28],
  rows: level(80, 18, A => {
    A.fill(0, 0, 79, 1, '#');
    // A: entrance
    A.ground(0, 10, 13); A.put(2, 12, 'D'); A.on(5, 'c'); A.on(8, '!');
    // B: an ice wall under a low ceiling: burn through
    A.fill(11, 2, 12, 7, '#'); A.ground(11, 12, 13); A.fill(11, 8, 12, 12, 'I');
    // C: hanging ice over the floor; melt it and it refreezes as steps up to the chest shelf
    A.ground(13, 27, 13); A.fill(13, 2, 27, 3, '#'); A.put(18, 8, 'I'); A.put(19, 8, 'I'); A.plat(22, 26, 6); A.put(24, 5, 'C');
    A.on(15, 'k');
    // D: the ice bridge over the spike pit (row 13), an alcove chest under it with a ladder back up
    A.ground(28, 29, 13); A.ground(47, 52, 13);
    A.ground(30, 46, 17); A.fill(30, 16, 46, 16, '^'); A.fill(37, 16, 39, 16, '.'); A.ground(37, 39, 17);
    A.fill(30, 13, 46, 13, 'I'); A.put(38, 13, '='); A.ladder(38, 14, 16); A.put(37, 16, 'E');
    A.put(33, 9, 'm'); A.put(41, 8, 'm'); A.put(45, 10, 'm'); A.on(50, 'g'); A.on(29, 'k');
    // E: the end room
    A.ground(53, 79, 13); A.on(56, 's'); A.on(60, 'g'); A.on(66, 'F'); A.on(70, 'Q'); A.on(74, 'k');
  }),
  mons: { m: 'bat', k: 'knight', g: 'ghost' },
  props: [['column', 4, 12], ['column', 27, 12], ['column', 53, 12], ['banner', 63, 8], ['column', 78, 12]],
  legend: {
    'D': DOOR('tomb', 'ⓘ', { sp: 'D', prop: 'gate' }),
    'c': SAVE({ prop: 'campfire' }), 's': SAVE({ prop: 'campfire' }),
    '!': SIGN('벽에 얼음으로 새긴 글: 「불은 데우고, 얼음은 지킨다. 서로의 손을 놓지 말 것.」'),
    'C': CHEST('ti1', 'hiether', 3), 'E': CHEST('ti2', 'gold', 900), 'F': CHEST('ti3', 'elixir', 1),
    'Q': TRIG(() => tombIceScene(), { w: 1, cond: () => !P.flags.tombIceDone }),
  },
};
MAPS.tombice.bridge = { x0: 30, x1: 46, y: 13 }; // cells that grow back

// ---- melting ----
const tiMelt = { cells: [] };
function tiMeltAt(tx, ty) {
  const W = World; if (!W.grid[ty] || W.grid[ty][tx] !== 'I') return;
  W.grid[ty][tx] = '.'; Snd.sfx('melt');
  emit(tx * TS + TS / 2, ty * TS + TS / 2, 8, { cols: ['#fffaf0', '#c4e8ff', '#82b6e2'], smin: 30, smax: 110, grav: 300, size: 4, lmax: 0.5, layer: 1 });
  const b = W.m.bridge, onBridge = b && ty === b.y && tx >= b.x0 && tx <= b.x1;
  tiMelt.cells.push(onBridge ? { tx, ty, t: 6, grow: 1 } : { tx, ty, t: 3 });
}
{
  const hu = hitsUpdate;
  hitsUpdate = function (dt) {
    if (World.id === 'tombice') {
      for (const o of World.hits) {
        if (o.el === 'ice' || o.dead) continue;
        const nx = o.x + (o.vx || 0) * dt, ny = o.y + (o.vy || 0) * dt; // also where it is about to be: fast shots die on the wall inside the move step
        const x0 = Math.floor((Math.min(o.x, nx) - (o.w || 8) / 2) / TS), x1 = Math.floor((Math.max(o.x, nx) + (o.w || 8) / 2) / TS), y0 = Math.floor((Math.min(o.y, ny) - (o.h || 8) / 2) / TS), y1 = Math.floor((Math.max(o.y, ny) + (o.h || 8) / 2) / TS);
        for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) tiMeltAt(tx, ty);
      }
      for (const m of World.mons) if (m.alive && m.id === 'bat') { // fire skulls melt the ice they brush
        const tx = Math.floor((m.x + m.w / 2) / TS), ty = Math.floor((m.y + m.h + 2) / TS); tiMeltAt(tx, ty); tiMeltAt(tx, ty - 1);
      }
      for (const c of tiMelt.cells) {
        c.t -= dt; if (c.t > 0) continue; c.done = 1;
        const g = World.grid, h = World.hero, hb = { x: c.tx * TS, y: c.ty * TS, w: TS, h: TS };
        if (c.grow) { if (g[c.ty][c.tx] === '.' && !ov(h, hb)) g[c.ty][c.tx] = 'I'; else { c.done = 0; c.t = 0.5; } }
        else if (g[c.ty + 1] && g[c.ty + 1][c.tx] === '.') { g[c.ty + 1][c.tx] = '='; emit(c.tx * TS + TS / 2, (c.ty + 1) * TS, 6, { cols: ['#fffaf0', '#c4e8ff'], smin: 10, smax: 40, grav: 0, size: 2, lmax: 0.4, layer: 1 }); Snd.sfx('ice'); }
      }
      tiMelt.cells = tiMelt.cells.filter(c => !c.done);
    }
    return hu.apply(this, arguments);
  };
  const ld = World.load;
  World.load = function (id) { tiMelt.cells = []; return ld.apply(this, arguments); };
}

// ---- the mural: carve the name (tomb, beside the brazier mural) ----
async function tombCarve() {
  if (P.flags.tombName || !mainQ.tombIceOpen()) return;
  await say('', '긁혀 나간 벽화 앞에 서자, 품속의 머리핀이 차갑게 빛난다. 아르텐 곁의 빈 자리, 이름이 지워진 자리다.');
  await say('이그니', '리안… 여기. 기록관에서 본 그 사람 자리야. 천 년 동안 아무 이름도 없었어.');
  await say(R_(), '…새길게요. 누가 지웠든, 이제 제가 기억하니까.');
  Snd.sfx('ice'); shake(3); flash('#c4e8ff', 0.4);
  await say('', '리안이 머리핀 끝으로 「세린」 두 글자를 새긴다. 글자에서 서리가 번지더니, 벽이 위아래로 갈라진다.');
  P.flags.tombName = 1;
  await say('이그니', '바람이 차가워… 이쪽은 얼음이야. 묘의 나머지 반쪽이 있었던 거야!');
  await say('이그니', '조심해, 리안. 네 불이 닿으면 얼음 길이 녹아. 불은 아껴서, 꼭 필요한 데만.');
  toast('새 길: 얼음의 방');
}
placeObj('tomb', 34, 12, 'ⓗ', { type: 'trig', w: 2, cond: () => mainQ.tombIceOpen() && !P.flags.tombName, fn: () => tombCarve() });
placeObj('tomb', 33, 12, 'ⓘ', { type: 'door', to: ['tombice', 'D'], sp: 'ⓘ', prop: 'gate', cond: () => !!P.flags.tombName && !isKael() });

// ---- the end: Serin's empty coffin ----
async function tombIceScene() {
  if (P.flags.tombIceDone) return;
  heroFace(1);
  await say('', '방 끝, 얼음으로 깎은 관 하나. 뚜껑이 열려 있고, 안에는 아무도 없다. 얼어붙은 꽃 한 송이만 놓여 있다.');
  await say('이그니', '…여기 아무도 없어. 이름만 지운 게 아니라, 묻히지도 못했구나.');
  await say('', '리안이 머리핀을 꽃 옆에 잠깐 내려놓았다가, 다시 쥔다.');
  await say(R_(), '끝나면, 제대로 돌려드릴게요. 이 꽃 옆에. 이름이랑 같이.');
  if (P.flags.kaelAlly && !P.flags.kaelDone) await say(R_(), '(카엘한테도 보여 줘야 해. 서리골 사람이 불을 지켰다는 걸.)');
  Snd.sfx('learn'); flash('#c4e8ff', 0.5);
  await say('', '얼어붙은 꽃이 리안의 손 온기에 한 잎만 녹아 떨어진다. 녹지 않는 서리꽃이다.');
  P.flags.tombIceDone = 1;
  await give('serinfrost'); gainExpW(1500);
  toast('「세린의 서리꽃」 — 엔딩에 한 줄이 남는다');
}
ENDING_LINES.push([() => P.flags.tombIceDone, '첫 화로지기의 묘에는 이제 두 개의 이름이 있다. 리안이 먼저 새긴 「세린」 위에, 봄이 되자 누군가 서리꽃 한 송이를 올려 두었다.']);
{ // quest log line
  const ql = questList;
  questList = function () {
    const q = ql(), f = P.flags;
    if (mainQ.tombIceOpen() && (f.tombName || !f.tombIceDone)) q.push(['지워진 이름의 묘실', f.tombIceDone ? '완료' : f.tombName ? '얼음의 방 끝, 세린의 관까지 가자. (불이 닿으면 얼음 길이 녹는다)' : '첫 화로지기의 묘, 긁힌 벽화 앞에 세린의 머리핀을 가져가 보자.', !!f.tombIceDone]);
    return q;
  };
}
