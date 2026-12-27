// ===================== THINGS, ICONS AND SCENES OF REQ-ART-137, 160~163, 168, 169 (2026-12-27, assets/pipeline/last_things.py) =====================
// Pictures only. What was drawn differently from what was asked goes to the thing it looks like; what has no fitting picture keeps its old one.
if (ASSET_MAN.ui_items6 && ASSET_MAN.ui_goods && ASSET_MAN.ui_weapons) {
  const A = 'ui_items2', W2 = 'ui_weapons', N = 'ui_items6', G = 'ui_goods';
  const WPN = { staff0: [A, 0], staff1: [W2, 18], staff2: [W2, 19], staff3: [W2, 15], staff4: [A, 1], staff5: [A, 1], trial20: [W2, 19], frostheart: [W2, 14], kaelstaff: [W2, 20], see_w: [W2, 15],
    dagger: [W2, 4], fang: [W2, 7], sword1: [W2, 0], sword2: [W2, 1], ifritclaw: [W2, 1], sword3: [A, 4], oathsword: [A, 6], sword4: [W2, 5], forgehammer: [W2, 9], ash_w: [W2, 6], chain_w: [W2, 3] };
  // found weapons: by kind and level
  const found = g => g.b === 'staff' ? (g.ilvl >= 28 ? [A, 1] : g.ilvl >= 14 ? [W2, 15] : [W2, 18]) : g.b === 'sword' ? (g.ilvl >= 20 ? [A, 6] : [W2, 0]) : g.b === 'great' ? [W2, 6] : g.b === 'dagger' ? [W2, 4] : null;
  const PIC = { trial5: [N, 21], trial10: [N, 15], minerlamp: [N, 11], artenoath: [N, 0], serinpin: [N, 26], bellacharm: [N, 3], councilseal: [N, 2], see_c: [N, 18], rootember: [N, 8], olenbadge: [N, 1], k4badge: [N, 28], serinfrost: [N, 9],
    beaconflint: [G, 12], waylight: [N, 11], breadcloth: [A, 26], resinbead: [N, 14], galecloak: [A, 10], silkcord: [N, 5], cogbelt: [N, 23], ironplumb: [N, 20], picnicmat: [G, 6], ratcord: [N, 19], hushwraps: [A, 14], gravebone: [N, 10], fourknot: [G, 7],
    hipotion: [G, 0], megapotion: [G, 2], hiether: [G, 1], antidote: [G, 4], warp: [G, 14], ore: [G, 5], pelt: [G, 6], frostshard: [A, 28], gem_fire: [N, 8], gem_ice: [N, 9], rune_hwa: [N, 29], rune_hoe: [N, 29], rune_myeong: [N, 29] };
  const put = ([k, i], x, y) => ctx.drawImage(IMG[k], i * 24, 0, 24, 24, Math.round(x), Math.round(y), 24, 24), made = {};
  const wi = wpnIcon; wpnIcon = function (id) {
    const g = P && P.gen && P.gen[id] || LOOT_PENDING[id], p = WPN[id] || (g && found(g)); if (!p || !IMG[p[0]]) return wi.apply(this, arguments); const k = p[0] + p[1]; if (made[k]) return made[k];
    const c = mk(24, 24); c.getContext('2d').drawImage(IMG[p[0]], p[1] * 24, 0, 24, 24, 0, 0, 24, 24); return made[k] = c;
  };
  const gi = drawItemGlyph; drawItemGlyph = function (id, x, y) { if (!PIC[id]) return gi.apply(this, arguments); put(PIC[id], R2(x - 6), R2(y - 4)); };
  const ei = drawEqIcon; drawEqIcon = function (id, x, y) { if (!PIC[id]) return ei.apply(this, arguments); put(PIC[id], x, y); };
  // what lies on the ground shows the same picture as in the bag
  const dd = drawDrops; drawDrops = function (cx, cy) {
    const all = World.drops, mine = d => d.kind !== 'gold' && !GEM_COL[d.id] && ((EQUIP[d.id] && EQUIP[d.id].slot !== 'wpn') || PIC[d.id]); if (!all.some(mine)) return dd.apply(this, arguments);
    World.drops = all.filter(d => !mine(d)); try { dd.apply(this, arguments); } finally { World.drops = all; }
    for (const d of all) if (mine(d)) {
      const x = Math.round(d.x - cx), y = Math.round(d.y - cy + Math.sin(d.t * 4) * (d.onGround ? 2 : 0)), e = EQUIP[d.id], rr = e && rarOf(d.id);
      if (e && (e.rar || 0) >= 1) { ctx.globalAlpha = qa(0.35 + 0.15 * Math.sin(d.t * 6)); pxRect(x + 6, y - 40, 4, 44, rr.col); ctx.globalAlpha = 1; if (Math.floor(d.t * 3) % 2) pxStar(x + 8, y - 4, 4, rr.col); }
      if (e) drawEqIcon(d.id, x - 4, y - 6); else put(PIC[d.id], x - 4, y - 6);
    }
  };
  window.tIcons = { PIC, WPN, draw: (id, x, y) => (EQUIP[id] ? drawEqIcon(id, x, y) : ITEMS[id] ? drawItemGlyph(id, x + 6, y + 4) : drawSkillIcon(id, x, y)), name: id => (EQUIP[id] || ITEMS[id] || SKILLS[id]).name, all: () => [...Object.keys(EQUIP).filter(k => !/^g_/.test(k)), ...Object.keys(ITEMS), ...Object.keys(SKILLS).filter(k => SKILLS[k].wsk || k === 'snowtoss')] }; // tests only
}
// ---- the skills of the weapons in hand (E) and the boy's snowball: the dark frame of all the others ----
if (ASSET_MAN.skicons_wpn) {
  const IDS = ['w_lava', 'w_volcano', 'w_dragoncut', 'w_backdraft', 'w_wing', 'w_fangrush', 'w_ignar', 'w_claw', 'w_oath', 'w_rush', 'snowtoss'], made = {}, si = skillIcon;
  skillIcon = function (id) { const i = IDS.indexOf(id); if (i < 0 || !IMG.skicons_wpn) return si.apply(this, arguments); if (made[id]) return made[id]; const c = mk(17, 17); c.getContext('2d').drawImage(IMG.skicons_wpn, i * 17, 0, 17, 17, 0, 0, 17, 17); return made[id] = c; };
}

