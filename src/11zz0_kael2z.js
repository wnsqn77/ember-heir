// ===================== KAEL, PART 1: what chapters 3 to 11 share =====================
// KCH: one row per chapter. The first unfinished one starts by itself as soon as the chapter before it is closed (also after loading a save).
const KCH = [];
const kOn = n => !!P.flags['k' + n + 'on'], kDone = n => !!P.flags['k' + n + 'done'];
const kCur = () => KCH.find(c => !kDone(c.n));
const kRows = (id, put) => { const g = MAPS[id].rows.map(r => [...r].map(c => ('#=H^'.includes(c) ? c : '.')));
  const top = x => { for (let y = 1; y < g.length; y++) if (g[y][x] === '#' && g[y - 1][x] !== '#') return y; return g.length; };
  put({ on: (x, ch) => { const y = top(x); g[y - 1][x] = ch; }, put: (x, y, ch) => { g[y][x] = ch; }, fill: (x0, y0, x1, y1, ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; } }); return g.map(r => r.join('')); };
const kSp = id => ({ e: { type: 'sp', id } });
function kFull() { const s = stats(); P.hp = s.hp; P.mp = s.mp; }
function kPut(map, face = 1, sp = 'L') { World.hero = null; World.load(map, sp); P.map = map; World.hero.face = face; kFull(); }
async function kGo(map, face = 1, sp = 'L') { await fadeTo(1, 0.6); kPut(map, face, sp); saveGame(); await fadeTo(0, 0.8); }
function kLevel(lv) { while (P.lv < lv) gainExp(expNext(P.lv) - P.exp); } // the years between chapters
function kWear(id) { const sl = EQUIP[id].slot, old = P.eq[sl]; if (old === id) return; if (old) addItem(old); P.eq[sl] = id; clampHP(); }
async function kStart(c) {
  if (kOn(c.n)) return; if (FX.fade < 1) await fadeTo(1, 0.8); kLevel(c.lv); await c.intro(); P.flags['k' + c.n + 'on'] = 1; kPut(c.map, c.face || 1); saveGame(); await fadeTo(0, 1.2);
  toast(`카엘의 이야기 ${c.n}장 「${c.title}」`, '#ffd08a'); if (c.begin) await c.begin();
}
async function kFinish(n) { P.flags['k' + n + 'done'] = 1; P.sp += 1; kFull(); saveGame(); Snd.sfx('learn'); toast(`${n}장 끝 — 스킬 포인트 +1`, '#ffd08a'); }
{
  const up = World.update;
  World.update = function (dt) {
    const r = up.call(this, dt);
    if (P.tale === 1 && P.flags.k2done && this.hero && !this.busy && !this.fight && !this.hero.dead && Game.top() === WorldMode) { const c = kCur(); if (c && !kOn(c.n)) runScript(() => kStart(c)); }
    return r;
  };
  const ql = questList;
  questList = function () {
    const ho = P.hero; if (isTale1()) P.hero = 'kaelf'; let q; try { q = ql(); } finally { P.hero = ho; } const f = P.flags; if (!isTale1() || !f.k2done) return q; const c = kCur();
    q[0][1] = !c ? '카엘의 이야기를 모두 마쳤다. 제목 화면에서 「리안 2편」을 기다리자.' : kOn(c.n) ? c.line() : '…';
    for (const o of KCH) if (kOn(o.n)) q.push([o.title, kDone(o.n) ? '완료' : `${o.n}장. ${o.sub}`, kDone(o.n)]); return q;
  };
}
function kChapter(c) { KCH.push(c); CH_MAIN.add(c.title); }
// a foe that looks like one the game already has
function kFoe(id, base, o) { ENEMIES[id] = Object.assign({}, ENEMIES[base], { gold: 0, drop: [['potion', 0.08], ['ether', 0.05]] }, o); if (NEW_LOOK[base] && !o.sp) NEW_LOOK[id] = o.big ? [NEW_LOOK[base][0], NEW_LOOK[base][1], o.big, NEW_LOOK[base][3]] : NEW_LOOK[base]; }
const kE = (id, look, name, x, y, face = -1) => k1Npc(id, look, name, x, y, face);
const kDrop = (...es) => { World.ents = World.ents.filter(e => !es.includes(e)); };

