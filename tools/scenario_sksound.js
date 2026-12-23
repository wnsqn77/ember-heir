// REQ-MUS-013~015: twelve skills play their own sound; Stoneknee has its song, and a warm one after the hearth.
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a), ok = (n, c, x) => console.log(c ? 'ok  ' : 'BAD ', n, x === undefined ? '' : JSON.stringify(x));
  await t.wait(900); await D(() => localStorage.clear()); await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => {
    const d = __dbg, P = d.P; Object.assign(P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, stoneQ: 1, stoneVil: 1 }); P.lv = 40; Object.assign(P.base, { hp: 9000, mp: 9000 }); P.hp = P.mp = 9000;
    const W = d.World; W.hero = null; W.load('plains', 'L'); W.mons.length = 0; W.hero.inv = 999;
    window.__heard = []; const f = __audio.sfx; __audio.sfx = function (n, g) { const r = f.call(this, n, g); __heard.push(n + (r ? '' : '!')); return r; };
  });
  await t.key('left', 60); await t.wait(200);
  const ids = ['flarecut', 'heatwave', 'blink', 'cinder', 'tether', 'spirit', 'golem', 'storm', 'meteor', 'breath', 'magma', 'spikes'];
  for (const id of ids) {
    const r = await D(id => { const h = __dbg.World.hero, S = __dbg.SKILLS || SKILLS; __heard.length = 0; h.castT = 0; h.dash = h.roll = null; S[id].cast(3); return __heard.slice(); }, id);
    ok(id + ' has its own sound', r.filter(n => n === 'sfx_sk_' + id).length === 1 && !r.some(n => /!$/.test(n)) && r.length <= 2, r);
    await t.wait(60);
  }
  const mus = async warm => { await D(w => { const d = __dbg, W = d.World; if (w) d.P.flags.stoneHearth = 1; else delete d.P.flags.stoneHearth; const id = Object.keys(d.MAPS || MAPS).find(k => (d.MAPS || MAPS)[k].name === '돌무릎 마을'); W.hero = null; W.load(id, 'L'); W.mons.length = 0; }, warm); await t.wait(1100); return D(() => [__audio.musName, +__audio.mus.volume.toFixed(2)]); };
  const a = await mus(0), b = await mus(1);
  ok('Stoneknee cold song', a[0] === 'mus_stoneknee', a); ok('Stoneknee warm song', b[0] === 'mus_stoneknee_warm', b);
};
