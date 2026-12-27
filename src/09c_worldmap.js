// ===================== 세계 지도 + 맵 정보 (사용자 지시: 맵별 정보와 지도) =====================
// 정지 메뉴 「지도」. 간 곳만 노드로 보이고, 안 간 곳 중 이웃한 곳은 ??? 로 보인다(사용자 확인 3번 임시 기본값).
// 상자·몬스터·세이브·연결은 맵 데이터에서 자동으로 센다. 노드 좌표와 권장 Lv만 이 표에 적는다.
const MAP_NODE = { // [x, y] in the 608x248 chart, lv = 권장 Lv (기획팀 잠정치, docs/DEVLOG 21회차 참고)
  village: [56, 176], plains: [152, 176], forest: [248, 176], ashpath: [344, 176], mines1: [344, 232 - 8], mines2: [440, 224], lair: [536, 224],
  trial: [56, 112], snow1: [200, 96], snow2: [296, 96], citadel1: [392, 64], citadel2: [488, 64], throne: [576, 64],
};
const MAP_LV = { village: null, plains: [1, 4], forest: [5, 9], ashpath: [12, 14], mines1: [10, 13], mines2: [13, 17], lair: [32, 36], trial: null,
  snow1: [17, 20], snow2: [20, 23], citadel1: [23, 25], citadel2: [25, 27], throne: [27, 28] }; // 2026-12-18 harder (REQ-DEV-008 C-5)
const NODE_OF = { home: 'village', temple: 'village', inn: 'village', shop: 'village', tomb: 'village', tombice: 'village', windshrine: 'forest', execvault: 'snow2', archive: 'snow2', pilgrim: 'snow2', chaintower: 'snow2', roots: 'citadel2' }; // 실내는 마을 노드에, 전용 맵은 들어가는 땅에 묶는다
let BOSS_AT = () => isKael() ? { mines2: ['k_ifrit'], snow2: ['k_hardun'], throne: ['k_echo'] }
  : { forest: ['treant'], mines2: ['crystal'], lair: ['dragon'], snow2: ['giant'], citadel1: ['kaelG'], citadel2: ['sirin'], throne: ['kael', 'heart'] };
const nodeOf = id => NODE_OF[id] || id;
const mapsOfNode = n => Object.keys(MAPS).filter(id => nodeOf(id) === n);

// ---- tracking: maps seen, monster kinds killed (both live in P, so they save) ----
function markSeen(id) { P.seen = P.seen || {}; P.seen[nodeOf(id)] = 1; }
function nodeSeen(n) {
  const s = P.seen || {};
  if (s[n]) return true;
  // 이 기능 전에 만든 세이브: 스토리 진행으로 지나간 곳을 본 것으로 친다
  const f = P.flags || {}, past = { village: 1, plains: f.stolen, trial: f.trialRuns, forest: f.ember1, mines1: f.ember1 && f.gateMine, mines2: f.ember2, snow1: f.gateSnow, snow2: f.ember3, citadel1: f.ember3 && f.sirinDone, citadel2: f.sirinDone, throne: f.ending };
  return !!past[n];
}
{ const load0 = World.load; World.load = function (id, sp) { const r = load0.call(this, id, sp); if (this.id === id) markSeen(id); return r; }; }
// 처치 기록은 기존 P.kills 카운터(07_action.js killMon)를 그대로 읽는다

