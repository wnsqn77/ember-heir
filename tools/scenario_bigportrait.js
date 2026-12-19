// big dialog portraits (Rian / Kael)
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); d.World.hero = null; d.World.load('plains', 'L'); });
  await t.wait(800);
  await D(() => { const d = __dbg; d.ui.say(d.P.name, '이 불씨는 내가 지킨다. 누구에게도 꺼뜨리게 두지 않아.'); });
  await t.wait(900); await t.shot('por_rian');
  await t.key('ok'); await t.wait(100); await t.key('ok'); await t.wait(300);
  await D(() => { __dbg.ui.say('카엘', '불은 언젠가 꺼진다, 화로지기. 얼음만이 남지.'); });
  await t.wait(900); await t.shot('por_kael');
  await t.key('ok'); await t.wait(100); await t.key('ok'); await t.wait(300);
  await D(() => { __dbg.ui.say('엘다', '둘 다 조심해. 서리 교단이 움직이고 있어.'); });
  await t.wait(600); await t.shot('por_none');
};
