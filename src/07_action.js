// ===================== ACTION: physics, hero, combat, monsters, bosses =====================
const GRAV = 1700, JUMP_V = 700, MAXFALL = 820;
const solidC = c => c === '#' || c === 'I';
function solidT(tx, ty) { return solidC(World.tileAt(tx, ty)); }
function platT(tx, ty) { const c = World.tileAt(tx, ty); return c === '=' || (c === 'H' && World.tileAt(tx, ty - 1) !== 'H'); }
const approach = (v, t, a) => v < t ? Math.min(t, v + a) : Math.max(t, v - a);
const ov = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const cbox = o => ({ x: o.x - o.w / 2, y: o.y - o.h / 2, w: o.w, h: o.h });
function physStep(b, dt) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b.vx), Math.abs(b.vy)) * dt / 10));
  const sd = dt / n; b.onGround = false; b.hitWall = 0;
  for (let i = 0; i < n; i++) { stepX(b, b.vx * sd); stepY(b, b.vy * sd); }
}
function stepX(b, dx) {
  if (!dx) return;
  b.x += dx;
  const y0 = Math.floor((b.y + 2) / TS), y1 = Math.floor((b.y + b.h - 2) / TS);
  if (!b.ghost) {
    if (dx > 0) { const tx = Math.floor((b.x + b.w) / TS); for (let ty = y0; ty <= y1; ty++) if (solidT(tx, ty)) { b.x = tx * TS - b.w - 0.01; b.hitWall = 1; b.vx = 0; break; } }
    else { const tx = Math.floor(b.x / TS); for (let ty = y0; ty <= y1; ty++) if (solidT(tx, ty)) { b.x = (tx + 1) * TS + 0.01; b.hitWall = -1; b.vx = 0; break; } }
  }
  const [L, R] = World.bounds(b);
  if (b.x < L) { b.x = L; b.hitWall = -1; b.vx = 0; } else if (b.x + b.w > R) { b.x = R - b.w; b.hitWall = 1; b.vx = 0; }
}
function stepY(b, dy) {
  if (!dy) return;
  if (b.ghost) { b.y += dy; return; }
  const ob = b.y + b.h; b.y += dy;
  const x0 = Math.floor((b.x + 2) / TS), x1 = Math.floor((b.x + b.w - 2) / TS);
  if (dy > 0) {
    const ty = Math.floor((b.y + b.h) / TS);
    for (let tx = x0; tx <= x1; tx++) if (solidT(tx, ty) || (!b.drop && !b.climb && ob <= ty * TS + 1 && platT(tx, ty))) { b.y = ty * TS - b.h; b.vy = 0; b.onGround = true; return; }
  } else {
    const ty = Math.floor(b.y / TS);
    for (let tx = x0; tx <= x1; tx++) if (solidT(tx, ty)) { b.y = (ty + 1) * TS + 0.01; b.vy = 0; return; }
  }
}
function groundAhead(b, dir) { const tx = Math.floor((dir > 0 ? b.x + b.w + 2 : b.x - 2) / TS), ty = Math.floor((b.y + b.h + 4) / TS); return solidT(tx, ty) || platT(tx, ty); }
function floorY(x, y) { const tx = Math.floor(x / TS); for (let ty = Math.max(0, Math.floor(y / TS)); ty < World.h + 2; ty++) if (solidT(tx, ty) || platT(tx, ty)) return ty * TS; return World.h * TS; }

// floating world text
function floatW(x, y, text, col, size = 20, big) { const f = { x, y, text: String(text), col, size, t: 0, w: 1, big }; floats.push(f); if (floats.length > 48) floats.shift(); return f; }

// ---------- Hero ----------
// ---------- 불씨 구르기 (dodge roll) ----------
// Shift / V (pad: stick click, touch: 구르기). ~3 tiles, invulnerable for the first 0.22 s, 0.7 s between rolls, once per air time.
// A hit that lands inside the invulnerable window is a perfect dodge: brief slow-mo and 「잔불」 — the next basic attack within 3 s hits ×1.5 and pierces.
// 2026-12-20 사용자: "마법사인데 이동이 답답하다" → 구르기를 불꽃 질주로(약 3칸 → 약 4.5칸, 무적·쿨은 그대로)
const ROLL = { dur: 0.3, sp: 640, inv: 0.22, cd: 0.42 };
const dashCols = () => isKael() ? ['#fffaf0', '#c4e8ff', '#82b6e2', '#4a7eb6'] : ['#ffe070', '#ffa630', '#ef6a3a', '#c63a34'];
function startRoll(h, ax) {
  h.roll = { t: 0, dir: ax || h.face, perfect: false }; h.face = h.roll.dir; h.vx = h.roll.dir * ROLL.sp; h.castT = 0;
  if (!h.onGround) { h.airRolled = true; h.vy = Math.min(h.vy, 0) * 0.3; }
  h.sqx = 1.18; h.sqy = 0.84; Snd.sfx('dash'); h.combatT = Math.min(h.combatT, 5);
  for (const dir of [-1, 1]) emit(heroCX() - h.roll.dir * 6, h.y + h.h - 2, 4, { cols: dashCols(), ang: dir < 0 ? Math.PI : 0, spread: 0.3, smin: 30, smax: 90, grav: -20, size: 4, lmax: 0.3, layer: 1 });
}
function perfectDodge(h) {
  const R = h.roll; if (!R || R.perfect) return; R.perfect = true;
  h.buffs.ember = { t: 3 }; slowMo(0.14, 0.35, 1); Snd.sfx('crit');
  floatW(heroCX(), h.y - 20, '잔불!', '#ffa630', 20, 1);
  emit(heroCX(), h.y + 32, 14, { cols: ['#fffaf0', '#ffa630', '#ef6a3a'], smin: 60, smax: 200, size: 4, lmax: 0.35, grav: 0, layer: 1 });
}
function makeHero(x, y) { return { x, y, w: 22, h: 64, vx: 0, vy: 0, face: 1, onGround: false, climb: false, inv: 0, cd: {}, castT: 0, kb: 0, drop: 0, coyote: 0, jumpBuf: 0, anim: 0, buffs: {}, st: {}, regenT: 0, safe: [x, y], heat: 0, combatT: 9, dash: null, auto: null, dead: false, featherT: 0, atkLock: true, poseT: 0 }; }
const heroCX = () => World.hero.x + World.hero.w / 2;
function heroUpdate(h, dt, control) {
  const s = stats(), p = s.p;
  if (h.dead) h.deadT = (h.deadT || 0) + dt;
  h.turnT = Math.max(0, (h.turnT || 0) - dt); h.landT = Math.max(0, (h.landT || 0) - dt); h.launchT = Math.max(0, (h.launchT || 0) - dt);
  h.anim += dt; h.inv = Math.max(0, h.inv - dt); h.hurtT = Math.max(0, (h.hurtT || 0) - dt); h.castT = Math.max(0, h.castT - dt); h.kb = Math.max(0, h.kb - dt); h.drop = Math.max(0, h.drop - dt); h.featherT = Math.max(0, h.featherT - dt); h.poseT = Math.max(0, h.poseT - dt);
  const cdk = h.buffs.rush ? 2 : 1; // 홍염 폭주: other cooldowns run at double speed
  for (const k in h.cd) h.cd[k] = Math.max(0, h.cd[k] - dt * (k === 'w_rush' ? 1 : cdk));
  for (const k in h.buffs) { const b = h.buffs[k]; b.t -= dt; if (b.tick) b.tick(b, dt); if (b.t <= 0) delete h.buffs[k]; }
  if (h.st.poison) { const q = h.st.poison; q.t -= dt; q.k += dt; if (q.k >= 1) { q.k = 0; const d = Math.max(1, Math.round(s.hp * 0.02)); if (P.hp > 1) { P.hp = Math.max(1, P.hp - d); floatW(heroCX(), h.y - 6, d, '#b0f060', 16); } } if (q.t <= 0) delete h.st.poison; }
  if (h.st.slow) { h.st.slow -= dt; if (Math.random() < 0.2) emit(heroCX() + rnd(-8, 8), h.y + rnd(0, 40), 1, { cols: ICE, smin: 5, smax: 20, grav: 30, size: 4, layer: 1 }); if (h.st.slow <= 0) delete h.st.slow; }
  h.regenT += dt;
  if (h.regenT >= 2) {
    h.regenT = 0;
    P.mp = Math.min(s.mp, P.mp + 1 + (p.mpRegen || 0) + Math.floor(s.mp * 0.02));
    let hr = (p.regenPct || 0) * s.hp + (World.m.safe ? s.hp * 0.05 : 0) + (h.combatT > 8 ? s.hp * 0.02 : 0);
    if (hr > 0 && P.hp > 0) P.hp = Math.min(s.hp, P.hp + Math.max(1, Math.round(hr)));
  }
  h.combatT += dt; if (h.combatT > 8) h.heat = Math.max(0, h.heat - dt * 3);
  let ax = 0, up = false, down = false;
  if (control) { ax = (Input.held.right ? 1 : 0) - (Input.held.left ? 1 : 0); up = !!Input.held.up; down = !!Input.held.down; }
  if (h.auto) { const d = h.auto.tx - heroCX(); if (Math.abs(d) < 3) { h.vx = 0; const r = h.auto.r; h.auto = null; if (h.autoFace) { h.face = h.autoFace; h.autoFace = 0; } r(); } else ax = Math.sign(d); }
  const spd = (h.auto ? h.auto.sp : 185 + s.spd * 1.2) * (h.st.slow ? 0.55 : 1);
  // dash (sword dance)
  if (h.dash) {
    const D = h.dash; D.t += dt; D.gt = (D.gt || 0) - dt; if (D.gt <= 0) { D.gt = 0.035; heroGhost('#ffe070', 0.22); } h.vx = D.dir * D.sp; h.vy = 0; h.inv = Math.max(h.inv, 0.15);
    physStep(h, dt); if (D.t >= D.dur || h.hitWall) { h.dash = null; h.vx *= 0.3; }
    return;
  }
  h.rollCd = Math.max(0, (h.rollCd || 0) - dt); if (h.onGround) h.airRolled = false;
  if (control && pr('roll') && !h.roll && !h.climb && !h.kb && !h.auto && h.rollCd <= 0 && !(h.airRolled && !h.onGround)) startRoll(h, ax);
  if (h.roll) {
    const R = h.roll; R.t += dt; R.gt = (R.gt || 0) - dt; if (R.gt <= 0) { R.gt = 0.05; heroGhost(R.perfect ? '#ffe070' : dashCols()[1], 0.18); if (Math.random() < 0.6) emit(heroCX() - R.dir * 10, h.y + h.h * (0.3 + Math.random() * 0.6), 1, { cols: dashCols(), ang: R.dir > 0 ? Math.PI : 0, spread: 0.4, smin: 20, smax: 80, grav: -60, size: 4, lmax: 0.35, layer: 1 }); }
    h.vx = R.dir * (R.sp || ROLL.sp) * (1 - 0.55 * R.t / (R.dur || ROLL.dur)); // R.sp, R.dur: a vault (11zyzt)
    h.vy = Math.min(MAXFALL, h.vy + GRAV * dt * (h.onGround ? 1 : 0.6));
    physStep(h, dt);
    if (R.t >= (R.dur || ROLL.dur) || h.hitWall) { h.roll = null; h.rollCd = ROLL.cd; h.vx *= 0.35; }
    return;
  }
  // ladders
  const ccx = Math.floor(heroCX() / TS);
  const lad = ty => World.tileAt(ccx, ty) === 'H';
  if (!h.climb && control && !h.kb) {
    const bodyLad = lad(Math.floor((h.y + h.h - 6) / TS)) || lad(Math.floor((h.y + 24) / TS));
    if (up && bodyLad) { h.climb = true; h.vx = 0; h.vy = 0; }
    else if (down && h.onGround && lad(Math.floor((h.y + h.h + 4) / TS))) { h.climb = true; h.y += 6; h.vx = 0; h.vy = 0; }
  }
  if (h.climb) {
    h.x = ccx * TS + TS / 2 - h.w / 2; h.vx = 0; h.vy = 0;
    const dy = (down ? 1 : 0) - (up ? 1 : 0);
    if (dy) { stepY(h, dy * 135 * dt); h.anim += dt; }
    h.climbMv = dy ? 0.15 : Math.max(0, (h.climbMv || 0) - dt);
    const feetT = Math.floor((h.y + h.h - 1) / TS);
    if (dy < 0 && !lad(feetT)) { h.y = (feetT + 1) * TS - h.h; h.climb = false; h.onGround = true; }
    else if (!lad(feetT) && !lad(Math.floor((h.y + 24) / TS))) h.climb = false;
    else if (dy > 0 && solidT(ccx, Math.floor((h.y + h.h + 1) / TS))) h.climb = false;
    if (control && pr('jump') && ax) { h.climb = false; h.vy = -JUMP_V * 0.65; h.vx = ax * spd; h.face = ax; }
    if (!h.climb) h.coyote = 0;
    return;
  }
  // run accel / decel: a short ramp-up, a firmer stop and turn (feel only; top speed unchanged)
  if (!h.kb) h.vx = approach(h.vx, ax * spd, (h.onGround ? (!ax ? 2400 : Math.sign(h.vx) === ax ? 1900 : 3200) : 1400) * dt);
  if (ax && h.castT <= 0.16) { if (h.face !== ax && h.onGround && Math.abs(h.vx) > 60) h.turnT = 0.07; h.face = ax; } // brake frame on a running turn
  if (control && pr('jump')) h.jumpBuf = 0.13; else h.jumpBuf -= dt;
  if (h.onGround) h.coyote = 0.09; else h.coyote -= dt;
  if (h.jumpBuf > 0 && h.coyote > 0 && !h.kb) {
    if (down && onPlatformOnly(h)) { h.drop = 0.22; h.y += 2; }
    else { h.vy = -JUMP_V * (h.st.slow ? 0.85 : 1); h.sqx = 0.84; h.sqy = 1.16; h.launchT = 0.06; Snd.sfx('jump'); emit(heroCX(), h.y + h.h, 4, { cols: ['#fff', '#ddd', '#aaa'], smin: 20, smax: 60, grav: 0, size: 4, lmax: 0.3, layer: 1 }); }
    h.jumpBuf = 0; h.coyote = 0;
  }
  if (h.vy < 0 && !Input.held.jump && !h.kb && !h.auto) h.vy += GRAV * 1.3 * dt;
  h.vy = Math.min(MAXFALL, h.vy + GRAV * dt);
  const wasAir = !h.onGround, vy0 = h.vy;
  physStep(h, dt);
  if (h.onGround && wasAir && vy0 > 250) { h.landT = 0.09; const k = clamp((vy0 - 250) / 600, 0.25, 1); h.sqx = 1 + 0.24 * k; h.sqy = 1 - 0.22 * k; }
  h.sqx = h.sqx ? h.sqx + (1 - h.sqx) * Math.min(1, dt * 13) : 1; h.sqy = h.sqy ? h.sqy + (1 - h.sqy) * Math.min(1, dt * 13) : 1;
  if (h.onGround && wasAir && vy0 > 300) { Snd.sfx('step'); for (const dir of [-1, 1]) emit(heroCX() + dir * 8, h.y + h.h - 2, 4, { cols: ['#d4cede', '#9a90aa', '#6e6284'], ang: dir < 0 ? Math.PI : 0, spread: 0.35, smin: 40, smax: 110, grav: -30, drag: 0.9, size: 4, lmax: 0.35, layer: 1 }); }
  if (h.onGround && !hazardUnder(h)) h.safe = [h.x, h.y];
}
function onPlatformOnly(h) { const ty = Math.floor((h.y + h.h + 2) / TS); let plat = false; for (let tx = Math.floor((h.x + 2) / TS); tx <= Math.floor((h.x + h.w - 2) / TS); tx++) { if (solidT(tx, ty)) return false; if (platT(tx, ty)) plat = true; } return plat; }
function hazardUnder(b) {
  const x0 = Math.floor((b.x + 3) / TS), x1 = Math.floor((b.x + b.w - 3) / TS), y0 = Math.floor((b.y + b.h * 0.5) / TS), y1 = Math.floor((b.y + b.h + 1) / TS);
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) { const c = World.tileAt(tx, ty); if (c === '^' || c === '~') return c; }
  return null;
}
function heroHazards(h) {
  if (h.dead) return;
  const c = hazardUnder(h);
  if (c && h.inv <= 0) {
    const lava = c === '~' && (THEMES[World.m.theme].liquid === 'lava');
    hurtHero(0, 'phys', null, { pct: c === '^' ? 0.1 : lava ? 0.15 : 0.08, freeze: c === '~' && !lava ? 1 : 0 });
    h.vy = -480; h.kb = 0.2; if (lava) emit(heroCX(), h.y + h.h, 20, { smin: 60, smax: 200, layer: 1 });
  }
  if (h.y > World.h * TS + 40) {
    const s = stats(); P.hp = Math.max(1, P.hp - Math.round(s.hp * 0.1)); floatW(heroCX(), h.safe[1], Math.round(s.hp * 0.1), '#c88aff');
    h.x = h.safe[0]; h.y = h.safe[1] - 4; h.vx = 0; h.vy = 0; h.inv = 1.2; Snd.sfx('hurt');
  }
}
function hstat(k) { const s = stats(), b = World.hero.buffs; let v = s[k]; if (k === 'mag' && b.mag) v *= 1 + b.mag.v; if (k === 'atk' && b.atk) v *= 1 + b.atk.v; if (b.bless && (k === 'mag' || k === 'atk')) v *= 1.5; return v; }
const isBlade = () => { const e = EQUIP[P.eq.wpn]; return P.hero !== 'kael' && !!e && /sword|great|dagger/.test(e.look || ''); }; // 2026-12-22: the weapon, not a class, makes the basic attack a slash
function tryCast(id) {
  const h = World.hero; if (!id || h.dead || h.dash || h.climb || h.roll) return;
  const sk = SKILLS[id], r = skillRank(id); if (!sk || !r) return;
  if (h.cd[id] > 0) { if (!sk.basic) SLOT.busy[id] = gameTime; return; } // UI: shake the slot
  if (sk.basic) { if (h.castT > 0.08) return; }
  else if (h.castT > 0.12) { h.castBuf = { id, t: 0.15 }; return; } // 31차-1 「먼저 누른 불」: remember a skill pressed mid-cast for 0.15 s
  const mp = sk.mp(r);
  if (sk.ult && h.heat < 100) { floatW(heroCX(), h.y - 14, heatName() + ' 부족', isKael() ? '#9ad8ff' : '#ff9a6a', 16); Snd.sfx('bad'); h.cd[id] = 0.5; SLOT.deny[id] = gameTime; return; }
  if (P.mp < mp) { floatW(heroCX(), h.y - 14, 'MP 부족', '#8ab0ff', 16); Snd.sfx('bad'); h.cd[id] = 0.5; SLOT.deny[id] = gameTime; return; }
  SLOT.press[id] = gameTime; P.mp -= mp; h.cd[id] = sk.cd(r) * (sk.basic ? 1 : 1 - (stats().p.cdr || 0)); if (sk.ult) { h.heat = 0; Snd.sfx('ult'); }
  h.castT = sk.basic ? 0.2 : 0.32; h.castAt = sk.basic ? -9 : h.anim; h.poseT = 0.22; h.combatT = 0;
  if (h.onGround && !sk.basic) h.vx *= 0.3;
  skillPrep(id); // visual: gather → release ring (no delay added)
  const n0 = World.hits.length;
  CUR_TREE = sk.tree; try { sk.cast(r); } finally { CUR_TREE = null; }
  if (sk.basic && h.buffs.ember) { // 잔불: this basic attack hits harder and pierces
    for (let i = n0; i < World.hits.length; i++) { const o = World.hits[i]; o.pw = (o.pw || 1) * 1.5; o.pierce = Math.max(o.pierce || 0, 99); o.ember = 1; }
    delete h.buffs.ember; emit(heroCX() + h.face * 18, h.y + 30, 10, { cols: ['#fffaf0', '#ffa630'], ang: h.face > 0 ? 0 : Math.PI, spread: 0.5, smin: 80, smax: 220, size: 4, lmax: 0.25, grav: 0, layer: 1 });
  }
}
function quickPotion(kind) {
  const s = stats(), order = kind === 'hp' ? ['potion', 'hipotion', 'megapotion', 'elixir'] : ['ether', 'hiether', 'elixir'];
  const full = kind === 'hp' ? P.hp >= s.hp : P.mp >= s.mp;
  SLOT.press['pot_' + kind] = gameTime;
  if (full) { floatW(heroCX(), World.hero.y - 14, kind === 'hp' ? 'HP 가득' : 'MP 가득', '#ccc', 16); return; }
  const id = order.find(k => P.inv[k] > 0); if (!id) { SLOT.busy['pot_' + kind] = gameTime; floatW(heroCX(), World.hero.y - 14, '물약 없음', '#ccc', 16); Snd.sfx('bad'); return; }
  useItemNow(id);
}
function useItemNow(id) {
  const it = ITEMS[id], s = stats(), h = World.hero;
  P.inv[id]--;
  if (it.kind === 'heal') healHero(it.v);
  if (it.kind === 'mp') { P.mp = Math.min(s.mp, P.mp + it.v); floatW(heroCX(), h.y - 10, '+' + it.v, '#6ab0ff', 18); }
  if (it.kind === 'full') { healHero(s.hp); P.mp = s.mp; }
  if (it.kind === 'cure') { h.st = {}; floatW(heroCX(), h.y - 10, '정화', '#b0f060', 18); }
  if (it.kind === 'heat') { h.heat = Math.min(100, h.heat + it.v); floatW(heroCX(), h.y - 10, heatName() + ' +' + it.v, isKael() ? '#9ad8ff' : '#ffb02e', 18); }
  if (it.kind === 'bomb') A.bomb(it.v);
  Snd.sfx(it.kind === 'bomb' ? 'fire' : 'heal');
  if (it.kind !== 'bomb') emit(heroCX(), h.y + 32, 12, { cols: it.kind === 'mp' ? ICE : HOLY, smin: 20, smax: 80, layer: 1 });
}
function healHero(n, quiet) {
  const s = stats(); n = Math.round(n); if (n <= 0 || P.hp <= 0) return;
  const was = P.hp; P.hp = Math.min(s.hp, P.hp + n);
  if (P.hp > was && (!quiet || P.hp - was >= 5)) floatW(heroCX(), World.hero.y - 10, '+' + Math.max(1, Math.round(P.hp - was)), '#7aff8a', quiet ? 14 : 18);
}

