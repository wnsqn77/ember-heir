// ===================== RIAN, PART 2 「그 밤에 태어난 아이」 (docs/STORY_KAEL.md): what its ten chapters share =====================
// P.tale = 2 marks the part, with a save slot of its own (opens after Kael's part 1). Chapters: RCH rows, flags r<n>on / r<n>done, the same way as Kael's.
// Two heroes, one player: P.duo holds the one who is not in hand (his skills, gear, HP and MP); he walks along as an ally. G changes hands (from chapter 3).
// Ice then fire on the same foe bursts. Things that ask for one of the two: ice walls (fire), water (ice), lamps (their own colour), foes with a coloured shell.
const RIAN2_CLEAR = 'ember_heir_rian2_clear';
const isTale2 = () => !!P && P.tale === 2;
const DUO_F = ['hero', 'name', 'cls', 'path', 'locked', 'skills', 'keys', 'keysB', 'setB', 'eq', 'sp', 'base', 'hp', 'mp', 'spec', 'tal', 'oath'];
const RD = { cd: 0, shots: [], fast: -9, lock: 0, tip: 0 };
const cpy = o => JSON.parse(JSON.stringify(o));
function duoPack() { const o = {}; for (const k of DUO_F) if (P[k] !== undefined) o[k] = P[k]; const s = stats(); o.mhp = s.hp; o.mmp = s.mp; o.lvAt = P.lv; o.spMile = P.flags.spMile || 0; return o; }
function duoUnpack(o) {
  for (const k of DUO_F) if (o[k] === undefined) delete P[k]; else P[k] = o[k]; P.flags.spMile = o.spMile || 0;
  if (o.lvAt < P.lv) { const lv = P.lv, xp = P.exp; P.lv = o.lvAt; P.exp = 0; while (P.lv < lv) gainExp(expNext(P.lv) - P.exp); P.exp = xp; } // the levels won while the other stood in front
}
const duoOn = () => isTale2() && !!P.duo && !P.flags.duoOff;
const duoCan = () => duoOn() && !!P.flags.duoSwap && P.duo.hp > 0 && !(P.duo.down > 0) && !RD.lock;
const duoCols = () => (isKael() ? ICE : FIRE);
function duoSwap(quiet) { const me = duoPack(), ot = P.duo; delete ot.down; duoUnpack(ot); P.duo = me; if (quiet) { P.hp = Math.max(P.hp, Math.round(stats().hp * 0.3)); clampHP(); } kaelAllyCheck(); }
function duoChange() { // in the middle of things: the other steps forward with a ring of his own element
  const h = World.hero; duoSwap(); RD.cd = 1; RD.fast = gameTime; h.inv = Math.max(h.inv, 0.5); h.castBuf = null; Snd.sfx(isKael() ? 'ice' : 'fire'); const cx = heroCX(), cy = h.y + 34;
  emit(cx, cy, 30, { cols: duoCols(), smin: 80, smax: 260, size: 6, lmax: 0.5, layer: 1 }); fxMark('ring', cx, cy, 0.3, { cols: isKael() ? ['#fffaf0', '#c4e8ff', '#82b6e2'] : ['#fffaf0', '#ffe070', '#ef6a3a'], r0: 16, r1: 100, th: 6, ci: 1 });
  addHit({ x: cx, y: cy, w: 190, h: 100, life: 0.1, pw: 1.1, el: isKael() ? 'ice' : 'fire', pierce: 99, heat: 3, kb: 120 });
  { const i = floats.indexOf(RD.name); if (i >= 0) floats.splice(i, 1); } RD.name = floatW(cx, h.y - 16, P.name, isKael() ? '#9ad8ff' : '#ffa630', 20, 1);
}
KEYMAP.KeyG = ['duo']; PADMAP[11] = ['kset', 'duo'];
{ // walking with the other one
  const kc = kaelAllyCheck;
  kaelAllyCheck = function () {
    if (!isTale2()) return kc(); if (!World.hero) return; const h = World.hero, want = duoOn() && P.duo.hp > 0 && !(P.duo.down > 0) ? P.duo.hero : null; let have = allies().find(a => a.duo);
    if (have && have.kind !== want) { const o = have; World.allies = allies().filter(a => a !== o); have = null; if (want) allies().push(Object.assign(o, { kind: want, atkT: 1 })); }
    else if (!have && want) allies().push({ duo: 1, kind: want, look: 'hero0', x: h.x - h.face * 50, y: h.y, w: 22, h: 64, vx: 0, vy: 0, face: h.face, t: 0, anim: 0, life: 1e9, atkT: 1, wardT: 0, onGround: false });
  };
  const ec = eldaAllyCheck;
  eldaAllyCheck = function () {
    if (!isTale2()) return ec.apply(this, arguments); if (!World.hero) return; const want = World.id === 'r8bridge' && P.flags.r8elda && !P.flags.r8won, have = allies().find(a => a.kind === 'elda'), h = World.hero;
    if (want && !have) allies().push({ kind: 'elda', x: h.x - 60, y: h.y, w: 22, h: 64, vx: 0, vy: 0, face: h.face, t: 0, anim: 0, life: 1e9, atkT: 1.5, wardT: 0, onGround: false }); if (!want && have) World.allies = allies().filter(a => a !== have);
  };
  const hd = heroDown;
  heroDown = function () { // one falls, the other stands in; he is back after a while
    if (!isTale2()) return hd.apply(this, arguments); const h = World.hero, s = stats(); if (s.p.revive && h.featherT <= 0) return hd.apply(this, arguments);
    if (World.fight && P.flags.r10on && !P.flags.r10won) return r10Rise();
    if (!duoCan()) return hd.apply(this, arguments);
    const who = P.name; duoSwap(); P.duo.hp = 0; P.duo.down = 20; h.inv = 2; h.st = {}; RD.cd = 1; kaelAllyCheck(); Snd.sfx('die'); flash(isKael() ? '#9ad8ff' : '#ffa630', 0.6); World.shout = { text: P.name === '카엘' ? '카엘: 물러나 있어라, 리안. 내가 선다.' : '리안: 카엘, 숨 돌려요. 제가 앞에 설게요!', t: 0 }; toast(`${who}이 쓰러졌다 — 20초 뒤에 일어난다`, '#ffd08a');
  };
  const sp = spawnMon; spawnMon = function (id, x, y, o = {}) { return sp.call(this, id, x, y, isTale2() ? Object.assign({}, o, { noDiff: 1 }) : o); }; // whoever is in hand, the foe is the same
}

