// ===================== BATTLE =====================
const frame = () => wait(0);
const bgCache = {};
function battleBg(kind) {
  if (bgCache[kind]) return bgCache[kind];
  const c = mk(320, 240), g = c.getContext('2d'), R = srand(kind.length * 977 + 3);
  const r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x | 0, y | 0, w | 0, h | 0); };
  const grad = (y0, y1, a, b) => { const steps = 12; for (let i = 0; i < steps; i++) r(0, y0 + (y1 - y0) * i / steps, 320, (y1 - y0) / steps + 1, mix(a, b, i / (steps - 1))); };
  const hills = (base, amp, col, seed, freq = 0.03) => { for (let x = 0; x < 320; x++) { const h = base + Math.sin(x * freq + seed) * amp + Math.sin(x * freq * 2.7 + seed * 2) * amp * 0.4; r(x, h, 1, 240 - h, col); } };
  const ground = (y0, a, b, sp) => { grad(y0, 240, a, b); for (let i = 0; i < 200; i++) r(R() * 320, y0 + R() * (240 - y0), 2, 1, sp); };
  switch (kind) {
    case 'plains': grad(0, 150, '#5aa0e8', '#cfeaff'); for (let i = 0; i < 5; i++) { const x = R() * 300, y = 20 + R() * 60; r(x, y, 40, 6, '#fff'); r(x + 6, y - 4, 26, 4, '#fff'); r(x + 2, y + 6, 36, 2, '#dfeeff'); } hills(120, 10, '#7ab86a', 1); hills(135, 6, '#5a9a4a', 4); ground(150, '#5aa83c', '#3e8a2c', '#4c9634'); break;
    case 'forest': grad(0, 150, '#1e3a3a', '#4a7a5a'); for (let i = 0; i < 9; i++) { const x = i * 38 + R() * 10; r(x, 0, 10 + R() * 6, 160, '#2a2a22'); r(x - 14, 0, 44, 30 + R() * 30, '#1a3a24'); } hills(130, 8, '#2a5a32', 2); ground(150, '#3e7a32', '#24521e', '#2e6a28'); for (let i = 0; i < 30; i++) r(R() * 320, R() * 140, 1, 1, '#c8ff80'); break;
    case 'cave': grad(0, 150, '#1a1210', '#3a2a24'); for (let i = 0; i < 14; i++) { const x = R() * 320, h = 10 + R() * 40; for (let k = 0; k < h; k++) r(x + k * 0.15, k, 8 - k * 8 / h, 1, '#2a201c'); } for (let i = 0; i < 6; i++) { const x = R() * 320, y = 40 + R() * 80; r(x, y, 3, 6, '#8a6ae8'); r(x, y, 1, 6, '#d0c0ff'); } ground(150, '#4a3e3a', '#2a221e', '#5a4c46'); for (let i = 0; i < 4; i++) { const y = 170 + R() * 60; r(0, y, 320, 1, '#e0481a'); } break;
    case 'snow': grad(0, 150, '#8aa8c8', '#e8f0f8'); hills(70, 30, '#c8d8ea', 3, 0.02); hills(95, 20, '#e8f0f8', 1, 0.025); for (let x = 0; x < 320; x += 23) { const h = 50 + R() * 40; for (let k = 0; k < h; k++) r(x + 8 - k * 0.15, 150 - k, k * 0.3 + 1, 1, '#2a5a4a'); } ground(150, '#eef4fa', '#c8d4e4', '#ffffff'); break;
    case 'citadel': grad(0, 150, '#0e1424', '#2a3a5a'); for (let i = 0; i < 6; i++) { const x = 20 + i * 55; r(x, 0, 22, 150, '#3a4664'); r(x, 0, 4, 150, '#5e6e92'); r(x + 18, 0, 4, 150, '#232a40'); r(x + 8, 20, 6, 30, '#6ab0f0'); r(x + 9, 22, 2, 26, '#cfeaff'); } ground(150, '#4a5878', '#2a3450', '#5e6e92'); for (let x = 0; x < 320; x += 20) r(x, 150, 1, 90, '#38445e'); break;
    case 'temple': grad(0, 150, '#5a4a3a', '#a89070'); for (let i = 0; i < 5; i++) { const x = 15 + i * 70; r(x, 0, 24, 150, '#e6dfd2'); r(x, 0, 5, 150, '#fffaf0'); r(x + 19, 0, 5, 150, '#b8b0a0'); } ground(150, '#e6dfd2', '#b8b0a0', '#d2c8b6'); for (let x = 0; x < 320; x += 24) r(x, 150, 1, 90, '#cfc6b4'); break;
    case 'throne': grad(0, 150, '#0a0a1e', '#2a2a5a'); for (let i = 0; i < 40; i++) r(R() * 320, R() * 150, 1, 1, '#9ad8ff'); r(140, 10, 40, 120, '#1a2a5a'); r(150, 0, 20, 140, '#3a6ac0'); r(155, 0, 4, 140, '#a8d8ff'); ground(150, '#3a4a7a', '#1a2040', '#5a6a9a'); break;
    case 'final': grad(0, 240, '#06061a', '#2a1a4a'); for (let i = 0; i < 80; i++) r(R() * 320, R() * 240, 1, 1, pick(['#ffffff', '#9ad8ff', '#ffb0ff'])); break;
    case 'lair': grad(0, 150, '#2a0a06', '#6a1a10'); for (let i = 0; i < 10; i++) { const x = R() * 320; r(x, 0, 6, 30 + R() * 40, '#1a0604'); } ground(150, '#4a1a10', '#1a0604', '#ff6a1a'); break;
  }
  return bgCache[kind] = c;
}

