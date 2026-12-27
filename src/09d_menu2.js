// ===================== 메뉴 새로 정리 (2026-12-27 사용자: 「맵 보는 거랑 아이템 보는 거, 메뉴 부분 수정」) =====================
// What every menu screen shares: the header with its key hints, tabs, lists that can be tapped, item pictures, the comparison with the worn gear,
// the inside map of a place (only what has been seen) and the two quick keys. The screens themselves are in 09_menus.js and 09c_worldmap.js.
// New save fields: P.mapX (which parts of each map were seen, hex per map), P.itSeen / P.itNew (items ever held / not looked at yet).
const MN = { own: null, zones: [], dev: 'key', tick: 0 };
KEYMAP.KeyM = ['map']; KEYMAP.KeyI = ['bag']; // M was a second menu key that no hint ever named

// ---- key names: every hint asks here. keyName() of the settings screen wins for the keyboard, so changed keys show at once ----
const KEY_KO = { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Space: 'Space', Enter: 'Enter', NumpadEnter: 'Enter', Escape: 'Esc', Backspace: 'Back', ShiftLeft: 'Shift', ShiftRight: 'Shift', ControlLeft: 'Ctrl', ControlRight: 'Ctrl', AltLeft: 'Alt', AltRight: 'Alt', Tab: 'Tab' };
const PAD_KO = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Back', 'Start', 'L3', 'R3', '↑', '↓', '←', '→'];
const TOUCH_KO = { ok: 'A', cancel: 'B', atk: 'A', jump: 'B', s1: '1', s2: '2', s3: '3', s4: '4', hp: 'HP', mpot: 'MP', menu: '메뉴', ws: '무기' };
function hintKey(a) {
  if (MN.dev === 'touch' && TOUCH_KO[a]) return TOUCH_KO[a];
  if (typeof keyName === 'function') { const n = keyName(a); if (n) return n; }
  if (MN.dev === 'pad') for (const b in PADMAP) if (PADMAP[b].includes(a)) return PAD_KO[b] || b;
  const c = Object.keys(KEYMAP).filter(k => KEYMAP[k].includes(a)), k = c.find(k => k !== 'Escape') || c[0];
  return !k ? '' : KEY_KO[k] || k.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ');
}
const hintMini = a => typeof keyMini === 'function' ? keyMini(a) : hintKey(a); // one or two letters, for the slots
addEventListener('keydown', () => { MN.dev = 'key'; }, true);
addEventListener('pointerdown', e => { if (e.target && e.target.closest && e.target.closest('#pad')) MN.dev = 'touch'; }, true);
{ const pp = padPoll; padPoll = function () { const q = Object.keys(Input.q).length; pp.apply(this, arguments); if (Object.keys(Input.q).length > q) MN.dev = 'pad'; }; }