// ---------- Hero attacks ----------
function addHit(o) { if (o.tree === undefined) o.tree = CUR_TREE; o.hitSet = new Map(); o.t = 0; o.life = o.life ?? 1; o.pierce = o.pierce ?? 0; o.vx = o.vx || 0; o.vy = o.vy || 0; o.heat = o.heat ?? 1; World.hits.push(o); return o; }
function nearMon(range, dirOnly, from) {
  const h = World.hero, x = from ? from[0] : heroCX(), y = from ? from[1] : h.y + 32; let best = null, bd = range;
  for (const m of World.mons) { if (!m.alive || m.hidden) continue; const mx = m.x + m.w / 2, my = m.y + m.h / 2; if (dirOnly && Math.sign(mx - x) !== h.face && Math.abs(mx - x) > 20) continue; const d = Math.hypot(mx - x, (my - y) * 1.5); if (d < bd) { bd = d; best = m; } }
  return best;
}
const A = {
  basic(r) {
    const h = World.hero;
    if (isBlade()) {
      Snd.sfx('slash');
      addHit({ x: heroCX() + h.face * 34, y: h.y + 32, w: 70, h: 54, life: 0.12, pw: 1.25 + 0.15 * (r - 1), kind: 'hyb', el: 'fire', pierce: r >= 3 ? 3 : 1, heat: 2, kb: 120, draw: 'slash', dir: h.face });
      return;
    }
    Snd.sfx('bolt');
    const pierce = r >= 5 ? 2 : r >= 3 ? 1 : 0;
    const bx = heroCX() + h.face * 14, by = h.y + 28, [avx, avy] = aimAssist(bx, by + 7, h.face, 560);
    addHit({ x: bx, y: by, w: 18, h: 14, vx: avx, vy: avy, life: 0.72, pw: SKILLS.firebolt.pw(r), el: 'fire', pierce, wall: 1, heat: 2, kb: 60, draw: 'bolt', light: 50,
      fx: o => { if (Math.random() < 0.35) emit(o.x, o.y, 1, { smin: 5, smax: 30, lmax: 0.3, size: 4, grav: -40, layer: 0 }); }, onEnd: o => { emit(o.x, o.y, 5, { cols: fxCols('firebolt'), smin: 30, smax: 110, lmax: 0.3, size: 4, layer: 1 }); fxMark('glint', o.x, o.y, 0.12, { id: 'firebolt', r: 6, diag: 1 }); } });
  },
  fireball(r) {
    const h = World.hero; Snd.sfx('fire');
    const boom = o => { if (o.boomed) return; o.boomed = 1; Snd.sfx('boom'); shake(3); kick(Math.sign(o.vx || 1) * 3, -2); emit(o.x, o.y, 16, { cols: FIRE.slice(0, 5), smin: 60, smax: 240, size: 6, lmax: 0.5, layer: 1 }); emit(o.x, o.y, 6, { cols: ['#6e6284', '#4e4264', '#342a48'], smin: 10, smax: 40, size: 6, grav: -40, lmin: 0.5, lmax: 0.9, layer: 0 }); addHit({ x: o.x, y: o.y, w: 150, h: 130, life: 0.12, pw: SKILLS.fireball.pw(r), el: 'fire', pierce: 99, heat: 4, kb: 200, draw: 'boom', fxid: 'fireball', light: 160 }); fxMark('pop', o.x, o.y, 0.45, { id: 'fireball', r: 34 }); fxMark('ring', o.x, o.y, 0.3, { id: 'fireball', r0: 30, r1: 84, th: 8, ci: 1 }); };
    addHit({ x: heroCX() + h.face * 16, y: h.y + 28, w: 26, h: 26, vx: h.face * 420, vy: -40, grav: 120, life: 1.0, pw: 0, el: 'fire', wall: 1, draw: 'ball', light: 90, noDmg: 1,
      fx: o => emit(o.x, o.y, 1, { smin: 10, smax: 40, lmax: 0.4, size: 4, grav: -60, layer: 0 }), onHitAny: boom, onEnd: boom });
  },
  flamewall(r) {
    const h = World.hero; Snd.sfx('buff'); Snd.sfx('fire');
    h.buffs.wall = { t: 12, red: 0.15 + 0.05 * r, tickT: 0, tick: (b, dt) => { b.tickT -= dt; if (Math.random() < 0.2) { const a = rnd(0, Math.PI * 2); emit(heroCX() + Math.cos(a) * 30, h.y + 34 + Math.sin(a) * 34, 1, { cols: HOLY, ang: -Math.PI / 2, spread: 0.3, smin: 20, smax: 50, lmax: 0.35, size: 2, layer: 0 }); } if (b.tickT <= 0) { b.tickT = 0.5; addHit({ x: heroCX(), y: h.y + 32, w: 76, h: 66, life: 0.05, pw: SKILLS.flamewall.pw(r), el: 'fire', pierce: 99, heat: 1, kb: 160 }); } } };
    fxMark('ring', heroCX(), h.y + 34, 0.25, { id: 'flamewall', r0: 70, r1: 34, th: 4, ci: 2 }); // the ring closes in, then the aura takes over
  },
  scorch(r) {
    const h = World.hero; const m = nearMon(380, true);
    const x = m ? m.x + m.w / 2 : heroCX() + h.face * 180; const fy = floorY(x, (m ? m.y + m.h - 10 : h.y + 32));
    Snd.sfx('fire');
    fxMark('rune', x, fy - 2, 0.2, { id: 'scorch', w: 64 });
    addHit({ x, y: fy - 80, w: 64, h: 170, delay: 0.18, life: 0.25, pw: SKILLS.scorch.pw(r), el: 'fire', pierce: 99, heat: 6, burnBonus: 0.3, kb: 80, draw: 'pillar', light: 160, sfx: 'boom',
      onStart: o => { Snd.sfx('boom'); for (let i = 0; i < 14; i++) emit(x + rnd(-24, 24), fy, 1, { cols: FIRE.slice(0, 5), ang: -Math.PI / 2, spread: 0.15, smin: 250, smax: 480, size: 4, lmax: 0.45, grav: 0, layer: 0 }); fxMark('scar', x, fy - 2, 1.4, { id: 'scorch', w: 70 }); for (let i = 0; i < 6; i++) fxMark('ember', x + rnd(-28, 28), fy - 4, rnd(0.6, 1.2), { id: 'scorch', t0: gameTime + 0.25, rise: rnd(30, 70) }); } });
  },
  storm(r) {
    const h = World.hero; Snd.sfx('fire');
    for (let i = 0; i < 6; i++) setTimeoutW(i * 0.1, () => {
      Snd.sfx('bolt');
      const a = -Math.PI / 2 + h.face * (0.4 + i * 0.25) + rnd(-0.2, 0.2);
      fxMark('glint', heroCX() + Math.cos(a) * 14, h.y + 22 + Math.sin(a) * 14, 0.1, { id: 'storm', r: 6 });
      addHit({ x: heroCX(), y: h.y + 22, w: 18, h: 18, vx: Math.cos(a) * 340, vy: Math.sin(a) * 340, life: 1.6, pw: SKILLS.storm.pw(r), el: 'fire', heat: 3, homing: 7, draw: 'spark', light: 50, kb: 40,
        onEnd: o => { emit(o.x, o.y, 5, { cols: fxCols('storm'), smin: 30, smax: 100, lmax: 0.3, size: 4, layer: 1 }); fxMark('glint', o.x, o.y, 0.15, { id: 'storm', r: 8, diag: 1 }); } });
    });
  },
  meteor(r) {
    const h = World.hero; Snd.sfx('quake');
    for (let i = 0; i < 5; i++) setTimeoutW(0.15 + i * 0.18, () => {
      const tx = heroCX() + h.face * (90 + i * 75) + rnd(-20, 20);
      const ty = floorY(tx, h.y - 60);
      const sx = tx - h.face * 220, sy = ty - 420;
      fxMark('reticle', tx, ty, 0.5, { id: 'meteor' });
      addHit({ x: sx, y: sy, w: 40, h: 40, vx: (tx - sx) / 0.5, vy: (ty - sy) / 0.5, life: 0.5, pw: 0, noDmg: 1, el: 'fire', draw: 'meteor', light: 140,
        fx: o => emit(o.x, o.y, 1, { cols: ['#6e6284', '#4e4264', '#342a48'], smin: 10, smax: 40, size: 6, lmax: 0.5, grav: -40, layer: 0 }),
        onEnd: o => { Snd.sfx('boom'); shake(4); emit(o.x, o.y, 14, { cols: fxCols('meteor'), smin: 80, smax: 280, size: 6, lmax: 0.6, grav: 600, solid: 1, layer: 1 }); addHit({ x: o.x, y: o.y - 20, w: 140, h: 120, life: 0.12, pw: SKILLS.meteor.pw(r), el: 'fire', pierce: 99, heat: 5, kb: 220, draw: 'boom', fxid: 'meteor', light: 200 }); fxMark('crater', o.x, o.y, 1.2, { id: 'meteor' }); fxMark('pop', o.x, o.y - 16, 0.5, { id: 'meteor', r: 30 }); } });
    });
  },
  sunfall(r) {
    const h = World.hero; flash('#ffe890', 0.5); shake(4);
    const cx = World.cam.x + W / 2, top = World.cam.y + 90; // starts inside the view, below the HUD
    addHit({ x: cx, y: top, w: 10, h: 10, vy: 380, life: 1.0, pw: 0, noDmg: 1, el: 'fire', draw: 'sun', light: 400,
      fx: o => { emit(o.x + rnd(-50, 50), o.y + rnd(-50, 50), 1, { cols: fxCols('sunfall'), smin: 20, smax: 100, size: 4, lmax: 0.5, layer: 0 }); },
      onEnd: o => { Snd.sfx('bigboom'); flash('#fffaf0', 1); shake(14); hitStop(0.1, true); fxMark('ring', o.x, o.y, 0.5, { id: 'sunfall', r0: 40, r1: 360, th: 16, ci: 1 }); for (let i = 0; i < 60; i++) emit(o.x + rnd(-300, 300), o.y + rnd(-100, 200), 1, { cols: fxCols('sunfall'), smin: 100, smax: 360, size: 6, lmax: 0.9, layer: 1 }); for (let i = 0; i < 24; i++) emit(World.cam.x + rnd(0, W), World.cam.y + rnd(-20, VIEW_H * 0.5), 1, { cols: ['#d4cede', '#9a90aa', '#6e6284'], ang: Math.PI / 2, spread: 0.3, smin: 10, smax: 40, grav: 20, size: 2, lmin: 1.2, lmax: 2.2, layer: 1 }); addHit({ x: World.cam.x + W / 2, y: World.cam.y + VIEW_H / 2, w: W + 80, h: VIEW_H + 80, life: 0.15, pw: SKILLS.sunfall.pw(r), el: 'fire', pierce: 99, pierceAll: 1, heat: 0, kb: 300 }); } });
  },
  rekindle(r) {
    const h = World.hero; Snd.sfx('heal');
    healHero(hstat('mag') * (1.6 + 0.35 * (r - 1)) + 20);
    const c = fxCols('rekindle'); fxMark('ring', heroCX(), h.y + 34, 0.35, { id: 'rekindle', r0: 12, r1: 80, th: 6, ci: 1 }); fxMark('ring', heroCX(), h.y + 34, 0.35, { id: 'rekindle', r0: 8, r1: 60, th: 4, ci: 2, t0: gameTime + 0.08 });
    for (let i = 0; i < 5; i++) fxMark('cross', heroCX() + rnd(-26, 26), h.y + rnd(10, 50), 0.6, { id: 'rekindle', t0: gameTime + i * 0.06 });
    emit(heroCX(), h.y + 32, 10, { cols: [c[1], c[2]], smin: 80, smax: 160, size: 4, lmax: 0.35, grav: 0, layer: 1 });
    addHit({ x: heroCX(), y: h.y + 32, w: 150, h: 110, life: 0.15, pw: SKILLS.rekindle.pw(r), el: 'fire', pierce: 99, heat: 0, kb: 320 });
  },
  purify(r) {
    const h = World.hero; Snd.sfx('heal'); h.st = {};
    h.buffs.regen = { t: 8, k: 0, tick: (b, dt) => { b.k += dt; if (b.k >= 1) { b.k = 0; healHero(stats().hp * (0.02 + 0.01 * r), true); emit(heroCX(), h.y + 30, 6, { cols: HOLY, ang: -Math.PI / 2, spread: 0.8, smin: 30, smax: 80, layer: 1 }); } } };
    fxMark('column', heroCX(), h.y + h.h, 0.6, { id: 'purify', w: 40, back: true });
    for (let i = 0; i < 10; i++) emit(heroCX() + rnd(-30, 30), h.y - rnd(20, 60), 1, { cols: fxCols('purify'), ang: Math.PI / 2, spread: 0.2, smin: 40, smax: 90, grav: 20, size: 4, lmax: 0.8, layer: 1 });
  },
  holyfire(r) {
    const h = World.hero; Snd.sfx('holy');
    const len = 380, x = heroCX() + h.face * (len / 2 + 10);
    addHit({ x, y: h.y + 28, w: len, h: 30, life: 0.2, pw: SKILLS.holyfire.pw(r), el: 'holy', pierce: 99, heat: 3, kb: 90, draw: 'beam', dir: h.face, light: 120,
      onHit: (o, m, d) => { if (!o.healed) { o.healed = 0; } if (o.healed < stats().hp * 0.08) { const v = d * 0.15; o.healed += v; healHero(v, true); } } });
    fxMark('burst', heroCX() + h.face * 18, h.y + 28, 0.25, { id: 'holyfire', r: 22 });
    for (let i = 0; i < 12; i++) emit(heroCX() + h.face * rnd(10, len), h.y + 28 + rnd(-8, 8), 1, { cols: fxCols('holyfire'), smin: 10, smax: 50, size: 2, lmax: 0.4, layer: 1 });
  },
  descent(r) {
    const h = World.hero; Snd.sfx('bigboom'); flash('#fffaf0', 0.8); shake(6); hitStop(0.08, true);
    const y = World.cam.y + VIEW_H * 0.45, x0 = World.cam.x - 80;
    addHit({ x: x0, y, w: 160, h: VIEW_H + 100, vx: 900, life: 0.95, pw: SKILLS.descent.pw(r), el: 'holy', pierce: 99, heat: 0, kb: 200, draw: 'phoenix', light: 300,
      fx: o => { for (let i = 0; i < 2; i++) emit(o.x - 60 + rnd(-30, 30), o.y + rnd(-30, 30), 1, { cols: fxCols('descent'), ang: Math.PI, spread: 0.4, smin: 20, smax: 80, size: 4, lmax: 0.6, grav: 40, layer: 0 }); } });
    const s = stats(); healHero(s.hp); P.mp = Math.min(s.mp, P.mp + Math.round(s.mp * 0.3)); h.st = {};
    h.buffs.mag = { t: 15, v: 0.3 }; h.buffs.def = { t: 15, v: 0.3 };
  },
  flameblade(r) {
    const h = World.hero; Snd.sfx('slash'); Snd.sfx('fire'); heroGhost('#ef6a3a', 0.18);
    addHit({ x: heroCX() + h.face * 40, y: h.y + 30, w: 90, h: 70, life: 0.12, pw: SKILLS.flameblade.pw(r), kind: 'hyb', el: 'fire', pierce: 99, heat: 4, kb: 200, draw: 'slash', dir: h.face, big: 1 });
    addHit({ x: heroCX() + h.face * 50, y: h.y + 30, w: 30, h: 56, vx: h.face * 520, life: 0.55, pw: SKILLS.flameblade.pw(r) * 0.7, kind: 'hyb', el: 'fire', pierce: 99, heat: 2, kb: 120, draw: 'crescent', dir: h.face, light: 80,
      fx: o => { if (Math.random() < 0.5) emit(o.x, o.y + rnd(-20, 20), 1, { cols: fxCols('flameblade'), smin: 5, smax: 30, lmax: 0.25, size: 4, layer: 0 }); } });
  },
  breath(r) {
    const h = World.hero; Snd.sfx('fire');
    for (let i = 0; i < 6; i++) setTimeoutW(i * 0.14, () => {
      if (h.dead) return;
      for (let k = 0; k < 5; k++) emit(heroCX() + h.face * 20, h.y + 30, 1, { cols: fxCols('breath'), ang: h.face > 0 ? 0 : Math.PI, spread: 0.35, smin: 250, smax: 460, size: 6, lmax: 0.4, grav: -40, drag: 0.94, layer: 1 });
      addHit({ x: heroCX() + h.face * 120, y: h.y + 30, w: 220, h: 90, life: 0.08, pw: SKILLS.breath.pw(r), kind: 'hyb', el: 'fire', pierce: 99, heat: 2, kb: 60, light: 140, draw: 'cone', dir: h.face });
      if (i % 2 === 0) Snd.sfx('fire');
    });
    h.castT = 0.8;
  },
  dance(r) {
    const h = World.hero; Snd.sfx('slash');
    h.dash = { t: 0, dur: 0.32, dir: h.face, sp: 700 };
    for (let i = 0; i < 3; i++) setTimeoutW(0.05 + i * 0.12, () => { Snd.sfx('slash'); addHit({ x: heroCX(), y: h.y + 32, w: 120, h: 70, life: 0.12, pw: SKILLS.dance.pw(r), kind: 'hyb', el: 'fire', pierce: 99, heat: 4, kb: 40, dir: i % 2 ? -h.face : h.face, big: 1 }); fxMark('xslash', heroCX() + h.face * 10, h.y + 32, 0.22, { id: 'dance', s: 30 + i * 8 }); });
  },
  release(r) {
    const h = World.hero; Snd.sfx('bigboom'); flash('#ef6a3a', 0.7); shake(10); hitStop(0.1, true); heroGhost('#c63a34', 0.35);
    addHit({ x: heroCX() + h.face * 200, y: h.y + 22, w: 420, h: 220, life: 0.25, pw: SKILLS.release.pw(r), kind: 'hyb', el: 'fire', pierce: 99, heat: 0, kb: 300, draw: 'dragonslash', dir: h.face, light: 300 });
    for (let i = 0; i < 40; i++) emit(heroCX() + h.face * rnd(0, 420), h.y + rnd(-90, 110), 1, { cols: fxCols('release'), smin: 50, smax: 260, size: 6, lmax: 0.7, layer: 0 });
    h.buffs.atk = { t: 15, v: 0.4 };
  },
  counter() {
    const h = World.hero; Snd.sfx('fire');
    addHit({ x: heroCX(), y: h.y + 32, w: 110, h: 80, life: 0.1, pw: 1.5, kind: 'hyb', el: 'fire', pierce: 99, heat: 2, kb: 260 });
    emit(heroCX(), h.y + 32, 12, { smin: 80, smax: 200, size: 4, layer: 1 }); fxMark('ring', heroCX(), h.y + 34, 0.2, { id: 'fireball', r0: 16, r1: 56, th: 4, ci: 1 });
  },
  bomb(v) {
    const h = World.hero;
    addHit({ x: heroCX() + h.face * 12, y: h.y + 22, w: 18, h: 18, vx: h.face * 300, vy: -330, grav: 1000, life: 1.2, pw: 0, noDmg: 1, el: 'fire', wall: 1, draw: 'bomb', ground: 1,
      onEnd: o => { Snd.sfx('boom'); shake(5); emit(o.x, o.y, 50, { smin: 60, smax: 280, size: 10, lmax: 0.7, layer: 1 }); addHit({ x: o.x, y: o.y - 20, w: 180, h: 140, life: 0.12, fixed: v, el: 'fire', pierce: 99, heat: 5, kb: 260, draw: 'boom', light: 200 }); } });
  },
};
// world-paused timeouts (advance only while the world runs)
function setTimeoutW(t, fn) { const tr = CUR_TREE; World.wt.push({ t, fn: tr ? () => { const p = CUR_TREE; CUR_TREE = tr; try { fn(); } finally { CUR_TREE = p; } } : fn }); }
function bw(t) { return new Promise(r => World.wt.push({ t, fn: r })); }

