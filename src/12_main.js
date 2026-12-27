// ===================== TITLE & MAIN =====================
const TitleMode = {
  opaque: true, i: 0, ready: false, t: 0,
  enter() { this.t = 0; this.i = loadSave('rian') ? 1 : 0; this.ready = false; this.sure = null; parts = []; },
  opts() {
    if (this.sure) return ['그만둔다', '처음부터 새로']; // a record is there: a new start would write over it
    const o = ['새로운 모험']; if (loadSave('rian')) o.push('이어하기');
    if (rianCleared()) { o.push('카엘의 이야기'); if (loadSave('kael1')) o.push('카엘의 이야기 이어하기'); o.push('서리골의 봄'); if (loadSave('kael')) o.push('서리골의 봄 이어하기'); } // second story, after the first ending
    if (kael1Cleared()) { o.push(RIAN2); if (loadSave('rian2')) o.push('리안 2편 이어하기'); } // opened by the last scene of Kael's part 1
    o.push('설정', '만든 사람들'); return o;
  },
  update(dt) {
    this.t += dt;
    if (!this.ready) { if (Input.any || pr('ok')) { consume('ok'); this.ready = true; Snd.unlock(); Snd.music('title'); Snd.sfx('ok'); } return; }
    const o = this.opts();
    if (this.sure && pr('cancel')) { consume('cancel'); this.i = 0; const w = this.sure; this.sure = null; this.i = Math.max(0, this.opts().indexOf(w)); Snd.sfx('cancel'); return; }
    if (nav('up')) { this.i = (this.i + o.length - 1) % o.length; Snd.sfx('cur'); }
    if (nav('down')) { this.i = (this.i + 1) % o.length; Snd.sfx('cur'); }
    this.i = clamp(this.i, 0, o.length - 1);
    if (pr('ok')) {
      consume('ok');
      let c = o[this.i]; const slot = { '새로운 모험': 'rian', '카엘의 이야기': 'kael1', [RIAN2]: 'rian2', '서리골의 봄': 'kael' };
      if (this.sure) { const w = this.sure; this.sure = null; this.i = Math.max(0, this.opts().indexOf(w)); if (c === '그만둔다') { Snd.sfx('cancel'); return; } c = w; }
      else if (slot[c] && loadSave(slot[c])) { this.sure = c; this.i = 0; Snd.sfx('ok'); return; }
      Snd.sfx('ok');
      if (c === '설정') { Game.push(makeSettings()); return; }
      if (c === '만든 사람들') { Game.push(makeCredits()); return; }
      if (c === '새로운 모험') { P = newPlayer(); Game.pop(this); introScene(); }
      if (c === '카엘의 이야기') { P = newKael1(); Game.pop(this); kael1Intro(); }
      if (c === RIAN2) { Game.pop(this); rian2Teaser(); }
      if (c === '서리골의 봄') { P = newKael(); Game.pop(this); kaelIntroScene(); }
      const cont = c === '이어하기' ? 'rian' : c === '서리골의 봄 이어하기' ? 'kael' : c === '카엘의 이야기 이어하기' ? 'kael1' : c === '리안 2편 이어하기' ? 'rian2' : null;
      if (cont) { applySave(loadSave(cont)); const last = P.lastSave; Game.pop(this); (async () => { FX.fade = 1; World.hero = null; World.load(P.map, P.x != null ? [P.x + 11, P.y + 64] : 'start'); Game.stack = [WorldMode]; await fadeTo(0, 2); await recapMaybe(last); await enterAgain(); })(); }
    }
  },
  draw() {
    const tbg = IMG.title_bg, cx = W / 2;
    if (tbg && tbg.width) { // REQ-ART-093 (Gemini): Rian on the cliff, looking at the ice citadel, drawn 2x; sparks rise from his staff
      ctx.drawImage(tbg, 0, 0, W, H);
      if (Math.random() < 0.5) emit(505 + rnd(-3, 3), 424, 1, { cols: FIRE, ang: -Math.PI / 2, spread: 0.4, smin: 20, smax: 60, lmax: 0.6, size: 4, grav: -30, layer: 4 });
      if (Math.random() < 0.3) emit(rnd(0, W), -4, 1, { cols: ['#fffaf0', '#d4cede'], ang: Math.PI / 2, spread: 0.3, smin: 20, smax: 50, lmin: 6, lmax: 10, size: 2, grav: 0, drag: 0, layer: 4 });
      partsDraw(4);
    } else {
    // flat sky bands joined by a 2px checker dither (no gradient)
    const BANDS = [[0, '#0d0a14'], [150, '#1e1830'], [250, '#2a1a18'], [330, '#5a1424']];
    BANDS.forEach(([y0, c], i) => { ctx.fillStyle = c; ctx.fillRect(0, y0, W, (BANDS[i + 1] ? BANDS[i + 1][0] : H) - y0); });
    for (let i = 1; i < BANDS.length; i++) { const y0 = BANDS[i][0]; ctx.fillStyle = BANDS[i][1]; for (let y = y0 - 8; y < y0; y += 2) for (let x = ((y >> 1) & 1) * 2; x < W; x += 4) if ((y - y0 + 8) / 8 > ((x >> 2) % 2 ? 0.25 : 0.6)) ctx.fillRect(x, y, 2, 2); }
    for (let i = 0; i < 60; i++) { const x = (i * 131) % W, y = (i * 71) % 260; ctx.fillStyle = i % 4 ? '#5a4a6a' : '#c8b8e8'; ctx.fillRect(x, y, 2, 2); }
    ctx.fillStyle = '#1a0a10';
    for (let x = 0; x < W; x += 4) { const h = 300 + Math.sin(x * 0.012) * 40 + Math.sin(x * 0.031) * 20; ctx.fillRect(x, h, 4, H - h); }
    ctx.fillStyle = '#100608';
    for (let x = 0; x < W; x += 4) { const h = 360 + Math.sin(x * 0.02 + 2) * 24; ctx.fillRect(x, h, 4, H - h); }
    // brazier + flame
    const by = 372;
    ctx.fillStyle = '#342a48'; ctx.fillRect(cx - 20, by, 40, 60); ctx.fillStyle = '#94663e'; ctx.fillRect(cx - 44, by - 10, 88, 16); ctx.fillStyle = '#e6c48e'; ctx.fillRect(cx - 44, by - 10, 88, 4);
    for (const [r, a] of [[200, 0.08], [140, 0.1], [84, 0.12]]) { ctx.globalAlpha = a; pxDisc(cx, by - 60, r, '#ef6a3a'); } ctx.globalAlpha = 1; // stepped glow, no gradient
    for (let k = 0; k < 6; k++) emit(cx + rnd(-30, 30), by - 10, 1, { ang: -Math.PI / 2, spread: 0.25, smin: 80, smax: 200, lmax: 0.9, size: 12, grav: -20, layer: 4 });
    if (Math.random() < 0.3) emit(rnd(0, W), H, 1, { ang: -Math.PI / 2, spread: 0.3, smin: 30, smax: 70, lmin: 3, lmax: 6, size: 4, grav: 0, drag: 1, layer: 4 });
    partsDraw(4);
    }
    // title
    const ty = 70 + Math.sin(this.t * 1.5) * 3;
    setFont(48, true);
    ctx.textAlign = 'center'; ctx.textBaseline = 'top'; const tyy = R2(ty);
    ctx.fillStyle = UI.ink; for (const [dx, dy] of [[-4, 0], [4, 0], [0, -4], [0, 4], [4, 4], [4, 6], [0, 6]]) ctx.fillText('잿불의 계승자', cx + dx, tyy + dy);
    ctx.fillStyle = '#c63a34'; ctx.fillText('잿불의 계승자', cx, tyy + 2); // two flat bands instead of a gradient
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, tyy + 26); ctx.clip(); ctx.fillStyle = UI.accent; ctx.fillText('잿불의 계승자', cx, tyy); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(0, tyy + 26, W, 40); ctx.clip(); ctx.fillStyle = '#ef6a3a'; ctx.fillText('잿불의 계승자', cx, tyy); ctx.restore();
    ctx.textAlign = 'left';
    txt('꺼진 성화와 세 개의 불씨', cx, ty + 68, '#e6c48e', 20, 'center');
    if (!this.ready) { const tw = txtW('아무 키나 누르세요', 24); win(cx - tw / 2 - 24, 214, tw + 48, 48); txt('아무 키나 누르세요', cx, 226, Math.floor(this.t * 2) % 2 ? UI.accent : UI.text, 24, 'center'); } // feedback #15: always visible
    else {
      const o = this.opts();
      const many = o.length > 4, pitch = many ? 32 : 36, top = many ? 172 : 196; // 5 rows: tighter + higher so the window clears the brazier (bowl at y 362)
      if (this.sure) { const s = `「${this.sure}」 지난 기록이 새 기록에 덮입니다`, tw = txtW(s, 20); const y = top + o.length * pitch + 28; win(cx - tw / 2 - 20, y, tw + 40, 36); txt(s, cx, y + 8, UI.text, 20, 'center'); }
      const ww = Math.max(240, R2(Math.max(...o.map(s => txtW(s, 20))) + 76)); win(cx - ww / 2, top, ww, o.length * pitch + 20); // as wide as its longest line
      o.forEach((s, i) => { const y = top + 10 + i * pitch; selRow(cx - ww / 2 + 8, y - (many ? 0 : 2), ww - 16, many ? 28 : 32, i === this.i); txt(s, cx - ww / 2 + 36 + (i === this.i ? 4 : 0), y + 4, i === this.i ? UI.accent : UI.text, 20); });
    }
    { const s = `${keyName('ok')} 결정 · ${keyName('cancel')} 취소 · 방향키 이동`; ctx.fillStyle = UI.ink; ctx.fillRect(cx - 160, H - 34, 320, 28); txt(s, cx, H - 30, '#d4cede', 20, 'center'); } // on its own plate: the cliff behind it is pale
  }
};

