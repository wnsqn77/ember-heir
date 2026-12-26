// ===================== 「땅을 밟지 않는 길」 (2026-12-26, IDEAS 128차-4) =====================
// The rangers' training way in the forest: three gaps without a bottom, too wide for any leap, with sacks hung over them. Leap, strike the sack, roll: the vault (11zyzt) carries him over it, in reach of the next. Two sacks, three at different heights, five of which some swing.
// He leaves every sack level with the next one, facing on. A fall ends in a net: he is back at the last firm footing, unhurt. Sacks cannot be broken and give nothing. At the end 「숲지기의 발끈」: he hangs in the air a little longer after a vault.
// New flags only: syTip, chests chest_sy1, chest_sy2.
const SKW = { map: 'sackway', floor: 16, net: 7, w: 30, h: 52, rope: 2, swing: 40, S: [[17.5, 0], [23, 0], [39.5, 0], [45, -0.8], [50.5, 0.2], [66.5, 0], [72, -0.7], [77.5, 0, 1], [83, -0.6, 1], [88.5, 0]] }; // tile, how much lower (tiles), swings
ENEMIES.sack = { name: '매달린 자루', sp: { key: 'town_barrel', fps: 1, ds: 2 }, art: 'slime', pal: 'slime', ai: 'walk', hp: 9999999, atk: 0, def: 0, spd: 0, exp: 0, gold: 0, fire: 1, drop: [], aggro: 0 }; HORDE_NO.sack = 1;
PROP.forest_gate = PROP.gale_gate; // its own picture (REQ-ART-128) is put on in 11zz9
EQUIP.woodlace = { slot: 'acc', name: '숲지기의 발끈', spd: 6, price: 0, uniq: ['뛰어넘고 나면 조금 더 오래 떠 있는다'] };
MAPS.sackway = {
  name: '땅을 밟지 않는 길', theme: 'forest', bg: 'forest', music: 'field', lv: [6, 10], noSwarm: 1, noDecor: 1, vaultAir: 1,
  rows: level(110, 26, A => {
    const g = SKW.floor; A.fill(0, 0, 109, 1, '#'); for (const [a, b] of [[0, 13], [27, 35], [54, 62], [92, 109]]) A.ground(a, b, g);
    A.put(4, g - 1, 'D'); A.put(8, g - 1, '!'); A.put(32, g - 1, '?'); A.put(59, g - 1, 'C'); A.put(99, g - 1, 'E'); A.put(104, g - 1, 'U');
  }),
  mons: {}, props: [['glamp', 11, 15], ['glamp', 34, 15], ['glamp', 61, 15], ['glamp', 95, 15]],
  legend: { 'D': DOOR('forest', 'sackIn', { sp: 'D', prop: 'forest_gate' }), 'U': DOOR('forest', 'sackIn', { sp: 'U', prop: 'forest_gate' }), 'C': CHEST('sy1', 'gold', 400), 'E': CHEST('sy2', 'woodlace'),
    '!': SIGN('「뛰어올라 자루를 맞히고, 맞는 순간 굴러라. 자루를 넘으면 다음 자루가 코앞이다. 밑에는 그물이 있다. 열둘을 세기 전에 끝까지 가면 너도 숲지기다. — 숲지기」'), '?': SIGN('「넘고 나면 바로 다음 자루를 쏴라. 서두르지 말고 자루가 눈앞에 왔을 때. 땅을 밟기 전에는 같은 자루를 두 번 못 넘는다. — 숲지기」') },
  onEnter: async () => { if (!P.flags.syTip) { P.flags.syTip = 1; P.flags.vltTip = 9; toast('자루를 공중에서 맞히고 바로 구르자', UI.accent); } },
};
MAP_DIFF.sackway = MAP_DIFF.forest; NODE_OF.sackway = 'forest'; BIGP_OFF.push('sackway'); HORDE_OFF.push('sackway');
MAPS.forest.legend['⒤'] = { e: { type: 'door', to: ['sackway', 'D'], sp: 'sackIn', prop: 'forest_gate', r: 40 } }; patchCell('forest', 132, 13, '⒤');
OUTING.sack = { name: '땅을 밟지 않는 길', on: ['forest'], hint: '속삭임 숲의 돌 물그릇 옆에 숲지기들이 쓰던 문이 있다. 맞히고 넘고, 맞히고 넘고.', done: () => P.flags.chest_sy2, door: 'sackway' }; outIds.splice(outIds.indexOf('mill') + 1, 0, 'sack');
const skwHere = () => World.id === SKW.map && World.m && World.hero, skwY = d => SKW.floor * TS - 160 + d * TS; // top of a sack: before his chest at the top of a leap, and where a vault leaves him
{
  const ld = World.load; World.load = function () { const r = ld.apply(this, arguments); if (skwHere()) SKW.S.forEach(([x, d, sw], i) => { const m = spawnMon('sack', x * TS, 10 * TS, { respawn: false }); m.elite = null; m.spawnT = 0; m.packed = 1; m.w = SKW.w; m.h = SKW.h; m.sk = { i, x: x * TS - SKW.w / 2, y: skwY(d), a: 0, v: 0, sw: sw || 0 }; m.x = m.sk.x; m.y = m.sk.y; }); return r; };
  const mu = monUpdate; monUpdate = function (m, dt) {
    if (m.id !== 'sack' || !m.sk) return mu.apply(this, arguments); const r = mu.apply(this, arguments), k = m.sk; m.hp = m.max; m.alive = true; m.jug = null; m.stun = 0; m.burn = null; m.frz = 0; m.vx = m.vy = 0; m.angry = 0; m.onGround = false;
    k.v += (-k.a * 26 - k.v * 1.6) * dt; k.a += k.v * dt; const x0 = m.x; m.x = k.x + k.a * 30 + (k.sw ? Math.sin(gameTime * 1.2 + k.i * 1.7) * SKW.swing : 0); m.y = k.y + Math.abs(k.a) * 4; m.dx = m.x - x0; return r;
  };
  const dg = dmgMon; dmgMon = function (m, o) { const r = dg.apply(this, arguments); if (m && m.sk && r > 0) { m.sk.v += (Math.sign(m.x + m.w / 2 - (o.x ?? heroCX())) || 1) * 1.6; emit(m.x + m.w / 2, m.y + m.h / 2, 5, { cols: ['#e6c48e', '#bf9058'], smin: 40, smax: 130, grav: 300, size: 4, lmax: 0.5, layer: 1 }); } return r; };
  const hu = heroUpdate; heroUpdate = function (h, dt) {
    const r = hu.apply(this, arguments); if (h !== World.hero || !skwHere() || World.busy || h.dead) return r; const R = h.roll, m = R && R.over;
    if (m && m.sk) { // over a sack he always comes out level with the one that comes next: else every vault would throw him higher or lower than the last
      if (R.sk0 == null) { R.sk0 = h.y; R.skT = 0; const nx = World.mons.filter(q => q.sk && (q.sk.x - m.sk.x) * Math.sign(m.x + m.w / 2 - heroCX() || 1) > 0 && Math.abs(q.sk.x - m.sk.x) < 8 * TS).sort((a, b) => Math.abs(a.sk.x - m.sk.x) - Math.abs(b.sk.x - m.sk.x))[0] || m; R.skE = nx.sk.y - 12; } R.skT += dt; h.castT = 0; for (const q in h.cd) if (SKILLS[q] && SKILLS[q].basic) h.cd[q] = 0; /* ready to strike when he comes out */ const k = Math.min(1, R.skT / R.dur), end = R.skE, up = Math.max(16, (R.sk0 + end) / 2 - (m.sk.y - 72)); h.y = lerp(R.sk0, end, k) - 4 * k * (1 - k) * up; h.vy = 0;
    }
    if (h.y > (SKW.floor + SKW.net) * TS) { h.x = h.safe[0]; h.y = h.safe[1] - 4; h.vx = h.vy = 0; h.roll = null; h.slam = null; h.vlt = null; h.kb = 0; h.castT = 0; h.inv = 0; Snd.sfx('land'); SKW.falls = (SKW.falls || 0) + 1; emit(heroCX(), h.y + h.h, 10, { cols: ['#e6c48e', '#bf9058', '#94663e'], ang: -Math.PI / 2, spread: 1.2, smin: 40, smax: 160, grav: 400, size: 5, lmax: 0.5, layer: 1 }); }
    return r;
  };
  const dm = drawMon; drawMon = function (m, cx, cy) {
    if (!m.sk) return dm.apply(this, arguments); const X = R2(m.x + m.w / 2 - cx), Y = R2(m.y - cy), top = SKW.rope * TS - cy, tx = R2(m.sk.x + m.w / 2 - cx), N = 16; if (X < -80 || X > W + 80) return;
    for (let i = 0; i < N; i++) { const k = i / N, x = R2(lerp(tx, X, k * k)), y = R2(lerp(top, Y + 4, k)), y1 = R2(lerp(top, Y + 4, (i + 1) / N)); pxRect(x - 2, y, 4, y1 - y, i % 2 ? '#94663e' : '#6e4630'); }
    if (IMG.hang_sack) { let c = animFrame('hang_sack', m.hurtT > 0 ? 1 : 0, null); if (m.hurtT > 0.08) c = whiteOf(c); const f = m.hurtT > 0 && (m.hitDir || 1) > 0; ctx.save(); ctx.translate(X, Y - 4); if (f) ctx.scale(-1, 1); ctx.drawImage(c, -30, 0, 60, 60); ctx.restore(); return; }
    const hot = m.hurtT > 0, A = hot ? '#fffaf0' : '#bf9058', B = hot ? '#fffaf0' : '#94663e', C = hot ? '#fffaf0' : '#e6c48e', D = '#2a1a18'; // a tied neck, a full belly, a patch and a painted ring to aim at
    const o = [[8, 0, 6], [12, 6, 4], [8, 10, 4], [14, 14, 4], [18, 18, 6], [20, 24, 18], [18, 42, 6], [14, 48, 6]]; // half width, down, height
    for (const [w, y, q] of o) pxRect(X - w, Y + y, w * 2, q, D); for (const [w, y, q] of o) if (w > 8 || y < 10) { const i = w - 2; pxRect(X - i, Y + y + (y ? 0 : 2), i * 2, q - (y === 48 ? 2 : y ? 0 : 2), y === 6 ? '#c63a34' : A); if (y > 12) { pxRect(X - i, Y + y, 6, q - (y === 48 ? 2 : 0), C); pxRect(X + i - 6, Y + y, 6, q - (y === 48 ? 2 : 0), B); } }
    if (!hot) { pxRect(X - 6, Y + 24, 12, 2, '#c63a34'); pxRect(X - 6, Y + 36, 12, 2, '#c63a34'); pxRect(X - 8, Y + 26, 2, 10, '#c63a34'); pxRect(X + 6, Y + 26, 2, 10, '#c63a34'); pxRect(X - 2, Y + 29, 4, 4, '#c63a34'); }
  };
  const dh = drawHits; drawHits = function (cx, cy, back) { // the nets
    if (back && skwHere()) for (const [a, b] of [[14, 26], [36, 53], [63, 91]]) { const y = R2((SKW.floor + 4.5) * TS - cy); for (let x = a * TS; x < (b + 1) * TS; x += 16) { const X = R2(x - cx); if (X < -20 || X > W) continue; const u = (x / TS - a) / (b + 1 - a), s = R2(Math.sin(u * Math.PI) * 26), up = (x / 16) % 2; if (IMG.rope_net) { ctx.drawImage(IMG.rope_net, (x / 16 % 4) * 8, 0, 8, IMG.rope_net.height, X, y + s, 16, IMG.rope_net.height * 2); continue; } pxRect(X, y + s, 16, 2, '#bf9058'); pxRect(X, y + s + 14, 16, 2, '#6e4630'); pxRect(X + (up ? 0 : 6), y + s + 2, 2, 12, '#94663e'); } }
    return dh.apply(this, arguments);
  };
}
window.tSack = { S: SKW, all: () => World.mons.filter(m => m.sk) }; // tests only
