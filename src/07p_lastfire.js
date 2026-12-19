// 2026-12-19 IDEAS 11차 TOP 1 「마지막 장작」: every boss gets one signature pattern for its last phase.
// The first pattern after the last phase starts is always the signature; after that it sits twice in the deck.
// Every signature warns at least 0.9 s and has one clear way out (see docs/IDEAS.md 11차-3).
const LASTFIRE = { pw: 1.3, warn: 0.9 };
const LASTFIRE_SIG = { treant: 'thicket', crystal: 'cross', k_ifrit: 'cross', forgekeeper: 'vents', giant: 'pincer2', k_hardun: 'pincer2', sirin: 'mirror', executor: 'mirror', dragon: 'sweep' };

const LF = window.LF_PATS = {
  // 악몽마: root walls close both ends for 8 s, roots chase the hero meanwhile -> stay in the middle, step aside
  async thicket(m) {
    const [x0, x1] = World.arena, fy = World.arenaFloor, w = 3 * TS, hh = 150;
    World.shout = { text: '뿌리 벽이 양 끝을 막는다! 가운데에서 피해라', t: 0 };
    for (const x of [x0, x1 - w]) warn(x, fy - hh, w, hh, LASTFIRE.warn, () => { if (!m.alive) return; Snd.sfx('quake'); shake(6); haz({ x, y: fy - hh, w, h: hh, life: 8, atk: m.d.atk, pw: LASTFIRE.pw, kind: 'phys', draw: 'rootwall', pad: 0.1 }); });
    if (!await bwA(m, 1.4)) return;
    for (let i = 0; i < 5; i++) { spike(clamp(heroCX(), x0 + w + 40, x1 - w - 40), 70, 90, LASTFIRE.warn, m, LASTFIRE.pw, 'root', { fy }); if (!await bwA(m, 1.1)) return; }
    await bwA(m, 0.8);
  },
  // 이프리트: three lava columns (gaps of 5+ tiles), then a beam at the hero's height -> stand between columns, jump the beam
  async cross(m) {
    const [x0, x1] = World.arena, fy = World.arenaFloor, top = fy - 360, cw = 48, span = x1 - x0;
    World.shout = { text: '용암 십자! 기둥 사이에서 가로선을 뛰어넘어라', t: 0 };
    const off = rnd(0, span / 6);
    for (let i = 0; i < 3; i++) {
      const cx = x0 + span * (i + 0.5) / 3 + (i === 1 ? 0 : off * (i ? 1 : -1));
      warn(cx - cw / 2, top, cw, fy - top, LASTFIRE.warn, () => { if (!m.alive) return; Snd.sfx('fire'); haz({ x: cx - cw / 2, y: top, w: cw, h: fy - top, life: 1.8, atk: m.d.atk, pw: LASTFIRE.pw, kind: 'mag', draw: 'lavacol' }); }, { kind: 'col' });
    }
    if (!await bwA(m, 1.0)) return;
    const y = World.hero.y + 44;
    warn(x0, y - 12, span, 24, 1.1, () => { if (!m.alive) return; Snd.sfx('fire'); haz({ x: x0, y: y - 12, w: span, h: 24, life: 0.4, atk: m.d.atk, pw: LASTFIRE.pw, kind: 'mag', draw: 'lavabeam' }); }, { kind: 'beam' });
    await bwA(m, 2.0);
  },
  // 파수꾼: four floor vents erupt in turn, twice, the second round reversed -> move to the next vent early
  async vents(m) {
    const [x0, x1] = World.arena, fy = World.arenaFloor, span = x1 - x0, w = 64, hh = 200;
    World.shout = { text: '용광로가 차례로 터진다! 다음 칸으로 먼저 옮겨라', t: 0 };
    const xs = [0, 1, 2, 3].map(i => x0 + span * (i + 0.5) / 4);
    for (const order of [xs, xs.slice().reverse()]) for (const x of order) {
      warn(x - w / 2, fy - hh, w, hh, LASTFIRE.warn, () => { if (!m.alive) return; Snd.sfx('fire'); shake(4); haz({ x: x - w / 2, y: fy - hh, w, h: hh, life: 0.45, atk: m.d.atk, pw: LASTFIRE.pw, kind: 'mag', draw: 'lavacol' }); }, { kind: 'col' });
      if (!await bwA(m, 0.5)) return;
    }
    await bwA(m, 1.2);
  },
  // 하르둔: a big snowball from the left wall, a small one from the right 0.7 s later -> roll the big one, jump the small one
  async pincer2(m) {
    const [x0, x1] = World.arena, fy = World.arenaFloor;
    World.shout = { text: '양쪽 눈사태! 큰 것은 굴러서, 작은 것은 뛰어서', t: 0 }; Snd.sfx('roar');
    const ball = (x, s, dir) => haz({ x: x - s / 2, y: fy - s, w: s, h: s, vx: dir * 260, life: 5, atk: m.d.atk, pw: LASTFIRE.pw, kind: 'phys', draw: 'snowball', pad: 0.1, fx: o => { o.rot = (o.rot || 0) + o.vx * 0.0006; if (o.x < x0 - 90 || o.x > x1 + 10) o.dead = 1; } });
    warn(x0, fy - 78, 78, 78, LASTFIRE.warn, () => { if (m.alive) ball(x0 + 39, 78, 1); });
    warn(x1 - 52, fy - 52, 52, 52, LASTFIRE.warn + 0.7, () => { if (m.alive) ball(x1 - 26, 52, -1); });
    await bwA(m, 4.2);
  },
  // 시린: three blinks, a 5-way fan from each, a 12-shot ring from the last -> step between the lances, then the ring's gap
  async mirror(m) {
    const [x0, x1] = World.arena, fy = World.arenaFloor;
    World.shout = { text: '얼음 거울! 창 사이로, 고리의 틈으로', t: 0 };
    for (let k = 0; k < 3; k++) {
      const x = clamp(heroCX() + (k % 2 ? 1 : -1) * rnd(220, 320), x0 + 60, x1 - 60);
      if (!await teleport(m, x, fy - (k === 2 ? 120 : 0))) return;
      const sx = m.x + m.w / 2, sy = m.y + m.h * 0.4, a0 = aimAt(sx, sy);
      warn(sx - 20, sy - 20, 40, 40, LASTFIRE.warn, null);
      if (!await bwA(m, LASTFIRE.warn)) return;
      if (k < 2) { Snd.sfx('ice'); for (let i = -2; i <= 2; i++) eshot(sx, sy, a0 + i * 0.28, 300, m, LASTFIRE.pw * 0.8); }
      else { Snd.sfx('ice'); const r0 = rnd(0, 0.5); for (let i = 0; i < 12; i++) eshot(sx, sy, r0 + i * Math.PI * 2 / 12, 240, m, LASTFIRE.pw * 0.8); }
      if (!await bwA(m, 0.6)) return;
    }
    if (World.arena && !m.boss.fly) { m.vy = 0; m.y = Math.min(m.y, fy - m.h); }
    await bwA(m, 0.8);
  },
  // 이그나르: fire drops sweep the arena tile by tile; a 4-tile gap sweeps with them -> walk inside the gap
  async sweep(m) {
    const [x0, x1] = World.arena, n = Math.floor((x1 - x0) / TS);
    World.shout = { text: '잿불 장막! 빈틈을 따라 걸어라', t: 0 };
    let gap = clamp(Math.floor((heroCX() - x0) / TS) - 6, 0, n - 4);
    const left = heroCX() > (x0 + x1) / 2 ? 0 : 1; // the curtain starts on the far side of the hero
    for (let s = 0; s < n; s++) {
      const col = left ? s : n - 1 - s;
      // the gap drifts one tile every other step, so standing still is not enough
      if (s % 2) gap = clamp(gap + (left ? 1 : -1), 0, n - 4);
      for (let c = col - 1; c <= col + 1; c++) if (c >= 0 && c < n && (c < gap || c >= gap + 4)) icicle(x0 + c * TS + TS / 2, m, LASTFIRE.warn, LASTFIRE.pw * 0.85, 'firedrop');
      if (!await bwA(m, 0.12 * 3)) return;
    }
    await bwA(m, 1.2);
  },
};

