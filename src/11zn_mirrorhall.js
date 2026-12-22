// ===================== 「거울 얼음 방」 (IDEAS 57차-4): bounce a firebolt off slanted mirror ice to reach the frozen lamps =====================
// Three rooms off the cells under the inner citadel, on their own map. Shoot a mirror and the fire turns a right angle; light the lamp
// it cannot reach straight, and the ice door melts. In the third room two cranks turn the mirrors overhead. No enemies, no timer, no loss.
// Every turn gives the fire its full reach back, so only the path matters. Blades have no bolt: a cut on a mirror sends a flame off it.
// Rian only, off the main road. New flags only: mirSeen, mir1, mir2, mir3 (rooms done) and the two chest ids.
const MIR = {
  list: [], fl: 16,
  // k '/' : right -> up, up -> right.  '\\' : up -> left, right -> down
  at: [[10, 14, '/'], [27, 14, '/'], [27, 6, '\\'], [36, 14, '/'], [36, 5, '\\'], [44, 5, '/']],
  lamp: [[10, 5], [19, 6], [44, 9]], gate: [15, 31, 48], roomX: [[0, 15], [16, 31], [32, 48]],
};
defProp('mir_slash', 16, 16, R => { for (let i = 0; i < 16; i++) { const y = 15 - i; R(i, Math.max(0, y - 3), 1, Math.min(7, 16 - Math.max(0, y - 3)), '#0d0a14'); } for (let i = 1; i < 15; i++) { const y = 15 - i; R(i, Math.max(1, y - 2), 1, Math.min(5, 15 - Math.max(1, y - 2)), '#4a7eb6'); R(i, Math.max(1, y - 1), 1, 3, '#82b6e2'); R(i, y, 1, 1, i % 5 === 2 ? '#fffaf0' : '#c4e8ff'); } }, { scale: 2 });
defProp('mir_back', 16, 16, R => { for (let i = 0; i < 16; i++) R(i, Math.max(0, i - 3), 1, Math.min(7, 16 - Math.max(0, i - 3)), '#0d0a14'); for (let i = 1; i < 15; i++) { R(i, Math.max(1, i - 2), 1, Math.min(5, 15 - Math.max(1, i - 2)), '#4a7eb6'); R(i, Math.max(1, i - 1), 1, 3, '#82b6e2'); R(i, i, 1, 1, i % 5 === 2 ? '#fffaf0' : '#c4e8ff'); } }, { scale: 2 });
defProp('mir_crank', 14, 18, R => { R(3, 14, 8, 4, '#4e4264'); R(3, 14, 8, 1, '#9a90aa'); R(6, 5, 2, 9, '#6e6284'); R(2, 1, 10, 10, '#0d0a14'); R(3, 2, 8, 8, '#4a7eb6'); R(5, 4, 4, 4, '#0d0a14'); R(3, 2, 8, 1, '#c4e8ff'); R(10, 5, 4, 2, '#d4cede'); R(12, 3, 2, 3, '#d4cede'); }, { scale: 2 });
const mirLamp = (R, lit) => { // a lantern in a block of ice / burning
  R(4, 0, 6, 2, '#6e6284'); R(2, 2, 10, 2, '#4e4264'); R(2, 14, 10, 2, '#4e4264'); R(3, 4, 8, 10, '#0d0a14');
  if (lit) { R(4, 5, 6, 8, '#8e2230'); R(5, 6, 4, 7, '#ef6a3a'); R(5, 8, 4, 5, '#ffa630'); R(6, 9, 2, 4, '#ffe070'); }
  else { R(1, 3, 12, 12, '#4a7eb6'); R(2, 4, 10, 10, '#82b6e2'); R(5, 6, 4, 7, '#4a7eb6'); R(3, 5, 1, 6, '#c4e8ff'); R(10, 9, 1, 3, '#c4e8ff'); }
};
defProp('mir_lamp0', 14, 16, R => mirLamp(R, 0), { scale: 2 }); defProp('mir_lamp1', 14, 16, R => mirLamp(R, 1), { scale: 2 });

// the back wall: one tile wide, floor to ceiling; every fourth column is a pillar
const mirWall = pil => R => {
  R(0, 0, 16, 208, '#1e1830');
  for (let y = 0, i = 0; y < 208; y += 13, i++) { R(0, y, 16, 1, '#121c38'); R(i % 2 ? 4 : 12, y, 1, 13, '#121c38'); if ((i * 5 + pil) % 4 === 1) R(i % 2 ? 6 : 1, y + 3, 5, 1, '#342a48'); }
  if (pil) { R(3, 0, 10, 208, '#121c38'); R(4, 0, 8, 208, '#2e5284'); R(4, 0, 2, 208, '#4a7eb6'); R(9, 0, 3, 208, '#1e1830'); for (const y of [0, 100, 200]) { R(2, y, 12, 6, '#121c38'); R(3, y + 1, 10, 4, '#4a7eb6'); } }
};
defProp('mir_wall0', 16, 208, mirWall(0), { scale: 2 }); defProp('mir_wall1', 16, 208, mirWall(1), { scale: 2 });
window.MIR = MIR; // test hook