// ---- ice, then fire ----
function r2Burst(m, d) {
  const x = m.x + m.w / 2, y = m.y + m.h / 2, k = gameTime - RD.fast < 2.5 ? 1.7 : 1; m.r2ice = 0; m.r2cd = gameTime + 1.4; Snd.sfx('boom'); shake(4); emit(x, y, 26, { cols: [...FIRE.slice(0, 3), ...ICE.slice(0, 3)], smin: 80, smax: 300, size: 7, lmax: 0.6, layer: 1 });
  fxMark('ring', x, y, 0.3, { cols: ['#fffaf0', '#ffe070', '#82b6e2'], r0: 14, r1: 90, th: 6, ci: 1 }); floatW(x, m.y - 26, k > 1 ? '이어치기!' : '터졌다!', '#ffe070', 22, 1);
  const base = Math.max(40 + P.lv * 6, d * 1.4) * k; if (m.shell) { m.shellT = 7; if (m.boss) { m.groggy = Math.max(m.groggy || 0, 1.8); floatW(x, m.y - 50, '껍질이 깨졌다!', '#fffaf0', 24, 1); } }
  addHit({ x, y, w: 170, h: 120, life: 0.1, pw: 0, fixed: base, el: 'mix', pierce: 99, heat: 2, kb: 160, r2: 1 }); RD.n = (RD.n || 0) + 1;
}
{
  const dm = dmgMon;
  dmgMon = function (m, o) {
    if (!isTale2() || !m || !m.alive || (o.fixed || 0) > 9999) return dm.apply(this, arguments); let k = 1; const need = m.need || m.d.need;
    if (need && !o.dot && o.el !== 'mix' && o.el !== need) { k = 0.12; if (gameTime - (m.noT || -9) > 0.7) { m.noT = gameTime; floatW(m.x + m.w / 2, m.y - 12, need === 'fire' ? '불이 필요하다' : '얼음이 필요하다', need === 'fire' ? '#ffa630' : '#9ad8ff', 18); } }
    if (m.shell && !(m.shellT > 0) && o.el !== 'mix') k *= 0.35; if (m.hideT > 0) k *= 0.2;
    if (m.front && !(m.groggy > 0) && !o.dot && o.el !== 'mix' && (Math.sign((o.x ?? heroCX()) - m.x - m.w / 2) || 1) === m.face) { k *= 0.3; if (gameTime - (m.clang || 0) > 0.5) { m.clang = gameTime; floatW(m.x + m.w / 2 + m.face * 40, m.y + 20, '막음', '#d4cede', 18); } }
    const q = k === 1 ? o : Object.assign({}, o, { pw: (o.pw || 0) * k, fixed: o.fixed ? o.fixed * k : o.fixed }), h0 = m.hp, r = dm.call(this, m, q, ...[...arguments].slice(2)), d = h0 - m.hp;
    if (d > 0 && m.alive) { if (o.el === 'ice') m.r2ice = gameTime + 4; else if (o.el === 'fire' && !o.dot && m.r2ice > gameTime && !(m.r2cd > gameTime)) r2Burst(m, d); } return r;
  };
  const dr = drawMon;
  drawMon = function (m, cx, cy) {
    if (!isTale2() || !m.alive) return dr.apply(this, arguments); const hid = m.hideT > 0; if (hid) ctx.globalAlpha = 0.18; dr.apply(this, arguments); ctx.globalAlpha = 1; if (hid) return;
    const x = R2(m.x + m.w / 2 - cx), y = R2(m.y - cy), need = m.need || m.d.need;
    if (need || (m.shell && !(m.shellT > 0))) { const c = !need ? ['#fffaf0', '#82b6e2'] : need === 'fire' ? ['#ffe070', '#ef6a3a'] : ['#c4e8ff', '#4a7eb6'], rx = m.w / 2 + 14, ry = m.h / 2 + 12; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2 + gameTime * 0.8, px = R2(x + Math.cos(a) * rx), py = R2(y + m.h / 2 + Math.sin(a) * ry); ctx.fillStyle = c[i % 2]; ctx.fillRect(px - 3, py - 3, 6, 6); } }
    if (m.r2ice > gameTime) { ctx.fillStyle = UI.ink; ctx.fillRect(x - 8, y - 22, 16, 16); drawPixIcon('flake', ['#c4e8ff'], x - 6, y - 20); }
  };
}