{
  const _lfFight = fight;
  fight = function (mons, o = {}) {
    const r = _lfFight(mons, o);
    for (const m of mons) if (m.boss && !m.lf) {
      const sig = LASTFIRE_SIG[m.id]; if (!sig) continue;
      m.lf = sig; const nb = m.boss, p = nb.pats;
      nb[sig] = LF[sig];
      nb.pats = mm => { const l = p.call(nb, mm); return bossFinal(mm) ? l.concat([sig, sig]) : l; };
    }
    return r;
  };
  // the last phase opens with the signature
  const _lfUpd = bossUpdate;
  bossUpdate = function (m, dt) {
    const p0 = m.phase || 0;
    _lfUpd(m, dt);
    if (m.lf && (m.phase || 0) > p0 && bossFinal(m)) {
      m.deckKey = m.boss.pats(m).join(); m.deck = [m.lf];
      setTimeoutW(1.2, () => { if (m.alive) floatW(m.x + m.w / 2, m.y - 56, '마지막 장작', UI.accent, 24, 1.4); });
    }
  };
  // new hazard looks: root wall, lava column (vertical)
  const _lfHaz = drawHaz;
  drawHaz = function (cx, cy) {
    _lfHaz(cx, cy);
    for (const o of World.haz) {
      if (o.draw !== 'rootwall' && o.draw !== 'lavacol') continue;
      const x = Math.round(o.x - cx), y = Math.round(o.y - cy), k = o.t / o.life;
      if (o.draw === 'rootwall') {
        const grow = Math.min(1, o.t / 0.25), hh = Math.round(o.h * grow), yb = y + o.h;
        ctx.globalAlpha = o.life - o.t < 0.5 ? 0.5 : 1;
        for (let i = 0; i < o.w; i += 8) { const sh = hh * (0.75 + ((i * 7) % 5) / 16); ctx.fillStyle = '#2a1a18'; ctx.fillRect(x + i, yb - sh, 8, sh); ctx.fillStyle = '#5a3a24'; ctx.fillRect(x + i + 2, yb - sh + 4, 4, sh - 4); }
        ctx.globalAlpha = 1;
      } else {
        ctx.globalAlpha = 1 - k * 0.5;
        ctx.fillStyle = '#5a1424'; ctx.fillRect(x, y, o.w, o.h);
        ctx.fillStyle = '#ef6a3a'; ctx.fillRect(x + 6, y, o.w - 12, o.h);
        ctx.fillStyle = '#ffe070'; ctx.fillRect(x + o.w / 2 - 4, y, 8, o.h);
        ctx.globalAlpha = 1;
      }
    }
  };
}
