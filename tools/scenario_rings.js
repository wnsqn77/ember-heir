// IDEAS 28차-1 「세 고리 장벽」: first touch shows all three locks; sigil any time; archive -> Frostvale order kept.
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  const okN = async (n) => { for (let i = 0; i < n; i++) { await t.key('ok'); await t.wait(150); } };
  const touch = async (n) => { await D(() => { __dbg.runScript(() => __dbg.MAPS.snow2.legend.G.e.locked()); }); await okN(n); };
  const st = (tag) => D((tag) => { const d = __dbg, f = d.P.flags; const vault = d.World.ents.find(o => o.to && o.to[0] === 'execvault');
    return tag + ' ' + JSON.stringify({ seen: f.barrierSeen, aQ: f.archiveQ, eQ: f.execQ, fQ: f.frostQ, gate: f.gateCit, busy: d.World.busy, vault: !!(vault && (!vault.cond || vault.cond())), q: d.questList().filter(x => x[0] === '주 임무' || x[0] === '세 고리 장벽').map(x => x[1]) }); }, tag);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, tombDone: 1, mainSeal: 1, gateMine: 1, ember2: 1, havenRaid: 1, confess: 1, beacon1: 1, beacon2: 1, beacon3: 1, beaconQ: 1, gateSnow: 1, ember3: 1, kaelRival: 1 }); d.World.hero = null; d.World.load('snow2', 'L'); });
  await t.wait(800);
  await touch(24); await t.shot('rings_scene'); console.log(await st('first'));
  await touch(4); await D(() => { const d = __dbg; d.World.hero = null; d.World.load('snow2', 'L'); }); await t.wait(600); console.log(await st('again'));
  await D(() => { __dbg.P.flags.archiveDone = 1; }); console.log(await st('archived'));
  await touch(16); console.log(await st('frostScene'));
  await D(() => { __dbg.P.flags.frostDone = 1; }); await touch(4); console.log(await st('frostDone'));
  await D(() => { __dbg.P.flags.citSigil = 1; }); await touch(12); await t.wait(1500); console.log(await st('allDone'));
};