MAPS.mirrorhall = {
  name: '거울 얼음 방', theme: 'ice', bg: 'citadel', music: 'citadel', dark: 0.25, darkCol: '4,8,24', noDecor: 1,
  rows: level(58, 20, A => {
    A.fill(0, 0, 57, 2, '#'); A.ground(0, 57, 16); A.fill(0, 0, 0, 19, '#'); A.fill(57, 0, 57, 19, '#');
    for (const x of MIR.gate) { A.fill(x, 3, x, 12, '#'); A.fill(x, 13, x, 15, 'I'); }
    A.fill(42, 7, 42, 10, '#'); A.fill(43, 10, 45, 10, '#'); A.fill(46, 7, 46, 10, '#'); // the pocket that hides the last lamp from below
    A.on(2, 'D'); A.on(4, '!'); A.on(34, 'a'); A.on(39, 'b'); A.on(51, 'C'); A.on(53, 'G'); A.on(55, 'X');
  }),
  props: [...Array.from({ length: 56 }, (_, i) => i + 1).map(x => [[1, 14, 16, 23, 30, 32, 40, 47, 49, 56].includes(x) ? 'mir_wall1' : 'mir_wall0', x, 15]), ['brazier', 6, 15], ['brazier', 18, 15], ['brazier', 33, 15], ['brazier', 49, 15]],
  legend: {
    'D': DOOR('citadel2', 'mirIn', { prop: 'gate' }), 'X': DOOR('citadel2', 'mirIn', { sp: 'X', prop: 'gate' }),
    '!': SIGN('「얼음 거울에 불을 쏘면 옆으로 꺾인다. 등불을 켜면 문이 녹는다.」'),
    'a': { e: { type: 'obj', id: 'mirA', prop: 'mir_crank', r: 30, talk: async () => mirTurn(4) } },
    'b': { e: { type: 'obj', id: 'mirB', prop: 'mir_crank', r: 30, talk: async () => mirTurn(5) } },
    'C': CHEST('mirBox', 'hiether', 2), 'G': CHEST('mirGold', 'gold', 400),
  },
  onEnter: async () => { if (!P.flags.mirSeen) { P.flags.mirSeen = 1; toast('거울에 불을 쏴서 등불을 켜자', UI.accent); } },
};
MAP_DIFF.mirrorhall = MAP_DIFF.citadel2; NODE_OF.mirrorhall = 'citadel2';
placeObj('citadel2', 34, 21, 'ⓜ', { type: 'door', to: ['mirrorhall', 'D'], sp: 'mirIn', prop: 'gate', r: 44, cond: () => !isKael() });

