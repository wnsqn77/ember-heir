// 2026-12-24, REQ-MUS-015: twelve skills with a sound of their own. While such a skill is being cast, its sound stands in for the shared
// skill sounds it used to play; sounds of things that happen later (hits, blasts) stay as they were.
const SK_SOUND = ['flarecut', 'heatwave', 'blink', 'cinder', 'tether', 'spirit', 'golem', 'storm', 'meteor', 'breath', 'magma', 'spikes'];
let skSounding = false;
{
  const sfx0 = Snd.sfx;
  Snd.sfx = function (n) { if (skSounding && this.ac && SFX_FILE[n] && n !== 'crit') return; return sfx0.call(this, n); };
  for (const id of SK_SOUND) {
    const sk = SKILLS[id]; if (!sk || !sk.cast) continue; const cast = sk.cast;
    sk.cast = function () {
      if (Snd.ac && AudioF.sfx('sfx_sk_' + id)) skSounding = true; // no file: the old sounds play
      try { return cast.apply(this, arguments); } finally { skSounding = false; }
    };
  }
}