// ===================== PICTURES OF THE STORY (REQ-ART-163) =====================
// A full picture for a moment: out of black, a line or two on a dark strip, on with the talk key (or cancel), back through black. Nothing is saved or counted here, so a loaded game just tells the scene again.
function cutScene(key, lines, col = '#fffaf0') {
  if (!ASSET_MAN[key]) return narrate(lines, { col });
  const f0 = FX.fade; return new Promise(done => Game.push({
    opaque: true, overFade: true, cut: key, i: 0, t: 0, out: -1,
    update(dt) {
      this.t += dt; if (this.out >= 0) { this.out += dt; if (this.out < 0.4) return; Game.pop(this); if (f0 > 0) return done(); FX.fade = 1; fadeTo(0, 2.5).then(done); return; }
      if ((pr('ok') || pr('cancel')) && this.t > (this.i ? 0.3 : 0.7)) { consume('ok'); consume('cancel'); if (this.i < lines.length - 1) { this.i++; this.t = 0.6; } else this.out = 0; }
    },
    draw() {
      const im = IMG[key]; ctx.fillStyle = '#0d0a14'; ctx.fillRect(0, 0, W, H); if (im) ctx.drawImage(im, 0, -40, W, H); ctx.fillStyle = '#0d0a14'; ctx.fillRect(0, H - 124, W, 124); ctx.fillStyle = '#342a48'; ctx.fillRect(0, H - 124, W, 2);
      const L = wrap(lines[this.i], 1000, 24); if (this.t > 0.5 && this.out < 0) { L.forEach((s, k) => txt(s, W / 2, H - 70 - L.length * 18 + k * 36, col, 24, 'center')); if (this.t > 1) txt('▼', W / 2, H - 26 + Math.round(Math.sin(gameTime * 5) * 2), '#94663e', 16, 'center'); }
      const f = this.out >= 0 ? this.out / 0.4 : this.i ? 0 : 1 - this.t / 0.6; if (f > 0) ditherFade(Math.min(1, f));
    }
  }));
}
{
  // told over a picture instead of over black
  const over = { '돌아오는 길은 닷새가 걸렸다. 하루는 걷지 못했다.': 'cut_bridge', '그해 겨울, 첫눈이 내렸다.': 'cut_home' };
  const na = narrate; narrate = function (lines, o = {}) { const k = over[lines[0]]; return k && ASSET_MAN[k] ? cutScene(k, lines, o.col) : na.apply(this, arguments); };
  // before or after one line of a talk
  const at = [
    { k: 'cut_burn', on: '…눈이 빨개. 아니야. 눈이랑, 불이… 같이 내려.', t: ['산 아래에서, 서리골이 타고 있었다.'], tale: 1 },
    { k: 'cut_heart', on: '…불꽃이여… 그리고 배신한 그릇이여… 너희는… 언제나… 잠깐… 타오를 뿐….', t: ['심장에 금이 간다. 그 틈으로, 작은 불이 새어 나온다.'], pre: 1, tale: 1 },
    { k: 'cut_mask', on: '가면이 마저 떨어진다.', t: ['깨진 가면이 눈 위에 놓였다.'], tale: 2 }];
  const sa = say; say = function (name, text) {
    const c = typeof text === 'string' && at.find(c => text.startsWith(c.on) && P && P.tale === c.tale && ASSET_MAN[c.k]); if (!c) return sa.apply(this, arguments);
    return c.pre ? cutScene(c.k, c.t).then(() => sa.apply(this, arguments)) : sa.apply(this, arguments).then(r => cutScene(c.k, c.t).then(() => r));
  };
}
window.tCut = { run: f => runScript({ k2Den, k11End, r10End }[f]) }; // tests only
// ---- the title: the place and the people of the story that was played last, or that the hand is on ----
// Kael on the way to the ice castle; Rian and Kael back to back before the night Rian was born in. The two pictures painted for this show strangers, so the scenes above stand behind the heroes' own figures.
if (ASSET_MAN.cut_bridge && ASSET_MAN.cut_burn) queueMicrotask(() => {
  const SET = { kael: ['cut_bridge', [['hero_kael', 74, 338, 0]]], rian2: ['cut_burn', [['hero_kael', 462, 346, 1], ['hero', 496, 346, 0]]] }; // sheet, middle and feet on the 640x360 picture, turned left
  if (ASSET_MAN.title_kael && ASSET_MAN.title_rian2) { SET.kael = ['title_kael', []]; SET.rian2 = ['title_rian2', []]; } // REQ-ART-170: the pictures painted for this, with the right people in them
  let last = 'rian', i0 = null, pic = null; const slot = { rian: 'rian', kael1: 'kael', kael: 'kael', rian2: 'rian2' };
  const read = () => { let t = -1; last = 'rian'; for (const k in slot) { const s = loadSave(k); if (s && (s.lastSave || 0) > t) { t = s.lastSave || 0; last = slot[k]; } } };
  const story = T => { if (T.ready && i0 == null) i0 = T.i; if (T.ready && !T.sure && T.i !== i0) i0 = -1; if (i0 === -1 && !T.sure) { const s = T.opts()[T.i] || ''; if (/^소리/.test(s)) return last; last = /카엘|서리골/.test(s) ? 'kael' : /리안 2편/.test(s) ? 'rian2' : 'rian'; } return last; };
  const en = TitleMode.enter; TitleMode.enter = function () { const r = en.apply(this, arguments); i0 = null; read(); return r; }; read();
  const dr = TitleMode.draw; TitleMode.draw = function () {
    const S = SET[TitleMode.shown = story(this)]; if (!S || !IMG[S[0]] || S[1].some(q => !IMG[q[0]])) return dr.apply(this, arguments);
    pic = pic || mk(640, 360); const g = pic.getContext('2d'), M = ASSET_MAN.hero, f = Math.floor(this.t * 3) % 4; g.imageSmoothingEnabled = false; g.drawImage(IMG[S[0]], 0, 0);
    for (const [k, x, y, left] of S[1]) { g.fillStyle = '#0d0a14'; g.fillRect(x - 14, y - 1, 28, 2); g.save(); g.translate(x, 0); if (left) g.scale(-1, 1); g.drawImage(IMG[k], f * M.fw, 0, M.fw, M.fh, -72, y - 139, M.fw, M.fh); g.restore(); }
    const keep = IMG.title_bg, em = emit, tx = txt; IMG.title_bg = pic; emit = function (x, y) { if (y !== 424) return em.apply(this, arguments); }; // the sparks of the other picture's staff
    if (S[0] === 'cut_bridge') txt = function (s, x, y, c, z) { if (s === '꺼진 성화와 세 개의 불씨') { const w = R2(txtW(s, z) + 32); ctx.fillStyle = UI.ink; ctx.fillRect(R2(x - w / 2), R2(y) - 4, w, 28); } return tx.apply(this, arguments); }; // on its own plate: the mist behind it is pale
    try { return dr.apply(this, arguments); } finally { IMG.title_bg = keep; emit = em; txt = tx; }
  };
});

