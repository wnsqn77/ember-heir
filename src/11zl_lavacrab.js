// ===================== 「굴뚝 등 용암게」 (IDEAS 55차-3): a new heavy enemy for the deep mine and the old forge =====================
// Its shell halves every hit. Five fire hits stoke it: the chimneys glow for 0.6 s, throw three lumps of lava in arcs (they burn Rian and
// other monsters alike), and then it is cold and grey for 3 s: no shell, no moving. Five ice hits cool it straight away, without the lumps.
// The claw is the usual heavy slam, but it stays stuck in the floor for 0.8 s. New flag only: crabTip.
const CRAB = { shell: 0.5, need: 5, gap: 0.12, glow: 0.6, cool: 3, stuck: 0.8, pw: 0.9, burn: 45 };
{
  const base = { name: '용암게', art: 'golem', pal: 'golem_r', ai: 'heavy', hp: 420, atk: 32, def: 18, spd: 30, exp: 44, gold: 32, fire: 1, drop: [['ore', 0.35]], scale: 2, aggro: 260 };
  ENEMIES.lavacrab = Object.assign({ sp: { key: 'pl_m_lavacrab', atk: 'pl_m_lavacrab_atk', fps: 6, scale: 2 } }, base);
}
const CRAB_COLD = Object.assign({}, ENEMIES.lavacrab, { sp: { key: 'pl_m_lavacrab_cool', fps: 1, scale: 2 } });
[['mines2', 74, 24], ['forge1', 20, 12]].forEach(([id, x, y]) => { patchCell(id, x, y, 'ⓛ'); MAPS[id].mons['ⓛ'] = 'lavacrab'; });

