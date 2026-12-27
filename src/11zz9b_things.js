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
    hipotion: [G, 0], megapotion: [G, 2], hiether: [G, 1], antidote: [G, 4], warp: [G, 14], frostshard: [A, 28], gem_fire: [N, 8], gem_ice: [N, 9], rune_hwa: [N, 29], rune_hoe: [N, 29], rune_myeong: [N, 29] };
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
