// how long each boss of part 2 lasts against a plain player who dodges a little and shoots (not a pass or fail test). ONLY=r1winter,r4gate picks some
const L = [[1, 'r1vale', 'r1winter', 48, 30, 54, 16], [2, 'r2plain', 'r2chief', 142, 131, 155, 17], [3, 'r3haven', 'r3eater', 31, 19, 43, 11], [4, 'r4white', 'r4gate', 119, 103, 125, 12], [5, 'r5hall', 'r5chief', 120, 106, 129, 14], [6, 'r6deep', 'r6arten', 141, 126, 147, 25], [7, 'r7white', 'r7mask2', 118, 103, 125, 12], [8, 'r8bridge', 'r8captain', 36, 17, 41, 13], [9, 'r9top', 'r9heart', 38, 18, 42, 14], [10, 'r9top', 'r10mor', 38, 18, 42, 14], [10, 'r9top', 'r10mor2', 38, 18, 42, 14]];
module.exports = async t => {
  const K = require('./rian2_kit.js')(t), D = K.D; await t.wait(500);
  for (const [n, map, id, x, a, b, y] of L) {
    if (process.env.ONLY && !process.env.ONLY.split(',').includes(id)) continue;
    await D(() => localStorage.clear()); await D(([n, map]) => { __r2.to(n); const W = __dbg.World, f = __dbg.P.flags; f['r' + n + 'on'] = 1; delete f.duoOff; f.duoSwap = 1; W.hero = null; W.load(map, 'L'); __dbg.P.map = map; W.mons.length = 0; W.ents = W.ents.filter(e => e.type !== 'trig'); window.__k1.build = () => { }; }, [n, map]); await t.wait(500); await K.put((a + 8.5) * 32, y * 32);
    await D(([id, x, a, b]) => { __dbg.runScript(() => __dbg.battle([id], { x: x * 32, arena: [a * 32, b * 32], music: 'boss' })); }, [id, x, a, b]); await t.wait(1500);
    await D(() => { window.__sw = setInterval(() => { const P = __dbg.P; if (P.duo && !__r2.RD.lock) { __dbg.pressKey('duo'); setTimeout(() => __dbg.releaseKey('duo'), 60); } }, 4000); }); console.log(id, JSON.stringify(await K.fair(+process.env.SECS || 55))); await D(() => clearInterval(window.__sw)); await K.kill(); await t.wait(300);
  }
};
