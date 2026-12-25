// In-page autoplay bot for balance runs. install(): starts; returns a stats object at window.__bot.
module.exports = function install() {
  const d = __dbg, B = window.__bot = { deaths: 0, log: [], t: 0, stuck: 0, lastX: 0, kills: 0, potions: 0 };
  let held = {};
  const press = (k, on) => { if (on && !held[k]) { d.pressKey(k); held[k] = 1; } else if (!on && held[k]) { d.releaseKey(k); held[k] = 0; } };
  const tap = k => { d.pressKey(k); setTimeout(() => d.releaseKey(k), 60); };
  setInterval(() => {
    B.t += 0.1;
    const top = d.Game.top(), W = d.World, h = W.hero;
    if (top !== d.WorldMode || !h) { for (const k in held) press(k, false); if (Math.floor(B.t * 10) % 2 === 0) tap('ok'); return; }
    if (W.busy > 0 && !W.fight) { for (const k in held) press(k, false); return; }
    if (d.P.hp <= 0) return;
    if (B.off) { for (const k in held) press(k, false); return; } // another robot has the keys for a moment (scenario_mana.js)
    const hx = h.x + h.w / 2, hy = h.y + h.h / 2;
    // a target behind rock (a pack in the cave under the road) cannot be hit: do not stop for it
    const clear = m => { const mx = m.x + m.w / 2, my = m.y + m.h / 2, n = Math.ceil(Math.hypot(mx - hx, my - hy) / 16); for (let i = 1; i < n; i++) if (W.tileAt(Math.floor((hx + (mx - hx) * i / n) / 32), Math.floor((hy + (my - hy) * i / n) / 32)) === '#') return false; return true; };
    B.ign = B.ign || new Map(); const mons = W.mons.filter(m => m.alive && !(m.spawnT > 0) && !((B.ign.get(m) || 0) > B.t) && Math.abs(m.x + m.w / 2 - hx) < 360 && Math.abs(m.y + m.h / 2 - hy) < 200 && clear(m));
    mons.sort((a, b) => Math.abs(a.x - hx) - Math.abs(b.x - hx));
    const s = d.stats ? d.stats() : null;
    if (s && d.P.hp < s.hp * 0.35 && (d.P.inv.potion || d.P.inv.hipotion) && B.t - (B.lastPot || 0) > 2) { tap('hp'); B.lastPot = B.t; B.potions++; }
    // packs come back all the time now, so a bot that only climbs when nothing is near never leaves a tunnel:
    // 20 s within 7 tiles -> walk to the nearest ladder that goes up and take it, monsters or not
    if (Math.abs(hx - (B.zx ?? -1e9)) > 7 * 32 || B.zm !== W.id) { B.zx = hx; B.zm = W.id; B.zt = B.t; }
    if (B.lad && (B.t > B.lad.t || h.y + h.h < B.lad.y - 4)) { B.lad = null; B.zt = B.t; press('up', false); press('left', false); }
    if (!B.lad && !W.fight && B.t - B.zt > 20) {
      const ty = Math.floor((h.y + h.h - 6) / 32), c = Math.floor(hx / 32);
      for (let r = 0; r <= 7 && !B.lad; r++) for (const x of [c + r, c - r]) if (W.grid[ty] && W.grid[ty][x] === 'H') { let y = ty; while (y > 0 && W.grid[y - 1][x] === 'H') y--; if (ty - y >= 2) { B.lad = { x: x * 32 + 16, y: y * 32, t: B.t + 12 }; B.log.push('ladder x' + x); break; } }
      if (!B.lad) B.zt = B.t - 12;
    }
    if (B.lad) {
      const dx = B.lad.x - hx; press('right', dx > 6 && !h.climb); press('left', dx < -6 && !h.climb); press('up', Math.abs(dx) <= 10 || !!h.climb);
      if (Math.floor(B.t * 10) % 3 === 0 && !h.climb) tap('atk'); return;
    }
    if (mons.length) {
      const m = mons[0], dx = m.x + m.w / 2 - hx, dir = Math.sign(dx) || 1;
      // a target that takes no damage for 8 s is out of reach (across a step, behind a wall): skip it for 20 s
      if (B.tgt !== m || m.hp < B.tgtHp) { B.tgt = m; B.tgtHp = m.hp; B.tgtT = B.t; } else if (B.t - B.tgtT > 8) { B.ign.set(m, B.t + 20); B.log.push('skip ' + m.id + ' at x' + Math.round(hx / 32)); B.tgt = null; }
      const close = Math.abs(dx) < 70 + m.w / 2;
      press('right', dir > 0 && Math.abs(dx) > 220); press('left', dir < 0 && Math.abs(dx) > 220);
      if (h.face !== dir && Math.abs(dx) <= 220) { press(dir > 0 ? 'right' : 'left', true); setTimeout(() => press(dir > 0 ? 'right' : 'left', false), 40); }
      if (Math.floor(B.t * 10) % 2 === 0) tap('atk');
      if (d.P.mp > 15 && Math.floor(B.t * 10) % 25 === 0) tap('s1');
      if (close && Math.random() < 0.15) tap('jump');
      if (d.World.haz && d.World.haz.some(o => Math.abs(o.x + o.w / 2 - hx) < 90 && Math.abs(o.y - h.y) < 120) && Math.random() < 0.3) tap('jump');
    } else {
      press('left', false); press('right', true);
      // ladders: once on one, climb up and off (the tunnels under the fields return to the surface by ladder)
      press('up', !!h.climb || (B.longStuck > 1.5 && B.longStuck < 4));
      if (Math.abs(h.x - B.lastX) < 3) { B.stuck += 0.1; B.longStuck = (B.longStuck || 0) + 0.1; if (B.stuck > 0.4) { d.pressKey('jump'); setTimeout(() => d.releaseKey('jump'), 300); B.stuck = 0; } } else { B.stuck = 0; B.longStuck = 0; }
      if (B.longStuck > 12) { B.rescues = (B.rescues || 0) + 1; B.log.push('stuck at ' + W.id + ' x' + Math.round(h.x / 32)); h.y = 2 * 32; h.vy = 0; B.longStuck = 0; } // logged, so a real dead end shows up in the run
      B.lastX = h.x;
    }
  }, 100);
};
