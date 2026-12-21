// Gemini music/sfx files: theme music picks a file, crossfades on map change, falls back to code songs; sfx files load
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1 }); d.World.hero = null; d.World.load('village', 'R'); });
  await t.wait(1500);
  const st = () => D(() => { const A = window.__audio; return `mus=${A.musName} vol=${A.mus ? A.mus.volume.toFixed(2) : '-'} bad=${Object.keys(A.bad).join('|') || 'none'} cur=${__dbg.World.m.music}`; });
  console.log('village', await st());
  await D(() => __dbg.World.load('plains', 'L')); await t.wait(1500); console.log('plains', await st());
  await D(() => __dbg.World.load('snow1', 'L')); await t.wait(1500); console.log('snow', await st());
  await D(() => __dbg.World.load('temple', 'L')); await t.wait(1500); console.log('temple', await st());
  // sfx: a fire cast and a level up use files
  await D(() => __dbg.World.load('plains', 'L')); await t.wait(900);
  await t.key('atk'); await t.wait(300);
  console.log('sfx', await D(() => { const A = window.__audio; return Object.keys(A.base).sort().join(',') + ' | bad ' + (Object.keys(A.bad).join(',') || 'none'); }));
  console.log('ready', await D(() => { const A = window.__audio; return Object.entries(A.base).map(([k, a]) => k + ':' + a.readyState).join(' '); }));
};
