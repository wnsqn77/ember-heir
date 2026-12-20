// big dialog portraits (Rian / Kael + REQ-ART-012 Elda, Bram, Sirin, Igni)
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
  await t.wait(900); await t.shot('por_elda');
  for (const [who, line, k] of [['문지기 브람', '문은 내가 지킨다.', 'bram'], ['시린', '불은 결국 꺼진다.', 'sirin'], ['이그니', '리안, 앞에 뭔가 있어!', 'igni'], ['그레타 할머니', '수프 먹고 가거라.', 'none']]) {
    await t.key('ok'); await t.wait(100); await t.key('ok'); await t.wait(300);
    await D(([w, l]) => { __dbg.ui.say(w, l); }, [who, line]);
    await t.wait(900); await t.shot('por_' + k);
  }
};
