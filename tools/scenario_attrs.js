// 2026-12-22 no class change + 능력치: every tree open, attributes from skills and weapons, tree damage scaling
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  const r = await D(() => {
    const d = __dbg, P = d.P; P.lv = 12; P.sp = 20; P.flags.stolen = 1;
    const a0 = d.attrs(), s0 = d.stats();
    const out = { a0, title0: d.heroTitle() };
    out.can = ['scorch', 'spirit', 'flameblade', 'spikes'].map(id => id + ':' + d.canLearn(id).ok + (d.canLearn(id).why ? '(' + d.canLearn(id).why + ')' : ''));
    for (const id of ['scorch', 'spirit', 'flameblade', 'spikes', 'flameblade', 'flameblade']) if (d.canLearn(id).ok) d.learnSkill(id);
    out.afterLearn = d.attrs(); out.path = P.path; out.cls = P.cls;
    out.can2 = ['scorch', 'spirit', 'flameblade', 'spikes'].map(id => id + ':' + d.canLearn(id).ok);
    P.eq.wpn = 'sword3'; out.sword = d.attrs(); out.mulC = d.treeMul('C').toFixed(2); out.atk = [s0.atk, d.stats().atk];
    out.title = d.heroTitle();
    return out;
  });
  console.log(JSON.stringify(r));
  await t.key('menu'); await t.wait(300); await t.key('ok'); await t.wait(500); await t.shot('status');
  await t.key('cancel'); await t.wait(300); await t.key('down'); await t.wait(150); await t.key('ok'); await t.wait(500);
  for (let i = 0; i < 3; i++) { await t.key('menu'); await t.wait(250); }
  await t.shot('tree');
};