// ---- tapping: a screen lays its zones down while it draws; only the screen on top answers ----
function tapKey(a) { pressKey(a); setTimeout(() => releaseKey(a), 60); }
function menuBack(m) { MN.own = m; MN.zones = []; ctx.fillStyle = UI.ink; ctx.fillRect(0, 0, W, H); }
function menuShade(m) { MN.own = m; MN.zones = []; ctx.fillStyle = 'rgba(13,10,20,0.6)'; ctx.fillRect(0, 0, W, H); }
function tapZone(x, y, w, h, fn) { MN.zones.push([x, y, w, h, fn]); }
function tapAt(x, y) { if (!MN.own || Game.top() !== MN.own) return false; for (let i = MN.zones.length - 1; i >= 0; i--) { const [a, b, w, h, fn] = MN.zones[i]; if (x >= a && x < a + w && y >= b && y < b + h) { fn(); return true; } } return false; }
cv.addEventListener('pointerdown', e => { const r = cv.getBoundingClientRect(); tapAt((e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height); });
const tapRow = (m, k, i) => () => { if (m[k] === i) tapKey('ok'); else { m[k] = i; Snd.sfx('cur'); } }; // first tap picks, the second one decides

// ---- header: title on the left, keys on the right, the same on every screen ----
function keyCap(label, x, y) { const w = Math.max(28, R4(txtW(label, 20) + 14)); nine('dim', x, y, w, 28); txt(label, x + w / 2 + 1, y + 4, UI.text, 20, 'center'); return w; }
function headBar(title, hl = []) {
  win(16, 16, W - 32, 44); txt(title, 32, 26, UI.accent, 24);
  let x = W - 30;
  for (const [a, t] of hl.slice().reverse()) {
    const dir = /[←→↑↓]/.test(a), kl = dir ? a : hintKey(a), tw = R2(txtW(t, 20)), kw = Math.max(28, R4(txtW(kl, 20) + 14)); x -= tw; txt(t, x, 28, UI.dim, 20); x -= kw + 8; keyCap(kl, x, 24);
    if (!dir) tapZone(x - 4, 16, kw + tw + 14, 44, () => tapKey(a)); x -= 18;
  }
}
function tabBar(names, i, x, y, w, fn, marks = []) { names.forEach((n, k) => { const X = x + k * (w + 8), on = k === i; win(X, y, w, 40, { border: on ? 'sel' : 'dim' }); txt(n, X + w / 2, y + 10, on ? UI.accent : UI.dim, 20, 'center'); if (marks[k]) newPip(X + w - 14, y + 6); tapZone(X, y, w, 40, () => fn(k)); }); }
function newPip(x, y) { ctx.fillStyle = UI.ink; ctx.fillRect(x - 2, y - 2, 12, 12); ctx.fillStyle = Math.floor(gameTime * 2) % 2 ? '#ffe070' : UI.accent; ctx.fillRect(x, y, 8, 8); }
function scrollBar(x, y, h, top, rows, n) { if (n <= rows) return; ctx.fillStyle = UI.ink; ctx.fillRect(x, y, 6, h); const a = R2(h * top / n), b = Math.max(12, R2(h * rows / n)); ctx.fillStyle = UI.dim; ctx.fillRect(x + 1, y + Math.min(a, h - b), 4, b); }
function rule(x, y, w) { ctx.fillStyle = '#342a48'; ctx.fillRect(R2(x), R2(y), R2(w), 2); }
function cutTo(s, w, size = 20) { s = String(s); if (txtW(s, size) <= w) return s; while (s.length > 1 && txtW(s + '…', size) > w) s = s.slice(0, -1); return s + '…'; }
function menuNote(m, s, bad) { m.note = s; m.noteT = 2.2; m.noteBad = bad; if (bad) Snd.sfx('bad'); }
function drawNote(m, y, cx) { if (!(m.noteT > 0)) return; const w = R4(txtW(m.note, 20) + 56), x = R4(cx - w / 2); win(x, y, w, 44, { border: m.noteBad ? 'dim' : 'sel' }); txt(m.note, x + w / 2, y + 12, m.noteBad ? '#ef6a3a' : UI.accent, 20, 'center'); }

// ---- pictures ----
function gearPic(id, x, y) { drawEqIcon(id, x, y); }
function itemPic(id, x, y, k = 1) { // 24 px cell, k times as big; everything the hero can own
  ctx.save(); ctx.translate(R2(x), R2(y)); ctx.scale(k, k);
  if (EQUIP[id]) gearPic(id, 0, 0);
  else if (GEM_COL[id]) { const c = GEM_COL[id]; for (let r = 0; r < 10; r++) { const w = r < 4 ? r + 1 : 10 - r; if (w < 1) continue; ctx.fillStyle = UI.ink; ctx.fillRect(12 - w * 2 - 2, 2 + r * 2, w * 4 + 4, 2); } for (let r = 1; r < 9; r++) { const w = r < 4 ? r : 9 - r; ctx.fillStyle = c; ctx.fillRect(12 - w * 2, 2 + r * 2, w * 4, 2); } ctx.fillStyle = '#fffaf0'; ctx.fillRect(8, 8, 4, 2); }
  else if (ITEM_PIX(id)) { const [ic, cols] = ITEM_PIX(id), c = pixIcon(ic, cols), z = Math.max(2, Math.floor(22 / Math.max(c.width, c.height))); ctx.drawImage(c, R2(12 - c.width * z / 2), R2(12 - c.height * z / 2), c.width * z, c.height * z); } // no picture of its own yet: the sign, filled out to the cell
  else drawItemGlyph(id, 6, 4);
  ctx.restore();
}
const ITEM_PIX = id => { const k = ITEMS[id] && ITEMS[id].kind; return ASSET_MAN.ui_goods && (id === 'antidote' || id === 'warp') ? null : id === 'antidote' ? ['drop', ['#8cae52']] : k === 'warp' ? ['star', ['#82b6e2']] : k === 'forget' ? ['potion', [UI.dim, '#6e4630', UI.ink, '#8a6aa0']] : null; };
function picBox(id, x, y, k = 4) { const s = 24 * k + 16; nine('dim', x, y, s, s); itemPic(id, x + 8, y + 8, k); return s; }

// ---- new things: marked until the cursor has been on them ----
const isNew = id => !!(P.itNew && P.itNew[id]);
function newSeen(id) { if (isNew(id)) delete P.itNew[id]; }
function anyNew(eq) { return !!P.itNew && Object.keys(P.itNew).some(id => !!EQUIP[id] === !!eq && (eq ? P.owned[id] > 0 : P.inv[id] > 0)); }
function bagSeenInit() { if (!P.itSeen) { P.itSeen = {}; for (const o of [P.inv, P.owned]) for (const id in o) if (o[id] > 0) P.itSeen[id] = 1; for (const sl in P.eq) if (P.eq[sl]) P.itSeen[P.eq[sl]] = 1; } P.itNew = P.itNew || {}; }
{ const ai = addItem; addItem = function (id, n = 1) { if (P) { bagSeenInit(); if (!P.itSeen[id]) { P.itSeen[id] = 1; P.itNew[id] = 1; } } return ai.apply(this, arguments); };
  const sd = saveData; saveData = function () { for (const o of [P.itSeen, P.itNew]) if (o) for (const id in o) if (!ITEMS[id] && !(P.owned[id] > 0) && !Object.values(P.eq).includes(id)) delete o[id]; return sd.apply(this, arguments); }; }

// ---- gear: what changes when it is put on ----
const EQ_SHOW = [['atk', '공격'], ['mag', '마력'], ['hp', '최대HP'], ['mp', '최대MP'], ['def', '방어'], ['res', '마방'], ['spd', '속도'], ['crit', '치명타', '%'], ['critDmg', '치명 피해', '%'], ['cdr', '재사용', '%'], ['str', '힘'], ['int', '지능'], ['spi', '정신'], ['end', '인내']];
const eqVals = () => { const s = stats(), a = attrs(); return Object.fromEntries(EQ_SHOW.map(([k]) => [k, k === 'crit' || k === 'critDmg' ? Math.round(s[k] * 100) : k === 'cdr' ? Math.round((s.p.cdr || 0) * 100) : ATTR[k] ? a[k] : s[k]])); };
function eqTry(sl, id) { const old = P.eq[sl]; P.eq[sl] = id; try { return eqVals(); } finally { P.eq[sl] = old; } }
function eqDiff(sl, id) { const a = eqVals(), b = eqTry(sl, id); return EQ_SHOW.map(([k, n, u]) => [k, n, b[k] - a[k], u || '']).filter(d => d[2]); }
const signed = v => (v > 0 ? '+' : '') + v;
const diffCol = v => v > 0 ? '#8cae52' : '#ef6a3a';
function wearEq(sl, id) { const old = P.eq[sl]; if (old) P.owned[old] = (P.owned[old] || 0) + 1; if (id) { P.owned[id]--; if (P.owned[id] <= 0) delete P.owned[id]; } P.eq[sl] = id; clampHP(); if (id) newSeen(id); Snd.sfx(id && (EQUIP[id].rar || 0) >= 2 ? 'learn' : 'ok'); }
function drawEqCompare(sl, id, x, y, w, h, worn) { // worn: only the numbers as they are now
  win(x, y, w, h); const now = eqVals(), nx = worn ? now : eqTry(sl, id), old = P.eq[sl];
  txt(worn ? '지금 내 능력' : id ? '바꿔 끼면' : '벗으면', x + 16, y + 12, UI.accent, 20);
  if (!worn) { const t = old ? `지금: ${eqName(old)}` : '지금은 비어 있다'; txt(cutTo(t, w - 200), x + w - 16, y + 12, old ? rarOf(old).col : UI.dim, 20, 'right'); }
  const c = 3, cw = Math.floor((w - 32) / c), per = Math.ceil(EQ_SHOW.length / c), rh = Math.min(30, Math.floor((h - 52) / per)); let same = 1;
  EQ_SHOW.forEach(([k, n, u], i) => {
    const X = x + 16 + Math.floor(i / per) * cw, Y = y + 44 + (i % per) * rh, a = now[k], b = nx[k], d = b - a; u = u || ''; if (d) same = 0;
    txt(n, X, Y, UI.dim, 20);
    txt(`${b}${u}`, X + cw - 76, Y, d ? diffCol(d) : UI.text, 20, 'right'); if (d) txt(signed(d), X + cw - 22, Y, diffCol(d), 20, 'right');
  });
  if (!worn && same) txt('능력 차이가 없다', x + 130, y + 12, UI.dim, 20);
}

// ---- the inside of a place ----
const MX = { cw: 8, ch: 6, cache: {}, t: 0 };
const mxDim = id => { const R = MAPS[id].rows, w = Math.max(...R.map(r => r.length)); return [w, R.length, Math.ceil(w / MX.cw), Math.ceil(R.length / MX.ch)]; };
function mxGet(id) { // seen parts as an array of 0/1; null = never been there. Saves from before this feature: the main map of a place they knew counts as seen
  const s = P.mapX && P.mapX[id], [, , a, b] = mxDim(id), n = a * b; if (s) { const o = new Array(n).fill(0); if (s === '*') return o.fill(1); for (let i = 0; i < n; i++) o[i] = (parseInt(s[i >> 2] || '0', 16) >> (i & 3)) & 1; return o; }
  return P.mapXold && MAP_NODE[id] && nodeSeen(id) ? new Array(n).fill(1) : null;
}
function mxPut(id, o) { let s = ''; for (let i = 0; i < o.length; i += 4) s += (o[i] | (o[i + 1] || 0) << 1 | (o[i + 2] || 0) << 2 | (o[i + 3] || 0) << 3).toString(16); (P.mapX = P.mapX || {})[id] = s; }
function mxLook() { // everything the player's screen has shown
  const h = World.hero, id = World.id; if (!h || !MAPS[id]) return; const o = mxGet(id) || new Array(mxDim(id)[2] * mxDim(id)[3]).fill(0), [w, hh, a, b] = mxDim(id), z = (CAMZ && CAMZ.z) || 1, vw = W / z / TS, vh = VIEW_H / z / TS, C = World.cam, cx = (C.x + W / 2) / TS, cy = (C.y + VIEW_H / 2) / TS, hx = (h.x + h.w / 2) / TS, hy = (h.y + h.h / 2) / TS, rx = vw / 2 - 1, ry = vh / 2 - 1; let ch = !(P.mapX && P.mapX[id]);
  for (let j = Math.max(0, Math.floor((cy - ry) / MX.ch)); j <= Math.min(b - 1, Math.floor((cy + ry) / MX.ch)); j++) for (let i = Math.max(0, Math.floor((cx - rx) / MX.cw)); i <= Math.min(a - 1, Math.floor((cx + rx) / MX.cw)); i++) if (!o[j * a + i]) { o[j * a + i] = 1; ch = 1; }
  { const k = Math.floor(hy / MX.ch) * a + Math.floor(hx / MX.cw); if (k >= 0 && k < o.length && !o[k]) { o[k] = 1; ch = 1; } }
  if (ch) mxPut(id, o);
}
const mapEntsOf = id => { // what stands where, from the map data: [entity, tx, ty]
  if (MX.cache[id]) return MX.cache[id]; const m = MAPS[id], L = [];
  m.rows.forEach((r, ty) => { for (let tx = 0; tx < r.length; tx++) { const l = m.legend && m.legend[r[tx]]; if (!l || !l.e || '#=H^~I.'.includes(r[tx])) continue; let e = l.e; if (typeof e === 'function') { try { e = e(tx, ty); } catch (_) { continue; } } if (e) L.push([e, tx, ty]); } });
  return MX.cache[id] = L;
};
const entOn = e => { try { return !e.cond || !!e.cond(); } catch (_) { return false; } };
function areaInfo(id) { // counts for the lists: chests, save, how much was seen
  const E = mapEntsOf(id), o = mxGet(id), ch = E.filter(([e]) => e.type === 'chest'), [w, h, a] = mxDim(id); let open = 0, seen = 0;
  if (o) { const R = MAPS[id].rows; for (let j = 0; j * MX.ch < h; j++) for (let i = 0; i < a; i++) { let any = 0; for (let y = j * MX.ch; y < Math.min(h, (j + 1) * MX.ch) && !any; y++) for (let x = i * MX.cw; x < (i + 1) * MX.cw; x++) { const c = R[y][x]; if (c && c !== '#' && c !== 'I') { any = 1; break; } } if (any) { open++; seen += o[j * a + i]; } } }
  return { seen: !!o, pct: open ? Math.floor(seen / open * 100) : 0, chests: ch.length, opened: ch.filter(([e]) => P.flags['chest_' + e.id]).length, save: E.some(([e]) => e.type === 'save') };
}
const MAP_PEN = { solid: '#4e4264', edge: '#9a90aa', deep: '#342a48', plat: '#bf9058', ladder: '#94663e' };
function areaPaint(id, s) { // the seen part of the ground, one square of s px per tile
  const live = World.id === id, G = live ? World.grid : MAPS[id].rows, o = mxGet(id) || [], [w, h, a] = mxDim(id), c = mk(w * s, h * s), g = c.getContext('2d'), th = MAPS[id].theme, liq = THEMES[th] && THEMES[th].liquid === 'lava' ? '#ef6a3a' : '#4a7eb6';
  const at = (x, y) => y < 0 || y >= h || x < 0 || x >= w ? '#' : (G[y][x] || '.'), sol = q => q === '#' || q === 'I';
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!o[Math.floor(y / MX.ch) * a + Math.floor(x / MX.cw)]) continue; const q = at(x, y), X = x * s, Y = y * s; g.fillStyle = '#1e1830'; g.fillRect(X, Y, s, s);
    if (q === '#') { const near = !sol(at(x, y - 1)) || !sol(at(x, y + 1)) || !sol(at(x - 1, y)) || !sol(at(x + 1, y)); g.fillStyle = near ? MAP_PEN.solid : MAP_PEN.deep; g.fillRect(X, Y, s, s); if (!sol(at(x, y - 1))) { g.fillStyle = MAP_PEN.edge; g.fillRect(X, Y, s, 2); } }
    else if (q === 'I') { g.fillStyle = '#82b6e2'; g.fillRect(X, Y, s, s); } else if (q === '=') { g.fillStyle = MAP_PEN.plat; g.fillRect(X, Y, s, 2); } else if (q === 'H') { g.fillStyle = MAP_PEN.ladder; g.fillRect(X, Y, s, s); g.fillStyle = MAP_PEN.plat; g.fillRect(X, Y, s, 2); }
    else if (q === '~') { g.fillStyle = liq; g.fillRect(X, Y, s, s); } else if (q === '^') { g.fillStyle = '#c63a34'; g.fillRect(X, Y + s / 2, s, s / 2); }
  }
  return c;
}
function mark2(i, cx, cy) { const im = IMG.ui_mapmarks; ctx.fillStyle = UI.ink; ctx.fillRect(R2(cx) - 12, R2(cy) - 12, 24, 24); if (im && im.width) ctx.drawImage(im, i * 10, 0, 10, 10, R2(cx) - 10, R2(cy) - 10, 20, 20); else { ctx.fillStyle = UI.accent; ctx.fillRect(R2(cx) - 6, R2(cy) - 6, 12, 12); } }
function hereArrow(cx, y) { const b = (Math.floor(gameTime * 3) % 2) * 4, im = IMG.ui_mapmarks; if (im && im.width) ctx.drawImage(im, 40, 0, 10, 10, R2(cx) - 10, R2(y) - 20 - b, 20, 20); else { ctx.fillStyle = UI.accent; ctx.fillRect(R2(cx) - 4, R2(y) - 14 - b, 8, 12); } }
function goalFlag(cx, y) { const im = IMG.ui_item_icons, x = R2(cx) - 12, Y = R2(y) - 24; if (im && im.width > 150) ctx.drawImage(im, 144, 0, 12, 12, x, Y, 24, 24); else { ctx.fillStyle = '#ef6a3a'; ctx.fillRect(x + 4, Y + 2, 16, 14); } }
function nextExit(id) { if (id !== World.id || P.tale || isKael()) return null; const g = goalMaps(); if (!g.length) return null; const r = goalRoute(g); return r && r.length ? r[0] : null; }
// ids: the places shown one after the other with ←→ ; the first one shown is `at`
function makeAreaMap(ids, at) {
  let paint = null, key = '';
  return {
    opaque: true, i: Math.max(0, ids.indexOf(at)), area: 1,
    update() {
      if (pr('cancel') || pr('map') || pr('ok')) { consume('cancel'); consume('map'); consume('ok'); consume('menu'); Snd.sfx('cancel'); Game.pop(this); return; }
      if (pr('menu')) { consume('menu'); Snd.sfx('cancel'); Game.pop(this); const T = Game.top(); if (T && T.worldMap) Game.pop(T); return; }
      if (ids.length > 1) { const d = nav('right') || nav('down') ? 1 : nav('left') || nav('up') ? -1 : 0; if (d) { this.i = (this.i + ids.length + d) % ids.length; Snd.sfx('cur'); } }
    },
    draw() {
      const id = ids[this.i], m = MAPS[id], inf = areaInfo(id), [w, h] = mxDim(id); menuBack(this);
      headBar(m.name, [...(ids.length > 1 ? [['←→', `다른 곳 ${this.i + 1}/${ids.length}`]] : []), ['cancel', '뒤로']]);
      win(16, 68, W - 32, 556);
      const s = Math.max(4, Math.min(16, Math.floor(Math.min((W - 72) / w, 510 / h) / 2) * 2)), X0 = R2((W - w * s) / 2), Y0 = R2(68 + (556 - h * s) / 2);
      if (!inf.seen) { txt('아직 가 보지 않은 곳이다', W / 2, 330, UI.dim, 24, 'center'); }
      else {
        const k = id + s + (P.mapX && P.mapX[id]) + (World.id === id ? Math.floor(gameTime) : ''); if (k !== key) { key = k; paint = areaPaint(id, s); }
        ctx.drawImage(paint, X0, Y0); ctx.fillStyle = '#342a48'; for (const [a, b, c, d] of [[X0 - 2, Y0 - 2, w * s + 4, 2], [X0 - 2, Y0 + h * s, w * s + 4, 2], [X0 - 2, Y0, 2, h * s], [X0 + w * s, Y0, 2, h * s]]) ctx.fillRect(a, b, c, d);
        const o = mxGet(id), a = mxDim(id)[2], lit = (x, y) => o[Math.floor(y / MX.ch) * a + Math.floor(x / MX.cw)], px = x => X0 + (x + 0.5) * s, py = y => Y0 + (y + 1) * s, go = nextExit(id), names = [];
        for (const [e, x, y] of mapEntsOf(id)) {
          if (!lit(x, y) || !entOn(e)) continue; const cx = px(x), cy = py(y);
          if (e.type === 'npc' && !e.cat) { ctx.fillStyle = UI.ink; ctx.fillRect(R2(cx) - 6, R2(cy) - 16, 12, 16); ctx.fillStyle = '#8cae52'; ctx.fillRect(R2(cx) - 4, R2(cy) - 14, 8, 14); }
          if (e.type === 'save') mark2(2, cx, cy - 10);
          if (e.type === 'chest') { if (P.flags['chest_' + e.id]) { ctx.fillStyle = '#6e4630'; ctx.fillRect(R2(cx) - 4, R2(cy) - 6, 8, 6); } else mark2(0, cx, cy - 10); }
          if ((e.type === 'door' || e.type === 'portal') && e.to && MAPS[e.to[0]]) { ctx.fillStyle = UI.ink; ctx.fillRect(R2(cx) - 8, R2(cy) - 20, 16, 20); ctx.fillStyle = UI.accent; ctx.fillRect(R2(cx) - 6, R2(cy) - 18, 12, 18); ctx.fillStyle = UI.ink; ctx.fillRect(R2(cx) - 2, R2(cy) - 14, 4, 14); if (e.to[0] !== id) names.push([e.to[0], cx, cy - 22, go && go[1] === 'door' && go[0] === e.to[0]]); }
        }
        for (const [side, x] of [['left', X0], ['right', X0 + w * s]]) if (m[side] && MAPS[m[side][0]] && o.some((v, i) => v && (side === 'left' ? i % a === 0 : i % a === a - 1))) names.push([m[side][0], x, Y0 + 16, go && go[1] === side && go[0] === m[side][0], side]);
        const put = []; if (World.id === id && World.hero) { const x = X0 + (World.hero.x + World.hero.w / 2) / TS * s, y = Y0 + (World.hero.y + World.hero.h) / TS * s; put.push([x - 14, y - 44, 28]); } // labels never lie on each other or on the hero's arrow
        for (const [to, cx, cy, on, side] of names) {
          const t = (side === 'left' ? '← ' : '') + (nodeSeen(nodeOf(to)) || mxGet(to) ? shortName(to) : '???') + (side === 'right' ? ' →' : ''), tw = R2(txtW(t, 20)) + 12; let x = R2(clamp(side === 'left' ? cx : side === 'right' ? cx - tw : cx - tw / 2, 28, W - 28 - tw)), y = R2(clamp(cy - 26, 80, 590));
          for (let k = 0; k < 8 && put.some(([a, b, c]) => x < a + c + 4 && x + tw + 4 > a && Math.abs(y - b) < 26); k++) y = y - 26 < 78 ? y + 26 * (k + 2) : y - 26;
          put.push([x, y, tw]); ctx.fillStyle = UI.ink; ctx.fillRect(x, y, tw, 24); if (on) { ctx.fillStyle = '#ef6a3a'; ctx.fillRect(x, y + 22, tw, 2); goalFlag(x + tw / 2, y); } txt(t, x + 6, y + 2, on ? UI.accent : UI.text, 20);
        }
        if (World.id === id && World.hero) { const cx = X0 + (World.hero.x + World.hero.w / 2) / TS * s, cy = Y0 + (World.hero.y + World.hero.h) / TS * s; ctx.fillStyle = UI.ink; ctx.fillRect(R2(cx) - 6, R2(cy) - 16, 12, 16); ctx.fillStyle = UI.text; ctx.fillRect(R2(cx) - 4, R2(cy) - 14, 8, 14); ctx.fillStyle = '#c63a34'; ctx.fillRect(R2(cx) - 4, R2(cy) - 8, 8, 8); hereArrow(cx, cy - 18); }
      }
      win(16, 632, W - 32, 72); let x = 36; const put = (i, t, c = UI.text) => { if (typeof i === 'number') mark2(i, x + 10, 668); else i(x + 10, 678); txt(t, x + 30, 658, c, 20); x += 30 + R2(txtW(t, 20)) + 28; };
      if (inf.seen) txt(`둘러본 곳 ${inf.pct}%`, W - 36, 658, inf.pct >= 100 ? '#8cae52' : UI.text, 20, 'right');
      if (World.id === id) put((a, b) => ctx.drawImage(IMG.ui_mapmarks, 40, 0, 10, 10, a - 10, b - 20, 20, 20), '나');
      put(2, inf.save ? '기록하는 곳' : '기록하는 곳 없음', inf.save ? UI.text : UI.dim); put(inf.chests && inf.opened === inf.chests ? 1 : 0, inf.chests ? `상자 ${inf.opened}/${inf.chests}` : '상자 없음', inf.chests > inf.opened ? UI.text : UI.dim);
      put((a, b) => { ctx.fillStyle = UI.accent; ctx.fillRect(a - 6, b - 18, 12, 18); ctx.fillStyle = UI.ink; ctx.fillRect(a - 2, b - 14, 4, 14); }, '문'); put((a, b) => { ctx.fillStyle = '#8cae52'; ctx.fillRect(a - 4, b - 16, 8, 14); }, '사람');
      if (nextExit(id)) put((a, b) => goalFlag(a, b + 2), '갈 곳 쪽');
    },
  };
}