// 2026-12-27: another window in front = the game stands still and is silent (the PC build keeps drawing in the background, so foes went on hitting)
let away = false;
function goAway() {
  if (away || !CFG.away) return; away = true; if (Snd.ac && Snd.ac.state === 'running') Snd.ac.suspend().catch(() => { }); if (AudioF.mus) AudioF.mus.pause();
  const tw = txtW('잠시 멈춤', 24); win(W / 2 - tw / 2 - 24, H / 2 - 24, tw + 48, 48); txt('잠시 멈춤', W / 2, H / 2 - 12, UI.accent, 24, 'center');
}
function comeBack() { if (!away) return; away = false; if (Snd.ac) Snd.ac.resume().catch(() => { }); if (AudioF.mus) AudioF.mus.play().catch(() => { }); }
addEventListener('blur', goAway); for (const e of ['focus', 'keydown', 'pointerdown']) addEventListener(e, comeBack, true);
let last = performance.now();
function loop(t) {
  if (away) { last = t; requestAnimationFrame(loop); return; }
  const rdt = Math.min(0.05, Math.max(0, (t - last) / 1000)); last = t;
  // slow-motion beat (kills, boss deaths): the whole world, its particles and fx clocks run at FX.slowK
  const dt = FX.slowT > 0 ? rdt * FX.slowK : rdt; FX.slowT = Math.max(0, (FX.slowT || 0) - rdt);
  gameTime += dt;
  inputUpdate(rdt);
  timersUpdate(dt);
  partsUpdate(dt); floatsUpdate(dt); fxUpdate(rdt);
  const top = Game.top();
  try { if (top) top.update(dt); } catch (e) { console.error(e); }
  let start = 0;
  for (let i = Game.stack.length - 1; i >= 0; i--) if (Game.stack[i].opaque) { start = i; break; }
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  for (let i = start; i < Game.stack.length; i++) {
    const m = Game.stack[i], k = m.opaque ? 1 : clamp((gameTime - (m._openT ?? -9)) / 0.15, 0, 1);
    // overlays pop in: 0.15 s, slide up 12 px with a two-step alpha (no scaling, so pixels stay square)
    if (k < 1) { ctx.save(); ctx.translate(0, R2(12 * (1 - k) * (1 - k))); ctx.globalAlpha = k < 0.4 ? 0.5 : 1; }
    try { m.draw(); } catch (e) { console.error(e); }
    if (k < 1) ctx.restore();
  }
  if (FX.flash > 0) { ctx.globalAlpha = Math.min(1, FX.flash) * CFG.flashK(); ctx.fillStyle = FX.flashCol; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (FX.fade > 0 && !(Game.top() && Game.top().overFade)) ditherFade(FX.fade, FX.fadeCol);
  darkTalk();
  inputEnd();
  requestAnimationFrame(loop);
}

// ---- touch controls ----
(function touch() {
  const pad = document.getElementById('dpad');
  let cur = null;
  const dirOf = e => { const r = pad.getBoundingClientRect(); const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; if (Math.hypot(x, y) < r.width * 0.12) return cur; return Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : (y > 0 ? 'down' : 'up'); };
  const set = d => { if (d === cur) return; if (cur) releaseKey(cur); cur = d; if (d) pressKey(d); pad.dataset.d = d || ''; };
  if (pad) {
    pad.addEventListener('pointerdown', e => { e.preventDefault(); pad.setPointerCapture(e.pointerId); set(dirOf(e)); });
    pad.addEventListener('pointermove', e => { if (cur) set(dirOf(e)); });
    for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(ev, () => set(null));
  }
  document.querySelectorAll('[data-k]').forEach(b => {
    const k = b.dataset.k.split(' ');
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('on'); pressKey(k); });
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, () => { b.classList.remove('on'); releaseKey(k); });
  });
  cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); Input.mx = (e.clientX - r.left) * W / r.width; Input.my = (e.clientY - r.top) * H / r.height; });
  cv.addEventListener('pointerleave', () => { Input.mx = Input.my = -1; });
  cv.addEventListener('pointerdown', () => { Input.any = true; Snd.unlock(); if (Game.top() === TitleMode && !TitleMode.ready) pressKey('ok'), setTimeout(() => releaseKey('ok'), 50); });
})();

