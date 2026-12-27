// ===================== CORE: modes, dialog, world =====================
const Game = {
  stack: [],
  push(m) { this.stack.push(m); m._openT = gameTime; if (m.enter) m.enter(); },
  pop(m) { const i = m ? this.stack.lastIndexOf(m) : this.stack.length - 1; if (i >= 0) this.stack.splice(i, 1); },
  top() { return this.stack[this.stack.length - 1]; },
  has(m) { return this.stack.includes(m); },
};
const DIRS = [[0, 1], [-1, 0], [1, 0], [0, -1]]; // down left right up
const DCH = { d: 0, l: 1, r: 2, u: 3 };

// ---------- Dialog ----------
// a scene trigger belongs to its own storey: with solid ground between it and the hero (halls dug under the road), it stays quiet
function floorBetween(e, h) {
  const a = Math.floor((e.y - 4) / TS), b = Math.floor((h.y + h.h - 4) / TS), x = Math.floor(e.x / TS); if (Math.abs(a - b) < 4) return false;
  for (let y = Math.min(a, b); y <= Math.max(a, b); y++) if (World.tileAt(x, y) === '#') return true; return false;
}
const SPEAKER_LOOK = { '리안': 'rian', '엘다': 'elda', '카엘': 'kael', '미나': 'mina', '톰': 'tom', '보리': 'inn', '한스': 'shop', '그레타 할머니': 'granny', '교단원': 'cultist', '볼드': 'miner', '이르마': 'irma', '모아': 'moa', '바르카': 'barka', '유나': 'yuna', '오토': 'merchant', '시린': 'priest', '피난민': 'refugee' };
function makeDialog(name, text, o = {}) {
  return {
    name, o, pages: [], pi: 0, t: 0, done: null, speech: (name ? name + ': ' : '') + String(text).slice(0, 24),
    enter() {
      const look = o.look || (name === P.name ? heroLook() : SPEAKER_LOOK[name]);
      this.look = look; this.igni = name === '이그니';
      const wW = (look || this.igni) ? 470 : 570;
      const lines = wrap(text, wW, 20);
      for (let i = 0; i < lines.length; i += 3) this.pages.push(lines.slice(i, i + 3));
    },
    update(dt) {
      const pg = this.pages[this.pi], total = pg.join('').length;
      const prev = Math.floor(this.t);
      this.t += dt * (Input.held.ok ? 90 : 42) * CFG.textK(); if (CFG.text === 3 && this.t < total) this.t = total; // 대사 빠르기 (settings)
      if (Math.floor(this.t) !== prev && Math.floor(this.t) % 3 === 0 && this.t < total) Snd.sfx('talk');
      if (pr('ok') || pr('cancel')) {
        consume('ok'); consume('cancel');
        if (this.t < total) this.t = total;
        else if (this.pi < this.pages.length - 1) { this.pi++; this.t = 0; }
        else { Game.pop(this); this.done(); }
      }
    },
    draw() {
      const y = o.top ? 16 : H - 146, h = 130;
      win(12, y, W - 24, h);
      let tx = 36;
      if (this.por) { drawFace(this.por, 26, y + 13); tx = 152; }
      if (this.look || this.igni) {
        ctx.fillStyle = UI.ink; ctx.fillRect(24, y + 11, 108, 108); // same box as the illustrated faces (08d)
        const s = this.igni ? igniSprite(Math.floor(gameTime * 6) % 4, P.flags.ember3 ? 3 : P.flags.ember2 ? 2 : 1) : null;
        if (this.igni) ctx.drawImage(s, 50, y + 33, 56, 64);
        else { ctx.save(); ctx.beginPath(); ctx.rect(26, y + 13, 104, 104); ctx.clip(); if (!drawPortrait(this.look, 26, y + 13, 104, 104) && LOOKS[this.look] && LOOKS[this.look].skin) ctx.drawImage(charSprite(this.look, 0, 0), 18, y + 2, 108, 132); ctx.restore(); }
        tx = 152;
      }
      if (this.name) { win(tx - 12, y - 30, txtW(this.name, 18) + 32, 38, { bg: 'rgba(60,24,20,0.96)' }); txt(this.name, tx + 4, y - 20, '#ffd08a', 18); }
      const pg = this.pages[this.pi]; let left = Math.floor(this.t);
      pg.forEach((l, i) => { const s = l.slice(0, Math.max(0, left)); left -= l.length; txt(s, tx, y + 22 + i * 32, '#fff', 20); });
      if (this.t >= pg.join('').length) { const by = y + h - 26 + Math.round(Math.sin(gameTime * 6) * 2); ctx.fillStyle = '#ffe066'; ctx.fillRect(W - 50, by, 12, 4); ctx.fillRect(W - 48, by + 4, 8, 4); ctx.fillRect(W - 46, by + 8, 4, 2); }
    }
  };
}
function say(name, text, o) { return new Promise(r => { const d = makeDialog(name, text, o); d.done = r; Game.push(d); }); }
async function sayAll(arr) { for (const [n, t, o] of arr) await say(n, t, o); }
// A talk or a choice that opens while the screen is fully black cannot be seen (chapter 9 had one, 2026-12-27). The tests fail on this warning.
const DARK = { t: 0, on: null };
function darkTalk() { const T = Game.top(); if (!T || !T.speech || T.overFade || FX.fade < 1 || FX.fadeTarget < 1) { DARK.on = null; DARK.t = 0; return; } if (DARK.on !== T) { DARK.on = T; DARK.t = 0; } if (++DARK.t === 4) console.warn('talk over black: ' + T.speech); }
function choose(opts, o = {}) {
  return new Promise(r => {
    const m = { speech: 'choice ' + opts[0],
      i: 0, update() {
        if (nav('up')) { this.i = (this.i + opts.length - 1) % opts.length; Snd.sfx('cur'); }
        if (nav('down')) { this.i = (this.i + 1) % opts.length; Snd.sfx('cur'); }
        if (pr('ok')) { consume('ok'); Snd.sfx('ok'); Game.pop(this); r(this.i); }
        else if (pr('cancel') && o.cancel != null) { consume('cancel'); Snd.sfx('cancel'); Game.pop(this); r(o.cancel); }
      },
      draw() {
        const w = R4(Math.max(...opts.map(s => txtW(s, 20))) + 60), h = opts.length * 34 + 20;
        const x = W - w - 16, y = H - 156 - h;
        win(x, y, w, h);
        opts.forEach((s, i) => { const yy = y + 12 + i * 34; selRow(x + 8, yy - 4, w - 16, 32, i === this.i); txt(s, x + 28 + (i === this.i ? 4 : 0), yy + 2, i === this.i ? UI.accent : UI.text, 20); });
      }
    };
    Game.push(m);
  });
}
// Narration on dark screen
function narrate(lines, o = {}) {
  return new Promise(r => {
    const m = {
      opaque: o.opaque !== false, overFade: o.opaque !== false, i: 0, t: 0, // its words stay readable after a fade to black
      update(dt) { this.t += dt; if ((pr('ok') || pr('cancel')) && this.t > 0.4) { consume('ok'); this.i++; this.t = 0; if (this.i >= lines.length) { Game.pop(this); r(); } } },
      draw() {
        if (this.opaque) { ctx.fillStyle = o.bg || '#06040a'; ctx.fillRect(0, 0, W, H); } else { ctx.fillStyle = 'rgba(6,4,10,0.75)'; ctx.fillRect(0, 0, W, H); }
        if (o.embers) { if (Math.random() < 0.5) emit(rnd(0, W), H + 10, 1, { ang: -Math.PI / 2, spread: 0.3, smin: 30, smax: 80, lmax: 4, lmin: 2, size: 4, grav: 0, drag: 1, layer: 2 }); partsDraw(2); }
        const L = lines[Math.min(this.i, lines.length - 1)];
        const ls = wrap(L, 520, 22);
        ctx.globalAlpha = Math.min(1, this.t * 2.5);
        ls.forEach((l, k) => txt(l, W / 2, H / 2 - ls.length * 18 + k * 36, o.col || '#f0e0d0', 22, 'center'));
        ctx.globalAlpha = 1;
        if (this.t > 0.6) txt('▼', W / 2, H - 60 + Math.round(Math.sin(gameTime * 5) * 2), '#a08870', 16, 'center');
      }
    };
    Game.push(m);
  });
}
function toast(text, col = '#ffe0a0') { World.toasts.push({ text, t: 0, col }); }


