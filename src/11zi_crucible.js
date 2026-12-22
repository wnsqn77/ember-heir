// ===================== 「도가니 짐꾼」 (IDEAS 51차-3): the enemy whose load is the weapon =====================
// A skeleton miner of the furnace with a crucible of molten metal on its back. It always pours the way the porter is FACING:
// drop him from the front and it lands at your feet; get behind him (he turns slowly under the load) and one hit tips it over
// his head onto whoever stands in front. The puddle burns Rian and monsters alike for 2.5 s after a 0.4 s warning.
// Stats are the miner's; it also counts as a miner for quests and bounties. New flag only: cruTip (the hint, once).
const CRU = { warn: 0.4, life: 2.5, tiles: 3, tick: 0.5, dmg: 40, turn: 0.6 };
ENEMIES.crucible = Object.assign({}, ENEMIES.kobold, { name: '도가니 짐꾼' });
const cruPot = (() => {
  const c = mk(26, 28), g = c.getContext('2d'), R = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
  R(2, 2, 22, 22, '#0d0a14'); R(4, 22, 18, 5, '#0d0a14'); R(0, 3, 26, 6, '#0d0a14');
  R(3, 8, 20, 14, '#4e4264'); R(5, 21, 16, 5, '#4e4264'); R(1, 4, 24, 4, '#6e6284'); R(3, 8, 4, 14, '#6e6284'); R(19, 9, 4, 13, '#3a2a5a'); R(4, 13, 18, 2, '#3a2a5a');
  R(4, 3, 18, 3, '#ef6a3a'); R(6, 3, 12, 2, '#ffa630'); R(9, 3, 5, 1, '#ffe070'); R(15, 6, 2, 6, '#ffa630'); R(15, 11, 2, 2, '#ef6a3a');
  return c;
})();

