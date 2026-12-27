// ===================== 「거울을 든 병사」 (2026-12-27, IDEAS 142차-3) =====================
// A white soldier behind a tall mirror. What flies at the mirror comes back at the hero, slower, and can be jumped over. He turns slowly, so there is time to get behind him;
// what falls from above, strikes the ground, or is struck by hand goes past the mirror. The down strike (11zyzj) and the great spears of ice break it: he stands dazed and is hurt more until a new one grows.
// Kael's own mirror (icemirror) sends a returned shot back once more, and that breaks it too. New flag only: mirTip. The mirror is the one of the mirror hall (pr_mirror) until REQ-ART-167 comes.
const MIRM = { turn: 0.85, off: 5, daze: 1.6, soft: 1.6, sp: [240, 380], pw: 0.75, maps: { citadel1: ['mirrorman', [58, 14], [102, 14]], k11hall: ['k11mirror', [33, 12], [56, 15], [88, 15]], r9climb: ['r9mirror', [35, 34], [94, 25], [128, 16]] } }; // tile x, row of the ground
ENEMIES.mirrorman = Object.assign({}, ENEMIES.knight, { name: '거울을 든 병사', sp: Object.assign(newLookSp(['whitecloak', F4, BODY_K, 5], [40, 70], 1)), mirror: 1, hp: 760, atk: 54, def: 22, spd: 36, exp: 125, aggro: 380 }); delete ENEMIES.mirrorman.scale;
kFoe('k11mirror', 'mirrorman', { hp: 1150, atk: 60, def: 22, exp: 140, sp: ENEMIES.mirrorman.sp }); kFoe('r9mirror', 'mirrorman', { hp: 1900, atk: 66, def: 22, exp: 190, sp: ENEMIES.mirrorman.sp });
for (const id of ['mirrorman', 'k11mirror', 'r9mirror']) HORDE_NO[id] = 1;
const mirUp = m => m.alive && !(m.spawnT > 0) && !(m.mirOff > gameTime) && !(m.stun > 0) && !(m.frzUntil > gameTime);
const mirBox = m => ({ x: m.x + m.w / 2 + (m.face > 0 ? m.w / 2 - 6 : -m.w / 2 - 22), y: m.y + 4, w: 28, h: m.h - 4 });
function mirBreak(m) {
  if (m.mirOff > gameTime) return; const b = mirBox(m), x = b.x + 14, y = b.y + b.h / 2; m.mirOff = gameTime + MIRM.off; m.stun = Math.max(m.stun || 0, MIRM.daze); m.st = 'move'; Snd.sfx('shatter'); shake(4); hitStop(0.06, true); floatW(m.x + m.w / 2, m.y - 18, '거울이 깨졌다!', '#ffe070', 24, 1); iceDust(x, y, 26, 260); P.flags.mirTip = 2;
}
function mirBack(m, o) { // the shot turns round
  const b = mirBox(m), x = b.x + 14, d = m.face, fire = o.el !== 'ice', sp = clamp(Math.abs(o.vx) * 0.6, ...MIRM.sp); o.dead = 1; Snd.sfx('ishot'); m.glint = gameTime + 0.18; fxMark('glint', x, o.y, 0.18, { cols: ['#fffaf0', '#c4e8ff', '#82b6e2'], r: 12 }); if (o.sum) return;
  haz({ x: x + d * 14 - 9, y: clamp(o.y, m.y + 12, m.y + m.h - 14) - 7, w: 18, h: 14, vx: d * sp, vy: 0, life: 2.2, atk: m.d.atk, pw: MIRM.pw, kind: 'mag', draw: fire ? 'fireball' : 'ice', solid: 1, one: 1, pad: 0.1, back: m });
  m.backs = (m.backs || 0) + 1; if (m.backs >= 2 && !P.flags.mirTip) { P.flags.mirTip = 1; toast(`날아간 것은 거울에 되돌아온다. 뒤로 돌거나, 내려찍어(공중 ${keyName('down')} + 공격) 깨자`, UI.accent); }
}
window.tMirror = () => ({ addHit, mirUp, foe: MIRM });
{
  const ld = World.load; World.load = function () {
    const r = ld.apply(this, arguments), L = MIRM.maps[this.id]; if (!L || !this.m || this.arena || this.fight) return r;
    for (const [x, y] of L.slice(1)) { if (!'#='.includes(this.tileAt(x, y)) || this.tileAt(x, y - 1) === '#') continue; packRoom(); const m = spawnMon(L[0], x * TS + 16, y * TS); m.elite = null; m.packed = 1; } return r;
  };
  const mu = monUpdate; monUpdate = function (m, dt) { // he turns only after a while
    if (!m.d.mirror) return mu.apply(this, arguments); const f = m.face, was = m.alive, r = mu.apply(this, arguments); if (!m.alive || !was) { m.turnT = 0; if (m.alive) m.elite = null; return r; }
    if (m.face !== f && !(m.mirOff > gameTime)) { m.turnT = (m.turnT || 0) + dt; if (m.turnT < MIRM.turn) { m.face = f; if (m.st === 'wind') m.st = 'move'; m.vx = 0; } else m.turnT = 0; } else m.turnT = 0;
    if (m.mirOff && m.mirOff <= gameTime && !m.grown) { m.grown = 1; Snd.sfx('ice'); const b = mirBox(m); fxMark('ring', b.x + 14, b.y + 30, 0.3, { cols: ['#fffaf0', '#c4e8ff', '#82b6e2'], r0: 40, r1: 14, th: 4, ci: 1 }); } else if (m.mirOff > gameTime) m.grown = 0; return r;
  };
  const hu = hitsUpdate; hitsUpdate = function (dt) {
    for (const m of World.mons) {
      if (!m.d.mirror || !mirUp(m) || m.hidden) continue; const b = mirBox(m);
      for (const o of World.hits) {
        if (o.dead || o.delay && o.t < o.delay || Math.abs(o.vx) < 100 || Math.abs(o.vx) < Math.abs(o.vy) || Math.sign(o.vx) === m.face) continue; const c = cbox(o), dx = o.vx * dt; if (!ov({ x: Math.min(c.x, c.x + dx), y: c.y, w: c.w + Math.abs(dx), h: c.h }, b)) continue;
        if (o.big || o.twice) { mirBreak(m); break; } mirBack(m, o);
      }
    }
    return hu.apply(this, arguments);
  };
  const dg = dmgMon; dmgMon = function (m, o) { if (!m || !m.d.mirror || !m.alive) return dg.apply(this, arguments); if (o.slam) mirBreak(m); return m.mirOff > gameTime ? dg.call(this, m, Object.assign(Object.create(o), { pw: (o.pw || 0) * MIRM.soft })) : dg.apply(this, arguments); };
  const hh = hurtHero; hurtHero = function (atk, kind, src) { // Kael holds up a mirror of his own
    const h = World.hero, had = h && h.buffs.mirror, r = hh.apply(this, arguments); if (!had || h.buffs.mirror || !src || !src.back || !src.back.alive) return r;
    const m = src.back, d = Math.sign(m.x + m.w / 2 - heroCX()) || h.face; addHit({ x: heroCX() + d * 20, y: clamp(h.y + 28, m.y + 14, m.y + m.h - 14), w: 26, h: 18, vx: d * 620, life: 1.2, pw: SKILLS.icemirror.pw(Math.max(1, skillRank('icemirror'))), el: 'ice', pierce: 1, wall: 1, heat: 4, kb: 160, draw: 'klance', light: 60, tree: 'KG', twice: 1 }); floatW(heroCX(), h.y - 40, '한 번 더!', '#ffe070', 24, 1); return r;
  };
  const dm = drawMon; drawMon = function (m, cx, cy) {
    const r = dm.apply(this, arguments); if (!m.d.mirror || m.d.sp.g3 || !m.alive || m.spawnT > 0 || m.mirOff > gameTime) return r; const im = IMG.pr_mirror; if (!im) return r;
    const tn = m.turnT > 0 ? m.turnT / MIRM.turn : 0, low = m.stun > 0 ? 4 : m.st === 'wind' ? -6 : Math.abs(m.vx) > 5 ? Math.round(Math.sin(m.t * 8)) : 0, x = R2(m.x + m.w / 2 + m.face * (m.w / 2 + 8) * (1 - tn) - 15 - cx), y = R2(m.y + m.h - 56 + low - cy);
    ctx.drawImage(im, 0, 0, 30, 52, x, y, 30, 52); if (m.glint > gameTime) { ctx.globalAlpha = 0.7; ctx.drawImage(whiteOf(im), 0, 0, 30, 52, x, y, 30, 52); ctx.globalAlpha = 1; } return r;
  };
}