// ---- facts read straight from the map data ----
function mapFacts(n) {
  const chests = [], mons = new Set(), links = new Set(); let save = false;
  for (const id of mapsOfNode(n)) {
    const m = MAPS[id], used = new Set(m.rows.join(''));
    for (const ch of used) {
      const L = m.legend && m.legend[ch]; const e = L && (typeof L.e === 'function' ? null : L.e);
      if (m.mons && m.mons[ch]) { let mid = m.mons[ch]; if (typeof mid === 'function') { try { mid = mid(); } catch (er) { mid = null; } } if (mid && ENEMIES[mid] && !ENEMIES[mid].boss && mid !== 'post') mons.add(mid); }
      if (!e) continue;
      if (e.type === 'chest') chests.push(e.id);
      if (e.type === 'save') save = true;
      if ((e.type === 'door' || e.type === 'portal') && e.to && MAPS[e.to[0]] && nodeOf(e.to[0]) !== n) links.add(nodeOf(e.to[0]));
    }
    for (const s of ['left', 'right']) if (m[s] && nodeOf(m[s][0]) !== n) links.add(nodeOf(m[s][0]));
  }
  return { chests, opened: chests.filter(c => P.flags['chest_' + c]).length, mons: [...mons], save, links: [...links].filter(l => MAP_NODE[l]) };
}
function nodeName(n) { return n === 'village' ? MAPS.village.name : MAPS[n] ? MAPS[n].name : n; }

