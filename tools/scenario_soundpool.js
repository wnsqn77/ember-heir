// A long session makes thousands of sounds: players that have finished are used again (each sound made a new one until 2026-12-28; past about 1000 Chrome blocks them and the game goes quiet)
module.exports = async ({ wait, ev, skip }) => {
  await skip(); await wait(300);
  const r = await ev(async () => {
    const A = __audio, names = ['sfx_dash', 'sfx_slash', 'sfx_fire', 'sfx_land', 'sfx_step_grass', 'sfx_step_stone', 'sfx_step_snow', 'sfx_ice'], nap = ms => new Promise(r => setTimeout(r, ms));
    const c0 = HTMLMediaElement.prototype.cloneNode; let made = 0, asked = 0; HTMLMediaElement.prototype.cloneNode = function () { made++; return c0.apply(this, arguments); };
    for (let i = 0; i < 250; i++) { for (const n of names) if (A.sfx(n, 0.2, 0.9 + (i % 3) / 10)) asked++; await nap(50); }
    HTMLMediaElement.prototype.cloneNode = c0; await nap(3000);
    // one that has been used plays through again, from its start, at the asked speed
    const L = A.free.sfx_fire || [], a = L[L.length - 1]; let again = null;
    if (a) { const t0 = performance.now(), end = new Promise(r => a.addEventListener('ended', () => r((performance.now() - t0) / 1000), { once: true })); A.sfx('sfx_fire', 0.2, 1); again = { took: +(await Promise.race([end, nap(8000)]) || -1).toFixed(2), dur: +a.duration.toFixed(2), rate: a.playbackRate }; }
    // songs let go of their players
    A.music('village'); await nap(200); const m = A.mus; A.music('cave'); await nap(1300);
    return { made, asked, again, song: [!!m, !!m && m.hasAttribute('src'), !!A.mus && !A.mus.paused] };
  });
  const ok = (c, t, v) => console.log(c ? 'ok  ' : 'BAD ', t, JSON.stringify(v));
  ok(r.asked === 2000 && r.made < 500, 'players are used again', [r.made, r.asked]);
  ok(r.again && r.again.took > r.again.dur * 0.7 && r.again.rate === 1, 'a used one plays through', r.again);
  ok(r.song[0] && !r.song[1] && r.song[2], 'an old song lets go, the new one plays', r.song);
};
