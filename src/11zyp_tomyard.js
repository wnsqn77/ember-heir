// ===================== 「톰의 연습장」 (2026-12-24, IDEAS 96차-4) =====================
// A yard behind Harven, entered from the board: one of each thing that can be sent into a pack, with practice posts in front of it, and three posts for skills.
// Posts never fall: they show what they have taken in one go. Things come back in about three seconds, mana is always full, and nothing here pays or counts for a record or a dare.
// Rian's run only, from the first ember on. No new save fields. New flag: yardTip. The posts are barrels until REQ-ART-103.
const YARD = { id: 'tomyard', y: 13, w: 118, sum: 2.5, quick: 3, posts: [12, 14, 16, 36, 38, 40, 55, 57, 59, 71, 73, 75, 86, 88, 90, 97, 99, 101, 108, 110, 112], bumps: [44, 63, 79] };
const yardOpen = () => !isKael() && !P.tale && !!P.flags.ember1;
const yardHere = () => World.id === YARD.id;
ENEMIES.post = { name: '연습용 통', sp: { key: 'town_barrel', fps: 1, ds: 2 }, art: 'slime', pal: 'slime', ai: 'walk', hp: 9999999, atk: 0, def: 0, spd: 0, exp: 0, gold: 0, fire: 1, drop: [], aggro: 0 };
{
  const G = [], w = YARD.w, H = 17; for (let y = 0; y < H; y++) G.push(Array(w).fill('.'));
  const fill = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) G[y][x] = c; }, on = (x, c) => { G[YARD.y - 1][x] = c; };
  fill(0, YARD.y, w - 1, H - 1, '#'); fill(0, 0, 0, H - 1, '#'); fill(w - 1, 0, w - 1, H - 1, '#'); for (const x of YARD.bumps) fill(x, YARD.y - 2, x + 1, YARD.y - 1, '#');
  fill(95, 0, w - 1, 4, '#'); fill(97, 8, 101, 8, '='); // the lean-to: a chandelier (centre 99) and an icicle (110) hang under it
  for (const x of YARD.posts) on(x, 'o');
  on(2, 'D'); on(4, '<'); on(w - 3, 'E'); on(6, 'A'); on(20, 'B'); on(48, 'C'); on(66, 'F'); on(82, 'G'); on(94, 'K'); on(105, 'J');
  const back = () => DOOR('village', [84 * TS - 40, 11 * TS]);
  MAPS.tomyard = {
    name: '톰의 연습장', theme: 'town', bg: 'town', safe: 1, music: 'village', noDecor: 1, rows: G.map(r => r.join('')), mons: { o: 'post' }, ents: [],
    props: [['house_c', 27, 12], ['house_a', 57, 12], ['house_b', 73, 12, 1], ['glamp', 9, 12], ['crates', 18, 12], ['glamp', 46, 12], ['gcrate', 65, 12], ['glamp', 81, 12], ['gcrate', 115, 12]],
    legend: { D: back(), E: back(),
      A: SIGN('톰의 연습장. 통은 부서지지 않는다. 마음껏 쳐라.\n통 아래의 수는 한 번에 받은 피해를 더한 것이다.\n여기서는 MP가 줄지 않고, 기록과 내기는 세지 않는다.'),
      B: SIGN('마른 풀과 건초. 풀에 불을 놓으면 건초까지 옮겨붙는다.\n불붙은 건초는 굴러가다가 벽에 닿으면 터진다.'),
      C: SIGN('통나무. 치면 친 쪽으로 구른다. 벽에 닿으면 부서진다.'),
      F: SIGN('눈덩이. 치면 구른다. 오래 구를수록 커진다.'),
      G: SIGN('큰 활. 치면 얼음 창이 줄지어 선 것을 꿰뚫고 나간다.'),
      K: SIGN('샹들리에. 뛰어올라 등이나 사슬을 맞히면 떨어진다.'),
      J: SIGN('큰 고드름. 뛰어올라 맞히면 잠깐 떨다가 떨어진다.') },
  };
  LOGS.tomyard = [[33, YARD.y, 'hay'], [51, YARD.y, 'log'], [68, YARD.y, 'snow']]; GRASS.tomyard = [[24, 32, YARD.y]]; BALS.tomyard = [[84, YARD.y]]; CHAN.tomyard = [[99, 8]]; ICICLE.tomyard = [[110, 5]];
  MAPS.tomyard.thinAt = (x, y) => y === 8 && Math.abs(x - 99) < 3; MAPS.tomyard.thinDraw = () => {}; NODE_OF.tomyard = 'village'; // on the world map it is Harven
}
async function yardGo() { if (!P.flags.yardTip) { P.flags.yardTip = 1; await say('톰', '마을 뒤 빈터를 치워 뒀어. 네가 쓰는 물건들을 비슷하게 만들어 놨으니까 마음껏 쳐 봐. 통은 안 부서져. 내가 해 봤거든.'); } return warpTo(YARD.id, 'L'); }
{
  const mu = monUpdate; monUpdate = function (m, dt) {
    if (m.id !== 'post') return mu.apply(this, arguments); if (m.postX == null) { m.postX = m.x; m.elite = null; m.sum = 0; m.sumT = 9; }
    m.stun = dt * 2; m.face = 1; m.dizzy = 0; const r = mu.apply(this, arguments); m.x = m.postX; m.vx = 0; m.stun = 0; m.sumT += dt; if (m.sumT > YARD.sum) m.sum = 0;
    const lost = m.max - m.hp; if (lost > 0) { m.sum += lost; m.sumT = 0; m.hp = m.max; } return r;
  };
  const dm = drawMon; drawMon = function (m, cx, cy) {
    const r = dm.apply(this, arguments); if (m.id !== 'post' || !(m.sum > 0)) return r; const s = String(Math.round(m.sum)), w = R2(txtW(s, 20) / 2) + 4, x = R2(m.x + m.w / 2 - cx), y = R2(m.y + m.h - cy) + 8;
    ctx.fillStyle = UI.ink; ctx.fillRect(x - w, y - 2, w * 2, 24); txt(s, x, y, UI.accent, 20, 'center'); return r;
  };
  const up = World.update; World.update = function (dt) {
    const r = up.call(this, dt); if (!this.hero || !yardHere()) return r; const k = dt * (LOG.back / YARD.quick - 1);
    P.mp = Math.max(P.mp, stats().mp); for (const L of logs) if (L.st === 'gone') L.t += k; for (const c of GRS.cells) if (c.s === 2) c.t += k * 2; for (const c of chans) if (c.st === 'gone') c.t += k; for (const c of icls) if (c.st === 'gone') c.t += k; for (const b of bals) if (b.st === 'empty') b.t += k; return r;
  };
  const quiet = f => function () { if (!yardHere()) return f.apply(this, arguments); const b = P.fireBest, B = P.bet; P.fireBest = 1e9; P.bet = null; try { return f.apply(this, arguments); } finally { P.bet = B; if (b == null) delete P.fireBest; else P.fireBest = b; } };
  fireLink = quiet(fireLink); // neither the fire record nor a dare
}
window.yardGoT = () => yardGo(); window.tYard = () => ({ here: yardHere(), logs: logs.map(l => l.K.prop + ':' + l.st), chan: chans.map(c => c.st), icl: icls.map(c => c.st), bal: bals.map(b => b.st), grass: GRS.cells.map(c => c.s).join('') }); // tests only
