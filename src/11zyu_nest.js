// ===================== 「버섯 둥지」 (2026-12-25, IDEAS 103차-4) =====================
// East of the long ladder on the lowest floor of the forest: a cave where three big mushrooms stop a passage. A spore bag sent back (11zyr) at the beast on the ledge bursts
// over them and they shrink; they swell again one after another, so it is a run against them. From inside a mushroom always gives way: nobody is shut in. Behind them a chest;
// once it has been opened the beast is gone and they stay small. While they stand, a fallen beast is replaced (the later ones pay nothing). New flag: only the chest's own chest_ms1.
const NEST = { map: 'forest', room: [114, 124, 28, 36], pass: [125, 146, 33, 36], ledge: [125, 128, 28, 31], step: [135, 136, 36], doors: [126, 132, 138], open: [3, 4.2, 5.4], warn: 0.9, at: 126.2, range: 420, back: 3.5, near: 122, gone: 0, k: [0, 0, 0], left: [0, 0, 0], hx: null, cols: ['#c63a34', '#8e2230', '#e6c48e', '#8cae52'] };
EQUIP.capbrooch = { slot: 'acc', name: '버섯갓 브로치', hp: 30, res: 8, price: 0, uniq: ['독에 걸리지 않는다', '되받아친 포자에 적이 더 오래 비틀거린다'] };
{
  const put = ([x0, x1, y0, y1], ch) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) patchCell(NEST.map, x, y, ch); };
  put(NEST.room, '.'); put(NEST.ledge, '.'); put(NEST.pass, '.'); put([NEST.step[0], NEST.step[1], NEST.step[2], NEST.step[2]], '#');
  const L = MAPS[NEST.map].legend; L['㉩'] = CHEST('ms1', 'capbrooch', 1); L['㉪'] = SIGN('「버섯이 길을 막았다. 늪지 괴물의 포자를 뒤집어쓰면 잠깐 오므라든다. 뛰어라.」'); patchCell(NEST.map, 144, 36, '㉩'); patchCell(NEST.map, 116, 36, '㉪');
  MAPS[NEST.map].props = (MAPS[NEST.map].props || []).concat([['glamp', 118, 36], ['glamp', 142, 36]]);
}
const nestHere = () => World.id === NEST.map && World.m, nestShut = () => nestHere() && !P.flags.chest_ms1;
const nestIn = (o, pad = 0) => { const [x0, , y0, y1] = NEST.room, x1 = NEST.pass[1]; return o.x + o.w > x0 * TS - pad && o.x < (x1 + 1) * TS && o.y + o.h > y0 * TS - 8 && o.y < (y1 + 1) * TS + 8; };
function nestBeast(again) {
  packRoom(); const m = spawnMon('shroom', NEST.at * TS, (NEST.ledge[3] + 1) * TS); m.elite = null; m.respawn = false; m.packed = 1; m.nest = 1; m.shotT = 1;
  m.d = Object.assign({}, m.d, { spd: 0, aggro: NEST.range, shot: Object.assign({}, m.d.shot, { range: NEST.range }) }, again ? { exp: 0, gold: 0, drop: [] } : {}); if (again) m.spawnT = 0.6; return m;
}
function nestSpore(o) { // a spore bag sent back has burst: over the mushrooms?
  const x = o.x + o.w / 2, y = o.y + o.h / 2, [, , y0] = NEST.ledge, b = NEST.pass; if (o.draw !== 'spore' || !nestShut() || x < NEST.near * TS || x > (b[1] + 1) * TS || y < y0 * TS - 20 || y > (b[3] + 1) * TS + 20) return;
  NEST.left = NEST.open.slice(); Snd.sfx('door'); Snd.noise(0.4, 0.1, 500, 0, 1, 160); for (const d of NEST.doors) emit(d * TS + 32, b[3] * TS, 10, { cols: NEST.cols, ang: -Math.PI / 2, spread: 1.2, smin: 30, smax: 140, grav: 200, size: 6, lmax: 0.8, layer: 1 });
  floatW((NEST.doors[0] + 1) * TS, b[3] * TS - 60, '오므라든다! 뛰어라', '#ffe070', 20);
}
{
  const ld = World.load; World.load = function () {
    const r = ld.apply(this, arguments); NEST.left = [0, 0, 0]; NEST.k = nestShut() ? [0, 0, 0] : [1, 1, 1]; NEST.gone = 0; NEST.hx = null; if (!nestHere() || !this.hero) return r;
    if (this.m.bigp) this.m.bigp = this.m.bigp.filter(p => p[1] < NEST.room[0] || p[2] < NEST.room[2] - 1); // nothing that looks like one of the three
    this.mons = this.mons.filter(m => !nestIn(m)); if (nestShut()) nestBeast(); return r; // no pack in here
  };
  const up = World.update; World.update = function (dt) {
    const r = up.apply(this, arguments), h = this.hero; if (!nestHere() || !h) return r; const shut = nestShut(), by = (NEST.pass[3] + 1) * TS, inn = h.y + h.h > NEST.pass[2] * TS && h.y < by, hx = NEST.hx == null ? h.x : NEST.hx;
    for (let i = 0; i < 3; i++) {
      const X = NEST.doors[i] * TS, X2 = X + 2 * TS, was = NEST.left[i]; if (was > 0) { NEST.left[i] = Math.max(0, was - dt); if (was > NEST.warn && NEST.left[i] <= NEST.warn) Snd.sfx('cursor'); }
      if (shut && !(NEST.left[i] > 0) && inn && hx + h.w <= X + 6 && h.x + h.w > X) { h.x = X - h.w; if (h.vx > 0) h.vx = 0; } // whole and swollen: no way through, dash or not
      const over = inn && h.x + h.w > X + 1 && h.x < X2 - 1, wasIn = inn && hx + h.w > X + 1 && NEST.k[i] > 0.5, from = inn && h.face < 0 && h.x >= X2 - 1 && h.x < X2 + 20; // pushed from the inside it gives way
      const open = !shut || NEST.left[i] > 0 || from || (over && wasIn), k0 = NEST.k[i]; NEST.k[i] = approach(k0, open ? 1 : 0, dt * (open ? 7 : 4)); if (k0 > 0.5 && NEST.k[i] <= 0.5) { Snd.noise(0.2, 0.08, 300, 0, 1, 120); }
    }
    NEST.hx = h.x; if (!shut || this.busy) { if (!shut) for (const m of this.mons) if (m.nest && m.alive) { m.alive = false; m.deadT = 9; } return r; }
    const m = this.mons.find(o => o.nest && o.alive), [a, b] = NEST.ledge; if (m) { if (nestIn(h) && h.x < NEST.doors[0] * TS) m.angry = Math.max(m.angry || 0, 0.5); /* the ledge is higher than a foe looks */ m.x = clamp(m.x, a * TS + 2, (b + 1) * TS - m.w - 2); NEST.gone = 0; } else if (nestIn(h, 200)) { NEST.gone += dt; if (NEST.gone > NEST.back) { NEST.gone = 0; nestBeast(1); } }
    for (const o of this.mons) if (!o.nest && !o.fly && o.alive && nestIn(o)) { o.x = NEST.room[0] * TS - o.w - 1; if (o.vx > 0) o.vx = 0; }
    return r;
  };
  const hz = hazUpdate; hazUpdate = function () { const L = nestShut() ? World.haz.filter(o => o.back && !o.dead) : null, r = hz.apply(this, arguments); if (L) for (const o of L) if (o.dead) nestSpore(o); return r; };
  const sf = stoneFly; stoneFly = function () { if (P.eq.acc !== 'capbrooch') return sf.apply(this, arguments); const s = STB.spore.stun; STB.spore.stun = s * 1.6; try { return sf.apply(this, arguments); } finally { STB.spore.stun = s; } };
  const hh = hurtHero; hurtHero = function (atk, kind, src, o) { if (o && o.poison && P.eq.acc === 'capbrooch') arguments[3] = Object.assign({}, o, { poison: 0 }); return hh.apply(this, arguments); };
  const dh = drawHits; drawHits = function (cx, cy, back) {
    if (back && nestHere() && IMG.bp_mushroom_trio) for (let i = 0; i < 3; i++) { // squeezed flat while they are shrunk (one picture until REQ-ART-107)
      const X = R2((NEST.doors[i] + 1) * TS - cx), Y = R2((NEST.pass[3] + 1) * TS - cy) + 4; if (X < -80 || X > W + 80) continue; const k = NEST.k[i], l = NEST.left[i], w = R2(104 + 12 * k), hh = R2(128 - 96 * k), sh = l > 0 && l < NEST.warn ? (Math.floor(gameTime * 16) % 2 ? 2 : -2) : 0;
      if (IMG.nest_mushroom) { cellF('nest_mushroom', k < 0.12 ? (sh ? 1 : 0) : k < 0.45 ? 1 : k < 0.85 ? 2 : 3, X + sh, Y, 2, i % 2 === 1); continue; }
      ctx.save(); if (i % 2) { ctx.translate(X * 2, 0); ctx.scale(-1, 1); } ctx.drawImage(IMG.bp_mushroom_trio, 0, 0, 52, 56, X - w / 2 + sh, Y - hh, w, hh); ctx.restore();
    }
    return dh.apply(this, arguments);
  };
}
window.tNest = () => ({ N: NEST, beast: World.mons.filter(m => m.nest && m.alive), shut: !!nestShut() }); // tests only