// ---- 137, 160: things that stood there drawn with boxes, or borrowed from another place ----
for (const [p, k] of [['tent', 'pr_tent'], ['mine', 'pr_minedoor'], ['banner', 'pr_banner'], ['banner_ice', 'pr_banner_ice'], ['cradle_empty', 'cradle_empty'], ['mural_three', 'mural_three'], ['first_hearth', 'first_hearth']]) if (ASSET_MAN[k]) defImgProp(p, k);
{
  const put = (map, ch, prop) => { const c = MAPS[map] && MAPS[map].legend[ch]; if (c && c.e && ASSET_MAN[prop]) c.e.prop = prop; };
  put('r1vale', 'Q', 'cradle_empty'); put('r6deep', '1', 'mural_three'); put('r6deep', '3', 'mural_three'); // three people round the fire
  if (ASSET_MAN.first_hearth && MAPS.r6deep) MAPS.r6deep.props.push(['first_hearth', 136, 24]);
  if (ASSET_MAN.pr_banner_ice) { const dp = drawProp; drawProp = function (k) { if (k === 'banner' && World.m && (/citadel|snow/.test(World.m.theme) || /citadel|archive|white|snow/.test(World.m.bg || ''))) arguments[0] = 'banner_ice'; return dp.apply(this, arguments); }; }
}
