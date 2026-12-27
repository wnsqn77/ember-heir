// ===================== NEW BASE + UTILITY SKILLS (2026-12-18 user: "기본스킬 추가, 텔레포트 같은 유틸 스킬") =====================
// planner spec B (handoff/dev_outbox.md REQ-DEV-008). Existing skills are untouched; these fill the free base/K cells.
Object.assign(SKILLS, {
  flarecut: { name: '불꽃 채찍', tree: 'base', x: 0, y: 0, lv: 2, max: 5, act: 1, icon: 'bolt', col: '#ff6a2a', heat: 2,
    mp: r => 3 + r, cd: r => 1.2, pw: r => 0.7 + 0.1 * (r - 1),
    desc: r => `앞을 두 번 휘감는 짧은 불꽃 채찍 (한 번에 ${pct(SKILLS.flarecut.pw(r))}, 관통)${r >= 3 ? ', 화상 확률 +15%' : ''}`,
    cast: r => A.flarecut(r) },
  blink: { name: '잿불 걸음', tree: 'base', x: 0, y: 2, max: 3, act: 1, icon: 'ball', col: '#ffa630', heat: 0, req: [['mana', 1]],
    mp: r => 6, cd: r => 7 - r, pw: r => 1.2,
    desc: r => `앞으로 4칸 순간이동 (${keyJ('up', '를')} 누르면 위로 3칸). 벽 앞에서 멈추고 잠깐 무적${r >= 2 ? '. 떠난 자리의 잿불이 터진다 (위력 120%)' : ''}${r >= 3 ? '. 도착 후 다음 기본 공격 강화' : ''}`,
    cast: r => A.blinkSkill(r) },
  heatwave: { name: '열파', tree: 'base', x: 4, y: 2, max: 3, act: 1, icon: 'sun', col: '#ff8a3a', heat: 3, req: [['focus', 1]],
    mp: r => 10 + r, cd: r => 9 - r, pw: r => 1.3 + 0.2 * (r - 1),
    desc: r => `몸 주위로 열기를 터뜨려 적을 크게 밀어낸다 (위력 ${pct(SKILLS.heatwave.pw(r))})${r >= 2 ? '. 주변의 적 탄환을 지운다' : ''}`,
    cast: r => A.heatwave(r) },
  updraft: { name: '열풍 도약', tree: 'base', x: 0, y: 3, max: 2, icon: 'up', col: '#ffd08a', req: [['blink', 1]],
    pass: r => ({ dj: r }), desc: r => `공중에서 한 번 더 뛴다${r >= 2 ? ' (더 높이, 발밑에 불꽃)' : ' (조금 낮게)'}` },
  cinder: { name: '잿불 지뢰', tree: 'base', x: 4, y: 3, max: 3, act: 1, icon: 'ball', col: '#ef6a3a', heat: 3, req: [['heatwave', 1]],
    mp: r => 7 + r, cd: r => 3, pw: r => 1.8 + 0.3 * (r - 1),
    desc: r => `발밑에 잿불 지뢰를 놓는다. 적이 다가오면 폭발하고 12초 뒤에는 저절로 터진다 (위력 ${pct(SKILLS.cinder.pw(r))}), 동시에 ${r >= 3 ? 3 : 2}개까지. 터지면 풀밭과 건초에 불이 붙는다`,
    cast: r => A.cinder(r) },
  tether: { name: '화염 사슬', tree: 'base', x: 0, y: 4, max: 3, act: 1, icon: 'bolt', col: '#c63a34', heat: 2, req: [['updraft', 1]],
    mp: r => 9, cd: r => 8 - r, pw: r => 0.8 + 0.2 * (r - 1),
    desc: r => `앞의 적을 사슬로 끌어와 ${(0.5 + 0.15 * (r - 1)).toFixed(2)}초 묶는다 (위력 ${pct(SKILLS.tether.pw(r))}). 무거운 적·보스에게는 내가 끌려간다`,
    cast: r => A.tether(r) },
  kindling: { name: '불쏘시개', tree: 'base', x: 4, y: 4, max: 3, icon: 'heart', col: '#ffb02e', req: [['cinder', 1]],
    pass: r => ({ kindle: r }), desc: r => `적을 쓰러뜨리면 MP +${1 + r}, 열기 +${2 * r}` },
  // Kael (K tree free cells)
  frostblink: { name: '서리 걸음', tree: 'K', x: 0, y: 1, max: 3, act: 1, icon: 'shards', col: '#c4e8ff', heat: 0,
    mp: r => 6, cd: r => 7 - r, pw: r => 1.0,
    desc: r => `앞으로 4칸 순간이동 (${keyJ('up', '를')} 누르면 위로 3칸), 잠깐 무적${r >= 2 ? '. 떠난 자리가 얼어 터지며 주변을 1초 얼린다' : ''}`,
    cast: r => A.blinkSkill(r, 1) },
  snowleap: { name: '눈보라 도약', tree: 'K', x: 4, y: 1, max: 2, icon: 'frostmind', col: '#9ad8ff',
    pass: r => ({ dj: r }), desc: r => `공중에서 한 번 더 뛴다${r >= 2 ? ' (더 높이, 발밑에 얼음)' : ' (조금 낮게)'}` },
});
const SKICON_ALIAS = { blink: 'blessing', heatwave: 'rekindle', tether: 'holyfire', updraft: 'grace', frostblink: 'purify', snowleap: 'purify', flarecut: 'w_claw', cinder: 'w_volcano', kindling: 'amp' };