// ===================== WORLD (side view) =====================
const MAPS = {};
// NPC looks -> asset sprites. key: town sprite base (idle/walk) or monster strip; hero: recoloured hero sheet
const NPC_LOOK = {
  tom: { k: 'pl_n_bearded' }, inn: { k: 'pl_n_bearded', mode: 'hue40' }, shop: { k: 'pl_n_hatman' }, merchant: { k: 'pl_n_hatman', mode: 'hue200' },
  granny: { k: 'pl_n_woman', mode: 'granny' }, farmer: { k: 'pl_n_oldman' }, miner: { k: 'pl_n_bearded', mode: 'hue330' }, hunter: { k: 'pl_n_hatman', mode: 'hue100' },
  woman: { k: 'pl_n_woman', mode: 'hue200' }, mina: { k: 'pl_n_woman', mode: 'hue320' }, boy: { k: 'pl_n_hatman', mode: 'hue60', scale: 1.6 },
  child2: { k: 'pl_n_woman', mode: 'hue180', scale: 1.6 }, priest: { mon: 'pl_m_cultist', mode: 'frost' }, cultist: { mon: 'pl_m_cultist' },
  elda: { k: 'fk_elda', fit: 1, ds: BODY_K }, eldaWeak: { k: 'fk_elda', fit: 1, ds: BODY_K, mode: 'pale' }, eldaCast: { mon: 'fk_elda_cast', fit: 1, ds: BODY_K }, eldaHurt: { mon: 'fk_elda_hurt', fit: 1, ds: BODY_K }, monk: { mon: 'npc_monk' },
  // REQ-ART-023/025 (Gemini): Frostvale folk and the refugee family
  refugee: { k: 'pl_n_fvelder' }, bram: { k: 'pl_n_bram2' }, sirin: { k: 'pl_n_sirin2' }, reffather: { k: 'pl_n_reffather' }, refmother: { k: 'pl_n_refmother' }, refkid: { k: 'pl_n_refkid' },
  fvhunter: { k: 'pl_n_fvhunter' }, fvchild: { k: 'pl_n_fvchild' }, smith: { k: 'pl_n_fvsmith' },
  kael: { hero: 'kael' }, kael2: { hero: 'kael2' }, rian: { hero: 'hero0' },
};
function npcAnimKey(look, moving) { const L = NPC_LOOK[look]; if (!L) return null; if (L.mon) return !moving && L.still ? L.still : L.mon; return L.k + (moving ? '_walk' : '_idle'); }
let folkDraw = () => false;
function drawNPC(e, cx, cy) {
  const L = NPC_LOOK[e.look];
  if (e.cat) { const c = CAT[Math.floor(gameTime * 2) % 2]; ctx.save(); ctx.translate(R2(e.x - cx), R2(e.y - cy - c.height * 2)); if (e.face < 0) ctx.scale(-1, 1); ctx.drawImage(c, -c.width, 0, c.width * 2, c.height * 2); ctx.restore(); return; }
  if (!L) { const s = charSprite(e.look || 'tom', e.face > 0 ? 2 : 1, 0); ctx.drawImage(s, Math.round(e.x - 18 - cx), Math.round(e.y - 44 - cy), 36, 44); return; }
  if (L.hero) { drawHeroSprite({ x: e.x - 11, y: e.y - 64, w: 22, h: 64, face: e.face, onGround: true, vx: e.vx || 0, anim: e.t || 0 }, cx, cy, L.hero); return; }
  if (folkDraw(e, cx, cy, L)) return; // 11zy6_fitin.js: townsfolk at the heroes' size
  const key = npcAnimKey(e.look, Math.abs(e.vx || 0) > 5), man = ASSET_MAN[key]; if (!man) return;
  const pl = /^pl_/.test(key), fi = L.still && key === L.still ? 0 : Math.floor((e.t || 0) * (pl && !(Math.abs(e.vx || 0) > 5) ? 2.5 : 7)), s = man.hd ? 1 : L.ds || (pl ? BODY_K : 2), k2 = L.scale && L.scale !== 2 ? scaledKey(key, L.scale / 2) : key;
  // feet on the ground: the art leaves empty rows under the feet (2 px on the 64 cells), the hero sheet is drawn down by the same
  const bb = animBBox(key), foot = Math.max(0, man.fh - (bb.y + bb.h));
  if (!e.noShadow) { const sw = Math.max(8, Math.round(bb.w * s * 0.6)); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(R2(e.x - cx - sw / 2), R2(e.y - cy - 2), sw, 3); } // 46차-5: a short shadow under the feet, like the monsters'
  drawAnim(k2, fi, e.x - cx, e.y - cy, { scale: s, flip: L.fl ? e.face > 0 : e.face < 0, mode: L.mode, oy: foot });
}
function npcHeight(e) { const L = NPC_LOOK[e.look]; if (!L) return 44; if (L.hero) return 90; const key = npcAnimKey(e.look, false), bb = animBBox(key); if (L.ds) return bb.h * (ASSET_MAN[key] && ASSET_MAN[key].hd ? 1 : L.ds); return bb.h * (L.scale || 2) / (/^pl_/.test(key) ? 2 / BODY_K : 1); }