const Battle = {
  active: false,
  start(ids, opt = {}) {
    return new Promise(res => {
      const B = this;
      B.res = res; B.opt = opt; B.active = true;
      B.bgk = opt.bg || 'plains';
      B.H = { st: {}, buffs: {}, heat: 0, revived: false, defend: false, x: 520, y: 300, ox: 0, flash: 0, anim: 0 };
      const s = stats(); B.H.heat = clamp((s.p.heatStart || 0) + (opt.heat || 0), 0, 100);
      if (opt.blessing) { B.H.buffs.atk = { v: 0.2, t: 99 }; B.H.buffs.mag = { v: 0.2, t: 99 }; B.H.buffs.def = { v: 0.2, t: 99 }; B.H.buffs.res = { v: 0.2, t: 99 }; }
      const n = ids.length;
      const layouts = { 1: [[200, 300]], 2: [[130, 300], [290, 300]], 3: [[90, 310], [210, 285], [330, 310]] };
      B.E = ids.map((id, i) => {
        const d = ENEMIES[id];
        const lvBoost = 1;
        const spr = d.art ? monSprite(d.art, d.pal) : charMon(d.look);
        const scale = d.scale || (d.look ? 4 : 3);
        const [x, y] = d.boss && n === 1 ? [200, 320] : layouts[n][i];
        return { id, d, name: d.name + (n > 1 && ids.filter(q => q === id).length > 1 ? String.fromCharCode(65 + ids.slice(0, i).filter(q => q === id).length) : ''),
          hp: Math.round(d.hp * lvBoost), max: Math.round(d.hp * lvBoost), st: {}, buffs: {}, spr, scale, x, y, flash: 0, sh: 0, alpha: 1, dead: false, a: d.a, ph: 0, charge: null, pal: d.pal, bob: Math.random() * 6 };
      });
      B.msg = ''; B.ui = null; B.cmdIdx = 0; B.skIdx = 0; B.itIdx = 0; B.tIdx = 0; B.over = false; B.result = null;
      B.intro = 0; B.turn = 0;
      parts = []; floats = [];
      Game.push(BattleMode);
      Snd.music(opt.music || (ids.some(i => ENEMIES[i].final) ? 'final' : ids.some(i => ENEMIES[i].boss) ? 'boss' : 'battle'));
      B.run();
    });
  },
  st() { const s = stats(); const H = this.H; s.atk = Math.round(s.atk * this.bm(H, 'atk')); s.mag = Math.round(s.mag * this.bm(H, 'mag')); s.def = Math.round(s.def * this.bm(H, 'def')); s.res = Math.round(s.res * this.bm(H, 'res')); return s; },
  bm(u, k) { const b = u.buffs[k]; return b ? 1 + b.v : 1; },
  es(e, k) { return e.d[k] * this.bm(e, k); },
  alive() { return this.E.filter(e => !e.dead); },
  wait(s) { return wait(s); },
  async say(t, dur = 0.9) {
    this.msg = t; let el = 0;
    while (el < dur) { await frame(); el += 1 / 60; if (Input.held.ok && el > 0.15) el += 2 / 60; }
  },
  buff(u, k, v, t) { u.buffs[k] = { v, t: t + 1 }; Snd.sfx(v > 0 ? 'buff' : 'debuff'); const x = u === this.H ? this.H.x : u.x, y = u === this.H ? this.H.y - 100 : u.y - 90; floatText(x, y, `${STAT_KO[k]} ${v > 0 ? '▲' : '▼'}`, v > 0 ? '#9affa0' : '#ff9a9a', 18); },
  cleanse(u) { for (const k of ['poison', 'freeze', 'burn']) delete u.st[k]; },
  healHero(n) { const s = stats(); const v = Math.min(n, s.hp - P.hp); P.hp += v; floatText(this.H.x, this.H.y - 100, '+' + Math.max(0, v), '#7aff8a', 24); Snd.sfx('heal'); },
  addHeat(n) { const p = stats().p; this.H.heat = clamp(this.H.heat + n + (n > 0 ? (p.heatGain || 0) : 0), 0, 100); },
  ecenter(e) { const h = e.spr.n.height * e.scale; return [e.x, e.y - h / 2]; },
  // ----- hero hits enemy -----
  async hit(t, o) {
    if (t.dead) return 0;
    const s = this.st(), p = s.p;
    const kind = o.kind || 'mag';
    const pierce = o.pierceAll ? 1 : (p.pierce || 0);
    let av = kind === 'phys' ? s.atk : kind === 'hyb' ? (s.atk + s.mag) * 0.62 : s.mag;
    let dv = kind === 'phys' ? this.es(t, 'def') : kind === 'hyb' ? (this.es(t, 'def') + this.es(t, 'res')) / 2 : this.es(t, 'res');
    if (o.el === 'fire' || o.el === 'holy') dv *= (1 - pierce * 0.5);
    let dmg = av * o.p * 50 / (50 + dv);
    let mult = 1;
    if (o.el === 'fire') { let m = t.d.fire ?? 1; if (m < 1) m = m + (1 - m) * pierce; mult *= m; }
    if (o.el === 'holy') mult *= t.d.holy || ((t.d.fire || 1) >= 1.3 ? 1.3 : 1);
    if (t.st.burn && p.vsBurn) mult *= 1 + p.vsBurn;
    let crit = Math.random() < s.crit;
    if (crit) dmg *= s.critDmg;
    dmg = Math.max(1, Math.round(dmg * mult * rnd(0.92, 1.08)));
    t.hp -= dmg; t.flash = 0.25; t.sh = 0.3;
    Snd.sfx(crit ? 'crit' : 'hit'); if (crit) shake(6);
    const [cx, cy] = this.ecenter(t);
    floatText(cx + rnd(-10, 10), cy - 20, dmg, crit ? '#ffe066' : mult > 1.15 ? '#ffb02e' : mult < 0.8 ? '#b0b0c0' : '#ffffff', crit ? 30 : 26);
    if (crit) floatText(cx, cy - 50, '치명타!', '#ffe066', 18);
    else if (mult > 1.15) floatText(cx, cy - 50, '약점!', '#ffb02e', 18);
    else if (mult < 0.8) floatText(cx, cy - 50, '저항…', '#b0b0c0', 18);
    if (o.el === 'fire') {
      const ch = (p.burnCh || 0) + (o.burnBonus || 0);
      if (Math.random() < ch && t.hp > 0 && (t.d.fire ?? 1) > 0.5) { t.st.burn = { t: 3, v: Math.round(s.mag * 0.3 * (1 + (p.burnDmg || 0))) }; floatText(cx, cy + 10, '화상', '#ff7a1a', 18); }
      if (p.absorb) { const h = Math.round(dmg * p.absorb); if (h > 0) { const mh = stats().hp; P.hp = Math.min(mh, P.hp + h); floatText(this.H.x, this.H.y - 100, '+' + h, '#7aff8a', 18); } }
    }
    if (t.hp <= 0) await this.kill(t);
    else await this.wait(o.quick ? 0.12 : 0.35);
    await this.checkPhase(t);
    return dmg;
  },
  async hitAll(o) { const ts = this.alive(); for (const t of ts) { await this.hit(t, { ...o, quick: 1 }); } await this.wait(0.2); },
  async kill(t) {
    t.hp = 0; t.dead = true; Snd.sfx('die');
    const [cx, cy] = this.ecenter(t);
    emit(cx, cy, 30, { cols: t.d.boss ? FIRE : ['#ffffff', '#d0c8e0', '#8a80a0'], smax: 160, lmax: 0.8, grav: -20 });
    for (let i = 0; i < 20; i++) { t.alpha = 1 - i / 20; await frame(); }
  },
  async checkPhase(e) {
    if (e.dead || !e.d.phases) return;
    const ph = e.d.phases[e.ph];
    if (ph && e.hp / e.max <= ph.hp) {
      e.ph++; e.a = ph.a; if (ph.pal) { e.spr = monSprite(e.d.art, ph.pal); }
      flash('#ffffff', 0.6); shake(8); Snd.sfx('quake');
      await this.say(ph.say, 1.8);
    }
  },
  // ----- enemy hits hero -----
  async hurtHero(dmg, o = {}, src) {
    const H = this.H, p = stats().p;
    if (H.defend) dmg *= 0.5;
    dmg *= 1 - (p.dmgRed || 0);
    if (o.el === 'fire') dmg *= 0.5;
    dmg = Math.max(1, Math.round(dmg * rnd(0.9, 1.1)));
    P.hp = Math.max(0, P.hp - dmg); H.flash = 0.3; shake(o.big ? 12 : 5); Snd.sfx('hit');
    floatText(H.x, H.y - 90, dmg, '#ff6a6a', o.big ? 32 : 26);
    this.addHeat(8);
    if (o.st && Math.random() < (o.ch || 0)) {
      if (o.st === 'freeze' && p.freezeImm) floatText(H.x, H.y - 120, '빙결 무효', '#9ad8ff', 18);
      else if (o.st === 'freeze') { H.st.freeze = { t: 1 }; floatText(H.x, H.y - 120, '빙결!', '#9ad8ff', 20); Snd.sfx('ice'); }
      else if (o.st === 'poison') { H.st.poison = { t: 4 }; floatText(H.x, H.y - 120, '중독!', '#a0f060', 20); }
    }
    if (src && !src.dead && o.kind === 'phys' && P.hp > 0) {
      if (H.st.reflect) { const rd = Math.max(1, Math.round(dmg * H.st.reflect.v)); src.hp -= rd; const [cx, cy] = this.ecenter(src); floatText(cx, cy, rd, '#ffb02e', 20); emit(cx, cy, 10, { cols: FIRE }); if (src.hp <= 0) await this.kill(src); }
      if (p.counter && !src.dead && Math.random() < p.counter) { await this.say('반격의 불씨!', 0.5); await this.fx('slash', src, { fire: 1, fast: 1 }); await this.hit(src, { p: 0.9, el: 'fire', kind: 'hyb', quick: 1 }); }
    }
    await this.wait(0.3);
  },
  async enemyAct(e) {
    const s = this.st(), H = this.H;
    // DoT
    if (e.st.burn) {
      const b = e.st.burn; e.hp -= b.v; const [cx, cy] = this.ecenter(e);
      floatText(cx, cy, b.v, '#ff9a3a', 22); emit(cx, cy + 20, 12, { cols: FIRE, ry: 20 }); Snd.sfx('fire');
      if (--b.t <= 0) delete e.st.burn;
      if (e.hp <= 0) { await this.kill(e); return; }
      await this.wait(0.35);
      await this.checkPhase(e);
    }
    for (const k in e.buffs) if (--e.buffs[k].t <= 0) delete e.buffs[k];
    if (e.charge) {
      const c = e.charge; e.charge = null;
      await this.say(`${e.name}의 ${c.name}!`, 0.8);
      await this.efx(c.el === 'ice' ? 'ice' : 'big', e);
      const atk = c.kind === 'phys' ? this.es(e, 'atk') : this.es(e, 'mag');
      const df = c.kind === 'phys' ? s.def : s.res;
      await this.hurtHero(atk * c.p * 50 / (50 + df), { el: c.el, big: 1, kind: c.kind }, e);
      return;
    }
    // choose action
    let tot = e.a.reduce((a, b) => a + b[3], 0), r = Math.random() * tot, act = e.a[0];
    for (const a of e.a) { r -= a[3]; if (r <= 0) { act = a; break; } }
    const [name, kind, pw, , ex = {}] = act;
    if (kind === 'heal' && e.hp > e.max * 0.8) return this.enemyAct2(e, e.a.find(a => a[1] !== 'heal') || act);
    return this.enemyAct2(e, act);
  },
  async enemyAct2(e, act) {
    const s = this.st();
    const [name, kind, pw, , ex = {}] = act;
    e.lunge = 0.3;
    await this.say(`${e.name}의 ${name}!`, 0.6);
    switch (kind) {
      case 'phys': await this.efx(ex.el === 'ice' ? 'ice' : 'claw', e); await this.hurtHero(this.es(e, 'atk') * pw * 50 / (50 + s.def), { kind: 'phys', ...ex }, e); break;
      case 'mag': await this.efx(ex.el === 'ice' ? 'ice' : ex.el === 'fire' ? 'fireE' : ex.st === 'poison' ? 'poison' : 'beam', e); await this.hurtHero(this.es(e, 'mag') * pw * 50 / (50 + s.res), { kind: 'mag', ...ex }, e); break;
      case 'multi': for (let i = 0; i < ex.n; i++) { if (P.hp <= 0) break; const mg = ex.kind === 'mag'; await this.efx(mg ? 'ice' : 'claw', e, 1); await this.hurtHero((mg ? this.es(e, 'mag') : this.es(e, 'atk')) * pw * 50 / (50 + (mg ? s.res : s.def)), { kind: mg ? 'mag' : 'phys', el: ex.el }, e); } break;
      case 'buff': this.buff(e, ex.stat, ex.v, 3); await this.wait(0.5); break;
      case 'heal': { const h = Math.round(e.max * pw); e.hp = Math.min(e.max, e.hp + h); const [cx, cy] = this.ecenter(e); floatText(cx, cy, '+' + h, '#7aff8a'); emit(cx, cy, 16, { cols: POISON }); Snd.sfx('heal'); await this.wait(0.5); break; }
      case 'healally': { const al = this.alive().sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; const h = Math.round(al.max * pw); al.hp = Math.min(al.max, al.hp + h); const [cx, cy] = this.ecenter(al); floatText(cx, cy, '+' + h, '#7aff8a'); emit(cx, cy, 16, { cols: ICE }); Snd.sfx('heal'); await this.wait(0.5); break; }
      case 'drain': { await this.efx('claw', e); const before = P.hp; await this.hurtHero(this.es(e, 'atk') * pw * 50 / (50 + s.def), { kind: 'phys' }, e); const d = before - P.hp; e.hp = Math.min(e.max, e.hp + d); const [cx, cy] = this.ecenter(e); floatText(cx, cy, '+' + d, '#7aff8a', 18); break; }
      case 'mpdrain': { await this.efx('beam', e); await this.hurtHero(this.es(e, 'mag') * pw * 50 / (50 + s.res), { kind: 'mag', el: 'ice' }, e); const m = Math.min(P.mp, ri(4, 10)); P.mp -= m; floatText(this.H.x, this.H.y - 120, `MP -${m}`, '#8ab0ff', 18); break; }
      case 'heatdrain': { const v = Math.min(this.H.heat, 40); this.H.heat -= v; emit(this.H.x, this.H.y - 40, 20, { cols: ICE }); Snd.sfx('ice'); await this.say(`열기를 ${v} 빼앗겼다!`, 0.8); break; }
      case 'charge': e.charge = { name, p: pw, kind: ex.kind, el: ex.el }; emit(e.x, e.y - 60, 40, { cols: ex.el === 'ice' ? ICE : FIRE, smin: 60, smax: 160, grav: 0, lmax: 0.6 }); Snd.sfx('quake'); shake(4); await this.say(ex.msg, 1.6); break;
    }
  },
  // ----- FX -----
  async fx(name, tg, o = {}) {
    const H = this.H, hx = H.x - 30, hy = H.y - 60;
    H.anim = 0.4; Snd.sfx(name === 'slash' || name === 'dragon' ? 'slash' : 'fire');
    const tgs = Array.isArray(tg) ? tg : tg ? [tg] : [];
    const dur = o.fast ? 0.18 : 0.32;
    switch (name) {
      case 'bolt': { const [tx, ty] = this.ecenter(tgs[0]); for (let t = 0; t < 1; t += 1 / (60 * dur)) { const x = lerp(hx, tx, t), y = lerp(hy, ty, t) - Math.sin(t * Math.PI) * 30; emit(x, y, 4, { smin: 5, smax: 40, lmax: 0.4, size: 8 }); await frame(); } emit(tx, ty, 26, { smax: 160, lmax: 0.6 }); Snd.sfx('boom'); break; }
      case 'fireball': { const cx = tgs.reduce((a, e) => a + e.x, 0) / tgs.length, cy = 230; for (let t = 0; t < 1; t += 1 / 30) { const x = lerp(hx, cx, t), y = lerp(hy, cy, t) - Math.sin(t * Math.PI) * 80; emit(x, y, 10, { smin: 5, smax: 60, lmax: 0.5, size: 12, rx: 8, ry: 8 }); await frame(); } Snd.sfx('boom'); shake(8); flash('#ffb02e', 0.4); for (const e of tgs) { const [x, y] = this.ecenter(e); emit(x, y, 40, { smax: 220, lmax: 0.8, size: 10 }); } emit(cx, cy, 60, { smax: 260, lmax: 0.8, size: 10 }); await this.wait(0.2); break; }
      case 'pillar': { const e = tgs[0]; for (let i = 0; i < 30; i++) { emit(e.x + rnd(-20, 20), e.y, 8, { ang: -Math.PI / 2, spread: 0.15, smin: 200, smax: 420, lmax: 0.5, size: 10, grav: 0 }); if (i === 8) { Snd.sfx('boom'); shake(8); } await frame(); } break; }
      case 'meteor': { for (let k = 0; k < 5; k++) { const e = pick(tgs); const [tx, ty] = this.ecenter(e); const sx = tx + 160, sy = -40; for (let t = 0; t < 1; t += 1 / 14) { const x = lerp(sx, tx, t), y = lerp(sy, ty, t); emit(x, y, 6, { smin: 10, smax: 50, size: 14, lmax: 0.5 }); emit(x, y, 2, { cols: ['#6a5a5a', '#3a2a2a'], size: 10, smax: 20, lmax: 0.3 }); await frame(); } emit(tx, ty, 50, { smax: 280, size: 10 }); Snd.sfx('boom'); shake(10); flash('#ff7a1a', 0.3); } break; }
      case 'sunfall': { Snd.sfx('quake'); for (let i = 0; i < 50; i++) { this.sun = { r: i * 1.2, y: 60 }; emit(200 + rnd(-200, 200), rnd(0, 300), 2, { cols: HOLY, ang: -Math.PI / 2 + 0.6, spread: 0.1, smin: 60, smax: 140, grav: 0 }); await frame(); } for (let t = 0; t < 1; t += 1 / 18) { this.sun.y = lerp(60, 250, t); this.sun.r = 60 + t * 20; await frame(); } this.sun = null; Snd.sfx('bigboom'); flash('#ffffff', 1); shake(20); for (let i = 0; i < 6; i++) emit(200, 250, 60, { smax: 400, size: 14, lmax: 1.2, cols: [...HOLY, ...FIRE] }); await this.wait(0.5); break; }
      case 'wall': { for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 4; emit(H.x + Math.cos(a) * 50, H.y - 40 + Math.sin(a) * 20, 3, { ang: -Math.PI / 2, spread: 0.3, smin: 40, smax: 100, lmax: 0.5 }); await frame(); } break; }
      case 'heal': { Snd.sfx('heal'); for (let i = 0; i < 30; i++) { emit(H.x + rnd(-40, 40), H.y, 3, { cols: HOLY, ang: -Math.PI / 2, spread: 0.2, smin: 40, smax: 120, grav: 0, size: 6 }); await frame(); } break; }
      case 'holy': { const e = tgs[0]; for (let i = 0; i < 30; i++) { this.beam = { x: e.x, w: 20 + Math.sin(i / 30 * Math.PI) * 30, a: Math.sin(i / 30 * Math.PI) }; emit(e.x + rnd(-20, 20), rnd(0, e.y), 3, { cols: HOLY, grav: 0, smax: 30, size: 6 }); await frame(); } this.beam = null; Snd.sfx('boom'); break; }
      case 'phoenix': { flash('#fff8d0', 0.6); for (let i = 0; i < 60; i++) { const t = i / 60; const x = lerp(560, -40, t), y = 200 + Math.sin(t * 12) * 20; for (let w = -1; w <= 1; w += 2) emit(x, y + w * 30 * Math.abs(Math.sin(i * 0.4)), 3, { cols: [...HOLY, ...FIRE.slice(2)], smin: 10, smax: 80, size: 10, grav: -30 }); emit(x, y, 6, { cols: HOLY, size: 12, smax: 40 }); await frame(); } Snd.sfx('bigboom'); shake(12); break; }
      case 'slash': { const e = tgs[0]; H.ox = -(H.x - e.x - 80); await this.wait(o.fast ? 0.06 : 0.12); const [cx, cy] = this.ecenter(e); for (let i = 0; i < 10; i++) { const a = -0.8 + i * 0.16; emit(cx + Math.cos(a) * 40, cy + Math.sin(a) * 40, 3, { cols: o.fire ? FIRE : ['#ffffff', '#dfe6f2', '#a0a8b8'], smax: 40, lmax: 0.3, size: 6, grav: 0 }); } Snd.sfx('slash'); await this.wait(o.fast ? 0.06 : 0.12); H.ox = 0; break; }
      case 'breath': { for (let i = 0; i < 36; i++) { emit(hx, hy + 10, 8, { ang: Math.PI + rnd(-0.25, 0.25), spread: 0.15, smin: 250, smax: 500, lmax: 0.7, size: 12, grav: -10, drag: 0.98 }); await frame(); } Snd.sfx('boom'); shake(8); break; }
      case 'dragon': { const e = tgs[0]; const [cx, cy] = this.ecenter(e); flash('#ff3a1a', 0.5); for (let k = 0; k < 4; k++) { H.ox = -(H.x - e.x - 70); for (let i = 0; i < 12; i++) emit(cx + rnd(-50, 50), cy + rnd(-50, 50), 2, { cols: FIRE, smax: 200, size: 8 }); Snd.sfx('slash'); await this.wait(0.08); } emit(cx, cy, 120, { smax: 400, size: 14, lmax: 1 }); Snd.sfx('bigboom'); shake(18); H.ox = 0; await this.wait(0.3); break; }
    }
  },
  async efx(name, e, quick) {
    const H = this.H;
    switch (name) {
      case 'claw': for (let i = 0; i < 6; i++) { emit(H.x + rnd(-20, 20), H.y - 50 + rnd(-30, 30), 3, { cols: ['#ffffff', '#ffd0d0', '#a08080'], smax: 60, lmax: 0.25, grav: 0, size: 6 }); await frame(); } break;
      case 'ice': { Snd.sfx('ice'); const [sx, sy] = this.ecenter(e); for (let t = 0; t < 1; t += quick ? 0.2 : 0.08) { emit(lerp(sx, H.x, t), lerp(sy, H.y - 50, t), 4, { cols: ICE, smax: 40, lmax: 0.4, grav: 0, size: 6 }); await frame(); } emit(H.x, H.y - 50, 20, { cols: ICE, smax: 140 }); break; }
      case 'fireE': { Snd.sfx('fire'); const [sx, sy] = this.ecenter(e); for (let t = 0; t < 1; t += 0.08) { emit(lerp(sx, H.x, t), lerp(sy, H.y - 50, t), 4, { cols: FIRE, smax: 40, lmax: 0.4, size: 8 }); await frame(); } break; }
      case 'poison': { const [sx, sy] = this.ecenter(e); for (let t = 0; t < 1; t += 0.08) { emit(lerp(sx, H.x, t), lerp(sy, H.y - 50, t), 3, { cols: POISON, smax: 40, lmax: 0.5, grav: 20, size: 6 }); await frame(); } break; }
      case 'beam': { const [sx, sy] = this.ecenter(e); Snd.sfx('ice'); for (let t = 0; t < 1; t += 0.1) { emit(lerp(sx, H.x, t), lerp(sy, H.y - 50, t), 5, { cols: ['#ffffff', '#c8b0ff', '#8a6ae8'], smax: 20, lmax: 0.3, grav: 0, size: 6 }); await frame(); } break; }
      case 'big': { flash('#ffffff', 0.7); for (let i = 0; i < 20; i++) { emit(H.x + rnd(-60, 60), H.y - rnd(0, 100), 4, { cols: ['#ffffff', '#c8c8c8', '#8a8a8a'], smax: 200, size: 10 }); await frame(); } break; }
    }
  },
  // ----- UI menus -----
  menu(kind) { return new Promise(r => { this.ui = { kind, r }; }); },
  pickTarget() { const al = this.alive(); if (al.length === 1) return Promise.resolve(al[0]); this.tIdx = clamp(this.tIdx, 0, al.length - 1); return new Promise(r => { this.ui = { kind: 'target', r }; }); },
  skillList() { return activeSkills(); },
  itemList() { return Object.keys(P.inv).filter(k => P.inv[k] > 0 && ITEMS[k] && ITEMS[k].bt); },
  async heroTurn() {
    while (true) {
      this.msg = '';
      const c = await this.menu('cmd');
      if (c === 0) { const t = await this.pickTarget(); if (!t) continue; return { type: 'atk', t }; }
      if (c === 1) { const id = await this.menu('skill'); if (id == null) continue; const sd = SKILLS[id]; let t = null; if (sd.tgt === 'one') { t = await this.pickTarget(); if (!t) continue; } return { type: 'skill', id, t }; }
      if (c === 2) { const id = await this.menu('item'); if (id == null) continue; return { type: 'item', id }; }
      if (c === 3) return { type: 'def' };
      if (c === 4) return { type: 'run' };
    }
  },
  skillUsable(id) { const s = SKILLS[id], r = skillRank(id); if (P.mp < s.mp(r)) return false; if (s.ult && this.H.heat < 100) return false; return true; },
  async heroAct() {
    const H = this.H, s = stats(), p = s.p;
    // start-of-turn effects
    H.defend = false;
    for (const k in H.buffs) if (--H.buffs[k].t <= 0) delete H.buffs[k];
    if (H.st.reflect && --H.st.reflect.t <= 0) delete H.st.reflect;
    if (p.mpRegen) P.mp = Math.min(s.mp, P.mp + p.mpRegen);
    let regen = (p.regenPct || 0) + (H.st.regen ? H.st.regen.v : 0);
    if (regen) { const v = Math.round(s.hp * regen); if (P.hp < s.hp) { P.hp = Math.min(s.hp, P.hp + v); floatText(H.x, H.y - 100, '+' + v, '#7aff8a', 18); } }
    if (H.st.regen && --H.st.regen.t <= 0) delete H.st.regen;
    if (H.st.poison) { const v = Math.max(1, Math.round(s.hp * 0.06)); P.hp = Math.max(1, P.hp - v); floatText(H.x, H.y - 100, v, '#a0f060', 20); emit(H.x, H.y - 40, 10, { cols: POISON }); await this.say('독이 몸을 갉아먹는다…', 0.6); if (--H.st.poison.t <= 0) delete H.st.poison; }
    if (H.st.freeze) { delete H.st.freeze; emit(H.x, H.y - 40, 20, { cols: ICE }); await this.say(`${P.name}은(는) 얼어붙어 움직일 수 없다!`, 1); return; }
    const a = await this.heroTurn();
    this.ui = null;
    if (a.type === 'atk') {
      await this.say(`${P.name}의 공격!`, 0.4);
      await this.fx('slash', a.t, { fire: P.eq.wpn && P.eq.wpn.startsWith('sword') && CLASSES[P.cls].branch === 'C' });
      await this.hit(a.t, { p: 1, el: 'none', kind: 'phys' });
      this.addHeat(5);
    } else if (a.type === 'skill') {
      const sd = SKILLS[a.id], r = skillRank(a.id);
      P.mp -= sd.mp(r);
      if (sd.ult) this.H.heat = 0;
      await this.say(`${P.name}의 ${sd.name}!`, 0.5);
      let t = a.t; if (t && t.dead) t = this.alive()[0];
      await sd.run(this, r, t);
      if (!sd.ult) this.addHeat(sd.heat || 0);
    } else if (a.type === 'item') {
      const it = ITEMS[a.id]; P.inv[a.id]--;
      await this.say(`${P.name}은(는) ${it.name}을(를) 사용했다.`, 0.5);
      if (it.kind === 'heal') { await this.fx('heal'); this.healHero(it.v); }
      if (it.kind === 'mp') { const v = Math.min(it.v, s.mp - P.mp); P.mp += v; floatText(H.x, H.y - 100, 'MP +' + v, '#8ab0ff', 22); Snd.sfx('heal'); }
      if (it.kind === 'full') { P.hp = s.hp; P.mp = s.mp; await this.fx('heal'); }
      if (it.kind === 'cure') { this.cleanse(H); Snd.sfx('heal'); floatText(H.x, H.y - 100, '회복!', '#7aff8a', 22); }
      if (it.kind === 'bomb') { await this.fx('fireball', this.alive()); for (const e of this.alive()) { e.hp -= it.v; const [cx, cy] = this.ecenter(e); floatText(cx, cy - 20, it.v, '#ffb02e', 26); e.flash = 0.25; if (e.hp <= 0) await this.kill(e); else await this.checkPhase(e); } }
      if (it.kind === 'heat') { this.addHeat(it.v); Snd.sfx('buff'); emit(H.x, H.y - 40, 30, { cols: FIRE }); }
      await this.wait(0.3);
    } else if (a.type === 'def') {
      H.defend = true; this.addHeat(10); await this.say(`${P.name}은(는) 몸을 웅크리고 열기를 모은다.`, 0.7);
    } else if (a.type === 'run') {
      if (this.opt.noRun || this.E.some(e => e.d.boss)) { await this.say('도망칠 수 없다!', 0.8); return; }
      const es = this.alive().reduce((a, e) => a + e.d.spd, 0) / this.alive().length;
      if (Math.random() < 0.55 + (s.spd - es) * 0.03) { Snd.sfx('run'); await this.say('무사히 도망쳤다!', 0.7); this.result = 'run'; return; }
      await this.say('도망칠 수 없었다!', 0.7);
    }
  },
  async run() {
    const B = this;
    for (let i = 0; i < 20; i++) { B.intro = i / 20; await frame(); }
    B.intro = 1;
    const names = [...new Set(B.E.map(e => e.d.name))];
    await B.say(B.E.length > 1 ? `${names.join(', ')} 무리가 나타났다!` : `${B.E[0].d.name}이(가) 나타났다!`, 0.9);
    while (true) {
      B.turn++;
      const s = stats();
      const actors = [{ h: 1, sp: s.spd * B.bm(B.H, 'spd') * rnd(0.85, 1.15) }, ...B.alive().map(e => ({ e, sp: e.d.spd * rnd(0.85, 1.15) }))].sort((a, b) => b.sp - a.sp);
      for (const ac of actors) {
        if (ac.h) await B.heroAct();
        else if (!ac.e.dead) await B.enemyAct(ac.e);
        if (B.result === 'run') return B.end('run');
        if (!B.alive().length) return B.win();
        if (P.hp <= 0) {
          const p = stats().p;
          if (p.revive && !B.H.revived) {
            B.H.revived = true; await B.say('불사조의 깃털이 타오른다…!', 0.8); await B.fx('heal');
            P.hp = Math.round(stats().hp * p.revive); flash('#ffe890', 0.7); await B.say(`${P.name}이(가) 불꽃 속에서 다시 일어섰다!`, 1);
          } else return B.lose();
        }
      }
    }
  },
  async win() {
    const B = this;
    await B.wait(0.3);
    Snd.music('victory');
    let exp = 0, gold = 0; const drops = [];
    for (const e of B.E) { exp += e.d.exp; gold += e.d.gold; P.kills[e.id] = (P.kills[e.id] || 0) + 1; for (const [it, ch] of (e.d.drop || [])) if (Math.random() < ch) drops.push(it); }
    B.msg = '';
    B.victory = { exp, gold, drops };
    P.gold += gold;
    await B.say(`승리! 경험치 ${exp}, ${gold} 골드를 얻었다.`, 1.4);
    for (const d of drops) { addItem(d); Snd.sfx('item'); await B.say(`${itemName(d)}을(를) 얻었다!`, 1.0); }
    const ups = gainExp(exp);
    for (const u of ups) {
      Snd.sfx('lvl'); flash('#ffe066', 0.4); emit(B.H.x, B.H.y - 40, 40, { cols: HOLY, smax: 160 });
      B.lvup = u;
      await B.say(`레벨 업! ${P.name}은(는) Lv ${u.lv}이 되었다! (스킬 포인트 +1)`, 2.2);
      B.lvup = null;
    }
    await B.waitOk();
    B.end('win');
  },
  async waitOk() { this.needOk = true; while (!pr('ok') && !pr('cancel')) await frame(); this.needOk = false; },
  async lose() {
    const B = this;
    Snd.music('gameover');
    await B.say(`${P.name}의 불꽃이 꺼져 간다…`, 2);
    B.end('lose');
  },
  end(r) {
    this.active = false; this.sun = null; this.beam = null;
    parts = []; floats = [];
    Game.pop(BattleMode);
    // clear temp
    this.res(r);
  },
};