function mirGate(i, quiet) { // the ice door of room i melts
  const x = MIR.gate[i]; for (let y = 13; y <= 15; y++) { World.grid[y][x] = '.'; if (!quiet) emit(x * TS + 16, y * TS + 16, 10, { cols: ['#c4e8ff', '#82b6e2', '#fffaf0'], smin: 30, smax: 130, size: 5, grav: 500, lmax: 0.6, layer: 1 }); }
}
function mirTurn(n) {
  const m = MIR.list[n]; m.k = m.k === '/' ? '\\' : '/'; m.glow = gameTime; Snd.sfx('door');
  emit(m.x, m.y, 8, { cols: ['#c4e8ff', '#fffaf0'], smin: 20, smax: 90, size: 4, lmax: 0.4, layer: 1 });
}
function mirBounce(o, m) {
  const [vx, vy] = [o.vx, o.vy], sp = Math.max(420, Math.hypot(vx, vy)), l = Math.hypot(vx, vy) || 1;
  if (m.k === '/') { o.vx = -vy / l * sp; o.vy = -vx / l * sp; } else { o.vx = vy / l * sp; o.vy = vx / l * sp; }
  if (Math.abs(o.vx) < Math.abs(o.vy)) o.vx = 0; else o.vy = 0; // a clean right angle, whatever the slant it came in at
  o.x = m.x; o.y = m.y; o.t = 0; o.grav = 0; o.homing = 0; o.mirN = (o.mirN || 0) + 1; m.glow = gameTime;
  if (o.mirN > 12) { endHit(o); return; } // two mirrors facing each other
  Snd.sfx('ok'); fxMark('glint', m.x, m.y, 0.2, { id: 'icebolt', r: 14, diag: 1 });
  emit(m.x, m.y, 8, { cols: ['#fffaf0', '#c4e8ff', '#ffa630'], smin: 40, smax: 150, size: 4, lmax: 0.3, layer: 1 });
}
const mirFlies = o => !o.dead && o.el === 'fire' && (Math.abs(o.vx) > 100 || Math.abs(o.vy) > 100) && (o.draw === 'bolt' || o.draw === 'ball' || o.wall);
{
  const ld = World.load;
  World.load = function () {
    const r = ld.apply(this, arguments);
    if (this.id === 'mirrorhall') { MIR.list = MIR.at.map(([x, y, k]) => ({ x: x * TS + 16, y: y * TS + 16, k, glow: -9 })); for (let i = 0; i < 3; i++) if (P.flags['mir' + (i + 1)]) mirGate(i, 1); }
    return r;
  };
  const hu = hitsUpdate;
  hitsUpdate = function (dt) {
    if (World.id !== 'mirrorhall') return hu(dt);
    const pre = World.hits.map(o => [o, o.x, o.y]);
    hu(dt);
    for (const [o, px, py] of pre) {
      if (o.dead) continue;
      if (mirFlies(o)) for (const m of MIR.list) {
        const hor = Math.abs(o.vx) >= Math.abs(o.vy), a = hor ? px - m.x : py - m.y, b = hor ? o.x - m.x : o.y - m.y;
        if (a !== 0 && a * b <= 0 && Math.abs(hor ? o.y - m.y : o.x - m.x) < 18) { mirBounce(o, m); break; }
      } else if (o.kind === 'hyb' && o.el === 'fire' && !o.mirCut) for (const m of MIR.list) if (ov(cbox(o), { x: m.x - 14, y: m.y - 14, w: 28, h: 28 })) {
        o.mirCut = 1; const n = addHit({ x: m.x, y: m.y, w: 18, h: 14, vx: (o.dir || World.hero.face) * 560, vy: 0, life: 0.72, pw: 0.5, el: 'fire', wall: 1, heat: 0, draw: 'bolt', light: 50 }); mirBounce(n, m); break;
      }
      if (o.dead || o.el !== 'fire') continue;
      for (let i = 0; i < 3; i++) if (!P.flags['mir' + (i + 1)]) {
        const [lx, ly] = MIR.lamp[i]; if (!ov(cbox(o), { x: lx * TS + 2, y: ly * TS, w: 28, h: 32 })) continue;
        P.flags['mir' + (i + 1)] = 1; if (o.wall) endHit(o); Snd.sfx('fire'); Snd.sfx('item'); shake(3); mirGate(i);
        emit(lx * TS + 16, ly * TS + 16, 20, { cols: FIRE, smin: 40, smax: 180, size: 5, lmax: 0.6, layer: 1 }); toast(i < 2 ? '얼음문이 녹았다' : '마지막 얼음문이 녹았다', UI.accent);
      }
    }
  };
  const da = drawAllies;
  drawAllies = function (cx, cy) {
    if (World.id === 'mirrorhall') {
      MIR.list.forEach((m, i) => {
        const x = R2(m.x - cx), y = R2(m.y - cy);
        if (y + cy > (MIR.fl - 2) * TS) { ctx.fillStyle = UI.ink; ctx.fillRect(x - 4, y + 10, 8, 38); ctx.fillStyle = '#4e4264'; ctx.fillRect(x - 2, y + 10, 4, 38); } // a stand
        else { ctx.fillStyle = '#4e4264'; for (let k = 3 * TS - R2(cy); k < y - 12; k += 8) ctx.fillRect(x - 1, k, 2, 5); } // a chain from the ceiling
        drawProp(m.k === '/' ? 'mir_slash' : 'mir_back', m.x, m.y + 16, cx, cy);
        if (gameTime - m.glow < 0.25) { ctx.fillStyle = '#fffaf0'; ctx.fillRect(x - 18, y - 2, 6, 4); ctx.fillRect(x + 12, y - 2, 6, 4); ctx.fillRect(x - 2, y - 18, 4, 6); ctx.fillRect(x - 2, y + 12, 4, 6); }
      });
      MIR.lamp.forEach(([lx, ly], i) => { if (i < 2) { ctx.fillStyle = '#4e4264'; for (let k = 3 * TS - R2(cy); k < ly * TS - R2(cy) - 2; k += 8) ctx.fillRect(lx * TS + 15 - R2(cx), k, 2, 5); } drawProp(P.flags['mir' + (i + 1)] ? 'mir_lamp1' : 'mir_lamp0', lx * TS + 16, (ly + 1) * TS, cx, cy); });
    }
    da(cx, cy);
  };
}
