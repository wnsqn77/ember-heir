// ===================== 「돌등쥐」 (2026-12-25, IDEAS 118차-3) =====================
// A big rat of the mines with a rock grown over its back. While it is on its feet little gets through the rock. It curls up, shakes, and rolls at the hero. Two ways to turn it over: strike the ground beside it
// (the down strike 11zyzj, the quake skill, a stone, a log or a hanging rock on its back), or let it roll into a wall. On its back it kicks the air for three seconds and is hurt twice as much.
// It stops at edges. New flag only: ratTip. The picture is the unused sewer rat (g2_sw_rat) under the boulder of roll_boulder, put together here until REQ-ART-121 comes.
const RAT = { shell: 0.3, soft: 2, coil: 0.65, roll: 1.5, v: 340, up: 3, rest: 1.1, cd: [1.6, 2.6], see: 300, bowl: { pw: 2, kb: 240, stun: 1.1 }, maps: { mines1: [[35, 23], [84, 23], [78, 33]], mines2: [[104, 16], [27, 25], [66, 25]] } }; // tile x, row of the ground
ENEMIES.stonerat = { name: '돌등쥐', sp: { key: 'g2_sw_rat', fps: 8, scale: 2, box: [32, 24] }, art: 'slime', pal: 'slime', ai: 'rat', hp: 150, atk: 21, def: 6, spd: 46, exp: 26, gold: 20, fire: 1, aggro: 300, drop: [['ore', 0.3], ['potion', 0.1]] };
HORDE_NO.stonerat = 1;
const RAT_BY = { rock: 1, log: 1, hay: 1, cart: 1, floor: 1, icl: 1, snow: 1, rat: 1 }; // the things of Tom's book that are heavy enough
const ratSet = (m, k) => { if (m.k === 'roll' && m.bowled && m.bowled.size > 1) floatW(m.x + m.w / 2, m.y - 54, `${m.bowled.size}마리 쾅!`, '#ffe070', 24); if (m.k === 'roll' && m.bowled) bestNote('rat', m.bowled.size); /* 11zyzq */ m.k = k; m.kt = 0; };
function ratFlip(m, x) { // over it goes
  if (m.k === 'flip' || !m.alive) return; ratSet(m, 'flip'); m.vx = Math.sign(m.x + m.w / 2 - x || 1) * 40; m.vy = -270; m.onGround = false; Snd.sfx('shatter'); floatW(m.x + m.w / 2, m.y - 24, '뒤집혔다!', '#ffe070', 24); P.flags.ratTip = 2;
  emit(m.x + m.w / 2, m.y + m.h, 12, { cols: ['#9a90aa', '#6e6284', '#4e4264'], ang: -Math.PI / 2, spread: 1.2, smin: 60, smax: 200, grav: 600, size: 5, lmax: 0.5, layer: 1 });
}
function ratBowl(m) { // 「구르는 돌등쥐로 볼링」 (119차-1): whoever stands in its way is knocked over, once a roll; another stone rat is turned over
  for (const o of World.mons) {
    if (o === m || !o.alive || o.boss || o.spawnT > 0 || m.bowled.has(o) || o.x > m.x + m.w || o.x + o.w < m.x || o.y > m.y + m.h || o.y + o.h < m.y) continue; m.bowled.add(o); const big = o.elite || HORDE_NO[o.id] && o.id !== 'stonerat', x = o.x + o.w / 2, y = o.y;
    dmgMon(o, { x: x - m.face * 40, y: m.y, w: 20, h: 20, pw: RAT.bowl.pw, kind: 'mag', kb: RAT.bowl.kb, prop: 'rat', life: 1, hitSet: new Map() });
    if (o.alive && !big && o.id !== 'stonerat') { o.stun = Math.max(o.stun || 0, RAT.bowl.stun); if (!o.fly) { o.vy = -260; o.onGround = false; } }
    Snd.sfx('hit'); emit(x, y + o.h / 2, 8, { cols: ['#fffaf0', '#e6c48e', '#94663e'], ang: m.face > 0 ? 0 : Math.PI, spread: 0.9, smin: 80, smax: 220, grav: 400, size: 4, lmax: 0.4, layer: 1 });
  }
}
function ratStep(m, dt) { // before the common update: what it wants
  const h = World.hero, dx = heroCX() - m.x - m.w / 2, dy = h.y + h.h - m.y - m.h, sees = !h.dead && Math.abs(dy) < 70 && Math.abs(dx) < (m.angry > 0 ? 460 : RAT.see); m.kt += dt; m.cd = Math.max(0, (m.cd || 0) - dt);
  if (m.frzUntil > gameTime) { if (m.k !== 'flip') ratSet(m, 'walk'); m.vx = 0; return; }
  switch (m.k) {
    case 'coil': m.vx = 0; if (m.kt > RAT.coil) { ratSet(m, 'roll'); m.bowled = new Set(); Snd.sfx('dash'); } break;
    case 'roll': m.vx = m.face * RAT.v; m.bowled = m.bowled || new Set(); ratBowl(m); m.spin = (m.spin || 0) + dt; if (Math.random() < dt * 24) emit(m.x + m.w / 2 - m.face * 14, m.y + m.h, 1, { cols: ['#9a90aa', '#6e6284', '#ffa630'], ang: -Math.PI / 2, spread: 0.9, smin: 40, smax: 120, grav: 300, size: 4, lmax: 0.3, layer: 1 });
      if (m.onGround && !groundAhead(m, m.face)) { m.vx = 0; ratSet(m, 'rest'); } else if (m.kt > RAT.roll) ratSet(m, 'rest'); break;
    case 'rest': m.vx = 0; if (m.kt > RAT.rest) { ratSet(m, 'walk'); m.cd = rnd(...RAT.cd); } break;
    case 'flip': m.stun = Math.max(m.stun, dt * 2); if (m.onGround) m.vx = approach(m.vx, 0, 300 * dt); if (m.kt > RAT.up && m.onGround) { ratSet(m, 'walk'); m.cd = 1; m.vy = -200; m.stun = 0; Snd.sfx('jump'); } break;
    default: if (m.stun > 0) break; if (sees && m.cd <= 0 && m.onGround && Math.abs(dx) > 50) { m.face = Math.sign(dx); m.vx = 0; ratSet(m, 'coil'); Snd.noise(0.5, 0.06, 500, 0, 2, 900); break; }
      m.aiT -= dt; if (sees && Math.abs(dx) > 26) m.face = Math.sign(dx); else if (m.aiT <= 0) { m.aiT = rnd(1.4, 3.4); m.idle = Math.random() < 0.35; if (Math.random() < 0.4) m.face *= -1; }
      m.vx = !sees && m.idle ? 0 : m.face * m.d.spd; if (m.onGround && (!groundAhead(m, m.face) || m.hitWall)) { if (sees) m.vx = 0; else { m.face *= -1; m.vx = m.face * m.d.spd; } }
  }
}
{
  const ld = World.load; World.load = function () {
    const r = ld.apply(this, arguments), L = RAT.maps[this.id]; if (!L || !this.m || this.arena || this.fight) return r;
    for (const [x, y] of L) { if (!'#='.includes(this.tileAt(x, y)) || this.tileAt(x, y - 1) === '#') continue; packRoom(); const m = spawnMon('stonerat', x * TS + 16, y * TS); m.elite = null; m.packed = 1; ratSet(m, 'walk'); } return r;
  };
  const mu = monUpdate; monUpdate = function (m, dt) {
    if (m.id !== 'stonerat') return mu.apply(this, arguments); const was = m.alive; if (was) { if (!m.k) ratSet(m, 'walk'); if (!(m.spawnT > 0)) ratStep(m, dt); else m.vx = 0; }
    const r = mu.apply(this, arguments); if (!was) { if (m.alive) { m.elite = null; ratSet(m, 'walk'); m.cd = 1; } return r; }
    if (m.alive && m.k === 'roll' && m.hitWall) { shake(4); Snd.sfx('quake'); ratFlip(m, m.x + m.w / 2 + m.face * 50); } return r;
  };
  const dg = dmgMon; dmgMon = function (m, o) {
    if (!m || m.id !== 'stonerat' || !m.alive) return dg.apply(this, arguments); if (o.slam || o.ratFlip) ratFlip(m, o.x);
    const k = m.k === 'flip' ? RAT.soft : RAT.shell, d = dg.call(this, m, Object.assign(Object.create(o), { pw: (o.pw || 0) * k, fixed: o.fixed ? o.fixed * k : o.fixed }));
    if (d && m.alive && k < 1) { if (gameTime - (m.tink || -1) > 0.12) { m.tink = gameTime; Snd.tone(rnd(1500, 1900), 0.05, 'square', 0.03); emit(m.x + m.w / 2 - Math.sign(m.x + m.w / 2 - heroCX()) * 16, m.y + 12, 4, { cols: ['#fffaf0', '#ffe070'], smin: 80, smax: 200, size: 4, lmax: 0.18, layer: 1 }); } m.tinks = (m.tinks || 0) + 1; if (m.tinks >= 3 && !P.flags.ratTip) { P.flags.ratTip = 1; toast(`등딱지가 단단하다. 옆에서 내려찍거나(공중 ${keyName('down')} + 공격) 벽에 박게 하면 뒤집힌다`, UI.accent); } } return d;
  };
  const mt = monTakeDmg; monTakeDmg = function (m) { if (m && m.id === 'stonerat' && m.alive && m.k !== 'flip' && bookNow && RAT_BY[bookNow]) ratFlip(m, m.x + m.w / 2 + m.face * 20); return mt.apply(this, arguments); };
  const qk = A.quake; A.quake = function () { const h = World.hero, r = qk.apply(this, arguments); if (h) for (const m of World.mons) if (m.id === 'stonerat' && m.alive && Math.abs(m.x + m.w / 2 - heroCX()) < 130 && Math.abs(m.y + m.h - h.y - h.h) < 60) ratFlip(m, heroCX()); return r; };
  const dm = drawMon; drawMon = function (m, cx, cy) { return m.id === 'stonerat' ? ratDraw(m, cx, cy) : dm.apply(this, arguments); };
}
let ratArt = null;
function ratMake() { // rat without its lamp, darker; the boulder at two thirds, whole (the ball) and its upper half (the back)
  const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; f(g); return c; };
  const body = [0, 1, 2, 3].map(i => cv(64, 56, g => { g.drawImage(IMG.g2_sw_rat, i * 64, 0, 64, 56, 0, 0, 64, 56); const d = g.getImageData(0, 0, 64, 56), p = d.data; for (let k = 0; k < p.length; k += 4) if (p[k + 3] && (p[k] > 200 && p[k + 1] > 150 || (k / 4 % 64) > 45 && Math.floor(k / 256) > 43)) p[k + 3] = 0; g.putImageData(d, 0, 0); }));
  const RP = [[42, 26, 24], [74, 46, 34], [110, 70, 48], [148, 102, 62], [191, 144, 88], [230, 196, 142]]; // sandstone, light enough for the dark galleries
  const ball = [0, 1, 2, 3].map(i => cv(28, 28, g => { g.drawImage(IMG.roll_boulder, i * 38, 0, 38, 38, 0, 0, 28, 28); const d = g.getImageData(0, 0, 28, 28), p = d.data, src = p.slice(); for (let k = 0; k < p.length; k += 4) { if (!src[k + 3]) continue; const x = k / 4 % 28, y = Math.floor(k / 112), E = (X, Y) => X < 0 || Y < 0 || X > 27 || Y > 27 || !src[(Y * 28 + X) * 4 + 3], l = (src[k] + src[k + 1] + src[k + 2]) / 3; let q = l < 45 ? 1 : l < 62 ? 2 : l < 85 ? 3 : l < 110 ? 4 : 5; if (E(x - 1, y) || E(x + 1, y) || E(x, y - 1) || E(x, y + 1)) q = 0; [p[k], p[k + 1], p[k + 2]] = RP[q]; p[k + 3] = 255; } g.putImageData(d, 0, 0); })), shell = cv(28, 15, g => g.drawImage(ball[0], 0, 0, 28, 15, 0, 0, 28, 15)); return { body, ball, shell };
}
function ratDraw(m, cx, cy) {
  if (!m.alive && m.deadT > 0.4) return; if (!IMG.g2_sw_rat || !IMG.g2_sw_rat.width || !IMG.roll_boulder || !IMG.roll_boulder.width) return; ratArt = ratArt || ratMake(); const s = BODY_K, R = ratArt, X = R2(m.x + m.w / 2 - cx) + (m.hurtT > 0 ? (m.hitDir || 0) * 3 : 0), Y = R2(m.y + m.h - cy); if (X < -120 || X > W + 120) return;
  ctx.globalAlpha = !m.alive ? qa(Math.max(0, 1 - m.deadT / 0.4)) : m.spawnT > 0 ? 1 - m.spawnT / 0.6 : 1; ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(X - 22, Y - 3, 44, 4); const c = i => m.hurtT > 0 || m.k === 'coil' && Math.floor(gameTime * 16) % 2 ? whiteOf(i) : i, f = m.face < 0 ? -1 : 1;
  if (m.k === 'coil' || m.k === 'roll') { const j = m.k === 'coil' ? (Math.floor(gameTime * 24) % 2) * 4 - 2 : 0; ctx.save(); ctx.translate(X + j, Y - 14 * s); ctx.rotate(m.k === 'roll' ? f * Math.floor((m.spin || 0) * 18) * Math.PI / 4 : 0); ctx.drawImage(c(R.ball[0]), -14 * s, -14 * s, 28 * s, 28 * s); ctx.restore(); }
  else { const fl = m.k === 'flip', i = fl ? Math.floor(gameTime * 12) % 4 : Math.abs(m.vx) > 4 ? Math.floor(m.t * 8) % 4 : 0, rock = fl && m.onGround ? Math.round(Math.sin(m.kt * 9)) * 2 : 0; ctx.save(); ctx.translate(X + rock, Y); ctx.scale(f, fl ? -1 : 1); if (fl) ctx.translate(0, 28 * s);
    ctx.drawImage(c(R.body[i]), -30 * s, -54 * s, 64 * s, 56 * s); ctx.drawImage(c(R.shell), -17 * s, (fl ? -30 : -30) * s, 28 * s, 15 * s); ctx.restore();
    if (fl && m.alive) for (let k = 0; k < 3; k++) { const a = gameTime * 5 + k * 2.1; pxRect(X + Math.cos(a) * 20 - 2, Y - 58 + Math.sin(a) * 5, 4, 4, k ? '#ffe070' : '#fffaf0'); } }
  ctx.globalAlpha = 1; if (m.burn && m.alive && Math.random() < 0.3) emit(m.x + rnd(0, m.w), m.y + rnd(0, m.h), 1, { ang: -Math.PI / 2, spread: 0.3, smin: 20, smax: 60, size: 4, lmax: 0.4, layer: 1 }); if (m.alive && m.hp < m.max) bar(m.x + m.w / 2 - 20 - cx, m.y - 14 - cy, 40, 4, m.hp, m.max, '#e8504a');
}
window.tRat = { S: RAT, all: () => World.mons.filter(m => m.id === 'stonerat' && m.alive), flip: m => ratFlip(m, m.x), quake: () => A.quake(1) }; // tests only
