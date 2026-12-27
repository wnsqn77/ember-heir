// ===================== MENUS =====================
function fmtTime(s) { s = Math.floor(s); return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }
function drawHeroCard(x, y) { // portrait + name + HP/MP gauges with pixel numbers (main menu)
  const s = stats();
  nine('panel', x, y, 48, 48); heroFace40(x + 4, y + 4, 40);
  txt(P.name, x + 60, y, UI.accent, 24); txt(`Lv ${P.lv} · ${heroTitle()}`, x + 60, y + 30, UI.text, 20);
  [['HP', P.hp, s.hp, '#c63a34'], ['MP', P.mp, s.mp, '#4a7eb6']].forEach(([k, v, m, col], i) => {
    const yy = y + 64 + i * 24; txt(k, x, yy - 4, UI.dim, 20);
    gauge(x + 40, yy + 2, 236, 8, m ? Math.min(1, v / m) : 0, col); mini(`${Math.min(v, m)}/${m}`, x + 384, yy, UI.text, { align: 'right' });
  });
}
function selRow(x, y, w, h, on) { if (!on) return; ctx.fillStyle = '#342a48'; ctx.fillRect(x, y, w, h); ctx.fillStyle = UI.accent; ctx.fillRect(x, y, 4, h); }
const ITEM_GLYPH = { heal: ['potion', '#c63a34'], mp: ['potion', '#4a7eb6'], full: ['potion', '#ffe070'], cure: ['drop', '#8cae52'], bomb: ['flame', '#ef6a3a'], heat: ['flame', '#ffa630'], warp: ['star', '#82b6e2'], forget: ['potion', '#8a6aa0'], none: ['star', '#bf9058'] };
// Gemini item icons (REQ-ART-022): 12 cells of 12x12, drawn 2x; items without a cell keep the drawn glyph
const ITEM_ICO = { potion: 0, hipotion: 1, megapotion: 1, ether: 2, hiether: 2, elixir: 3, ore: 4, pelt: 6, heatgem: 11, apprbadge: 12, stonepouch: 13, harvenbeam: 14 };
function drawItemGlyph(id, x, y) {
  const sh = IMG.ui_item_icons; if (ITEM_ICO[id] != null && sh && sh.width) { ctx.drawImage(sh, ITEM_ICO[id] * 12, 0, 12, 12, R2(x - 6), R2(y - 4), 24, 24); return; }
  const it = ITEMS[id], [ic, col] = ITEM_GLYPH[it.kind] || ITEM_GLYPH.none;
  if (ic === 'potion') drawPixIcon('potion', [UI.dim, '#6e4630', UI.ink, col], x, y); else if (ic === 'flame') drawPixIcon('flame', [UI.ink, col, '#ffe070'], x, y); else drawPixIcon(ic, [col], x, y);
}
function openMenu() { Game.push(makeMainMenu()); }
function makeMainMenu() {
  const opts = ['상태', '스킬 트리', '특성', '아이템', '장비', '세공', '퀘스트', '지도', '저장', '설정', '닫기'];
  return {
    i: 0, s: 0,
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
        if (o === '저장') runScript(async () => { const ok = saveGame(); await say('', ok ? '모험의 기록을 남겼다. (이 브라우저에 저장됩니다)' : '저장에 실패했다… (브라우저 저장소를 사용할 수 없습니다)'); });
        if (o === '설정') Game.push(makeSettings());
      }
    },
    draw() {
      win(W - 196, 16, 180, opts.length * 34 + 24);
      opts.forEach((o, i) => { const y = 28 + i * 34; selRow(W - 188, y - 4, 164, 32, i === this.i); txt(o, W - 168 + (i === this.i ? 4 : 0), y + 2, i === this.i ? UI.accent : UI.text, 20); });
      win(16, 16, 420, 150);
      drawHeroCard(32, 32);
      win(16, 172, 420, 108);
      txt(`골드 ${P.gold} G`, 32, 184, UI.accent, 20); txt(`플레이 ${fmtTime(P.time)}`, 420, 184, UI.dim, 20, 'right');
      txt(`스킬 포인트 ${P.sp}`, 32, 212, P.sp ? UI.accent : UI.dim, 20); txt(World.m ? World.m.name : '', 420, 212, UI.dim, 20, 'right');
      { const st = stats(); txt(`공격 ${st.atk}  마력 ${st.mag}  방어 ${st.def}  마방 ${st.res}`, 32, 240, UI.text, 20); } // feedback #16
      if (P.sp > 0 && Math.floor(gameTime * 2) % 2) pxStar(W - 44, 30 + 34 + 12, 4, UI.accent); // unspent SP: blinking glint on 스킬 트리
      // skill bar with a tooltip for the slot picked by ←/→
      win(16, H - 80, 184, 64);
      for (let k = 0; k < 4; k++) drawSkillSlot(k, 28 + k * 42, H - 66, { sel: k === this.s });
      const id = P.keys[this.s];
      if (id) drawSkillTip(id, W - 16, H - 16, 408, 3);
      else { win(216, H - 80, W - 232, 64); txt('빈 칸 — 스킬 트리에서 기술을 건다', 232, H - 60, UI.dim, 20); }
      txt('←→', 108, H - 104, UI.dim, 20, 'center');
    }
  };
}
function makeStatus() {
  return {
    update() { if (pr('cancel') || pr('ok') || pr('menu')) { consume('cancel'); consume('ok'); consume('menu'); Snd.sfx('cancel'); Game.pop(this); } },
    draw() {
      const s = stats(), c = CLASSES[P.cls];
      win(16, 16, W - 32, H - 32);
      // figure: the full sprite idling on a plinth, face portrait on its corner
      nine('dim', 32, 32, 112, 124); pxRect(52, 140, 72, 4, UI.ink);
      drawHeroSprite({ x: 88 - 11, y: 144 - 64, w: 22, h: 64, face: 1 }, 0, 0, heroLook(), { frame: Math.floor(gameTime * 4) % 4 });
      nine('panel', 112, 120, 40, 40); heroFace40(116, 124, 32);
      txt(P.name, 168, 30, UI.accent, 24); txt(`Lv ${P.lv} · ${heroTitle()}`, 168, 62, UI.text, 20);
      txt(`SP ${P.sp} · ${P.gold} G`, W - 32, 34, P.sp ? UI.accent : UI.dim, 20, 'right');
      [['HP', P.hp, s.hp, '#c63a34'], ['MP', P.mp, s.mp, '#4a7eb6'], ['EXP', P.exp, expNext(P.lv), '#ffa630']].forEach(([k, v, m, col], i) => {
        const yy = 96 + i * 22; mini(k, 168, yy + 2, UI.dim);
        gauge(208, yy + 2, 276, 8, m ? Math.min(1, v / m) : 0, col); mini(`${Math.min(v, m)}/${m}`, W - 32, yy, UI.text, { align: 'right' });
      });
      ctx.fillStyle = '#342a48'; ctx.fillRect(32, 172, W - 64, 2);
      const rows = [['공격', s.atk], ['마력', s.mag], ['방어', s.def], ['마법방어', s.res], ['속도', s.spd], ['행운', s.luk], ['치명타', Math.round(s.crit * 100) + '%'], ['치명 피해', Math.round(s.critDmg * 100) + '%']];
      rows.forEach(([k, v], i) => { const x = 32 + (i % 2) * 296, y = 182 + Math.floor(i / 2) * 28; txt(k, x, y, UI.dim, 20); txt(String(v), x + 256, y, UI.text, 20, 'right'); });
      ctx.fillStyle = '#342a48'; ctx.fillRect(32, 300, W - 64, 2);
      txt('장비', 32, 308, UI.accent, 20);
      [['무기', P.eq.wpn], ['방어구', P.eq.arm], ['장신구', P.eq.acc]].forEach(([k, e], i) => {
        const y = 334 + i * 26; txt(k, 32, y, UI.dim, 20); if (e) drawEqIcon(e, 104, y - 4); txt(e ? eqName(e) : '—', 134, y, e ? rarOf(e).col : UI.dim, 20);
        if (e) { let d = equipDesc(e); const room = 616 - 134 - txtW(eqName(e), 20) - 16; while (d.length > 4 && txtW(d, 20) > room) d = d.slice(0, -2) + '…'; txt(d, 616, y, UI.dim, 20, 'right'); /* T-20261222-3: in its own column, clear of 어울림 */ }
      });
      if (attrsOn()) { // 능력치 (06b_attrs): one per skill tree
        const a = attrs();
        txt('능력치', 640, 182, UI.accent, 20);
        ATTR_ORDER.forEach((k, i) => { const y = 208 + i * 22; txt(ATTR[k].name, 640, y, ATTR[k].col, 20); txt(String(a[k]), 720, y, UI.text, 20, 'right'); txt(`${BRANCH_NAME[attrTree(k)]} +${Math.round((treeMul(attrTree(k)) - 1) * 100)}%`, W - 32, y, UI.dim, 20, 'right'); });
        txt('스킬을 찍은 갈래와 무기가 능력치를 올린다.', 32, 420, UI.dim, 20);
        if (!isKael()) drawPairs(640, 308);
      } else wrap(c.desc, W - 64, 20).slice(0, 1).forEach((l, i) => txt(l, 32, 420 + i * 24, UI.dim, 20));
    }
  };
}
// ---------- Skill tree ----------
function makeSkillTree() {
  const tabs = () => isKael() ? ['K', ...KTREES] : ['base', ...TREE_ORDER];
  const nodes = t => Object.keys(SKILLS).filter(id => SKILLS[id].tree === t);
  let gapY = 56; const NX = c => 60 + c * 120, NY = r => 76 + r * gapY; // 40px nodes on a 4px grid; rank/pips sit to the right so links stay clean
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
    tab: 0, sel: 'firebolt', fx: 0, confirm: null,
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
        else { P.keys = P.keys.map(k => k === this.sel ? null : k); P.keys[i] = this.sel; Snd.sfx('ok'); this.err = `${sk.name} → [${'ASDF'[i]}]`; this.errT = 1.5; }
      }
      if (this.errT) this.errT = Math.max(0, this.errT - dt);
    },
    draw() {
      const tb = tabs();
      ctx.fillStyle = UI.ink; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 40; i++) { const x = (i * 97) % W, y = (H - ((gameTime * (10 + i % 5 * 6) + i * 53) % H)); ctx.fillStyle = i % 3 ? '#5a1424' : '#8e2230'; ctx.fillRect(R2(x), R2(y), 2, 2); }
      // tabs
      const tName = t => t === 'base' || t === 'K' ? '기초' : BRANCH_NAME[t];
      tb.forEach((t, i) => {
        const x = 16 + i * 126, on = i === this.tab, closed = false;
        win(x, 8, 120, 40, { border: on ? 'sel' : 'dim' });
        txt(tName(t), x + 60, 18, closed ? '#4e4264' : on ? UI.accent : t === P.path ? UI.text : UI.dim, 20, 'center');
        if (closed) pxLine(x + 12, 28, x + 108, 28, '#8e2230', 2); // struck through: sealed path
      });
      txt(`SP ${P.sp}`, W - 18, 16, P.sp ? UI.accent : UI.dim, 24, 'right');
      const t = tb[this.tab];

      const ns = nodes(t);
      gapY = ns.some(id => SKILLS[id].y >= 4) ? 44 : 56; // the base tree has 5 rows: tighten so row 4 clears the detail panel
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
          mini(`LV${n}`, 18, NY(ry) + 14, P.lv >= n ? UI.accent : '#6e6284'); } }
      // path subtitle + concise controls
      if (t === 'base') {
        txt('기본 화염술 · 줄마다 열리는 레벨', 20, 52, UI.dim, 20);
      } else {
        const closed = false;
        if (t === 'K') txt('기본 얼음술 · 줄마다 열리는 레벨', 20, 52, UI.dim, 20); else
        { const ak = TREE_ATTR[t], a = attrs(); txt(`${ATTR[ak].name} ${a[ak]} — 이 갈래 기술 위력 +${Math.round((treeMul(t) - 1) * 100)}% · 찍을 때마다 ${ATTR[ak].name} +1`, 20, 52, ATTR[ak].col, 20); }
      }
      txt(tb.length > 1 ? 'C 탭 · X 닫기' : 'X 닫기', W - 20, 52, '#6e6284', 20, 'right'); // one tab (Kael): no tab hint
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
          ctx.fillStyle = UI.ink; ctx.fillRect(bx - 2, y, 12, 14);
          ctx.fillStyle = UI.accent; ctx.fillRect(bx - 2, y + 12, 12, 2);
          mini('ASDF'[ki], bx, y + 2, UI.text, { shadow: false });
        }
        const rcol = r >= s.max ? '#ffe070' : r > 0 ? UI.accent : can ? '#8cae52' : '#6e6284';
        mini(`${r}/${s.max}`, bx, y + 16, rcol);
        ctx.fillStyle = UI.ink; ctx.fillRect(bx - 2, y + 30, s.max * 6 + 2, 8);
        for (let k = 0; k < s.max; k++) {
          ctx.fillStyle = k < r ? (r >= s.max ? '#ffe070' : UI.accent) : '#342a48';
          ctx.fillRect(bx + k * 6, y + 32, 4, 4);
        }
      }
      partsDraw(3);
      // detail panel: structured header (icon + name + colored tags + action), divider, 2-line desc, 2-line next rank
      const s = SKILLS[this.sel], r = skillRank(this.sel), y0 = 304, sw = sealedWhy(this.sel);
      win(16, y0, W - 32, H - y0 - 12);
      slotFrame(28, y0 + 10, 38, r >= s.max ? UI.accent : null);
      drawSkillIcon(this.sel, 30, y0 + 12);
      txt(s.name, 76, y0 + 8, sw ? UI.dim : UI.accent, 24);
      const c = canLearn(this.sel);
      const actText = c.ok ? (sealsOnLearn(this.sel) ? 'Z 배우기 · 택1' : 'Z 배우기 (SP 1)') : c.why;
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
      if (bki >= 0) txt(`[${'ASDF'[bki]}] 장착`, W - 28, y0 + 36, UI.accent, 20, 'right');
      else if (s.act && !s.basic && r > 0) txt('ASDF 단축키 등록', W - 28, y0 + 36, '#6e6284', 20, 'right');
      ctx.fillStyle = '#342a48'; ctx.fillRect(28, y0 + 58, W - 56, 2);
      const dl = wrap(r ? s.desc(r) : s.desc(1), W - 56, 20);
      dl.slice(0, 2).forEach((l, i) => txt(i === 1 && dl.length > 2 ? l.slice(0, -1) + '…' : l, 28, y0 + 66 + i * 22, UI.text, 20));
      const nl = r && r < s.max ? wrap(`다음 Lv${r + 1} ▸ ` + s.desc(r + 1), W - 56, 20) : [];
      if (this.errT) {
        txt(this.err, 28, y0 + 136, Math.floor(this.errT * 8) % 2 || this.errT < 1 ? '#ef6a3a' : UI.text, 20);
        if (nl.length) txt(nl[0] + (nl.length > 1 ? '…' : ''), 28, y0 + 114, '#8cae52', 20);
      } else if (nl.length) {
        nl.slice(0, 2).forEach((l, i) => txt(i === 1 && nl.length > 2 ? l.slice(0, -1) + '…' : l, 28, y0 + 114 + i * 22, '#8cae52', 20));
      }
      if (this.confirm) {
        const cs = SKILLS[this.confirm], lost = sealsOnLearn(this.confirm) || [];
        ctx.fillStyle = 'rgba(13,10,20,0.7)'; ctx.fillRect(0, 0, W, H);
        win(80, 140, W - 160, 168, { border: 'sel' });
        slotFrame(96, 152, 38, UI.accent); drawSkillIcon(this.confirm, 98, 154);
        if (lost.length) {
          txt(`${jo(cs.name, '을', '를')} 배우면`, 146, 160, UI.accent, 24);
          txt(jo(lost.join(', '), '이', '가'), W / 2, 202, '#ef6a3a', 20, 'center');
          txt('영원히 닫힌다. 되돌릴 수 없다.', W / 2, 228, UI.text, 20, 'center');
        } else {
          const r0 = skillRank(this.confirm);
          txt(`${cs.name}  Lv ${r0} → ${r0 + 1}`, 146, 160, UI.accent, 24);
          txt(`스킬 포인트 1을 쓴다. (남은 SP ${P.sp})`, W / 2, 214, UI.text, 20, 'center');
        }
        txt('Z 배운다   ·   X 그만둔다', W / 2, 268, UI.dim, 20, 'center');
      }
    }
  };
}
// ---------- Items ----------
function makeItems() {
  return {
    i: 0,
    list() { return Object.keys(P.inv).filter(k => P.inv[k] > 0); },
    update() {
      const L = this.list();
      if (pr('cancel') || pr('menu')) { consume('cancel'); consume('menu'); Snd.sfx('cancel'); Game.pop(this); return; }
      if (!L.length) return;
      this.i = clamp(this.i, 0, L.length - 1);
      if (nav('up')) { this.i = (this.i + L.length - 1) % L.length; Snd.sfx('cur'); }
      if (nav('down')) { this.i = (this.i + 1) % L.length; Snd.sfx('cur'); }
      if (pr('ok')) { consume('ok'); runScript(() => useFieldItem(L[this.i], this)); }
    },
    draw() {
      const L = this.list();
      ctx.fillStyle = 'rgba(13,10,20,0.6)'; ctx.fillRect(0, 0, W, H);
      win(16, 16, W - 32, 44); txt('아이템', 32, 26, UI.accent, 24); txt(`${P.gold} G`, W - 32, 28, '#ffe070', 20, 'right');
      win(16, 68, 312, 396);
      this.i = clamp(this.i, 0, Math.max(0, L.length - 1)); // the last one of the last row was just used
      if (!L.length) { txt('가방이 비어 있다', 172, 220, UI.dim, 20, 'center'); win(336, 68, 288, 396); return; }
      const rows = 12, top = Math.max(0, Math.min(this.i - 6, L.length - rows));
      L.slice(top, top + rows).forEach((id, j) => {
        const i = top + j, it = ITEMS[id], y = 80 + j * 30;
        selRow(24, y - 4, 296, 30, i === this.i); drawItemGlyph(id, 36, y);
        txt(it.name, 60, y, i === this.i ? UI.accent : it.fd ? UI.text : UI.dim, 20); mini(`x${P.inv[id]}`, 312, y + 6, UI.dim, { align: 'right' });
      });
      if (top > 0) pxRect(168, 72, 8, 2, UI.dim); if (top + rows < L.length) pxRect(168, 456, 8, 2, UI.dim);
      const it = ITEMS[L[this.i]];
      win(336, 68, 288, 396); txt(it.name, 352, 80, UI.accent, 24);
      txt(it.fd ? (it.bt ? '필드 · 전투' : '필드 전용') : it.bt ? '전투 전용' : '팔 수 있음', 352, 110, UI.dim, 20);
      wrap(it.desc, 256, 20).slice(0, 10).forEach((l, k) => txt(l, 352, 144 + k * 24, UI.text, 20));
      if (it.fd) txt('Z 사용', 608, 436, UI.dim, 20, 'right');
    }
  };
}
async function useFieldItem(id, menu) {
  const it = ITEMS[id], s = stats();
  if (!it.fd) { Snd.sfx('bad'); await say('', '지금은 사용할 수 없다.'); return; }
  if (it.kind === 'heal') { if (P.hp >= s.hp) { await say('', 'HP가 가득 차 있다.'); return; } P.hp = Math.min(s.hp, P.hp + it.v); }
  if (it.kind === 'mp') { if (P.mp >= s.mp) { await say('', 'MP가 가득 차 있다.'); return; } P.mp = Math.min(s.mp, P.mp + it.v); }
  if (it.kind === 'full') { P.hp = s.hp; P.mp = s.mp; }
  if (it.kind === 'cure') { await say('', '지금은 아픈 곳이 없다.'); return; }
  if (it.kind === 'warp') {
    if (!World.m.warpOk) { await say('', '이곳에서는 귀환석이 반응하지 않는다.'); return; }
    P.inv[id]--; Game.stack = Game.stack.filter(m => m === WorldMode); Snd.sfx('learn'); flash('#ffb02e', 0.6); await warpTo('village', 'inn'); return;
  }
  if (it.kind === 'forget') {
    await say('', '망각의 물약을 마시면 배운 스킬을 모두 잊고 포인트를 돌려받는다. (택한 길과 봉인된 기술은 돌아오지 않는다) 마실까?');
    if (await choose(['마신다', '그만둔다'], { cancel: 1 }) !== 0) return;
    resetSkills();
  }
  P.inv[id]--; Snd.sfx('heal');
  toast(`${it.name} 사용`);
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
  const e = EQUIP[id], rr = rarOf(id);
  drawEqIcon(id, x + 14, y + 14); const nm = eqName(id), big = txtW(nm, 24) <= w - 150; txt(nm, x + 46, y + (big ? 12 : 16), rr.col, big ? 24 : 20);
  txt(`${rr.name} ${{ wpn: '무기', arm: '방어구', acc: '장신구' }[e.slot]}`, x + w - 14, y + 16, UI.dim, 20, 'right');
  const sp = equipSpec(id), cw = (w - 28) / 2;
  sp.slice(0, 8).forEach(([k, v], i) => { const cx = x + 14 + (i % 2) * cw, cy = y + 48 + Math.floor(i / 2) * 24; txt(k, cx, cy, UI.dim, 20); txt(v, cx + cw - 12, cy, UI.text, 20, 'right'); });
  let yy = y + 48 + Math.ceil(Math.min(8, sp.length) / 2) * 24 + 8;
  ctx.fillStyle = '#342a48'; ctx.fillRect(x + 14, yy - 4, w - 28, 2);
  if (e.uniq) {
    drawPixIcon('star', [rr.col], x + 14, yy + 6); txt(`고유 · ${e.uniq[0]}`, x + 32, yy + 2, rr.col, 20);
    wrap(e.uniq[1], w - 28, 20).slice(0, 2).forEach((L, i) => txt(L, x + 14, yy + 26 + i * 22, UI.text, 20)); yy += 26 + Math.min(2, wrap(e.uniq[1], w - 28, 20).length) * 22 + 6;
  } else if (e.slot === 'wpn') { txt('고유 효과 없음', x + 14, yy + 2, '#4e4264', 20); yy += 28; }
  if (e.ws) {
    const sk = SKILLS[e.ws];
    drawSkillIcon(e.ws, x + 12, yy - 4); txt(`E · ${sk.name}`, x + 54, yy + 2, UI.accent, 20);
    mini(`MP${sk.mp(1)} ${sk.cd(1)}S`, x + w - 14, yy + 8, UI.dim, { align: 'right' });
    const room = Math.max(1, Math.floor((y + hh - 8 - (yy + 30)) / 22));
    wrap(sk.desc(1), w - 28, 20).slice(0, room).forEach((L, i) => txt(L, x + 14, yy + 30 + i * 22, UI.text, 20));
  }
}
function makeEquip() {
  const slots = [['wpn', '무기'], ['arm', '방어구'], ['acc', '장신구']];
  const SHOW = [['hp', 'HP'], ['mp', 'MP'], ['atk', '공격'], ['mag', '마력'], ['def', '방어'], ['res', '마방'], ['spd', '속도'], ['crit', '치명'], ['cdr', '쿨감']];
  const val = (s, k) => k === 'crit' ? Math.round(s.crit * 100) : k === 'cdr' ? Math.round((s.p.cdr || 0) * 100) : s[k];
  const rarSort = (a, b) => ((EQUIP[b].rar || 0) - (EQUIP[a].rar || 0)) || ((EQUIP[b].price || 9999) - (EQUIP[a].price || 9999));
  return {
    i: 0, pick: null, j: 0, top: 0, popT: 0,
    opts(sl) { const L = Object.keys(P.owned).filter(k => P.owned[k] > 0 && EQUIP[k].slot === sl).sort(rarSort); return sl === 'wpn' ? L : [null, ...L]; },
    update(dt = 1 / 60) {
      if (this.pick == null) {
        if (pr('cancel') || pr('menu')) { consume('cancel'); consume('menu'); Snd.sfx('cancel'); Game.pop(this); return; }
        if (nav('up')) { this.i = (this.i + 2) % 3; Snd.sfx('cur'); }
        if (nav('down')) { this.i = (this.i + 1) % 3; Snd.sfx('cur'); }
        if (pr('ok')) {
          consume('ok'); const sl = slots[this.i][0];
          if (!this.opts(sl).length) { Snd.sfx('bad'); this.msg = '바꿔 낄 장비가 없다'; this.msgT = 1.2; return; }
          Snd.sfx('ok'); this.pick = sl; this.j = 0; this.top = 0;
        }
      } else {
        const L = this.opts(this.pick);
        if (pr('cancel')) { consume('cancel'); Snd.sfx('cancel'); this.pick = null; return; }
        if (nav('up')) { this.j = (this.j + L.length - 1) % L.length; Snd.sfx('cur'); }
        if (nav('down')) { this.j = (this.j + 1) % L.length; Snd.sfx('cur'); }
        this.top = clamp(this.top, this.j - 4, this.j);
        if (pr('ok')) {
          consume('ok'); const nw = L[this.j], old = P.eq[this.pick];
          if (old) P.owned[old] = (P.owned[old] || 0) + 1;
          if (nw) P.owned[nw]--;
          P.eq[this.pick] = nw; clampHP(); Snd.sfx(nw && (EQUIP[nw].rar || 0) >= 2 ? 'learn' : 'ok'); this.popT = gameTime; this.popI = slots.findIndex(s => s[0] === this.pick); this.pick = null;
        }
      }
      if (this.msgT) this.msgT = Math.max(0, this.msgT - dt);
    },
    draw() {
      ctx.fillStyle = 'rgba(13,10,20,0.6)'; ctx.fillRect(0, 0, W, H);
      win(16, 16, W - 32, 44);
      txt('장비', 32, 26, UI.accent, 24);
      txt(this.pick ? 'Z 장착 · X 뒤로' : 'Z 바꾸기 · X 닫기', W - 32, 28, UI.dim, 20, 'right');
      // equipped slots (left)
      win(16, 68, 272, 136);
      slots.forEach(([k, n], i) => {
        const y = 80 + i * 40, e = P.eq[k], on = i === this.i;
        if (on) nine(this.pick ? 'dim' : 'sel', 24, y - 4, 256, 40);
        const pop = this.popI === i && gameTime - this.popT < 0.2;
        if (e) drawEqIcon(e, 34, y + 4 - (pop ? 2 : 0)); else { ctx.fillStyle = '#342a48'; ctx.fillRect(36, y + 6, 20, 20); }
        txt(e ? eqName(e) : `${n} 없음`, 66, y + 6, e ? rarOf(e).col : '#4e4264', 20);
      });
      // owned list when picking
      const L = this.pick ? this.opts(this.pick) : null;
      win(16, 212, 272, 140, { border: this.pick ? 'sel' : 'dim' });
      if (L) {
        L.slice(this.top, this.top + 5).forEach((id, k) => {
          const j = this.top + k, y = 222 + k * 24;
          if (j === this.j) { ctx.fillStyle = '#342a48'; ctx.fillRect(24, y - 2, 256, 24); ctx.fillStyle = UI.accent; ctx.fillRect(24, y - 2, 4, 24); }
          if (id) drawEqIcon(id, 34, y - 2);
          txt(id ? eqName(id) : '(해제)', 66, y, id ? rarOf(id).col : UI.dim, 20);
          if (id && P.owned[id] > 1) mini(`x${P.owned[id]}`, 274, y + 6, UI.dim, { align: 'right' });
        });
        if (this.top > 0) pxRect(148, 214, 8, 2, UI.dim); if (this.top + 5 < L.length) pxRect(148, 344, 8, 2, UI.dim);
      } else txt('Z — 가진 장비 보기', 152, 272, '#4e4264', 20, 'center');
      // stats with change preview (left bottom)
      const s = stats(); let s2 = null;
      if (L) { const id = L[this.j], old = P.eq[this.pick]; P.eq[this.pick] = id; s2 = stats(); P.eq[this.pick] = old; }
      win(16, 360, W - 32, 104);
      SHOW.forEach(([k, n], i) => {
        const cx = 32 + (i % 5) * 118, cy = 376 + Math.floor(i / 5) * 36, v = val(s, k);
        txt(n, cx, cy, UI.dim, 20); const pct = k === 'crit' || k === 'cdr' ? '%' : '';
        if (s2 && val(s2, k) !== v) { const v2 = val(s2, k); mini(`${v2}${pct}`, cx + 104, cy + 6, v2 > v ? '#8cae52' : '#c63a34', { align: 'right' }); pxRect(cx + 44, cy + (v2 > v ? 8 : 10), 4, 4, v2 > v ? '#8cae52' : '#c63a34'); }
        else mini(`${v}${pct}`, cx + 104, cy + 6, UI.text, { align: 'right' });
      });
      // 능력치 with the same change preview (49차-5): the number a 「네 가지 손길」 door asks for
      if (attrsOn()) {
        let a2 = null; const a = attrs();
        if (L) { const old = P.eq[this.pick]; P.eq[this.pick] = L[this.j]; a2 = attrs(); P.eq[this.pick] = old; }
        pxRect(640, 372, 2, 80, '#342a48');
        ATTR_ORDER.forEach((k, i) => {
          const cx = 664 + (i % 2) * 260, cy = 376 + Math.floor(i / 2) * 36, up = a2 ? a2[k] - a[k] : 0, col = up > 0 ? '#8cae52' : '#c63a34';
          txt(ATTR[k].name, cx, cy, ATTR[k].col, 20); txt(String(a[k]), cx + 100, cy, UI.text, 20, 'right');
          if (up) { txt(`→ ${a2[k]}`, cx + 112, cy, col, 20); txt(`${up > 0 ? '+' : ''}${up}`, cx + 216, cy, col, 20, 'right'); }
        });
      }
      // detail card (right)
      const id = L ? L[this.j] : P.eq[slots[this.i][0]];
      drawEqDetail(id, 296, 68, 480, 284, L ? null : undefined);
      if (this.msgT) txt(this.msg, 152, 300, '#ef6a3a', 20, 'center');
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
function makeQuests() {
  return {
    update() { if (pr('cancel') || pr('ok') || pr('menu')) { consume('cancel'); consume('ok'); consume('menu'); Snd.sfx('cancel'); Game.pop(this); } },
    draw() {
      ctx.fillStyle = 'rgba(13,10,20,0.6)'; ctx.fillRect(0, 0, W, H);
      win(16, 16, W - 32, 44); txt('모험 일지', 32, 26, UI.accent, 24);
      win(16, 68, W - 32, 324);
      let y = 80;
      for (const [t, d, done] of questList()) {
        const L = wrap(d, W - 96, 20); if (y + 24 + Math.min(3, L.length) * 22 > 384) break;
        drawPixIcon(done ? 'plus' : 'star', [done ? '#4e4264' : UI.accent], 32, y + 4);
        txt(t, 52, y, done ? '#4e4264' : UI.accent, 20); y += 26;
        for (const l of L.slice(0, 3)) { txt(l, 52, y, done ? '#4e4264' : UI.text, 20); y += 22; }
        y += 10;
      }
      // embers carried
      win(16, 400, W - 32, 64);
      if (isKael()) { // Kael carries shards of the heart, not embers
        txt('파편', 32, 420, UI.dim, 20);
        ['광산', '사당', '왕좌'].forEach((n, i) => { const has = P.flags[['k_shard1', 'k_shard2', 'k_clear'][i]]; const x = 112 + i * 120, c = has ? ['#fffaf0', '#82b6e2', '#4a7eb6'] : ['#4e4264', '#342a48', '#1e1830']; pxPoly([[x + 8, 412], [x + 16, 428], [x + 8, 444], [x, 428]], c[2]); pxPoly([[x + 8, 416], [x + 13, 428], [x + 8, 440], [x + 3, 428]], c[1]); pxRect(x + 6, 420, 2, 8, c[0]); txt(n, x + 26, 420, has ? UI.text : '#4e4264', 20); });
      } else {
      txt('불씨', 32, 420, UI.dim, 20);
      ['바람', '대지', '서리'].forEach((n, i) => { const has = P.flags['ember' + (i + 1)]; ctx.globalAlpha = has ? 1 : 0.25; ctx.drawImage(igniSprite(Math.floor(gameTime * 6) % 4, i + 1), 100 + i * 120, 412, 28, 32); ctx.globalAlpha = 1; txt(n, 134 + i * 120, 420, has ? UI.text : '#4e4264', 20); });
      }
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
        ctx.fillStyle = 'rgba(13,10,20,0.6)'; ctx.fillRect(0, 0, W, H);
        win(16, 16, W - 32, 44);
        txt(title, 32, 26, UI.accent, 24); txt(`${P.gold} G`, W - 32, 28, '#ffe070', 20, 'right');
        if (this.mode === 0) {
          win(16, 68, 200, 140);
          ['구입', '판매', '나가기'].forEach((o, i) => { const y = 80 + i * 40; if (i === this.i) nine('sel', 24, y - 4, 184, 40); txt(o, 44, y + 6, i === this.i ? UI.accent : UI.text, 20); });
          if (this.msg) txt(this.msg, 32, 224, '#8cae52', 20);
          return;
        }
        const L = this.mode === 1 ? stock : this.sellList();
        win(16, 68, 312, 396);
        txt(this.mode === 1 ? '구입' : '판매', 32, 78, UI.dim, 20);
        if (!L.length) { txt('팔 수 있는 물건이 없다', 172, 220, UI.dim, 20, 'center'); return; }
        this.j = clamp(this.j, 0, L.length - 1); // the last row was just sold out
        const rows = 9, top = Math.max(0, Math.min(this.j - 4, L.length - rows));
        L.slice(top, top + rows).forEach((id, k) => {
          const i = top + k, y = 108 + k * 28, isEq = !!EQUIP[id];
          if (i === this.j) { ctx.fillStyle = '#342a48'; ctx.fillRect(24, y - 2, 296, 28); ctx.fillStyle = UI.accent; ctx.fillRect(24, y - 2, 4, 28); }
          if (isEq) drawEqIcon(id, 34, y); else drawPixIcon('potion', [UI.dim, '#6e4630', UI.ink, ITEMS[id].kind === 'mp' ? '#4a7eb6' : ITEMS[id].kind === 'heal' ? '#c63a34' : '#bf9058'], 38, y + 4);
          let nm = itemName(id); while (txtW(nm, 20) > 170 && nm.length > 2) nm = nm.slice(0, -2) + '…';
          txt(nm, 66, y + 2, isEq ? rarOf(id).col : UI.text, 20);
          mini(`${this.mode === 1 ? this.price(id) : Math.floor(this.price(id) / 2)}G`, 312, y + 8, '#ffe070', { align: 'right' });
        });
        if (top > 0) pxRect(168, 100, 8, 2, UI.dim); if (top + rows < L.length) pxRect(168, 362, 8, 2, UI.dim);
        const id = L[this.j], isEq = !!EQUIP[id];
        const have = isEq ? (P.owned[id] || 0) + (Object.values(P.eq).includes(id) ? 1 : 0) : (P.inv[id] || 0);
        ctx.fillStyle = '#342a48'; ctx.fillRect(28, 370, 288, 2);
        txt(`보유 ${have}`, 32, 380, UI.dim, 20);
        txt(`◀ ${this.qty} ▶`, 172, 380, UI.text, 20, 'center');
        txt(`${(this.mode === 1 ? this.price(id) : Math.floor(this.price(id) / 2)) * this.qty} G`, 312, 380, '#ffe070', 20, 'right');
        if (this.msg) txt(this.msg, 32, 420, this.msg.includes('부족') ? '#ef6a3a' : '#8cae52', 20);
        if (isEq) drawEqDetail(id, 336, 68, 288, 396);
        else { win(336, 68, 288, 396); txt(itemName(id), 352, 80, UI.accent, 24); wrap(ITEMS[id].desc, 256, 20).slice(0, 8).forEach((l, k) => txt(l, 352, 120 + k * 24, UI.text, 20)); }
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