// ---- the two quick keys, and looking round while walking ----
function quickOpen(k) { const m = k === 'map' ? makeWorldMap() : makeItems(); Snd.sfx('ok'); Game.push(m); }
{
  const up = World.update; World.update = function (dt) {
    const h = this.hero, free = h && !this.busy && !h.dead;
    if (free) { MX.t -= dt; if (MX.t <= 0 || MX.id !== this.id) { MX.t = 0.3; MX.id = this.id; mxLook(); } }
    for (const k of ['map', 'bag']) if (free && pr(k)) { consume(k); quickOpen(k); return; }
    return up.apply(this, arguments);
  };
  const ap = applySave; applySave = function (d) { const r = ap.apply(this, arguments); if (!P.mapX) { P.mapX = {}; if (P.lv > 1 || Object.keys(P.flags).length) P.mapXold = 1; } bagSeenInit(); return r; };
}
for (const k of ['bomb', 'bigbomb', 'heatgem']) ITEMS[k].desc = ITEMS[k].desc.replace(' (전투 전용)', ''); // the bag can use them now

// ---- the map of the other two tales: the chapters walked so far, one after the other ----
function makeTaleMap() {
  const one = P.tale === 1, f = P.flags, C = one ? [{ n: 1, title: '대장간 집 아이', sub: '서리골에서 보낸 마지막 겨울.', map: 'kv1', on: 1, done: f.k1done }, { n: 2, title: '눈과 불이 내린 밤', sub: '성화 구백팔십오 년의 마지막 밤들.', map: 'kv1', on: f.k1done, done: f.k2done }, ...KCH.map(c => ({ ...c, on: kOn(c.n), done: kDone(c.n) }))] : RCH.map(c => ({ ...c, on: rOn(c.n), done: rDone(c.n) }));
  const n = C.filter(c => c.on || c.done).length, cur = C.findIndex(c => (c.on || c.done) && !c.done), show = C.slice(0, Math.min(C.length, n + 1)), at = i => [148 + (Math.floor(i / 5) % 2 ? 4 - i % 5 : i % 5) * 246, 308 - (Math.ceil(show.length / 5) - 1) * 64 + Math.floor(i / 5) * 128];
  return {
    opaque: true, worldMap: 1, tale: 1, i: cur < 0 ? Math.max(0, n - 1) : cur,
    update() {
      if (pr('cancel') || pr('menu') || pr('map')) { consume('cancel'); consume('menu'); consume('map'); Snd.sfx('cancel'); Game.pop(this); return; }
      if (pr('ok')) { consume('ok'); const c = show[this.i], L = Object.keys(P.mapX || {}).filter(id => MAPS[id]), to = this.i === cur ? World.id : c.map; if (this.i >= n || !L.includes(to)) { Snd.sfx('bad'); return; } Snd.sfx('ok'); Game.push(makeAreaMap(L, to)); return; }
      const [x, y] = at(this.i); let b = -1; const d = nav('left') ? [-1, 0] : nav('right') ? [1, 0] : nav('up') ? [0, -1] : nav('down') ? [0, 1] : null; if (!d) return;
      show.forEach((_, i) => { const [X, Y] = at(i); if (d[0] ? Y === y && Math.sign(X - x) === d[0] && Math.abs(X - x) < 300 : X === x && Math.sign(Y - y) === d[1] && Math.abs(Y - y) < 200) b = i; }); if (b >= 0) { this.i = b; Snd.sfx('cur'); }
    },
    draw() {
      menuBack(this); headBar(one ? '카엘이 걸어온 길' : '둘이 걸어온 길', [['←↑↓→', '고르기'], ['ok', '안쪽 지도'], ['cancel', '닫기']]); win(16, 68, W - 32, 456);
      for (let i = 1; i < show.length; i++) { const [a, b] = at(i - 1), [x, y] = at(i); for (const [c, w] of [[UI.ink, 8], [i < n ? UI.accent : '#4e4264', 4]]) { ctx.fillStyle = c; ctx.fillRect(Math.min(a, x) - w / 2, Math.min(b, y) - w / 2 - 12, Math.abs(x - a) + w, Math.abs(y - b) + w); } }
      show.forEach((c, i) => {
        const [x, y0] = at(i), Y = y0 - 12, on = i === this.i, un = i >= n; ctx.fillStyle = UI.ink; ctx.fillRect(x - 24, Y - 24, 48, 48); ctx.fillStyle = on ? UI.accent : un ? '#342a48' : '#6e6284'; ctx.fillRect(x - 22, Y - 22, 44, 44); ctx.fillStyle = on ? '#4e4264' : '#342a48'; ctx.fillRect(x - 20, Y - 20, 40, 40);
        ctx.drawImage(IMG.ui_mapnodes, (un ? 6 : NODE_ICON[MAPS[c.map].theme] ?? 0) * 20, 0, 20, 20, x - 20, Y - 20, 40, 40); const t = un ? '???' : cutTo(`${c.n}장 ${c.title}`, 226), w = R2(txtW(t, 20)); ctx.fillStyle = on ? '#342a48' : UI.ink; ctx.fillRect(x - w / 2 - 6, Y + 26, w + 12, 24); txt(t, x, Y + 28, i === cur ? UI.accent : un ? '#6e6284' : UI.text, 20, 'center');
        if (i === cur) hereArrow(x, Y - 26); tapZone(x - 60, Y - 26, 120, 80, () => { if (this.i === i) tapKey('ok'); else { this.i = i; Snd.sfx('cur'); } });
      });
      win(16, 532, W - 32, 172); const c = show[this.i], un = this.i >= n; if (un) { txt('아직 오지 않은 이야기', 36, 552, UI.dim, 24); return; }
      txt(`${c.n}장 「${c.title}」`, 36, 552, UI.accent, 24); txt(c.done ? '끝낸 이야기' : '지금 이야기', W - 36, 554, c.done ? UI.dim : '#8cae52', 20, 'right'); wrap(String(c.sub || ''), W - 80, 20).slice(0, 2).forEach((l, i) => txt(l, 36, 588 + i * 26, UI.text, 20)); txt(this.i === cur ? `지금 있는 곳: ${World.m.name}` : `이야기가 시작된 곳: ${MAPS[c.map].name}`, 36, 652, UI.dim, 20);
    },
  };
}