// ---- bowls that answer to one element. Hit: lit (or, for 'ice', put out) for `secs`; ledges that belong to it are there only meanwhile. All at once: `all` for good. ----
const KBOWL = {}; const kbT = {};
const kbOn = (id, i) => !!P.flags[KBOWL[id].flag] || (kbT[id] && kbT[id][i] > 0);
function kbCells(id, i) { const L = KBOWL[id].bowls[i], on = kbOn(id, i); for (const [a, b, y] of L.plats || []) for (let x = a; x <= b; x++) { const g = World.grid[y]; if (g && (g[x] === '.' || g[x] === '=')) g[x] = on ? '=' : '.'; } }
function kbHit(id, i) {
  const B = KBOWL[id], was = kbOn(id, i), L = B.bowls[i]; if (P.flags[B.flag]) return; kbT[id][i] = B.secs; if (was) return; kbCells(id, i);
  const x = L.x * TS + 16, y = L.y * TS - 44, cols = B.el === 'ice' ? ICE : FIRE; Snd.sfx(B.el === 'ice' ? 'ice' : 'fire'); emit(x, y, 22, { cols, ang: -Math.PI / 2, spread: 1, smin: 40, smax: 170, size: 5, lmax: 0.6, layer: 1 });
  for (const [a, b, py] of L.plats || []) for (let k = a; k <= b; k++) emit(k * TS + 16, py * TS + 8, 3, { cols, smin: 20, smax: 80, size: 4, lmax: 0.5, layer: 1 });
  if (B.all && B.bowls.every((_, k) => kbOn(id, k))) { P.flags[B.flag] = 1; B.bowls.forEach((_, k) => kbCells(id, k)); Snd.sfx('learn'); shake(4); runScript(B.all); }
}
{
  const ld = World.load;
  World.load = function () {
    const r = ld.apply(this, arguments), id = this.id, B = KBOWL[id]; if (!B) return r; kbT[id] = B.bowls.map(() => 0); const cold = B.el === 'ice';
    B.bowls.forEach((L, i) => { kbCells(id, i); this.ents.push({ type: 'obj', id: 'kbowl' + i, prop: 'brazier', x: L.x * TS + 16, y: L.y * TS, face: 1, t: 0, vx: 0, r: 28, fireY: 40, light: 120,
      fire: () => { const on = kbOn(id, i), left = kbT[id][i]; if (cold) return !on; return on && (P.flags[B.flag] || left > 2.5 || Math.floor(gameTime * 6) % 2); }, talk: async () => say('', B.talk || '화로다. 불을 맞히면 한동안 탄다.') }); });
    return r;
  };
  const up = World.update;
  World.update = function (dt) {
    const r = up.call(this, dt), id = this.id, B = KBOWL[id]; if (!B || !kbT[id] || !this.hero) return r;
    B.bowls.forEach((L, i) => {
      if (kbT[id][i] > 0 && !P.flags[B.flag] && !this.busy) { kbT[id][i] -= dt; if (kbT[id][i] <= 0) { kbCells(id, i); Snd.sfx('ice'); } }
      const e = ev('kbowl' + i); if (e) e.light = (B.el === 'ice') !== kbOn(id, i) ? 170 : 0;
      const x = L.x * TS + 16, y = L.y * TS - 30; if (this.hits.some(o => !o.dead && o.el === B.el && Math.abs(o.x - x) < 26 + (o.w || 0) / 2 && Math.abs(o.y - y) < 36 + (o.h || 0) / 2)) kbHit(id, i);
    });
    return r;
  };
}
// ---- small lights a boss leaves in the air: walk into all of them and it falls to its knees ----
const KORB = [];
function kOrbs(m, n, cols, o = {}) { KORB.length = 0; const [a, b] = World.arena; for (let i = 0; i < n; i++) KORB.push({ m, x: a + (b - a) * (i + 0.5) / n + rnd(-30, 30), y: World.arenaFloor - rnd(50, 130), t: 0, cols, all: o.all, secs: o.secs || 14 }); }
{
  const up = World.update;
  World.update = function (dt) {
    const r = up.call(this, dt); if (!KORB.length) return r; const h = this.hero; if (!this.fight || !h) { KORB.length = 0; return r; }
    for (const k of KORB) { k.t += dt; emit(k.x, k.y, 1, { cols: k.cols, smin: 5, smax: 30, size: 4, lmax: 0.4, layer: 1 }); if (Math.abs(k.x - heroCX()) < 34 && Math.abs(k.y - h.y - 32) < 56) { k.got = 1; Snd.sfx('item'); P.mp = Math.min(stats().mp, P.mp + 6); h.heat = Math.min(100, h.heat + 20); emit(k.x, k.y, 16, { cols: k.cols, smin: 40, smax: 150, size: 5, lmax: 0.5, layer: 1 }); } }
    const got = KORB.some(k => k.got), m = KORB[0].m, all = KORB[0].all, late = KORB.some(k => k.t > k.secs);
    for (let i = KORB.length - 1; i >= 0; i--) if (KORB[i].got || late) KORB.splice(i, 1);
    if (got && !KORB.length && m.alive) all(m); return r;
  };
  const fx = fxDraw;
  fxDraw = function (cx, cy, back) { fx(cx, cy, back); if (back) return; for (const k of KORB) { const y = k.y - cy + Math.sin(gameTime * 4 + k.x) * 4; pxDisc(R2(k.x - cx), R2(y), 11, k.cols[3]); pxDisc(R2(k.x - cx), R2(y), 8, k.cols[1]); pxDisc(R2(k.x - cx), R2(y), 4, k.cols[0]); } };
}
window.__k1plats = id => (KBOWL[id] ? KBOWL[id].bowls.flatMap(b => b.plats || []) : []);
// test only: stand at the start of chapter n with the years before it behind him
function k1SkipTo(n) {
  P = newKael1(); const f = P.flags; for (const k of 'intro k1mom k1dad kc1 kc2 kc3 k1hearthSeen k1old k1noa k1fire k1lamp1 k1lamp2 k1lamp3 k1alpha k1done k2lesson k2night k2take1 k2take2 k2take3 k2take4 k2res1 k2res2 k2res3 k2midwife k2dad k2hide k2n1 k2n2 k2n3 k2out k2girl k2done'.split(' ')) f[k] = 1;
  kLevel(6); P.skills.firebolt = P.skills.firebolt || 1; for (const c of KCH) if (c.n < n) { f['k' + c.n + 'on'] = f['k' + c.n + 'done'] = 1; kLevel(c.lv + 1); if (c.skip) c.skip(); P.sp += 1; }
  FX.fade = 0; Game.stack = [WorldMode]; World.busy = 0; kPut('kv3');
}
function k1Build() { if (isKael()) return kaelFill(); let more = true; while (more && P.sp > 0) { more = false; for (const id in SKILLS) if (P.sp > 0 && canLearn(id) === true || P.sp > 0 && canLearn(id) && canLearn(id).ok) { const sp = P.sp; learnSkill(id); if (P.sp < sp) more = true; } } }
Object.assign(window.__k1, { to: k1SkipTo, build: k1Build, ch: n => runScript(() => kStart(KCH.find(c => c.n === n))), chapters: () => KCH.map(c => c.n), bowl: kbHit, orbs: KORB, level: kLevel, wear: kWear });
// some people leave nothing behind when they are beaten
{ const quiet = () => World.fight && World.fight.boss && World.fight.boss.d.noLoot, di = dropItem, dg = dropGold; dropItem = function () { if (!quiet()) return di.apply(this, arguments); }; dropGold = function () { if (!quiet()) return dg.apply(this, arguments); }; }