// ---- integer display scale ----
// The backbuffer is a fixed 640x480 (one art pixel = 2x2). It is shown at a whole number of device
// pixels per art pixel (k x 320 device px wide), so every pixel on screen is the same size.
function fitCanvas() {
  const scr = document.getElementById('screen'), wrap = document.getElementById('wrap'), pad = document.getElementById('pad'); if (!scr || !wrap) return;
  const dpr = window.devicePixelRatio || 1, cs = getComputedStyle(scr), ws = getComputedStyle(wrap);
  const chrome = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + parseFloat(cs.borderLeftWidth) + parseFloat(cs.borderRightWidth);
  const availW = wrap.clientWidth - parseFloat(ws.paddingLeft) - parseFloat(ws.paddingRight) - chrome;
  const padH = pad && getComputedStyle(pad).display !== 'none' ? pad.offsetHeight + 10 : 0;
  const availH = Math.max(240, window.innerHeight - 120 - padH);
  let k = Math.floor(Math.min(availW * dpr / (W / 2), availH * dpr / (H / 2)));
  if (document.documentElement.classList.contains('pc')) { const e = Math.min(window.innerWidth * dpr / (W / 2), window.innerHeight * dpr / (H / 2)); if (e >= 2 && e % 1 < 0.02) k = Math.floor(e); } // no title above the picture there: 1920x1080, 2560x1440 and 3840x2160 fill to the edge (2026-12-27: 1080p showed a 1280x720 picture inside black)
  if (k < 2) { cv.style.width = ''; cv.style.height = ''; scr.style.width = ''; scr.style.maxWidth = ''; return; } // too small for a crisp scale: fill the width
  const w = k * (W / 2) / dpr, h = k * (H / 2) / dpr;
  cv.style.width = w + 'px'; cv.style.height = h + 'px'; scr.style.width = 'auto'; scr.style.maxWidth = 'none';
}
window.addEventListener('resize', fitCanvas); fitCanvas();