// ---- after every file has had its say (this runs before the game starts): screens later files wrapped for the old 640 px layout ----
function menuLate() {
  const hud = drawHUD; drawHUD = function () { const T = Game.top(); if (T && T.pause) return; return hud.apply(this, arguments); }; // the pause menu shows the same things itself
  makeQuests = makeQuests2; // its 기록 tab holds what 11z_lore drew over the old window
  // talents and sockets keep their own files; here they get the same back, header and key hints as the rest
  const mt = makeTalent; makeTalent = function () {
    const o = mt.apply(this, arguments), d = o.draw; o.opaque = true;
    o.draw = function () { menuBack(this); d.apply(this, arguments); headBar('특성', [['s1', '갈래'], ['s2', '되돌리기'], ['ok', '찍기'], ['cancel', '닫기']]); ['스킬 특화', '화맥도', '맹세'].forEach((t, i) => { const x = 120 + i * 156, on = i === this.tab; win(x, 20, 148, 36, { border: on ? 'sel' : 'dim' }); txt(t, x + 74, 28, on ? UI.accent : UI.dim, 20, 'center'); tapZone(x, 16, 148, 44, () => { if (this.tab !== i) { this.tab = i; Snd.sfx('cur'); } }); }); }; return o;
  };
  const ms = makeSocket; makeSocket = function () {
    const o = ms.apply(this, arguments), d = o.draw; o.opaque = true;
    o.draw = function () { menuBack(this); d.apply(this, arguments); headBar('세공', this.mode ? [['ok', '박기'], ['cancel', '뒤로']] : [['ok', '보석 박기'], ['s1', '분해'], ['cancel', '닫기']]); }; return o;
  };
  const wm = makeWorldMap; makeWorldMap = function (pick) { if (P.tale) return makeTaleMap(); const o = wm.apply(this, arguments); if (pick && o.order && o.order.includes(pick)) o.i = o.order.indexOf(pick); return o; };
}
const makeQuests2 = makeQuests;
Promise.resolve().then(menuLate);