function hitsUpdate(dt) {
  for (const o of World.hits) {
    if (o.dead) continue;
    o.t += dt;
    if (o.delay && o.t < o.delay) continue;
    if (o.delay && !o.started) { o.started = 1; if (o.onStart) o.onStart(o); }
    if (o.homing) {
      const m = nearMon(500, false, [o.x, o.y]);
      if (m) { const a = Math.atan2(m.y + m.h / 2 - o.y, m.x + m.w / 2 - o.x), sp = Math.hypot(o.vx, o.vy) + 300 * dt; const cur = Math.atan2(o.vy, o.vx); let da = a - cur; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2; const na = cur + clamp(da, -o.homing * dt, o.homing * dt); o.vx = Math.cos(na) * Math.min(sp, 620); o.vy = Math.sin(na) * Math.min(sp, 620); }
    }
    o.vy += (o.grav || 0) * dt; o.x += o.vx * dt; o.y += o.vy * dt;
    if (o.fx) o.fx(o, dt);
    if (o.wall && (solidT(Math.floor(o.x / TS), Math.floor(o.y / TS)) || (o.ground && platT(Math.floor(o.x / TS), Math.floor((o.y + 8) / TS)) && o.vy > 0))) { endHit(o); continue; }
    if (!o.noDmg || o.onHitAny) {
      const b = cbox(o);
      for (const m of World.mons) {
        if (!m.alive || m.hidden || !ov(b, m) || (o.grounded && m.fly)) continue;
        if (o.onHitAny) { endHit(o); break; }
        const last = o.hitSet.get(m); if (last != null && (!o.tick || o.t - last < o.tick)) continue;
        o.hitSet.set(m, o.t);
        const d = dmgMon(m, o); if (o.onHit) o.onHit(o, m, d);
        if (--o.pierce < 0) { endHit(o); break; }
      }
    }
    if (!o.dead && o.t >= (o.delay || 0) + o.life) endHit(o);
  }
  World.hits = World.hits.filter(o => !o.dead);
}
// soft aim: tilt a horizontal shot (up to ~40°) toward the nearest enemy in front that the straight line would miss
function aimAssist(x, y, face, sp) {
  let best = null, bd = 1e9;
  for (const m of World.mons) {
    if (!m.alive || m.spawnT > 0) continue;
    const mx = m.x + m.w / 2, my = m.y + m.h / 2, dx = (mx - x) * face;
    if (dx < 20 || dx > 460) continue;
    if (y >= m.y && y <= m.y + m.h) return [face * sp, 0];
    const dy = my - y; if (Math.abs(dy) > dx * 0.85) continue;
    const d = dx + Math.abs(dy) * 0.5; if (d < bd) { bd = d; best = [dx, dy]; }
  }
  if (!best) return [face * sp, 0];
  const a = Math.atan2(best[1], best[0]); return [face * Math.cos(a) * sp, Math.sin(a) * sp];
}
function endHit(o) { if (o.dead) return; o.dead = 1; if (o.onEnd) o.onEnd(o); }

function dmgMon(m, o) {
  if (m.inv > 0 || !m.alive) return 0;
  const s = stats(), p = s.p, h = World.hero;
  let d;
  if (o.fixed) d = o.fixed * rnd(0.9, 1.1);
  else {
    const base = o.kind === 'hyb' ? hstat('atk') * 0.75 + hstat('mag') * 0.6 : hstat('mag');
    d = base * o.pw * rnd(0.9, 1.1) * (1 + P.lv * 0.01) * (o.tree ? treeMul(o.tree) : 1); // 능력치: the tree's attribute
  }
  const pierce = Math.min(1, (p.pierce || 0) + (o.pierceAll ? 1 : 0));
  d *= 100 / (100 + m.d.def * 3 * (1 - pierce));
  if (o.el === 'fire') { let f = m.d.fire ?? 1; if (f < 1) f = lerp(f, 1, pierce); d *= f; }
  if (o.el === 'holy') d *= m.d.holy || (m.d.fire > 1 ? 1.3 : 1);
  if (m.burn && p.vsBurn) d *= 1 + p.vsBurn;
  d *= iceDmgMul(m, o, p);
  if (p.dmgHi && P.hp >= stats().hp * 0.5) d *= 1 + p.dmgHi;
  const crit = !o.fixed && Math.random() < s.crit;
  if (crit) d *= s.critDmg;
  d = Math.max(1, Math.round(d));
  monTakeDmg(m, d, crit);
  impactFx(m, Math.sign(m.x + m.w / 2 - o.x) || h.face, crit, o);
  if (p.absorb && !o.fixed) healHero(d * p.absorb, true);
  wpnOnHit(m, o, d, crit);
  if (o.el === 'fire' && m.alive && Math.random() < (p.burnCh || 0) + (o.burnBonus || 0)) m.burn = { t: 3, k: 0, dps: Math.max(1, Math.round(hstat('mag') * 0.3 * (1 + (p.burnDmg || 0)))) };
  iceOnHit(m, o, p);
  h.heat = Math.min(100, h.heat + (o.heat ?? 1) * (1 + (p.heatGain || 0)));
  h.combatT = 0;
  if (o.kb && !m.boss && m.alive) { const dir = Math.sign(m.x + m.w / 2 - o.x) || h.face; const k = (m.d.ai === 'heavy' ? 0.3 : 1) * (m.elite === 'iron' ? ELITE_AFF.iron.kb : 1); m.vx = dir * o.kb * k; if (!m.fly) m.vy = Math.min(m.vy, -o.kb * 0.6 * k); m.stun = Math.max(o.stun || 0, 0.2 * k + 0.05); }
  return d;
}
function monTakeDmg(m, d, crit, col) {
  m.hp -= d; m.hurtT = 0.12; m.angry = 7; if (!m.boss && !m.packT) packAlert(m);
  // rapid hits on one monster add into the number already showing (for up to 0.5 s) instead of stacking a tower of numbers
  const f = m.dmgF;
  if (f && !col && f.t < 1 && gameTime - f.born < 0.5) {
    f.v += d; f.text = String(Math.round(f.v)); f.t = Math.min(f.t, 0.06); f.pop = gameTime;
    if (crit) { f.col = '#ffa630'; f.size = 36; }
  } else {
    m.stk = m.stkT > 0 ? Math.min(3, (m.stk || 0) + 1) : 0; m.stkT = 0.35;
    const fx0 = m.x + m.w / 2 + (m.stk % 2 ? 14 : -14) * (m.stk ? 1 : 0); let fy0 = m.y - 24 - m.stk * 26 - (m.elite && !m.boss ? 30 : 0);
    for (let k = 0; k < 3; k++) { // neighbours in a pack: lift the new number above any young one it would cover
      const hit = floats.find(o => o.big && o.w && o.t < 0.5 && Math.abs(o.x - fx0) < (o.text.length + String(d).length) * 6 + 8 && Math.abs((o.y - o.t * 26) - fy0) < 22);
      if (!hit) break; fy0 = hit.y - hit.t * 26 - 24;
    }
    const nf = floatW(fx0, fy0, d, col || (crit ? '#ffa630' : '#fffaf0'), crit ? 36 : 24, 1); // feedback #7: bigger, light numbers
    if (!col) { nf.v = d; nf.born = gameTime; m.dmgF = nf; }
  }
  if (!World.sfxT) { Snd.sfx(crit ? 'crit' : 'hit'); World.sfxT = 0.05; }
  hitStop(0.05, crit || m.hp <= 0);
  if (m.hp <= 0) killMon(m);
}
const monColCache = {};
function monColors(m) {
  const sp = m.d.sp, k = sp && sp.key ? sp.key + (sp.mode || '') : m.id; if (monColCache[k]) return monColCache[k];
  let cols = ['#9a90aa', '#6e6284', '#4e4264'];
  const fr = sp && sp.key && ASSET_MAN[sp.key] ? animFrame(sp.key, 0, sp.mode) : null;
  if (fr) { const d = fr.getContext('2d').getImageData(0, 0, fr.width, fr.height).data, cnt = {}; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { const h = rgbToHex(d[i], d[i + 1], d[i + 2]); cnt[h] = (cnt[h] || 0) + 1; } const top = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 4).map(e => e[0]); if (top.length) cols = top; }
  return monColCache[k] = cols;
}
function killMon(m) {
  if (!m.alive) return;
  m.alive = false; m.deadT = 0; m.hp = 0; m.burn = null;
  if (m.boss) { bossDie(m); return; }
  { const k = m.d.ai === 'heavy' ? 0.4 : 1; m.dvx = (m.hitDir || 0) * 260 * k; m.dvy = (m.fly ? -60 : -200) * k; } // corpse is thrown along the hit
  Snd.sfx('mdie');
  emit(m.x + m.w / 2, m.y + m.h / 2, 10, { cols: ['#fffaf0', '#d4cede', '#9a90aa', '#6e6284'], smin: 40, smax: 140, size: 6, lmax: 0.45, layer: 1 });
  // debris in the monster's own colours: chunky bits that arc and fall
  emit(m.x + m.w / 2, m.y + m.h * 0.45, 14, { cols: monColors(m), ang: -Math.PI / 2, spread: 1.3, smin: 90, smax: 260, size: 4, lmin: 0.5, lmax: 0.9, grav: 900, rx: m.w * 0.3, ry: m.h * 0.25, layer: 1, solid: 1 });
  if (!m.noReward) {
    const exp = m.d.exp; if (exp) gainExpW(exp);
    const g = Math.round(m.d.gold * rnd(0.7, 1.3)); if (g > 0) dropGold(m.x + m.w / 2, m.y + m.h / 2, g);
    for (const [id, ch] of (m.d.drop || [])) if (Math.random() < ch) dropItem(m.x + m.w / 2, m.y + m.h / 2, id);
    P.kills[m.id] = (P.kills[m.id] || 0) + 1;
  }
  eliteReward(m);
  wpnOnKill(m);
  if (m.onDeath) m.onDeath(m);
}
function gainExpW(n) {
  const h = World.hero;
  floatW(heroCX(), h.y - 26, `EXP +${n}`, '#fff3a0', 14);
  const ups = gainExp(n);
  for (const u of ups) {
    Snd.sfx('lvl'); const s = stats(); P.hp = s.hp; P.mp = s.mp;
    floatW(heroCX(), h.y - 50, 'LEVEL UP!', '#ffe066', 30, 1);
    for (let i = 0; i < 50; i++) emit(heroCX() + rnd(-20, 20), h.y + h.h, 1, { cols: [...HOLY, '#ffb02e'], ang: -Math.PI / 2, spread: 0.15, smin: 120, smax: 320, size: 6, lmax: 0.9, grav: 0, layer: 1 });
    toast(`Lv ${u.lv} 달성!  스킬 포인트 +1  (${keyName('menu')} → 스킬 트리)`, '#ffe066');
    if (u.lv >= PATH_LV && P.hero !== 'kael' && !P.flags.pathToast && (P.flags.pathToast = 1)) setTimeoutW(1.5, () => toast('네 갈래 기술이 열렸다 — 어느 것이든 섞어 익힐 수 있다', '#ffa630'));
  }
}
function dropGold(x, y, g) {
  const n = g > 200 ? 4 : g > 40 ? 3 : g > 10 ? 2 : 1;
  for (let i = 0; i < n; i++) World.drops.push({ x: x - 7, y: y - 7, w: 14, h: 14, vx: rnd(-90, 90), vy: rnd(-320, -200), kind: 'gold', v: Math.max(1, Math.round(g / n)), t: 0 });
}
function dropItem(x, y, id) { World.drops.push({ x: x - 8, y: y - 8, w: 16, h: 16, vx: rnd(-60, 60), vy: -320, kind: 'item', id, t: 0 }); }
function dropsUpdate(dt) {
  const h = World.hero, hb = { x: h.x - 14, y: h.y - 8, w: h.w + 28, h: h.h + 16 };
  for (const d of World.drops) {
    d.t += dt; d.vy = Math.min(MAXFALL, d.vy + GRAV * dt); d.vx *= d.onGround ? 0.8 : 0.99; physStep(d, dt);
    if (d.y > World.h * TS + 40) d.dead = 1;
    if (d.t > 0.4 && !h.dead && ov(hb, d)) {
      d.dead = 1;
      if (d.kind === 'gold') { P.gold += d.v; Snd.sfx('coin'); floatW(heroCX(), h.y - 4, `+${d.v} G`, '#ffd34d', 14); }
      else { addItem(d.id); Snd.sfx(EQUIP[d.id] && (EQUIP[d.id].rar || 0) >= 1 ? 'learn' : 'item'); toast(EQUIP[d.id] ? `[${rarOf(d.id).name}] ${itemName(d.id)} 획득` : `${itemName(d.id)} 획득`, EQUIP[d.id] ? rarOf(d.id).col : undefined); }
    }
    if (d.t > 60) d.dead = 1;
  }
  World.drops = World.drops.filter(d => !d.dead);
}