// ---- screen ----
// REQ-ART-009: 지도 노드 아이콘(20px × 7: 마을·들판·숲·동굴·설원·성채·?)과 표시(10px × 5: 상자·연 상자·세이브·보스·현재 위치)
const NODE_ICON = { town: 0, room: 0, plains: 1, forest: 2, ashwood: 2, cave: 3, lair: 3, snow: 4, ice: 5, throne: 5, temple: 5 };
function mapIcon(key, i, cx, cy, back) { // (cx, cy) 가운데에 정수 좌표로 그린다. 그림이 없으면 false
  const im = IMG[key], m = ASSET_MAN[key]; if (!im || !im.width || !m) return false;
  const x = Math.round(cx - m.fw / 2), y = Math.round(cy - m.fh / 2);
  if (back) { ctx.fillStyle = '#342a48'; ctx.fillRect(x - 1, y - 1, m.fw + 2, m.fh + 2); }
  ctx.drawImage(im, i * m.fw, 0, m.fw, m.fh, x, y, m.fw, m.fh); return true;
}
// the foes of a place in one line that always fits: names of those beaten, then how many are still unknown. `only`: a safe town whose foes live in one place under it
function monLine(ids, room, only) {
  if (!ids.length) return '없음'; const got = ids.filter(id => P.kills && P.kills[id]).map(id => ENEMIES[id].name), un = ids.length - got.length, head = only ? `${only}에만 있다 — ` : '';
  for (let n = got.length; n >= 0; n--) { const L = got.slice(0, n); if (n < got.length) L.push(`밖에 ${got.length - n}`); if (un) L.push(un > 1 ? `??? ×${un}` : '???'); const t = head + L.join(' · '); if (txtW(t, 20) <= room || !n) return t; }
}
function makeWorldMap() {
  const all = Object.keys(MAP_NODE);
  const facts = {}; for (const n of all) facts[n] = mapFacts(n);
  const seen = all.filter(nodeSeen);
  // 안 간 곳 중 본 곳과 이어진 곳만 ??? 로 보인다
  const hint = all.filter(n => !seen.includes(n) && seen.some(s => facts[s].links.includes(n) || facts[n].links.includes(s)));
  const here = nodeOf(World.id || 'village');
  const order = seen.slice().sort((a, b) => MAP_NODE[a][0] - MAP_NODE[b][0] || MAP_NODE[a][1] - MAP_NODE[b][1]);
  const OX = 16, OY = 68, CW = W - 32, CH = Math.round(H * 0.52); // chart window (scales with the 1280x720 view)
  const SX = Math.floor((CW - 64) / 608 * 4) / 4, SY = Math.floor((CH - 40) / 248 * 4) / 4, PX = OX + (CW - 608 * SX) / 2, PY = OY + (CH - 248 * SY) / 2;
  const P0 = (n) => [R2(PX + MAP_NODE[n][0] * SX), R2(PY + MAP_NODE[n][1] * SY)];
  return {
    i: Math.max(0, order.indexOf(here)),
    update() {
      if (pr('cancel') || pr('menu') || pr('ok')) { consume('cancel'); consume('menu'); consume('ok'); Snd.sfx('cancel'); Game.pop(this); return; }
      if (nav('left') || nav('up')) { this.i = (this.i + order.length - 1) % order.length; Snd.sfx('cur'); }
      if (nav('right') || nav('down')) { this.i = (this.i + 1) % order.length; Snd.sfx('cur'); }
    },
    draw() {
      ctx.fillStyle = UI.ink; ctx.fillRect(0, 0, W, H); // 뒤 메뉴가 틈으로 비치지 않게 막는다
      win(16, 16, W - 32, 44); txt('세계 지도', 32, 26, UI.accent, 24); txt('←→ 고르기', W - 32, 30, UI.dim, 20, 'right');
      win(OX, OY, CW, CH);
      const sel = order[this.i];
      // links: orthogonal 2 px lines (horizontal first), drawn once per pair
      const drawn = new Set();
      for (const a of seen.concat(hint)) for (const b of facts[a].links) {
        if (!seen.includes(b) && !hint.includes(b)) continue; if (!seen.includes(a) && !seen.includes(b)) continue;
        const k = [a, b].sort().join('|'); if (drawn.has(k)) continue; drawn.add(k);
        const [x1, y1] = P0(a), [x2, y2] = P0(b); ctx.fillStyle = seen.includes(a) && seen.includes(b) ? UI.frame : '#4e4264';
        ctx.fillRect(Math.min(x1, x2), y1 - 1, Math.abs(x2 - x1) + 2, 2); ctx.fillRect(x2 - 1, Math.min(y1, y2), 2, Math.abs(y2 - y1) + 2);
      }
      for (const n of hint) { const [x, y] = P0(n); ctx.fillStyle = UI.ink; ctx.fillRect(x - 10, y - 10, 20, 20); ctx.fillStyle = '#342a48'; ctx.fillRect(x - 8, y - 8, 16, 16); if (!mapIcon('ui_mapnodes', 6, x, y)) txt('?', x, y - 10, '#6e6284', 20, 'center'); }
      for (const n of seen) {
        const [x, y] = P0(n), th = THEMES[MAPS[n === 'village' ? 'village' : n].theme] || THEMES.town;
        if (n === sel) { ctx.fillStyle = UI.accent; ctx.fillRect(x - 16, y - 16, 32, 32); ctx.fillStyle = UI.ink; ctx.fillRect(x - 14, y - 14, 28, 28); }
        ctx.fillStyle = UI.ink; ctx.fillRect(x - 12, y - 12, 24, 24);
        const ic = mapIcon('ui_mapnodes', NODE_ICON[MAPS[n].theme] ?? 0, x, y, true); // REQ-ART-009 지도 아이콘(제미나이)
        if (!ic) { ctx.fillStyle = th.dirt; ctx.fillRect(x - 10, y - 10, 20, 20); ctx.fillStyle = th.top; ctx.fillRect(x - 10, y - 10, 20, 8); ctx.fillStyle = th.topL; ctx.fillRect(x - 10, y - 10, 20, 2); }
        if (n === here) { // 현재 위치: 아이콘이 있으면 위에서 오르내리는 화살표, 없으면 깜빡이는 점
          if (hasImg('ui_mapmarks')) mapIcon('ui_mapmarks', 4, x, y - 22 - (Math.floor(gameTime * 3) % 2) * 2);
          else if (Math.floor(gameTime * 3) % 2) { ctx.fillStyle = UI.ink; ctx.fillRect(x - 6, y - 6, 12, 12); ctx.fillStyle = UI.accent; ctx.fillRect(x - 4, y - 4, 8, 8); }
        }
        { const HN = huntNow(); if (HN && HN.id === n) { ctx.fillStyle = UI.ink; ctx.fillRect(x - 24, y - 24, 14, 14); ctx.fillStyle = '#c63a34'; ctx.fillRect(x - 22, y - 22, 10, 10); ctx.fillStyle = '#ef6a3a'; ctx.fillRect(x - 22, y - 22, 6, 4); } } // the red nail: today's hunting ground (11zyf)
        if (bookPinAt(n)) bookNail(x - 32, y - 6); // the gold nail: what was marked in Tom's book (11zyk)
        const f = facts[n], bx = x + 14; let by = y + 14;
        const bossLeft = (BOSS_AT()[n] || []).some(b => ENEMIES[b] && !(P.kills && P.kills[b]));
        if (hasImg('ui_mapmarks')) { // 오른쪽 아래: 남은 상자, 왼쪽 아래: 세이브, 오른쪽 위: 아직 못 잡은 보스
          if (f.chests.length && f.opened < f.chests.length) mapIcon('ui_mapmarks', 0, bx + 3, by + 3);
          if (f.save) mapIcon('ui_mapmarks', 2, x - 17, by + 3);
          if (bossLeft) mapIcon('ui_mapmarks', 3, bx + 3, y - 17);
        } else {
          if (f.chests.length && f.opened < f.chests.length) { ctx.fillStyle = UI.ink; ctx.fillRect(bx - 2, by - 2, 12, 10); ctx.fillStyle = '#c8843a'; ctx.fillRect(bx, by, 8, 6); ctx.fillStyle = '#ffe070'; ctx.fillRect(bx + 3, by + 2, 2, 2); }
          if (f.save) { ctx.fillStyle = UI.ink; ctx.fillRect(x - 22, by - 2, 10, 10); ctx.fillStyle = '#ef6a3a'; ctx.fillRect(x - 20, by + 2, 6, 4); ctx.fillStyle = '#ffe070'; ctx.fillRect(x - 18, by, 2, 4); }
        }
      }
      // info panel for the picked node
      win(16, OY + CH + 8, W - 32, H - (OY + CH + 8) - 16);
      if (!sel) return;
      const f = facts[sel], lv = MAP_LV[sel], bx = 32; let y = OY + CH + 20;
      txt(nodeName(sel), bx, y, UI.accent, 24); { const HN = huntNow(), a = []; if (HN && HN.id === sel) a.push(`오늘의 사냥터 (남은 수 ${HN.left})`); if (P.sweep && P.sweep[sel] > 1) a.push(`한꺼번에: ${ONEGO[sel][0]} ×${P.sweep[sel]}`); if (fstAt(sel)) a.push('떨어진 별'); /* 11zyzz7 */ if (bookPinAt(sel)) a.push(`수첩: ${bookPinAt(sel)}`); if (a.length) txt(a.join(' · '), W / 2 - (a.length > 1 ? 160 : 0), y + 2, HN && HN.id === sel ? UI.accent : UI.text, 20); } txt(lv ? `권장 Lv ${lv[0]}–${lv[1]}` : MAPS[sel === 'village' ? 'village' : sel].safe ? '안전 지대' : '', W - 32, y + 2, UI.text, 20, 'right'); y += 34;
      const monTxt = monLine(f.mons, W - 48 - (bx + 80), !lv && sel === 'village' ? MAPS.tomb.name : '');
      txt('몬스터', bx, y, UI.dim, 20); txt(monTxt, bx + 80, y, UI.text, 20); y += 26;
      const boss = (BOSS_AT()[sel] || []).filter(b => ENEMIES[b]);
      txt('상자', bx, y, UI.dim, 20); txt(f.chests.length ? `${f.opened} / ${f.chests.length}` : '없음', bx + 80, y, f.chests.length && f.opened === f.chests.length ? UI.dim : UI.text, 20);
      txt('세이브', bx + 200, y, UI.dim, 20); txt(f.save ? '있음' : '없음', bx + 280, y, UI.text, 20);
      if (boss.length) { txt('보스', bx + 380, y, UI.dim, 20); txt(boss.map(b => (P.kills && P.kills[b]) ? ENEMIES[b].name : '???').join(' · '), bx + 440, y, UI.text, 20); }
      y += 26;
      txt('연결', bx, y, UI.dim, 20); txt(f.links.map(l => nodeSeen(l) ? nodeName(l) : '???').join(' · ') || '없음', bx + 80, y, UI.text, 20);
    }
  };
}
