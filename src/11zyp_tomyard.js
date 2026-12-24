// ===================== 「톰의 연습장」 (2026-12-24, IDEAS 96차-4) =====================
// A yard behind Harven, entered from the board: one of each thing that can be sent into a pack, with practice posts in front of it, and three posts for skills.
// Posts never fall: they show what they have taken in one go. Things come back in about three seconds, mana is always full, and nothing here pays or counts for a record or a dare.
// 「합계 견주기」 (98차-2): what one cast of a skill has dealt to all the posts together, burning included, is listed at the left, best first. The list lasts for the visit, so it always
// compares skills at today's level. The heat is full too, for the great skills; it is as it was on leaving.
// Rian's run only, from the first ember on. No new save fields. New flag: yardTip. The posts are Tom's scarecrows (REQ-ART-103).
const YARD = { id: 'tomyard', y: 13, w: 118, sum: 2.5, quick: 3, posts: [12, 14, 16, 36, 38, 40, 55, 57, 59, 71, 73, 75, 86, 88, 90, 97, 99, 101, 108, 110, 112], bumps: [44, 63, 79] };
const YCMP = { rows: 7, list: [], cs: null, last: null, heat: 0 }; // list: { id, best, posts }; cs: the cast being made right now
function yardNote(cs, m, d) { // cs: one cast { id, sum, hit }
  if (!cs || !(d > 0)) return; cs.sum += d; cs.hit.add(m); let e = YCMP.list.find(o => o.id === cs.id); if (!e) YCMP.list.push(e = { id: cs.id, best: 0, posts: 0 });
  YCMP.last = cs.id; if (cs.sum > e.best) { e.best = cs.sum; e.posts = cs.hit.size; YCMP.list.sort((a, b) => b.best - a.best); }
}
const yardOpen = () => !isKael() && !P.tale && !!P.flags.ember1;
const yardHere = () => World.id === YARD.id;
ENEMIES.post = { name: '허수아비', sp: { key: 'town_barrel', fps: 1, ds: 2 }, art: 'slime', pal: 'slime', ai: 'walk', hp: 9999999, atk: 0, def: 0, spd: 0, exp: 0, gold: 0, fire: 1, drop: [], aggro: 0 };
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
      A: SIGN('톰의 연습장. 허수아비는 부서지지 않는다. 마음껏 쳐라.\n허수아비 아래의 수는 한 번에 받은 피해를 더한 것이다.\n여기서는 MP와 열기가 늘 가득하고 스킬도 빨리 돌아온다. 기록과 내기는 세지 않는다.\n왼쪽 표는 스킬을 한 번 썼을 때 허수아비가 모두 합쳐 받은 피해다.'),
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
async function yardGo() { if (!P.flags.yardTip) { P.flags.yardTip = 1; await say('톰', '마을 뒤 빈터를 치워 뒀어. 네가 쓰는 물건들을 비슷하게 만들어 놨으니까 마음껏 쳐 봐. 허수아비는 안 부서져. 투구는 우리 집 냄비야. 내가 해 봤거든.'); } return warpTo(YARD.id, 'L'); }
{
  const mu = monUpdate; monUpdate = function (m, dt) {
    if (m.id !== 'post') return mu.apply(this, arguments); if (m.postX == null) { m.postX = m.x; m.elite = null; m.sum = 0; m.sumT = 9; }
    m.stun = dt * 2; m.face = 1; m.dizzy = 0; const bs = m.burn && m.burn.cs, hp0 = m.hp, r = mu.apply(this, arguments); yardNote(bs, m, hp0 - m.hp); m.x = m.postX; m.vx = 0; m.stun = 0; m.sumT += dt; if (m.sumT > YARD.sum) m.sum = 0;
    const lost = m.max - m.hp; if (lost > 0) { m.sum += lost; m.sumT = 0; m.hp = m.max; } return r;
  };
  const dm = drawMon; drawMon = function (m, cx, cy) {
    const r = dm.apply(this, arguments); if (m.id !== 'post' || !(m.sum > 0)) return r; const s = String(Math.round(m.sum)), w = R2(txtW(s, 20) / 2) + 4, x = R2(m.x + m.w / 2 - cx), y = R2(m.y + m.h - cy) + 8;
    ctx.fillStyle = UI.ink; ctx.fillRect(x - w, y - 2, w * 2, 24); txt(s, x, y, UI.accent, 20, 'center'); return r;
  };
  const up = World.update; World.update = function (dt) {
    const r = up.call(this, dt); if (!this.hero || !yardHere()) return r; const k = dt * (LOG.back / YARD.quick - 1);
    P.mp = Math.max(P.mp, stats().mp); this.hero.heat = 100; for (const i in this.hero.cd) if (this.hero.cd[i] > 0) this.hero.cd[i] -= dt * 2; /* skills are ready three times sooner */ for (const L of logs) if (L.st === 'gone') L.t += k; for (const c of GRS.cells) if (c.s === 2) c.t += k * 2; for (const c of chans) if (c.st === 'gone') c.t += k; for (const c of icls) if (c.st === 'gone') c.t += k; for (const b of bals) if (b.st === 'empty') b.t += k; return r;
  };
  const ld = World.load; World.load = function (id) {
    const was = this.hero && this.id === YARD.id; if (!was && id === YARD.id) YCMP.heat = this.hero ? this.hero.heat || 0 : 0; const r = ld.apply(this, arguments);
    YCMP.list = []; YCMP.last = YCMP.cs = null; if (was && id !== YARD.id && this.hero) this.hero.heat = YCMP.heat; return r;
  };
  for (const id of Object.keys(SKILLS)) { const S = SKILLS[id], c = S.cast; if (typeof c !== 'function') continue; S.cast = function () { if (!yardHere()) return c.apply(this, arguments); const p = YCMP.cs; const cs = YCMP.cs = { id, sum: 0, hit: new Set() }; try { return c.apply(this, arguments); } finally { YCMP.cs = p; for (const a of World.allies || []) if (a.kind === id) a.cs = cs; } }; }
  const by = (cs, f) => { const p = YCMP.cs; YCMP.cs = cs || p; try { return f(); } finally { YCMP.cs = p; } }; // a spirit or a golem goes on for the cast that called it
  const sh = sumHit; sumHit = function (o) { const a = yardHere() && !YCMP.cs && (World.allies || []).find(a => a.kind === 'spirit' && a.cs && a.x === o.x && a.y === o.y); return by(a && a.cs, () => sh.apply(this, arguments)); };
  const gs = golemSlam; golemSlam = function (a) { return by(yardHere() && a.cs, () => gs.apply(this, arguments)); }; const pg = pairRush; pairRush = function (a) { return by(yardHere() && a.cs, () => pg.apply(this, arguments)); };
  const ah = addHit; addHit = function (o) { if (YCMP.cs && !o.cs) { const cs = o.cs = YCMP.cs; for (const k of Object.keys(o)) if (typeof o[k] === 'function') { const f = o[k]; o[k] = function () { const p = YCMP.cs; YCMP.cs = cs; try { return f.apply(this, arguments); } finally { YCMP.cs = p; } }; } } return ah.apply(this, arguments); }; // what a shot sets off belongs to the same cast
  const st = setTimeoutW; setTimeoutW = function (t, fn) { const cs = YCMP.cs; return st.call(this, t, !cs ? fn : () => { const p = YCMP.cs; YCMP.cs = cs; try { fn(); } finally { YCMP.cs = p; } }); };
  const dg = dmgMon; dmgMon = function (m, o) { const b0 = m && m.burn, r = dg.apply(this, arguments); if (m && m.id === 'post') { const cs = !o.prop && (o.cs || YCMP.cs); yardNote(cs, m, r); if (cs && m.burn && m.burn !== b0) m.burn.cs = cs; } return r; };
  const hud = drawHUD; drawHUD = function () {
    hud.apply(this, arguments); if (!yardHere() || !YCMP.list.length || World.busy) return; const L = YCMP.list.slice(0, YCMP.rows), e = YCMP.list.find(o => o.id === YCMP.last); if (e && !L.includes(e)) L[L.length - 1] = e;
    const X = 12, Y = 150, w = 332; ctx.fillStyle = UI.ink; ctx.fillRect(X, Y, w, 32 + L.length * 24); txt('한 번 쓴 피해', X + 10, Y + 5, UI.accent, 20); txt('수', X + w - 10, Y + 5, UI.accent, 20, 'right');
    L.forEach((o, i) => { const y = Y + 30 + i * 24, on = o.id === YCMP.last; if (on) { ctx.fillStyle = UI.accent; ctx.fillRect(X, y, 4, 22); } txt(SKILLS[o.id].name, X + 10, y, on ? UI.accent : UI.text, 20); txt(String(Math.round(o.best)), X + w - 48, y, UI.text, 20, 'right'); txt(String(o.posts), X + w - 10, y, UI.text, 20, 'right'); });
  };
  const quiet = f => function () { if (!yardHere()) return f.apply(this, arguments); const b = P.fireBest, B = P.bet; P.fireBest = 1e9; P.bet = null; try { return f.apply(this, arguments); } finally { P.bet = B; if (b == null) delete P.fireBest; else P.fireBest = b; } };
  fireLink = quiet(fireLink); // neither the fire record nor a dare
}
window.tCmp = () => YCMP; window.yardGoT = () => yardGo(); window.tYard = () => ({ here: yardHere(), logs: logs.map(l => l.K.prop + ':' + l.st), chan: chans.map(c => c.st), icl: icls.map(c => c.st), bal: bals.map(b => b.st), grass: GRS.cells.map(c => c.s).join('') }); // tests only