// ---------- Monsters ----------
function spawnMon(id, x, y, o = {}) {
  const d = ENEMIES[id];
  let spr = null, sc = d.scale || 2, w, h;
  if (d.sp && ASSET_MAN[d.sp.key]) { sc = d.sp.scale || 2; const bb = d.sp.box ? { w: d.sp.box[0], h: d.sp.box[1] } : animBBox(d.sp.key); w = Math.round(bb.w * sc * 0.7); h = Math.round(bb.h * sc * 0.88); }
  else if (d.sp && d.sp.hero) { sc = 2; w = 24; h = 70; }
  else { spr = d.look ? charMon(d.look) : monSprite(d.art, d.pal); w = Math.round(spr.n.width * sc * (d.look ? 0.6 : 0.72)); h = Math.round(spr.n.height * sc * (d.look ? 0.88 : 0.82)); }
  const m = Object.assign({ id, d, spr, sc, w, h, x: x - w / 2, y: y - h, vx: 0, vy: 0, face: Math.random() < 0.5 ? -1 : 1, hp: d.hp, max: d.hp, alive: true, t: rnd(0, 5), aiT: rnd(0.5, 2), shotT: rnd(1, 3), hurtT: 0, stun: 0, angry: 0, respawn: true, sx: x, sy: y, inv: 0, deadT: 0, st: 'move' }, o);
  m.fly = d.ai === 'fly' || d.ai === 'float';
  m.ghost = !!d.ghost;
  m.home = [m.x, m.y];
  if (d.boss) { m.boss = BOSS[d.boss]; m.phase = 0; m.next = 1.2; m.boss.init && m.boss.init(m); }
  World.mons.push(m); return m;
}
function monUpdate(m, dt) {
  if (!m.alive) {
    m.deadT += dt;
    if (m.boss) return;
    if (m.dvx != null && m.deadT < 0.5) { m.x += m.dvx * dt; m.y = Math.min(m.y + m.dvy * dt, m.deadY ?? (m.deadY = m.y)); m.dvy += 1100 * dt; m.dvx *= Math.pow(0.02, dt); }
    if (m.respawn && !World.arena) { if (monBack(m)) { Object.assign(m, { dvx: null, deadY: null, alive: true, hp: m.max, x: m.sx - m.w / 2, y: m.sy - m.h, vx: 0, vy: 0, burn: null, angry: 0, st: 'move', deadT: 0, spawnT: 0.6 }); } }
    return;
  }
  m.t += dt; m.hurtT = Math.max(0, m.hurtT - dt); m.stun = Math.max(0, m.stun - dt); m.angry = Math.max(0, m.angry - dt); m.inv = Math.max(0, m.inv - dt); m.stkT = Math.max(0, (m.stkT || 0) - dt); if (m.spawnT) m.spawnT = Math.max(0, m.spawnT - dt);
  if (m.burn) { const b = m.burn; b.t -= dt; b.k += dt; if (Math.random() < 0.3) emit(m.x + rnd(0, m.w), m.y + rnd(0, m.h), 1, { ang: -Math.PI / 2, spread: 0.3, smin: 20, smax: 60, size: 4, lmax: 0.4, layer: 1 }); if (b.k >= 0.5) { b.k = 0; bookAs(b.prop || null, () => monTakeDmg(m, Math.max(1, Math.round(b.dps / 2)), false, '#ff8a3a')); } if (b.t <= 0) m.burn = null; if (!m.alive) return; }
  if (m.boss) { bossUpdate(m, dt); return; }
  eliteUpdate(m, dt);
  const h = World.hero, d = m.d;
  const dx = heroCX() - (m.x + m.w / 2), dy = (h.y + h.h / 2) - (m.y + m.h / 2);
  const sees = !h.dead && ((Math.abs(dx) < (d.aggro || 180) && Math.abs(dy) < (m.fly ? 220 : 90)) || (m.angry > 0 && Math.abs(dx) < 500));
  const sp = d.spd;
  if (m.stun > 0) { if (!m.fly) { m.vy = Math.min(MAXFALL, m.vy + GRAV * dt); } else { m.vx *= 0.9; m.vy *= 0.9; } physStep(m, dt); return; }
  const patrol = (spd) => {
    m.aiT -= dt;
    if (m.aiT <= 0) { m.aiT = rnd(1.5, 4); m.idle = Math.random() < 0.3; if (Math.random() < 0.4) m.face *= -1; }
    m.vx = m.idle ? 0 : m.face * spd;
    if (m.onGround && (!groundAhead(m, m.face) || m.hitWall)) { m.face *= -1; m.vx = m.face * spd; }
  };
  switch (d.ai) {
    case 'walk': {
      if (!d.shot && walkLunge(m, dt, sees, dx, dy)) break;
      if (sees) { m.face = Math.sign(dx) || m.face; const keep = d.shot ? 140 : 0; m.vx = Math.abs(dx) > keep ? m.face * sp * 1.25 : 0; if (m.onGround && !groundAhead(m, m.face)) m.vx = 0; }
      else patrol(sp);
      break;
    }
    case 'hop': {
      if (m.onGround) {
        m.vx = approach(m.vx, 0, 800 * dt); m.aiT -= dt;
        if (m.aiT <= 0) { m.aiT = rnd(0.6, 1.6); if (sees) m.face = Math.sign(dx) || m.face; else if (!groundAhead(m, m.face) || Math.random() < 0.3) m.face *= -1; if (sees || groundAhead(m, m.face)) { m.vy = -rnd(300, 430); m.vx = m.face * sp * (sees ? 2.2 : 1.4); } }
      }
      break;
    }
    case 'dash': {
      if (m.st === 'wind') { m.vx = 0; m.wT -= dt; if (m.wT <= 0) { m.st = 'dash'; m.wT = 0.5; Snd.sfx('dash'); } }
      else if (m.st === 'dash') { m.vx = m.face * sp * 4.5; m.wT -= dt; if (Math.random() < 0.5) emit(m.x + m.w / 2, m.y + m.h, 1, { cols: ['#fff', '#ccc'], smin: 10, smax: 40, size: 4, lmax: 0.3, grav: 0, layer: 1 }); if (m.wT <= 0 || m.hitWall || (m.onGround && !groundAhead(m, m.face))) { m.st = 'move'; m.dashCD = rnd(1.2, 2); m.vx = 0; } }
      else { m.dashCD = (m.dashCD || 0) - dt; if (sees && Math.abs(dy) < 50 && m.dashCD <= 0 && Math.abs(dx) < (d.aggro || 200)) { m.face = Math.sign(dx) || m.face; m.st = 'wind'; m.wT = 0.45; } else if (sees) { m.face = Math.sign(dx) || m.face; m.vx = m.face * sp; if (m.onGround && !groundAhead(m, m.face)) m.vx = 0; } else patrol(sp); }
      break;
    }
    case 'fly': case 'float': {
      const bob = Math.sin(m.t * 3) * 30;
      let tx, ty;
      if (m.retreat > 0) { m.retreat -= dt; tx = m.x + m.w / 2 - Math.sign(dx) * 100; ty = m.y - 60; }
      else if (sees) { if (d.ai === 'float') { tx = heroCX() - Math.sign(dx) * 170; ty = h.y - 50 + bob; } else { tx = heroCX(); ty = h.y + 22 + bob * 0.3; } }
      else { tx = m.home[0] + m.w / 2 + Math.sin(m.t * 0.6) * 80; ty = m.home[1] + m.h / 2 + bob; }
      const ax = clamp(tx - (m.x + m.w / 2), -1, 1), ay = clamp(ty - (m.y + m.h / 2), -1, 1);
      m.vx = approach(m.vx, Math.sign(tx - (m.x + m.w / 2)) * sp * (Math.abs(tx - m.x - m.w / 2) > 8 ? 1 : 0), 400 * dt);
      m.vy = approach(m.vy, Math.sign(ty - (m.y + m.h / 2)) * sp * 0.8 * (Math.abs(ty - m.y - m.h / 2) > 8 ? 1 : 0), 400 * dt);
      if (Math.abs(m.vx) > 5) m.face = Math.sign(m.vx);
      if (sees && d.ai === 'float') m.face = Math.sign(dx) || m.face;
      void ax; void ay;
      physStep(m, dt);
      m.y = Math.max(-20, Math.min(m.y, World.h * TS - m.h));
      break;
    }
    case 'heavy': {
      if (m.st === 'wind') { m.vx = 0; m.wT -= dt; if (m.wT <= 0) { m.st = 'rec'; m.wT = 0.5; Snd.sfx('quake'); shake(4); const ww = 70 + m.w * 0.4; haz({ x: m.face > 0 ? m.x + m.w * 0.5 : m.x + m.w * 0.5 - ww, y: m.y, w: ww, h: m.h, life: 0.15, atk: d.atk, pw: 1.5, kind: 'phys', draw: 'smash', face: m.face }); emit(m.x + m.w / 2 + m.face * ww * 0.7, m.y + m.h, 20, { cols: ['#c8b8a8', '#8a7a6a', '#fff'], ang: -Math.PI / 2, spread: 1.2, smin: 60, smax: 200, grav: 500, layer: 1 }); } }
      else if (m.st === 'rec') { m.vx = 0; m.wT -= dt; if (m.wT <= 0) { m.st = 'move'; m.atkCD = rnd(1.2, 2); } }
      else { m.atkCD = (m.atkCD || 0) - dt; if (sees) { m.face = Math.sign(dx) || m.face; if (Math.abs(dx) < m.w / 2 + 60 && Math.abs(dy) < 60 && m.atkCD <= 0) { m.st = 'wind'; m.wT = 0.6; } else { m.vx = m.face * sp * 1.2; if (m.onGround && !groundAhead(m, m.face)) m.vx = 0; } } else patrol(sp); }
      break;
    }
  }
  if (!m.fly) { m.vy = Math.min(MAXFALL, m.vy + GRAV * dt); physStep(m, dt); }
  if (m.y > World.h * TS + 60) { m.alive = false; m.deadT = 0; }
  // ranged
  if (d.shot && sees && m.st === 'move') { m.shotT -= dt; if (m.shotT <= 0 && Math.abs(dx) < d.shot.range) { m.shotT = d.shot.cd * rnd(0.8, 1.2); monShoot(m, d.shot); } }
  // contact
  if (!h.dead && !(m.spawnT > 0) && ov(shrink(m, 0.15), h)) { hurtHero(d.atk, 'phys', m, { freeze: d.freeze, poison: d.poison }); if (m.fly) m.retreat = 0.8; }
}
const shrink = (b, k) => ({ x: b.x + b.w * k, y: b.y + b.h * k, w: b.w * (1 - 2 * k), h: b.h * (1 - 2 * k) });
function monShoot(m, s) {
  const h = World.hero, x = m.x + m.w / 2 + m.face * m.w * 0.3, y = m.y + m.h * 0.35;
  m.face = Math.sign(heroCX() - x) || m.face;
  if (s.arc) { const tx = heroCX(), t = 0.9, vx = (tx - x) / t, vy = (h.y + 32 - y - 0.5 * 900 * t * t) / t; haz({ x: x - 8, y: y - 8, w: 16, h: 16, vx, vy, grav: 900, life: 2, atk: m.d.atk, pw: s.pw, kind: 'mag', draw: s.kind, solid: 1, poison: s.poison, one: 1 }); }
  else { let vx = m.face * s.sp, vy = 0; if (s.aim) { const a = Math.atan2(h.y + 32 - y, heroCX() - x); vx = Math.cos(a) * s.sp; vy = Math.sin(a) * s.sp; } haz({ x: x - 9, y: y - 6, w: 18, h: 12, vx, vy, life: 2, atk: m.d.atk, pw: s.pw, kind: 'mag', draw: s.kind, solid: 1, freeze: s.freeze, one: 1 }); }
  Snd.sfx(s.kind === 'ice' ? 'ishot' : 'throw');
}

// ---------- Enemy hazards / telegraphs ----------
function haz(o) { o.t = 0; o.vx = o.vx || 0; o.vy = o.vy || 0; World.haz.push(o); return o; }
function warn(x, y, w, h, dur, then, o = {}) { World.warns.push(Object.assign({ x, y, w, h, t: 0, dur, then }, o)); }
function hazUpdate(dt) {
  const h = World.hero;
  for (const o of World.haz) {
    o.t += dt; o.vy += (o.grav || 0) * dt; o.x += o.vx * dt; o.y += o.vy * dt;
    if (o.fx) o.fx(o, dt);
    if (o.solid) { const cx = o.x + o.w / 2, cy = o.y + o.h / 2; if (solidT(Math.floor(cx / TS), Math.floor(cy / TS)) || (o.vy > 0 && o.grav && platT(Math.floor(cx / TS), Math.floor((o.y + o.h) / TS)) && (o.y + o.h) % TS < 14)) { o.dead = 1; if (o.onEnd) o.onEnd(o); shatter(o); continue; } }
    if (o.t >= o.life) { o.dead = 1; if (o.onEnd) o.onEnd(o); continue; }
    if (o.delay && o.t < o.delay) continue;
    if (!h.dead && !o.harmless && ov(o.pad ? shrink(o, o.pad) : o, h)) { const was = h.inv; hurtHero(o.atk, o.kind || 'mag', o, o); if (o.one && was <= 0) { o.dead = 1; shatter(o); } }
  }
  World.haz = World.haz.filter(o => !o.dead);
  for (const w of World.warns) { w.t += dt; if (w.t >= w.dur) { w.dead = 1; if (w.then) w.then(w); } }
  World.warns = World.warns.filter(w => !w.dead);
}
function shatter(o) {
  const cols = o.draw === 'spore' ? POISON : o.draw === 'rock' ? ['#c8b8a8', '#8a7a6a', '#5a4a3a'] : o.draw === 'fireball' || o.draw === 'flame' || o.draw === 'magma' ? CURSE : ICE;
  emit(o.x + o.w / 2, o.y + o.h / 2, 10, { cols, smin: 30, smax: 140, size: 4, lmax: 0.4, grav: 200, layer: 1 });
}
function hurtHero(atk, kind = 'phys', src, o = {}) {
  const h = World.hero; if (h.dead || World.busy || P.hp <= 0) return;
  if (h.roll && h.roll.t < ROLL.inv) { if (!o.pct) perfectDodge(h); return; }
  if (h.inv > 0 || h.dash) return;
  const s = stats(), p = s.p;
  let d;
  if (o.pct) d = s.hp * o.pct;
  else {
    d = atk * (o.pw || 1) * rnd(0.9, 1.1);
    const df = (kind === 'phys' ? s.def : s.res) * (h.buffs.def ? 1 + h.buffs.def.v : 1);
    d *= 50 / (50 + df);
  }
  if (h.buffs.wall) d *= 1 - h.buffs.wall.red;
  if (p.dmgRed) d *= 1 - p.dmgRed;
  if (p.lowGuard && P.hp <= s.hp * 0.3) d *= 1 - p.lowGuard;
  if (h.buffs.bless) d *= 0.6;
  d = Math.max(1, Math.round(d));
  P.hp = Math.max(0, P.hp - d); h.inv = 0.7; h.hurtT = 0.2; h.combatT = 0;
  h.heat = Math.min(100, h.heat + 4 * (1 + (p.heatGain || 0)));
  floatW(heroCX(), h.y - 6, d, '#d08aff', 20, 1);
  Snd.sfx('hurt'); hitStop(0.05, true); if (d >= s.hp * 0.15) shake(4); // shake only for heavy blows
  const sx = src ? (src.x + (src.w || 0) / 2) : heroCX() - h.face;
  const dir = Math.sign(heroCX() - sx) || -h.face;
  kick(dir * 4, -2); fxMark('impact', heroCX() - dir * 6, h.y + h.h * 0.4, 0.1, { dir, big: d >= s.hp * 0.15, acc: '#c63a34' });
  pairHurt(src);
  if (!h.climb && !pairStand()) { h.vx = dir * 230; h.vy = -280; h.kb = 0.28; } // 어울림 힘+인내: no knockback on own lava (06c)
  if (o.freeze && Math.random() < o.freeze && !p.freezeImm) { h.st.slow = 2.5; floatW(heroCX(), h.y - 26, '빙결', '#9ad8ff', 15); }
  if (o.poison && Math.random() < o.poison) { h.st.poison = { t: 5, k: 0 }; floatW(heroCX(), h.y - 26, '중독', '#b0f060', 15); }
  if (p.counter && Math.random() < p.counter) A.counter();
  if (P.hp > 0) wpnOnHurt(src);
  if (P.hp <= 0) heroDown();
}
function heroDown() {
  const h = World.hero, s = stats();
  if (s.p.revive && h.featherT <= 0) {
    P.hp = Math.round(s.hp * s.p.revive); h.featherT = 180; h.inv = 3; Snd.sfx('heal'); flash('#ffb02e', 0.7);
    for (let i = 0; i < 60; i++) emit(heroCX(), h.y + 32, 1, { cols: [...HOLY, ...FIRE.slice(1, 4)], ang: -Math.PI / 2, spread: 1.2, smin: 80, smax: 260, size: 8, layer: 1 });
    toast('불사조 깃털 — 잿더미에서 다시 일어섰다!', '#ffb02e'); return;
  }
  h.dead = true; h.vx = 0; h.deadT = 0; P.hp = 0;
  Snd.sfx('die');
  const F = World.fight;
  if (F && F.canLose) { setTimeoutW(1.2, () => { World.fight = null; F.res('lose'); }); return; }
  const rr = F; World.fight = null;
  runScript(async () => { Snd.music('gameover'); await bw(1.6); if (rr) rr.res('lose'); await gameOver(); });
}
// Fights: resolve when every listed monster is dead
function fight(mons, o = {}) {
  return new Promise(res => {
    World.fight = { mons, res, canLose: o.canLose, boss: mons.find(m => m.boss) };
    if (o.arena) World.arena = o.arena;
    if (o.music) Snd.music(o.music);
    const b = World.busy; World.busy = 0; World.fightBusy = b;
    World.hero.atkLock = true;
  }).then(r => {
    World.busy = World.fightBusy || 0; World.arena = null; World.haz = []; World.warns = []; for (const m of World.mons) if (m.add) { m.alive = false; m.respawn = false; }
    if (r === 'lose') { // a fight the story lets Rian lose: one shared place to get him back on his feet (was only in the temple cultist fight)
      const h = World.hero;
      if (h) { h.dead = false; h.deadT = 0; h.vx = 0; h.inv = 2; h.st = {}; }
      P.hp = Math.max(P.hp, Math.floor(stats().hp / 2));
      for (const m of mons) if (m.alive) { m.alive = false; m.respawn = false; m.deadT = 9; emit(m.x + m.w / 2, m.y + m.h / 2, 10, { cols: ['#888', '#555'], layer: 1 }); }
    }
    return r;
  });
}
function fightCheck(dt) {
  const F = World.fight; if (!F) return;
  if (F.mons.every(m => !m.alive && (!m.boss || m.deadT > 2.2))) { World.fight = null; F.res('win'); }
}

