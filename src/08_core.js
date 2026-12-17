// ===================== CORE: modes, dialog, world =====================
const Game = {
  stack: [],
  push(m) { this.stack.push(m); if (m.enter) m.enter(); },
  pop(m) { const i = m ? this.stack.lastIndexOf(m) : this.stack.length - 1; if (i >= 0) this.stack.splice(i, 1); },
  top() { return this.stack[this.stack.length - 1]; },
  has(m) { return this.stack.includes(m); },
};
const DIRS = [[0, 1], [-1, 0], [1, 0], [0, -1]]; // down left right up
const DCH = { d: 0, l: 1, r: 2, u: 3 };

// ---------- Dialog ----------
const SPEAKER_LOOK = { '엘다': 'elda', '카엘': 'kael', '미나': 'mina', '톰': 'tom', '보리': 'inn', '한스': 'shop', '그레타 할머니': 'granny', '교단원': 'cultist', '볼드': 'miner', '이르마': 'hunter', '오토': 'merchant', '시린': 'priest', '피난민': 'refugee' };
function makeDialog(name, text, o = {}) {
  return {
    name, o, pages: [], pi: 0, t: 0, done: null,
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
      this.t += dt * (Input.held.ok ? 90 : 42);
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
      if (this.look || this.igni) {
        ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(30, y + 18, 84, 94);
        const s = this.igni ? igniSprite(Math.floor(gameTime * 6) % 4, P.flags.ember3 ? 3 : P.flags.ember2 ? 2 : 1) : charSprite(this.look, 0, 0);
        if (this.igni) ctx.drawImage(s, 44, y + 28, 56, 64);
        else { ctx.save(); ctx.beginPath(); ctx.rect(30, y + 18, 84, 94); ctx.clip(); ctx.drawImage(s, 18, y + 2, 108, 132); ctx.restore(); }
        tx = 132;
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
function choose(opts, o = {}) {
  return new Promise(r => {
    const m = {
      i: 0, update() {
        if (nav('up')) { this.i = (this.i + opts.length - 1) % opts.length; Snd.sfx('cur'); }
        if (nav('down')) { this.i = (this.i + 1) % opts.length; Snd.sfx('cur'); }
        if (pr('ok')) { consume('ok'); Snd.sfx('ok'); Game.pop(this); r(this.i); }
        else if (pr('cancel') && o.cancel != null) { consume('cancel'); Snd.sfx('cancel'); Game.pop(this); r(o.cancel); }
      },
      draw() {
        const w = Math.max(...opts.map(s => txtW(s, 20))) + 70, h = opts.length * 34 + 24;
        const x = W - w - 16, y = H - 156 - h;
        win(x, y, w, h);
        opts.forEach((s, i) => txt(s, x + 46, y + 14 + i * 34, i === this.i ? '#ffe066' : '#fff', 20));
        cursorArrow(x + 18, y + 18 + this.i * 34);
      }
    };
    Game.push(m);
  });
}
// Narration on dark screen
function narrate(lines, o = {}) {
  return new Promise(r => {
    const m = {
      opaque: o.opaque !== false, i: 0, t: 0,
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

// ---------- World ----------
const MAPS = {};
const World = {
  id: null, m: null, grid: null, ev: [], px: 0, py: 0, dir: 0, mv: null, walkT: 0, cam: { x: 0, y: 0 }, busy: 0, banner: null, toasts: [], enc: 20, trail: [], igni: { x: 0, y: 0 },
  load(id, x, y, dir) {
    const m = MAPS[id];
    this.id = id; this.m = m; P.map = id;
    const w = Math.max(...m.rows.map(r => r.length));
    this.w = w; this.h = m.rows.length;
    this.grid = m.rows.map(r => (r + (m.ground || '.').repeat(w)).slice(0, w).split(''));
    this.ev = [];
    for (let yy = 0; yy < this.h; yy++) for (let xx = 0; xx < w; xx++) {
      const ch = this.grid[yy][xx], L = m.legend && m.legend[ch];
      if (L) { this.grid[yy][xx] = L.t || m.ground || '.'; if (L.e) this.ev.push(Object.assign({ x: xx, y: yy, dir: 0 }, typeof L.e === 'function' ? L.e(xx, yy) : L.e)); }
      else if (!TILES[ch]) { console.warn('unknown tile', ch, id); this.grid[yy][xx] = m.ground || '.'; }
    }
    for (const n of (m.ev || [])) this.ev.push(Object.assign({ dir: 0 }, n, { x: n.x, y: n.y, hx: n.x, hy: n.y }));
    for (const e of this.ev) { e.rx = e.x; e.ry = e.y; e.wt = rnd(1, 4); e.hx = e.hx ?? e.x; e.hy = e.hy ?? e.y; }
    this.px = x; this.py = y; this.dir = dir ?? this.dir; this.mv = null; P.x = x; P.y = y; P.dir = this.dir;
    this.igni = { x: x * TS, y: y * TS }; this.trail = [];
    this.enc = ri(14, 26);
    Snd.music(typeof m.music === 'function' ? m.music() : m.music);
    this.banner = { text: m.name, t: 0 };
    this.snow = [];
  },
  vis(e) { return !e.cond || e.cond(); },
  tileAt(x, y) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return null; return this.grid[y][x]; },
  evAt(x, y) { return this.ev.filter(e => this.vis(e) && Math.round(e.rx) === x && Math.round(e.ry) === y || (this.vis(e) && e.mvTo && e.mvTo[0] === x && e.mvTo[1] === y)); },
  passable(x, y, self) {
    const t = this.tileAt(x, y); if (t == null) return false;
    if (TILES[t] && TILES[t].solid) return false;
    for (const e of this.evAt(x, y)) if (e !== self && e.solid !== false && e.type !== 'warp' && e.type !== 'trig') return false;
    if (self && self !== 'hero' && x === this.px && y === this.py) return false;
    if (self && self !== 'hero' && this.mv && this.mv.tx === x && this.mv.ty === y) return false;
    return true;
  },
  isWall(t) { return t && TILES[t] && TILES[t].wall; },
  update(dt) {
    P.time += dt;
    for (const t of this.toasts) t.t += dt; this.toasts = this.toasts.filter(t => t.t < 2.6);
    if (this.banner) { this.banner.t += dt; if (this.banner.t > 3) this.banner = null; }
    // NPCs
    for (const e of this.ev) {
      if (e.mv) { e.mv.t += dt / e.mv.d; const k = Math.min(1, e.mv.t); e.rx = lerp(e.mv.fx, e.mv.tx, k); e.ry = lerp(e.mv.fy, e.mv.ty, k); e.anim = (e.anim || 0) + dt; if (k >= 1) { e.x = e.mv.tx; e.y = e.mv.ty; e.mv = null; e.mvTo = null; if (e.mvR) { const r = e.mvR; e.mvR = null; r(); } } continue; }
      if (e.wander && !this.busy && this.vis(e)) {
        e.wt -= dt; if (e.wt <= 0) { e.wt = rnd(1.5, 4); const d = ri(0, 3); const [dx, dy] = DIRS[d]; const nx = e.x + dx, ny = e.y + dy; e.dir = d; if (Math.abs(nx - e.hx) <= e.wander && Math.abs(ny - e.hy) <= e.wander && this.passable(nx, ny, e)) this.moveEv(e, d, 0.3); }
      }
    }
    // hero movement
    if (this.mv) {
      this.mv.t += dt / this.mv.d; const k = Math.min(1, this.mv.t);
      this.walkT += dt;
      if (k >= 1) {
        this.px = this.mv.tx; this.py = this.mv.ty; P.x = this.px; P.y = this.py; const was = this.mv; this.mv = null;
        P.steps++;
        if (was.cb) { was.cb(); }
        else this.arrive();
      }
    }
    if (!this.mv && !this.busy && Game.top() === WorldMode) {
      if (pr('menu') || pr('cancel')) { Snd.sfx('ok'); openMenu(); return; }
      if (pr('ok')) { this.interact(); return; }
      let d = -1;
      if (Input.held.down) d = 0; else if (Input.held.left) d = 1; else if (Input.held.right) d = 2; else if (Input.held.up) d = 3;
      if (d >= 0) {
        this.dir = d; P.dir = d;
        const [dx, dy] = DIRS[d], nx = this.px + dx, ny = this.py + dy;
        if (this.passable(nx, ny, 'hero')) { this.trail.unshift([this.px, this.py]); this.trail.length = 3; this.mv = { fx: this.px, fy: this.py, tx: nx, ty: ny, t: 0, d: Input.held.run ? 0.1 : 0.17 }; }
        else { const be = this.evAt(nx, ny).find(e => e.bump); if (be && !this.bumpCD) { this.bumpCD = 1; runScript(be.bump.bind(be, be)).then(() => setTimeout(() => this.bumpCD = 0, 300)); } }
      } else this.walkT = 0;
    }
  },
  moveEv(e, d, dur = 0.22) { const [dx, dy] = DIRS[d]; e.dir = d; e.mv = { fx: e.x, fy: e.y, tx: e.x + dx, ty: e.y + dy, t: 0, d: dur }; e.mvTo = [e.x + dx, e.y + dy]; return new Promise(r => e.mvR = r); },
  async arrive() {
    const evs = this.evAt(this.px, this.py);
    for (const e of evs) {
      if (e.type === 'warp') { await runScript(async () => { if (e.pre && !(await e.pre())) return; await warpTo(...e.to); }); return; }
      if (e.type === 'trig' && e.run) { await runScript(() => e.run(e)); return; }
    }
    const z = typeof this.m.enc === 'function' ? this.m.enc(this.px, this.py) : this.m.enc;
    if (z && !P.flags.noenc) {
      const t = this.tileAt(this.px, this.py);
      this.enc -= t === ',' ? 2 : 1;
      if (this.enc <= 0) { this.enc = ri(16, 30); await runScript(() => randomBattle(z)); }
    }
  },
  interact() {
    const [dx, dy] = DIRS[this.dir];
    let x = this.px + dx, y = this.py + dy;
    let es = this.evAt(x, y).filter(e => e.talk);
    if (!es.length && this.tileAt(x, y) === 'K') es = this.evAt(x + dx, y + dy).filter(e => e.talk);
    const e = es[0];
    if (e) {
      if (e.look && e.face !== false) e.dir = [3, 2, 1, 0][this.dir];
      runScript(() => e.talk(e));
    }
  },
  heroPos() { if (!this.mv) return [this.px * TS, this.py * TS]; const k = Math.min(1, this.mv.t); return [lerp(this.mv.fx, this.mv.tx, k) * TS, lerp(this.mv.fy, this.mv.ty, k) * TS]; },
  draw() {
    const m = this.m; if (!m) return;
    const [hx, hy] = this.heroPos();
    const mw = this.w * TS, mh = this.h * TS;
    let cx = mw <= W ? -(W - mw) / 2 : clamp(hx + TS / 2 - W / 2, 0, mw - W);
    let cy = mh <= H ? -(H - mh) / 2 : clamp(hy + TS / 2 - H / 2, 0, mh - H);
    if (this.camLock) { cx = this.camLock[0]; cy = this.camLock[1]; }
    cx = Math.round(cx / 2) * 2; cy = Math.round(cy / 2) * 2;
    if (FX.shake) { cx += Math.round(rnd(-FX.shake, FX.shake)); cy += Math.round(rnd(-FX.shake, FX.shake)); }
    this.cam = { x: cx, y: cy };
    ctx.fillStyle = '#07040a'; ctx.fillRect(0, 0, W, H);
    const x0 = Math.max(0, Math.floor(cx / TS)), y0 = Math.max(0, Math.floor(cy / TS)), x1 = Math.min(this.w - 1, Math.floor((cx + W) / TS)), y1 = Math.min(this.h - 1, Math.floor((cy + H) / TS));
    const fr = Math.floor(gameTime * 3);
    const lights = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const t = this.grid[y][x], td = TILES[t]; const sx = x * TS - cx, sy = y * TS - cy;
      const v = hash2(x, y) % 4;
      if (td.over) ctx.drawImage(tileCanvas(m.ground || '.', v, false, 0), sx, sy, TS, TS);
      const below = this.tileAt(x, y + 1);
      const face = td.wall && !(this.isWall(below));
      const f = td.anim ? (fr + x + y) % td.anim : 0;
      ctx.drawImage(tileCanvas(t, v, face, f), sx, sy, TS, TS);
      if (td.roof && below && !TILES[below].roof) { ctx.fillStyle = 'rgba(40,10,10,0.5)'; ctx.fillRect(sx, sy + TS - 4, TS, 4); }
      if (td.roof && !TILES[this.tileAt(x, y - 1) || 'u'].roof) { ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(sx, sy, TS, 2); }
      if (t === '~') { const a = this.tileAt(x, y - 1); if (a && a !== '~' && a !== 'B') { ctx.fillStyle = 'rgba(220,240,255,0.7)'; ctx.fillRect(sx, sy, TS, 2); ctx.fillStyle = 'rgba(0,30,80,0.35)'; ctx.fillRect(sx, sy + 2, TS, 4); } }
      if (td.light) lights.push([sx + TS / 2, sy + TS / 2, td.light]);
    }
    // entities sorted by y
    const ents = [];
    for (const e of this.ev) if (this.vis(e) && (e.look || e.draw || e.spr)) ents.push({ y: e.ry, e });
    ents.push({ y: hy / TS, hero: 1 });
    if (P.flags.ember1 && !P.flags.igniHide) ents.push({ y: this.igni.y / TS + 0.1, igni: 1 });
    ents.sort((a, b) => a.y - b.y);
    for (const it of ents) {
      if (it.hero) {
        const moving = !!this.mv;
        const fr2 = moving ? [1, 0, 2, 0][Math.floor(this.walkT * 8) % 4] : 0;
        const s = charSprite(heroLook(), this.dir, fr2);
        if (!this.heroHide) ctx.drawImage(s, Math.round(hx - cx - 2), Math.round(hy - cy - 14), 36, 44);
        if (m.dark) lights.push([hx - cx + 16, hy - cy + 8, { r: 130, col: 'rgba(255,150,70,' }]);
      } else if (it.igni) {
        const [tx, ty] = this.mv && this.trail[0] ? [this.trail[0][0] * TS, this.trail[0][1] * TS] : [hx - 20, hy - 18];
        this.igni.x = lerp(this.igni.x, tx, 0.06); this.igni.y = lerp(this.igni.y, ty, 0.06);
        const ix = this.igni.x - cx + 6, iy = this.igni.y - cy - 10 + Math.sin(gameTime * 3) * 4;
        ctx.drawImage(igniSprite(Math.floor(gameTime * 6) % 4, P.flags.ember3 ? 3 : P.flags.ember2 ? 2 : 1), Math.round(ix), Math.round(iy), 20, 24);
        if (Math.random() < 0.15) emit(this.igni.x + 16, this.igni.y + 4, 1, { ang: -Math.PI / 2, spread: 0.4, smin: 10, smax: 30, lmax: 0.6, size: 4, layer: 1 });
        lights.push([ix + 10, iy + 12, { r: 70, col: 'rgba(255,160,80,' }]);
      } else {
        const e = it.e, sx = e.rx * TS - cx, sy = e.ry * TS - cy;
        if (e.draw) e.draw(e, sx, sy);
        else if (e.look) { const fr3 = e.mv ? [1, 0, 2, 0][Math.floor((e.anim || 0) * 8) % 4] : 0; ctx.drawImage(charSprite(e.look, e.dir, fr3), Math.round(sx - 2), Math.round(sy - 14), 36, 44); }
        else if (e.spr) { const s = e.spr(e); ctx.drawImage(s, Math.round(sx + (TS - s.width * 2) / 2), Math.round(sy + TS - s.height * 2), s.width * 2, s.height * 2); }
        if (e.light) lights.push([sx + TS / 2, sy + TS / 2, e.light]);
      }
    }
    partsDraw(1, cx, cy);
    // weather
    const weather = typeof m.weather === 'function' ? m.weather() : m.weather;
    if (weather === 'snow' || weather === 'blizzard') {
      const n = weather === 'blizzard' ? 90 : 50;
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (let i = 0; i < n; i++) { const sp = 30 + (i % 7) * 10, dx = weather === 'blizzard' ? 80 : 15; const x = ((i * 137.5 + gameTime * dx + Math.sin(gameTime + i) * 10) % W + W) % W, y = ((i * 71.3 + gameTime * sp) % H); ctx.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, i % 3 ? 2 : 4, i % 3 ? 2 : 4); }
      if (weather === 'blizzard') { ctx.fillStyle = 'rgba(220,235,255,0.12)'; ctx.fillRect(0, 0, W, H); }
    }
    if (m.tint) { ctx.fillStyle = m.tint; ctx.fillRect(0, 0, W, H); }
    // lighting
    const dark = typeof m.dark === 'function' ? m.dark() : m.dark;
    if (dark) drawLighting(dark, lights, m.darkCol);
    else { ctx.globalCompositeOperation = 'lighter'; for (const [x, y, L] of lights) { if (!L.soft && L.r < 100 && !m.glow) continue; const g = ctx.createRadialGradient(x, y, 0, x, y, L.r * 0.6); g.addColorStop(0, L.col + '0.18)'); g.addColorStop(1, L.col + '0)'); ctx.fillStyle = g; ctx.fillRect(x - L.r, y - L.r, L.r * 2, L.r * 2); } ctx.globalCompositeOperation = 'source-over'; }
    // banner
    if (this.banner) {
      const b = this.banner, a = b.t < 0.4 ? b.t / 0.4 : b.t > 2.4 ? (3 - b.t) / 0.6 : 1;
      ctx.globalAlpha = clamp(a, 0, 1);
      const w = txtW(b.text, 22) + 60; win(W / 2 - w / 2, 18, w, 46); txt(b.text, W / 2, 30, '#ffe0a0', 22, 'center');
      ctx.globalAlpha = 1;
    }
    this.toasts.forEach((t, i) => { ctx.globalAlpha = t.t > 2 ? (2.6 - t.t) / 0.6 : 1; const w = txtW(t.text, 18) + 40; win(W / 2 - w / 2, H - 70 - i * 44, w, 40); txt(t.text, W / 2, H - 59 - i * 44, t.col, 18, 'center'); ctx.globalAlpha = 1; });
  },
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
const WorldMode = {
  opaque: true,
  update(dt) { World.update(dt); },
  draw() { World.draw(); }
};

// ---------- Script helpers ----------
async function runScript(fn) {
  World.busy++;
  try { await fn(); } catch (e) { console.error(e); }
  finally { World.busy = Math.max(0, World.busy - 1); }
}
function ev(id) { return World.ev.find(e => e.id === id); }
async function walk(e, path, dur = 0.22) {
  for (const c of path) {
    if (c === '.') { await wait(0.25); continue; }
    if (c.toUpperCase() === c && DCH[c.toLowerCase()] != null) { e.dir = DCH[c.toLowerCase()]; await wait(0.12); continue; }
    await World.moveEv(e, DCH[c], dur);
  }
}
async function walkHero(path, dur = 0.2) {
  for (const c of path) {
    if (c === '.') { await wait(0.25); continue; }
    if (c.toUpperCase() === c && DCH[c.toLowerCase()] != null) { World.dir = DCH[c.toLowerCase()]; await wait(0.12); continue; }
    const d = DCH[c]; World.dir = d; const [dx, dy] = DIRS[d];
    await new Promise(r => { World.mv = { fx: World.px, fy: World.py, tx: World.px + dx, ty: World.py + dy, t: 0, d: dur, cb: r }; });
  }
  World.walkT = 0;
}
async function warpTo(map, x, y, dir) {
  Snd.sfx('door');
  await fadeTo(1, 5);
  World.load(map, x, y, dir);
  if (World.m.onEnter) { await fadeTo(0, 5); await World.m.onEnter(); }
  else await fadeTo(0, 5);
}
async function give(id, n = 1, silent) {
  addItem(id, n); Snd.sfx('item');
  if (!silent) await say('', `${itemName(id)}${n > 1 ? ' ×' + n : ''}을(를) 손에 넣었다!`);
}
async function battle(ids, opt = {}) {
  Snd.sfx('enc');
  await encounterFx();
  const prev = Snd.cur;
  const r = await Battle.start(ids, { bg: opt.bg || World.m.bg || 'plains', ...opt });
  if (r === 'lose') { if (opt.canLose) { Snd.music(prev); return 'lose'; } await gameOver(); return 'lose'; }
  Snd.music(typeof World.m.music === 'function' ? World.m.music() : World.m.music);
  FX.fade = 0;
  return r;
}
async function randomBattle(z) {
  const tbl = ENC[z]; let tot = tbl.g.reduce((a, b) => a + b[1], 0), r = Math.random() * tot, grp = tbl.g[0][0];
  for (const [g, w] of tbl.g) { r -= w; if (r <= 0) { grp = g; break; } }
  await battle(grp, { bg: tbl.bg });
}
function encounterFx() {
  return new Promise(r => {
    const m = { t: 0, update(dt) { this.t += dt; if (this.t > 0.7) { Game.pop(this); r(); } }, draw() { const k = this.t / 0.7; ctx.fillStyle = '#000'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + k * 3; ctx.beginPath(); ctx.moveTo(W / 2, H / 2); ctx.arc(W / 2, H / 2, 500, a, a + (Math.PI * 2 / 12) * k); ctx.fill(); } if (Math.floor(this.t * 20) % 2 && this.t < 0.3) { ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(0, 0, W, H); } } };
    Game.push(m);
  });
}
async function gameOver() {
  P.hp = 0;
  const has = !!loadSave();
  await narrate(['불꽃이 꺼졌다…', '…그러나 꺼진 불씨 속에도, 아직 온기는 남아 있었다.'], { col: '#ff9a7a' });
  const opts = ['하르벤에서 다시 일어선다 (골드 절반)']; if (has) opts.push('마지막 기록에서 다시 시작'); opts.push('타이틀로');
  const c = await choose(opts);
  const pick = opts[c];
  if (pick.startsWith('하르벤')) { P.gold = Math.floor(P.gold / 2); const s = stats(); P.hp = s.hp; P.mp = s.mp; World.load('inn', 9, 4, 0); await fadeTo(0, 3); await say('보리', '정신이 드냐? 마을 앞에 쓰러져 있는 걸 사냥꾼이 업고 왔지 뭐냐. 무리하지 마라, 꼬마 화염술사.'); }
  else if (pick.startsWith('마지막')) { applySave(loadSave()); World.load(P.map, P.x, P.y, P.dir); await fadeTo(0, 3); }
  else { Game.stack = []; Game.push(TitleMode); FX.fade = 0; }
}
function flagOn(f) { return !!P.flags[f]; }
function setF(f, v = true) { P.flags[f] = v; }