// ---- places that ask for one of the two. R2G[map] = [{ t: 'ice', x: [x0, x1], y: [y0, y1], flag }, { t: 'water', x, y (row that freezes), bot, flag }, { t: 'lamps', flag, list: [{ x, y, el }], door: { x, y }, done }] ----
const R2G = {}; const r2Now = () => (isTale2() && R2G[World.id]) || [];
const r2Cells = (x, y, from, to) => { for (let a = x[0]; a <= x[1]; a++) for (let b = y[0]; b <= y[1]; b++) { const g = World.grid[b]; if (g && g[a] === from) g[a] = to; } };
const r2Puff = (x, y, cols, n = 40) => { for (let k = 0; k < n; k++) emit(rnd(x[0], x[1] + 1) * TS, rnd(y[0], y[1] + 1) * TS, 1, { cols, smin: 20, smax: 130, size: 5, lmax: 0.8, grav: 260, layer: 1 }); };
{
  const ld = World.load;
  World.load = function () {
    const r = ld.apply(this, arguments); RD.shots = []; RD.lock = 0; if (!isTale2()) return r;
    r2Now().forEach((G, i) => {
      G.hp = 3; const on = P.flags[G.flag];
      if (G.t === 'ice' && !on) r2Cells(G.x, G.y, '.', 'I'); if (G.t === 'water' && on) r2Cells(G.x, [G.y, G.y], '.', '='); if (G.t === 'lamps' && G.door && !on) r2Cells(G.door.x, G.door.y, '.', 'I');
      if (G.t === 'lamps') G.list.forEach((L, k) => { L.on = 0; L.cold = 0; this.ents.push({ type: 'obj', id: `r2l${i}_${k}`, prop: 'brazier', x: L.x * TS + 16, y: L.y * TS, face: 1, t: 0, vx: 0, r: 28, fireY: 40, light: 90, fire: () => !!P.flags[G.flag] || L.on > 0 || L.cold > gameTime, fireCols: () => (L.el === 'ice' || (L.el === 'both' && !(L.on > 0) && !P.flags[G.flag]) ? ['#ffffff', '#cfeaff', '#7ab8f0', '#3a70c0', '#20408a'] : undefined),
        talk: async () => say('', L.el === 'ice' ? '푸른 돌로 깎은 화로다. 얼음을 기다린다.' : L.el === 'both' ? '반은 붉고 반은 푸른 화로다. 얼음이 먼저, 그다음이 불이다.' : '붉은 돌로 깎은 화로다. 불을 기다린다.') }); });
    });
    return r;
  };
  const ah = addHit; addHit = function (o) { const q = ah.apply(this, arguments); if (isTale2() && (o.el === 'fire' || o.el === 'ice') && (r2Now().length || (World.fight && RD.lamps))) RD.shots.push(q || o); return q; };
  const near = (o, x0, x1, y0, y1) => { const w = (o.w || 0) / 2, hh = (o.h || 0) / 2; return o.x + w > x0 && o.x - w < x1 && o.y + hh > y0 && o.y - hh < y1; };
  RD.near = near;
  const up = World.update;
  World.update = function (dt) {
    if (isTale2() && this.hero && !this.busy && !this.hero.dead && pr('duo')) { consume('duo'); consume('kset'); if (duoCan() && RD.cd <= 0 && !this.hero.dash && !this.hero.roll) duoChange(); else if (P.flags.duoSwap) { floatW(heroCX(), this.hero.y - 14, RD.lock ? '이름을 빼앗겨 부를 수 없다' : P.flags.duoOff ? '지금은 혼자다' : P.duo.down > 0 ? `${Math.ceil(P.duo.down)}초 뒤에 일어난다` : '아직', '#9a90aa', 16); Snd.sfx('bad'); } }
    const r = up.call(this, dt), h = this.hero; if (!isTale2() || !h) return r; RD.cd = Math.max(0, RD.cd - dt);
    for (const m of this.mons) { if (m.shellT > 0) m.shellT -= dt; if (m.hideT > 0) m.hideT -= dt; }
    if (P.duo && !this.busy) { const o = P.duo; if (o.down > 0) { o.down -= dt; if (o.down <= 0) { o.down = 0; o.hp = Math.round(o.mhp * 0.35); kaelAllyCheck(); if (duoOn()) toast(`${o.name}이 다시 일어났다`, '#ffd08a'); } } else if (o.hp > 0) { o.hp = Math.min(o.mhp, o.hp + o.mhp * 0.012 * dt); o.mp = Math.min(o.mmp, o.mp + o.mmp * 0.03 * dt); } }
    const S = RD.shots; if (S.length) {
      for (const G of r2Now()) {
        if (P.flags[G.flag]) continue;
        if (G.t === 'ice') for (const o of S) { if (o.el !== 'fire' || o['g' + G.flag] || !near(o, G.x[0] * TS - 16, (G.x[1] + 1) * TS + 16, G.y[0] * TS, (G.y[1] + 1) * TS)) continue; o['g' + G.flag] = 1; Snd.sfx('melt'); emit(o.x, o.y, 14, { cols: ICE, smin: 40, smax: 180, size: 5, lmax: 0.6, grav: 300, layer: 1 }); if (--G.hp <= 0) { P.flags[G.flag] = 1; r2Cells(G.x, G.y, 'I', '.'); r2Puff(G.x, G.y, ICE); shake(5); break; } }
        if (G.t === 'water') for (const o of S) if (o.el === 'ice' && near(o, G.x[0] * TS, (G.x[1] + 1) * TS, (G.y - 3) * TS, (G.y + 2) * TS)) { P.flags[G.flag] = 1; r2Cells(G.x, [G.y, G.y], '.', '='); r2Puff(G.x, [G.y - 1, G.y], ICE); Snd.sfx('ice'); toast('물이 얼었다 — 밟고 건너자', '#c4e8ff'); break; }
        if (G.t === 'lamps') for (const L of G.list) for (const o of S) { if (!near(o, L.x * TS - 8, L.x * TS + 40, L.y * TS - 80, L.y * TS + 8)) continue; if (L.el === 'both') { if (o.el === 'ice' && !(L.on > 0)) { if (!(L.cold > gameTime)) Snd.sfx('ice'); L.cold = gameTime + 6; continue; } if (!(L.cold > gameTime)) continue; } else if (o.el !== L.el) continue; if (!(L.on > 0)) { Snd.sfx(L.el === 'ice' ? 'ice' : 'fire'); emit(L.x * TS + 16, L.y * TS - 44, 22, { cols: L.el === 'ice' ? ICE : FIRE, ang: -Math.PI / 2, spread: 1, smin: 40, smax: 170, size: 5, lmax: 0.6, layer: 1 }); } L.on = G.secs || 14; }
      }
      RD.shots = S.filter(o => (!o.dead || !o.seen) && ((o.seen = 1), true));
    }
    for (const G of r2Now()) if (G.t === 'lamps' && !P.flags[G.flag]) { if (G.list.every(L => L.on > 0)) { P.flags[G.flag] = 1; Snd.sfx('learn'); shake(4); if (G.door) { r2Cells(G.door.x, G.door.y, 'I', '.'); r2Puff(G.door.x, G.door.y, ICE); } saveGame(); if (G.done) runScript(G.done); } else if (!this.busy) for (const L of G.list) if (L.on > 0) { L.on -= dt; if (L.on <= 0) Snd.sfx('melt'); } }
    return r;
  };
  const fx = fxDraw;
  fxDraw = function (cx, cy, back) {
    fx(cx, cy, back); if (!back) return;
    for (const G of r2Now()) if (G.t === 'water') { const x = R2(G.x[0] * TS - cx), y = R2(G.y * TS - cy + 14), w = (G.x[1] - G.x[0] + 1) * TS, b = R2((G.bot || G.y + 4) * TS - cy); if (x > W || x + w < 0) continue; ctx.fillStyle = '#1e3458'; ctx.fillRect(x, y, w, b - y); ctx.fillStyle = '#2e5284'; ctx.fillRect(x, y, w, 22); if (P.flags[G.flag]) continue; for (let i = 0; i < w; i += 16) { ctx.fillStyle = Math.floor(i / 16 + gameTime * 3) % 3 ? '#82b6e2' : '#c4e8ff'; ctx.fillRect(x + i, y, Math.min(16, w - i), 4); } }
  };
}