const BattleMode = {
  opaque: true,
  update(dt) {
    const B = Battle;
    for (const e of B.E) { e.flash = Math.max(0, e.flash - dt); e.sh = Math.max(0, e.sh - dt); e.bob += dt; if (e.lunge) e.lunge = Math.max(0, e.lunge - dt); }
    B.H.flash = Math.max(0, B.H.flash - dt); B.H.anim = Math.max(0, B.H.anim - dt);
    const ui = B.ui; if (!ui) return;
    if (ui.kind === 'cmd') {
      if (nav('up')) { B.cmdIdx = (B.cmdIdx + 4) % 5; Snd.sfx('cur'); }
      if (nav('down')) { B.cmdIdx = (B.cmdIdx + 1) % 5; Snd.sfx('cur'); }
      if (pr('ok')) {
        if (B.cmdIdx === 1 && !B.skillList().length) { Snd.sfx('bad'); return; }
        if (B.cmdIdx === 2 && !B.itemList().length) { Snd.sfx('bad'); B.msg = '사용할 수 있는 아이템이 없다.'; return; }
        Snd.sfx('ok'); B.ui = null; ui.r(B.cmdIdx);
      }
    } else if (ui.kind === 'skill' || ui.kind === 'item') {
      const list = ui.kind === 'skill' ? B.skillList() : B.itemList();
      const k = ui.kind === 'skill' ? 'skIdx' : 'itIdx';
      B[k] = clamp(B[k], 0, list.length - 1);
      if (nav('up')) { B[k] = (B[k] + list.length - 1) % list.length; Snd.sfx('cur'); }
      if (nav('down')) { B[k] = (B[k] + 1) % list.length; Snd.sfx('cur'); }
      if (pr('cancel')) { Snd.sfx('cancel'); B.ui = null; ui.r(null); }
      else if (pr('ok')) {
        const id = list[B[k]];
        if (ui.kind === 'skill' && !B.skillUsable(id)) { Snd.sfx('bad'); return; }
        Snd.sfx('ok'); B.ui = null; ui.r(id);
      }
    } else if (ui.kind === 'target') {
      const al = B.alive();
      if (nav('left') || nav('up')) { B.tIdx = (B.tIdx + al.length - 1) % al.length; Snd.sfx('cur'); }
      if (nav('right') || nav('down')) { B.tIdx = (B.tIdx + 1) % al.length; Snd.sfx('cur'); }
      if (pr('cancel')) { Snd.sfx('cancel'); B.ui = null; ui.r(null); }
      else if (pr('ok')) { Snd.sfx('ok'); B.ui = null; ui.r(al[B.tIdx]); }
    }
  },
  draw() {
    const B = Battle;
    const sx = FX.shake ? rnd(-FX.shake, FX.shake) : 0, sy = FX.shake ? rnd(-FX.shake, FX.shake) : 0;
    ctx.save(); ctx.translate(Math.round(sx), Math.round(sy));
    ctx.drawImage(battleBg(B.bgk), 0, 0, W, H);
    if (B.bgk === 'snow' || B.bgk === 'throne' || B.bgk === 'final') { ctx.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 40; i++) { const x = (i * 97 + gameTime * (20 + i % 5 * 8)) % W, y = (i * 53 + gameTime * (30 + i % 7 * 6)) % 340; ctx.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, 2, 2); } }
    if (B.bgk === 'final') { for (let i = 0; i < 6; i++) { ctx.strokeStyle = `rgba(120,180,255,${0.15 + 0.05 * Math.sin(gameTime + i)})`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(200, 220, 60 + i * 40 + Math.sin(gameTime * 2 + i) * 8, 0, Math.PI * 2); ctx.stroke(); } }
    if (B.sun) { const g = ctx.createRadialGradient(200, B.sun.y, 0, 200, B.sun.y, B.sun.r * 1.8); g.addColorStop(0, '#ffffff'); g.addColorStop(0.4, '#fff070'); g.addColorStop(0.7, 'rgba(255,140,30,0.7)'); g.addColorStop(1, 'rgba(255,80,20,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    if (B.beam) { ctx.fillStyle = `rgba(255,250,200,${0.7 * B.beam.a})`; ctx.fillRect(B.beam.x - B.beam.w / 2, 0, B.beam.w, 340); ctx.fillStyle = `rgba(255,255,255,${B.beam.a})`; ctx.fillRect(B.beam.x - B.beam.w / 6, 0, B.beam.w / 3, 340); }
    // enemies
    for (const e of B.E) {
      if (e.dead && e.alpha <= 0) continue;
      const w = e.spr.n.width * e.scale, h = e.spr.n.height * e.scale;
      const bob = e.d.boss ? Math.round(Math.sin(e.bob * 2) * 2) * 2 : Math.round(Math.sin(e.bob * 3) * 1) * 2;
      const shx = e.sh > 0 ? Math.round(Math.sin(e.sh * 60) * 4) : 0;
      const lx = e.lunge ? Math.sin(e.lunge / 0.3 * Math.PI) * 24 : 0;
      const x = Math.round((e.x - w / 2 + shx + lx) / 2) * 2, y = Math.round((e.y - h + bob) / 2) * 2;
      ctx.globalAlpha = e.alpha * B.intro;
      ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(e.x, e.y, w * 0.4, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.drawImage(e.flash > 0 && Math.floor(e.flash * 30) % 2 ? e.spr.w : e.spr.n, x, y, w, h);
      if (e.st.burn) { emit(e.x + rnd(-w / 3, w / 3), e.y - rnd(0, h * 0.6), 1, { smin: 10, smax: 30, lmax: 0.5, size: 6 }); }
      if (e.charge) { ctx.globalAlpha = 0.3 + 0.2 * Math.sin(gameTime * 10); ctx.drawImage(e.spr.w, x, y, w, h); }
      ctx.globalAlpha = 1;
      if (!e.dead) {
        const bw = Math.min(120, Math.max(60, w * 0.7));
        bar(e.x - bw / 2, e.y + 10, bw, 6, e.hp, e.max, e.d.boss ? '#ff5a3a' : '#f04a4a');
        if (e.d.boss) txt(e.name, e.x, e.y + 22, '#ffd0a0', 16, 'center');
        let ix = e.x - bw / 2; if (e.st.burn) { ctx.drawImage(icon('ball', '#ff7a1a'), ix, e.y + 20, 16, 16); ix += 18; }
        for (const k in e.buffs) { ctx.drawImage(icon('up', e.buffs[k].v > 0 ? '#9affa0' : '#ff9a9a'), ix, e.y + 20, 16, 16); ix += 18; }
      }
    }
    // hero
    const Hh = B.H;
    const hs = charSprite(heroLook(), 1, Hh.anim > 0 ? 1 : 0);
    const hb = Math.round(Math.sin(gameTime * 3) * 1) * 2;
    const hx = Math.round((Hh.x + Hh.ox - 36) / 2) * 2, hy = Hh.y - 88 + hb;
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(Hh.x + Hh.ox, Hh.y, 30, 7, 0, 0, Math.PI * 2); ctx.fill();
    if (Hh.flash > 0 && Math.floor(Hh.flash * 30) % 2) ctx.globalAlpha = 0.4;
    ctx.drawImage(hs, hx, hy, 72, 88);
    ctx.globalAlpha = 1;
    if (Hh.st.freeze) { ctx.fillStyle = 'rgba(140,210,255,0.45)'; ctx.fillRect(hx, hy, 72, 88); }
    if (Hh.st.reflect && Math.random() < 0.4) emit(Hh.x + rnd(-36, 36), Hh.y - rnd(0, 80), 1, { smin: 10, smax: 40, lmax: 0.4, size: 4 });
    if (Hh.heat >= 100 && Math.random() < 0.5) emit(Hh.x + rnd(-30, 30), Hh.y - rnd(0, 20), 1, { ang: -Math.PI / 2, spread: 0.2, smin: 40, smax: 90, lmax: 0.6, size: 6 });
    if (P.flags.ember1) { const f = Math.floor(gameTime * 6) % 4; ctx.drawImage(igniSprite(f, P.flags.ember3 ? 3 : P.flags.ember2 ? 2 : 1), Hh.x + 30, Hh.y - 120 + Math.sin(gameTime * 3) * 6, 28, 32); }
    partsDraw(0);
    floatsDraw();
    ctx.restore();
    // top message
    if (B.msg) { win(10, 8, W - 20, 52); txt(B.msg, 28, 22, '#fff', 20); }
    // bottom UI
    this.drawUI();
    if (B.intro < 1) { ctx.fillStyle = '#000'; const k = 1 - B.intro; for (let y = 0; y < H; y += 16) ctx.fillRect(0, y, W, 16 * k); }
  },
  drawUI() {
    const B = Battle, s = stats(), H = B.H;
    win(220, 352, 410, 120);
    txt(`${P.name}`, 240, 366, '#ffe0a0', 20); txt(`Lv ${P.lv} ${CLASSES[P.cls].name}`, 310, 368, '#c8b8d8', 16);
    const st = []; if (H.st.poison) st.push(['독', '#a0f060']); if (H.st.freeze) st.push(['빙결', '#9ad8ff']); if (H.st.regen) st.push(['재생', '#7aff8a']); if (H.st.reflect) st.push(['장막', '#ffb02e']); if (H.defend) st.push(['방어', '#d0d0e0']);
    for (const k in H.buffs) st.push([STAT_KO[k] + '▲', '#9affa0']);
    st.slice(0, 4).forEach((q, i) => txt(q[0], 616 - i * 52, 368, q[1], 16, 'right'));
    txt('HP', 240, 396, '#ff9a9a', 16); bar(270, 398, 200, 12, P.hp, s.hp, P.hp < s.hp * 0.25 ? '#ff4040' : '#e8504a'); txt(`${P.hp}/${s.hp}`, 612, 394, '#fff', 18, 'right');
    txt('MP', 240, 420, '#9ab8ff', 16); bar(270, 422, 200, 12, P.mp, s.mp, '#4a8af0'); txt(`${P.mp}/${s.mp}`, 612, 418, '#fff', 18, 'right');
    txt('열기', 232, 444, '#ffb02e', 16); bar(270, 446, 200, 12, H.heat, 100, H.heat >= 100 ? (Math.floor(gameTime * 6) % 2 ? '#fff070' : '#ff8a1a') : '#ff7a1a'); txt(H.heat >= 100 ? '최대!' : `${H.heat}`, 612, 442, H.heat >= 100 ? '#fff070' : '#fff', 18, 'right');
    const ui = B.ui;
    win(10, 352, 204, 120);
    const cmds = ['공격', '스킬', '아이템', '방어', '도망'];
    cmds.forEach((c, i) => { const y = 362 + i * 21; const dis = (i === 1 && !B.skillList().length) || (i === 4 && B.E.some(e => e.d.boss)); txt(c, 60, y, dis ? '#6a5a70' : (B.cmdIdx === i && ui ? '#ffe066' : '#fff'), 18); });
    if (ui && (ui.kind === 'cmd')) cursorArrow(30, 364 + B.cmdIdx * 21);
    if (ui && ui.kind === 'target') { const al = B.alive(); const e = al[B.tIdx]; if (e) { const h = e.spr.n.height * e.scale; const y = e.y - h - 30 + Math.sin(gameTime * 8) * 4; ctx.fillStyle = '#ffe066'; for (let i = 0; i < 6; i++) ctx.fillRect(e.x - 12 + i * 2, y + i * 2, 24 - i * 4, 2); txt(e.name, e.x, y - 26, '#fff', 18, 'center'); } }
    if (ui && (ui.kind === 'skill' || ui.kind === 'item')) {
      const isS = ui.kind === 'skill';
      const list = isS ? B.skillList() : B.itemList(); const idx = isS ? B.skIdx : B.itIdx;
      const rows = 7, top = Math.max(0, Math.min(idx - 3, list.length - rows));
      win(220, 70, 410, 280);
      txt(isS ? '스킬' : '아이템', 240, 82, '#ffb02e', 18);
      list.slice(top, top + rows).forEach((id, j) => {
        const i = top + j, y = 110 + j * 26;
        if (isS) {
          const sd = SKILLS[id], r = skillRank(id), ok = B.skillUsable(id);
          ctx.drawImage(icon(sd.icon, sd.col), 256, y + 2, 16, 16);
          txt(`${sd.name}`, 280, y, ok ? (i === idx ? '#ffe066' : '#fff') : '#6a5a70', 18);
          txt(sd.ult ? `열기100 MP${sd.mp(r)}` : `Lv${r}  MP ${sd.mp(r)}`, 612, y + 2, ok ? '#9ab8ff' : '#6a5a70', 16, 'right');
        } else {
          txt(ITEMS[id].name, 260, y, i === idx ? '#ffe066' : '#fff', 18);
          txt(`×${P.inv[id]}`, 612, y, '#c8b8d8', 18, 'right');
        }
      });
      if (list.length > rows) { txt(`${idx + 1}/${list.length}`, 612, 82, '#8a7a9a', 14, 'right'); }
      cursorArrow(232, 112 + (idx - top) * 26);
      const id = list[idx];
      const d = isS ? SKILLS[id].desc(skillRank(id)) : ITEMS[id].desc;
      const lines = wrap(d, 370, 16);
      lines.slice(0, 2).forEach((l, i) => txt(l, 240, 296 + i * 20, '#d8c8e8', 16));
    }
    if (B.needOk) { txt('▼', 610, 36 + Math.round(Math.sin(gameTime * 6) * 2), '#ffe066', 16); }
  }
};
