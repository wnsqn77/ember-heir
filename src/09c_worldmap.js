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
// where each place stands on the chart (screen px), the short name under it and its land. A place without a row falls back to MAP_NODE
const MAP_AT = {
  trial: [116, 268, '불씨의 시련'], village: [116, 374, '하르벤'], plains: [292, 374, '엠버 평원'], forest: [468, 374, '속삭임 숲'], ashpath: [644, 374, '그을린 길'],
  stoneknee: [900, 374, '돌무릎'], forge1: [468, 462, '용광로'], mines1: [644, 462, '광산 상층'], mines2: [820, 462, '광산 심층'], lair: [996, 462, '고룡 둥지'],
  frostvale: [292, 160, '서리골'], frost1: [468, 160, '얼어붙은 서리골'], snow1: [292, 268, '피난민 야영지'], snow2: [468, 268, '서리의 사당'],
  citadel1: [820, 214, '성채 외성'], citadel2: [996, 214, '성채 내성'], throne: [1164, 214, '서리의 왕좌'],
};
const MAP_LAND = [['하르벤과 숲', 28, 326, 1100, 90, '#1c3024', ['village', 'plains', 'forest', 'ashpath', 'stoneknee']], ['땅 밑', 380, 422, 868, 82, '#2a1a18', ['forge1', 'mines1', 'mines2', 'lair']],
  ['북쪽 설원', 204, 112, 440, 208, '#121c38', ['frostvale', 'frost1', 'snow1', 'snow2']], ['얼음 성채', 732, 128, 516, 136, '#1e1830', ['citadel1', 'citadel2', 'throne']]];
const MAP_WAY = { 'mines1|plains': [[292, 374], [292, 419], [628, 419], [628, 462]] }; // a link that would run through other places goes round them
const shortName = id => { const n = MAPS[id] ? MAPS[id].name : id; return MAP_AT[id] ? MAP_AT[id][2] : n.includes(' · ') && n.split(' · ')[1].length > 2 ? n.split(' · ')[1] : n; };
const SHOPS = { village: '한스 잡화점 · 대장장이 베른', forest: '베니의 노점', snow1: '오토의 북방 상점' };
// a task's place, read from its own words: [words, place]; the first one named counts, a list with dots names them all
const PLACE_WORD = [[/얼음 성채 외성|성채 외성|지하 감옥|성채 결계/, 'citadel1'], [/내성|심장의 뿌리 굴/, 'citadel2'], [/왕좌/, 'throne'], [/돌무릎|온천굴/, 'stoneknee'], [/용광로|무너진 갱/, 'forge1'], [/광산 상층|제3 갱도|두레박/, 'mines1'], [/광산 깊은|광산 · 심층|심층|잿불 광산|광산|해골 광부/, 'mines2'],
  [/야영지|피난민/, 'snow1'], [/서리 사당|서리의 사당|사당|기록관|순례길|다섯 사슬|얼음 정령/, 'snow2'], [/서리골 옛 마을|옛 마을|토르븐|브란/, 'frostvale'], [/「서리골」|서리골 광장|수호자 거리|서리골의 등불/, 'frost1'], [/그을린 오솔길/, 'ashpath'], [/엠버 평원|평원|들개/, 'plains'], [/속삭임 숲|바람의 사당|숲|나무꾼/, 'forest'],
  [/보랏빛 화로/, 'trial'], [/하르벤|마을|사원|그레타|엘다|톰|한스|베른|미나|보리에게|묘|여관/, 'village']];
