// 34차-5 목도리: stand, run, stop, jump, cast — the scarf rope follows one beat late
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1 }); d.World.hero = null; d.World.load('plains', 'L'); });
  await t.wait(1000);
  const sc = () => D(() => { const h = __dbg.World.hero, s = h._scarf; return 'x' + Math.round(h.x) + ' f' + h.face + ' vx' + Math.round(h.vx) + ' busy' + __dbg.World.busy + ' | ' + (s ? s.pts.map(p => Math.round(p.x - __dbg.World.hero.x) + ',' + Math.round(p.y - __dbg.World.hero.y)).join(' ') : 'none'); });
  console.log('stand', await sc()); await t.shot('scarf_stand');
  await t.hold('right', 900); console.log('run', await sc()); await t.shot('scarf_run');
  await t.wait(120); console.log('stop', await sc()); await t.shot('scarf_stop');
  await t.key('jump'); await t.wait(250); console.log('jump', await sc()); await t.shot('scarf_jump');
  await t.wait(800);
  await D(() => __dbg.World.load('temple', 'L')); await t.wait(900); console.log('temple', await sc());
  await D(() => __dbg.World.load('plains', 'L')); await t.wait(900);
  await t.key('atk'); await t.wait(100); console.log('cast', await sc()); await t.shot('scarf_cast');
};
