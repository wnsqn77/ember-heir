// ===================== 「서로 싸우는 무리」 (2026-12-26, IDEAS 135차-3) =====================
// Some beasts cannot stand each other. When two of them stand close on one floor and neither has the hero on its mind, they go for each other in turns. While they do, they neither see nor hurt the hero.
// It ends with one flat on the ground (never dead: the hero's own blow must do that, so exp and gold stay as they were) and the other worn out. The hero's first blow into a fight in progress strikes harder, but wakes both.
// Both of one fight struck down before they recover: a little gold on top. New flags only: feudTip, feudN (such pairs).
const FEU = { pairs: [['dog', 'swarmrat'], ['wolf', 'slime'], ['frostwolf', 'swarmrabbit'], ['frostwolf', 'yeti'], ['kobold', 'lavaslime'], ['kobold', 'swarmcoal']],
  see: 230, far: 190, view: 520, viewY: 240, out: 340, most: 2, cd: 18, rest: 30, every: 0.6, run: 120, bite: 0.15, floor: 0.1, wind: 0.34, leap: 0.14, rec: 0.42, down: 6, pant: 2.2, sneak: 1.5, max: 16, pay: 10, payLv: 2, t: 0, wait: 0 };
let feuds = [];
const feuKind = (a, b) => FEU.pairs.some(p => p[0] === a && p[1] === b || p[1] === a && p[0] === b);
const feuFit = m => m.alive && !m.fd && !m.boss && !m.elite && !m.fly && !m.ghost && !m.lead && !m.foreman && !m.bearer && !m.keeper && !m.thf && !m.hidden && !m.inFight && !m.add && !m.asleep && !m.burn && !m.jug && !(m.frz > 0) && !(m.stun > 0) && !(m.angry > 0) && !(m.spawnT > 0) && m.onGround !== false && (!m.st || m.st === 'move' || m.st === 'wind') && !(m.feuRest > gameTime);
const feuRow = m => Math.round((m.y + m.h) / TS);
function feuWay(a, b) { const r = feuRow(a); if (r !== feuRow(b)) return false; let x = Math.floor((a.x + a.w / 2) / TS), y = Math.floor((b.x + b.w / 2) / TS); if (x > y) [x, y] = [y, x]; for (; x <= y; x++) if (!thfFirm(x, r)) return false; return true; }
function feuFind() {
  const h = World.hero, L = World.mons.filter(m => Math.abs(m.x - h.x) < FEU.view && Math.abs(m.y - h.y) < FEU.viewY && FEU.pairs.some(p => p.includes(m.id)) && feuFit(m) && Math.abs(m.x + m.w / 2 - heroCX()) > FEU.far); let best = null, bd = FEU.see;
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], d = Math.abs(a.x + a.w / 2 - b.x - b.w / 2); if (d < bd && feuKind(a.id, b.id) && feuWay(a, b)) { bd = d; best = [a, b]; } }
  return best;
}
function feuBring() { // packs keep to themselves: one of the other kind from far off comes to a beast just out of sight
  const h = World.hero, X = m => Math.abs(m.x + m.w / 2 - heroCX()), L = World.mons.filter(m => FEU.pairs.some(p => p.includes(m.id)) && feuFit(m)), near = L.filter(m => X(m) > FEU.out && X(m) < FEU.view && Math.abs(m.y - h.y) < 120).sort((a, b) => X(a) - X(b));
  for (const a of near) for (const o of L) { if (!o.horde || X(o) < 1100 || !feuKind(a.id, o.id)) continue;
    const s = Math.sign(a.x - h.x) || 1, was = [o.x, o.y, o.home]; o.x = a.x + a.w / 2 + s * 150 - o.w / 2; o.y = a.y + a.h - o.h; if (feuWay(a, o)) { o.home = [o.x, o.y]; o.vx = o.vy = 0; o.st = 'move'; return [a, o]; } [o.x, o.y, o.home] = was; break; }
  return null;
}
function feuStart(a, b) {
  const f = { a, b, t: 0, k: 'near', kt: 0, who: Math.random() < 0.5 ? a : b, n: 0 }; feuds.push(f); for (const m of [a, b]) { m.fd = f; m.st = 'move'; m.lg = null; floatW(m.x + m.w / 2, m.y - 14, '!', '#ef6a3a', 24); } Snd.sfx('growl'); return f;
}
function feuEnd(f, how) { // 'done': one is down; 'hit': the hero broke in; 'off': nothing came of it
  if (f.end) return; f.end = how; feuds = feuds.filter(o => o !== f); for (const m of [f.a, f.b]) { m.fd = null; m.feuRest = gameTime + FEU.rest; m.st = 'move'; m.lgCD = 1; m.dashCD = 1; m.atkCD = 1; m.shotT = 1; m.aiT = rnd(0.4, 0.9); }
}
function feuDone(f, lost) {
  const won = lost === f.a ? f.b : f.a; feuEnd(f, 'done'); lost.stun = FEU.down; lost.feuDown = gameTime + FEU.down; won.stun = FEU.pant; won.feuDown = gameTime + FEU.pant; lost.feuP = won.feuP = { t: gameTime + FEU.down + 3, n: 0 }; lost.vx = won.vx = 0;
  Snd.sfx('land'); emit(lost.x + lost.w / 2, lost.y + lost.h, 12, { cols: ['#d4cede', '#9a90aa', '#6e6284'], ang: -Math.PI / 2, spread: 1.2, smin: 40, smax: 130, grav: 300, size: 5, lmax: 0.5, layer: 1 });
  if (!P.flags.feudTip && Math.abs(lost.x - World.hero.x) < 700) { P.flags.feudTip = 1; toast('사이가 나쁜 놈들이 싸워 지쳤다. 지금 치자', UI.accent); }
}
const feuMove = (m, d, v, dt) => { if (!thfFirm(Math.floor((d > 0 ? m.x + m.w + 2 : m.x - 2) / TS), feuRow(m))) return false; m.x += d * v * dt; return true; };
function feuStep(f, dt) { // once a frame for the pair
  const { a, b } = f; if (!a.alive || !b.alive || !World.mons.includes(a) || !World.mons.includes(b) || a.burn || b.burn || f.t > FEU.max) return feuEnd(f, 'off'); f.t += dt; f.kt += dt; if (!a.onGround || !b.onGround) return; if (feuRow(a) !== feuRow(b)) return feuEnd(f, 'off');
  const m = f.who, o = m === a ? b : a, dx = o.x + o.w / 2 - m.x - m.w / 2, d = Math.sign(dx) || 1, gap = Math.abs(dx) - (m.w + o.w) / 2; a.face = Math.sign(b.x + b.w / 2 - a.x - a.w / 2) || 1; b.face = -a.face; a.vx = b.vx = 0;
  if (f.k === 'near') { if (gap < 34) { f.k = 'wind'; f.kt = 0; return; } for (const q of [m, o]) if (feuMove(q, q.face, FEU.run, dt)) q.vx = q.face * FEU.run; }
  else if (f.k === 'wind') { feuMove(m, -d, 30, dt); if (f.kt > FEU.wind) { f.k = 'leap'; f.kt = 0; } }
  else if (f.k === 'leap') {
    if (gap > -8) feuMove(m, d, 340, dt); m.vx = d * 200; if (f.kt < FEU.leap) return; f.k = 'rec'; f.kt = 0; f.n++; const w = clamp(Math.sqrt(m.max / o.max), 0.6, 1.7), v = Math.max(1, R2(o.max * FEU.bite * w * rnd(0.8, 1.2)));
    o.hp = Math.max(Math.ceil(o.max * FEU.floor), o.hp - v); o.hurtT = 0.22; feuMove(o, d, 700, dt); floatW(o.x + o.w / 2, o.y - 6, `${v}`, '#9a90aa', 20); const near = Math.abs(o.x - World.hero.x) < 700; if (near) Snd.tone(rnd(150, 210), 0.07, 'sawtooth', 0.03);
    emit(o.x + o.w / 2 - d * o.w * 0.4, o.y + o.h * 0.45, 7, { cols: ['#fffaf0', '#d4cede', '#c63a34'], ang: d > 0 ? -0.5 : Math.PI + 0.5, spread: 0.7, smin: 60, smax: 190, grav: 500, size: 4, lmax: 0.35, layer: 1 });
    if (o.hp <= Math.ceil(o.max * FEU.floor)) feuDone(f, o);
  } else if (f.kt > FEU.rec) { f.who = o; f.k = 'near'; f.kt = 0; }
}
{
  const ld = World.load; World.load = function () { feuds = []; FEU.t = 0; FEU.wait = 5; return ld.apply(this, arguments); };
  const up = World.update; World.update = function (dt) {
    const r = up.apply(this, arguments); if (!this.hero || this.busy) return r; for (const f of [...feuds]) feuStep(f, dt); FEU.wait -= dt; if ((FEU.t -= dt) > 0) return r; FEU.t = FEU.every;
    if (FEU.wait <= 0 && feuds.length < FEU.most && !this.hero.dead && thfMap()) { const p = feuFind() || feuBring(); if (p) { feuStart(p[0], p[1]); FEU.wait = FEU.cd; } } return r;
  };
  const mu = monUpdate; monUpdate = function (m, dt) { // the ordinary update runs for gravity and timers only
    if (!m.fd || !m.alive) return mu.apply(this, arguments); const x = m.x, f = m.face, v = m.vx; m.spawnT = 1; m.lgCD = m.dashCD = m.atkCD = m.shotT = m.aiT = 9; m.st = 'move'; const r = mu.apply(this, arguments); m.spawnT = 0; m.x = x; m.face = f; m.vx = v; return r;
  };
  const dg = dmgMon; dmgMon = function (m, o) {
    const f = m && m.fd; if (!f || !m.alive || !o || o.dot) return dg.apply(this, arguments);
    const q = Object.assign({}, o); if (q.fixed) q.fixed *= FEU.sneak; else q.pw = (q.pw || 1) * FEU.sneak; const r = dg.call(this, m, q); if (!(r > 0)) return r;
    feuEnd(f, 'hit'); floatW(m.x + m.w / 2, m.y - 34, '기습!', '#ffe070', 24); f.a.angry = Math.max(f.a.angry || 0, 5); f.b.angry = Math.max(f.b.angry || 0, 5); return r;
  };
  const km = killMon; killMon = function (m) {
    const p = m && m.alive && m.feuP, r = km.apply(this, arguments); if (!p || m.alive || gameTime > p.t) return r; m.feuP = null; if (++p.n < 2) return r; P.flags.feudN = (P.flags.feudN || 0) + 1; const g = FEU.pay + P.lv * FEU.payLv; dropGold(m.x + m.w / 2, m.y, g); Snd.sfx('coin'); floatW(m.x + m.w / 2, m.y - 40, '어부지리!', '#ffe070', 24); return r;
  };
  const dm = drawMon; drawMon = function (m, cx, cy) {
    const f = m.fd; if (f && m.alive) { const was = m.st, wt = m.wT; if (f.who === m && f.k !== 'near') { m.st = f.k === 'wind' ? 'wind' : f.k === 'leap' ? 'dash' : 'rec'; m.wT = 0.3; } dm.apply(this, arguments); m.st = was; m.wT = wt; // the same frames it uses against the hero
      if (f.who === m && f.k === 'near' && f.n === 0) { const X = R2(m.x + m.w / 2 - cx), Y = R2(m.y - cy) - 22; for (const [a, b] of [[-8, 0], [4, 0], [-8, 8], [4, 8]]) pxRect(X + a, Y + b, 4, 4, '#c63a34'); } return; }
    dm.apply(this, arguments);
    if (m.alive && m.feuDown > gameTime && m.stun > 0) { const X = R2(m.x + m.w / 2 - cx), Y = R2(m.y - cy) - 20; for (let i = 0; i < 3; i++) { const a = gameTime * 4 + i * 2.1, x = R2(X + Math.cos(a) * 20) - 3, y = R2(Y + Math.sin(a) * 6); pxRect(x - 2, y, 10, 6, '#2a1a18'); pxRect(x, y - 2, 6, 10, '#2a1a18'); pxRect(x, y + 1, 6, 4, i ? '#ffe070' : '#fffaf0'); pxRect(x + 1, y, 4, 6, i ? '#ffe070' : '#fffaf0'); } }
  };
}
window.tFeud = { S: FEU, now: () => feuds, find: () => feuFind(), start: (a, b) => feuStart(a, b), fit: m => feuFit(m) }; // tests only