// ---- arena lamps: [x, y, el]; m.lampsDone(m) runs when every one has been hit within `secs` ----
function r2Lamps(list, secs, done) { RD.lamps = { list: list.map(([x, y, el]) => ({ x, y, el, on: 0 })), t: secs, done }; }
{
  const up = World.update;
  World.update = function (dt) {
    const r = up.call(this, dt), A0 = RD.lamps; if (!A0) return r; if (!this.fight || !this.hero) { RD.lamps = null; return r; } A0.t -= dt;
    for (const L of A0.list) { emit(L.x + rnd(-6, 6), L.y - 44, 1, { cols: L.on ? (L.el === 'ice' ? ICE : FIRE) : ['#6e6284', '#9a90aa'], ang: -Math.PI / 2, spread: 0.4, smin: 20, smax: 60, size: L.on ? 6 : 3, lmax: 0.5, layer: 1 }); if (!L.on) for (const o of [...this.hits, ...RD.shots]) if (o.el === L.el && RD.near(o, L.x - 30, L.x + 30, L.y - 96, L.y + 6)) { L.on = 1; Snd.sfx(L.el === 'ice' ? 'ice' : 'fire'); flash(L.el === 'ice' ? '#9ad8ff' : '#ffa630', 0.3); break; } }
    if (A0.list.every(L => L.on)) { RD.lamps = null; Snd.sfx('learn'); A0.done(1); } else if (A0.t <= 0) { RD.lamps = null; A0.done(0); } return r;
  };
  // the braziers of the game: cold ones show by the coals in the bowl which fire they wait for
  let iceLit = null; const iceBowl = () => { if (iceLit) return iceLit; const im = IMG.prop_brazier_lit, c = mk(im.width, im.height), g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height), q = d.data; for (let i = 0; i < q.length; i += 4) if (q[i + 3] && q[i] - q[i + 2] > 60) { const l = q[i] + q[i + 1], t = l > 420 ? [255, 250, 240] : l > 330 ? [196, 232, 255] : l > 260 ? [130, 182, 226] : [74, 126, 182]; q[i] = t[0]; q[i + 1] = t[1]; q[i + 2] = t[2]; } g.putImageData(d, 0, 0); return iceLit = c; };
  const bowl = (L, x, y) => { const im = !L.on ? IMG.prop_brazier_cold : L.el === 'ice' ? iceBowl() : IMG.prop_brazier_lit, w = im.width * 2, h = im.height * 2; ctx.drawImage(im, x - w / 2, y - h, w, h); if (!L.on) { const c = L.el === 'ice' ? ['#4a7eb6', '#c4e8ff'] : ['#c63a34', '#ffa630'], b = Math.floor(gameTime * 4) % 2; ctx.fillStyle = c[0]; ctx.fillRect(x - 8, y - 36, 16, 6); ctx.fillStyle = c[1]; ctx.fillRect(x - 6 + b * 6, y - 36, 4, 2); } };
  const fx = fxDraw;
  fxDraw = function (cx, cy, back) { fx(cx, cy, back); if (!back || !RD.lamps) return; for (const L of RD.lamps.list) { const x = R2(L.x - cx), y = R2(L.y - cy), c = L.el === 'ice' ? ['#82b6e2', '#2e5284'] : ['#ffa630', '#8e2230']; if (IMG.prop_brazier_cold && IMG.prop_brazier_lit) { bowl(L, x, y); continue; } ctx.fillStyle = UI.ink; ctx.fillRect(x - 6, y - 32, 12, 32); ctx.fillRect(x - 18, y - 44, 36, 14); ctx.fillStyle = c[L.on ? 0 : 1]; ctx.fillRect(x - 16, y - 42, 32, 10); ctx.fillStyle = c[1]; ctx.fillRect(x - 4, y - 32, 8, 32); } };
}

