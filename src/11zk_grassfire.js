// ===================== The first field teaches by doing (IDEAS 56차-4 · 56차-3) =====================
// 「마른 풀밭에 번지는 불」: dry grass on the plains. Any fire of Rian's lights it, the flame runs tile by tile both ways, and monsters
// it touches get the usual 3 s burn. Rian is never hurt by it. It grows back 20 s later.
// 「벽에 머리 박는 들개」: a wild dog or forest wolf that charges into a real wall is dizzy for 1.2 s.
// Monster and skill numbers are unchanged. New flags only: grsTip, grsBox (a hidden pouch, once), dogTip.
const GRASS = { plains: [[11, 16, 12], [98, 108, 12]] };
const GRS = { step: 0.12, burn: 1.6, back: 20, cells: [] }; // cell: { x, y, p: patch, s: 0 grown / 1 burning / 2 burnt, t, by }
const DIZZY = { t: 1.2, ids: ['dog', 'wolf'] };

function grassLight(c) {
  if (c.s) return; c.s = 1; c.t = 0; c.sent = 0;
  if (!GRS.snd || gameTime - GRS.snd > 0.3) { GRS.snd = gameTime; Snd.sfx('fire'); }
  if (!P.flags.grsTip) { P.flags.grsTip = 1; toast('마른 풀은 불이 번진다', UI.accent); }
}
function grassUpdate(dt) {
  const C = GRS.cells; if (!C.length) return;
  for (const o of World.hits) {
    if (o.dead || o.el !== 'fire' || o.mine) continue; const b = cbox(o); // a mine waits: its blast lights the grass (11zym)
    for (const c of C) if (!c.s && ov(b, { x: c.x * TS, y: c.y * TS - 42, w: TS, h: 42 })) grassLight(c);
  }
  for (const c of C) {
    if (!c.s) continue; c.t += dt;
    if (c.s === 1) {
      if (!c.sent && c.t >= GRS.step) { c.sent = 1; for (const n of C) if (n.p === c.p && !n.s && Math.abs(n.x - c.x) === 1) grassLight(n); }
      if (Math.random() < 0.3) emit(c.x * TS + rnd(4, 28), c.y * TS - rnd(6, 26), 1, { cols: FIRE, ang: -Math.PI / 2, spread: 0.4, smin: 40, smax: 120, size: 5, lmax: 0.5, layer: 1 });
      const box = { x: c.x * TS, y: c.y * TS - 36, w: TS, h: 36 };
      for (const m of World.mons) if (m.alive && !m.boss && !m.burn && !(m.inv > 0) && (m.d.fire ?? 1) >= 0.5 && ov(box, m)) { m.burn = { t: 3, k: 0, dps: Math.max(1, Math.round(hstat('mag') * 0.3)), prop: 'grass' }; m.angry = Math.max(m.angry || 0, 7); }
      if (c.t >= GRS.burn) { c.s = 2; c.t = 0; grassPouch(c.p); }
    } else if (c.t >= GRS.back && Math.abs(c.x * TS - heroCX()) > 48) { c.s = 0; c.t = 0; }
  }
}
function grassPouch(p) { // the far patch hides a dropped pouch: found the first time the whole patch has burnt
  if (p !== 1 || World.id !== 'plains' || P.flags.grsBox || GRS.cells.some(c => c.p === 1 && c.s !== 2)) return;
  P.flags.grsBox = 1; dropGold(103 * TS, 11 * TS, 40); Snd.sfx('item'); toast('탄 풀 사이에 돈주머니가 있었다', UI.accent);
}
// three tufts, two sway frames; and burnt stubs. 16x18 art px at 2x
const grassArt = (() => {
  const make = (seed, sway) => {
    const c = mk(16, 18), g = c.getContext('2d'), R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    for (let i = 0; i < 8; i++) {
      const k = (i * 5 + seed * 7) % 8, x = i * 2, hh = 9 + (k * 3) % 8, col = ['#94663e', '#bf9058', '#6e4630', '#bf9058'][(k + seed) % 4], lean = (k % 3 - 1) + sway;
      R(x, 18 - Math.ceil(hh / 2), 2, Math.ceil(hh / 2), col); R(x + Math.sign(lean), 18 - hh, 1, Math.floor(hh / 2) + 1, col);
      if (k % 3 === 0) R(x + Math.sign(lean) - 1, 18 - hh - 1, 2, 3, '#ffd08a');
    }
    R(0, 16, 16, 2, '#4a2e22'); return c;
  };
  const stub = mk(16, 18), g = stub.getContext('2d');
  for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#2a1a18' : '#4a2e22'; const h = 2 + (i * 5) % 4; g.fillRect(1 + i * 2, 18 - h, 1, h); }
  return { t: [0, 1, 2].map(s => [make(s, 0), make(s, 1)]), stub };
})();
function drawGrass(cx, cy) {
  for (const c of GRS.cells) {
    const x = c.x * TS - R2(cx), y = c.y * TS - R2(cy); if (x < -40 || x > W + 8) continue;
    if (c.s === 2) { ctx.drawImage(grassArt.stub, x, y - 36, 32, 36); if (c.t > GRS.back * 0.7) ctx.drawImage(grassArt.t[c.x % 3][0], 0, 0, 16, 9, x, y - 18, 32, 18); continue; }
    ctx.drawImage(grassArt.t[c.x % 3][Math.floor(gameTime * 1.5 + c.x * 0.3) % 2], x, y - 36, 32, 36);
    if (c.s === 1) for (let i = 0; i < 4; i++) { // held flame tongues, whole steps
      const h = 12 + ((Math.floor(gameTime * 12) * 7 + i * 11 + c.x * 5) % 5) * 6, fx = x + i * 8;
      ctx.fillStyle = '#c63a34'; ctx.fillRect(fx, y - h, 8, h); ctx.fillStyle = '#ef6a3a'; ctx.fillRect(fx + 2, y - h + 4, 6, h - 4); ctx.fillStyle = '#ffa630'; ctx.fillRect(fx + 2, y - (h >> 1), 4, h >> 1); ctx.fillStyle = '#ffe070'; ctx.fillRect(fx + 2, y - 6, 4, 6);
    }
  }
}
{
  const ld = World.load;
  World.load = function () {
    const r = ld.apply(this, arguments); GRS.cells = [];
    (GRASS[this.id] || []).forEach(([a, b, y], p) => { for (let x = a; x <= b; x++) GRS.cells.push({ x, y, p, s: 0, t: 0 }); });
    return r;
  };
  const up = World.update;
  World.update = function (dt) { const r = up.call(this, dt); if (this.hero) grassUpdate(dt); return r; };
  const da = drawAllies;
  drawAllies = function (cx, cy) { if (GRS.cells.length) drawGrass(cx, cy); da(cx, cy); };

  const mu = monUpdate;
  monUpdate = function (m, dt) {
    const dash = m.st === 'dash';
    mu(m, dt);
    if (m.dizzy > 0) m.dizzy = m.alive ? Math.max(0, m.dizzy - dt) : 0;
    if (!dash || !m.alive || !m.hitWall || !DIZZY.ids.includes(m.id)) return;
    const tx = Math.floor((m.hitWall > 0 ? m.x + m.w + 4 : m.x - 4) / TS), ty = Math.floor((m.y + m.h - 8) / TS);
    if (!solidT(tx, ty)) return; // the edge of an arena or of the map does not count
    m.st = 'move'; m.dashCD = rnd(1.2, 2); m.vx = 0; m.stun = DIZZY.t; m.dizzy = DIZZY.t; Snd.sfx('boom'); shake(3);
    emit(m.hitWall > 0 ? m.x + m.w : m.x, m.y + m.h * 0.4, 10, { cols: ['#fffaf0', '#d4cede', '#9a90aa'], smin: 60, smax: 180, size: 4, lmax: 0.35, layer: 1 });
    if (!P.flags.dogTip) { P.flags.dogTip = 1; toast('벽에 박으면 한동안 어지러워한다', UI.accent); }
  };
  const dm = drawMon;
  drawMon = function (m, cx, cy) {
    dm(m, cx, cy); if (!(m.dizzy > 0) || !m.alive) return;
    for (let i = 0; i < 3; i++) { // three stars going round over the head
      const a = Math.floor(gameTime * 10) / 10 * 7 + i * 2.09, hx = m.x + m.w / 2 + m.face * m.w * 0.3, x = R2(hx + Math.cos(a) * 16 - cx), y = R2(m.y - 8 + Math.sin(a) * 5 - cy);
      ctx.fillStyle = UI.ink; ctx.fillRect(x - 4, y - 4, 10, 10); ctx.fillStyle = '#ffe070'; ctx.fillRect(x - 2, y - 2, 6, 6);
    }
  };
}