// ---------- Bosses ----------
function bossUpdate(m, dt) {
  const B = m.boss, h = World.hero;
  if (B.move) B.move(m, dt); else { m.vy = Math.min(MAXFALL, m.vy + GRAV * dt); m.vx = approach(m.vx, 0, 600 * dt); physStep(m, dt); }
  const ph = (B.phases || [])[m.phase];
  if (ph && m.hp / m.max <= ph.hp) { m.phase++; m.inv = 1.2; World.shout = { text: ph.say, t: 0 }; flash('#ffffff', 0.5); Snd.sfx('roar'); shake(8); if (ph.pal) m.spr = monSprite(m.d.art, ph.pal); }
  if (!m.busy && !h.dead) {
    m.next -= dt;
    if (m.next <= 0) {
      const list = B.pats(m); let pk = pick(list); if (pk === m.last && list.length > 1) pk = pick(list); m.last = pk;
      m.busy = true;
      Promise.resolve(B[pk](m)).catch(e => console.error(e)).finally(() => { m.busy = false; m.next = (B.gap || 1.1) * (m.phase ? 0.75 : 1) * rnd(0.8, 1.2); });
    }
  }
  if (!h.dead && !m.noTouch && ov(shrink(m, 0.18), h)) hurtHero(m.d.atk, 'phys', m, {});
}
function bossDie(m) {
  m.deadT = 0; World.haz = []; World.warns = [];
  for (const o of World.mons) if (o.add && o.alive) { o.alive = false; o.respawn = false; emit(o.x + o.w / 2, o.y + o.h / 2, 10, { cols: ICE, layer: 1 }); }
  Snd.sfx('bigboom'); flash('#ffffff', 1); shake(12); slowMo(0.9, 0.2, 1);
  for (let i = 0; i < 8; i++) setTimeoutW(i * 0.2, () => { Snd.sfx('boom'); emit(m.x + rnd(0, m.w), m.y + rnd(0, m.h), 30, { cols: m.d.fire < 1 ? FIRE : [...ICE, '#fff'], smin: 60, smax: 260, size: 10, lmax: 0.8, layer: 1 }); });
  if (m.d.exp) setTimeoutW(1.6, () => { gainExpW(m.d.exp); dropGold(m.x + m.w / 2, m.y + m.h / 2, m.d.gold); });
  P.kills[m.id] = (P.kills[m.id] || 0) + 1;
  bossWeapon(m);
}
// pattern helpers
const alive = m => m.alive && !World.hero.dead;
function arenaFloor() { return World.arenaFloor; }
function spike(x, w, hh, delay, m, pw = 1.2, look = 'ice', o = {}) {
  const fy = o.fy ?? floorY(x, o.fromY ?? (World.hero.y));
  warn(x - w / 2, fy - 10, w, 10, delay, () => { if (!m.alive) return; Snd.sfx(look === 'root' ? 'quake' : 'ice'); haz({ x: x - w / 2, y: fy - hh, w, h: hh, life: 0.5, atk: m.d.atk, pw, kind: 'phys', draw: 'spike', look, freeze: look === 'ice' ? 0.3 : 0, pad: 0.1 }); emit(x, fy, 14, { cols: look === 'root' ? ['#8a6a4a', '#5a4a3a', '#4a7a3a'] : ICE, ang: -Math.PI / 2, spread: 0.5, smin: 80, smax: 260, grav: 400, layer: 1 }); }, { kind: 'floor' });
}
function icicle(x, m, delay = 0.7, pw = 1.1, look = 'icicle') {
  const top = World.cam.y + 4;
  warn(x - 12, top, 24, 8, delay, () => { if (!m.alive) return; haz({ x: x - 9, y: top - 10, w: 18, h: 30, vy: 100, grav: 1300, life: 3, atk: m.d.atk, pw, kind: 'phys', draw: look, solid: 1, one: 1, freeze: look === 'icicle' ? 0.25 : 0, onEnd: o => Snd.sfx('ice') }); }, { kind: 'drop' });
}
function eshot(x, y, ang, sp, m, pw = 1, draw = 'ice', o = {}) { return haz(Object.assign({ x: x - 9, y: y - 9, w: 18, h: 18, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 4, atk: m.d.atk, pw, kind: 'mag', draw, one: 1, solid: o.solid ?? 0, freeze: draw === 'ice' ? 0.15 : 0, pad: 0.15 }, o)); }
function shockwave(x, fy, dir, m, pw = 1.2, sp = 330, look = 'wave') { return haz({ x: x - 15, y: fy - 30, w: 30, h: 30, vx: dir * sp, life: 2.4, atk: m.d.atk, pw, kind: 'phys', draw: look, dir, fx: o => { if (Math.random() < 0.5) emit(o.x + 15, o.y + 30, 1, { cols: look === 'wave' ? ['#fff', '#c8e8ff', '#8ac0f0'] : FIRE, ang: -Math.PI / 2, spread: 0.4, smin: 60, smax: 140, grav: 400, size: 4, lmax: 0.4, layer: 1 }); if (o.x < World.arena[0] - 30 || o.x > World.arena[1]) o.dead = 1; } }); }
function aimAt(x, y) { const h = World.hero; return Math.atan2(h.y + 32 - y, heroCX() - x); }
function addMon(id, x, y, m) { const live = World.mons.filter(o => o.add && o.alive).length; if (live >= 4) return; const a = spawnMon(id, x, y, { add: 1, respawn: false, angry: 30, spawnT: 0.5 }); emit(x, y - 20, 20, { cols: ICE, layer: 1 }); return a; }
function floorBand(m, delay, pw, look = 'frost', hh = 44) {
  const [x0, x1] = World.arena, fy = World.arenaFloor;
  warn(x0, fy - hh, x1 - x0, hh, delay, () => { if (!m.alive) return; Snd.sfx(look === 'fire' ? 'bigboom' : 'ice'); flash(look === 'fire' ? '#ff7a1a' : '#bfe8ff', 0.5); shake(10); haz({ x: x0, y: fy - hh, w: x1 - x0, h: hh, life: 0.8, atk: m.d.atk, pw, kind: 'mag', draw: look === 'fire' ? 'firefloor' : 'frostfloor', freeze: look === 'fire' ? 0 : 0.6 }); for (let i = 0; i < 80; i++) emit(rnd(x0, x1), fy - rnd(0, hh), 1, { cols: look === 'fire' ? FIRE : ICE, ang: -Math.PI / 2, spread: 0.4, smin: 60, smax: 240, size: 8, lmax: 0.7, layer: 1 }); }, { big: 1, label: '발판 위로 피하라!' });
}
async function teleport(m, x, y) {
  m.fade = 1; Snd.sfx('warp'); emit(m.x + m.w / 2, m.y + m.h / 2, 20, { cols: ICE, smin: 40, smax: 160, layer: 1 }); m.noTouch = true;
  if (!await bwA(m, 0.35)) return false;
  m.x = x - m.w / 2; m.y = y - m.h; m.fade = 2; emit(x, y - m.h / 2, 20, { cols: ICE, smin: 40, smax: 160, layer: 1 });
  if (!await bwA(m, 0.3)) return false;
  m.fade = 0; m.noTouch = false; return true;
}
async function bwA(m, t) { await bw(t); return alive(m); }
const BOSS = {
  treant: {
    phases: [{ hp: 0.5, say: '썩은뿌리: 끄으으… 차가워… 불… 꺼져라…!' }],
    init(m) { m.face = -1; },
    move(m, dt) { m.vy = Math.min(MAXFALL, m.vy + GRAV * dt); m.vx = 0; physStep(m, dt); m.face = Math.sign(heroCX() - m.x - m.w / 2) || m.face; },
    pats: m => m.phase ? ['roots', 'spores', 'frost', 'roots', 'summon'] : ['roots', 'spores', 'roots', 'summon'],
    async roots(m) { const n = m.phase ? 5 : 3; for (let i = 0; i < n; i++) { spike(heroCX(), 56, 84, m.phase ? 0.6 : 0.8, m, 1.2, 'root'); if (!await bwA(m, m.phase ? 0.35 : 0.5)) return; } await bwA(m, 0.6); },
    async spores(m) { Snd.sfx('throw'); const x = m.x + 30, y = m.y + 40; for (let i = 0; i < (m.phase ? 7 : 5); i++) { const tx = heroCX() + (i - 2) * 50, t = 1.0, vx = (tx - x) / t, vy = (World.arenaFloor - 10 - y - 0.5 * 700 * t * t) / t; haz({ x: x - 9, y: y - 9, w: 18, h: 18, vx, vy, grav: 700, life: 3, atk: m.d.atk, pw: 0.9, kind: 'mag', draw: 'spore', solid: 1, poison: 0.5, one: 1 }); } await bwA(m, 1); },
    async frost(m) { for (let i = 0; i < 7; i++) { icicle(rnd(World.arena[0] + 30, World.arena[1] - 160), m, 0.7); if (!await bwA(m, 0.18)) return; } await bwA(m, 1); },
    async summon(m) { Snd.sfx('roar'); for (let i = 0; i < 2; i++) addMon(m.phase ? 'shroom' : 'slime', m.x - 40 - i * 70, World.arenaFloor, m); await bwA(m, 0.8); },
  },
  crystal: {
    phases: [{ hp: 0.5, say: '이프리트의 갈기에서 용암이 끓어넘친다!' }],
    init(m) { m.face = -1; },
    move(m, dt) { m.vy = Math.min(MAXFALL, m.vy + GRAV * dt); if (m.walkT > 0) { m.walkT -= dt; m.face = Math.sign(heroCX() - m.x - m.w / 2) || m.face; m.vx = m.face * (m.phase ? 90 : 60); } else m.vx = 0; physStep(m, dt); },
    pats: m => m.phase ? ['stomp', 'laser', 'rain', 'laser2', 'stomp'] : ['stomp', 'laser', 'rain'],
    async stomp(m) { m.walkT = 1.2; if (!await bwA(m, 1.2)) return; m.shake = 0.5; if (!await bwA(m, 0.5)) return; Snd.sfx('quake'); shake(8); const fy = m.y + m.h; shockwave(m.x + m.w / 2, fy, -1, m, 1.2, 320, 'firewave'); shockwave(m.x + m.w / 2, fy, 1, m, 1.2, 320, 'firewave'); if (m.phase) { await bwA(m, 0.6); shockwave(m.x + m.w / 2, fy, -1, m, 1.2, 380, 'firewave'); shockwave(m.x + m.w / 2, fy, 1, m, 1.2, 380, 'firewave'); } await bwA(m, 0.8); },
    async laser(m, yy) { const y = yy ?? World.hero.y + 20; const [x0, x1] = World.arena; m.face = Math.sign(heroCX() - m.x - m.w / 2) || m.face; warn(x0, y - 14, x1 - x0, 28, 1.0, () => { if (!m.alive) return; Snd.sfx('fire'); haz({ x: x0, y: y - 14, w: x1 - x0, h: 28, life: 0.45, atk: m.d.atk, pw: 1.3, kind: 'mag', draw: 'lavabeam' }); }, { kind: 'beam' }); await bwA(m, 1.6); },
    async laser2(m) { const fy = World.arenaFloor; this.laser(m, fy - 20); await bwA(m, 0.7); await this.laser(m, fy - 110); },
    async rain(m) { for (let i = 0; i < (m.phase ? 9 : 6); i++) { icicle(rnd(World.arena[0] + 20, World.arena[1] - 20), m, 0.7, 1.1, 'magma'); if (!await bwA(m, 0.16)) return; } await bwA(m, 1); },
  },
  giant: {
    phases: [{ hp: 0.4, say: '하르둔: 작은 불씨 따위가아아아!! 눈사태로 묻어주마!' }],
    init(m) { m.face = -1; },
    move(m, dt) { m.vy = Math.min(MAXFALL, m.vy + GRAV * dt); m.vx = 0; physStep(m, dt); m.face = Math.sign(heroCX() - m.x - m.w / 2) || m.face; },
    pats: m => m.phase ? ['slam', 'breath', 'avalanche', 'icicles', 'avalanche'] : ['slam', 'breath', 'avalanche', 'icicles'],
    async slam(m) { const fy = m.y + m.h, x = m.x + m.w / 2 + m.face * (m.w / 2 + 70); warn(x - 90, fy - 70, 180, 70, 0.8, () => { if (!m.alive) return; Snd.sfx('quake'); shake(10); haz({ x: x - 90, y: fy - 70, w: 180, h: 70, life: 0.2, atk: m.d.atk, pw: 1.8, kind: 'phys', draw: 'smash' }); shockwave(x, fy, -1, m, 1.1, 300); shockwave(x, fy, 1, m, 1.1, 300); emit(x, fy, 30, { cols: ['#fff', '#c8e8ff'], ang: -Math.PI / 2, spread: 1, smin: 80, smax: 260, grav: 500, layer: 1 }); }); await bwA(m, 1.6); },
    async breath(m) { const fy = m.y + m.h, len = 340, x0 = m.face > 0 ? m.x + m.w * 0.6 : m.x + m.w * 0.4 - len; warn(x0, fy - 90, len, 90, 0.9, () => { if (!m.alive) return; Snd.sfx('ice'); const hz = haz({ x: x0, y: fy - 90, w: len, h: 90, life: 1.3, atk: m.d.atk, pw: 0.8, kind: 'mag', freeze: 0.7, fx: o => { for (let i = 0; i < 5; i++) emit(m.x + m.w / 2 + m.face * m.w * 0.3, m.y + m.h * 0.3, 1, { cols: ICE, ang: m.face > 0 ? 0.35 : Math.PI - 0.35, spread: 0.35, smin: 250, smax: 420, size: 10, lmax: 0.8, grav: 100, layer: 1 }); } }); void hz; }); await bwA(m, 2.4); },
    async avalanche(m) { Snd.sfx('roar'); const n = m.phase ? 3 : 2; for (let i = 0; i < n; i++) { const fy = World.arenaFloor, sx = m.face < 0 ? m.x - 30 : m.x + m.w + 30; haz({ x: sx - 26, y: fy - 52, w: 52, h: 52, vx: m.face * 250, life: 4, atk: m.d.atk, pw: 1.4, kind: 'phys', draw: 'snowball', pad: 0.1, fx: o => { o.rot = (o.rot || 0) + o.vx * 0.0006; if (o.x < World.arena[0] - 60 || o.x > World.arena[1] + 10) o.dead = 1; } }); if (!await bwA(m, 1.1)) return; } await bwA(m, 0.6); },
    async icicles(m) { for (let i = 0; i < (m.phase ? 10 : 7); i++) { icicle(rnd(World.arena[0] + 20, World.arena[1] - 100), m, 0.7); if (!await bwA(m, 0.15)) return; } await bwA(m, 0.8); },
  },
  sirin: {
    phases: [{ hp: 0.5, say: '시린: 카엘님의 꿈을… 더럽히게 둘 수는 없다!' }],
    gap: 1.0,
    init(m) { m.fly = true; m.ghost = true; },
    move(m, dt) { m.face = Math.sign(heroCX() - m.x - m.w / 2) || m.face; m.y += Math.sin(m.t * 2) * 12 * dt; },
    pats: m => m.phase ? ['spears', 'prison', 'blink', 'blizzard', 'spears', 'call'] : ['spears', 'prison', 'blink'],
    async blink(m) { const [x0, x1] = World.arena, fy = World.arenaFloor; const spots = [[x0 + 90, fy - 150], [x1 - 90, fy - 150], [(x0 + x1) / 2, fy - 200], [x0 + 140, fy - 40], [x1 - 140, fy - 40]]; const s = pick(spots); await teleport(m, s[0], s[1]); await bwA(m, 0.3); },
    async spears(m) { const n = m.phase ? 3 : 2; for (let k = 0; k < n; k++) { const x = m.x + m.w / 2, y = m.y + m.h * 0.4, a = aimAt(x, y); Snd.sfx('ishot'); for (let i = -2; i <= 2; i++) eshot(x, y, a + i * 0.16, 300, m, 1); if (!await bwA(m, 0.6)) return; } await bwA(m, 0.6); },
    async prison(m) { for (let i = 0; i < 3; i++) { spike(heroCX(), 60, 90, 0.7, m, 1.3, 'ice'); if (!await bwA(m, 0.45)) return; } await bwA(m, 0.7); },
    async blizzard(m) { for (let i = 0; i < 12; i++) { icicle(rnd(World.arena[0] + 20, World.arena[1] - 20), m, 0.6); if (!await bwA(m, 0.14)) return; } await bwA(m, 0.6); },
    async call(m) { Snd.sfx('warp'); addMon('wisp', World.arena[0] + 100, World.arenaFloor - 120, m); addMon('wisp', World.arena[1] - 100, World.arenaFloor - 120, m); await bwA(m, 0.8); },
  },
  kael: {
    phases: [{ hp: 0.6, say: '카엘: 아직도 일어서는 건가. 그 불이… 그렇게 소중하냐!' }, { hp: 0.3, say: '카엘: 서리골의 밤을… 그 비명을… 다시는…!' }],
    gap: 0.9,
    init(m) { m.fly = true; m.ghost = true; },
    move(m, dt) { m.face = Math.sign(heroCX() - m.x - m.w / 2) || m.face; m.y += Math.sin(m.t * 2.2) * 14 * dt; },
    pats: m => m.phase >= 2 ? ['fan', 'zero', 'blink', 'patch', 'fan', 'perma', 'zero'] : m.phase ? ['fan', 'perma', 'blink', 'patch', 'prison'] : ['fan', 'blink', 'patch', 'prison'],
    blink: async m => BOSS.sirin.blink(m),
    prison: async m => { for (let i = 0; i < 3; i++) { spike(heroCX(), 60, 96, 0.6, m, 1.3, 'ice'); if (!await bwA(m, 0.4)) return; } await bwA(m, 0.6); },
    async fan(m) { const x = m.x + m.w / 2, y = m.y + m.h * 0.4, a = aimAt(x, y); Snd.sfx('ishot'); for (let i = -3; i <= 3; i++) eshot(x, y, a + i * 0.2, 280, m, 1.1); await bwA(m, 1.0); },
    async perma(m) { for (let k = 0; k < 4; k++) { const x = m.x + m.w / 2, y = m.y + m.h * 0.4; Snd.sfx('ishot'); for (let i = 0; i < 10; i++) eshot(x, y, i / 10 * Math.PI * 2 + k * 0.3, 200, m, 0.9); if (!await bwA(m, 0.5)) return; } await bwA(m, 0.6); },
    async patch(m) { for (let i = 0; i < 3; i++) { const x = clamp(heroCX() + rnd(-160, 160), World.arena[0] + 40, World.arena[1] - 40), fy = floorY(x, World.hero.y); warn(x - 50, fy - 16, 100, 16, 0.7, () => { if (!m.alive) return; Snd.sfx('ice'); haz({ x: x - 50, y: fy - 22, w: 100, h: 22, life: 3.5, atk: m.d.atk, pw: 0.6, kind: 'mag', draw: 'frostpatch', freeze: 0.8 }); }); } await bwA(m, 1.2); },
    async zero(m) { World.shout = { text: '카엘의 주위로 모든 열기가 빨려 들어간다…!', t: 0 }; floorBand(m, 2.2, 2.2, 'frost'); await bwA(m, 3.4); },
  },
  heart: {
    phases: [{ hp: 0.66, say: '겨울의 심장: 불꽃이여… 너희는 언제나 잠깐 타오르다 꺼지지.', pal: 'heart2' }, { hp: 0.33, say: '겨울의 심장: 모든 것은 결국 얼어붙는다. 별조차도!' }],
    gap: 0.8,
    init(m) { m.fly = true; m.ghost = true; m.cy = m.y - 30; },
    move(m, dt) { m.y = m.cy + Math.sin(m.t * 1.5) * 16; m.x += Math.sin(m.t * 0.7) * 30 * dt; m.face = -1; },
    pats: m => m.phase >= 2 ? ['ring', 'spiral', 'pillars', 'end', 'rain', 'ring', 'end'] : m.phase ? ['ring', 'spiral', 'pillars', 'rain'] : ['ring', 'pillars', 'rain'],
    async ring(m) { const n = m.phase ? 3 : 2; for (let k = 0; k < n; k++) { const x = m.x + m.w / 2, y = m.y + m.h / 2; Snd.sfx('ishot'); for (let i = 0; i < 14; i++) eshot(x, y, i / 14 * Math.PI * 2 + k * 0.22, 170, m, 1); if (!await bwA(m, 0.7)) return; } await bwA(m, 0.6); },
    async spiral(m) { for (let i = 0; i < 36; i++) { const x = m.x + m.w / 2, y = m.y + m.h / 2; eshot(x, y, i * 0.42, 190, m, 0.9); eshot(x, y, i * 0.42 + Math.PI, 190, m, 0.9); if (i % 4 === 0) Snd.sfx('ishot'); if (!await bwA(m, 0.07)) return; } await bwA(m, 0.8); },
    async pillars(m) { const xs = []; for (let i = 0; i < 4; i++) xs.push(rnd(World.arena[0] + 40, World.arena[1] - 40)); xs.push(heroCX()); for (const x of xs) spike(x, 60, 150, 1.0, m, 1.3, 'ice', { fy: World.arenaFloor }); await bwA(m, 1.6); },
    async rain(m) { for (let i = 0; i < 12; i++) { icicle(rnd(World.arena[0] + 20, World.arena[1] - 20), m, 0.6); if (!await bwA(m, 0.12)) return; } await bwA(m, 0.6); },
    async end(m) { World.shout = { text: '심장이 거대하게 수축한다…!', t: 0 }; floorBand(m, 2.2, 2.4, 'frost'); await bwA(m, 3.4); },
  },
  dragon: {
    phases: [{ hp: 0.5, say: '이그나르: 좋다, 작은 화로지기여! 진짜 불을 보여주마!' }],
    gap: 0.9,
    init(m) { m.fly = true; m.ghost = true; m.tx = m.x; m.ty = m.y; },
    move(m, dt) { m.x = lerp(m.x, m.tx, Math.min(1, dt * (m.fast || 2.5))); m.y = lerp(m.y, m.ty + Math.sin(m.t * 2) * 10, Math.min(1, dt * (m.fast || 2.5))); if (!m.lockFace) m.face = Math.sign(heroCX() - m.x - m.w / 2) || m.face; },
    pats: m => m.phase ? ['breath', 'dive', 'meteors', 'heaven', 'breath', 'dive'] : ['breath', 'dive', 'meteors', 'fireballs'],
    async fly(m, side) { const [x0, x1] = World.arena; m.tx = (side < 0 ? x0 + 30 : x1 - 30 - m.w); m.ty = World.arenaFloor - 260; Snd.sfx('wing'); return bwA(m, 1.0); },
    async breath(m) { const side = heroCX() < (World.arena[0] + World.arena[1]) / 2 ? 1 : -1; if (!await this.fly(m, side)) return; m.lockFace = true; m.face = -side; const [x0, x1] = World.arena, fy = World.arenaFloor; const span = x1 - x0; for (let i = 0; i < 8; i++) { const x = side > 0 ? x1 - 120 - i * span / 9 : x0 + 120 + i * span / 9; warn(x - 40, fy - 60, 80, 60, 0.5, () => { if (!m.alive) return; Snd.sfx('fire'); haz({ x: x - 40, y: fy - 70, w: 80, h: 70, life: 0.5, atk: m.d.atk, pw: 1.1, kind: 'mag', draw: 'flame' }); for (let k = 0; k < 14; k++) emit(x, fy - 40, 1, { smin: 60, smax: 200, size: 10, lmax: 0.6, layer: 1 }); }); for (let k = 0; k < 8; k++) emit(m.x + m.w / 2 + m.face * m.w * 0.4, m.y + m.h * 0.45, 1, { ang: Math.atan2(fy - 40 - m.y, x - m.x), spread: 0.15, smin: 300, smax: 500, size: 10, lmax: 0.5, layer: 1 }); if (!await bwA(m, 0.16)) { m.lockFace = false; return; } } await bwA(m, 0.8); m.lockFace = false; },
    async dive(m) { const x = heroCX(); m.tx = x - m.w / 2; m.ty = World.arenaFloor - 300; if (!await bwA(m, 0.7)) return; warn(x - m.w / 2, World.arena ? World.arenaFloor - 300 : 0, m.w, 300, 0.7, null, { kind: 'col' }); if (!await bwA(m, 0.7)) return; m.fast = 9; m.ty = World.arenaFloor - m.h; Snd.sfx('dash'); if (!await bwA(m, 0.35)) { m.fast = 0; return; } Snd.sfx('quake'); shake(10); shockwave(m.x + m.w / 2, World.arenaFloor, -1, m, 1.1, 360, 'firewave'); shockwave(m.x + m.w / 2, World.arenaFloor, 1, m, 1.1, 360, 'firewave'); if (!await bwA(m, 0.6)) { m.fast = 0; return; } m.fast = 3; m.ty = World.arenaFloor - 260; await bwA(m, 0.8); m.fast = 0; },
    async meteors(m) { for (let i = 0; i < 9; i++) { icicle(rnd(World.arena[0] + 20, World.arena[1] - 20), m, 0.7, 1.2, 'firedrop'); if (!await bwA(m, 0.14)) return; } await bwA(m, 0.8); },
    async fireballs(m) { for (let k = 0; k < 3; k++) { const x = m.x + m.w / 2 + m.face * m.w * 0.4, y = m.y + m.h * 0.45; Snd.sfx('fire'); for (let i = -1; i <= 1; i++) eshot(x, y, aimAt(x, y) + i * 0.25, 260, m, 1.1, 'fireball', { w: 24, h: 24 }); if (!await bwA(m, 0.55)) return; } await bwA(m, 0.6); },
    async heaven(m) { World.shout = { text: '이그나르가 숨을 깊이 들이마신다… 발판 위로!', t: 0 }; m.tx = (World.arena[0] + World.arena[1]) / 2 - m.w / 2; m.ty = World.arenaFloor - 330; floorBand(m, 2.4, 2.4, 'fire', 50); await bwA(m, 3.6); },
  },
};