// ---- the plate of the other one, under the corner plate ----
{
  const hu = drawHUD;
  drawHUD = function () {
    hu.apply(this, arguments); if (!duoOn()) return; const o = P.duo, X = 12, Y = 142, k = o.hero === 'kael', im = IMG[k ? 'por_kael' : 'por_rian'], dn = o.down > 0 || o.hp <= 0; ctx.fillStyle = UI.ink; ctx.fillRect(X, Y, 200, 48); ctx.fillStyle = UI.frame; ctx.fillRect(X + 2, Y + 2, 196, 44); ctx.fillStyle = UI.panel; ctx.fillRect(X + 4, Y + 4, 192, 40);
    if (im && im.width) { if (dn) ctx.globalAlpha = 0.4; ctx.drawImage(im, 14, 5, 80, 80, X + 4, Y + 4, 40, 40); ctx.globalAlpha = 1; } gauge(X + 52, Y + 10, 108, 12, dn ? 0 : clamp(o.hp / o.mhp, 0, 1), '#c63a34', { bg: '#2a1a18', bottom: '#8e2230' }); gauge(X + 52, Y + 28, 108, 8, clamp(o.mp / o.mmp, 0, 1), '#4a7eb6', { bg: '#121c38', bottom: '#2e5284' });
    if (dn) txt(String(Math.ceil(o.down || 0)), X + 178, Y + 14, UI.dim, 20, 'center'); else if (P.flags.duoSwap) { ctx.fillStyle = UI.ink; ctx.fillRect(X + 168, Y + 14, 20, 20); mini(keyMini('duo'), X + (keyMini('duo').length > 1 ? 171 : 174), Y + 19, duoCan() && RD.cd <= 0 ? UI.accent : UI.dim, { shadow: false }); }
  };
}
if (typeof document !== 'undefined') { const b = document.querySelector('[data-k="duo"]'); if (b) setInterval(() => { b.style.display = isTale2() && P.flags.duoSwap ? '' : 'none'; }, 500); }