function crabCool(m) { m.vent = 0; m.stoke = 0; m.coolT = CRAB.cool; m.d = CRAB_COLD; m.st = 'move'; m.vx = 0; Snd.sfx('ice'); emit(m.x + m.w / 2, m.y + 8, 14, { cols: ['#d4cede', '#9a90aa', '#6e6284'], ang: -Math.PI / 2, spread: 0.7, smin: 40, smax: 130, size: 6, lmax: 0.8, layer: 1 }); }
function crabErupt(m) {
  Snd.sfx('boom'); shake(5);
  const x0 = m.x + m.w / 2, y0 = m.y - 6; // low arcs: the lower mine is only five tiles high. The side lumps land about six tiles apart from each other
  [-210, m.face * 60, 210].forEach((vx, i) => {
    const hitM = new Set([m]);
    haz({ x: x0 - 9 + (i - 1) * 20, y: y0, w: 18, h: 18, vx, vy: -330 - (i === 1 ? 50 : 0), grav: 900, life: 3, solid: 1, atk: m.d.atk, pw: CRAB.pw, kind: 'mag', draw: 'crablump', one: 1,
      fx: o => {
        if (Math.random() < 0.5) emit(o.x + 9, o.y + 9, 1, { cols: FIRE, smin: 5, smax: 30, size: 4, lmax: 0.35, layer: 1 });
        for (const n of World.mons) if (n.alive && !n.boss && !(n.inv > 0) && !hitM.has(n) && ov(o, n)) { hitM.add(n); monTakeDmg(n, CRAB.burn, false); if (n.alive) n.burn = { t: 3, k: 0, dps: Math.max(1, Math.round(hstat('mag') * 0.3)) }; }
      },
      onEnd: o => { Snd.sfx('fire'); emit(o.x + 9, o.y + 12, 12, { cols: FIRE, ang: -Math.PI / 2, spread: 1.2, smin: 60, smax: 200, size: 5, lmax: 0.4, grav: 500, layer: 1 }); } });
  });
  crabCool(m);
}
{
  const dm0 = dmgMon;
  dmgMon = function (m, o) {
    if (m.id !== 'lavacrab' || m.coolT > 0) return dm0(m, o);
    const pw = o.pw, fx = o.fixed; if (pw) o.pw = pw * CRAB.shell; if (fx) o.fixed = fx * CRAB.shell; // the shot itself keeps its power for the next target
    let d; try { d = dm0(m, o); } finally { o.pw = pw; o.fixed = fx; }
    if (d > 0 && m.alive && !(m.vent > 0) && (o.el === 'fire' || o.el === 'ice') && gameTime - (m.stokeAt || 0) >= CRAB.gap) {
      m.stokeAt = gameTime; m.stoke = (m.stoke || 0) + 1; m.stokeEl = o.el;
      if (!P.flags.crabTip) { P.flags.crabTip = 1; toast(o.el === 'fire' ? '등딱지가 단단하다. 불을 먹이면 굴뚝이 터진다' : '등딱지가 단단하다. 얼리면 식어서 굳는다', UI.accent); }
      if (m.stoke >= CRAB.need) { if (o.el === 'ice') crabCool(m); else { m.vent = CRAB.glow; m.st = 'move'; Snd.sfx('charge'); } }
    }
    return d;
  };
  const mu0 = monUpdate;
  monUpdate = function (m, dt) {
    if (m.id !== 'lavacrab') return mu0(m, dt);
    if (!m.alive) { if (m.d === CRAB_COLD && !(m.deadT < 1)) m.d = ENEMIES.lavacrab; m.vent = m.coolT = m.stoke = 0; return mu0(m, dt); }
    const hold = m.vent > 0 || m.coolT > 0, was = m.st;
    if (hold) { m.stun = Math.max(m.stun, 0.05); m.vx = 0; }
    mu0(m, dt);
    if (!m.alive) return;
    if (was === 'wind' && m.st === 'rec') m.wT = CRAB.stuck;
    if (m.vent > 0) { m.vent -= dt; m.shake = 1; if (m.vent <= 0) { m.shake = 0; crabErupt(m); } }
    else if (m.coolT > 0) { m.coolT -= dt; if (m.coolT <= 0) { m.coolT = 0; m.d = ENEMIES.lavacrab; Snd.sfx('fire'); emit(m.x + m.w / 2, m.y + 10, 8, { cols: FIRE, ang: -Math.PI / 2, spread: 0.8, smin: 30, smax: 100, size: 5, lmax: 0.5, layer: 1 }); } }
  };
  const dm = drawMon;
  drawMon = function (m, cx, cy) {
    dm(m, cx, cy); if (m.id !== 'lavacrab' || !m.alive || m.coolT > 0 || m.spawnT > 0) return;
    // the three chimneys: one lights per stoke step, all blaze while venting
    const lit = m.vent > 0 ? 3 : Math.min(3, Math.floor((m.stoke || 0) * 3 / CRAB.need + 0.4)), bx = m.x + m.w / 2 - cx, top = m.y + m.h - cy - 74;
    [-22, -4, 14].forEach((dx, i) => {
      if (i >= lit) return; const h = m.vent > 0 ? 14 + (Math.floor(gameTime * 14 + i) % 3) * 6 : 6, x = R2(bx + dx * m.face - 4), y = R2(top + [4, 2, 8][i]);
      ctx.fillStyle = '#ef6a3a'; ctx.fillRect(x, y - h, 8, h); ctx.fillStyle = '#ffe070'; ctx.fillRect(x + 2, y - (h >> 1), 4, h >> 1);
    });
  };
  const dh = drawHaz;
  drawHaz = function (cx, cy) {
    dh(cx, cy);
    for (const o of World.haz) if (o.draw === 'crablump') { const x = R2(o.x - cx), y = R2(o.y - cy); ctx.fillStyle = UI.ink; ctx.fillRect(x, y + 2, 18, 14); ctx.fillRect(x + 2, y, 14, 18); ctx.fillStyle = '#c63a34'; ctx.fillRect(x + 2, y + 2, 14, 14); ctx.fillStyle = '#ffa630'; ctx.fillRect(x + 4, y + 4, 10, 8); ctx.fillStyle = '#ffe070'; ctx.fillRect(x + 6, y + 4, 4, 4); }
  };
}