const AMBIENT = {
  forest: { n: 14, fall: 1, w: 4, a: 0.9, cols: ['#52783a', '#94663e', '#bf9058', '#8cae52'] },
  plains: { n: 10, blink: 1, w: 2, cols: ['#ffe070', '#e6c48e'] },
  town: { n: 8, blink: 1, w: 2, cols: ['#ffe070'] },
  cave: { n: 12, w: 2, a: 0.45, cols: ['#9a90aa', '#6e6284'] },
  temple: { n: 10, w: 2, a: 0.4, cols: ['#d4cede', '#9a90aa'] },
  room: { n: 6, w: 2, a: 0.35, cols: ['#e6c48e'] },
  lair: { n: 16, up: 1, w: 2, a: 0.8, cols: ['#ffa630', '#ef6a3a', '#ffe070'] },
  ice: { n: 8, w: 2, a: 0.45, cols: ['#c4e8ff', '#82b6e2'] }, throne: { n: 8, w: 2, a: 0.45, cols: ['#c4e8ff'] },
};
const CEIL_THEMES = { temple: ['#120a1c', '#5a4a78', '#2a1e3a'], room: ['#1a100c', '#6a4424', '#3a2414'], throne: ['#060a18', '#4a6a9a', '#1a2a4a'], ice: ['#060a18', '#4a6a9a', '#1a2a4a'] };
const BOT_PAD = 80;
const World = {
  id: null, m: null, grid: null, w: 0, h: 0, ents: [], hero: null, mons: [], hits: [], haz: [], warns: [], drops: [], wt: [], busy: 0, fight: null, arena: null, arenaFloor: 0, fightBusy: 0,
  cam: { x: 0, y: 0 }, sfxT: 0, shout: null, toasts: [], banner: null, igni: { x: 0, y: 0, t: 0 }, wx: [], liqT: 0,
  load(id, sp) {
    const m = MAPS[id]; if (!m) { console.error('no map', id); return; }
    const prev = this.hero;
    this.id = id; this.m = m; P.map = id; if (P.flags.ember1 && !isKael()) P.flags.igni = 1; if (isKael()) P.flags.igni = 0;
    const w = Math.max(...m.rows.map(r => r.length)); this.w = w; this.h = m.rows.length;
    this.grid = m.rows.map(r => (r + '.'.repeat(w)).slice(0, w).split(''));
    this.ents = []; this.mons = []; this.hits = []; this.haz = []; this.warns = []; this.drops = []; this.wt = []; this.fight = null; this.zone = null; this.arena = null; this.shout = null;
    const sps = {};
    for (let ty = 0; ty < this.h; ty++) for (let tx = 0; tx < w; tx++) {
      const ch = this.grid[ty][tx];
      if ('#=H^~I.'.includes(ch)) continue;
      this.grid[ty][tx] = '.';
      const xC = tx * TS + TS / 2, yB = (ty + 1) * TS;
      if (ch === '<') { sps.L = [xC, yB]; continue; } if (ch === '>') { sps.R = [xC, yB]; continue; }
      if (m.mons && m.mons[ch]) { const mid = typeof m.mons[ch] === 'function' ? m.mons[ch]() : m.mons[ch]; if (mid) this.pendingMons = (this.pendingMons || []).concat([[mid, xC, yB]]); continue; }
      const L = m.legend && m.legend[ch];
      if (!L) { console.warn('unknown map char', ch, id); continue; }
      if (L.t) this.grid[ty][tx] = L.t;
      const e = Object.assign({ x: xC, y: yB, tx, ty, face: 1, t: rnd(0, 3), vx: 0 }, typeof L.e === 'function' ? L.e(tx, ty) : L.e);
      if (e.type === 'sp') { sps[e.id] = [xC + (e.dx || 0), yB]; continue; }
      if (e.type === 'door' || e.type === 'portal') sps[e.sp || ch] = sps[e.sp || ch] || [xC, yB];
      if (e.spId) sps[e.spId] = [xC - TS, yB];
      e.hx = e.x; this.ents.push(e);
    }
    this.sps = sps;
    // hero
    let pos = typeof sp === 'string' ? sps[sp] : Array.isArray(sp) ? sp : null;
    if (!pos) pos = sps.start || sps.L || [TS * 2, this.h * TS / 2];
    const h = makeHero(pos[0] - 11, pos[1] - 64);
    if (prev) { h.cd = prev.cd; h.buffs = prev.buffs; h.heat = prev.heat; h.face = prev.face; h.featherT = prev.featherT; h.st = prev.st || {}; }
    if (typeof sp === 'string' && sp === 'R') h.face = -1; if (typeof sp === 'string' && sp === 'L') h.face = 1;
    this.hero = h; h.atkLock = true;
    if (!this.standable(h)) this.dropToFloor(h);
    P.x = h.x; P.y = h.y;
    const fresh = [];
    for (const [mid, x, y] of (this.pendingMons || [])) { const mm = spawnMon(mid, x, y); if (mm.d.boss) { mm.alive = false; mm.respawn = false; } else fresh.push(mm); }
    rollElites(fresh, h);
    alliesFollow(); kaelAllyCheck(); eldaAllyCheck();
    if (P.flags.spMilePaid) { const n = P.flags.spMilePaid; delete P.flags.spMilePaid; setTimeoutW(1.6, () => toast(`레벨 보상 SP +${n}`, UI.accent)); }
    if (P.flags.spRefund) { const n = P.flags.spRefund; delete P.flags.spRefund; setTimeoutW(1.2, () => toast(`스킬 트리가 바뀌어 스킬 포인트 ${n}점을 돌려받았다 (${keyName('menu')} → 스킬)`, UI.accent)); }
    this.pendingMons = null;
    this.mons = this.mons.filter(mm => mm.alive || mm.respawn);
    this.igni = { x: h.x - 30, y: h.y, t: 0 };
    this.cam.x = this.camTarget().x; this.cam.y = this.camTarget().y;
    Snd.music(typeof m.music === 'function' ? m.music() : m.music);
    this.banner = { text: m.name, t: 0 };
    this.wx = []; this.amb = [];
  },
  standable(h) { return !solidT(Math.floor((h.x + 2) / TS), Math.floor((h.y + h.h - 2) / TS)) && !solidT(Math.floor((h.x + h.w - 2) / TS), Math.floor((h.y + h.h - 2) / TS)); },
  dropToFloor(b) { const fy = floorY(b.x + b.w / 2, b.y); b.y = fy - b.h; },
  tileAt(tx, ty) {
    if (ty < 0) return this.tileAt(tx, 0) === '#' ? '#' : '.';
    if (ty >= this.h) return '.';
    if (tx < 0 || tx >= this.w) { if (this.arena) return '#'; const e = tx < 0 ? this.m.left : this.m.right; if (e) return this.grid[ty][tx < 0 ? 0 : this.w - 1]; return '#'; }
    return this.grid[ty][tx];
  },
  bounds(b) { const A = this.arena; if (A && (b === this.hero || b.inFight || b.add)) return A; if (A && b.x + b.w <= A[0] + 2) return [0, A[0]]; if (A && b.x >= A[1] - 2) return [A[1], this.w * TS]; const Z = this.zone; if (Z && this.fight && (b === this.hero || b.inFight)) return [Math.max(0, Z[0]), Math.min(this.w * TS, Z[1])]; const hero = b === this.hero; return [hero && this.m.left ? -TS * 2 : 0, hero && this.m.right ? this.w * TS + TS * 2 : this.w * TS]; },
  vis(e) { return !e.cond || e.cond(); },
  ceilAt(tx, ty) { for (let k = 1; k <= 10; k++) { const yy = ty + k; if (yy >= this.h) return false; const q = this.grid[yy] && this.grid[yy][Math.max(0, Math.min(this.w - 1, tx))]; if (q !== '#' && q !== 'I') return true; } return false; },
  // inside a wall that comes down from the ceiling (up to 3 wide): what do the rooms on both sides show on this row?
  // 0 nothing to match, 2 floor top, 3 the row under it, 4 ceiling, 5 ceiling edge
  wallEnd(tx, ty) {
    const g = (x, y) => y >= 0 && y < this.h && x >= 0 && x < this.w ? this.grid[y][x] : '#', wall = c => c === '#' || c === 'I';
    if (!wall(g(tx, ty - 1)) || !wall(g(tx, ty + 1)) && ty + 1 < this.h) return 0;
    const side = dir => {
      for (let i = 1; i <= 3; i++) {
        const x = tx + dir * i; if (x < 0 || x >= this.w || !wall(g(x, ty))) return 0;
        if (!wall(g(x, ty - 1))) return 2;
        if (!wall(g(x, ty - 2)) && ty > 2) return 3;
        if (this.ceilAt(x, ty) && !this.wallTop(x, ty)) return wall(g(x, ty + 1)) ? 4 : 5;
      }
      return 0;
    };
    const a = side(-1), b = side(1); if (!a || !b) return 0;
    if (a >= 4 && b >= 4) return Math.min(a, b);
    return a === b && this.wallTop(tx, ty) ? a : 0; // floor rows: only under a wall that reaches the ceiling
  },
  wallTop(tx, ty) { for (let y = 2; y < ty; y++) { const c = this.grid[y][tx]; if (c !== '#' && c !== 'I') return false; } return ty > 2; },
  heroPos() { const h = this.hero; return [h.x + h.w / 2, h.y + h.h]; },
  camTarget() {
    const h = this.hero, vw = W, vh = VIEW_H, look = h.face * 40;
    let x = h.x + h.w / 2 + look - vw / 2, y = h.y + h.h / 2 - vh * 0.64; // 960x540: hero a bit lower so more of the scene above shows
    let x0 = 0, x1 = this.w * TS - vw; if (this.arena) { x0 = Math.max(x0, this.arena[0]); x1 = Math.min(x1, this.arena[1] - vw); if (x1 < x0) x0 = x1 = Math.max(0, Math.min(this.w * TS - vw, (this.arena[0] + this.arena[1]) / 2 - vw / 2)); } // never past the map edge (feedback 2026-12-20)
    // feedback #11: the view may run BOT_PAD px past the map bottom (drawn as more ground) so feet and name tags clear the skill bar
    x = Math.max(x0, Math.min(x1, x)); y = Math.max(0, Math.min(this.h * TS - vh + BOT_PAD, y));
    if (this.w * TS < vw) x = (this.w * TS - vw) / 2; if (this.h * TS < vh) y = R2((this.h * TS - vh) / 2); // small rooms: centred vertically (feedback #12)
    return { x, y };
  },
  nearEnt() {
    const h = this.hero, cx = h.x + h.w / 2;
    let best = null, bd = 1e9;
    for (const e of this.ents) {
      if (!this.vis(e) || !(e.talk || e.type === 'door' || e.type === 'chest' || e.type === 'save' || e.type === 'sign' || e.type === 'portal')) continue;
      if (this.fight && ['door', 'portal', 'save', 'sign', 'npc'].includes(e.type)) continue; // in a story fight nobody leaves by a door or stops to chat: the scene would never end (2026-12-26, tools/whole.js)
      const d = Math.abs(e.x - cx), dy = Math.abs(e.y - (h.y + h.h));
      if (d < (e.r || (e.type === 'door' ? 56 : 36)) && dy < 70 && d < bd) { best = e; bd = d; }
    }
    return best;
  },
  interact(e) {
    const h = this.hero; if (e.x !== h.x + h.w / 2) h.face = e.x > h.x ? 1 : -1;
    if (e.type === 'npc' && e.look) e.face = h.x + h.w / 2 > e.x ? 1 : -1;
    runScript(async () => {
      if (e.type === 'door' || e.type === 'portal') { if (e.lock && !e.lock()) { if (e.locked) await e.locked(); else await say('', '잠겨 있다.'); return; } await warpTo(e.to[0], e.to[1]); return; }
      if (e.type === 'chest') { const k = 'chest_' + e.id; if (P.flags[k]) { await say('', '빈 상자다.'); return; } setF(k); Snd.sfx('chest'); if (e.gold) { P.gold += e.gold; await say('', `${e.gold} 골드를 손에 넣었다!`); } else await give(e.item, e.n || 1); return; }
      if (e.type === 'sign') { await say('', e.text); return; }
      if (e.type === 'save') { await restSave(e); return; }
      if (e.talk) await e.talk(e);
    });
  },
  update(dt) {
    P.time += dt; this.liqT += dt;
    this.sfxT = Math.max(0, (this.sfxT || 0) - dt); this.impT = Math.max(0, (this.impT || 0) - dt);
    for (const t of this.toasts) t.t += dt; this.toasts = this.toasts.filter(t => t.t < 2.6);
    if (this.banner) { this.banner.t += dt; if (this.banner.t > 3) this.banner = null; }
    if (this.shout) { this.shout.t += dt; if (this.shout.t > 2.2) this.shout = null; }
    // world timers
    if (this.wt.length) { const due = []; for (const t of this.wt) { t.t -= dt; if (t.t <= 0) due.push(t); } if (due.length) { this.wt = this.wt.filter(t => t.t > 0); for (const t of due) t.fn(); } }
    const h = this.hero, control = !this.busy && !h.dead;
    if (control && pr('menu')) { consume('menu'); consume('cancel'); openMenu(); return; }
    if (!Input.held.atk) h.atkLock = false; if (!control) h.atkLock = true;
    heroUpdate(h, dt, control); zoneStep(dt);
    if (control) {
      if (h.castBuf) { h.castBuf.t -= dt; if (h.castBuf.t <= 0 || h.dead) h.castBuf = null; else if (h.castT <= 0.12 && !h.roll && !h.dash) { const id = h.castBuf.id; h.castBuf = null; tryCast(id); } } // 31차-1 buffered skill
      if (Input.held.atk && !h.atkLock) tryCast(basicSkill());
      for (let i = 0; i < 4; i++) if (pr('s' + (i + 1))) tryCast(P.keys[i]);
      if (pr('ws')) { const w = weaponSkill(); if (w) tryCast(w); else { floatW(heroCX(), World.hero.y - 14, '무기 기술 없음', '#9a90aa', 16); Snd.sfx('bad'); } }
      if (pr('hp')) quickPotion('hp'); if (pr('mpot')) quickPotion('mp');
      if (pr('up') && !h.climb) { const e = this.nearEnt(); if (e) { consume('up'); this.interact(e); } }
    }
    if (!h.dead) heroHazards(h);
    P.x = h.x; P.y = h.y;
    // NPC idle wander
    for (const e of this.ents) {
      e.t += dt;
      if (e.type === 'npc' && e.wander && !this.busy && !e.moveTo) {
        e.wt = (e.wt ?? rnd(1, 4)) - dt;
        if (e.wt <= 0) { e.wt = rnd(2, 5); e.tvx = Math.random() < 0.5 ? 0 : (Math.random() < 0.5 ? -1 : 1) * 40; }
        // 36차-5: ease into and out of steps; a turn first stops, waits a beat, then faces the new way
        const tv = e.tvx || 0;
        if (tv && e.vx && Math.sign(tv) !== Math.sign(e.vx)) e.vx = Math.sign(e.vx) * Math.max(0, Math.abs(e.vx) - 120 * dt);
        else if (tv && !e.vx && Math.sign(tv) !== (e.face || 1)) { e.turnP = (e.turnP || 0) + dt; if (e.turnP > 0.25) { e.face = Math.sign(tv); e.turnP = 0; } }
        else { e.turnP = 0; e.vx = e.vx < tv ? Math.min(tv, e.vx + 120 * dt) : Math.max(tv, e.vx - 120 * dt); if (Math.abs(e.vx) < 1 && !tv) e.vx = 0; }
        const nx = e.x + e.vx * dt; if (Math.abs(nx - e.hx) > (e.wander * TS)) { e.vx = 0; e.tvx = 0; } else e.x = nx;
      }
      if (e.moveTo) { const d = e.moveTo.x - e.x; if (Math.abs(d) < 3) { e.x = e.moveTo.x; e.vx = 0; const r = e.moveTo.r; e.moveTo = null; r(); } else { e.vx = Math.sign(d) * e.moveTo.sp; e.face = Math.sign(d); e.x += e.vx * dt; } }
    }
    // combat simulation
    if (!this.busy || this.fight) {
      for (const m of this.mons) monUpdate(m, dt);
      allyUpdate(dt);
      hitsUpdate(dt); hazUpdate(dt); dropsUpdate(dt); fightCheck(dt);
    }
    // triggers & edges
    if (control) {
      const hx = h.x + h.w / 2;
      if (!this.fight) for (const e of this.ents) if (e.type === 'trig' && this.vis(e) && Math.abs(hx - e.x) < (e.w || 1) * TS / 2 && !floorBetween(e, this.hero) && !e.running && (!e.once || !P.flags['trig_' + this.id + e.tx])) {
        if (e.once) setF('trig_' + this.id + e.tx); e.running = 1; runScript(async () => { try { await e.fn(e); } finally { e.running = 0; } }); break;
      }
      if (!this.busy && !this.arena) {
        const thrown = h.pushT > 0 && !h.roll && !h.dash; // T-20261225-1: a blow that throws him over the edge does not change the map; walking does
        if (hx < 4 && this.m.left) { if (thrown && !Input.held.left) { h.x = 4 - h.w / 2; h.vx = Math.max(0, h.vx); } else runScript(() => warpTo(this.m.left[0], this.m.left[1])); }
        else if (hx > this.w * TS - 4 && this.m.right) { if (thrown && !Input.held.right) { h.x = this.w * TS - 4 - h.w / 2; h.vx = Math.min(0, h.vx); } else runScript(() => warpTo(this.m.right[0], this.m.right[1])); }
      }
    }
    // camera
    const ct = this.camTarget(), k = Math.min(1, dt * 7);
    this.cam.x += (ct.x - this.cam.x) * k; this.cam.y += (ct.y - this.cam.y) * Math.min(1, dt * 5);
    // Igni follows behind the hero's shoulder
    if (P.flags.igni) { const I = this.igni; I.t += dt; const tx = h.x + h.w / 2 - h.face * 34, ty = h.y - 6 + Math.sin(I.t * 3) * 6; I.x += (tx - I.x) * Math.min(1, dt * 4); I.y += (ty - I.y) * Math.min(1, dt * 4); if (Math.random() < 0.3) emit(I.x, I.y + 8, 1, { cols: FIRE, ang: Math.PI / 2, spread: 0.6, smin: 10, smax: 30, grav: -40, size: 4, lmax: 0.4, layer: 1 }); }
    // weather
    const cold = this.m.cold && this.m.cold();
    const wth = typeof this.m.weather === 'function' ? this.m.weather() : this.m.weather;
    if (wth === 'blizzard') { for (let k = 0; k < 2; k++) if (this.wx.length < 170) this.wx.push({ x: rnd(0, W + 200), y: -6, v: rnd(70, 140), s: rnd(-190, -110), z: Math.random() < 0.3 ? 3 : 2 }); }
    else if (cold || wth === 'snow') { if (this.wx.length < 70) this.wx.push({ x: rnd(0, W), y: -6, v: rnd(30, 70), s: rnd(-20, 20), z: Math.random() < 0.3 ? 3 : 2 }); }
    else if (wth === 'ember') { if (this.wx.length < 40) this.wx.push({ x: rnd(0, W), y: VIEW_H + 4, v: -rnd(20, 50), s: rnd(-10, 10), z: 2, ember: 1 }); }
    for (const p of this.wx) { p.y += p.v * dt; p.x += (p.s + Math.sin(gameTime + p.y * 0.02) * 10) * dt; }
    this.wx = this.wx.filter(p => p.y < VIEW_H + 8 && p.y > -10);
    // ambient motes (screen space, very few): leaves, fireflies, dust, embers
    const ak = AMBIENT[this.m.theme]; this.amb = this.amb || [];
    if (ak && this.amb.length < ak.n && Math.random() < dt * ak.n * 0.6) this.amb.push({ x: rnd(0, W), y: ak.up ? VIEW_H + 4 : ak.fall ? -6 : rnd(20, VIEW_H - 40), t: 0, life: rnd(4, 9), ph: rnd(0, 6), k: ak });
    for (const p of this.amb) { const k = p.k; p.t += dt; p.y += (k.up ? -14 : k.fall ? 22 : Math.sin(p.ph + p.t * 0.7) * 6) * dt; p.x += (Math.sin(p.ph + p.t * (k.fall ? 2.2 : 0.9)) * (k.fall ? 26 : 10) + (k.fall ? -8 : 0)) * dt; }
    this.amb = this.amb.filter(p => p.t < p.life && p.y < VIEW_H + 8 && p.y > -10);
  },
  draw() {
    const shk = FX.shake * CFG.shakeK(), cx = R2(this.cam.x + (FX.kx || 0) * CFG.shakeK() + (shk ? rnd(-shk, shk) : 0)), cy = R2(this.cam.y + (FX.ky || 0) * CFG.shakeK() + (shk ? rnd(-shk, shk) : 0));
    const m = this.m, th = m.theme;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, VIEW_H); ctx.clip();
    if (typeof camZoomApply === 'function') { camZoomApply(this, cx, cy, Math.min(0.05, gameTime - (this.camT ?? gameTime))); this.camT = gameTime; }
    drawBG(m, cx, cy);
    if (typeof drawUnder === 'function') drawUnder(cx, cy);
    // props behind
    for (const p of (m.bigp || [])) drawProp(p[0], p[1] * TS + TS / 2, (p[2] + 1) * TS, cx, cy, { flip: p[3] });
    for (const p of (m.props || [])) if (!p[4] || p[4]()) drawProp(p[0], p[1] * TS + TS / 2, (p[2] + 1) * TS, cx, cy, { flip: p[3] });
    // tiles
    const tx0 = Math.floor(cx / TS) - 1, tx1 = Math.floor((cx + W) / TS) + 1, ty0 = Math.floor(cy / TS) - 1, ty1 = Math.floor((cy + VIEW_H) / TS) + 1;
    const liqFr = Math.floor(this.liqT * 4) % 4, liqKind = THEMES[th].liquid || 'water';
    const spikes = [], ter = terImg('ter', th), pltOn = terImg('plt', th) && !m.platVis; drawTerPlats(m, cx, cy, tx0, tx1, ty0, ty1);
    for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
      const c = ty >= this.h ? (this.grid[this.h - 1][clamp(tx, 0, this.w - 1)] === '#' ? '#' : '.') : this.tileAt(tx, ty); if (!c || c === '.') continue;
      const X = tx * TS - cx, Y = ty * TS - cy;
      if (c === '#') {
        const open = t => { if (t[1] >= this.h) return false; const q = this.tileAt(t[0], t[1]); return !(q === '#' || q === 'I'); };
        if (ter) { const q = terTile(ter, tx, ty, open); ctx.drawImage(ter, q[0], q[1], 16, q[2], X, Y + q[3], TS, q[2] * 2); continue; }
        let mask = (open([tx, ty - 1]) ? 1 : 0) | (open([tx - 1, ty]) ? 2 : 0) | (open([tx + 1, ty]) ? 4 : 0) | (open([tx, ty + 1]) ? 8 : 0);
        let depth = mask & 1 ? 0 : (open([tx, ty - 2]) ? 1 : 2);
        const thin = !mask && CEIL_THEMES[th] ? this.wallEnd(tx, ty) : 0; // T-20261222-4: a wall between rooms keeps the ceiling and floor lines whole
        if (thin === 1 || thin === 2) { mask |= 1; depth = 0; } else if (thin === 3) depth = 1;
        if (!(mask & 1) && !(mask & 6) && CEIL_THEMES[th] && (thin > 3 || this.ceilAt(tx, ty))) { if (thin === 5) mask |= 8; const C = CEIL_THEMES[th]; ctx.fillStyle = C[0]; ctx.fillRect(X, Y, TS, TS); if (mask & 8) { ctx.fillStyle = C[1]; ctx.fillRect(X, Y + TS - 10, TS, 6); ctx.fillStyle = C[2]; ctx.fillRect(X, Y + TS - 4, TS, 4); if ((tx & 1) === 0) { ctx.fillStyle = C[1]; ctx.fillRect(X + 12, Y + TS, 8, 6); } } continue; }
        ctx.drawImage(groundTile(th, mask, ((tx * 7 + ty * 13) & 0xffff), depth), X, Y - TOV * 2, TS, TS + TOV * 2);
      } else if (c === '=') { if (pltOn) continue; const v = m.platVis ? m.platVis(tx, ty) : 1; if (v > 0) { ctx.globalAlpha = v; ctx.drawImage(platTile(th), X, Y, TS, TS); ctx.globalAlpha = 1; } } // platVis: shelves seen only by firelight (11zh)
      else if (c === 'H') drawTile16(ladArt(th), ladderTile(th), 0, 0, X, Y);
      else if (c === '^') spikes.push([X, Y]);
      else if (c === '~') { const top = this.tileAt(tx, ty - 1) !== '~'; drawTile16(terImg('liq', liqKind), liquidTile(liqKind, top, liqFr), ((tx & 1) * 16 + Math.floor(this.liqT * (liqKind === 'lava' ? 5 : 9))) % 32, top ? 0 : 16, X, Y); }
      else if (c === 'I') drawTile16(IMG.iceblock, iceBlockTile((tx + ty) % 3), ...iceCut(this, tx, ty), X, Y);
    }
    for (const [X, Y] of spikes) drawTile16(spkArt(th), spikeTile(th), (Math.round((X + cx) / TS) & 1) * 16, 0, X, Y); // after the ground, whose grass or snow cap hid them
    drawDecor(cx, cy);
    // entities
    const near = !this.busy ? this.nearEnt() : null;
    // name labels: nearest first, a label that would overlap one already shown is left out
    const hx0 = this.hero ? this.hero.x + 11 : 0, lbl = new Set(), spans = [];
    if (this.hero && !this.busy) for (const e of this.ents.filter(e => e.type === 'npc' && e.name && !e.hidden && this.vis(e) && Math.abs(e.x - hx0) < 140).sort((a, b) => Math.abs(a.x - hx0) - Math.abs(b.x - hx0))) {
      const tw = (txtW(e.name, 14) + 12) / CAMZ.z, a = e.x - tw / 2, b = e.x + tw / 2;
      if (spans.some(([p, q]) => a < q && b > p)) continue; spans.push([a, b]); lbl.add(e);
    }
    for (const e of this.ents) {
      if (!this.vis(e) || e.hidden) continue;
      const X = e.x - cx, Y = e.y - cy; if (X < -120 || X > W + 120) continue;
      if (e.type === 'npc') { drawNPC(e, cx, cy); }
      else if (e.type === 'chest') drawProp(P.flags['chest_' + e.id] ? 'chestO' : 'chest', e.x, e.y, cx, cy);
      else if (e.type === 'sign') drawProp('gsign', e.x, e.y, cx, cy);
      else if (e.type === 'save') { drawProp(e.prop || 'campfire', e.x, e.y, cx, cy); if (Math.random() < 0.5) emit(e.x + rnd(-8, 8), e.y - 8, 1, { cols: FIRE, ang: -Math.PI / 2, spread: 0.4, smin: 20, smax: 60, grav: -60, size: 5, lmax: 0.5 }); }
      else if (e.type === 'portal') { /* drawn by drawExits (flat arch, no glow) */ }
      else if (e.prop) drawProp(coldProp(e), e.x, e.y, cx, cy, { flip: e.flip });
      if (e.gate && !P.flags[e.gate] && IMG.iceblock) ctx.drawImage(IMG.iceblock, Math.round(e.x - cx) - TS, Math.round(e.y - cy) - TS * 4, TS * 2, TS * 4);
      else if (e.gate && !P.flags[e.gate]) for (let k = 0; k < 4; k++) for (let j = -1; j <= 0; j++) ctx.drawImage(iceBlockTile((k + j) & 1), Math.round(e.x - cx + j * TS), Math.round(e.y - cy - (k + 1) * TS), TS, TS);
      if (e === near && !this.busy) { const hh = e.type === 'npc' ? npcHeight(e) : 50; const by = Math.round(Y - hh - 18 + Math.sin(gameTime * 5) * 2); const ku = keyName('up'), kw = ku === '↑' ? 24 : R4(txtW(ku, 16) + 16); win(Math.round(X - kw / 2), by - 4, kw, 22, { bg: 'rgba(30,14,10,0.9)' }); if (kw === 24) txt(ku, Math.round(X - 5), by - 1, '#ffe066', 16); else txt(ku, X, by - 3, '#ffe066', 16, 'center'); }
      if (e.type === 'door' && this.m.safe && MAPS[e.to[0]] && e !== near && Math.abs(e.x - heroCX()) >= 110 && Math.abs(e.x - heroCX()) < 360 && !this.busy) { unzoom(X, Y - 130, () => { const nm = MAPS[e.to[0]].name, tw = txtW(nm, 20); ctx.fillStyle = UI.ink; ctx.fillRect(-Math.round(tw / 2) - 6, -26, tw + 12, 26); txt(nm, -Math.round(tw / 2), -23, e.to[0] === 'temple' ? UI.accent : UI.text, 20); }); } // feedback #1: door names readable from afar
      if (lbl.has(e)) unzoom(X, Y + 2, () => { const tw = txtW(e.name, 14); ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(-Math.round(tw / 2) - 4, 0, tw + 8, 20); txt(e.name, -Math.round(tw / 2), 1, '#ffe0b0', 14); });
    }
    drawExits(cx, cy);
    partsDraw(0, cx, cy);
    entFlames(cx, cy);
    drawDrops(cx, cy);
    drawHits(cx, cy, true); fxDraw(cx, cy, true); drawWallAura(cx, cy, true); // big area effects + afterimages behind the actors
    for (const mm of this.mons) drawMon(mm, cx, cy);
    for (const mm of this.mons) { drawEliteMark(mm, cx, cy); if (mm.frzUntil) drawFrozen(mm, cx, cy); }
    drawAllies(cx, cy);
    // hero
    const h = this.hero;
    if (!(h.inv > 0 && !(h.hurtT > 0) && !h.dead && Math.floor(gameTime * 20) % 2 && h.inv < 0.95)) {
      if (h.dead) { ctx.globalAlpha = Math.max(0, Math.min(1, 1 - ((h.deadT || 0) - 1.1) * 2)); drawHeroSprite(h, cx, cy, heroLook()); ctx.globalAlpha = 1; } // knees → tip over → lie, then fade
      else { // feedback #13: standing on an NPC, the hero goes see-through so both stay readable
        const onNpc = !this.fight && this.ents.some(e => e.type === 'npc' && this.vis(e) && Math.abs(e.x - (h.x + h.w / 2)) < 22 && Math.abs(e.y - (h.y + h.h)) < 40);
        if (onNpc) ctx.globalAlpha = 0.6;
        drawHeroSprite(h, cx, cy, heroLook(), { white: h.hurtT > 0.14 }); ctx.globalAlpha = 1;
      }
    }
    if (P.flags.igni) { const I = this.igni, s = igniSprite(Math.floor(gameTime * 6) % 4, P.flags.ember3 ? 3 : P.flags.ember2 ? 2 : 1); ctx.drawImage(s, R2(I.x - cx - 14), R2(I.y - cy - 16), 28, 32); }
    exitPlatesFlush(); // the names of the ways out, in front of the hero (T-20261225-4)
    drawHits(cx, cy, false); fxDraw(cx, cy, false); drawWallAura(cx, cy, false); drawHaz(cx, cy);
    partsDraw(1, cx, cy);
    // weather
    for (const p of this.wx) { ctx.fillStyle = p.ember ? 'rgba(255,170,80,0.7)' : 'rgba(240,248,255,0.85)'; ctx.fillRect(R2(p.x), R2(p.y), p.z === 3 ? 4 : 2, p.z === 3 ? 4 : 2); }
    for (const p of (this.amb || [])) { const k = p.k, fade = Math.min(1, p.t, (p.life - p.t)); ctx.globalAlpha = fade * (k.blink ? 0.35 + 0.65 * Math.max(0, Math.sin(p.t * 3 + p.ph)) : k.a); ctx.fillStyle = k.cols[Math.floor(p.ph * 10) % k.cols.length]; const flip = k.fall && Math.sin(p.t * 4 + p.ph) > 0; ctx.fillRect(R2(p.x), R2(p.y), flip ? 2 : k.w, flip ? k.w : 2); }
    ctx.globalAlpha = 1;
    // soft light around Igni everywhere (dark maps already light it)
    if (P.flags.igni && !(typeof m.dark === 'function' ? m.dark() : m.dark)) { const I = this.igni, r = 70, x = I.x - cx, y = I.y - cy; ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,150,60,0.16)'); g.addColorStop(1, 'rgba(255,150,60,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.globalCompositeOperation = 'source-over'; }
    drawForeground(m, cx);
    // lighting
    const dark = typeof m.dark === 'function' ? m.dark() : m.dark;
    if (dark) {
      const L = [[h.x + h.w / 2 - cx, h.y + 30 - cy, { r: 150, col: isKael() ? 'rgba(170,210,255,' : 'rgba(255,170,90,' }]];
      if (P.flags.igni) L.push([this.igni.x - cx, this.igni.y - cy, { r: 90, col: 'rgba(255,150,60,' }]);
      for (const p of (m.props || [])) { const P2 = PROP[p[0]]; if (P2 && P2.light) { const [dx, dy, r, col] = P2.light; const s = P2.img ? 2 : 1; L.push([p[1] * TS + TS / 2 - (P2.w || 0) * s / 2 + dx * s - cx, (p[2] + 1) * TS - (P2.h || 0) * s + dy * s - cy, { r, col }]); } }
      for (const e of this.ents) if (e.type === 'save' || e.light) L.push([e.x - cx, e.y - 16 - cy, { r: e.light || 160, col: 'rgba(255,160,70,' }]);
      for (const o of this.hits) if (o.light) L.push([o.x - cx, o.y - cy, { r: o.light, col: 'rgba(255,150,60,' }]);
      if (THEMES[m.theme] && THEMES[m.theme].liquid === 'lava') { const tx0 = Math.max(0, Math.floor(cx / TS) - 2), tx1 = Math.min(this.w - 1, Math.ceil((cx + W) / TS) + 2); for (let ty = 0; ty < this.h; ty++) for (let tx = tx0; tx <= tx1; tx += 2) if (this.grid[ty][tx] === '~' && this.tileAt(tx, ty - 1) !== '~') L.push([tx * TS + TS - cx, ty * TS - cy, { r: 120 + Math.sin(gameTime * 3 + tx) * 10, col: 'rgba(255,110,40,' }]); }
      for (const o of this.haz) if (o.draw === 'fire' || o.draw === 'lava') L.push([o.x - cx, o.y - cy, { r: 60, col: 'rgba(255,120,40,' }]);
      drawLighting(dark, L, m.darkCol);
    }
    drawVignette(dark ? 0.22 : 0.3);
    floatsDraw(true, cx, cy);
    ctx.restore();
    drawHUD();
    if (this.fight && this.fight.boss) drawBossBar();
    if (this.shout) { const a = Math.min(1, this.shout.t * 4, (2.2 - this.shout.t) * 3); ctx.globalAlpha = a; const tw = txtW(this.shout.text, 22); win(W / 2 - tw / 2 - 20, 70, tw + 40, 44, { bg: 'rgba(40,8,8,0.9)' }); txt(this.shout.text, W / 2 - tw / 2, 80, '#ffd0a0', 22); ctx.globalAlpha = 1; }
    if (this.banner) { // map name: the panel opens from the centre in 8px steps (0.2 s), text lands, then a two-step fade out
      const b = this.banner, tw = txtW(b.text, 24), fw = R4(tw + 64), k = Math.min(1, b.t / 0.2), w = Math.max(16, Math.floor(fw * k / 8) * 8);
      if (b.t > 2.6) ctx.globalAlpha = b.t > 2.8 ? 0.35 : 0.7;
      nine('panel', R4(W / 2 - w / 2), 16, R4(w), 44);
      if (k >= 1) txt(b.text, W / 2, 26 - (b.t < 0.28 ? 2 : 0), UI.text, 24, 'center');
      ctx.globalAlpha = 1;
    }
    { const to = chCard ? 248 : this.shout ? 120 : 72, y = this.toastY || 72; this.toastY = y < to ? Math.min(to, y + 16) : Math.max(to, y - 16); } // a boss warning or a chapter card keeps its place: the notices make room below it
    this.toasts.forEach((t, i) => { // notices slide in from the right edge (0.15 s, 8px steps) and leave the same way
      const tw = R4(txtW(t.text, 20) + 24), inK = Math.min(1, t.t / 0.15), outK = Math.min(1, Math.max(0, (2.6 - t.t) / 0.15));
      const off = Math.floor((1 - Math.min(inK, outK)) * (tw + 16) / 8) * 8, x = W - 12 - tw + off, y = this.toastY + i * 40;
      nine('panel', x, y, tw, 32); ctx.fillStyle = t.col; ctx.fillRect(x, y + 4, 4, 24); txt(t.text, x + 14, y + 6, t.col, 20);
    });
  }
};
const lightCv = mk(W, H), lctx = lightCv.getContext('2d');
function drawLighting(dark, lights, col = '6,4,14') {
  lctx.globalCompositeOperation = 'source-over';
  lctx.clearRect(0, 0, W, H);
  lctx.fillStyle = `rgba(${col},${dark})`; lctx.fillRect(0, 0, W, H);
  lctx.globalCompositeOperation = 'destination-out';
  for (const [x, y, L] of lights) {
    const r = L.r * (1 + Math.sin(gameTime * 7 + x) * 0.03);
    const g = lctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.5, 'rgba(0,0,0,0.75)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    lctx.fillStyle = g; lctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  ctx.drawImage(lightCv, 0, 0);
  ctx.globalCompositeOperation = 'lighter';
  for (const [x, y, L] of lights) { const r = L.r * 0.7; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, L.col + '0.22)'); g.addColorStop(1, L.col + '0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
  ctx.globalCompositeOperation = 'source-over';
}

// dialog portrait from the asset sprite: head and shoulders, scaled to fit the box
const headXCache = {};
function headX(key) { // middle of the head: the opaque columns in the top fifth of the first frame
  if (headXCache[key] != null) return headXCache[key];
  const m = ASSET_MAN[key], bb = animBBox(key), n = Math.max(3, Math.round(bb.h * 0.2)), c = mk(m.fw, m.fh), g = c.getContext('2d'); g.drawImage(IMG[key], 0, 0, m.fw, m.fh, 0, 0, m.fw, m.fh);
  const d = g.getImageData(0, bb.y, m.fw, n).data; let a = m.fw, b = 0;
  for (let i = 0; i < m.fw * n; i++) if (d[i * 4 + 3] > 100) { a = Math.min(a, i % m.fw); b = Math.max(b, i % m.fw); }
  return headXCache[key] = b >= a ? Math.round((a + b) / 2) : Math.round(bb.x + bb.w / 2);
}
function drawPortrait(look, x, y, w, h) {
  const L = NPC_LOOK[look] || (HERO_LOOKS[look] ? { hero: look } : null); if (!L) return false;
  let src, sx, sy, sw, sh, flip = false;
  if (L.hero) { src = heroSheet(L.hero); if (!src) return false; if (src.height >= 96) { const q = src.height / 96; sx = 35 * q | 0; sy = 32 * q; sw = 28 * q; sh = 30 * q; } else if (src.height >= 64) { sx = 18; sy = 2; sw = 28; sh = 30; } else { sx = 10; sy = 0; sw = 28; sh = 30; } }
  else { const key = npcAnimKey(look, false), man = ASSET_MAN[key]; if (!man) return false; src = recolor(key, L.mode); const bb = animBBox(key); const k = Math.max(2, Math.floor(w / (bb.h * 0.42))); sw = Math.floor(w / k); sh = Math.floor(h / k); sx = headX(key) - (sw >> 1); sy = bb.y - 2; /* T-20261222-2: head and shoulders fill the box, not the whole body */ flip = !!L.fl; }
  const k = Math.min(w / sw, h / sh) | 0 || 1, dw = sw * k, dh = sh * k, dx = x + (w - dw) / 2, dy = y + 4;
  if (flip) { ctx.save(); ctx.translate(dx + dw, dy); ctx.scale(-1, 1); ctx.drawImage(src, sx, sy, sw, sh, 0, 0, dw, dh); ctx.restore(); }
  else ctx.drawImage(src, sx, sy, sw, sh, dx, dy, dw, dh);
  return true;
}
const WorldMode = { opaque: true, update(dt) { if (FX.stop > 0) { FX.stop -= dt; for (const k in Input.pressed) if (Input.pressed[k]) Input.q[k] = true; /* a key pressed while the blow holds the picture still is kept for the next moving frame */ return; } World.update(dt); }, draw() { World.draw(); } };
function basicSkill() { return P && P.hero === 'kael' ? 'icebolt' : P && P.hero === 'kaelf' && !P.flags.k1fire ? 'snowtoss' : 'firebolt'; }

// ---------- Script helpers ----------
async function runScript(fn) {
  World.busy++;
  try { await fn(); } catch (e) { console.error(e); }
  finally { World.busy = Math.max(0, World.busy - 1); }
}
function ev(id) { return World.ents.find(e => e.id === id); }
// move an entity to world x (pixels) or by tiles ('+3' / '-2' strings)
function npcWalk(e, x, sp = 70) {
  if (!e) return Promise.resolve();
  if (typeof x === 'string') x = e.x + parseFloat(x) * TS;
  return new Promise(r => { e.moveTo = { x, sp, r }; });
}
function heroWalk(x, sp = 120) {
  const h = World.hero; if (typeof x === 'string') x = h.x + h.w / 2 + parseFloat(x) * TS;
  return new Promise(r => { h.auto = { tx: x, sp, r }; });
}
function heroFace(d) { World.hero.face = d; }
// legacy helpers kept for older scripts: path strings of l/r steps
async function walk(e, path) { for (const c of path) { if (c === 'l') await npcWalk(e, '-1'); else if (c === 'r') await npcWalk(e, '+1'); else if (c === 'L') e.face = -1; else if (c === 'R') e.face = 1; else await wait(0.25); } }
async function walkHero(path) { for (const c of path) { if (c === 'l') await heroWalk('-1'); else if (c === 'r') await heroWalk('+1'); else if (c === 'L') heroFace(-1); else if (c === 'R') heroFace(1); else await wait(0.25); } }
const enterFn = () => isKael() ? World.m.kOnEnter : World.m.onEnter; // Kael's story has its own map events
// back from a record: the scene that starts on walking in starts here too (2026-12-27: the record is made at the door, so in the throne room
// "from the last record" left Kael standing there with nothing happening)
async function enterAgain() { const oe = enterFn(); if (!oe || P.tale) return; while (Game.top() !== WorldMode) await frame(); await runScript(oe); } // after the 'last time' card is closed
async function warpTo(map, sp) {
  Snd.sfx('door');
  await fadeTo(1, 5);
  World.load(map, sp);
  autoSave();
  const oe = enterFn();
  if (oe) { await fadeTo(0, 5); await oe(); }
  else await fadeTo(0, 5);
}
function autoSave() { try { saveGame(); } catch (e) { } }
async function give(id, n = 1, silent) {
  addItem(id, n); Snd.sfx('item');
  const e = EQUIP[id], tag = e && e.slot === 'wpn' ? `[${rarOf(id).name}] ` : '';
  if (!silent) await say('', `${tag}${jo(itemName(id) + (n > 1 ? ' ×' + n : ''), '을', '를')} 손에 넣었다!${e && e.ws ? ` (무기 기술: ${SKILLS[e.ws].name} — E키)` : ''}`);
}
async function restSave(e) {
  const c = await choose(['쉬면서 기록한다', '그만둔다'], { cancel: 1 }); if (c) return;
  const s = stats(); P.hp = s.hp; P.mp = s.mp; World.hero.st = {}; Snd.sfx('heal');
  for (let i = 0; i < 20; i++) emit(heroCX(), World.hero.y + 40, 1, { cols: ['#fff', '#ffe0a0', '#ffb040'], ang: -Math.PI / 2, spread: 0.8, smin: 30, smax: 120, size: 5, layer: 1 });
  saveGame();
  await say('', e.msg || '따뜻한 불 곁에서 쉬었다. HP와 MP가 회복되고, 여정이 기록되었다.');
}
// a story foe that is left behind (rock between, another storey) for 2.5 s comes to the hero
function zoneStep(dt) {
  const W0 = World, h = W0.hero; if (!W0.zone || !W0.fight || !h || !h.onGround) return;
  for (const m of W0.zoneL || []) {
    if (!m.alive || m.spawnT > 0) continue;
    const dx = Math.abs(m.x + m.w / 2 - heroCX()), dy = Math.abs(m.y + m.h - h.y - h.h); m.lostT = dx > 620 || dy > 150 ? (m.lostT || 0) + dt : 0; if (m.lostT < 2.5) continue;
    for (const d of [200, -200, 130, -130, 70, -70]) {
      const x = heroCX() + d * h.face, y = floorY(x, h.y); if (x < W0.zone[0] + 40 || x > W0.zone[1] - 40 || Math.abs(y - h.y - h.h) > 100 || solidT(Math.floor(x / TS), Math.floor((y - m.h) / TS)) || solidT(Math.floor(x / TS), Math.floor((y - 8) / TS)) || W0.tileAt(Math.floor(x / TS), Math.floor((y - 8) / TS)) !== '.') continue;
      for (let k = 0; k < 2; k++) { emit(m.x + m.w / 2, m.y + m.h / 2, 10, { cols: ['#6e6284', '#4e4264', '#342a48'], smin: 30, smax: 120, size: 6, lmax: 0.5, layer: 1 }); if (!k) { m.x = x - m.w / 2; m.y = y - m.h; m.vx = m.vy = 0; m.lostT = 0; Snd.sfx('dash'); } }
      break;
    }
  }
}
// spawn monsters and fight them (cutscene battles)
async function battle(ids, o = {}) {
  const h = World.hero, list = [];
  const base = o.x ?? (h.x + h.w / 2 + h.face * 220);
  [].concat(ids).forEach((id, i) => { const x = base + (i - (ids.length - 1) / 2) * 70; const y = floorY(x, h.y - 40); list.push(spawnMon(id, x, y, { respawn: false, angry: 30, spawnT: 0.6, inFight: 1 })); });
  if (o.arena) { World.arenaFloor = floorY((o.arena[0] + o.arena[1]) / 2, h.y); for (const m of World.mons) if (m.alive && !list.includes(m) && m.x + m.w > o.arena[0] - 480 && m.x < o.arena[1] + 480) { m.alive = false; emit(m.x + m.w / 2, m.y + m.h / 2, 12, { cols: ['#888', '#555'], layer: 1 }); m.deadT = 9; m.respawnT = 0; } }
  // a story fight on the open road: nobody walks out of it. While a fight is on, story spots are asleep, so leaving one
  // running (2026-12-23: past Bella, all the way through the boss ground) skipped them. ~31 tiles each way; the foes keep up (zoneStep).
  World.zone = o.arena ? null : [h.x - 1000, h.x + 1000]; World.zoneL = list;
  const r = await fight(list, o); World.zone = null;
  if (r === 'lose' && !o.canLose) return 'lose';
  if (!o.music) Snd.music(typeof World.m.music === 'function' ? World.m.music() : World.m.music);
  return r;
}
async function gameOver() {
  P.hp = 0;
  const has = !!loadSave();
  await narrate(['불꽃이 꺼졌다…', '…그러나 꺼진 불씨 속에도, 아직 온기는 남아 있었다.'], { col: '#ff9a7a' });
  const t1 = !!P.tale, opts = [t1 ? '다시 눈을 뜬다' : '하르벤에서 다시 일어선다 (골드 절반)']; if (has) opts.push('마지막 기록에서 다시 시작'); opts.push('타이틀로');
  const c = await choose(opts);
  const pick = opts[c];
  if (pick === opts[0] && t1) await (P.tale === 2 ? r2Wake() : k1Wake());
  else if (pick.startsWith('하르벤')) { P.gold = Math.floor(P.gold / 2); const s = stats(); P.hp = s.hp; P.mp = s.mp; World.hero = null; World.load('village', 'inn'); await fadeTo(0, 3); await say('보리', '정신이 드냐? 마을 앞에 쓰러져 있는 걸 사냥꾼이 업고 왔다. 무리하지 마라.'); }
  else if (pick.startsWith('마지막')) { applySave(loadSave()); World.hero = null; World.load(P.map, P.x != null ? [P.x + 11, P.y + 64] : 'start'); await fadeTo(0, 3); await enterAgain(); }
  else { Game.stack = []; Game.push(TitleMode); FX.fade = 0; }
}
function flagOn(f) { return !!P.flags[f]; }
function setF(f, v = true) { P.flags[f] = v; }
