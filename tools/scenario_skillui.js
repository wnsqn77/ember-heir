// Skill bar UI: clockwise cooldown + seconds, ready flash, MP shortage (red + shake), hover tooltip, pause-menu tooltip.
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500); await D(() => localStorage.clear());
  await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1 }); d.P.lv = 30; d.P.cls = 'pyrelord'; d.P.skills = { firebolt: 5, fireball: 3, flamewall: 2, scorch: 3, meteor: 2, sunfall: 1 }; d.P.keys = ['fireball', 'scorch', 'meteor', 'sunfall']; d.World.hero = null; d.World.load('plains', 'L'); });
  await t.wait(600);
  await D(() => { const d = __dbg; d.World.mons = []; d.P.mp = 200; d.World.hero.heat = 40; });
  await t.key('s3', 40); await t.wait(1500); await t.shot('cooldown');            // meteor on cooldown (8s): sweep + seconds; sunfall short of heat (red)
  await D(() => { __dbg.P.mp = 0; }); await t.key('s1', 40); await t.wait(60); await t.shot('deny_mp');   // no MP: red wash + shake + red frame
  await D(() => { const d = __dbg; d.P.mp = 200; d.World.hero.heat = 100; d.World.hero.cd.meteor = 0.05; }); await t.wait(90); await t.shot('ready_flash'); // meteor ready flash; sunfall blinking (ready ult)
  const box = await t.p.locator('canvas#cv').boundingBox();
  const sx = box.width / 640, sy = box.height / 480;
  await t.p.mouse.move(box.x + (640 - 12 - 224 + 4 + 40 + 18) * sx, box.y + (480 - 48 + 18) * sy); await t.wait(120); await t.shot('hover_tip');
  await t.p.mouse.move(box.x + 10, box.y + 10);
  await D(() => __dbg.openMenu()); await t.wait(250); await t.key('right'); await t.wait(150); await t.shot('pause_tip');
  await t.key('right'); await t.key('right'); await t.wait(150); await t.shot('pause_tip_ult');
};