// ---- boot ----
function boot(d) {
  try { if (d && d.P) { applySave(d.P); World.hero = null; World.load(P.map, P.x != null ? [P.x + 11, P.y + 64] : 'start'); Game.stack = [WorldMode]; } else Game.push(TitleMode); }
  catch (e) { console.error(e); Game.stack = []; Game.push(TitleMode); }
  requestAnimationFrame(loop);
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => (P && Game.stack.some(m => m === WorldMode)) ? { P: saveData() } : {});
const fontReady = Promise.race([Promise.all([document.fonts.load('22px Galmuri11'), document.fonts.load('16px Galmuri9'), document.fonts.load('bold 52px Galmuri11')]).catch(() => { }), new Promise(r => setTimeout(r, 2500))]);
const assetReady = loadAssets(p => { const l = document.getElementById('loadbar'); if (l) l.style.width = Math.round(p * 100) + '%'; });
Promise.all([fontReady, assetReady]).then(() => { const l = document.getElementById('loading'); if (l) l.remove(); if (hot && hot.ready) hot.ready(boot); else boot((hot && hot.data) || {}); });
window.__dbg = { saveGame: () => saveGame(), loadSave: w => loadSave(w), hasSong: n => !!(SONGS[n] || MUSIC_FILE[n] || SONG_AS[n]), goalLine: () => goalLine(), placeLine: () => placeLine(), goalMaps: () => goalMaps(), GOAL_AT, hold: (a, on) => (on ? (Input.held[a] = true) : (Input.held[a] = false)), say: (...a) => say(...a), get P() { return P; }, dmgMon: (m, o) => dmgMon(m, o), openQuests: () => Game.push(makeQuests()), openShop: (...a) => openShop(...a), openMenu: k => Game.push(k === 'tree' ? makeSkillTree() : makeStatus()), attrs: () => attrs(), treeMul: t => treeMul(t), canLearn: id => canLearn(id), learnSkill: id => learnSkill(id), heroTitle: () => heroTitle(), stats: () => stats(), get top() { return Game.stack ? Game.stack[Game.stack.length - 1] : null; }, loreN: () => loreN(), TitleMode, heatName, set P(v) { P = v; }, World, ui: { makeStatus, makeSkillTree, makeItems, makeEquip, makeQuests, makeSettings, openShop, gameOver, say, choose, narrate, toast }, heroDown: typeof heroDown !== 'undefined' ? heroDown : null, trialTalk: typeof trialTalk !== 'undefined' ? trialTalk : null, useFieldItem: typeof useFieldItem !== 'undefined' ? useFieldItem : null, Game, MAPS, SKILLS, EQUIP, ENEMIES, warpTo, battle, newPlayer, applySave, stats, changeClass, runScript, WorldMode, TitleMode, introScene, Input, brazierTalk, openMenu, spawnMon, fight, canLearn: id => canLearn(id), expNext: l => expNext(l), baseDone: () => baseDone(), bountyBoard: () => bountyBoard(), questList: () => questList(), forgeScene: () => forgeScene(), restSave: e => restSave(e), startRaid: w => startRaid(w), pathNodes: () => pathNodes(), give, killMon: m => killMon(m), heroSheet: l => heroSheet(l), hurtHero: (...a) => hurtHero(...a), monTakeDmg: (...a) => monTakeDmg(...a), pressKey, releaseKey, IMG, get parts() { return parts; }, get floats() { return floats; }, get FXM() { return FXM; }, FX };
