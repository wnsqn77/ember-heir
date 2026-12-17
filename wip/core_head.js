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