// the run of floor he pours on: up to three tiles forward from his feet, stopping at a wall or an edge
function cruSpan(m) {
  const dir = m.face || 1, fy = floorY(m.x + m.w / 2, m.y + m.h - 8), ty = Math.round(fy / TS);
  let tx = Math.floor((m.x + m.w / 2) / TS), a = tx, b = tx;
  for (let i = 1; i <= CRU.tiles; i++) { const x = tx + dir * i; if (solidT(x, ty - 1) || !(solidT(x, ty) || platT(x, ty))) break; a = Math.min(a, x); b = Math.max(b, x); }
  if (b > a) { if (dir > 0) a++; else b--; } // his own tile stays clear unless there is nowhere else
  return [a * TS, fy, (b - a + 1) * TS];
}
function cruPour(m) {
  if (m.spilt) return; m.spilt = 1; m.tipT = CRU.warn; m.lg = null;
  const [x, fy, w] = cruSpan(m), atk = m.d.atk, id = World.id;
  Snd.sfx('dash');
  if (!P.flags.cruTip) { P.flags.cruTip = 1; toast('도가니는 짐꾼이 보는 쪽으로 쏟아진다', UI.accent); }
  warn(x, fy - 12, w, 12, CRU.warn, () => {
    if (World.id !== id) return;
    Snd.sfx('fire'); emit(x + w / 2, fy - 10, 22, { cols: FIRE, ang: -Math.PI / 2, spread: 1.1, smin: 60, smax: 220, size: 5, lmax: 0.5, grav: 700, rx: w / 2, layer: 1 });
    haz({ x: x + 2, y: fy - 12, w: w - 4, h: 14, life: CRU.life, atk, pw: 0.6, kind: 'mag', draw: 'molten', k: 0,
      fx(o, dt) {
        if (Math.random() < 0.25) emit(o.x + rnd(4, o.w - 4), o.y + 6, 1, { cols: FIRE, ang: -Math.PI / 2, spread: 0.4, smin: 20, smax: 70, size: 4, lmax: 0.5, layer: 1 });
        o.k -= dt; if (o.k > 0) return; o.k = CRU.tick;
        for (const n of World.mons) if (n.alive && !n.boss && !n.fly && n.id !== 'lavaslime' && !(n.inv > 0) && ov(o, n)) monTakeDmg(n, CRU.dmg, false);
      } });
  }, { kind: 'floor' });
}
{
  const dm0 = dmgMon;
  dmgMon = function (m, o) {
    const back = m.id === 'crucible' && m.alive && !m.spilt && Math.sign(heroCX() - (m.x + m.w / 2)) === -m.face;
    const d = dm0(m, o);
    if (back && d > 0) cruPour(m);
    return d;
  };
  const km0 = killMon;
  killMon = function (m) {
    const was = m.alive, r = km0.apply(this, arguments);
    if (was && m.id === 'crucible') { if (!m.noReward) P.kills.kobold = (P.kills.kobold || 0) + 1; cruPour(m); m.cruDead = 1; }
    return r;
  };
  const mu0 = monUpdate;
  monUpdate = function (m, dt) {
    if (m.id !== 'crucible') return mu0(m, dt);
    m.tipT = Math.max(0, (m.tipT || 0) - dt);
    if (m.alive && m.cruDead) { m.cruDead = 0; m.spilt = 0; m.turnT = 0; } // came back with a full load
    if (m.alive && m.tipT > 0) { const f = m.face, x = m.x; m.lgCD = Math.max(m.lgCD || 0, 0.5); mu0(m, dt); m.face = f; m.x = x; m.vx = 0; return; } // bent under the falling pot
    if (!m.alive || m.spilt || m.lg || m.stun > 0) return mu0(m, dt);
    const f0 = m.face, x0 = m.x;
    if (m.turnT > 0 || Math.sign(heroCX() - (m.x + m.w / 2)) !== f0) m.lgCD = Math.max(m.lgCD || 0, 0.15); // no lunge until he has turned
    mu0(m, dt);
    if (!m.alive || m.spilt) return;
    if (m.turnT > 0) { m.turnT -= dt; m.x = x0; m.vx = 0; m.face = m.turnT > 0 ? f0 : m.turnTo; }
    else if (m.face !== f0) { m.turnTo = m.face; m.turnT = CRU.turn; m.face = f0; m.x = x0; m.vx = 0; }
  };
  const dr0 = drawMon;
  drawMon = function (m, cx, cy) {
    const pot = m.id === 'crucible' && (m.alive ? !m.spilt || m.tipT > 0 : m.tipT > 0 && m.deadT < 0.4);
    if (!pot) return dr0(m, cx, cy);
    const k = m.spilt ? 1 - m.tipT / CRU.warn : 0, mx = m.x + m.w / 2 - cx, top = m.y - cy;
    const put = () => { // three held poses while it tips: on the back, over the head, in front
      const st = k < 0.34 ? 0 : k < 0.67 ? 1 : 2, x = mx + m.face * [-14, 0, 24][st], y = top + [18, -10, 8][st];
      ctx.save(); ctx.translate(R2(x), R2(y)); ctx.rotate(m.face * [0, Math.PI / 2, Math.PI][st]); ctx.drawImage(cruPot, -13, -14); ctx.restore();
    };
    if (k < 0.34) put();
    dr0(m, cx, cy);
    if (k >= 0.34) put();
  };
  const dh0 = drawHaz;
  drawHaz = function (cx, cy) {
    dh0(cx, cy);
    for (const o of World.haz) {
      if (o.draw !== 'molten') continue;
      const left = o.life - o.t; if (left < 0.5 && Math.floor(o.t * 12) % 2) continue;
      const x = R2(o.x - cx), y = R2(o.y - cy), w = R2(o.w);
      ctx.fillStyle = '#0d0a14'; ctx.fillRect(x, y + 4, w, 12); ctx.fillRect(x + 6, y + 2, w - 12, 14);
      ctx.fillStyle = '#c63a34'; ctx.fillRect(x + 2, y + 6, w - 4, 8);
      ctx.fillStyle = '#ef6a3a'; ctx.fillRect(x + 6, y + 4, w - 12, 8);
      for (let i = 0; i * 14 < w - 20; i++) { const s = Math.floor(o.t * 5 + i * 1.7) % 3; ctx.fillStyle = s ? '#ffa630' : '#ffe070'; ctx.fillRect(x + 8 + i * 14, y + 4 + s * 2, 8, 2); }
    }
  };
}