function questPlaces(q) {
  if (!q || q[2]) return []; if (q[0] === '주 임무') { const g = goalMaps(); if (g.length) return [...new Set(g.map(nodeOf))]; }
  let s = String(q[1] || ''); const L = []; for (const [re, n] of PLACE_WORD) { let m; while ((m = re.exec(s))) { L.push([m.index, n]); s = s.slice(0, m.index) + '#'.repeat(m[0].length) + s.slice(m.index + m[0].length); } }
  L.sort((a, b) => a[0] - b[0]); const N = [...new Set(L.map(l => l[1]))].filter(n => MAP_NODE[n]); return /·/.test(s.split('(')[0] + (s.split('):')[1] || '')) ? N : N.slice(0, 1);
}
function mapGoalNodes() { const g = goalMaps(); if (g.length) return [...new Set(g.map(nodeOf))]; return isKael() ? questPlaces(questList()[0]) : []; }
function makeWorldMap(pick) {
  const all = Object.keys(MAP_NODE);
  const facts = {}; for (const n of all) facts[n] = mapFacts(n);
  const seen = all.filter(nodeSeen);
  // 안 간 곳 중 본 곳과 이어진 곳만 ??? 로 보인다
  const hint = all.filter(n => !seen.includes(n) && seen.some(s => facts[s].links.includes(n) || facts[n].links.includes(s)));
  const here = nodeOf(World.id || 'village'), order = seen.concat(hint);
  const OX = 16, OY = 68, CW = W - 32, CH = 440, at = n => MAP_AT[n] || [60 + MAP_NODE[n][0] * 1.9, 120 + MAP_NODE[n][1] * 1.5];
  const goals = mapGoalNodes(), legs = [], r = goals.length && !isKael() ? goalRoute(goalMaps()) : null; // the way there, place by place
  if (r) { let a = here; for (const [m] of r) { const b = nodeOf(m); if (b !== a) legs.push([a, b].sort().join('|')); a = b; } }
  const tasks = {}; questList().forEach(q => { if (!q[2]) for (const n of questPlaces(q)) (tasks[n] = tasks[n] || []).push(q); });
  const linked = (a, b) => facts[a].links.includes(b) || facts[b].links.includes(a);
  const inside = n => mapsOfNode(n).filter(id => id === n || mxGet(id));
  const line = (a, b, col, wd) => { // straight when they share a row or a column, otherwise along the first place's row and down the gap between
    const [x1, y1] = at(a), [x2, y2] = at(b), W8 = MAP_WAY[[a, b].sort().join('|')], seg = (x, y, X, Y) => { ctx.fillStyle = col; ctx.fillRect(R2(Math.min(x, X)) - wd / 2, R2(Math.min(y, Y)) - wd / 2, R2(Math.abs(X - x)) + wd, R2(Math.abs(Y - y)) + wd); };
    if (W8) W8.forEach((p, i) => i && seg(...W8[i - 1], ...p)); else if (x1 === x2 || y1 === y2) seg(x1, y1, x2, y2); else { const L = x1 < x2 ? [x1, y1, x2, y2] : [x2, y2, x1, y1], mx = L[0] + 88; seg(L[0], L[1], mx, L[1]); seg(mx, L[1], mx, L[3]); seg(mx, L[3], L[2], L[3]); }
  };
  return {
    opaque: true, worldMap: 1, order, facts, tasks, goals,
    i: Math.max(0, order.indexOf(pick && order.includes(pick) ? pick : here)),
    move(dx, dy) { // to the nearest place that way
      const [x, y] = at(order[this.i]); let best = -1, bd = 1e9;
      order.forEach((n, i) => { if (i === this.i) return; const [a, b] = at(n), u = (a - x) * dx + (b - y) * dy, v = Math.abs((a - x) * dy) + Math.abs((b - y) * dx); if (u <= 4 || v > u * 2.5) return; const s = u + v * 2 - (linked(n, order[this.i]) ? 40 : 0); if (s < bd) { bd = s; best = i; } });
      if (best >= 0) { this.i = best; Snd.sfx('cur'); }
    },
    zoom() { const n = order[this.i]; if (hint.includes(n)) { Snd.sfx('bad'); return; } const L = inside(n); if (!L.length) { Snd.sfx('bad'); return; } Snd.sfx('ok'); Game.push(makeAreaMap(L, n === here && L.includes(World.id) ? World.id : n)); },
    update() {
      if (pr('cancel') || pr('menu') || pr('map')) { consume('cancel'); consume('menu'); consume('map'); Snd.sfx('cancel'); Game.pop(this); return; }
      if (pr('ok')) { consume('ok'); this.zoom(); return; }
      for (const [d, x, y] of [['left', -1, 0], ['right', 1, 0], ['up', 0, -1], ['down', 0, 1]]) if (nav(d)) { this.move(x, y); break; }
    },
    draw() {
      menuBack(this); const sel = order[this.i];
      headBar('세계 지도', [['←↑↓→', '고르기'], ['ok', '안쪽 지도'], ['cancel', '닫기']]);
      win(OX, OY, CW, CH);
      for (const [nm, x, y, w, h, c, L] of MAP_LAND) { // the lands: known ones filled, the rest only a dark plate
        const k = L.some(n => order.includes(n)); ctx.fillStyle = k ? '#342a48' : '#1e1830'; ctx.fillRect(x, y, w, h); ctx.fillStyle = k ? c : UI.ink; ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
        if (k) nm === '얼음 성채' ? txt(nm, x + 10, y + 6, UI.dim, 20) : txt(nm, x + w - 12, nm === '북쪽 설원' ? y + 6 : y + h / 2 - 10, UI.dim, 20, 'right'); else txt('아직 모르는 땅', x + w / 2, y + h / 2 - 10, '#4e4264', 20, 'center');
      }
      const drawn = new Set(); // links: once per pair, the way to go last and bright
      for (const lit of [0, 1]) for (const a of order) for (const b of facts[a].links) {
        if (!order.includes(b) || (!seen.includes(a) && !seen.includes(b))) continue; const k = [a, b].sort().join('|'), way = legs.includes(k); if (way !== !!lit || drawn.has(k)) continue; drawn.add(k);
        line(a, b, UI.ink, way ? 8 : 6); line(a, b, way ? (Math.floor(gameTime * 3) % 2 ? UI.accent : '#bf9058') : seen.includes(a) && seen.includes(b) ? '#6e6284' : '#4e4264', way ? 4 : 2);
      }
      const HN = huntNow();
      order.forEach((n, i) => {
        const [x, y] = at(n), un = hint.includes(n), on = i === this.i, f = facts[n], X = R2(x), Y = R2(y) - 12;
        ctx.fillStyle = UI.ink; ctx.fillRect(X - 24, Y - 24, 48, 48); ctx.fillStyle = on ? UI.accent : un ? '#342a48' : '#6e6284'; ctx.fillRect(X - 22, Y - 22, 44, 44); ctx.fillStyle = on ? '#4e4264' : '#342a48'; ctx.fillRect(X - 20, Y - 20, 40, 40);
        const im = IMG.ui_mapnodes, ic = un ? 6 : NODE_ICON[MAPS[n].theme] ?? 0; if (im && im.width) ctx.drawImage(im, ic * 20, 0, 20, 20, X - 20, Y - 20, 40, 40); else txt(un ? '?' : shortName(n)[0], X, Y - 12, UI.text, 24, 'center');
        const nm = un ? '???' : shortName(n), tw = R2(txtW(nm, 20)); ctx.fillStyle = on ? '#342a48' : UI.ink; ctx.fillRect(X - tw / 2 - 6, Y + 26, tw + 12, 22); txt(nm, X, Y + 28, on || n === here ? UI.accent : un ? '#6e6284' : UI.text, 20, 'center');
        if (!un) { // left: fire to rest at. right: a boss still alive, chests left; far right: things to do
          if (f.save) mark2(2, X - 38, Y + 12); if ((BOSS_AT()[n] || []).some(b => ENEMIES[b] && !(P.kills && P.kills[b]))) mark2(3, X + 38, Y - 12); if (f.opened < f.chests.length) mark2(0, X + 38, Y + 12);
          if (SHOPS[n]) shopMark(X - 38, Y - 12);
          if (HN && HN.id === n) { ctx.fillStyle = UI.ink; ctx.fillRect(X - 67, Y - 20, 14, 14); ctx.fillStyle = '#c63a34'; ctx.fillRect(X - 65, Y - 18, 10, 10); ctx.fillStyle = '#ef6a3a'; ctx.fillRect(X - 65, Y - 18, 6, 4); } // the red nail: today's hunting ground (11zyf)
          if (bookPinAt(n)) bookNail(X - 84, Y - 20); // the gold nail: what was marked in Tom's book (11zyk)
        }
        const q = tasks[n]; if (q && !un) { const s = '!' + (q.length > 1 ? q.length : ''), w2 = R2(txtW(s, 20)) + 8; ctx.fillStyle = UI.ink; ctx.fillRect(X + 52, Y - 14, w2, 24); txt(s, X + 56, Y - 12, '#ffe070', 20); }
        tapZone(X - 44, Y - 26, 88, 78, () => { if (this.i === i) this.zoom(); else { this.i = i; Snd.sfx('cur'); } });
      });
      order.forEach(n => { const [x, y] = at(n), Y = R2(y) - 38, g = goals.includes(n); if (g) goalFlag(x + (n === here ? 14 : 0), Y); if (n === here) hereArrow(x - (g ? 12 : 0), Y); });
      [[() => hereArrow(44, 450), '나'], [() => goalFlag(44, 482), '갈 곳'], [() => mark2(2, 126, 438), '기록'], [() => mark2(0, 126, 470), '상자'], [() => mark2(3, 204, 438), '보스'], [() => txt('!', 200, 460, '#ffe070', 20), '할 일'], [() => shopMark(292, 438), '가게']].forEach(([f, t], i) => { f(); txt(t, [60, 142, 220, 308][i >> 1], 428 + (i & 1) * 32, UI.dim, 20); });
      this.info(sel);
    },
    info(sel) {
      const y0 = OY + CH + 8, h = H - y0 - 16; win(16, y0, W - 32, h); if (!sel) return; const f = facts[sel], un = hint.includes(sel), x = 36, x2 = 660; let y = y0 + 16;
      if (un) { txt('???', x, y, UI.accent, 24); txt('아직 가 보지 않은 곳이다.', x, y + 38, UI.text, 20); const from = seen.filter(s => linked(s, sel)); txt(`${from.map(shortName).join(' · ')}에서 길이 이어진다.`, x, y + 66, UI.dim, 20); if (goals.includes(sel)) txt('다음에 갈 곳', x, y + 94, UI.accent, 20); return; }
      const lv = MAP_LV[sel], nm = nodeName(sel); txt(nm, x, y, UI.accent, 24); let tx = x + txtW(nm, 24) + 16; if (sel === here) { txt('지금 여기', tx, y + 3, '#8cae52', 20); tx += 92; }
      const s = lv ? `권장 Lv ${lv[0]}–${lv[1]}` : MAPS[sel].safe ? '안전한 곳' : ''; txt(s, x2 - 40, y + 3, lv && P.lv < lv[0] ? '#ef6a3a' : UI.dim, 20, 'right'); y += 33;
      const row = (k, v, col = UI.text) => { txt(k, x, y, UI.dim, 20); txt(cutTo(v, x2 - 40 - x - 72), x + 72, y, col, 20); y += 25; };
      row('적', monLine(f.mons, x2 - 40 - x - 72, !lv && sel === 'village' ? MAPS.tomb.name : ''));
      const boss = (BOSS_AT()[sel] || []).filter(b => ENEMIES[b]); row('보스', boss.length ? boss.map(b => (P.kills && P.kills[b]) ? `${ENEMIES[b].name} (쓰러뜨림)` : '아직 못 쓰러뜨린 것이 있다').filter((t, i, a) => a.indexOf(t) === i).join(' · ') : '없음', boss.some(b => !(P.kills && P.kills[b])) ? '#ef6a3a' : UI.dim);
      const c = f.chests.length, all0 = c && f.opened === c; txt('상자', x, y, UI.dim, 20); txt(c ? `${f.opened} / ${c}${all0 ? ' 모두 열었다' : ''}` : '없음', x + 72, y, all0 ? '#8cae52' : c ? UI.text : UI.dim, 20); txt('기록', x + 290, y, UI.dim, 20); txt(f.save ? '할 수 있다' : '할 곳 없음', x + 340, y, f.save ? UI.text : UI.dim, 20); y += 25;
      row('가게', SHOPS[sel] || '없음', SHOPS[sel] ? UI.text : UI.dim);
      const L = mapsOfNode(sel).filter(id => id !== sel), kn = L.filter(id => mxGet(id)); row('안쪽', L.length ? kn.map(shortName).concat(L.length > kn.length ? [`안 가 본 곳 ${L.length - kn.length}`] : []).join(' · ') : '없음', L.length ? UI.text : UI.dim);
      // right: what there is to do here
      ctx.fillStyle = '#342a48'; ctx.fillRect(x2 - 20, y0 + 16, 2, h - 32); let Y = y0 + 16; const a = [], room = W - 40 - x2;
      if (HN0() === sel) a.push(['오늘의 사냥터', `남은 수 ${huntNow().left}`]); if (P.sweep && P.sweep[sel] > 1) a.push(['한꺼번에', `${ONEGO[sel][0]} ×${P.sweep[sel]}`]); if (fstAt(sel)) a.push(['떨어진 별', '어딘가에 있다']); if (bookPinAt(sel)) a.push(['톰의 수첩', bookPinAt(sel)]);
      const q = tasks[sel] || []; txt(q.length + a.length ? `여기서 할 일 ${q.length + a.length}` : '여기서 할 일은 없다', x2, Y, q.length + a.length ? '#ffe070' : UI.dim, 20); Y += 30;
      const rows = q.map(e => [e[0], e[1]]).concat(a), max = Math.max(1, Math.floor((y0 + h - 12 - Y) / 26)); rows.slice(0, rows.length > max ? max - 1 : max).forEach(([t, d]) => { const w = R2(txtW(t, 20)); txt(t, x2, Y, UI.accent, 20); txt(cutTo(d, room - w - 14), x2 + w + 14, Y, UI.text, 20); Y += 26; }); if (rows.length > max) txt(`그 밖에 ${rows.length - max + 1}가지 (일지에서 본다)`, x2, Y, UI.dim, 20);
    }
  };
}
const shopMark = (x, y) => { ctx.fillStyle = UI.ink; ctx.fillRect(x - 12, y - 12, 24, 24); const im = IMG.ui_item_icons; if (im && im.width) ctx.drawImage(im, 120, 0, 12, 12, x - 12, y - 12, 24, 24); };
const HN0 = () => { const h = huntNow(); return h && h.id; };
window.tMap = () => { const m = makeWorldMap(); return { order: m.order, links: Object.fromEntries(m.order.map(n => [n, m.facts[n].links])), goals: m.goals, tasks: Object.fromEntries(Object.entries(m.tasks).map(([k, v]) => [k, v.map(q => q[0])])) }; }; // tests only
