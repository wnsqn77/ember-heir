// ===================== MENUS =====================
function fmtTime(s) { s = Math.floor(s); return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }
function drawHeroCard(x, y) { // portrait + name + HP/MP gauges with pixel numbers (main menu)
  const s = stats();
  nine('panel', x, y, 48, 48); heroFace40(x + 4, y + 4, 40);
  txt(P.name, x + 60, y, UI.accent, 24); txt(`Lv ${P.lv} · ${heroTitle()}`, x + 60, y + 30, UI.text, 20);
  [['HP', P.hp, s.hp, '#c63a34'], ['MP', P.mp, s.mp, '#4a7eb6']].forEach(([k, v, m, col], i) => {
    const yy = y + 64 + i * 24; txt(k, x, yy - 4, UI.dim, 20);
    gauge(x + 40, yy + 2, 280, 8, m ? Math.min(1, v / m) : 0, col); txt(`${Math.min(v, m)} / ${m}`, x + 460, yy - 4, UI.text, 20, 'right');
  });
}
function selRow(x, y, w, h, on) { if (!on) return; ctx.fillStyle = '#342a48'; ctx.fillRect(x, y, w, h); ctx.fillStyle = UI.accent; ctx.fillRect(x, y, 4, h); }
const ITEM_GLYPH = { heal: ['potion', '#c63a34'], mp: ['potion', '#4a7eb6'], full: ['potion', '#ffe070'], cure: ['drop', '#8cae52'], bomb: ['flame', '#ef6a3a'], heat: ['flame', '#ffa630'], warp: ['star', '#82b6e2'], forget: ['potion', '#8a6aa0'], none: ['star', '#bf9058'] };
// Gemini item icons (REQ-ART-022): 12 cells of 12x12, drawn 2x; items without a cell keep the drawn glyph
const ITEM_ICO = { potion: 0, hipotion: 1, megapotion: 1, ether: 2, hiether: 2, elixir: 3, ore: 4, pelt: 6, heatgem: 11, bomb: 13, bigbomb: 13, apprbadge: 12, stonepouch: 13, harvenbeam: 14 };
function drawItemGlyph(id, x, y) {
  const sh = IMG.ui_item_icons; if (ITEM_ICO[id] != null && sh && sh.width) { ctx.drawImage(sh, ITEM_ICO[id] * 12, 0, 12, 12, R2(x - 6), R2(y - 4), 24, 24); return; }
  const it = ITEMS[id], [ic, col] = ITEM_GLYPH[it.kind] || ITEM_GLYPH.none;
  if (ic === 'potion') drawPixIcon('potion', [UI.dim, '#6e4630', UI.ink, col], x, y); else if (ic === 'flame') drawPixIcon('flame', [UI.ink, col, '#ffe070'], x, y); else drawPixIcon(ic, [col], x, y);
}
function openMenu() { Game.push(makeMainMenu()); }
function makeMainMenu() {
  const opts = ['상태', '스킬 트리', '특성', '아이템', '장비', '세공', '퀘스트', '지도', '저장', '설정', '닫기'];
  return {
    pause: 1, i: 0, s: 0,
    update() {
      if (nav('up')) { this.i = (this.i + opts.length - 1) % opts.length; Snd.sfx('cur'); }
      if (nav('down')) { this.i = (this.i + 1) % opts.length; Snd.sfx('cur'); }
      if (nav('left')) { this.s = (this.s + 3) % 4; Snd.sfx('cur'); } // skill slot under inspection (tooltip)
      if (nav('right')) { this.s = (this.s + 1) % 4; Snd.sfx('cur'); }
      if (pr('cancel') || pr('menu')) { consume('cancel'); consume('menu'); Snd.sfx('cancel'); Game.pop(this); return; }
      if (pr('ok')) {
        consume('ok'); Snd.sfx('ok');
        const o = opts[this.i];
        if (o === '닫기') Game.pop(this);
        if (o === '상태') Game.push(makeStatus());
        if (o === '스킬 트리') Game.push(makeSkillTree());
        if (o === '아이템') Game.push(makeItems());
        if (o === '장비') Game.push(makeEquip());
        if (o === '특성') Game.push(makeTalent());
        if (o === '세공') Game.push(makeSocket());
        if (o === '퀘스트') Game.push(makeQuests());
        if (o === '지도') Game.push(makeWorldMap());
        if (o === '저장') runScript(async () => { const ok = saveGame(); await say('', ok ? '모험의 기록을 남겼다.' : '저장에 실패했다… (이 컴퓨터에 기록을 남길 자리가 없다)'); });
        if (o === '설정') Game.push(makeSettings());
      }
    },
    draw() {
      menuShade(this); const st = stats();
      win(W - 236, 16, 220, opts.length * 36 + 24);
      opts.forEach((o, i) => { const y = 28 + i * 36, on = i === this.i; selRow(W - 228, y - 4, 204, 34, on); txt(o, W - 208 + (on ? 4 : 0), y + 3, on ? UI.accent : UI.text, 20); tapZone(W - 236, y - 4, 220, 36, tapRow(this, 'i', i)); });
      const mark = (o, f) => { const y = 28 + opts.indexOf(o) * 36; f(W - 32, y + 3); }; // what waits behind an entry
      if (P.sp > 0) mark('스킬 트리', (x, y) => txt(`+${P.sp}`, x, y, UI.accent, 20, 'right')); if (anyNew(0)) mark('아이템', (x, y) => newPip(x - 10, y + 6)); if (anyNew(1)) mark('장비', (x, y) => newPip(x - 10, y + 6));
      { const n = questList().filter(q => !q[2]).length; if (n) mark('퀘스트', (x, y) => txt(String(n), x, y, UI.dim, 20, 'right')); }
      win(16, 16, 520, 148); drawHeroCard(36, 34);
      win(16, 172, 520, 224); let y = 188; const L = (k, v, c = UI.text) => { txt(k, 36, y, UI.dim, 20); txt(cutTo(v, 390), 124, y, c, 20); y += 28; };
      L('있는 곳', World.m ? World.m.name : ''); { const G = wrap(goalLine() || '자유롭게 다닌다', 390, 20); L('할 일', G[0], UI.accent); if (G[1]) L('', G[1] + (G[2] ? '…' : ''), UI.accent); } L('골드', `${P.gold} G`, '#ffe070'); L('스킬', P.sp ? `찍지 않은 포인트 ${P.sp}` : '남은 포인트 없음', P.sp ? UI.accent : UI.dim); L('능력', `공격 ${st.atk}   마력 ${st.mag}   방어 ${st.def}   마방 ${st.res}`); L('시간', fmtTime(P.time)); // feedback #16
      win(16, 404, 520, 56); txt(MENU_TIP[opts[this.i]] || '', 36, 422, UI.text, 20);
      // skill bar with a tooltip for the slot picked by ←/→
      win(16, H - 80, 184, 64);
      for (let k = 0; k < 4; k++) { drawSkillSlot(k, 28 + k * 42, H - 66, { sel: k === this.s }); tapZone(28 + k * 42, H - 66, 40, 40, () => { this.s = k; Snd.sfx('cur'); }); }
      const id = P.keys[this.s];
      if (id) drawSkillTip(id, 680, H - 16, 408, 3);
      else { win(272, H - 80, 408, 64); txt('빈 칸 — 스킬 트리에서 기술을 건다', 292, H - 60, UI.dim, 20); }
      { const w = R2(txtW('← →', 20)) + 16; ctx.fillStyle = UI.ink; ctx.fillRect(16, H - 112, w + 118, 26); txt('← →  걸어 둔 기술', 24, H - 110, UI.dim, 20); }
    }
  };
}
const MENU_TIP = { '상태': '능력치와 지금 낀 장비를 본다.', '스킬 트리': '포인트로 기술을 배우고 단축키에 건다.', '특성': '늘 켜져 있는 힘을 고른다.', '아이템': '가진 물건을 보고 쓴다.', '장비': '무기 · 방어구 · 장신구를 바꿔 낀다.', '세공': '장비의 빈 구멍에 보석과 룬을 박는다.', '퀘스트': '남은 일과 주운 기록을 읽는다.', '지도': '갈 곳과 안 가 본 곳을 본다.', '저장': '지금까지의 모험을 남긴다.', '설정': '키와 소리와 화면을 바꾼다.', '닫기': '모험으로 돌아간다.' };
function makeStatus() {
  return {
    opaque: true,
    update() { if (pr('cancel') || pr('ok') || pr('menu')) { consume('cancel'); consume('ok'); consume('menu'); Snd.sfx('cancel'); Game.pop(this); } },
    draw() {
      const s = stats(), c = CLASSES[P.cls]; menuBack(this); headBar('상태', [['cancel', '닫기']]);
      // figure: the full sprite idling on a plinth, twice its size
      win(16, 68, 560, 292); nine('dim', 36, 88, 184, 252); pxRect(64, 312, 128, 4, UI.ink);
      ctx.save(); ctx.translate(128, 312); ctx.scale(2, 2); drawHeroSprite({ x: -11, y: -64, w: 22, h: 64, face: 1 }, 0, 0, heroLook(), { frame: Math.floor(gameTime * 4) % 4 }); ctx.restore();
      nine('panel', 172, 292, 48, 48); heroFace40(176, 296, 40);
      txt(P.name, 240, 88, UI.accent, 24); txt(`Lv ${P.lv} · ${heroTitle()}`, 240, 120, UI.text, 20);
      [['HP', P.hp, s.hp, '#c63a34'], ['MP', P.mp, s.mp, '#4a7eb6'], ['경험', P.exp, expNext(P.lv), '#ffa630']].forEach(([k, v, m, col], i) => {
        const y = 156 + i * 44; txt(k, 240, y, UI.dim, 20); txt(`${Math.min(v, m)} / ${m}`, 556, y, UI.text, 20, 'right'); gauge(240, y + 24, 316, 8, m ? Math.min(1, v / m) : 0, col);
      });
      txt(`골드 ${P.gold} G`, 240, 292, '#ffe070', 20); txt(`스킬 포인트 ${P.sp}`, 240, 318, P.sp ? UI.accent : UI.dim, 20); txt(fmtTime(P.time), 556, 318, UI.dim, 20, 'right');
      win(16, 368, 560, 336); txt('낀 장비', 36, 384, UI.accent, 20);
      [['무기', P.eq.wpn], ['방어구', P.eq.arm], ['장신구', P.eq.acc]].forEach(([k, e], i) => {
        const y = 416 + i * 94; if (i) rule(36, y - 6, 520); nine('dim', 36, y + 8, 64, 64); if (e) itemPic(e, 44, y + 16, 2);
        txt(k, 556, y + 6, UI.dim, 20, 'right'); txt(e ? eqName(e) : '비어 있다', 116, y + 6, e ? rarOf(e).col : UI.dim, 20);
        if (e) wrap(equipDesc(e), 436, 20).slice(0, 2).forEach((l, j) => txt(l, 116, y + 32 + j * 24, UI.dim, 20));
      });
      win(584, 68, W - 600, 184); txt('능력', 604, 84, UI.accent, 20);
      const rows = [['공격', s.atk], ['마력', s.mag], ['방어', s.def], ['마법방어', s.res], ['속도', s.spd], ['행운', s.luk], ['치명타', Math.round(s.crit * 100) + '%'], ['치명 피해', Math.round(s.critDmg * 100) + '%']];
      rows.forEach(([k, v], i) => { const x = 604 + (i % 2) * 330, y = 116 + Math.floor(i / 2) * 32; txt(k, x, y, UI.dim, 20); txt(String(v), x + 280, y, UI.text, 20, 'right'); });
      win(584, 260, W - 600, 444);
      if (attrsOn()) { // 능력치 (06b_attrs): one per skill tree
        const a = attrs(); txt('능력치', 604, 276, UI.accent, 20); txt('찍은 기술의 갈래와 무기가 올린다', W - 36, 276, UI.dim, 20, 'right');
        ATTR_ORDER.forEach((k, i) => { const y = 308 + i * 32; txt(ATTR[k].name, 604, y, ATTR[k].col, 20); txt(String(a[k]), 720, y, UI.text, 20, 'right'); txt(`${BRANCH_NAME[attrTree(k)]} 기술 피해 +${Math.round((treeMul(attrTree(k)) - 1) * 100)}%`, W - 36, y, UI.dim, 20, 'right'); });
        if (!isKael()) { rule(604, 444, W - 640); txt('어울림', 604, 456, UI.accent, 20); const L = pairsLit(); if (!L.length) txt(`두 능력치가 모두 ${PAIR_NEED} 이상이면 켜진다.`, 604, 486, UI.dim, 20);
          L.slice(0, 6).forEach((p, i) => { const y = 486 + i * 34, t = `${p.name} (${ATTR[p.a].name}+${ATTR[p.b].name})`; txt(t, 604, y, UI.text, 20); txt(cutTo(p.desc, W - 670 - txtW(t, 20)), W - 36, y, UI.dim, 20, 'right'); }); }
      } else wrap(c.desc, W - 640, 20).slice(0, 6).forEach((l, i) => txt(l, 604, 276 + i * 26, UI.dim, 20));
    }
  };
}
// ---------- Skill tree ----------
function makeSkillTree() {
  const tabs = () => isKael() ? ['K', ...KTREES] : ['base', ...TREE_ORDER];
  const nodes = t => Object.keys(SKILLS).filter(id => SKILLS[id].tree === t);
  let gapY = 70; const NX = c => 72 + c * 184, NY = r => 148 + r * gapY; // 40px nodes on a 4px grid; rank/pips sit to the right so links stay clean
  // orthogonal 2px-grid link segments with ink casing so connectors never cross node labels
  const seg = (x0, y0, x1, y1, col) => {
    const lx = R2(Math.min(x0, x1)), ly = R2(Math.min(y0, y1)), lw = Math.max(4, R2(Math.abs(x1 - x0)) + 4), lh = Math.max(4, R2(Math.abs(y1 - y0)) + 4);
    ctx.fillStyle = UI.ink; ctx.fillRect(lx - 2, ly - 2, lw + 4, lh + 4);
    ctx.fillStyle = col; ctx.fillRect(lx, ly, lw, lh);
  };
  const drawReqLink = (A2, B2, lit) => {
    const col = lit ? '#bf9058' : '#342a48';
    const x0 = NX(B2.x) + 18, y0 = NY(B2.y) + 40, x1 = NX(A2.x) + 18, y1 = NY(A2.y) - 4;
    if (B2.x === A2.x) { seg(x0, y0, x1, y1, col); }
    else if (B2.x === 2 && B2.y === 0 && A2.x === 1) { // base: firebolt -> fireball
      const sx = NX(B2.x) - 4, sy = NY(B2.y) + 18;
      seg(sx, sy, x1, sy, col); seg(x1, sy, x1, y1, col);
    } else if (B2.x === 1 && B2.y === 1 && A2.x === 2) { // A/B/C: row1 -> ult (route left of row2 so right-side hotkey/rank stay clear)
      const sx = NX(B2.x) - 4, sy = NY(B2.y) + 18, lx = NX(B2.x) - 26, my = NY(A2.y) - 10;
      seg(sx, sy, lx, sy, col); seg(lx, sy, lx, my, col); seg(lx, my, x1, my, col); seg(x1, my, x1, y1, col);
    } else { // base: mana -> flamewall via row1-row2 corridor
      const my = NY(A2.y) - 10;
      seg(x0, y0, x0, my, col); seg(x0, my, x1, my, col); seg(x1, my, x1, y1, col);
    }
    ctx.fillStyle = lit ? '#ffe070' : '#4e4264'; ctx.fillRect(x1, y1, 4, 4);
  };
  return {
    opaque: true, tab: 0, sel: 'firebolt', fx: 0, confirm: null,
    doLearn(id) {
      const pathBefore = P.path, x = exclOf(id), sealedBefore = x && P.locked && P.locked[x];
      learnSkill(id); Snd.sfx('learn'); const s = SKILLS[id];
      emit(NX(s.x) + 20, NY(s.y) + 20, 16, { cols: [...(SKILL_RAMP[id] || FIRE)], smax: 120, size: 4, layer: 3 }); this.learnT = gameTime; this.learnId = id;
      if (isKael() && !pathBefore && P.path) { flash('#ffa630', 0.5); Snd.sfx('ult'); this.err = `${jo(TREE_TITLE[P.path], '을', '를')} 택했다`; this.errT = 2.5; }
      else if (x && !sealedBefore && P.locked[x]) { Snd.sfx('bad'); this.err = `${jo(SKILLS[x].name, '은', '는')} 영원히 봉인되었다`; this.errT = 2; this.sealT = gameTime; this.sealId = x; }
    },
    update(dt) {
      const tb = tabs();
      const switchTab = (d = 1) => { this.tab = (this.tab + tb.length + d) % tb.length; Snd.sfx('cur'); const ns = nodes(tb[this.tab]); if (ns.length) this.sel = ns[0]; };
      if (this.confirm) { // "this closes something forever" prompt
        if (pr('ok')) { consume('ok'); const id = this.confirm; this.confirm = null; this.doLearn(id); }
        else if (pr('cancel') || pr('menu')) { consume('cancel'); consume('menu'); this.confirm = null; Snd.sfx('cancel'); }
        return;
      }
      if (pr('menu')) { consume('menu'); switchTab(); return; }
      if (pr('cancel')) { consume('cancel'); Snd.sfx('cancel'); Game.pop(this); return; }
      const ns = nodes(tb[this.tab]);
      if (!ns.length) { if (nav('left') || nav('right') || pr('ok')) { consume('ok'); switchTab(); } return; }
      if (!ns.includes(this.sel)) this.sel = ns[0];
      const cur = SKILLS[this.sel];
      for (const [d, dx, dy] of [['left', -1, 0], ['right', 1, 0], ['up', 0, -1], ['down', 0, 1]]) {
        if (!nav(d)) continue;
        let best = null, bd = 1e9;
        for (const id of ns) { if (id === this.sel) continue; const s = SKILLS[id]; const ddx = s.x - cur.x, ddy = s.y - cur.y; const along = ddx * dx + ddy * dy; if (along <= 0) continue; const perp = Math.abs(ddx * dy) + Math.abs(ddy * dx); const sc = along + perp * 2.2; if (sc < bd) { bd = sc; best = id; } }
        if (best) { this.sel = best; Snd.sfx('cur'); }
        // feedback #6: no tab jump at the row edge (C switches tabs), so the cursor never leaps to another tree's first column
      }
      if (pr('ok')) {
        consume('ok');
        const c = canLearn(this.sel);
        if (!c.ok) { Snd.sfx('bad'); this.err = c.why; this.errT = 1.5; return; }
        this.confirm = this.sel; this.errT = 0; Snd.sfx('cur'); return; // feedback #6: every learn asks first
      }
      for (let i = 0; i < 4; i++) if (pr('s' + (i + 1))) {
        consume('s' + (i + 1)); const sk = SKILLS[this.sel];
        if (!sk.act || sk.basic || !skillRank(this.sel)) { Snd.sfx('bad'); this.err = '배운 액티브 스킬만 단축키에 넣을 수 있다'; this.errT = 1.5; }
        else { P.keys = P.keys.map(k => k === this.sel ? null : k); P.keys[i] = this.sel; Snd.sfx('ok'); this.err = `${sk.name} → [${hintKey('s' + (i + 1))}]`; this.errT = 1.5; }
      }
      if (this.errT) this.errT = Math.max(0, this.errT - dt);
    },
    draw() {
      const tb = tabs();
      menuBack(this);
      for (let i = 0; i < 40; i++) { const x = (i * 97) % W, y = (H - ((gameTime * (10 + i % 5 * 6) + i * 53) % H)); ctx.fillStyle = i % 3 ? '#5a1424' : '#8e2230'; ctx.fillRect(R2(x), R2(y), 2, 2); }
      // tabs
      const tName = t => t === 'base' || t === 'K' ? '기초' : BRANCH_NAME[t];
      headBar('스킬 트리', [...(tb.length > 1 ? [['menu', '갈래']] : []), ['ok', '배우기'], ['cancel', '닫기']]);
      tabBar(tb.map(tName), this.tab, 16, 66, 120, k => { this.tab = k; const ns = nodes(tb[k]); if (ns.length) this.sel = ns[0]; Snd.sfx('cur'); });
      txt(`스킬 포인트 ${P.sp}`, W - 24, 74, P.sp ? UI.accent : UI.dim, 24, 'right');
      const t = tb[this.tab];

      const ns = nodes(t);
      gapY = ns.some(id => SKILLS[id].y >= 4) ? 54 : 70; // the base tree has 5 rows: tighten so row 4 clears the detail panel
      // deep tier band: rows 2-3, labelled in the left gutter
      if (t !== 'base' && t !== 'K') {
        const open = P.lv >= DEEP_LV, y = NY(2) - 8, h = NY(3) + 48 - y;
        ctx.fillStyle = UI.panel; ctx.fillRect(16, y, W - 32, h);
        ctx.fillStyle = open ? '#bf9058' : '#342a48'; ctx.fillRect(16, y, W - 32, 2);
        ctx.fillStyle = '#342a48'; ctx.fillRect(16, y + h - 2, W - 32, 2);
      }
      // row level gates in the left gutter
      { const rows = [...new Set(ns.map(id => SKILLS[id].y))];
        for (const ry of rows) { const id0 = ns.find(id => SKILLS[id].y === ry && SKILLS[id].lv == null) || ns.find(id => SKILLS[id].y === ry), n = rowLv(SKILLS[id0]);
          txt(`Lv${n}`, 18, NY(ry) + 10, P.lv >= n ? UI.accent : '#6e6284'); } }
      // path subtitle + concise controls
      if (t === 'base') {
        txt('기본 화염술 · 줄마다 열리는 레벨', 20, 116, UI.dim, 20);
      } else {
        const closed = false;
        if (t === 'K') txt('기본 얼음술 · 줄마다 열리는 레벨', 20, 116, UI.dim, 20); else
        { const ak = TREE_ATTR[t], a = attrs(); txt(`${ATTR[ak].name} ${a[ak]} — 이 갈래 기술 위력 +${Math.round((treeMul(t) - 1) * 100)}% · 찍을 때마다 ${ATTR[ak].name} +1`, 20, 116, ATTR[ak].col, 20); }
      }
      txt('단축키에 건 기술', W - 236, 226, UI.dim, 20); // the strip itself: 11zys_skillset
      // prerequisite links: crisp orthogonal pixel conduits
      for (const id of ns) for (const [rid] of (SKILLS[id].req || [])) {
        drawReqLink(SKILLS[id], SKILLS[rid], skillRank(rid) > 0);
      }
      // choice pairs: red zigzag between the two nodes ('one or the other'), clear of the left node's rank badge
      for (const [pa, pb] of SKILL_EXCL) {
        if (!ns.includes(pa) || !exclOf(pa)) continue;
        const A2 = SKILLS[pa], B2 = SKILLS[pb], y = NY(A2.y) + 20;
        const x0 = NX(Math.min(A2.x, B2.x)) + 96, x1 = NX(Math.max(A2.x, B2.x)) - 8;
        for (let xx = x0; xx < x1; xx += 8) pxRect(xx, y + ((xx - x0) / 8 % 2 ? -2 : 2), 6, 2, '#8e2230');
        const lw = txtW('택1', 20) + 12, lx = R2((x0 + x1 - lw) / 2);
        ctx.fillStyle = UI.ink; ctx.fillRect(lx, y - 12, R2(lw), 24);
        ctx.fillStyle = '#8e2230'; ctx.fillRect(lx, y - 12, R2(lw), 2); ctx.fillRect(lx, y + 10, R2(lw), 2);
        txt('택1', lx + lw / 2, y - 10, '#ef6a3a', 20, 'center');
      }
      for (const id of ns) {
        const s = SKILLS[id], r = skillRank(id), x = NX(s.x), y = NY(s.y);
        const can = canLearn(id).ok, sel = id === this.sel, locked = !can && r === 0, sw = sealedWhy(id);
        const pulse = can && Math.floor(gameTime * 3) % 2;
        nine(r >= s.max ? 'sel' : r > 0 || can ? 'panel' : 'dim', x, y, 40, 40);
        drawSkillIcon(id, x + 3, y + 3, locked ? 0.33 : 1);
        if (!s.act) { ctx.fillStyle = UI.ink; ctx.fillRect(x + 30, y + 30, 8, 8); ctx.fillStyle = UI.dim; ctx.fillRect(x + 32, y + 32, 4, 4); } // passive marker
        if (can && !sw) { // crisp learnable '+' pip on top-right corner
          ctx.fillStyle = UI.ink; ctx.fillRect(x + 30, y + 2, 8, 8);
          ctx.fillStyle = pulse ? '#ffe070' : UI.accent;
          ctx.fillRect(x + 32, y + 4, 6, 2); ctx.fillRect(x + 34, y + 2, 2, 6);
        }
        if (this.learnId === id && gameTime - this.learnT < 0.2) { const ic = skillIcon(id); ctx.drawImage(silhouette(ic, UI.text), x + 3, y + 3, ic.width * 2, ic.height * 2); }
        if (sw) { // sealed forever: dark wash + red cross (it shatters in when it happens)
          const k = this.sealId === id ? Math.min(1, (gameTime - this.sealT) / 0.25) : 1;
          ctx.fillStyle = 'rgba(13,10,20,0.66)'; ctx.fillRect(x + 2, y + 2, 36, 36);
          pxLine(x + 8, y + 8, x + 8 + 24 * k, y + 8 + 24 * k, '#c63a34', 4); pxLine(x + 32, y + 8, x + 32 - 24 * k, y + 8 + 24 * k, '#c63a34', 4);
        }
        if (sel) { // fixed-grid corner brackets (no jitter into neighbor badges), alternating bright text/gold
          const L = 10, X0 = x - 4, Y0 = y - 4, S = 48, col = Math.floor(gameTime * 4) % 2 ? UI.text : '#ffe070';
          ctx.fillStyle = UI.ink;
          for (const [cx, cy, dx, dy] of [[X0, Y0, 1, 1], [X0 + S, Y0, -1, 1], [X0, Y0 + S, 1, -1], [X0 + S, Y0 + S, -1, -1]]) {
            ctx.fillRect(dx > 0 ? cx - 2 : cx - L - 2, dy > 0 ? cy - 2 : cy - 4, L + 4, 6);
            ctx.fillRect(dx > 0 ? cx - 2 : cx - 4, dy > 0 ? cy - 2 : cy - L - 2, 6, L + 4);
          }
          ctx.fillStyle = col;
          for (const [cx, cy, dx, dy] of [[X0, Y0, 1, 1], [X0 + S, Y0, -1, 1], [X0, Y0 + S, 1, -1], [X0 + S, Y0 + S, -1, -1]]) {
            ctx.fillRect(dx > 0 ? cx : cx - L, dy > 0 ? cy : cy - 2, L, 2);
            ctx.fillRect(dx > 0 ? cx : cx - 2, dy > 0 ? cy : cy - L, 2, L);
          }
        }
        // right-side rank badge + hotkey tag + pixel rank pips (cleanly outside node & link path)
        const bx = x + 48;
        const ki = s.act && !s.basic ? P.keys.indexOf(id) : -1;
        if (ki >= 0) {
          const km = hintMini('s' + (ki + 1)), kw = km.length * 8 + 4; ctx.fillStyle = UI.ink; ctx.fillRect(bx - 2, y, kw, 14);
          ctx.fillStyle = UI.accent; ctx.fillRect(bx - 2, y + 12, kw, 2);
          mini(km, bx, y + 2, UI.text, { shadow: false });
        }
        const rcol = r >= s.max ? '#ffe070' : r > 0 ? UI.accent : can ? '#8cae52' : '#6e6284';
        mini(`${r}/${s.max}`, bx, y + 16, rcol);
        ctx.fillStyle = UI.ink; ctx.fillRect(bx - 2, y + 30, s.max * 6 + 2, 8);
        for (let k = 0; k < s.max; k++) {
          ctx.fillStyle = k < r ? (r >= s.max ? '#ffe070' : UI.accent) : '#342a48';
          ctx.fillRect(bx + k * 6, y + 32, 4, 4);
        }
        tapZone(x - 8, y - 4, 112, 48, () => { if (this.confirm) return; if (this.sel === id) tapKey('ok'); else { this.sel = id; Snd.sfx('cur'); } });
      }
      partsDraw(3);
      // detail panel: structured header (icon + name + colored tags + action), divider, 2-line desc, 2-line next rank
      const s = SKILLS[this.sel], r = skillRank(this.sel), y0 = 420, sw = sealedWhy(this.sel);
      win(16, y0, W - 32, H - y0 - 12);
      slotFrame(28, y0 + 10, 38, r >= s.max ? UI.accent : null);
      drawSkillIcon(this.sel, 30, y0 + 12);
      txt(s.name, 76, y0 + 8, sw ? UI.dim : UI.accent, 24);
      const c = canLearn(this.sel);
      const actText = c.ok ? (sealsOnLearn(this.sel) ? `${hintKey('ok')} 배우기 · 택1` : `${hintKey('ok')} 배우기 (포인트 1)`) : c.why;
      const actCol = c.ok ? UI.accent : sw ? '#ef6a3a' : UI.dim;
      txt(actText, W - 28, y0 + 12, actCol, 20, 'right');
      // structured metadata tokens
      const type = s.ult ? '궁극기' : s.act ? '액티브' : '패시브';
      const tCol = s.ult ? '#ffe070' : s.act ? '#82b6e2' : '#8cae52';
      let mx = 76;
      txt(type, mx, y0 + 36, tCol, 20); mx += txtW(type, 20);
      const lvStr = ` · Lv ${r}/${s.max}`;
      txt(lvStr, mx, y0 + 36, r >= s.max ? '#ffe070' : UI.text, 20); mx += txtW(lvStr, 20);
      if (s.act) {
        const mpStr = ` · MP ${s.mp(Math.max(1, r))}`;
        txt(mpStr, mx, y0 + 36, '#82b6e2', 20); mx += txtW(mpStr, 20);
        const cdStr = ` · 대기 ${+(s.cd(Math.max(1, r)) * (s.basic ? 1 : 1 - (stats().p.cdr || 0))).toFixed(1)}초`;
        txt(cdStr, mx, y0 + 36, UI.dim, 20); mx += txtW(cdStr, 20);
        if (s.ult) { const ulStr = ' · ' + heatName() + ' 100'; txt(ulStr, mx, y0 + 36, UI.accent, 20); mx += txtW(ulStr, 20); }
      }
      const bki = s.act && !s.basic ? P.keys.indexOf(this.sel) : -1;
      if (bki >= 0) txt(`[${hintKey('s' + (bki + 1))}]에 걸려 있다`, W - 28, y0 + 36, UI.accent, 20, 'right');
      else if (s.act && !s.basic && r > 0) txt(`${[1, 2, 3, 4].map(k => hintKey('s' + k)).join(' ')} 단축키에 걸기`, W - 28, y0 + 36, '#6e6284', 20, 'right');
      ctx.fillStyle = '#342a48'; ctx.fillRect(28, y0 + 58, W - 56, 2);
      const dl = wrap(r ? s.desc(r) : s.desc(1), W - 56, 20);
      dl.slice(0, 3).forEach((l, i) => txt(i === 2 && dl.length > 3 ? l.slice(0, -1) + '…' : l, 28, y0 + 70 + i * 24, UI.text, 20));
      const nl = r && r < s.max ? wrap(`다음 Lv${r + 1} ▸ ` + s.desc(r + 1), W - 56, 20) : [];
      nl.slice(0, 3).forEach((l, i) => txt(i === 2 && nl.length > 3 ? l.slice(0, -1) + '…' : l, 28, y0 + 152 + i * 24, '#8cae52', 20));
      if (this.errT) txt(this.err, 28, y0 + 240, Math.floor(this.errT * 8) % 2 || this.errT < 1 ? '#ef6a3a' : UI.text, 20);
      if (this.confirm) {
        const cs = SKILLS[this.confirm], lost = sealsOnLearn(this.confirm) || [];
        ctx.fillStyle = 'rgba(13,10,20,0.7)'; ctx.fillRect(0, 0, W, H);
        const x0 = 360, w = 560, y1 = 252; win(x0, y1, w, 184, { border: 'sel' });
        slotFrame(x0 + 20, y1 + 16, 38, UI.accent); drawSkillIcon(this.confirm, x0 + 22, y1 + 18);
        if (lost.length) {
          txt(`${jo(cs.name, '을', '를')} 배우면`, x0 + 72, y1 + 24, UI.accent, 24);
          txt(jo(lost.join(', '), '이', '가'), W / 2, y1 + 72, '#ef6a3a', 20, 'center');
          txt('영원히 닫힌다. 되돌릴 수 없다.', W / 2, y1 + 98, UI.text, 20, 'center');
        } else {
          const r0 = skillRank(this.confirm);
          txt(`${cs.name}  Lv ${r0} → ${r0 + 1}`, x0 + 72, y1 + 24, UI.accent, 24);
          txt(`스킬 포인트 1을 쓴다. (남은 포인트 ${P.sp})`, W / 2, y1 + 84, UI.text, 20, 'center');
        }
        let kx = x0 + 150; for (const [a, t] of [['ok', '배운다'], ['cancel', '그만둔다']]) { const k = keyCap(hintKey(a), kx, y1 + 136); txt(t, kx + k + 10, y1 + 140, UI.text, 20); tapZone(kx - 6, y1 + 128, k + 90, 44, () => tapKey(a)); kx += 150; }
      }
    }
  };
}
// ---------- Items ----------
const BAG_TABS = ['전체', '회복', '싸움', '장비', '보석', '그 밖'];
const bagKind = id => EQUIP[id] ? 3 : { heal: 1, mp: 1, full: 1, cure: 1, bomb: 2, heat: 2, gem: 4 }[ITEMS[id].kind] || 5;
const BAG_SORT = ['갈래 순', '얻은 순', '이름 순'];
function makeItems() {
  bagSeenInit();
  return {
    opaque: true, i: 0, tab: 0, sort: P.itSort || 0, note: '', noteT: 0,
    list() {
      const L = [...Object.keys(P.inv).filter(k => P.inv[k] > 0 && ITEMS[k]), ...Object.keys(P.owned).filter(k => P.owned[k] > 0 && EQUIP[k])].filter(k => !this.tab || bagKind(k) === this.tab), got = Object.keys(P.itSeen);
      const nm = id => EQUIP[id] ? eqName(id) : ITEMS[id].name, kinds = Object.keys(ITEMS), rk = id => EQUIP[id] ? 1000 + ['wpn', 'arm', 'acc'].indexOf(EQUIP[id].slot) * 100 - (EQUIP[id].rar || 0) * 10 : [0, 0, 200, 0, 400, 600][bagKind(id)] + kinds.indexOf(id) / 10;
      return L.sort(this.sort === 1 ? (a, b) => got.indexOf(b) - got.indexOf(a) : this.sort === 2 ? (a, b) => nm(a) < nm(b) ? -1 : 1 : (a, b) => rk(a) - rk(b));
    },
    goTab(k) { if (k === this.tab) return; const id = this.list()[this.i]; if (id) newSeen(id); this.tab = k; this.i = 0; Snd.sfx('cur'); },
    update(dt = 1 / 60) {
      if (this.noteT > 0) this.noteT -= dt; const L = this.list();
      if (pr('cancel') || pr('menu') || pr('bag')) { consume('cancel'); consume('menu'); consume('bag'); if (L[this.i]) newSeen(L[this.i]); Snd.sfx('cancel'); Game.pop(this); return; }
      if (nav('left')) { this.goTab((this.tab + BAG_TABS.length - 1) % BAG_TABS.length); return; }
      if (nav('right')) { this.goTab((this.tab + 1) % BAG_TABS.length); return; }
      if (pr('s1')) { consume('s1'); const id = L[this.i]; this.sort = P.itSort = (this.sort + 1) % BAG_SORT.length; this.i = Math.max(0, this.list().indexOf(id)); Snd.sfx('cur'); return; }
      if (!L.length) return;
      this.i = clamp(this.i, 0, L.length - 1); const was = this.i;
      if (nav('up')) { this.i = (this.i + L.length - 1) % L.length; Snd.sfx('cur'); }
      if (nav('down')) { this.i = (this.i + 1) % L.length; Snd.sfx('cur'); }
      if (this.i !== was) newSeen(L[was]);
      if (pr('ok')) {
        consume('ok'); const id = L[this.i]; newSeen(id);
        if (EQUIP[id]) { wearEq(EQUIP[id].slot, id); menuNote(this, `${eqName(id)} 장착`); return; }
        if (bagKind(id) === 4) { Snd.sfx('ok'); Game.push(makeSocket()); return; }
        runScript(() => useFieldItem(id, this));
      }
    },
    draw() {
      const L = this.list(), all = !this.tab && !L.length; this.i = clamp(this.i, 0, Math.max(0, L.length - 1)); // the last one of the last row was just used
      const id = L[this.i], eq = id && EQUIP[id], act = !id ? null : eq ? '장착' : bagKind(id) === 4 ? '세공' : bagKind(id) === 5 && !ITEMS[id].fd ? null : '쓰기';
      menuBack(this); headBar('아이템', [['←→', '갈래'], ['s1', '정렬'], ...(act ? [['ok', act]] : []), ['cancel', '닫기']]); txt(`${P.gold} G`, 140, 28, '#ffe070', 20);
      const news = BAG_TABS.map((_, k) => k > 0 && Object.keys(P.itNew).some(n => (P.inv[n] > 0 || P.owned[n] > 0) && (ITEMS[n] || EQUIP[n]) && bagKind(n) === k)); news[0] = false;
      tabBar(BAG_TABS, this.tab, 16, 68, 100, k => this.goTab(k), news); txt(BAG_SORT[this.sort], W - 32, 78, UI.dim, 20, 'right');
      win(16, 116, 532, 588);
      if (!L.length) { txt(all ? '가방이 비어 있다' : '이 갈래의 물건은 아직 없다', 282, 380, UI.dim, 24, 'center'); win(556, 116, W - 572, 588); ['상자와 적에게서 물건을 얻는다.', '마을의 가게에서도 살 수 있다.'].forEach((t, k) => txt(t, 910, 380 + k * 28, UI.dim, 20, 'center')); drawNote(this, 66, 900); return; }
      const rows = 15, top = clamp(this.i - 7, 0, Math.max(0, L.length - rows));
      L.slice(top, top + rows).forEach((n, j) => {
        const i = top + j, e = EQUIP[n], y = 130 + j * 37, on = i === this.i; selRow(24, y - 2, 506, 36, on); itemPic(n, 38, y + 4); if (isNew(n)) newPip(58, y);
        const cnt = e ? P.owned[n] : P.inv[n]; txt(cutTo(e ? eqName(n) : ITEMS[n].name, 380), 78, y + 7, e ? rarOf(n).col : on ? UI.accent : UI.text, 20); if (!e || cnt > 1) txt(`×${cnt}`, 518, y + 7, on ? UI.text : UI.dim, 20, 'right'); else txt({ wpn: '무기', arm: '방어구', acc: '장신구' }[e.slot], 518, y + 7, '#6e6284', 20, 'right');
        tapZone(16, y - 2, 532, 37, tapRow(this, 'i', i));
      });
      scrollBar(534, 128, 564, top, rows, L.length);
      if (eq) { drawEqDetail(id, 556, 116, W - 572, 360); drawEqCompare(eq.slot, id, 556, 484, W - 572, 220); } else drawItemCard(id, 556, 116, W - 572, 588);
      drawNote(this, 66, 900);
    }
  };
}
const ITEM_ASK = { heal: 'hp', mp: 'mpot', full: 'hp' };
function drawItemCard(id, x, y, w, h) { // everything about one thing: picture, words, what it does now, who wants it
  const it = ITEMS[id], s = stats(), X = x + 24, R = x + w - 24; win(x, y, w, h); picBox(id, X, y + 24, 4);
  txt(it.name, X + 132, y + 28, UI.accent, 24); txt(['', '회복하는 것', '싸울 때 쓰는 것', '', '장비에 박는 것', it.kind === 'warp' || it.kind === 'forget' ? '한 번 쓰는 도구' : '모아 두는 것'][bagKind(id)], X + 132, y + 62, UI.dim, 20);
  txt(`가진 수 ${P.inv[id] || 0}`, X + 132, y + 92, UI.text, 20); if (it.price) txt(`팔면 ${Math.floor(it.price / 2)} G`, R, y + 92, UI.dim, 20, 'right');
  let Y = y + 156; rule(X, Y, w - 48); Y += 16; for (const l of wrap(it.desc, w - 48, 20).slice(0, 5)) { txt(l, X, Y, UI.text, 20); Y += 26; } Y += 12;
  const bar = (k, v, m, add, col) => { const n = Math.min(m, v + add); txt(k, X, Y, UI.dim, 20); gauge(X + 48, Y + 6, w - 330, 12, n / m, '#8cae52'); const f = R2((w - 330) * Math.min(1, v / m)); if (f > 4) { ctx.fillStyle = col; ctx.fillRect(X + 50, Y + 8, f - 4, 8); } txt(n > v ? `${v} → ${n}` : `${v} (가득)`, R, Y, n > v ? '#8cae52' : UI.dim, 20, 'right'); Y += 34; };
  if (['heal', 'mp', 'full'].includes(it.kind)) { txt('지금 쓰면', X, Y, UI.accent, 20); Y += 32; if (it.kind !== 'mp') bar('HP', P.hp, s.hp, it.kind === 'full' ? s.hp : it.v, '#c63a34'); if (it.kind !== 'heal') bar('MP', P.mp, s.mp, it.kind === 'full' ? s.mp : it.v, '#4a7eb6'); }
  if (it.kind === 'heat') { const v = Math.floor((World.hero && World.hero.heat) || 0); txt('지금 쓰면', X, Y, UI.accent, 20); Y += 32; bar(isKael() ? '한기' : '열기', v, 100, it.v, '#ef6a3a'); }
  if (it.kind === 'warp') { const ok = World.m && World.m.warpOk; txt(ok ? '지금 이곳에서 쓸 수 있다.' : '이곳에서는 반응하지 않는다.', X, Y, ok ? '#8cae52' : '#ef6a3a', 20); Y += 34; }
  if (it.kind === 'gem') { const f = GEM_FX[id], t = o => Object.entries(o).map(([k, v]) => k === 'crit' ? `치명타 +${v}%` : k === 'heatGain' ? `열기 얻는 양 +${v}%` : `${STAT_KO[k] || k} +${v}`).join(' · '); for (const [k, n] of f.any ? [['any', '어디든']] : [['wpn', '무기'], ['arm', '방어구'], ['acc', '장신구']]) { txt(n, X, Y, UI.dim, 20); txt(t(f[k]), X + 90, Y, '#8cae52', 20); Y += 30; } }
  const ask = ITEM_ASK[it.kind]; if (ask && id !== 'eggbread') { Y += 8; const kw = keyCap(hintKey(ask), X, Y - 4); txt(`싸우는 중에는 이 키로 바로 마신다. (작은 물약부터)`, X + kw + 12, Y, UI.dim, 20); Y += 36; }
  if (it.kind === 'bomb') { txt('쓰면 메뉴를 닫고 보는 쪽으로 던진다.', X, Y, UI.dim, 20); Y += 34; }
  const want = questList().filter(q => !q[2] && (q[1].includes(it.name) || q[0].includes(it.name))); if (want.length) { rule(X, Y + 4, w - 48); Y += 18; txt('찾는 사람이 있다', X, Y, '#ffe070', 20); Y += 30; for (const q of want.slice(0, 2)) { txt(q[0], X, Y, UI.accent, 20); Y += 26; for (const l of wrap(q[1], w - 48, 20).slice(0, 2)) { txt(l, X, Y, UI.text, 20); Y += 26; } } }
}
async function useFieldItem(id, menu) {
  const it = ITEMS[id], s = stats(), no = async t => { if (menu) menuNote(menu, t, 1); else { Snd.sfx('bad'); await say('', t); } }; let got = '';
  if (it.kind === 'none' || it.kind === 'gem') return no('그냥 쓰는 물건이 아니다.');
  if (it.kind === 'heal') { if (P.hp >= s.hp) return no('HP가 가득 차 있다.'); const v = P.hp; P.hp = Math.min(s.hp, P.hp + it.v); got = `HP +${Math.round(P.hp - v)}`; }
  if (it.kind === 'mp') { if (P.mp >= s.mp) return no('MP가 가득 차 있다.'); const v = P.mp; P.mp = Math.min(s.mp, P.mp + it.v); got = `MP +${Math.round(P.mp - v)}`; }
  if (it.kind === 'full') { if (P.hp >= s.hp && P.mp >= s.mp) return no('HP와 MP가 가득 차 있다.'); P.hp = s.hp; P.mp = s.mp; got = 'HP와 MP 가득'; }
  if (it.kind === 'cure') { const h = World.hero; if (!h || !h.st || !Object.values(h.st).some(v => v > 0 || (v && v.t > 0))) return no('지금은 아픈 곳이 없다.'); h.st = {}; got = '몸이 가벼워졌다'; }
  if (it.kind === 'heat') { const h = World.hero; if (!h || h.heat >= 100) return no(`${heatName()}가 가득 차 있다.`); h.heat = Math.min(100, h.heat + it.v); got = `${heatName()} +${it.v}`; }
  if (it.kind === 'bomb') { // thrown the moment the menu is shut
    if (!World.hero || World.hero.dead || World.m.safe) return no('이곳에서는 던질 수 없다.');
    Game.stack = Game.stack.filter(m => m === WorldMode); useItemNow(id); return;
  }
  if (it.kind === 'warp') {
    if (!World.m.warpOk) return no('이곳에서는 귀환석이 반응하지 않는다.');
    P.inv[id]--; Game.stack = Game.stack.filter(m => m === WorldMode); Snd.sfx('learn'); flash('#ffb02e', 0.6); await warpTo('village', 'inn'); return;
  }
  if (it.kind === 'forget') {
    await say('', '망각의 물약을 마시면 배운 스킬을 모두 잊고 포인트를 돌려받는다. (택한 길과 봉인된 기술은 돌아오지 않는다) 마실까?');
    if (await choose(['마신다', '그만둔다'], { cancel: 1 }) !== 0) return;
    resetSkills(); got = '스킬 포인트를 돌려받았다';
  }
  P.inv[id]--; Snd.sfx('heal');
  if (menu) menuNote(menu, `${it.name}: ${got}`); else toast(`${it.name} 사용`);
}
// ---------- Equip ----------
function drawEqIcon(id, x, y) { // 24px icon: weapons have their own art, armour/accessories a coloured pixel glyph
  if (!id) return;
  const w = wpnIcon(id); if (w) { ctx.drawImage(w, x, y, 24, 24); return; }
  const e = EQUIP[id], col = rarOf(id).col, sh = IMG.ui_item_icons;
  if (ITEM_ICO[id] != null && sh && sh.width > ITEM_ICO[id] * 12) { ctx.drawImage(sh, ITEM_ICO[id] * 12, 0, 12, 12, x, y, 24, 24); return; } // keepsakes with their own picture (REQ-ART-037)
  drawPixIcon(e.slot === 'arm' ? 'shield' : 'star', [col, '#4e4264'], x, y, 4);
}
function drawEqDetail(id, x, y, w, hh, cur) { // item card: name, rarity, spec (with change vs the equipped one), unique effect, weapon skill
  win(x, y, w, hh);
  if (!id) { txt(cur === undefined ? '' : '장비 해제', x + 16, y + 16, UI.dim, 20); return; }
  const e = EQUIP[id], rr = rarOf(id), wide = w > 560, nx = wide ? 100 : 46, sp = equipSpec(id), nc = wide ? 3 : 2, x0 = x + (wide ? 100 : 14), cw = Math.floor((x + w - 14 - x0) / nc);
  if (wide) { nine('dim', x + 16, y + 16, 64, 64); itemPic(id, x + 24, y + 24, 2); } else drawEqIcon(id, x + 14, y + 14); const nm = eqName(id), big = wide || txtW(nm, 24) <= w - 150; txt(nm, x + nx, y + (big ? 14 : 16), rr.col, big ? 24 : 20);
  txt(`${rr.name} ${{ wpn: '무기', arm: '방어구', acc: '장신구' }[e.slot]}`, x + w - 18, y + 16, UI.dim, 20, 'right');
  sp.slice(0, nc * 4).forEach(([k, v], i) => { const cx = x0 + (i % nc) * cw, cy = y + 48 + Math.floor(i / nc) * 26; txt(k, cx, cy, UI.dim, 20); txt(v, cx + cw - (wide ? 30 : 12), cy, UI.text, 20, 'right'); });
  let yy = Math.max(y + (wide ? 96 : 0), y + 48 + Math.ceil(Math.min(nc * 4, sp.length) / nc) * 26 + 8);
  ctx.fillStyle = '#342a48'; ctx.fillRect(x + 14, yy - 4, w - 28, 2);
  if (e.uniq) {
    drawPixIcon('star', [rr.col], x + 14, yy + 6); txt(`고유 · ${e.uniq[0]}`, x + 32, yy + 2, rr.col, 20);
    wrap(e.uniq[1], w - 28, 20).slice(0, 2).forEach((L, i) => txt(L, x + 14, yy + 26 + i * 22, UI.text, 20)); yy += 26 + Math.min(2, wrap(e.uniq[1], w - 28, 20).length) * 22 + 6;
  } else if (e.slot === 'wpn') { txt('고유 효과 없음', x + 14, yy + 2, '#4e4264', 20); yy += 28; }
  if (e.ws) {
    const sk = SKILLS[e.ws];
    drawSkillIcon(e.ws, x + 12, yy - 4); txt(`${hintKey('ws')} · ${sk.name}`, x + 54, yy + 2, UI.accent, 20);
    txt(`MP ${sk.mp(1)} · ${sk.cd(1)}초`, x + w - 18, yy + 2, UI.dim, 20, 'right');
    const room = Math.max(1, Math.floor((y + hh - 8 - (yy + 30)) / 22));
    wrap(sk.desc(1), w - 28, 20).slice(0, room).forEach((L, i) => txt(L, x + 14, yy + 30 + i * 22, UI.text, 20));
  }
}
function makeEquip() {
  const slots = [['wpn', '무기'], ['arm', '방어구'], ['acc', '장신구']];
  const rarSort = (a, b) => ((EQUIP[b].rar || 0) - (EQUIP[a].rar || 0)) || ((EQUIP[b].price || 9999) - (EQUIP[a].price || 9999));
  return {
    opaque: true, i: 0, pick: null, j: 0, top: 0, popT: 0,
    opts(sl) { const L = Object.keys(P.owned).filter(k => P.owned[k] > 0 && EQUIP[k].slot === sl).sort(rarSort); return sl === 'wpn' ? L : [null, ...L]; },
    update(dt = 1 / 60) {
      if (this.pick == null) {
        if (pr('cancel') || pr('menu')) { consume('cancel'); consume('menu'); Snd.sfx('cancel'); Game.pop(this); return; }
        if (nav('up')) { this.i = (this.i + 2) % 3; Snd.sfx('cur'); }
        if (nav('down')) { this.i = (this.i + 1) % 3; Snd.sfx('cur'); }
        if (pr('ok')) {
          consume('ok'); const sl = slots[this.i][0];
          if (!this.opts(sl).length) { Snd.sfx('bad'); menuNote(this, '바꿔 낄 장비가 없다', 1); return; }
          Snd.sfx('ok'); this.pick = sl; this.j = 0; this.top = 0;
        }
      } else {
        const L = this.opts(this.pick);
        if (pr('cancel') || pr('menu')) { consume('cancel'); consume('menu'); Snd.sfx('cancel'); this.pick = null; return; } const was = L[this.j];
        if (nav('up')) { this.j = (this.j + L.length - 1) % L.length; Snd.sfx('cur'); }
        if (nav('down')) { this.j = (this.j + 1) % L.length; Snd.sfx('cur'); }
        if (was && was !== L[this.j]) newSeen(was); this.top = clamp(this.top, this.j - 10, this.j);
        if (pr('ok')) {
          consume('ok'); const nw = L[this.j]; wearEq(this.pick, nw); menuNote(this, nw ? `${eqName(nw)} 장착` : '벗었다'); this.popT = gameTime; this.popI = slots.findIndex(s => s[0] === this.pick); this.pick = null;
        }
      }
      if (this.noteT > 0) this.noteT -= dt;
    },
    draw() {
      menuBack(this); headBar('장비', [['↑↓', '고르기'], ['ok', this.pick ? '장착' : '바꾸기'], ['cancel', this.pick ? '뒤로' : '닫기']]);
      win(16, 68, 480, 208);
      slots.forEach(([k, n], i) => {
        const y = 82 + i * 60, e = P.eq[k], on = i === this.i; if (on) nine(this.pick ? 'dim' : 'sel', 24, y - 2, 464, 60);
        const pop = this.popI === i && gameTime - this.popT < 0.2; if (e) itemPic(e, 36, y + 4 - (pop ? 4 : 0), 2); else { ctx.fillStyle = '#342a48'; ctx.fillRect(40, y + 8, 40, 40); }
        txt(n, 100, y + 5, UI.dim, 20); txt(e ? eqName(e) : '비어 있다', 100, y + 29, e ? rarOf(e).col : '#6e6284', 20); if (this.opts(k).some(isNew)) newPip(468, y + 8);
        tapZone(16, y - 2, 480, 60, () => { if (this.pick) { this.pick = null; this.i = i; Snd.sfx('cur'); } else tapRow(this, 'i', i)(); });
      });
      const sl = this.pick || slots[this.i][0], L = this.opts(sl), top = this.pick ? this.top : 0; // the list is there before it is entered, only dimmer
      win(16, 284, 480, 420, { border: this.pick ? 'sel' : undefined }); if (!L.some(Boolean)) txt('가진 것이 더 없다', 256, 480, UI.dim, 20, 'center');
      else L.slice(top, top + 11).forEach((id, k) => {
        const j = top + k, y = 298 + k * 36; if (this.pick) selRow(24, y - 2, 456, 34, j === this.j); ctx.globalAlpha = 1; if (id) { itemPic(id, 36, y + 3); if (isNew(id)) newPip(56, y - 1); }
        txt(id ? cutTo(eqName(id), 330) : '벗기', 76, y + 6, !this.pick ? '#6e6284' : id ? rarOf(id).col : UI.text, 20); if (id && P.owned[id] > 1) txt(`×${P.owned[id]}`, 468, y + 6, UI.dim, 20, 'right');
        tapZone(16, y - 2, 480, 36, () => { if (this.pick) tapRow(this, 'j', j)(); else { this.pick = sl; this.j = j; this.top = top; Snd.sfx('ok'); } });
      });
      scrollBar(484, 296, 396, top, 11, L.length);
      const id = this.pick ? L[this.j] : P.eq[sl]; drawEqDetail(id, 504, 68, W - 520, 396, this.pick ? null : undefined); drawEqCompare(sl, id, 504, 472, W - 520, 232, !this.pick); drawNote(this, H - 76, 256);
    }
  };
}
// ---------- Quests ----------
function questList() {
  if (isKael()) return kaelQuestList();
  const f = P.flags, q = [];
  let main;
  if (!f.stolen) main = '사원에 가서 성화 앞에서 견습의 의식을 치르자.';
  else if (!f.ember1) main = '「속삭임 숲」의 바람 사당에서 첫 번째 불씨를 찾자. (마을 동쪽 길 → 엠버 평원 → 평원 끝의 숲)';
  else if (!f.ember2) main = '엠버 평원 중간의 갱도 입구로 「잿불 광산」에 들어가 대지의 불씨를 찾자. 입구의 얼음은 이그니의 불로 녹여 보자.';
  else if (!f.ember3) main = '엠버 평원 동쪽의 북쪽 고갯길을 넘어 「서리 설원」의 서리 사당에서 마지막 불씨를 찾자.';
  else if (!f.kaelDone) main = f.kaelAlly ? '카엘과 함께 「얼음 성채」 가장 안쪽, 왕좌로 가자.' : '서리의 사당 너머 「얼음 성채」로 가서 카엘을 막자. 왕좌는 성채 가장 안쪽에 있다.';
  else if (!f.ending) main = '…';
  else main = '하르벤에 성화가 다시 타오른다. 남은 모험을 즐기자.';
  q.push(['주 임무', main, false]);
  if (f.stolen && P.lv >= PATH_LV - 2 && P.lv < PATH_LV + 3) q.push(['불꽃의 길', P.lv >= PATH_LV ? '네 갈래(대마법사·소환사·마검사·용암법사) 기술을 마음대로 섞어 익힐 수 있다. 찍은 갈래의 능력치가 오른다.' : `Lv ${PATH_LV}이 되면 네 갈래 기술이 열린다. 어느 것이든 섞어 익힐 수 있다.`, P.lv >= PATH_LV]);
  if (f.catQ) q.push(['잃어버린 나비', f.catDone ? '완료' : f.catFound ? '나비를 미나에게 데려다주자.' : '미나의 고양이 「나비」를 속삭임 숲에서 찾자.', !!f.catDone]);
  if (f.minerQ) q.push(['갇힌 광부', f.minerDone ? '완료' : '광산 깊은 곳의 광부 볼드에게 회복 물약을 전해주자.', !!f.minerDone]);
  if (f.wolfQ) q.push(['서리 늑대 사냥', f.wolfDone ? '완료' : `서리 늑대 처치 ${Math.min(5, (P.kills.frostwolf || 0) - (f.wolfBase || 0))}/5`, !!f.wolfDone]);
  if (f.oreQ) q.push(['따뜻한 광석', f.oreDone ? '완료' : `불꽃 광석 3개를 설원 야영지의 피난민에게 (보유 ${P.inv.ore || 0})`, !!f.oreDone]);
  if (f.trialMet) q.push(['불씨의 시련', `사원의 보랏빛 화로. 최고 기록 ${f.trialBest || 0}번째 시련 (5·10·15·20번째 돌파 시 유물)`, false]);
  if (f.ending && !f.dragonDone) q.push(['???', '광산 깊은 곳 봉인된 문 너머에서 거대한 열기가 느껴진다.', false]);
  return q;
}
const QTAB = ['남은 일', '기록', '끝낸 일'];
function makeQuests() {
  const seen = () => { const q = questList(); return [q.filter(e => !e[2]), q.filter(e => e[2])]; };
  return {
    opaque: true, tab: 0, i: 0, q: 0, e: 0, tabs: isKael() || P.tale ? [0, 2] : [0, 1, 2], // 기록: every piece of writing that was read (11z_lore)
    goTab(t) { if (t !== this.tab) { this.tab = t; Snd.sfx('cur'); } },
    update() {
      if (pr('cancel') || pr('menu')) { consume('cancel'); consume('menu'); Snd.sfx('cancel'); Game.pop(this); return; }
      const T = this.tabs, d = nav('right') ? 1 : nav('left') ? -1 : 0; if (d) { this.goTab(T[(T.indexOf(this.tab) + d + T.length) % T.length]); return; }
      const [A, B] = seen(), k = ['q', 'i', 'e'][this.tab], n = [A.length, LORE_FLAT.length, B.length][this.tab]; if (n) { this[k] = Math.min(this[k], n - 1); if (nav('up')) { this[k] = (this[k] + n - 1) % n; Snd.sfx('cur'); } if (nav('down')) { this[k] = (this[k] + 1) % n; Snd.sfx('cur'); } }
      if (pr('ok')) { consume('ok'); const at = this.tab === 0 && A[this.q] && this.where(A[this.q]); if (at) { Snd.sfx('ok'); Game.push(makeWorldMap(at)); } }
    },
    where(e) { if (P.tale || !e) return null; const N = questPlaces(e); return N.find(nodeSeen) || N[0] || null; },
    draw() {
      const [A, B] = seen(), at = this.tab === 0 && this.where(A[this.q]); menuBack(this);
      headBar('모험 일지', [['←→', '넘기기'], ...(at ? [['ok', '지도에서 보기']] : []), ['cancel', '닫기']]);
      tabBar(this.tabs.map(t => QTAB[t] + (t === 1 ? '' : ` ${t ? B.length : A.length}`)), this.tabs.indexOf(this.tab), 16, 68, 140, k => this.goTab(this.tabs[k]));
      if (this.tab === 1) this.lore(); else this.tasks(this.tab ? B : A, this.tab ? 'e' : 'q', at);
      const kael = isKael(), sh = kael ? [['광산', 'k_shard1'], ['사당', 'k_shard2'], ['왕좌', 'k_clear']] : [['바람', 'ember1'], ['대지', 'ember2'], ['서리', 'ember3']]; // what the hero carries
      if (!P.tale) { txt(kael ? '파편' : '불씨', W - 350, 78, UI.dim, 20); sh.forEach(([n, f], i) => { const has = P.flags[f], x = W - 296 + i * 92; if (kael) { const c = has ? '#82b6e2' : '#4e4264'; ctx.fillStyle = c; for (let r = 0; r < 12; r++) { const w = r < 6 ? r + 1 : 12 - r; ctx.fillRect(x + 12 - w * 2, 76 + r * 2, w * 4, 2); } } else { ctx.globalAlpha = has ? 1 : 0.25; ctx.drawImage(igniSprite(Math.floor(gameTime * 6) % 4, i + 1), x, 72, 28, 32); ctx.globalAlpha = 1; } txt(n, x + 34, 78, has ? UI.text : '#6e6284', 20); }); }
    },
    tasks(L, k, at) {
      win(16, 116, 440, 588); win(464, 116, W - 480, 588); this[k] = clamp(this[k], 0, Math.max(0, L.length - 1));
      if (!L.length) { txt(k === 'e' ? '아직 끝낸 일이 없다' : '남은 일이 없다', 236, 380, UI.dim, 24, 'center'); return; }
      const rows = 15, top = clamp(this[k] - 7, 0, Math.max(0, L.length - rows));
      L.slice(top, top + rows).forEach((q, j) => { const i = top + j, y = 130 + j * 37, on = i === this[k]; selRow(24, y - 2, 414, 36, on); drawPixIcon(q[2] ? 'plus' : 'star', [q[2] ? '#6e6284' : UI.accent], 38, y + 10); txt(cutTo(q[0], 360), 64, y + 7, on ? UI.accent : q[2] ? UI.dim : UI.text, 20); tapZone(16, y - 2, 440, 37, tapRow(this, k, i)); });
      scrollBar(442, 128, 564, top, rows, L.length);
      const q = L[this[k]], X = 488, w = W - 528; let y = 140; txt(q[0], X, y, UI.accent, 24); if (q[2]) txt('끝냄', W - 40, y + 2, '#8cae52', 20, 'right'); y += 36; rule(X, y, w); y += 16; for (const l of wrap(q[1], w, 20).slice(0, 12)) { txt(l, X, y, UI.text, 20); y += 28; }
      if (!q[2] && !P.tale) { const N = questPlaces(q); if (N.length) { y += 12; txt('가 볼 곳', X, y, UI.dim, 20); for (const l of wrap(N.map(n => nodeSeen(n) || (k === 'q' && this[k] === 0) ? MAPS[n].name : '아직 모르는 곳').join(', '), w - 90, 20).slice(0, 3)) { txt(l, X + 90, y, '#8cae52', 20); y += 28; } if (N.includes(nodeOf(World.id))) { txt('지금 이 근처에 있다.', X + 90, y, UI.dim, 20); y += 28; } } if (q[0] === '주 임무' && placeLine()) for (const l of wrap(placeLine(), w, 20)) { txt(l, X, y + 8, UI.accent, 20); y += 28; } }
    },
    lore() {
      win(16, 116, W - 32, 292); txt(`모은 기록 ${loreN()} / ${LORE_FLAT.length}`, W - 40, 130, UI.dim, 20, 'right');
      LORE.forEach((g, gi) => {
        const y = 138 + gi * 52, got = g.items.filter(it => P.flags[it.f]).length; txt(g.name, 40, y + 8, got ? UI.text : UI.dim, 20);
        g.items.forEach((it, ii) => { const k = LORE_FLAT.findIndex(e => e.gi === gi && e.ii === ii), x = 260 + ii * 88, sel = k === this.i, has = !!P.flags[it.f]; win(x, y, 80, 40, { border: sel ? 'sel' : has ? undefined : 'dim' }); txt(has ? `${ii + 1}장` : '?', x + 40, y + 10, has ? (sel ? UI.accent : UI.text) : '#6e6284', 20, 'center'); tapZone(x, y, 80, 40, () => { this.i = k; Snd.sfx('cur'); }); });
      });
      const it = LORE_FLAT[this.i], has = !!P.flags[it.f]; win(16, 416, W - 32, 288); txt(`${LORE[it.gi].name} · ${it.ii + 1}장`, 40, 436, UI.accent, 20);
      (has ? wrap(it.text, W - 80, 24) : [`??? — ${it.where} 어딘가`]).slice(0, 6).forEach((l, j) => txt(l, 40, 476 + j * 34, has ? UI.text : UI.dim, 24));
    }
  };
}
function makeSettings() {
  const KEYS = [['← →', '이동'], ['↑', '대화 · 문 · 조사'], ['↓ + 점프', '발판 내려가기'], ['Z', '공격 · 결정 (공중에서 ↓ + Z: 내려찍기)'], ['X · Space', '점프 · 취소'], ['A S D F', '스킬 (R 다른 묶음)'], ['E', '무기 기술'], ['Shift · V', '구르기 (공중에서 맞힌 직후: 뛰어넘기)'], ['Q · W', 'HP · MP 물약'], ['C · Esc', '메뉴']];
  return {
    i: 0,
    update() {
      if (pr('cancel') || pr('menu')) { consume('cancel'); consume('menu'); Snd.sfx('cancel'); Game.pop(this); return; }
      if (nav('up') || nav('down')) { this.i = (this.i + (nav('up') ? 2 : 1)) % 3; Snd.sfx('cur'); }
      if (this.i === 1 && (nav('left') || nav('right'))) { camViewNext(nav('left') ? -1 : 1); Snd.sfx('cur'); this.popT = gameTime; return; }
      if (pr('ok')) { consume('ok'); if (this.i === 1) { camViewNext(); Snd.sfx('ok'); this.popT = gameTime; } else if (this.i === 0) { Snd.toggle(); Snd.sfx('ok'); this.popT = gameTime; } else { Game.pop(this); Snd.sfx('ok'); } }
    },
    draw() {
      ctx.fillStyle = 'rgba(13,10,20,0.6)'; ctx.fillRect(0, 0, W, H);
      win(16, 16, W - 32, 44); txt('설정', 32, 26, UI.accent, 24);
      win(16, 68, 240, 136);
      [[`소리`, Snd.on ? '켜짐' : '꺼짐'], ['화면 크기', CAM_VIEWS[camView.i][0]], ['돌아가기', '']].forEach(([k, v], i) => {
        const y = 80 + i * 40; selRow(24, y - 4, 224, 36, i === this.i);
        txt(k, 40, y + 4, i === this.i ? UI.accent : UI.text, 20);
        if (v) { const pop = this.popT && gameTime - this.popT < 0.15; txt(v, 236, y + 4 - (pop ? 2 : 0), i || Snd.on ? '#8cae52' : UI.dim, 20, 'right'); }
      });
      win(16, 212, 240, 252);
      txt('알아 두기', 32, 220, UI.dim, 20);
      ['열기는 화염 스킬을 쓰거나 맞으면 차오른다. 가득 차면 궁극기의 연료.', '모닥불 · 화로 앞에서 ↑로 쉬고 기록한다.'].forEach((l, k, a) => { let y = 248 + (k ? wrap(a[0], 208, 20).length * 22 + 12 : 0); wrap(l, 208, 20).forEach((w, j) => txt(w, 32, y + j * 22, UI.text, 20)); });
      win(264, 68, W - 280, 396);
      txt('조작', 280, 80, UI.dim, 20);
      KEYS.forEach(([k, v], i) => { const y = 112 + i * 34; nine('dim', 280, y - 6, 120, 30); txt(k, 340, y, UI.text, 20, 'center'); txt(v, 416, y, UI.text, 20); });
    }
  };
}
// ---------- Shop ----------
function openShop(stock, title = '상점') {
  return new Promise(res => {
    const m = {
      mode: 0, i: 0, j: 0, qty: 1, msg: '',
      sellList() { return [...Object.keys(P.inv).filter(k => P.inv[k] > 0 && ITEMS[k].price), ...Object.keys(P.owned).filter(k => P.owned[k] > 0 && EQUIP[k].price)]; },
      price(id) { const p = (ITEMS[id] || EQUIP[id]).price; return this.mode === 1 && P.flags.hansVip ? Math.ceil(p * 0.9) : p; }, // 지옥묘 사냥 reward: 10% off buying
      update() {
        if (this.mode === 0) {
          if (nav('up') || nav('down')) { this.i = (this.i + (nav('up') ? 2 : 1)) % 3; Snd.sfx('cur'); }
          if (pr('cancel') || (pr('ok') && this.i === 2)) { consume('ok'); consume('cancel'); Snd.sfx('cancel'); Game.pop(this); res(); return; }
          if (pr('ok')) { consume('ok'); Snd.sfx('ok'); this.mode = this.i + 1; this.j = 0; this.qty = 1; }
          return;
        }
        const L = this.mode === 1 ? stock : this.sellList();
        if (pr('cancel')) { consume('cancel'); Snd.sfx('cancel'); this.mode = 0; return; }
        if (!L.length) return;
        this.j = clamp(this.j, 0, L.length - 1);
        if (nav('up')) { this.j = (this.j + L.length - 1) % L.length; this.qty = 1; Snd.sfx('cur'); }
        if (nav('down')) { this.j = (this.j + 1) % L.length; this.qty = 1; Snd.sfx('cur'); }
        const id = L[this.j], isEq = !!EQUIP[id];
        const maxQ = this.mode === 1 ? Math.max(1, Math.min(isEq ? 1 : 99, Math.floor(P.gold / this.price(id)))) : (isEq ? P.owned[id] : P.inv[id]);
        if (nav('right')) { this.qty = Math.min(maxQ, this.qty + 1); Snd.sfx('cur'); }
        if (nav('left')) { this.qty = Math.max(1, this.qty - 1); Snd.sfx('cur'); }
        if (pr('ok')) {
          consume('ok');
          if (this.mode === 1) {
            const cost = this.price(id) * this.qty;
            if (P.gold < cost) { Snd.sfx('bad'); this.msg = '골드가 부족합니다.'; return; }
            P.gold -= cost; addItem(id, this.qty); Snd.sfx('coin'); this.msg = `${itemName(id)} ×${this.qty} 구입!`; this.qty = 1;
          } else {
            const v = Math.floor(this.price(id) / 2) * this.qty;
            if (isEq) P.owned[id] -= this.qty; else P.inv[id] -= this.qty;
            P.gold += v; Snd.sfx('coin'); this.msg = `${itemName(id)} ×${this.qty} 판매 (+${v}G)`; this.qty = 1;
          }
        }
      },
      draw() {
        const bad = /부족/.test(this.msg);
        if (this.mode === 0) {
          menuShade(this); headBar(title, [['↑↓', '고르기'], ['ok', '결정'], ['cancel', '나가기']]); txt(`${P.gold} G`, 60 + txtW(title, 24), 28, '#ffe070', 20);
          win(16, 68, 240, 140);
          ['구입', '판매', '나가기'].forEach((o, i) => { const y = 80 + i * 40; if (i === this.i) nine('sel', 24, y - 4, 224, 40); txt(o, 44, y + 6, i === this.i ? UI.accent : UI.text, 20); tapZone(16, y - 4, 240, 40, tapRow(this, 'i', i)); });
          if (this.msg) { win(16, 216, R4(txtW(this.msg, 20) + 36), 48); txt(this.msg, 32, 230, bad ? '#ef6a3a' : '#8cae52', 20); }
          return;
        }
        const buy = this.mode === 1, L = buy ? stock : this.sellList(); menuBack(this); headBar(`${title} · ${buy ? '구입' : '판매'}`, [['←→', '몇 개'], ['ok', buy ? '사기' : '팔기'], ['cancel', '뒤로']]);
        win(16, 68, 532, 540); win(16, 616, 532, 88); txt('가진 돈', 36, 632, UI.dim, 20); txt(`${P.gold} G`, 528, 632, '#ffe070', 20, 'right'); if (this.msg) txt(cutTo(this.msg, 490), 36, 664, bad ? '#ef6a3a' : '#8cae52', 20);
        if (!L.length) { txt('팔 수 있는 물건이 없다', 282, 320, UI.dim, 24, 'center'); win(556, 68, W - 572, 636); return; }
        this.j = clamp(this.j, 0, L.length - 1); // the last row was just sold out
        const rows = 14, top = clamp(this.j - 6, 0, Math.max(0, L.length - rows)), cost = id => buy ? this.price(id) : Math.floor(this.price(id) / 2);
        L.slice(top, top + rows).forEach((id, k) => {
          const i = top + k, y = 82 + k * 37, e = EQUIP[id], on = i === this.j; selRow(24, y - 2, 506, 36, on); itemPic(id, 38, y + 4);
          txt(cutTo(e ? eqName(id) : itemName(id), 340), 76, y + 7, e ? rarOf(id).col : on ? UI.accent : UI.text, 20); txt(`${cost(id)} G`, 518, y + 7, buy && P.gold < cost(id) ? '#ef6a3a' : '#ffe070', 20, 'right'); tapZone(16, y - 2, 532, 37, tapRow(this, 'j', i));
        });
        scrollBar(534, 80, 516, top, rows, L.length);
        const id = L[this.j], e = EQUIP[id], have = e ? (P.owned[id] || 0) + (Object.values(P.eq).includes(id) ? 1 : 0) : (P.inv[id] || 0);
        if (e) { drawEqDetail(id, 556, 68, W - 572, 332); drawEqCompare(e.slot, id, 556, 408, W - 572, 200); } else drawItemCard(id, 556, 68, W - 572, 540);
        win(556, 616, W - 572, 88); txt(`가진 수 ${have}`, 580, 648, UI.dim, 20); txt(`◀  ${this.qty}  ▶`, 910, 648, UI.text, 20, 'center'); txt(`${cost(id) * this.qty} G`, W - 40, 648, buy && P.gold < cost(id) * this.qty ? '#ef6a3a' : '#ffe070', 20, 'right');
        tapZone(840, 616, 60, 88, () => tapKey('left')); tapZone(920, 616, 60, 88, () => tapKey('right'));
      }
    };
    Game.push(m);
  });
}
// ---------- Class change ----------
// the temple braziers used to hold the class change; now they only speak about the path
async function brazierTalk() {
  if (!P.flags.stolen) { await say('', '오래된 화로다. 지금은 차갑게 식어 있다.'); return; }
  const a = attrs(), k = ATTR_ORDER.reduce((b, x) => a[x] > a[b] ? x : b, 'int');
  await say('', P.lv >= PATH_LV ? `화로에 손을 얹자 몸 안의 불꽃이 네 갈래로 흔들린다. 지금은 ${ATTR[k].name} 쪽으로 가장 크게 일렁인다. (어느 갈래든 섞어 익힐 수 있다)` : `화로가 희미하게 깜빡인다. Lv ${PATH_LV}이 되면 불꽃이 네 갈래로 뻗는다.`);
}
