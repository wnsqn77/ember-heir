// REQ-ART-134, 150, 151, 152, 165: every person who has a picture of their own, in their real place: facing both ways, walking, talking (FOLK_ONLY=word tests a part; pictures land in the output folder)
module.exports = async t => {
  const K = require('./kael_kit.js')(t), D = (f, a) => t.ev(f, a), ok = (n, c, x) => console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x)), path = require('path'), out = process.argv[2], only = process.env.FOLK_ONLY || '';
  const PLACES = [ // story, chapter, map, [id, picture]
    ['k', 1, 'kv1', [['k1dad', 'father'], ['k1mom', 'mother'], ['k1noa', 'noah'], ['k1old', 'singer']]], ['k', 2, 'kv2', [['k2dad', 'father'], ['k2mom', 'mother'], ['k2res2', 'noah'], ['k2res3', 'singer']]], ['k', 2, 'kv3', [['k2girl', 'snowgirl']]],
    ['k', 3, null, [['k3tom', 'kidtom']]], ['k', 3, 'kv1', [['k2kid', 'vkid']]], ['k', 10, null, [['k10pri', 'prisoner']]],
    ['r', 1, 'r1vale', [['r1smith', 'smithback'], ['r1kid', 'kid2']]], ['r', 2, 'r2plain', [['r2nMil', 'millelder'], ['r2nShe', 'shepherd'], ['r2nFer', 'peddler']]], ['r', 5, 'r5city', [['r5a1', 'citywoman'], ['r5a2', 'lampseller'], ['r5a3', 'citykid'], ['r5a4', 'lampgranny'], ['r5nA', 'inspector'], ['r5nB', 'palace'], ['r5nC', 'inspector']]],
    ['r', 7, 'r7white', [['r7n1', 'springkid']]], ['r', 10, 'r10temple', [['r10wife', 'midwife']]],
    ['m', 0, null, [['valeHana', 'hana'], ['valeBran', 'bran'], ['valeToby', 'toby'], ['skbath', 'bathkeeper'], ['skold', 'stoneelder'], ['elder', 'refelder'], ['kid', 'vkid'], ['traveler', 'refelder']]],
  ];
  const snap = async (name, x, y) => { const u = await D(([x, y]) => { const c = document.getElementById('cv'), q = c.width / 1280, w = 460, h = 260, o = document.createElement('canvas'); o.width = w; o.height = h; const X = Math.max(0, Math.min(1280 - w, x - w / 2)), Y = Math.max(0, Math.min(720 - h, y - h + 45)); o.getContext('2d').drawImage(c, X * q, Y * q, w * q, h * q, 0, 0, w, h); return o.toDataURL(); }, [x, y]); require('fs').writeFileSync(path.join(out, name + '.png'), Buffer.from(u.split(',')[1], 'base64')); };
  let was = '';
  for (const [story, n, map, list] of PLACES) for (const [id, pic] of list) {
    if (only && !(id + pic + story + n).includes(only)) continue;
    if (was !== story + n) { await t.wait(300); await D(([s, n]) => { localStorage.clear(); localStorage.setItem('ember_heir_clear', '1'); localStorage.setItem('ember_heir_kael1_clear', '1'); if (s === 'k') __k1.to(n); else if (s === 'r') __r2.to(n); }, [story, n]); if (story === 'm') { await t.p.reload(); await t.p.waitForFunction(() => window.__dbg && window.__dbg.Game.stack.length > 0); await D(() => localStorage.clear()); await t.wait(600); await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400); } else { await t.wait(1200); await K.go(); } was = story + n; }
    const at = await D(async ([id, map]) => { const d = __dbg, W = d.World, M = map || Object.keys(d.MAPS).find(k => Object.values(d.MAPS[k].legend || {}).some(l => l.e && l.e.id === id)); if (!M) return null; window.__T = (window.__T || 0) + 1; d.Game.stack = [d.WorldMode]; W.busy = 0; W.hero = null; W.load(M); d.Game.stack = [d.WorldMode]; W.busy = 1; __dbg.FX.fade = 0; const e = W.ents.find(o => o.id === id); if (!e) return { map: M }; e.cond = null; W.mons = []; window.__e = e; e.noLook = 1; e.wander = 0; e.vx = 0; const h = W.hero; h.x = e.x - 90; h.y = e.y - h.h; h.face = 1; h.inv = 99; h.vx = h.vy = 0; return { map: M, look: e.look }; }, [id, map]);
    if (!at || !at.look) { ok('found ' + id, false, at); continue; }
    const pose = async (face, vx, name) => { await D(([f, v]) => { const W = __dbg.World, e = __e, h = W.hero; W.busy = 1; __dbg.Game.stack = [__dbg.WorldMode]; e.face = f; e.vx = v; h.x = e.x - f * 0 - 95; h.y = e.y - h.h; h.vx = h.vy = 0; h.face = 1; W.cam.x = W.camTarget().x; W.cam.y = W.camTarget().y; }, [face, vx]); await t.wait(vx ? 330 : 220); const p = await D(() => [__e.x * CAMZ.z + CAMZ.ox, __e.y * CAMZ.z + CAMZ.oy, __e.look]); await snap(name, p[0], p[1]); return p; };
    const p = await pose(1, 0, `${id}_1right`); await pose(-1, 0, `${id}_2left`); await pose(1, 60, `${id}_3walk`); await pose(-1, 60, `${id}_4walkleft`);
    ok(`${id} has the picture ${pic}`, p[2] === 'fk_' + pic || (pic === 'refelder' && p[2] === 'refugee'), [at.map, p.map(v => typeof v === 'number' ? Math.round(v) : v)]);
  }
  await D(() => { __dbg.World.busy = 0; });
};