// ---- the start: both as strong as they came out of their own stories ----
function r2Hero(who) {
  const keep = P, old = loadSave(who === 'rian' ? 'rian' : 'kael1'), good = old && old.flags && (who === 'rian' ? old.flags.ending || old.lv >= 25 : old.flags.k11done || old.lv >= 28); P = newPlayer();
  if (who === 'kael') Object.assign(P, { hero: 'kael', name: '카엘', cls: 'icemage', path: 'K', skills: { icebolt: 1 } });
  if (good) for (const k of [...DUO_F, 'lv']) if (old[k] !== undefined) P[k] = cpy(old[k]);
  if (who === 'kael') Object.assign(P, { hero: 'kael', name: '카엘' }); P.flags.spMile = good ? old.flags.spMile || 0 : 0; P.keys = (P.keys || []).slice(0, 4); while (P.keys.length < 4) P.keys.push(null); P.locked = P.locked || {};
  const gear = who === 'rian' ? { wpn: 'staff4', arm: 'robe4', acc: null } : { wpn: 'frostheart', arm: 'robe3', acc: 'frostring' }; for (const k in gear) { const a = EQUIP[P.eq[k]], b = EQUIP[gear[k]]; if (b && (!a || (a.mag || 0) + (a.def || 0) * 2 < (b.mag || 0) + (b.def || 0) * 2)) P.eq[k] = gear[k]; }
  while (P.lv < 33) gainExp(expNext(P.lv) - P.exp); if (!good) k1Build(); const s = stats(); P.hp = s.hp; P.mp = s.mp; const o = duoPack(), lv = P.lv; P = keep; return [o, lv];
}
function newRian2() {
  const [r, a] = r2Hero('rian'), [k, b] = r2Hero('kael'); P = newPlayer(); Object.assign(P, { tale: 2, lv: Math.max(a, b), exp: 0, gold: 0, inv: { hipotion: 5, hiether: 4 }, map: 'r1vale' }); duoUnpack(r); P.duo = k; const s = stats(); P.hp = s.hp; P.mp = s.mp; return P;
}
async function rian2Intro() {
  Snd.music('title'); World.hero = null; FX.fade = 1; const c = RCH[0]; Game.stack = [WorldMode]; kPut(c.map, -1); await runScript(() => r2Start(c));
}
rian2Teaser = function () { P = newRian2(); rian2Intro(); };

