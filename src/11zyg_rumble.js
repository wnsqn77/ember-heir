// ===================== 「지진은 어디서나」 (2026-12-24, IDEAS 84차-2) =====================
// The quake skill also shakes what hangs above: great icicles (11zyb) and chandeliers (11zy3) come down one after another, the nearest first.
// Things on the same floor (logs, bales, carts) already roll from its hit, bats already wake from the noise (11zy9), cracked floors break in 11zye.
// Under any rock ceiling dust falls, so that it can be seen. Damage of the skill is unchanged. New flag only: rumTip.
const RUM = { r: 340, up: 460, first: 0.12, last: 0.55, cols: ['#d4cede', '#9a90aa', '#6e6284'] };
function rumbleHang(x, y) {
  const m = World.m, L = [], near = c => c.st === 'hang' && Math.abs(c.x - x) < RUM.r && c.y < y && y - c.y < RUM.up;
  if (iclMap === m) for (const c of icls) if (near(c) && c.t >= ICL.grow) L.push([c, iclCrack]);
  if (chMap === m) for (const c of chans) if (near(c) && c.t > 0.5) L.push([c, chDrop]);
  for (const [c, f] of L) setTimeoutW(RUM.first + (RUM.last - RUM.first) * Math.abs(c.x - x) / RUM.r, () => { if (World.m === m && c.st === 'hang') f(c); });
  if (L.length && !P.flags.rumTip) { P.flags.rumTip = 1; toast('지진에 천장에 매달린 것도 떨어진다', UI.accent); }
  const ty0 = Math.floor((y - 60) / TS); // dust from the ceiling
  for (let i = -7; i <= 7; i++) { const X = x + i * 46, tx = Math.floor(X / TS); let ty = ty0; while (ty > 0 && ty0 - ty < 14 && World.tileAt(tx, ty) !== '#') ty--; if (ty > 0 && World.tileAt(tx, ty) === '#' && ty < ty0) setTimeoutW(Math.abs(i) * 0.05, () => { if (World.m === m) emit(X, (ty + 1) * TS + 2, 6, { cols: RUM.cols, ang: Math.PI / 2, spread: 0.3, smin: 20, smax: 90, grav: 420, size: 6, lmin: 0.6, lmax: 1.1, rx: 20, layer: 1 }); }); }
  return L.length;
}
{ const qk = A.quake; A.quake = function () { const h = World.hero, r = qk.apply(this, arguments); if (h) rumbleHang(heroCX(), h.y + h.h); return r; }; }
window.tQuake = () => A.quake(1); // tests only
