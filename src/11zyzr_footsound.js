// ===================== 「발밑의 소리」 (2026-12-26, IDEAS 120차-5) =====================
// The step used to follow the map alone: grass, stone or snow. Now it follows what lies under the foot: planks and hung boards are wood, snow on planks is both, the citadel's floor is ice, a chandelier rings,
// a web is soft, shoes out of the water squelch. No two steps in a row are alike (a little higher, a little lower). Landing is the same ground, louder; a ladder's rungs tick. Sound only.
// grass, stone and snow are the delivered files (01b); the rest is made here. All are brought to about one loudness (A-weighted energy 12~28; the grass was fifteen times the stone).
const FTS = { file: { grass: 'sfx_step_grass', stone: 'sfx_step_stone', snow: 'sfx_step_snow' }, gain: { grass: 0.32, stone: 0.85, snow: 0.32 }, land: 1.5, rung: 26, on: 0, side: 0, log: [],
  floor: { town: 'stone', plains: 'grass', forest: 'grass', ashwood: 'grass', cave: 'stone', lair: 'stone', temple: 'stone', snow: 'snow', ice: 'ice', throne: 'ice', room: 'wood' },
  board: { snow: 'snowwood', ice: 'ice', throne: 'ice', lair: 'stone', temple: 'stone' } }; // the rest: wood, as they are painted (plt_*)
function footKind(h) {
  const th = World.m && World.m.theme, y = h.y + h.h; if (h.climb) return 'wood'; const R = rideL(); if (R && MIL.on && R.includes(MIL.on)) return 'wood';
  const ty = Math.floor((y + 4) / TS); let tx = Math.floor(heroCX() / TS); if (!solidT(tx, ty) && !platT(tx, ty)) for (const x of [h.x + 2, h.x + h.w - 2]) { const c = Math.floor(x / TS); if (solidT(c, ty) || platT(c, ty)) { tx = c; break; } }
  if (platT(tx, ty)) {
    if (World.m.thinAt && World.m.thinAt(tx, ty)) return World.id === 'citadel2' || World.id === 'tomyard' ? 'metal' : World.id === 'galebridge' || World.id === 'picnic' ? 'wood' : EGR.webs.some(([a, b, r]) => World.id === 'forest' && r === ty && tx >= a && tx <= b) ? 'web' : 'ice';
    if (World.tileAt(tx, ty) === 'H') return 'wood'; return FTS.board[th] || 'wood';
  }
  return FTS.floor[th] || 'grass';
}
const FTS_MAKE = { // v: loudness, r: pitch
  wood: (v, r) => { Snd.tone(330 * r, 0.09, 'triangle', 0.5 * v, 0, null, 190 * r); Snd.tone(610 * r, 0.05, 'triangle', 0.22 * v); Snd.noise(0.045, 0.5 * v, 2200 * r, 0, 0.8, 600); },
  ice: (v, r) => { Snd.tone(760 * r, 0.07, 'triangle', 0.32 * v, 0, null, 520 * r); Snd.tone(2350 * r, 0.05, 'triangle', 0.12 * v); Snd.noise(0.06, 0.42 * v, 5200, 0, 0.8, 1800); },
  metal: (v, r) => { Snd.tone(880 * r, 0.16, 'triangle', 0.22 * v); Snd.tone(1327 * r, 0.12, 'triangle', 0.13 * v); Snd.noise(0.03, 0.4 * v, 2600, 0, 1, 900); },
  web: (v, r) => { Snd.noise(0.14, 1.1 * v, 900 * r, 0, 0.7, 350); },
  wet: (v, r) => { Snd.noise(0.12, 0.6 * v, 1700 * r, 0.01, 2.5, 450); Snd.tone(300 * r, 0.09, 'sine', 0.2 * v, 0.015, null, 560 * r); },
};
function footSound(kind, v) {
  const r = (FTS.side ^= 1) ? rnd(1, 1.07) : rnd(0.91, 0.98); const h = World.hero; FTS.log.push(kind); if (FTS.log.length > 60) FTS.log.shift();
  if (h && h.wetT > 0) FTS_MAKE.wet(v * 0.8, r); if (kind === 'snowwood') { AudioF.sfx(FTS.file.snow, FTS.gain.snow * v * 0.7, r); FTS_MAKE.wood(v * 0.6, r); return; }
  if (FTS.file[kind]) { if (!AudioF.sfx(FTS.file[kind], FTS.gain[kind] * v, r)) Snd.noise(0.03, 0.12 * v, kind === 'stone' ? 700 : 2000); return; } FTS_MAKE[kind](v, r);
}
{
  const sf = Snd.sfx; Snd.sfx = function (n) {
    const h = World.hero; if (!h || !World.m || n !== 'foot' && !(n === 'step' && FTS.on)) return sf.apply(this, arguments); if (!this.ac) return;
    footSound(footKind(h), n === 'step' ? FTS.land : 1);
  };
  const hu = heroUpdate; heroUpdate = function (h) {
    if (h !== World.hero) return hu.apply(this, arguments); const y = h.y; FTS.on = 1; let r; try { r = hu.apply(this, arguments); } finally { FTS.on = 0; }
    if (h.climb && !h.dead) { FTS.up = (FTS.up || 0) + Math.min(20, Math.abs(h.y - y)); if (FTS.up > FTS.rung) { FTS.up = 0; if (Snd.ac) footSound('wood', 0.45); } } else FTS.up = 0; return r;
  };
}
window.tFoot = { S: FTS, kind: () => footKind(World.hero), async render(k, v = 1) { // tests only: what is made here, as numbers
  const o = new OfflineAudioContext(1, 44100 * 0.4, 44100), keep = [Snd.ac, Snd.sg]; Snd.ac = o; Snd.sg = o.destination; try { FTS_MAKE[k](v, 1); } finally { [Snd.ac, Snd.sg] = keep; } return Array.from((await o.startRendering()).getChannelData(0)); } };
