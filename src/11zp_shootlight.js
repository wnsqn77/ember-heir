// ===================== 「쏘면 켜지는 화로」 (IDEAS 60차-1): any fire hit lights a lamp, the way resin already burns =====================
// Festival braziers (village), the wind shrine's lanterns, the three old beacons. ↑ still works and keeps its lines. A shot gives only a
// short toast; the third of a set still plays its scene. Before its time a lamp only smokes. New flag only: sltTip.
const SLT = {
  village: { re: /^proB\d$/, name: '축제 화로', n: () => proBrazN(), open: () => proNeeded(), dy: 26, light: 120,
    last: async () => { P.flags.proBraz = 1; gainExpW(8); await say(R_(), '축제 화로 셋, 끝!'); await proCheck(); } },
  windshrine: { re: /^wl\d$/, name: '사당 등불', n: () => mainQ.lanternsLit(), open: () => !isKael(), dy: 26, light: 140 },
};
for (const id of ['plains', 'forest', 'ashpath']) SLT[id] = { re: /^beacon\d$/, name: '옛 봉화', n: () => mainQ.beaconsLit(), open: () => !!P.flags.beaconQ && !isKael(), dy: 30, light: 160, big: 1,
  scene: e => e.id === 'beacon3' && !P.flags.vaylenDone }; // Vaylen waits at the ash-path beacon: his scene comes first
// both pictures had a flame painted in, so an unlit brazier looked lit: the cold pictures are the same ones with the flame taken off
defImgProp('brazier_cold', 'prop_brazier_cold'); defImgProp('beacon_cold', 'prop_beacon_cold');
function coldProp(e) {
  if (e.prop === 'brazier' && typeof e.fire === 'function' && (!e.fire() || (e.fireCols && e.fireCols() === ICE))) return 'brazier_cold'; // a flame of frost has no red coals
  if (e.prop === 'prop_beacon' && !P.flags[e.id]) return 'beacon_cold';
  return e.prop;
}
function shootLight(e, S) {
  const f = P.flags;
  if (!S.open()) { if (gameTime - (e.sltT || -9) > 0.5) { e.sltT = gameTime; emit(e.x, e.y - S.dy, 6, { cols: ['#6e6480', '#4e4264'], ang: -Math.PI / 2, spread: 0.5, smin: 15, smax: 50, size: 5, lmax: 0.9, layer: 1 }); } return; }
  const end = S.n() === 2;
  if ((S.scene && S.scene(e)) || (end && !S.last)) return runScript(() => e.talk()); // its own words and reward
  f[e.id] = 1; e.light = S.light; Snd.sfx(S.big ? 'boom' : 'fire');
  emit(e.x, e.y - S.dy, 20, { cols: FIRE, ang: -Math.PI / 2, spread: 0.7, smin: 40, smax: 180, size: 5, lmax: 0.7, layer: 1 });
  if (end) return runScript(S.last);
  toast(`${S.name} ${S.n()}/3`, UI.accent);
  if (!f.sltTip) { f.sltTip = 1; toast('불이 닿으면 멀리서도 켜진다'); }
}
{
  const up = World.update;
  World.update = function (dt) {
    const r = up.call(this, dt), S = SLT[this.id];
    if (!S || !this.hero || this.busy || this.fight || this.arena || !this.hits.length) return r;
    for (const e of this.ents) {
      if (!e.id || !S.re.test(e.id) || P.flags[e.id] || (e.cond && !e.cond())) continue;
      const box = { x: e.x - 18, y: e.y - 50, w: 36, h: 50 };
      if (this.hits.some(o => !o.dead && o.el === 'fire' && ov(cbox(o), box))) { shootLight(e, S); break; }
    }
    return r;
  };
}
window.tHurt = (...a) => hurtHero(...a); window.tFrame = h => heroFrame(h); // test hooks
window.mapNodeXY = id => MAP_NODE[nodeOf(id)]; // test hook