// ---------- Drawing helpers for combat objects ----------
function monSpr(m) {
  if (m.d.look) { const fr = m.fly || Math.abs(m.vx) < 5 ? 0 : [1, 0, 2, 0][Math.floor(m.t * 8) % 4]; const key = m.d.look + (m.face > 0 ? 2 : 1) + fr; const n = charSprite(m.d.look, m.face > 0 ? 2 : 1, fr); if (!monCache['w' + key]) monCache['w' + key] = silhouette(n, '#ffffff'); return [n, monCache['w' + key]]; }
  const s = m.spr; if (m.face < 0) { if (!s.nf) { s.nf = flipH(s.n); s.wf = flipH(s.w); } return [s.nf, s.wf]; }
  return [s.n, s.w];
}
const whiteCache = new Map();
function whiteOf(c) { let t = whiteCache.get(c); if (!t) { t = silhouette(c, '#ffffff'); whiteCache.set(c, t); } return t; }
function drawMonAsset(m, cx, cy) {
  const sp = m.d.sp, attacking = sp.atk && (m.st === 'wind' || m.st === 'cast' || m.atkAnim > 0);
  const running = sp.run && Math.abs(m.vx) > 60;
  const gp = sp.gm ? gmPose(m, sp) : null; // drawn motion strips pick a frame by what the monster is doing (11zu_mobmotion)
  const key = gp ? gp[0] : attacking ? sp.atk : running ? sp.run : sp.key, man = ASSET_MAN[key], bb = animBBox(sp.key), s = sp.ds ? sp.ds : m.sc <= 1.2 ? (bb.h > bb.w * 1.1 ? BODY_K : 1) : Math.round(m.sc); /* people-shaped ones grow with the hero, beasts stay */ // integer draw scale keeps the pixel grid (hitbox still uses m.sc)
  const fi = gp ? gp[1] % man.n : Math.floor((attacking ? (m.atkT || m.t) : m.t) * (sp.fps || 8)) % man.n;
  const flip = sp.fl ? m.face > 0 : m.face < 0;
  const bx = m.x + m.w / 2 - cx, by = m.y + m.h - cy;
  const ox = gp ? 0 : (man.fw / 2 - (bb.x + bb.w / 2)) * s * (flip ? -1 : 1) * (key === sp.key ? 1 : 0);
  const oy = gp ? 2 * s : (man.fh - (bb.y + bb.h)) * s * (key === sp.key ? 1 : 0) + (key !== sp.key ? (man.fh - ASSET_MAN[sp.key].fh) * 0 : 0);
  let x = bx + ox, y = by + oy + (m.fly && !m.boss ? Math.sin(m.t * 6) * 3 : 0);
  if (m.st === 'wind' || m.shake) x += rnd(-2, 2) > 0 ? 2 : -2;
  if (m.hurtT > 0 && m.hitDir) x += m.hitDir * (m.hurtT > 0.07 ? 4 : 2);
  const a = !m.alive ? (m.boss ? Math.max(0, 1 - m.deadT / 2.2) : qa(Math.max(0, 1 - m.deadT / 0.4))) : m.spawnT > 0 ? 1 - m.spawnT / 0.6 : m.fade === 1 ? 0.3 : m.fade === 2 ? 0.6 : m.ghost && !m.boss ? 0.85 : 1;
  if (!m.fly) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(Math.round(bx - m.w / 2 + 4), Math.round(by - 3), m.w - 8, 4); }
  const flash = m.hurtT > 0 || (!m.alive && !m.boss && m.deadT < 0.1) || (m.st === 'wind' && Math.floor(gameTime * 20) % 2);
  if (flash) {
    const fr = animFrame(key, fi, sp.mode); const w = man.fw * s, h = man.fh * s;
    ctx.globalAlpha = a; ctx.save(); ctx.translate(R2(x - w / 2) + (flip ? w : 0), R2(y - h)); if (flip) ctx.scale(-1, 1); ctx.drawImage(whiteOf(fr), 0, 0, w, h); ctx.restore(); ctx.globalAlpha = 1;
  } else { if (m.elite) { const fr = animFrame(key, fi, sp.mode); ctx.globalAlpha = a; eliteOutline(m, fr, x - man.fw * s / 2, y - man.fh * s, man.fw * s, man.fh * s, flip); ctx.globalAlpha = 1; } drawAnim(key, fi, x, y, { scale: s, flip, mode: sp.mode, alpha: a }); }
  if (m.burn && m.alive) { const fr = animFrame(key, fi, sp.mode), w = man.fw * s, h = man.fh * s; ctx.globalAlpha = a * 0.3; ctx.save(); ctx.translate(R2(x - w / 2) + (flip ? w : 0), R2(y - h)); if (flip) ctx.scale(-1, 1); ctx.drawImage(tintFire(fr), 0, 0, w, h); ctx.restore(); ctx.globalAlpha = 1; }
  if (!m.boss && !m.elite && m.alive && m.hp < m.max) { const bw2 = Math.max(30, m.w); bar(m.x + m.w / 2 - bw2 / 2 - cx, m.y - 10 - cy, bw2, 4, m.hp, m.max, '#e8504a'); }
}
function drawMon(m, cx, cy) {
  if (!m.alive && (m.boss ? m.deadT > 2.2 : m.deadT > 0.4)) return;
  if (m.d.sp && m.d.sp.key && ASSET_MAN[m.d.sp.key]) return drawMonAsset(m, cx, cy);
  if (m.d.sp && m.d.sp.hero) { drawHeroSprite(m, cx, cy, m.d.sp.hero); if (!m.boss && !m.elite && m.alive && m.hp < m.max) { const bw2 = 40; bar(m.x + m.w / 2 - 20 - cx, m.y - 10 - cy, bw2, 4, m.hp, m.max, '#e8504a'); } return; }
  const [n, wh] = monSpr(m);
  const sw = n.width * m.sc, sh = n.height * m.sc;
  let x = m.x + m.w / 2 - sw / 2 - cx, y = m.y + m.h - sh - cy + (m.fly ? sh * 0.1 : 0);
  if (!m.fly) { const sq = m.d.ai === 'hop' ? (m.onGround ? Math.sin(m.t * 10) * 0.04 : -0.08) : 0; if (sq) { y += sh * sq; } }
  if (m.st === 'wind' || m.shake) { x += rnd(-2, 2); }
  if (m.hurtT > 0 && m.hitDir) x += m.hitDir * (m.hurtT > 0.07 ? 4 : 2);
  if (m.fly && !m.boss) y += Math.sin(m.t * 6) * 3;
  ctx.globalAlpha = !m.alive ? (m.boss ? Math.max(0, 1 - m.deadT / 2.2) : qa(Math.max(0, 1 - m.deadT / 0.4))) : m.spawnT > 0 ? 1 - m.spawnT / 0.6 : m.fade === 1 ? 0.3 : m.fade === 2 ? 0.6 : m.ghost && !m.boss ? 0.8 : 1;
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; if (!m.fly) ctx.fillRect(Math.round(m.x - cx + 4), Math.round(m.y + m.h - cy - 3), m.w - 8, 4);
  if (m.elite) eliteOutline(m, n, x, y, sw, sh, false);
  ctx.drawImage(m.hurtT > 0 || (!m.alive && !m.boss && m.deadT < 0.1) || (m.st === 'wind' && Math.floor(gameTime * 20) % 2) ? wh : n, R2(x), R2(y), R2(sw), R2(sh));
  if (m.burn) { ctx.globalAlpha *= 0.25; ctx.drawImage(tintFire(n), R2(x), R2(y), R2(sw), R2(sh)); }
  ctx.globalAlpha = 1;
  if (!m.boss && !m.elite && m.alive && m.hp < m.max) { const bw2 = Math.max(30, m.w); bar(m.x + m.w / 2 - bw2 / 2 - cx, m.y - 10 - cy, bw2, 4, m.hp, m.max, '#e8504a'); }
}
const fireTintCache = new Map();
function tintFire(c) { let t = fireTintCache.get(c); if (!t) { t = silhouette(c, '#ff7a1a'); fireTintCache.set(c, t); } return t; }
function drawHits(cx, cy, back) {
  for (const o of World.hits) {
    if (o.delay && o.t < o.delay) continue;
    if (!!HIT_BACK[o.draw] !== !!back) continue;
    const x = Math.round(o.x - cx), y = Math.round(o.y - cy), k = o.t / Math.max(0.01, o.life + (o.delay || 0));
    if (HITDRAW[o.draw]) { HITDRAW[o.draw](o, x, y, k); continue; }
    switch (o.draw) {
      case 'bolt': ctx.fillStyle = '#ff7a1a'; ctx.fillRect(x - 9, y - 5, 18, 10); ctx.fillStyle = '#ffd040'; ctx.fillRect(x - 6, y - 3, 12, 6); ctx.fillStyle = '#fffbe0'; ctx.fillRect(x - 2 + Math.sign(o.vx) * 3, y - 2, 5, 4); break;
      case 'ball': { const r = 12 + Math.sin(o.t * 30) * 2; ctx.fillStyle = '#e8401c'; ctx.fillRect(x - r, y - r + 4, r * 2, r * 2 - 8); ctx.fillRect(x - r + 4, y - r, r * 2 - 8, r * 2); ctx.fillStyle = '#ffb02e'; ctx.fillRect(x - r + 5, y - r + 5, r * 2 - 10, r * 2 - 10); ctx.fillStyle = '#fffbe0'; ctx.fillRect(x - 4, y - 4, 8, 8); break; }
      case 'meteor': { ctx.fillStyle = '#5a2a1a'; ctx.fillRect(x - 16, y - 16, 32, 32); ctx.fillStyle = '#e8401c'; ctx.fillRect(x - 12, y - 12, 24, 24); ctx.fillStyle = '#ffb02e'; ctx.fillRect(x - 6, y - 8, 12, 12); break; }
      case 'bomb': ctx.fillStyle = '#2a2a3a'; ctx.fillRect(x - 8, y - 8, 16, 16); ctx.fillStyle = '#5a5a6a'; ctx.fillRect(x - 6, y - 6, 4, 4); ctx.fillStyle = Math.floor(o.t * 16) % 2 ? '#ffe066' : '#ff7a1a'; ctx.fillRect(x + 2, y - 12, 4, 4); break;
      case 'boom': { const r = o.w * 0.5 * (0.6 + k * 0.6); ctx.globalAlpha = 1 - k; ctx.fillStyle = '#ffb02e'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#fffbe0'; ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; break; }
      case 'pillar': { const t2 = (o.t - (o.delay || 0)) / o.life; ctx.globalAlpha = 1 - t2 * 0.6; ctx.fillStyle = '#e8401c'; ctx.fillRect(x - 30, y - o.h / 2, 60, o.h); ctx.fillStyle = '#ffb02e'; ctx.fillRect(x - 20, y - o.h / 2, 40, o.h); ctx.fillStyle = '#fffbe0'; ctx.fillRect(x - 8, y - o.h / 2, 16, o.h); ctx.globalAlpha = 1; break; }
      case 'beam': { const a = 1 - k; ctx.globalAlpha = a; ctx.fillStyle = '#ffd050'; ctx.fillRect(x - o.w / 2, y - 12, o.w, 24); ctx.fillStyle = '#fffbe0'; ctx.fillRect(x - o.w / 2, y - 6, o.w, 12); ctx.fillStyle = '#ffffff'; ctx.fillRect(x - o.w / 2, y - 2, o.w, 4); ctx.globalAlpha = 1; break; }
      case 'slash': case 'dragonslash': {
        const R = o.draw === 'dragonslash' ? 200 : o.big ? 56 : 42, d = o.dir || 1; ctx.globalAlpha = 1 - k; ctx.strokeStyle = o.draw === 'dragonslash' ? '#ff5a1a' : '#ffd040'; ctx.lineWidth = o.draw === 'dragonslash' ? 28 : 8;
        ctx.beginPath(); const c0 = x - d * (o.draw === 'dragonslash' ? 150 : 24); if (d > 0) ctx.arc(c0, y, R, -1.2 + k * 0.4, 1.2 + k * 0.4); else ctx.arc(c0, y, R, Math.PI - 1.2 - k * 0.4, Math.PI + 1.2 - k * 0.4); ctx.stroke();
        ctx.strokeStyle = '#fffbe0'; ctx.lineWidth = o.draw === 'dragonslash' ? 10 : 3; ctx.stroke(); ctx.globalAlpha = 1; break;
      }
      case 'crescent': { const d = o.dir || 1; ctx.strokeStyle = '#ff7a1a'; ctx.lineWidth = 8; ctx.beginPath(); if (d > 0) ctx.arc(x - 16, y, 28, -1.1, 1.1); else ctx.arc(x + 16, y, 28, Math.PI - 1.1, Math.PI + 1.1); ctx.stroke(); ctx.strokeStyle = '#fffbe0'; ctx.lineWidth = 3; ctx.stroke(); break; }
      case 'sun': { // flat stepped sun that swells as it falls (no gradient)
        const r = R2(34 + o.t * 30 + (Math.floor(o.t * 12) % 2) * 3);
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + o.t * 1.5, r1 = r * (i % 2 ? 1.5 : 1.8); pxLine(x + Math.cos(a) * r * 1.05, y + Math.sin(a) * r * 1.05, x + Math.cos(a) * r1, y + Math.sin(a) * r1, i % 2 ? '#ef6a3a' : '#ffa630', 4); }
        pxDisc(x, y, r * 1.12, '#ef6a3a'); pxDisc(x, y, r, '#ffa630'); pxDisc(x, y, r * 0.72, '#ffe070'); pxDisc(x, y, r * 0.4, '#fffaf0'); break; }
      case 'phoenix': { ctx.save(); ctx.translate(x, y); const fl = Math.sin(o.t * 24) * 0.5; ctx.fillStyle = '#ff9a2a'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-80, s * (90 + fl * 30)); ctx.lineTo(-20, s * 20); ctx.fill(); } ctx.fillStyle = '#fff3b0'; ctx.fillRect(-30, -10, 60, 20); ctx.fillRect(20, -16, 20, 16); ctx.fillStyle = '#ffd050'; ctx.fillRect(-90, -6, 60, 12); ctx.restore(); break; }
    }
  }
}
function drawHaz(cx, cy) {
  for (const o of World.haz) {
    if (o.delay && o.t < o.delay) continue;
    const x = Math.round(o.x - cx), y = Math.round(o.y - cy), k = o.t / o.life;
    switch (o.draw) {
      case 'ice': case 'shard': { ctx.fillStyle = '#3a70c0'; ctx.fillRect(x, y + 2, o.w, o.h - 4); ctx.fillRect(x + 3, y, o.w - 6, o.h); ctx.fillStyle = '#bfe8ff'; ctx.fillRect(x + 4, y + 4, o.w - 8, o.h - 8); ctx.fillStyle = '#fff'; ctx.fillRect(x + 5, y + 5, 3, 3); break; }
      case 'spore': ctx.fillStyle = '#5a2a6a'; ctx.fillRect(x, y, o.w, o.h); ctx.fillStyle = '#b0f060'; ctx.fillRect(x + 3, y + 3, o.w - 6, o.h - 6); ctx.fillStyle = '#e8ffb0'; ctx.fillRect(x + 5, y + 5, 3, 3); break;
      case 'rock': ctx.fillStyle = '#4a3a30'; ctx.fillRect(x, y, o.w, o.h); ctx.fillStyle = '#8a7a6a'; ctx.fillRect(x + 2, y + 2, o.w - 6, o.h - 6); break;
      case 'fireball': case 'firedrop': ctx.fillStyle = '#3a2a5a'; ctx.fillRect(x, y, o.w, o.h); ctx.fillStyle = '#8a6aa0'; ctx.fillRect(x + 3, y + 3, o.w - 6, o.h - 6); ctx.fillStyle = '#fffaf0'; ctx.fillRect(x + o.w / 2 - 3, y + o.h / 2 - 3, 6, 6); if (Math.random() < 0.5) emit(o.x + o.w / 2, o.y + o.h / 2, 1, { cols: CURSE, smin: 5, smax: 30, size: 4, lmax: 0.3, layer: 1 }); break;
      case 'icicle': { ctx.fillStyle = '#3a70c0'; for (let i = 0; i < o.h; i += 2) { const ww = Math.max(2, Math.round((1 - i / o.h) * o.w / 2) * 2); ctx.fillRect(x + o.w / 2 - ww / 2, y + i, ww, 2); } ctx.fillStyle = '#e8f8ff'; ctx.fillRect(x + o.w / 2 - 2, y, 3, o.h * 0.6); break; }
      case 'spike': {
        const t2 = Math.min(1, o.t / 0.08), hh = o.h * t2, root = o.look === 'root';
        for (let i = 0; i < o.w; i += 12) { const sh = hh * (0.7 + ((i * 7) % 5) / 12); const base = y + o.h; ctx.fillStyle = root ? '#5a3a24' : '#3a70c0'; for (let j = 0; j < sh; j += 4) { const ww = Math.max(2, Math.round((1 - j / sh) * 10 / 2) * 2); ctx.fillRect(x + i + 6 - ww / 2, base - j - 4, ww, 4); } ctx.fillStyle = root ? '#8a6a4a' : '#e8f8ff'; ctx.fillRect(x + i + 5, base - sh * 0.9, 2, sh * 0.7); }
        break;
      }
      case 'lavabeam': { ctx.globalAlpha = 1 - k * 0.5; ctx.fillStyle = '#3a2a5a'; ctx.fillRect(x, y, o.w, o.h); ctx.fillStyle = '#8a6aa0'; ctx.fillRect(x, y + 5, o.w, o.h - 10); ctx.fillStyle = '#fffaf0'; ctx.fillRect(x, y + o.h / 2 - 3, o.w, 6); ctx.globalAlpha = 1; if (Math.random() < 0.6) emit(o.x + rnd(0, o.w), o.y + o.h / 2, 1, { cols: CURSE, ang: -Math.PI / 2, spread: 1, smin: 40, smax: 120, layer: 1 }); break; }
      case 'magma': { ctx.fillStyle = '#1e1830'; ctx.fillRect(x, y + 4, o.w, o.h - 4); ctx.fillRect(x + 3, y, o.w - 6, o.h); ctx.fillStyle = '#8a6aa0'; ctx.fillRect(x + 4, y + 6, o.w - 8, o.h - 12); ctx.fillStyle = '#fffaf0'; ctx.fillRect(x + 6, y + 9, 5, 5); if (Math.random() < 0.4) emit(o.x + o.w / 2, o.y, 1, { cols: CURSE, ang: -Math.PI / 2, spread: 0.6, smin: 20, smax: 60, layer: 1 }); break; }
      case 'laser': { ctx.globalAlpha = 1 - k * 0.5; ctx.fillStyle = '#8a5af0'; ctx.fillRect(x, y, o.w, o.h); ctx.fillStyle = '#e8d8ff'; ctx.fillRect(x, y + 6, o.w, o.h - 12); ctx.fillStyle = '#fff'; ctx.fillRect(x, y + o.h / 2 - 2, o.w, 4); ctx.globalAlpha = 1; break; }
      case 'wave': case 'crystalwave': case 'firewave': { const c = o.draw === 'firewave' ? ['#8a6aa0', '#d4cede'] : o.draw === 'crystalwave' ? ['#6a4ad0', '#e8d8ff'] : ['#8ac0f0', '#ffffff']; ctx.fillStyle = c[0]; for (let i = 0; i < 5; i++) ctx.fillRect(x + i * 6, y + o.h - (8 + ((i * 3 + Math.floor(o.t * 30)) % 4) * 5) - (i === 2 ? 10 : 0), 6, 40); ctx.fillStyle = c[1]; ctx.fillRect(x + 10, y + 6, 10, o.h - 6); break; }
      case 'smash': ctx.globalAlpha = 1 - k; ctx.fillStyle = '#fff'; ctx.fillRect(x, y + o.h * 0.6, o.w, o.h * 0.4); ctx.globalAlpha = 1; break;
      case 'snowball': { const r = o.w / 2; ctx.save(); ctx.translate(x + r, y + r); ctx.rotate(o.rot || 0); ctx.fillStyle = '#9ab8d8'; ctx.fillRect(-r, -r + 6, r * 2, r * 2 - 12); ctx.fillRect(-r + 6, -r, r * 2 - 12, r * 2); ctx.fillStyle = '#f4faff'; ctx.fillRect(-r + 6, -r + 6, r * 2 - 14, r * 2 - 14); ctx.fillStyle = '#c8d8e8'; ctx.fillRect(-4, -12, 10, 6); ctx.fillRect(6, 6, 8, 6); ctx.restore(); break; }
      case 'frostpatch': ctx.globalAlpha = Math.min(1, (o.life - o.t) * 2); ctx.fillStyle = '#9ad8ff'; ctx.fillRect(x, y + 10, o.w, o.h - 10); ctx.fillStyle = '#e8f8ff'; for (let i = 0; i < o.w; i += 10) ctx.fillRect(x + i, y + 4 + (i % 3) * 3, 4, 10); ctx.globalAlpha = 1; break;
      case 'frostfloor': case 'firefloor': { const fire = o.draw === 'firefloor'; ctx.globalAlpha = 1 - k * 0.7; ctx.fillStyle = fire ? '#3a2a5a' : '#7ab8f0'; ctx.fillRect(x, y, o.w, o.h); ctx.fillStyle = fire ? '#8a6aa0' : '#e8f8ff'; for (let i = 0; i < o.w; i += 16) ctx.fillRect(x + i, y + ((i * 13) % 20), 6, o.h - ((i * 13) % 20)); ctx.globalAlpha = 1; break; }
      case 'flame': ctx.globalAlpha = 0.8 * (1 - k); ctx.fillStyle = '#8a6aa0'; ctx.fillRect(x, y + 10, o.w, o.h - 10); ctx.fillStyle = '#d4cede'; ctx.fillRect(x + 10, y + 20, o.w - 20, o.h - 20); ctx.globalAlpha = 1; break;
    }
  }
  for (const w of World.warns) {
    const a = 0.25 + 0.25 * Math.abs(Math.sin(w.t * 14)), x = Math.round(w.x - cx), y = Math.round(w.y - cy);
    ctx.fillStyle = `rgba(255,40,40,${a})`; ctx.fillRect(x, y, w.w, w.h);
    ctx.fillStyle = `rgba(255,220,220,${a + 0.2})`; ctx.fillRect(x, y, w.w, 2); ctx.fillRect(x, y + w.h - 2, w.w, 2);
    if (w.kind === 'drop' || w.kind === 'col') { ctx.fillStyle = `rgba(255,60,60,${a * 0.5})`; ctx.fillRect(x + w.w / 2 - 1, y, 2, VIEW_H); }
    if (w.label && Math.floor(w.t * 4) % 2) txt(w.label, W / 2, 120, '#ff8a8a', 22, 'center');
  }
}
function drawDrops(cx, cy) {
  for (const d of World.drops) {
    const x = Math.round(d.x - cx), y = Math.round(d.y - cy + Math.sin(d.t * 4) * (d.onGround ? 2 : 0));
    if (d.kind === 'gold') { const sw = Math.abs(Math.cos(d.t * 5)); const w = Math.max(2, Math.round(12 * sw)); ctx.fillStyle = '#7a5a10'; ctx.fillRect(x + 7 - w / 2 - 1, y, w + 2, 14); ctx.fillStyle = '#ffd34d'; ctx.fillRect(x + 7 - w / 2, y + 1, w, 12); ctx.fillStyle = '#fff3a0'; ctx.fillRect(x + 7 - w / 2, y + 2, Math.max(1, w / 3), 4); }
    else if (EQUIP[d.id]) { // dropped gear: its own icon, a rarity-coloured beam for anything above common
      const rr = rarOf(d.id), ic = wpnIcon(d.id);
      if ((EQUIP[d.id].rar || 0) >= 1) { ctx.globalAlpha = qa(0.35 + 0.15 * Math.sin(d.t * 6)); pxRect(x + 6, y - 40, 4, 44, rr.col); ctx.globalAlpha = 1; if (Math.floor(d.t * 3) % 2) pxStar(x + 8, y - 4, 4, rr.col); }
      if (ic) ctx.drawImage(ic, x - 4, y - 4, 24, 24); else drawPixIcon(EQUIP[d.id].slot === 'arm' ? 'shield' : 'star', [rr.col, '#4e4264'], x - 4, y - 4, 4);
    }
    else if (ITEM_ICO[d.id] != null && IMG.ui_item_icons && IMG.ui_item_icons.width) ctx.drawImage(IMG.ui_item_icons, ITEM_ICO[d.id] * 12, 0, 12, 12, x - 4, y - 6, 24, 24); // Gemini item icons (REQ-ART-022)
    else { const it = ITEMS[d.id]; const col = it && it.kind === 'mp' ? '#4a8af0' : it && it.kind === 'heal' ? '#e8504a' : '#c8a060'; ctx.fillStyle = '#1a1222'; ctx.fillRect(x + 3, y, 10, 16); ctx.fillRect(x + 1, y + 5, 14, 11); ctx.fillStyle = col; ctx.fillRect(x + 2, y + 6, 12, 9); ctx.fillStyle = '#e8e0d0'; ctx.fillRect(x + 5, y + 1, 6, 5); ctx.fillStyle = '#fff'; ctx.fillRect(x + 4, y + 7, 2, 3); }
  }
}