function blinkMove(h, dist, dx, dy) { // step 8px at a time; stop before anything solid (one-way platforms are passed)
  const n = Math.ceil(dist / 8); let bx = h.x, by = h.y;
  for (let i = 1; i <= n; i++) { const nx = h.x + dx * i * 8, ny = h.y + dy * i * 8; if (!heroFits(h, nx, ny)) break; bx = nx; by = ny; }
  return [bx, by];
}
Object.assign(A, {
  flarecut(r) {
    const h = World.hero; Snd.sfx('slash');
    for (let k = 0; k < 2; k++) addHit({ x: heroCX() + h.face * 55, y: h.y + 32, w: 110, h: 60, delay: k * 0.12, life: 0.1, pw: SKILLS.flarecut.pw(r), el: 'fire', pierce: 99, heat: 2, kb: 140, draw: 'slash', dir: k ? -h.face : h.face, burnBonus: r >= 3 ? 0.15 : 0, light: 60 });
  },
  blinkSkill(r, ice) {
    const h = World.hero, up = Input.held.up;
    const cols = ice ? ['#fffaf0', '#c4e8ff', '#82b6e2'] : ['#fffaf0', '#ffa630', '#ef6a3a'];
    const [bx, by] = up ? blinkMove(h, 96, 0, -1) : blinkMove(h, 128, h.face, 0);
    if (bx === h.x && by === h.y) { floatW(heroCX(), h.y - 14, '막혔다', '#ccc', 16); h.cd[ice ? 'frostblink' : 'blink'] = 0.4; P.mp += 6; return; }
    const ox = heroCX(), oy = h.y + h.h / 2;
    heroGhost(cols[1], 0.3);
    emit(ox, oy, 12, { cols, smin: 40, smax: 160, size: 4, lmax: 0.35, grav: 0, layer: 1 });
    h.x = bx; h.y = by; h.vx = 0; h.vy = 0; h.inv = Math.max(h.inv, 0.2); h.roll = null; h.dash = null;
    emit(heroCX(), h.y + h.h / 2, 16, { cols, smin: 60, smax: 220, size: 4, lmax: 0.4, grav: 0, layer: 1 });
    fxMark('ring', heroCX(), h.y + h.h / 2, 0.22, { id: 'blink', cols, r0: 10, r1: 44, th: 4, ci: 1 });
    Snd.sfx('dash');
    if (r >= 2) addHit({ x: ox, y: oy, w: 140, h: 110, delay: 0.4, life: 0.12, pw: SKILLS[ice ? 'frostblink' : 'blink'].pw(r), el: ice ? 'ice' : 'fire', pierce: 99, heat: 2, kb: 160, draw: 'boom', fxid: ice ? 'icebolt' : 'fireball',
      onStart: o => { Snd.sfx(ice ? 'ice' : 'boom'); emit(o.x, o.y, 14, { cols, smin: 60, smax: 200, size: 6, lmax: 0.4, layer: 1 }); fxMark('ring', o.x, o.y, 0.3, { cols, r0: 20, r1: 70, th: 6, ci: 1 }); },
      onHit: ice ? (o, m) => freezeMon(m, 1.0) : null });
    if (r >= 3 && !ice) h.buffs.ember = { t: 1.5 };
  },
  heatwave(r) {
    const h = World.hero, cx = heroCX(), cy = h.y + h.h / 2; Snd.sfx('boom'); shake(3);
    addHit({ x: cx, y: cy, w: 180, h: 140, life: 0.14, pw: SKILLS.heatwave.pw(r), el: 'fire', pierce: 99, heat: 3, kb: 320, draw: 'boom', fxid: 'fireball', light: 140 });
    fxMark('ring', cx, cy, 0.3, { id: 'fireball', r0: 20, r1: 96, th: 8, ci: 1 });
    emit(cx, cy, 24, { cols: FIRE.slice(0, 5), smin: 120, smax: 300, size: 6, lmax: 0.4, grav: 0, layer: 1 });
    if (r >= 2) for (const o of World.haz) if (o.one && !o.dead && Math.abs(o.x + (o.w || 0) / 2 - cx) < 110 && Math.abs(o.y + (o.h || 0) / 2 - cy) < 90) { o.dead = 1; emit(o.x, o.y, 4, { cols: ['#fffaf0', '#9a90aa'], smin: 20, smax: 80, size: 4, lmax: 0.3, layer: 1 }); }
  },
  cinder(r) {
    const h = World.hero, x = heroCX(), fy = floorY(x, h.y + h.h - 4);
    const mine = World.hits.filter(o => o.mine && !o.dead); if (mine.length >= (r >= 3 ? 3 : 2)) endHit(mine[0]);
    Snd.sfx('throw');
    const boom = o => { Snd.sfx('boom'); shake(2); emit(o.x, o.y, 16, { cols: FIRE.slice(0, 5), smin: 60, smax: 240, size: 6, lmax: 0.5, layer: 1 });
      addHit({ x: o.x, y: o.y - 30, w: 140, h: 110, life: 0.12, pw: SKILLS.cinder.pw(r), el: 'fire', pierce: 99, heat: 3, kb: 200, draw: 'boom', fxid: 'fireball', light: 140 });
      fxMark('ring', o.x, o.y - 20, 0.3, { id: 'fireball', r0: 20, r1: 70, th: 6, ci: 1 }); };
    addHit({ x, y: fy - 6, w: 16, h: 10, life: 12, pw: 0, noDmg: 1, el: 'fire', draw: 'cinderMine', mine: 1, light: 30, onEnd: boom,
      fx: o => { if (o.t < 0.5) return; if (Math.random() < 0.1) emit(o.x, o.y, 1, { smin: 5, smax: 30, lmax: 0.3, size: 4, grav: -40, layer: 0 });
        for (const m of World.mons) if (m.alive && !m.hidden && Math.abs(m.x + m.w / 2 - o.x) < 50 + m.w / 2 && Math.abs(m.y + m.h / 2 - o.y) < 50 + m.h / 2) { endHit(o); break; } } });
  },
  tether(r) {
    const h = World.hero, cx = heroCX(), cy = h.y + 30;
    let best = null, bd = 1e9;
    for (const m of World.mons) { if (!m.alive || m.hidden) continue; const dx = (m.x + m.w / 2 - cx) * h.face; if (dx < 0 || dx > 300 + m.w / 2) continue; if (m.y > h.y + h.h + 8 || m.y + m.h < h.y - 16) continue; if (dx < bd) { bd = dx; best = m; } }
    if (!best) { h.cd.tether = 1; floatW(cx, h.y - 14, '빗나감', '#ccc', 16); return; }
    const m = best, mx = m.x + m.w / 2; Snd.sfx('slash');
    for (let k = 0; k <= 10; k++) emit(cx + (mx - cx) * k / 10, cy, 1, { cols: ['#ffa630', '#c63a34'], smin: 5, smax: 20, size: 4, lmax: 0.3, grav: 0, layer: 1 });
    if (m.boss || m.d.ai === 'heavy') { // pull the hero to it
      const [bx] = blinkMove(h, Math.max(0, Math.abs(mx - cx) - m.w / 2 - 30), h.face, 0); h.x = bx; h.vx = 0; h.vy = Math.min(h.vy, 0); h.inv = Math.max(h.inv, 0.2);
    } else { // pull it to the hero
      const tx = cx + h.face * 50 - m.w / 2; let x = m.x; const st = Math.sign(tx - x) * 8;
      while (Math.abs(tx - x) > 8 && !solidT(Math.floor((x + st + (st > 0 ? m.w : 0)) / TS), Math.floor((m.y + m.h / 2) / TS))) x += st;
      m.x = x; m.vx = 0; m.stun = Math.max(m.stun || 0, 0.5 + 0.15 * (r - 1));
    }
    addHit({ x: m.x + m.w / 2, y: m.y + m.h / 2, w: m.w + 8, h: m.h + 8, life: 0.08, pw: SKILLS.tether.pw(r), el: 'fire', pierce: 0, heat: 2, kb: 0, draw: 'none' });
  },
});
// double jump (열풍 도약 / 눈보라 도약): wraps the hero update; jump pressed in the air while it has a charge left
{
  const hu = heroUpdate;
  heroUpdate = function (h, dt, control) {
    const dj = P && stats().p.dj || 0;
    if (h && (h.onGround || h.climb)) h.djUsed = 0;
    if (h && dj && control && pr('jump') && !h.onGround && !h.climb && !h.kb && !h.dead && h.coyote <= 0 && !h.djUsed && !h.roll) {
      h.djUsed = 1; consume('jump'); h.vy = -JUMP_V * (dj >= 2 ? 1 : 0.85); h.sqx = 0.84; h.sqy = 1.16; Snd.sfx('jump');
      const ice = isKael(), cols = ice ? ['#fffaf0', '#c4e8ff', '#82b6e2'] : ['#fffaf0', '#ffd08a', '#ffa630'];
      emit(heroCX(), h.y + h.h, 8, { cols, ang: Math.PI / 2, spread: 0.8, smin: 60, smax: 160, size: 4, lmax: 0.3, grav: 0, layer: 1 });
      if (dj >= 2) addHit({ x: heroCX(), y: h.y + h.h + 16, w: 60, h: 40, life: 0.1, pw: 0.8, el: ice ? 'ice' : 'fire', pierce: 99, heat: 1, kb: 80, draw: 'none', onHit: ice ? (o, m) => freezeMon(m, 0.6) : null });
    }
    return hu.call(this, h, dt, control);
  };
}
// 불쏘시개: MP and heat on kill
{
  const km = killMon;
  killMon = function (m) {
    const was = m.alive; km(m);
    if (was && !m.alive && P && World.hero) { const k = stats().p.kindle || 0; if (k) { const s = stats(); P.mp = Math.min(s.mp, P.mp + 1 + k); World.hero.heat = Math.min(100, (World.hero.heat || 0) + 2 * k); } }
  };
}
HITDRAW.cinderMine = (o, x, y) => {
  const on = o.t >= 0.5 && Math.floor(o.t * 4) % 2;
  ctx.fillStyle = '#0d0a14'; ctx.fillRect(x - 8, y - 4, 16, 8);
  ctx.fillStyle = '#4e4264'; ctx.fillRect(x - 6, y - 2, 12, 4);
  ctx.fillStyle = on ? '#ffe070' : '#ef6a3a'; ctx.fillRect(x - 2, y - 2, 4, 4);
};
HITDRAW.none = () => {};
