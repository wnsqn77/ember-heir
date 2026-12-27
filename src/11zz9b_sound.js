// ===================== recorded sounds in place of the coded beeps (2026-12-27, REQ-MUS-017, 019, 020; all CC0, see CREDITS.md) =====================
// Snd.sfx('x') plays music/sfx_x.ogg when x stands in SFX_FILE (01b); a file that will not load leaves the coded sound in place. The loudness is in the files themselves (made quieter for what is
// heard often: a menu tick is about 25 dB under a blow), so a file that replaces one of these should be as loud as the one it replaces.
Object.assign(SFX_FILE, { cur: 1, ok: 1, cancel: 1, bad: 1, talk: 1, item: 1, coin: 1, learn: 1, chest: 1, holy: 1, jump: 1, throw: 1, door: 1, warp: 1, hit: 1, hurt: 1, die: 1, mdie: 1, enc: 1, wind: 1, squish: 1, charge: 1, roar: 1 });
const SND_LATE = ['hit', 'hurt', 'die', 'mdie', 'item', 'coin', 'learn', 'bad', 'jump']; // happen to fall inside a cast, but are not the cast: never kept silent by it
// Kael's skills: name of the file, and what each of their old shared sounds becomes ('' = silent, another name = that file). What is set off later (a landing, the last blast) keeps the same rule.
const KSND = {
  icebolt: ['icebolt', 'ishot'], shards: ['shards', 'ice'], frostlance: ['lance', 'ishot', 'ice'], iciclerain: ['icicle', 'ice'], frostfield: ['field', 'ice'], avalanche: ['avalanche', 'quake', 'ice'],
  glacier: ['glacier', 'ice'], absolutezero: ['zero', 'ice'], winterspear: ['winterspear', 'ice'], frostblink: ['step', 'dash'], iceglide: ['glide', 'dash', 'slash'], frostdance: ['dance', 'slash'],
  whiteout: ['whiteout', 'wind', 'ice'], frostarmor: ['armor', 'buff', 'ice'], icemirror: ['mirror', 'ice'], icewall: ['wall', 'quake', 'ice'], frostkeep: ['keep', 'buff', 'ice'],
};
// who roars: beasts and stone have a voice of their own, people do not roar (a gong instead)
const BOSS_ROAR = { crystal: 'b_ifrit', k_ifrit: 'b_ifrit', nightfire: 'b_ifrit', giant: 'b_hardun', k_hardun: 'b_hardun', k4beast: 'b_hardun', dragon: 'b_dragon', heart: 'b_heart', k_echo: 'b_heart', k11heart: 'b_heart', k11heart2: 'b_heart', r9heart: 'b_heart',
  k3statue: 'b_statue', forgekeeper: 'b_statue', tombwarden: 'b_statue', archwarden: 'b_statue', wardenchief: 'b_statue', r6arten: 'b_statue', r7mask: 'b_mask', r7mask2: 'b_mask', r3eater: 'b_mask', r1winter: 'b_mask', k9eraser: 'b_mask', k1alpha: 'm_howl', treant: 'roar', gravekeeper: 'roar', rootcore: 'roar' };
let sndCast = null; // the Kael skill whose sounds are being made just now: { f: file, old: [...], n: times played, each }
{
  const file = (n, g, r) => AudioF.sfx('sfx_' + n, g, r), sf = Snd.sfx;
  const roarer = () => { const I = World.bossIntro, F = World.fight; return I && I.t === 0 ? I.m : F && F.boss && F.boss.alive ? F.boss : null; };
  Snd.sfx = function (n) {
    if (!this.ac) return sf.apply(this, arguments);
    const C = sndCast; if (C && C.old.includes(n)) { if (C.n && !C.each) return; if (file(C.f)) { C.n++; return; } }
    if (n === 'talk') { if (file('talk', 1, 0.94 + Math.random() * 0.14)) return; } // letters are never quite the same
    else if (n === 'jump' && isKael() && World.hero && World.hero.djUsed && !World.hero.onGround) { if (file('k_leap')) return; }
    else if (n === 'roar') { const b = roarer(), v = b ? BOSS_ROAR[b.id] || 'enc' : 'roar'; if (v !== 'roar') { if (v !== 'enc') roostNoise = 1; if (file(v)) return; } }
    else if (n === 'growl') { if (file('m_wolf')) return; }
    if (skSounding && SND_LATE.includes(n)) { skSounding = false; try { return sf.apply(this, arguments); } finally { skSounding = true; } }
    return sf.apply(this, arguments);
  };
  const during = (C, fn) => { const p = sndCast; sndCast = C; try { return fn(); } finally { sndCast = p; } };
  const late = setTimeoutW; setTimeoutW = function (t, fn) { const C = sndCast; return late.call(this, t, C ? () => during(C, fn) : fn); };
  for (const id in KSND) {
    const sk = SKILLS[id]; if (!sk || !sk.cast) continue; const cast = sk.cast, [f, ...old] = KSND[id];
    sk.cast = function () { return during({ f: 'k_' + f, old, n: 0, each: id === 'frostdance' }, () => cast.apply(this, arguments)); };
  }
  // the mirror gives a blow back
  const hh = hurtHero; hurtHero = function () { const h = World.hero; return h && h.buffs && h.buffs.mirror ? during({ f: 'k_mirrorhit', old: ['shatter'], n: 0 }, () => hh.apply(this, arguments)) : hh.apply(this, arguments); };
  // the head of a pack: wolves howl (the coded wail stays only without the file)
  const lh = leadHowl; leadHowl = function (m) {
    if (!Snd.ac || !/wolf/.test(m.id) || AudioF.bad.sfx_m_howl) return lh.apply(this, arguments); const s = Snd.sfx, t = Snd.tone; let done = 0;
    Snd.sfx = function (n) { if (n !== 'roar') return s.apply(this, arguments); done = 1; file('m_howl'); }; Snd.tone = function () { if (!done) return t.apply(this, arguments); };
    try { return lh.apply(this, arguments); } finally { Snd.sfx = s; Snd.tone = t; }
  };
  // ash and burnt earth are dirt, not grass
  FTS.file.dirt = 'sfx_foot'; FTS.gain.dirt = 0.85; FTS.floor.ashwood = 'dirt';
  // have the short sounds ready before the first blow, a few at a time (they used to load at their first use, too late to be heard on time)
  const un = Snd.unlock; let asked = false; Snd.unlock = function () {
    const r = un.apply(this, arguments); if (asked || !this.ac) return r; asked = true;
    const L = [...Object.keys(SFX_FILE), ...Object.values(KSND).map(k => 'k_' + k[0]), 'k_mirrorhit', 'k_leap', 'foot', 'm_wolf', 'm_howl', ...new Set(Object.values(BOSS_ROAR).filter(v => /_/.test(v)))].filter((n, i, a) => a.indexOf(n) === i);
    const go = () => { for (const n of L.splice(0, 6)) AudioF.el('sfx_' + n); if (L.length) setTimeout(go, 120); }; setTimeout(go, 50); return r;
  };
}
window.tSound = { Snd, SFX_FILE, KSND, BOSS_ROAR, SKILLS, leadHowl: m => leadHowl(m), hurt: (...a) => hurtHero(...a), mon: (id, x, y) => spawnMon(id, x, y), fight: (id, x) => fight([spawnMon(id, x, World.hero.y + 64)], { arena: [x - 500, x + 500] }) }; // tests only
