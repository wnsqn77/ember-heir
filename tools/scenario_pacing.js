// EXP curve + path gate (all base skills first)
module.exports = async (t) => {
  const D = f => t.ev(f);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); d.World.hero = null; d.World.load('plains', 'L'); });
  await t.wait(600);
  console.log('curve', await D(() => { let c = 0, o = []; for (let l = 1; l < 26; l++) { c += __dbg.expNext ? __dbg.expNext(l) : 0; if ([4, 10, 15, 20, 25].includes(l + 1)) o.push((l + 1) + ':' + c); } return o.join(' '); }));
  console.log('gate', JSON.stringify(await D(() => { const d = __dbg; d.P.lv = 12; d.P.sp = 50; d.P.skills = { firebolt: 2 };
    const a = d.canLearn('scorch').why;
    const base = ['mana', 'ignite', 'focus', 'fireball', 'flamewall', 'absorb', 'flarecut', 'blink', 'heatwave', 'updraft', 'cinder', 'tether', 'kindling'];
    const p = base.slice(0, 12).map(i => i + ':' + (d.canLearn(i).ok ? 'ok' : d.canLearn(i).why));
    for (const i of base.slice(0, 12)) d.P.skills[i] = 1; const b = d.canLearn('scorch').why; d.P.skills.kindling = 1; const c = d.canLearn('scorch'); return [a, p.filter(x => !x.endsWith('ok')), b, c.ok || c.why]; })));
  await D(() => { const d = __dbg; d.P.skills = { firebolt: 2, mana: 1 }; d.Game.push(d.ui.makeSkillTree()); }); await t.wait(300);
  await D(() => { const d = __dbg; const s = d.Game.stack[d.Game.stack.length - 1]; if (s.tab !== undefined) s.tab = 1; }); await t.key('right'); await t.wait(300); await t.shot('pace_tree');
  await D(() => { __dbg.Game.stack.pop(); });
};