// ---------- HUD ----------
// HUD: a compact, restrained cluster top-left (portrait + HP/MP/Heat/EXP in one housing) and skills/potions bottom-right.
const HUD = { hp: -1, ghost: 0, shakeT: 0, flashT: 0, hurtT: 0 };
function gauge(x, y, w, h, f, col, o = {}) { // pixel gauge: ink frame, recessed well, flat fill, optional bottom edge & quarter notches
  x = R2(x); y = R2(y);
  if (!o.noFrame) { ctx.fillStyle = UI.ink; ctx.fillRect(x - 2, y - 2, w + 4, h + 4); }
  ctx.fillStyle = o.bg || '#1e1830'; ctx.fillRect(x, y, w, h);
  if (o.ghost > f) { ctx.fillStyle = UI.text; ctx.fillRect(x + R2(w * f), y, R2(w * (o.ghost - f)), h); }
  const fw = R2(w * clamp(f, 0, 1)); ctx.fillStyle = o.flash ? UI.text : col; ctx.fillRect(x, y, fw, h);
  if (fw > 0 && h >= 6 && o.bottom) { ctx.fillStyle = o.bottom; ctx.fillRect(x, y + h - 2, fw, 2); }
  if (o.notches) {
    ctx.fillStyle = UI.ink;
    for (let i = 1; i < o.notches; i++) { const tx = x + R2(w * i / o.notches); ctx.fillRect(tx, y + h - 2, 2, 2); }
  }
  if (o.ticks) { ctx.fillStyle = UI.ink; for (let t = o.ticks; t < w; t += o.ticks) ctx.fillRect(x + t, y, 2, h); }
}
function drawHUD() {
  const h = World.hero, s = stats(), dt = 1 / 60;
  // hurt feedback: ghost segment that drains, a short shake and a white flash
  const f = P.hp / s.hp;
  if (HUD.hp < 0) HUD.hp = f;
  if (f < HUD.hp - 0.001) { HUD.ghost = Math.max(HUD.ghost, HUD.hp); HUD.shakeT = 0.25; HUD.flashT = 0.1; HUD.hurtT = 0.5; }
  HUD.hp = f; HUD.ghost = Math.min(1, Math.max(f, HUD.ghost - dt * 0.8)); HUD.shakeT = Math.max(0, HUD.shakeT - dt); HUD.flashT = Math.max(0, HUD.flashT - dt); HUD.hurtT = Math.max(0, HUD.hurtT - dt);
  const sx = HUD.shakeT > 0 ? (Math.floor(gameTime * 40) % 2 ? 2 : -2) : 0;
  // 2026-12-23 user: clearer corner. 320x92 plate: 80px illustration (the dialog one, uncut at 1x) with a level badge, HP and MP with numbers, heat, EXP
  const X = 12 + sx, Y = 12, PW = 320, PH = 92, hot = HUD.hurtT > 0.35;
  ctx.fillStyle = UI.ink; ctx.fillRect(X, Y, PW, PH);
  ctx.fillStyle = hot ? '#c63a34' : UI.frame; ctx.fillRect(X + 2, Y + 2, PW - 4, PH - 4);
  ctx.fillStyle = UI.panel; ctx.fillRect(X + 4, Y + 4, PW - 8, PH - 8);
  ctx.fillStyle = UI.ink; ctx.fillRect(X + 4, Y + 4, 84, 84);
  const por = IMG[heroPor()], [px, py] = [14, 5];
  if (por && por.width) {
    ctx.drawImage(por, px, py, 80, 80, X + 6, Y + 6, 80, 80);
    if (HUD.hurtT > 0.3 || h.dead) { ctx.globalAlpha = 0.45; ctx.fillStyle = h.dead ? UI.ink : '#c63a34'; ctx.fillRect(X + 6, Y + 6, 80, 80); ctx.globalAlpha = 1; }
  } else ctx.drawImage(heroPortrait(heroLook(), heroExpr()), X + 14, Y + 14, 64, 64);
  const lvS = 'LV ' + P.lv, lw = lvS.length * 8 + 4; ctx.fillStyle = UI.ink; ctx.fillRect(X + 6, Y + 72, lw, 14); mini(lvS, X + 8, Y + 74, UI.accent, { shadow: false });
  if (P.sp > 0) { ctx.fillStyle = UI.ink; ctx.fillRect(X + 66, Y + 72, 20, 14); mini('SP', X + 69, Y + 74, Math.floor(gameTime * 2) % 2 ? UI.accent : '#ffe070', { shadow: false }); } // unspent skill points
  const gx = X + 98, gw = 212, low = f < 0.3 && Math.floor(gameTime * 4) % 2;
  const num = (label, a, b, y) => { mini(label, gx + 6, y + 6, UI.text); mini(Math.ceil(a) + '/' + Math.round(b), gx + gw - 6, y + 3, UI.text, { k: 3, align: 'right' }); };
  gauge(gx, Y + 8, gw, 22, f, low ? '#ef6a3a' : '#c63a34', { bg: '#2a1a18', bottom: low ? '#c63a34' : '#8e2230', ghost: HUD.ghost, flash: HUD.flashT > 0 });
  num('HP', P.hp, s.hp, Y + 8);
  gauge(gx, Y + 36, gw, 22, P.mp / s.mp, '#4a7eb6', { bg: '#121c38', bottom: '#2e5284' }); num('MP', P.mp, s.mp, Y + 36);
  const full = h.heat >= 100, kk = isKael(), hc = kk ? (full && Math.floor(gameTime * 6) % 2 ? '#fffaf0' : '#c4e8ff') : full ? (Math.floor(gameTime * 6) % 2 ? '#ffe070' : '#ffa630') : '#ffa630';
  const HT = HUD.heat = { x: gx + 20, y: Y + 64, w: gw - 20, h: 10 };
  if (kk) drawPixIcon('flake', [full ? '#c4e8ff' : '#4a7eb6'], gx, Y + 63); else drawPixIcon('flame', [UI.ink, full ? '#ef6a3a' : '#94663e', full ? '#ffe070' : '#ffa630'], gx, Y + 63);
  gauge(HT.x, HT.y, HT.w, HT.h, h.heat / 100, hc, { bg: kk ? '#121c38' : '#2a1a18', bottom: kk ? '#82b6e2' : full ? '#ef6a3a' : '#94663e' });
  gauge(gx, Y + 80, gw, 4, P.exp / expNext(P.lv), '#bf9058', { bg: UI.ink });
  // status & buff icons, right of the plate
  let bx = X + PW + 6;
  const BUFF_ICON = { wall: ['shield', '#ffa630'], mag: ['up', '#ef6a3a'], atk: ['up', '#c63a34'], def: ['shield', '#bf9058'], regen: ['plus', '#8cae52'], bless: ['star', '#ffe070'], rush: ['star', '#ef6a3a'], ember: ['up', '#ffa630'] };
  const drawChip = (ic, col) => {
    ctx.fillStyle = UI.ink; ctx.fillRect(bx, Y, 20, 20); ctx.fillStyle = UI.panel; ctx.fillRect(bx + 2, Y + 2, 16, 16);
    drawPixIcon(ic, [col], bx + 4, Y + 4); bx += 22;
  };
  for (const k in BUFF_ICON) if (h.buffs[k]) { const [ic, col] = BUFF_ICON[k]; const b = h.buffs[k]; if (b.t > 2 || Math.floor(gameTime * 6) % 2) drawChip(ic, col); else bx += 22; }
  if (h.st.slow) drawChip('flake', '#82b6e2');
  if (h.st.poison) drawChip('drop', '#8cae52');
  // skills + potions, bottom-right: [E] | A S D F | Q W  (docs/UI_GUIDE.md)
  const sz = SLOT_SZ, by = H - sz - 12, gap = 4, grp = 12;
  const xQ = W - 12 - 2 * sz - gap, x0 = xQ - grp - (4 * sz + 3 * gap);
  let hover = null;
  const inSlot = x => Input.mx >= x && Input.mx < x + sz && Input.my >= by && Input.my < by + sz;
  for (let i = 0; i < 4; i++) {
    const x = x0 + i * (sz + gap);
    drawSkillSlot(i, x, by);
    if (inSlot(x)) hover = P.keys[i];
  }
  const ws = weaponSkill();
  if (ws) { const x = x0 - grp - sz; drawSkillSlot(-1, x, by, { id: ws, key: keyMini('ws'), wpn: 1 }); if (inSlot(x)) hover = ws; }
  const hp = ['potion', 'hipotion', 'megapotion', 'elixir'].find(k => P.inv[k] > 0), mpi = ['ether', 'hiether', 'elixir'].find(k => P.inv[k] > 0);
  [[hp, keyMini('hp'), '#c63a34', 'hp'], [mpi, keyMini('mpot'), '#4a7eb6', 'mp']].forEach(([id, k, col, kind], i) => drawPotionSlot(xQ + i * (sz + gap), by, id, k, col, kind));
  drawUltBanner();
  if (hover && !World.busy) drawSkillTip(hover, W - 12, by - 8);
}
// ultimate call-out: an ink band snaps across the upper screen with the skill name, holds, then wipes out (0.9 s)
function drawUltBanner() {
  const u = HUD.ult; if (!u) return; const t = gameTime - u.t0; if (t > 0.9) { HUD.ult = null; return; }
  const y = 132, hh = t < 0.06 ? 8 : t > 0.8 ? 16 : 48, yy = y + (48 - hh) / 2;
  ctx.fillStyle = UI.ink; ctx.fillRect(0, yy, W, hh);
  ctx.fillStyle = u.col; ctx.fillRect(0, yy, W, 2); ctx.fillRect(0, yy + hh - 2, W, 2);
  if (hh < 48) return;
  const slide = t < 0.16 ? (1 - t / 0.16) : 0, tx = R2(W / 2 + slide * 200);
  for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? u.col : UI.panel; ctx.fillRect(R2((t * 900 + i * 120) % (W + 80) - 80), yy + 8 + (i % 3) * 12, 40, 2); } // speed lines
  txt(u.name, tx, yy + 6, t < 0.1 ? UI.text : UI.accent, 36, 'center', true, true);
}
// ---------- skill slots (docs/UI_GUIDE.md): bevel frame, dark well, corner key, sweep, 0.1-0.2 s feedback ----------
const SLOT_SZ = 38;
const SLOT = { prev: {}, ready: {}, deny: {}, busy: {}, press: {} };
// 17x17 sweep cells (2px each) over the 34px icon: angle from 12 o'clock, clockwise, 0..1
const SWEEP = (() => { const a = []; for (let cy = 0; cy < 17; cy++) for (let cx = 0; cx < 17; cx++) { let ang = Math.atan2(cx - 8, -(cy - 8)); if (ang < 0) ang += Math.PI * 2; a.push([cx, cy, ang / (Math.PI * 2)]); } return a; })();
function slotState(id) {
  const h = World.hero, sk = SKILLS[id], r = skillRank(id);
  const cd = h.cd[id] || 0, denied = SLOT.deny[id] && gameTime - SLOT.deny[id] < 0.7;
  if (cd > (SLOT.prev[id] || 0) + 0.01 && !denied) (SLOT.tot = SLOT.tot || {})[id] = cd; // the real length, with every cooldown bonus in it
  const tot = (SLOT.tot && SLOT.tot[id]) || sk.cd(r) || 1, lackMp = P.mp < sk.mp(r), lackHeat = !!sk.ult && h.heat < 100;
  // cooldown just finished → remember when, for the ready flash (ignore the 0.5s retry lock after a failed press)
  const pv = SLOT.prev[id] || 0; if (pv > 0 && cd <= 0 && pv <= tot + 0.01 && tot >= 0.8 && !denied && !lackMp && !lackHeat) SLOT.ready[id] = gameTime; SLOT.prev[id] = cd;
  return { sk, r, cd, tot, lack: lackMp || lackHeat, lackHeat };
}
// centred text with a full 2px ink outline (readable over a bright icon)
function txtInk(str, cx, y, col, size) {
  setFont(size); ctx.textAlign = 'left'; ctx.textBaseline = 'top'; const x = R2(cx - ctx.measureText(str).width / 2);
  ctx.fillStyle = UI.ink; for (const [dx, dy] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-2, -2], [2, 2], [-2, 2], [2, -2]]) ctx.fillText(str, x + dx, y + dy);
  ctx.fillStyle = col; ctx.fillText(str, x, y);
}
const since = t => t != null ? gameTime - t : 9;
// frame: dark well, 1 art-px bevel (light top/left, ink bottom/right); `edge` overrides the light edge (ready flash)
function slotFrame(x, y, sz, edge, bottom) {
  ctx.fillStyle = UI.panel; ctx.fillRect(x, y, sz, sz);
  ctx.fillStyle = edge || UI.frame; ctx.fillRect(x, y, sz, 2); ctx.fillRect(x, y, 2, sz);
  ctx.fillStyle = bottom || UI.ink; ctx.fillRect(x, y + sz - 2, sz, 2); ctx.fillRect(x + sz - 2, y, 2, sz);
  if (edge) { ctx.fillStyle = edge; ctx.fillRect(x, y + sz - 2, sz, 2); ctx.fillRect(x + sz - 2, y, 2, sz); }
}
function slotKey(x, y, key, col) { ctx.fillStyle = UI.ink; ctx.fillRect(x, y, key.length * 8 + 2, 14); mini(key, x + 2, y + 2, col, { shadow: false }); }
// 90% press squash (0.12 s) + left/right shake on a blocked press (0.18 s)
function slotXform(x, y, sz, pressT, blockT, draw) {
  if (blockT < 0.18) x += [2, -2, 2, -2, 0][Math.floor(blockT / 0.04)] || 0;
  if (pressT < 0.12) { ctx.save(); ctx.translate(x + sz / 2, y + sz / 2); ctx.scale(0.9, 0.9); draw(-sz / 2, -sz / 2); ctx.restore(); }
  else draw(x, y);
}
function drawSkillSlot(i, x, y, o = {}) {
  const sz = SLOT_SZ, id = o.id || P.keys[i], key = o.key || keyMini('s' + (i + 1));
  const has = id && skillRank(id);
  const blockT = has ? Math.min(since(SLOT.deny[id]), since(SLOT.busy[id])) : 9, pressT = has ? since(SLOT.press[id]) : 9;
  slotXform(x, y, sz, pressT, blockT, (x, y) => {
    if (!has) { slotFrame(x, y, sz, o.sel ? UI.accent : null); slotKey(x, y, key, '#4e4264'); return; }
    const st = slotState(id), readyT = since(SLOT.ready[id]);
    slotFrame(x, y, sz, readyT < 0.3 || o.sel ? UI.accent : blockT < 0.18 ? '#c63a34' : null, o.wpn ? rarOf(P.eq.wpn).col : null);
    const ix = x + 2, iy = y + 2;
    drawSkillIcon(id, ix, iy);
    const lock = since(SLOT.deny[id]) < 0.55; // the 0.5 s retry lock after a failed press is not a cooldown
    if (st.cd > 0 && st.tot >= 0.8 && !lock) { // ink cover that clears clockwise from 12 o'clock
      const done = 1 - st.cd / st.tot; ctx.fillStyle = 'rgba(13,10,20,0.66)';
      for (const [cx, cy, a] of SWEEP) if (a >= done) ctx.fillRect(ix + cx * 2, iy + cy * 2, 2, 2);
      if (st.cd <= 3) txtInk(String(Math.ceil(st.cd)), x + sz / 2, y + 9, UI.text, 20);
    } else if (st.lack) { // can't afford: dimmed icon + one red corner dot
      ctx.fillStyle = 'rgba(13,10,20,0.66)'; ctx.fillRect(ix, iy, 34, 34);
      ctx.fillStyle = '#c63a34'; ctx.fillRect(x + sz - 8, y + sz - 8, 4, 4);
    }
    slotKey(x, y, key, o.wpn ? rarOf(P.eq.wpn).col : UI.text);
  });
}
function drawPotionSlot(x, y, id, key, col, kind) {
  const sz = SLOT_SZ;
  slotXform(x, y, sz, since(SLOT.press['pot_' + kind]), since(SLOT.busy['pot_' + kind]), (x, y) => {
    slotFrame(x, y, sz);
    drawSkillIcon('pot_' + kind, x + 2, y + 2, id ? 1 : 0.33);
    mini(id ? P.inv[id] : 0, x + sz - 4, y + sz - 12, id ? UI.text : '#c63a34', { align: 'right' });
    slotKey(x, y, key, id ? UI.text : '#4e4264');
  });
}
// tooltip box anchored at its bottom-right corner (ax, ay)
function drawSkillTip(id, ax, ay, w = 320, maxL = 5) {
  const sk = SKILLS[id], r = Math.max(1, skillRank(id));
  const lines = wrap(sk.desc(r), w - 24, 20).slice(0, maxL);
  const hh = 56 + lines.length * 24 + 8, x = R4(ax - w), y = R4(ay - hh);
  win(x, y, w, hh);
  drawSkillIcon(id, x + 10, y + 8);
  txt(sk.name, x + 52, y + 8, UI.accent, 20);
  if (sk.wsk) txt('무기 기술', x + w - 12, y + 8, rarOf(P.eq.wpn).col, 20, 'right'); else txt(`Lv ${r}/${sk.max}`, x + w - 12, y + 8, UI.dim, 20, 'right');
  const meta = sk.act ? `MP ${sk.mp(r)}  ·  대기 ${(+sk.cd(r).toFixed(1))}초${sk.ult ? '  ·  ' + heatName() + ' 100' : ''}` : '지속 효과';
  txt(meta, x + 52, y + 30, UI.dim, 20);
  lines.forEach((L, k) => txt(L, x + 12, y + 56 + k * 24, UI.text, 20));
}
function drawBossBar() {
  const F = World.fight; if (!F || !F.boss) return; const m = F.boss; if (!m.alive && m.deadT > 1) return;
  // top-right: name, then a long thin restrained gauge. No percentage text.
  const w = 224, x = W - 12 - w, y = 38; // top-right, opposite the hero cluster
  txt(m.d.name, W - 12, 10, UI.text, 20, 'right');
  gauge(x, y, w, 8, m.hp / m.max, m.phase >= 2 ? '#ef6a3a' : '#c63a34', { bg: '#2a1a18', bottom: m.phase >= 2 ? '#c63a34' : '#8e2230', notches: 4 });
}
