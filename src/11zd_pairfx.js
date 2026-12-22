// ===================== 「갈래 어울림」 casts and first-time notice (06c_pairs.js holds the rules) =====================
// New flag only: pairSeen (bit per pair already announced).
{
  const sc = A.scorch;
  A.scorch = function () {
    const n0 = World.hits.length, lava = pairOn('int', 'end') && onOwnLava(), r = sc.apply(this, arguments);
    if (pairOn('int', 'spi')) for (const o of World.hits.slice(n0)) {
      const p = o.onHit; o.onHit = (oo, m, d) => { if (p) p(oo, m, d); World.pairMark = { m, until: gameTime + 4 }; };
    }
    if (lava) {
      const h = World.hero; h.heat = Math.min(100, h.heat + 3);
      emit(heroCX(), h.y + h.h, 10, { cols: ['#ffe070', '#ffa630', '#ef6a3a'], ang: -Math.PI / 2, spread: 0.7, smin: 60, smax: 170, size: 4, lmax: 0.4, grav: 300, layer: 1 });
    }
    return r;
  };
  const fb = A.flameblade;
  let combo = 0, last = -9;
  A.flameblade = function () {
    const n0 = World.hits.length, r = fb.apply(this, arguments), h = World.hero;
    if (pairOn('str', 'int')) for (const o of World.hits.slice(n0)) if (o.draw === 'crescent') { // same speed and reach, only tilted
      const m = nearMon(320, true); if (m) o.vy = clamp((m.y + m.h / 2 - o.y) / Math.max(60, Math.abs(m.x + m.w / 2 - o.x)) * Math.abs(o.vx), -220, 220);
    }
    combo = gameTime - last < 3 && gameTime >= last ? combo + 1 : 1; last = gameTime;
    if (combo >= 3) {
      combo = 0;
      const a = pairOn('str', 'spi') && allies().find(o => o.kind === 'golem');
      const m = a && a.st !== 'wind' && !(a.drop > 0) && nearestMon(a.x + a.w / 2, a.y + a.h / 2, 260);
      if (m) { a.face = Math.sign(m.x + m.w / 2 - a.x - a.w / 2) || h.face; a.rushT = 0.5; }
    }
    return r;
  };
  // announce a pair the first time it lights up, one at a time and only while walking around
  const up = World.update; let t = 0;
  World.update = function (dt) {
    const r = up.apply(this, arguments);
    t += dt; if (t < 1) return r; t = 0;
    if (this.busy || this.fight || !attrsOn() || !P.flags.stolen || Game.top() !== WorldMode) return r;
    const seen = P.flags.pairSeen || 0, at = attrs(), i = PAIRS.findIndex((p, k) => !(seen >> k & 1) && pairLit(p, at));
    if (i < 0) return r;
    P.flags.pairSeen = seen | 1 << i; Snd.sfx('learn');
    toast(`어울림 「${PAIRS[i].name}」 (${ATTR[PAIRS[i].a].name}+${ATTR[PAIRS[i].b].name})`, UI.accent); toast(PAIRS[i].desc, UI.text);
    return r;
  };
}