// ---- chapters ----
const RCH = []; const rOn = n => !!P.flags['r' + n + 'on'], rDone = n => !!P.flags['r' + n + 'done'], rCur = () => RCH.find(c => !rDone(c.n));
function rChapter(c) { RCH.push(c); CH_MAIN.add(c.title); }
CH_MAIN.add('그 밤에 태어난 아이'); CH_SKIP.add('그 밤에 태어난 아이'); CH_SKIP.add('나란히 싸우기');
function r2Set(face) { // before a scene: Rian in front, Kael a step behind him
  const h = World.hero; if (!h) return; if (P.hero !== 'rian') duoSwap(1); if (face) h.face = face; const a = allies().find(o => o.duo); if (a) { a.x = clamp(h.x - h.face * 52, 8, World.w * TS - 40); a.y = h.y; a.vx = 0; a.vy = 0; a.face = h.face; }
}
const rS = fn => async (...a) => { r2Set(); await fn(...a); }; // a scene with both
const rAlly = () => allies().find(o => o.duo);
function r2Full() { kFull(); if (P.duo) { delete P.duo.down; P.duo.hp = P.duo.mhp; P.duo.mp = P.duo.mmp; kaelAllyCheck(); } }
async function rGo(map, face = 1, sp = 'L') { await fadeTo(1, 0.6); kPut(map, face, sp); r2Full(); saveGame(); await fadeTo(0, 0.8); }
async function r2Start(c) {
  if (rOn(c.n)) return; if (FX.fade < 1) await fadeTo(1, 0.8); if (P.hero !== 'rian') duoSwap(1); kLevel(Math.min(40, c.lv)); await c.intro(); P.flags['r' + c.n + 'on'] = 1; kPut(c.map, c.face || 1); r2Full(); r2Set(); saveGame(); await fadeTo(0, 1.2);
  toast(`리안 2편 ${c.n}장 「${c.title}」`, '#ffd08a'); if (c.begin) await c.begin();
}
async function rFinish(n) { P.flags['r' + n + 'done'] = 1; P.sp += 1; P.duo.sp = (P.duo.sp || 0) + 1; r2Full(); saveGame(); Snd.sfx('learn'); toast(`${n}장 끝 — 리안과 카엘 모두 스킬 포인트 +1`, '#ffd08a'); }
async function r2Wake() { const to = MAPS[P.map] ? P.map : 'r1vale'; kFull(); World.hero = null; World.load(to, 'L'); P.map = to; r2Full(); await fadeTo(0, 3); await say(P.name, P.hero === 'kael' ? '…아직이다. 리안, 일어날 수 있겠나.' : '…아직이에요. 저, 다시 일어날 수 있어요.'); }
{
  const up = World.update;
  World.update = function (dt) { const r = up.call(this, dt); if (isTale2() && this.hero && !this.busy && !this.fight && !this.hero.dead && Game.top() === WorldMode) { const c = rCur(); if (c && !rOn(c.n)) runScript(() => r2Start(c)); } return r; };
  const ql = questList;
  questList = function () {
    if (!isTale2()) return ql.apply(this, arguments); const c = rCur(), q = [['그 밤에 태어난 아이', !c ? '긴 겨울이 봄으로 이어졌다.' : rOn(c.n) ? c.line() : '…', !c]];
    if (P.flags.duoSwap) q.push(['나란히 싸우기', `${keyName('duo')} 키로 리안과 카엘을 바꾼다. 얼린 적에게 불을 이으면 크게 터진다. 한쪽이 쓰러지면 다른 쪽이 대신 선다.`, false]); for (const o of RCH) if (rOn(o.n)) q.push([o.title, rDone(o.n) ? '완료' : `${o.n}장. ${o.sub}`, rDone(o.n)]); return q;
  };
  const wm = makeWorldMap, AT = [['서리골', 300, 130], ['엠버 평원', 520, 420], ['하르벤', 330, 420], ['성화의 사원', 330, 500], ['왕도', 860, 560], ['첫 화로', 1010, 500], ['하얀 방', 760, 200], ['하르벤 다리', 330, 330], ['첫 불의 산', 620, 160], ['산꼭대기', 620, 90]];
  makeWorldMap = function () {
    if (!isTale2()) return wm.apply(this, arguments);
    return { update() { if (pr('cancel') || pr('menu') || pr('ok')) { consume('cancel'); consume('menu'); consume('ok'); Snd.sfx('cancel'); Game.pop(this); } },
      draw() { ctx.fillStyle = UI.ink; ctx.fillRect(0, 0, W, H); win(16, 16, W - 32, 44); txt('둘이 걸어온 길', 32, 26, UI.accent, 24); const c = rCur(), n = c ? c.n : 10;
        for (let i = 1; i < n; i++) { const [, a, b] = AT[i - 1], [, x, y] = AT[i], d = Math.hypot(x - a, y - b); ctx.fillStyle = UI.dim; for (let k = 0; k < d; k += 18) ctx.fillRect(R2(a + (x - a) * k / d), R2(b + (y - b) * k / d), 8, 4); } AT.slice(0, n).forEach(([s, x, y], i) => { const on = i === n - 1; win(x - 80, y - 22, 160, 44); txt(s, x, y - 10, on ? UI.accent : UI.text, 20, 'center'); }); txt(`${keyName('menu')} · ${keyName('cancel')}  닫기`, W / 2, 660, UI.dim, 20, 'center'); } };
  };
}

