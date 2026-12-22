// 46차-5 땅에 붙은 사람들: every visible NPC stands with its feet on the top of a solid/platform tile
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  const maps = ['village', 'inn', 'temple', 'shop', 'home', 'plains', 'forest', 'snow1', 'snow2', 'frostvale', 'stoneknee'];
  let bad = [], n = 0;
  for (const map of maps) {
    const r = await D((map) => {
      const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, ember1: 1, ember2: 1, ember3: 1, stoneQ: 1, escortDone: 1, bfolkDone: 1, bkinQ: 2 });
      if (!d.MAPS[map]) return { n: 0, bad: [] };
      d.World.hero = null; d.World.load(map, 'L'); const W = d.World, out = [];
      let k = 0;
      for (const e of W.ents) {
        if (e.type !== 'npc' || !W.vis(e) || e.hidden || e.fly || e.cat) continue; k++;
        const tx = Math.floor(e.x / 32), ty = Math.round(e.y / 32), below = W.tileAt(tx, ty), above = W.tileAt(tx, ty - 1);
        const ok = Math.abs(e.y - ty * 32) <= 1 && below && below !== '.' && below !== ' ';
        if (!ok) out.push(`${map}:${e.id}@${tx},${(e.y / 32).toFixed(2)} below=${below} above=${above}`);
      }
      return { n: k, bad: out };
    }, map);
    n += r.n; bad = bad.concat(r.bad);
    await t.wait(150);
  }
  await D(() => { const d = __dbg; d.World.hero = null; d.World.load('village', 'L'); d.World.hero.x = 40 * 32; });
  await t.wait(800); await t.shot('village_shadows');
  console.log('npcs checked', n, 'off the ground', bad.length);
  for (const b of bad) console.log(' -', b);
};
