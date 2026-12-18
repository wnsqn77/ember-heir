// ===================== MENUS =====================
function fmtTime(s) { s = Math.floor(s); return `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }
function drawHeroCard(x, y) { // portrait + name + HP/MP gauges with pixel numbers (main menu)
  const s = stats();
  nine('panel', x, y, 48, 48); ctx.drawImage(heroPortrait(heroLook(), heroExpr()), x + 8, y + 8, 32, 32);
  txt(P.name, x + 60, y, UI.accent, 24); txt(`Lv ${P.lv} · ${CLASSES[P.cls].name}`, x + 60, y + 30, UI.text, 20);
  [['HP', P.hp, s.hp, '#c63a34'], ['MP', P.mp, s.mp, '#4a7eb6']].forEach(([k, v, m, col], i) => {
    const yy = y + 64 + i * 24; txt(k, x, yy - 4, UI.dim, 20);
    gauge(x + 40, yy + 2, 236, 8, m ? Math.min(1, v / m) : 0, col); mini(`${Math.min(v, m)}/${m}`, x + 384, yy, UI.text, { align: 'right' });
  });
}
function openMenu() { Game.push(makeMainMenu()); }
function makeMainMenu() {
  const opts = ['상태', '스킬 트리', '아이템', '장비', '퀘스트', '저장', '설정', '닫기'];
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
        if (o === '퀘스트') Game.push(makeQuests());
        if (o === '저장') runScript(async () => { const ok = saveGame(); await say('', ok ? '모험의 기록을 남겼다. (이 브라우저에 저장됩니다)' : '저장에 실패했다… (브라우저 저장소를 사용할 수 없습니다)'); });
        if (o === '설정') Game.push(makeSettings());
      }
    },
    draw() {
      win(W - 196, 16, 180, opts.length * 34 + 28);
      opts.forEach((o, i) => txt(o, W - 150, 32 + i * 34, i === this.i ? '#ffe066' : '#fff', 20));
      cursorArrow(W - 180, 36 + this.i * 34);
      win(16, 16, 420, 150);
      drawHeroCard(32, 32);
      win(16, 172, 420, 80);
      txt(`골드 ${P.gold} G`, 32, 184, UI.accent, 20); txt(`플레이 ${fmtTime(P.time)}`, 420, 184, UI.dim, 20, 'right');
      txt(`스킬 포인트 ${P.sp}`, 32, 212, P.sp ? UI.accent : UI.dim, 20); txt(World.m ? World.m.name : '', 420, 212, UI.dim, 20, 'right');
      if (P.sp > 0 && Math.floor(gameTime * 2) % 2) txt('!', W - 40, 32 + 34, '#ffb02e', 20);
      // skill bar with a tooltip for the slot picked by ←/→
      win(16, H - 80, 184, 64);
      for (let k = 0; k < 4; k++) drawSkillSlot(k, 28 + k * 40, H - 66, { sel: k === this.s });
      const id = P.keys[this.s];
      if (id) drawSkillTip(id, W - 16, H - 16, 408, 3);
      else { win(216, H - 80, W - 232, 64); txt('빈 칸 — 스킬 트리에서 익힌 기술을 걸 수 있다', 232, H - 60, UI.dim, 20); }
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
      nine('panel', 112, 120, 40, 40); ctx.drawImage(heroPortrait(heroLook(), heroExpr()), 116, 124, 32, 32);
      txt(P.name, 168, 30, UI.accent, 24); txt(`Lv ${P.lv} · ${c.name}`, 168, 62, UI.text, 20);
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
        const y = 334 + i * 26; txt(k, 32, y, UI.dim, 20); txt(e ? EQUIP[e].name : '—', 112, y, UI.text, 20);
        if (e) { let d = equipDesc(e); while (d.length > 4 && txtW(d, 20) > 250) d = d.slice(0, -2) + '…'; txt(d, W - 32, y, UI.dim, 20, 'right'); }
      });
      wrap(c.desc, W - 64, 20).slice(0, 1).forEach((l, i) => txt(l, 32, 420 + i * 24, UI.dim, 20));
    }
  };
}
// ---------- Skill tree ----------
function makeSkillTree() {
  const tabs = () => { const c = CLASSES[P.cls]; return ['base', c.branch || 'X']; };
  const nodes = t => Object.keys(SKILLS).filter(id => SKILLS[id].tree === t);
  const NX = c => 64 + c * 120, NY = r => 72 + r * 58; // 40px nodes on a 4px grid; 4 rows fit above the detail panel
  return {
    tab: 0, sel: 'firebolt', fx: 0,
    update(dt) {
      const tb = tabs();
      const switchTab = () => { this.tab = (this.tab + 1) % 2; Snd.sfx('cur'); const ns = nodes(tb[this.tab]); if (ns.length) this.sel = ns[0]; };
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
        else if (d === 'right' && this.tab === 0 || d === 'left' && this.tab === 1) switchTab();
      }
      if (pr('ok')) {
        consume('ok');
        const c = canLearn(this.sel);
        if (!c.ok) { Snd.sfx('bad'); this.err = c.why; this.errT = 1.5; return; }
        P.sp--; P.skills[this.sel] = (P.skills[this.sel] || 0) + 1; clampHP(); autoKey(this.sel);
        Snd.sfx('learn'); const s = SKILLS[this.sel];
        emit(NX(s.x) + 20, NY(s.y) + 20, 16, { cols: [...(SKILL_RAMP[this.sel] || FIRE)], smax: 120, size: 4, layer: 3 }); this.learnT = gameTime; this.learnId = this.sel;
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
      const tName = t => t === 'X' ? '전직의 길 (잠김)' : TREE_TITLE[t];
      tb.forEach((t, i) => { const x = 16 + i * 192; win(x, 8, 184, 40, { border: i === this.tab ? 'sel' : 'dim' }); txt(tName(t), x + 92, 18, i === this.tab ? UI.accent : UI.dim, 20, 'center'); });
      txt('C 탭', 412, 18, UI.dim, 20);
      txt(`SP ${P.sp}`, W - 20, 14, P.sp ? UI.accent : UI.dim, 24, 'right');
      const t = tb[this.tab];
      if (t === 'X') {
        win(16, 60, W - 32, H - 76);
        txt('Lv 7이 되면 사원의 「전직의 화로」에서 전직할 수 있다.', W / 2, 80, '#ffe0a0', 18, 'center');
        ['A', 'B', 'C'].forEach((b, i) => {
          const cid = { A: 'inferno', B: 'phoenix', C: 'blade' }[b], c = CLASSES[cid], x = 40 + i * 192;
          win(x, 112, 180, 340);
          drawHeroSprite({ x: x + 90 - 11, y: 214 - 64, w: 22, h: 64, face: 1 }, 0, 0, c.look, { frame: Math.floor(gameTime * 6) % 4 });
          txt(c.name, x + 90, 228, '#ffd08a', 18, 'center'); txt(c.role, x + 90, 252, '#ffb02e', 14, 'center');
          wrap(c.desc, 150, 14).slice(0, 5).forEach((l, k) => txt(l, x + 16, 278 + k * 18, '#c8b8d8', 14));
          nodes(b).filter(id => SKILLS[id].act).slice(0, 3).forEach((id, k) => { ctx.drawImage(icon(SKILLS[id].icon, SKILLS[id].col), x + 16, 372 + k * 26, 24, 24); txt(SKILLS[id].name, x + 46, 374 + k * 26, UI.dim, 20); });
        });
        partsDraw(3); return;
      }
      const ns = nodes(t);
      // tier line
      if (t !== 'base') { ctx.fillStyle = '#342a48'; ctx.fillRect(32, NY(2) - 10, W - 64, 2); txt(CLASSES[P.cls].tier >= 2 ? '2차 전직 개방' : '2차 전직 필요 (Lv 15)', W - 24, NY(2) - 34, CLASSES[P.cls].tier >= 2 ? UI.accent : UI.dim, 20, 'right'); }
      // prerequisite links: 4px pixel lines, lit once the parent is learned
      for (const id of ns) for (const [rid] of (SKILLS[id].req || [])) {
        const A2 = SKILLS[id], B2 = SKILLS[rid];
        pxLine(NX(B2.x) + 20, NY(B2.y) + 20, NX(A2.x) + 20, NY(A2.y) + 20, skillRank(rid) > 0 ? '#bf9058' : '#342a48', 4);
      }
      for (const id of ns) {
        const s = SKILLS[id], r = skillRank(id), x = NX(s.x), y = NY(s.y);
        const can = canLearn(id).ok, sel = id === this.sel, locked = !can && r === 0;
        const pulse = can && Math.floor(gameTime * 3) % 2;
        nine(r >= s.max ? 'sel' : r > 0 || pulse ? 'panel' : 'dim', x, y, 40, 40);
        if (r > 0 && r < s.max) { ctx.fillStyle = UI.accent; ctx.fillRect(x + 4, y + 34, R2(32 * r / s.max), 2); } // rank bar along the bottom edge
        if (pulse && r === 0) { ctx.fillStyle = UI.accent; ctx.fillRect(x, y, 40, 2); ctx.fillRect(x, y + 38, 40, 2); ctx.fillRect(x, y, 2, 40); ctx.fillRect(x + 38, y, 2, 40); }
        ctx.globalAlpha = locked ? 0.35 : 1; ctx.drawImage(skillIcon(id), x + 8, y + 8, 24, 24); ctx.globalAlpha = 1;
        if (!s.act) { ctx.fillStyle = UI.dim; ctx.fillRect(x + 4, y + 4, 4, 4); } // passive marker
        if (this.learnId === id && gameTime - this.learnT < 0.2) { ctx.drawImage(silhouette(skillIcon(id), UI.text), x + 8, y + 8, 24, 24); }
        mini(`${r}/${s.max}`, x + 20, y + 48, r > 0 ? UI.accent : UI.dim, { align: 'center' });
        if (sel) { // pulsing corner brackets
          const o = Math.floor(gameTime * 4) % 2 * 2, L = 8, X0 = x - 4 - o, Y0 = y - 4 - o, S = 48 + o * 2;
          ctx.fillStyle = UI.text;
          for (const [cx, cy, dx, dy] of [[X0, Y0, 1, 1], [X0 + S, Y0, -1, 1], [X0, Y0 + S, 1, -1], [X0 + S, Y0 + S, -1, -1]]) { ctx.fillRect(dx > 0 ? cx : cx - L, dy > 0 ? cy : cy - 2, L, 2); ctx.fillRect(dx > 0 ? cx : cx - 2, dy > 0 ? cy : cy - L, 2, L); }
        }
      }
      partsDraw(3);
      // detail panel
      const s = SKILLS[this.sel], r = skillRank(this.sel), y0 = 316;
      win(16, y0, W - 32, H - y0 - 16);
      ctx.drawImage(skillIcon(this.sel), 32, y0 + 14, 24, 24);
      txt(s.name, 64, y0 + 12, UI.accent, 24);
      const c = canLearn(this.sel);
      txt(c.ok ? 'Z 배우기 (SP 1)' : c.why, W - 32, y0 + 16, c.ok ? UI.accent : '#ef6a3a', 20, 'right');
      const type = s.ult ? '궁극기' : s.act ? '액티브' : '패시브';
      txt(`${type} · Lv ${r}/${s.max}${s.act ? ` · MP ${s.mp(Math.max(1, r))} · 대기 ${+s.cd(Math.max(1, r)).toFixed(1)}초` : ''}`, 32, y0 + 44, UI.dim, 20);
      const dl = wrap(r ? s.desc(r) : s.desc(1), W - 64, 20);
      dl.slice(0, 2).forEach((l, i) => txt(i === 1 && dl.length > 2 ? l.slice(0, -1) + '…' : l, 32, y0 + 70 + i * 24, UI.text, 20));
      if (r && r < s.max) { const nl = wrap('다음 ▸ ' + s.desc(r + 1), W - 64, 20); txt(nl.length > 1 ? nl[0].slice(0, -1) + '…' : nl[0], 32, y0 + 118, '#8cae52', 20); }
      if (this.errT) txt(this.err, W / 2, y0 - 26, '#ef6a3a', 20, 'center');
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
      win(16, 16, W - 32, H - 32);
      txt('아이템', 40, 32, '#ffb02e', 20);
      txt(`${P.gold} G`, W - 40, 32, '#ffd34d', 18, 'right');
      if (!L.length) { txt('가방이 비어 있다.', W / 2, 200, '#a898b8', 20, 'center'); return; }
      const rows = 10, top = Math.max(0, Math.min(this.i - 5, L.length - rows));
      L.slice(top, top + rows).forEach((id, j) => { const i = top + j; const it = ITEMS[id]; const y = 70 + j * 30; txt(it.name, 70, y, i === this.i ? '#ffe066' : it.fd ? '#fff' : '#a898b8', 18); txt(`×${P.inv[id]}`, W - 50, y, '#c8b8d8', 18, 'right'); });
      cursorArrow(42, 72 + (this.i - top) * 30);
      win(28, H - 112, W - 56, 84);
      wrap(ITEMS[L[this.i]].desc, W - 100, 18).forEach((l, k) => txt(l, 48, H - 96 + k * 24, '#d8c8e8', 18));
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
    await say('', '망각의 물약을 마시면 배운 스킬을 모두 잊고 포인트를 돌려받는다. 마실까?');
    if (await choose(['마신다', '그만둔다'], { cancel: 1 }) !== 0) return;
    resetSkills();
  }
  P.inv[id]--; Snd.sfx('heal');
  toast(`${it.name} 사용`);
}
// ---------- Equip ----------
function makeEquip() {
  const slots = [['wpn', '무기'], ['arm', '방어구'], ['acc', '장신구']];
  return {
    i: 0, pick: null, j: 0,
    opts(sl) { return [null, ...Object.keys(P.owned).filter(k => P.owned[k] > 0 && EQUIP[k].slot === sl)]; },
    update() {
      if (this.pick == null) {
        if (pr('cancel') || pr('menu')) { consume('cancel'); consume('menu'); Snd.sfx('cancel'); Game.pop(this); return; }
        if (nav('up')) { this.i = (this.i + 2) % 3; Snd.sfx('cur'); }
        if (nav('down')) { this.i = (this.i + 1) % 3; Snd.sfx('cur'); }
        if (pr('ok')) { consume('ok'); Snd.sfx('ok'); this.pick = slots[this.i][0]; this.j = 0; }
      } else {
        const L = this.opts(this.pick);
        if (pr('cancel')) { consume('cancel'); Snd.sfx('cancel'); this.pick = null; return; }
        if (nav('up')) { this.j = (this.j + L.length - 1) % L.length; Snd.sfx('cur'); }
        if (nav('down')) { this.j = (this.j + 1) % L.length; Snd.sfx('cur'); }
        if (pr('ok')) {
          consume('ok'); const nw = L[this.j], old = P.eq[this.pick];
          if (this.pick === 'wpn' && !nw) { Snd.sfx('bad'); return; }
          if (old) P.owned[old] = (P.owned[old] || 0) + 1;
          if (nw) P.owned[nw]--;
          P.eq[this.pick] = nw; clampHP(); Snd.sfx('ok'); this.pick = null;
        }
      }
    },
    draw() {
      win(16, 16, W - 32, H - 32);
      txt('장비', 40, 32, '#ffb02e', 20);
      slots.forEach(([k, n], i) => { const y = 70 + i * 34; txt(n, 70, y, '#c8b8d8', 18); const e = P.eq[k]; txt(e ? EQUIP[e].name : '- 없음 -', 170, y, i === this.i && this.pick == null ? '#ffe066' : '#fff', 18); txt(e ? equipDesc(e) : '', W - 40, y + 2, '#a898b8', 14, 'right'); });
      if (this.pick == null) cursorArrow(42, 72 + this.i * 34);
      const s = stats();
      const show = ['hp', 'mp', 'atk', 'mag', 'def', 'res', 'spd'];
      let s2 = null;
      if (this.pick) {
        const L = this.opts(this.pick);
        win(40, 180, 330, 270);
        L.slice(0, 8).forEach((id, j) => txt(id ? `${EQUIP[id].name} ×${P.owned[id]}` : '(해제)', 80, 196 + j * 30, j === this.j ? '#ffe066' : '#fff', 18));
        cursorArrow(56, 198 + this.j * 30);
        const id = L[this.j]; const old = P.eq[this.pick];
        P.eq[this.pick] = id; s2 = stats(); P.eq[this.pick] = old;
        if (id) txt(equipDesc(id), 56, 418, '#a898b8', 14);
      }
      win(384, 180, 220, 270);
      show.forEach((k, i) => { const y = 198 + i * 34; txt(STAT_KO[k], 404, y, '#c8b8d8', 16); txt(String(s[k]), 520, y, '#fff', 16, 'right'); if (s2 && s2[k] !== s[k]) txt(`→ ${s2[k]}`, 590, y, s2[k] > s[k] ? '#7aff8a' : '#ff8a8a', 16, 'right'); });
    }
  };
}
// ---------- Quests ----------
function questList() {
  const f = P.flags, q = [];
  let main;
  if (!f.stolen) main = '사원에 가서 성화 앞에서 견습의 의식을 치르자.';
  else if (!f.ember1) main = '「속삭임 숲」의 바람 사당에서 첫 번째 불씨를 찾자. (마을 동쪽 길 → 엠버 평원 → 평원 끝의 숲)';
  else if (!f.ember2) main = '엠버 평원 중간의 갱도 입구로 「잿불 광산」에 들어가 대지의 불씨를 찾자. 입구의 얼음은 이그니가 녹일 수 있다.';
  else if (!f.ember3) main = '엠버 평원 동쪽의 북쪽 고갯길을 넘어 「서리 설원」의 서리 사당에서 마지막 불씨를 찾자.';
  else if (!f.kaelDone) main = '서리의 사당 너머 「얼음 성채」로 가서 카엘을 막자. 왕좌는 성채 가장 안쪽에 있다.';
  else if (!f.ending) main = '…';
  else main = '하르벤에 성화가 다시 타오른다. 남은 모험을 즐기자.';
  q.push(['주 임무', main, false]);
  if (f.stolen && CLASSES[P.cls].tier === 0) q.push(['전직', P.lv >= 7 ? '사원의 「전직의 화로」에서 전직할 수 있다!' : 'Lv 7이 되면 사원의 「전직의 화로」에서 전직할 수 있다.', false]);
  if (CLASSES[P.cls].tier === 1) q.push(['2차 전직', P.lv >= 15 && f.ember2 ? '「전직의 화로」에서 2차 전직을 할 수 있다!' : 'Lv 15 이상, 대지의 불씨를 얻은 뒤 「전직의 화로」에서 2차 전직.', false]);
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
      win(16, 16, W - 32, H - 32);
      txt('퀘스트', 40, 32, '#ffb02e', 20);
      let y = 70;
      for (const [t, d, done] of questList()) {
        txt(t, 48, y, done ? '#7a6a8a' : '#ffe0a0', 18); y += 26;
        for (const l of wrap(d, W - 120, 16)) { txt(l, 64, y, done ? '#6a5a7a' : '#d8c8e8', 16); y += 22; }
        y += 10;
      }
      const em = ['ember1', 'ember2', 'ember3'].filter(f => P.flags[f]).length;
      txt('불씨', 48, H - 70, '#ffb02e', 18);
      ['바람', '대지', '서리'].forEach((n, i) => { const has = P.flags['ember' + (i + 1)]; ctx.globalAlpha = has ? 1 : 0.25; ctx.drawImage(igniSprite(Math.floor(gameTime * 6) % 4, i + 1), 110 + i * 100, H - 80, 28, 32); ctx.globalAlpha = 1; txt(n, 144 + i * 100, H - 70, has ? '#fff' : '#5a4a6a', 16); });
    }
  };
}
function makeSettings() {
  return {
    i: 0,
    update() {
      if (pr('cancel') || pr('menu')) { consume('cancel'); consume('menu'); Snd.sfx('cancel'); Game.pop(this); return; }
      if (nav('up') || nav('down')) { this.i = 1 - this.i; Snd.sfx('cur'); }
      if (pr('ok')) { consume('ok'); if (this.i === 0) { Snd.toggle(); Snd.sfx('ok'); } else { Game.pop(this); Snd.sfx('ok'); } }
    },
    draw() {
      win(16, 16, W - 32, H - 32);
      txt('설정', 40, 32, '#ffb02e', 20);
      txt(`소리: ${Snd.on ? '켜짐' : '꺼짐'}`, 80, 80, this.i === 0 ? '#ffe066' : '#fff', 20);
      txt('돌아가기', 80, 116, this.i === 1 ? '#ffe066' : '#fff', 20);
      cursorArrow(52, 84 + this.i * 36);
      const help = ['조작법', '← → : 이동   ↑ : 대화 · 문 · 조사   ↓+점프 : 발판 내려가기', 'Z : 공격 (불꽃탄) · 결정      X · Space : 점프', 'A S D F : 스킬 (스킬 트리에서 A~F로 배치)', 'Q : 회복 물약   W : 마나 물약   C · Esc : 메뉴', '사다리 앞에서 ↑↓ : 오르내리기', '', '열기: 화염 스킬을 쓰거나 피해를 입으면 차오른다.', '열기가 가득하면 강력한 기술의 연료가 된다.', '모닥불 · 화로 앞에서 ↑ : 회복하고 기록하기'];
      help.forEach((l, i) => txt(l, 60, 176 + i * 26, i === 0 ? '#ffb02e' : '#d8c8e8', 16));
    }
  };
}
// ---------- Shop ----------
function openShop(stock, title = '상점') {
  return new Promise(res => {
    const m = {
      mode: 0, i: 0, j: 0, qty: 1, msg: '',
      sellList() { return [...Object.keys(P.inv).filter(k => P.inv[k] > 0 && ITEMS[k].price), ...Object.keys(P.owned).filter(k => P.owned[k] > 0 && EQUIP[k].price)]; },
      price(id) { return (ITEMS[id] || EQUIP[id]).price; },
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
        win(16, 16, W - 32, H - 32);
        txt(title, 40, 32, '#ffb02e', 20); txt(`${P.gold} G`, W - 40, 32, '#ffd34d', 20, 'right');
        if (this.mode === 0) { ['구입', '판매', '나가기'].forEach((o, i) => txt(o, 80, 80 + i * 36, i === this.i ? '#ffe066' : '#fff', 20)); cursorArrow(52, 84 + this.i * 36); txt(this.msg, 80, 220, '#a8e8a0', 18); return; }
        const L = this.mode === 1 ? stock : this.sellList();
        if (!L.length) { txt('팔 수 있는 물건이 없다.', W / 2, 200, '#a898b8', 20, 'center'); return; }
        const rows = 9, top = Math.max(0, Math.min(this.j - 4, L.length - rows));
        L.slice(top, top + rows).forEach((id, k) => {
          const i = top + k, y = 70 + k * 30, isEq = !!EQUIP[id];
          const have = isEq ? (P.owned[id] || 0) + (Object.values(P.eq).includes(id) ? 1 : 0) : (P.inv[id] || 0);
          txt(itemName(id), 70, y, i === this.j ? '#ffe066' : '#fff', 18);
          txt(`보유 ${have}`, 430, y + 2, '#8a7a9a', 14, 'right');
          txt(`${this.mode === 1 ? this.price(id) : Math.floor(this.price(id) / 2)} G`, W - 50, y, '#ffd34d', 18, 'right');
        });
        cursorArrow(42, 72 + (this.j - top) * 30);
        const id = L[this.j];
        win(28, H - 140, W - 56, 112);
        const d = ITEMS[id] ? ITEMS[id].desc : equipDesc(id) + (EQUIP[id].slot === 'wpn' ? ' (무기)' : EQUIP[id].slot === 'arm' ? ' (방어구)' : ' (장신구)');
        txt(d, 48, H - 124, '#d8c8e8', 16);
        txt(`수량  ◀ ${this.qty} ▶   합계 ${(this.mode === 1 ? this.price(id) : Math.floor(this.price(id) / 2)) * this.qty} G`, 48, H - 96, '#fff', 18);
        txt(this.msg, 48, H - 66, '#a8e8a0', 16);
      }
    };
    Game.push(m);
  });
}
// ---------- Class change ----------
function pickClass() {
  return new Promise(res => {
    const ids = ['inferno', 'phoenix', 'blade'];
    const m = {
      i: 0, pickClass: 1, selT: gameTime,
      update() {
        if (nav('left')) { this.i = (this.i + 2) % 3; this.selT = gameTime; Snd.sfx('cur'); }
        if (nav('right')) { this.i = (this.i + 1) % 3; this.selT = gameTime; Snd.sfx('cur'); }
        if (pr('cancel')) { consume('cancel'); Snd.sfx('cancel'); Game.pop(this); res(null); }
        if (pr('ok')) { consume('ok'); Snd.sfx('ok'); Game.pop(this); res(ids[this.i]); }
      },
      draw() {
        ctx.fillStyle = 'rgba(13,10,20,0.9)'; ctx.fillRect(0, 0, W, H);
        txt('불꽃의 길을 선택하라', W / 2, 12, UI.accent, 24, 'center');
        ids.forEach((id, i) => {
          const c = CLASSES[id], x = 16 + i * 204, y = 52, sel = i === this.i;
          win(x, y, 196, 388, { border: sel ? 'sel' : 'dim' });
          // the picked path acts: crouch → windup → cast → hold → idle, looping every 2.2s; the others stand dimmed
          const k = (gameTime - this.selT) % 2.2;
          const fr = !sel ? 0 : k < 0.12 ? 20 : k < 0.24 ? 25 : k < 0.36 ? 12 : k < 0.62 ? 13 : k < 0.8 ? 14 : Math.floor(gameTime * 4) % 4;
          pxRect(x + 64, y + 120, 68, 4, UI.ink);
          ctx.globalAlpha = sel ? 1 : 0.5; drawHeroSprite({ x: x + 98 - 11, y: y + 120 - 64, w: 22, h: 64, face: 1 }, 0, 0, c.look, { frame: fr }); ctx.globalAlpha = 1;
          if (sel && k >= 0.24 && k < 0.8) { // signature skill, drawn with the in-game pixel renderers
            const hx = x + 98 + 22, hy = y + 120 - 64 + 30, kk = (k - 0.24) / 0.56;
            if (c.branch === 'A') HITDRAW.ball({ t: gameTime }, hx + 8 + kk * 24, hy, kk);
            else if (c.branch === 'B') { pxStar(hx + 6, hy, 10 - Math.floor(kk * 3) * 2, fxCols('holyfire')[kk < 0.5 ? 0 : 2]); pxRect(hx + 12, hy - 2, R2(40 * Math.min(1, kk * 3)), 4, fxCols('holyfire')[1]); }
            else HITDRAW.slash({ dir: 1, big: 0 }, hx + 4, hy, kk);
          }
          txt(c.name, x + 98, y + 136, sel ? UI.accent : UI.text, 24, 'center');
          txt(c.role.replace(/ · /g, '·'), x + 98, y + 168, UI.dim, 20, 'center');
          wrap(c.desc, 168, 20).slice(0, 4).forEach((l, n) => txt(l, x + 14, y + 200 + n * 24, sel ? UI.text : UI.dim, 20));
          Object.keys(SKILLS).filter(q => SKILLS[q].tree === c.branch && SKILLS[q].act).slice(0, 3).forEach((q, n) => { ctx.drawImage(skillIcon(q), x + 14, y + 300 + n * 28, 24, 24); txt(SKILLS[q].name, x + 46, y + 302 + n * 28, sel ? UI.text : UI.dim, 20); });
        });
        txt('←→ 고르기 · Z 정하기 · X 물러서기', W / 2, H - 32, UI.dim, 20, 'center');
      }
    };
    Game.push(m);
  });
}
async function ascension() {
  const c = CLASSES[P.cls];
  if (!P.flags.stolen) { await say('', '오래된 화로다. 지금은 차갑게 식어 있다.'); return; }
  if (c.tier === 0) {
    if (P.lv < 7) { await say('', `화로가 희미하게 깜빡인다… 아직 불꽃이 충분히 자라지 않은 것 같다. (Lv 7 이상 필요 · 현재 Lv ${P.lv})`); return; }
    await say('', '화로에 손을 얹자, 몸 안의 불꽃이 세 갈래로 갈라져 흔들린다.');
    const pick = await pickClass(); if (!pick) return;
    await say('', `「${CLASSES[pick].name}」의 길을 걷겠습니까? (되돌릴 수 없습니다)`);
    if (await choose(['예', '아니오'], { cancel: 1 }) !== 0) return;
    await ascendFx(); changeClass(pick);
    await say('', `${P.name}은(는) ${CLASSES[pick].name}(으)로 전직했다! 스킬 포인트 +2. 새로운 스킬 트리가 열렸다.`);
    return;
  }
  if (c.tier === 1) {
    if (P.lv < 15 || !P.flags.ember2) { await say('', `화로가 따뜻하게 반응한다. 더 큰 불꽃을 품으면 다음 경지에 오를 수 있을 것 같다. (Lv 15 이상, 대지의 불씨 필요 · 현재 Lv ${P.lv})`); return; }
    const nx = CLASSES[c.next];
    await say('', `불꽃이 거세게 일렁인다. 「${nx.name}」(으)로 2차 전직하겠습니까?`);
    if (await choose(['예', '아니오'], { cancel: 1 }) !== 0) return;
    await ascendFx(); changeClass(c.next);
    await say('', `${P.name}은(는) ${nx.name}(으)로 각성했다! 스킬 포인트 +2. 궁극기를 배울 수 있게 되었다.`);
    return;
  }
  await say('', '화로의 불꽃이 당신의 불꽃에 경의를 표하듯 고개를 숙인다.');
}
async function ascendFx() {
  Snd.sfx('quake'); shake(6);
  const [hx, hy] = World.heroPos();
  for (let i = 0; i < 60; i++) { emit(hx + rnd(-20, 20), hy - 4, 6, { ang: -Math.PI / 2, spread: 0.2, smin: 150, smax: 400, lmax: 0.8, size: 10, layer: 1, grav: 0 }); await frame(); }
  Snd.sfx('learn'); flash('#ffffff', 1); Snd.sfx('bigboom');
  await wait(0.6);
}
