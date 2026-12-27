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
  // every theme a map or a scene asks for has a song or a file (four maps were silent until 2026-12-27)
  const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..', 'src'), names = new Set();
  for (const f of fs.readdirSync(dir)) for (const m of fs.readFileSync(path.join(dir, f), 'utf8').matchAll(/\bmusic(?:: |\()'(\w+)'/g)) names.add(m[1]);
  const none = await D(L => L.concat(Object.values(__dbg.MAPS).map(M => typeof M.music === 'function' ? M.music() : M.music)).filter(n => n && !__dbg.hasSong(n)), [...names]);
  console.log((names.size > 10 && !none.length ? 'ok   ' : 'BAD  ') + 'every theme has a song', names.size, [...new Set(none)].join(' '));
  await D(() => __dbg.World.load('starhall')); await t.wait(1500); const sh = await st(); console.log((/mus=mus_shrine/.test(sh) ? 'ok   ' : 'BAD  ') + 'the star hall has music', sh);
};
