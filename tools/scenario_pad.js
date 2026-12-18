// Gamepad: a fake standard-mapping pad drives the title and the hero.
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a);
  await t.wait(500);
  await D(() => { const B = () => Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })); window.__pad = { connected: true, buttons: B(), axes: [0, 0, 0, 0] }; navigator.getGamepads = () => [window.__pad]; });
  const press = async (b, ms = 80) => { await D(b => { __pad.buttons[b].pressed = true; }, b); await t.wait(ms); await D(b => { __pad.buttons[b].pressed = false; }, b); await t.wait(80); };
  await press(0); await t.wait(300); await t.shot('pad_title_menu');
  const held = await D(() => { __pad.axes[0] = 1; return 0; }); await t.wait(100);
  console.log('axisRight held', await D(() => __dbg.Input.held.right)); await D(() => { __pad.axes[0] = 0; }); await t.wait(100);
  console.log('axis released', await D(() => !__dbg.Input.held.right));
  await press(13); await t.wait(100); await t.shot('pad_title_down');
};