// ---- building blocks ----
const rMap = (id, o) => { HORDE_OFF.push(id); BIGP_OFF.push(id); MAPS[id] = Object.assign({ noDecor: 1, noSwarm: 1, props: [] }, o); };
const rSpr = (name, ds, box, o = {}) => Object.assign(newLookSp([name, o.fr || F4, ds, o.fps || 6], box, 1), o.mode ? { mode: o.mode } : {});
function rFoe(id, base, o) { kFoe(id, base, o); if (o.sp) delete NEW_LOOK[id]; }
function rBoss(id, epi, o, B) { ENEMIES[id] = Object.assign({ look: 'cultist', boss: id, scale: 2, gold: 0, fire: 1, ice: 1, noLoot: 1, exp: 1500, def: 24, atk: 66 }, o); BOSS_EPI[id] = epi; BOSS[id] = B; }
const RP = { // moves the bosses of this part share
  async bolts(m, n = 4, look = 'ice', sp = 360) { for (let k = 0; k < n; k++) { const x = m.x + m.w / 2, y = m.y + m.h * 0.4; Snd.sfx(look === 'ice' ? 'ishot' : 'bolt'); eshot(x, y, aimAt(x, y), sp, m, 0.9, look); if (!await bwA(m, 0.3)) return false; } return bwA(m, 0.7); },
  async fan(m, look = 'ice', k = 2) { for (let j = 0; j < k; j++) { const x = m.x + m.w / 2, y = m.y + m.h * 0.4, a = aimAt(x, y); Snd.sfx(look === 'ice' ? 'ishot' : 'fire'); for (let i = -2; i <= 2; i++) eshot(x, y, a + i * 0.18, 300, m, 0.9, look); if (!await bwA(m, 0.7)) return false; } return bwA(m, 0.5); },
  async dash(m, cols = ICE) { const [a, b] = World.arena, d = Math.sign(heroCX() - m.x - m.w / 2) || 1, x1 = clamp(heroCX() + d * 130, a + m.w / 2, b - m.w / 2), x0 = m.x + m.w / 2; warn(Math.min(x0, x1), World.arenaFloor - 64, Math.abs(x1 - x0), 64, 0.7, null); if (!await bwA(m, 0.7)) return; Snd.sfx('dash'); for (let i = 0; i < 12; i++) { m.x += (x1 - m.w / 2 - m.x) * 0.3; emit(m.x + m.w / 2, World.arenaFloor - rnd(6, 60), 4, { cols, smin: 20, smax: 90, size: 5, lmax: 0.4, layer: 1 }); haz({ x: m.x, y: World.arenaFloor - 70, w: m.w, h: 70, life: 0.06, atk: m.d.atk, pw: 1.1, kind: 'phys', draw: 'smash' }); if (!await bwA(m, 0.025)) return; } await bwA(m, 0.9); },
  async waves(m, look = 'wave', n = 1) { m.shake = 0.7; if (!await bwA(m, 0.7)) return; const c = m.x + m.w / 2, fy = World.arenaFloor; for (let i = 0; i < n; i++) { Snd.sfx('quake'); shockwave(c, fy, -1, m, 1.1, 320 + i * 40, look); shockwave(c, fy, 1, m, 1.1, 320 + i * 40, look); if (!await bwA(m, 0.75)) return; } await bwA(m, 0.6); },
  async rain(m, look = 'icicle', n = 9) { for (let i = 0; i < n; i++) { icicle(i % 3 ? rnd(World.arena[0] + 20, World.arena[1] - 20) : heroCX(), m, 0.7, 1.05, look); if (!await bwA(m, 0.15)) return; } await bwA(m, 0.8); },
  async spikes(m, n = 4) { for (let i = 0; i < n; i++) { spike(clamp(heroCX() + rnd(-40, 40), World.arena[0] + 30, World.arena[1] - 30), 56, 88, 0.75, m, 1.1, 'ice'); if (!await bwA(m, 0.38)) return; } await bwA(m, 0.9); },
  sweep: async m => BOSS.k9eraser.sweep(m), half: async m => BOSS.k9eraser.half(m),
  async call(m, ids) { Snd.sfx('warp'); const [a, b] = World.arena; if (World.mons.filter(o => o.add && o.alive).length < 2) ids.forEach((id, i) => addMon(id, i ? b - 70 : a + 70, World.arenaFloor - (ENEMIES[id].ai === 'fly' ? 90 : 0), m)); await bwA(m, 0.9); },
};
const rFloat = { init(m) { m.fly = true; m.ghost = true; m.cy = m.y - 40; m.tx = m.x; }, move(m, dt) { m.face = Math.sign(heroCX() - m.x - m.w / 2) || m.face; m.x += clamp(m.tx - m.x, -1, 1) * Math.min(Math.abs(m.tx - m.x), (m.fast || 90) * dt); m.y = m.cy + Math.sin(m.t * 2) * 14; if (!m.fast && Math.random() < dt * 0.6) m.tx = clamp(heroCX() + rnd(-220, 220), World.arena ? World.arena[0] + 20 : 0, World.arena ? World.arena[1] - m.w - 20 : 9e9); } };
const rBat = (id, x, a, b, music = 'boss') => battle([].concat(id), { x: x * TS, arena: [a * TS, b * TS], music });
const rWon = async (id, x, a, b, music) => (await rBat(id, x, a, b, music)) === 'win';
// test only
function r2SkipTo(n) {
  P = newRian2(); for (const c of RCH) if (c.n < n) { P.flags['r' + c.n + 'on'] = P.flags['r' + c.n + 'done'] = 1; if (c.skip) c.skip(P.flags); } kLevel(Math.min(40, (RCH.find(c => c.n === n) || RCH[0]).lv)); FX.fade = 0; Game.stack = [WorldMode]; World.busy = 0; kPut(n > 1 ? RCH[n - 2].map : 'r1vale');
}
window.__r2 = { to: r2SkipTo, RD, R2G, swap: () => duoChange(), can: () => duoCan(), chapters: () => RCH.map(c => c.n), duo: () => P.duo, KB: KBOWL, hit: (x, y, el) => addHit({ x, y, w: 60, h: 90, life: 0.1, pw: 0.1, el, pierce: 99, heat: 0 }) };
