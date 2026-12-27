// ======================= Gemini music and sound files (REQ-MUS-001~012) =======================
// Plays the delivered .ogg files (assets/game/music -> dist/music) and keeps the procedural sound for anything without a
// file. HTMLAudio elements, not Web Audio buffers: the PC build loads the page from file://, where fetch/decode fails but
// <audio> plays. Music: one looping track per theme, 0.8 s crossfade, the procedural song as fallback (sad/title/ending...).
// Jingles duck the music. Volumes follow Snd.on / Snd.vol (the settings toggle). A file that fails to load is skipped
// for good and the procedural sound stays.
const AUDIO_DIR = 'music/';
const MUSIC_FILE = { village: 'mus_town', field: 'mus_field', forest: 'mus_field', plains: 'mus_field', cave: 'mus_cave', snow: 'mus_snow', citadel: 'mus_snow', boss: 'mus_boss', final: 'mus_boss', stoneknee: 'mus_stoneknee', stonewarm: 'mus_stoneknee_warm' };
const MUS_GAIN = { mus_stoneknee: 0.6, mus_stoneknee_warm: 0.55 }; // these two are about 5 dB louder than the others
const SFX_FILE = { bigboom: 1, bolt: 1, boom: 1, buff: 1, crit: 1, dash: 1, fire: 1, heal: 1, ice: 1, ishot: 1, melt: 1, quake: 1, shatter: 1, slash: 1, ult: 1, wing: 1, land: 1, breath: 1 };
const SFX_AS = { wind: 'wing', squish: 'melt', growl: 'roar', charge: 'dash', beat3: 'slash', cursor: 'cur' }; // names with no sound of their own yet (they were silent until 2026-12-27; asked for in REQ-MUS-019)
const SONG_AS = { temple: 'cave', town: 'village' }; // themes with no song yet: these maps were silent until 2026-12-27 (own songs since then: 11zz9c)
const AudioF = {
  bad: {}, base: {}, pool: {}, last: {}, mus: null, musName: null, duck: 1, fades: [],
  vol(kind) { return Snd.on ? Snd.vol * Snd.vAll * (kind === 'mus' ? 0.55 * Snd.vMus * (MUS_GAIN[this.musName] || 1) : 0.8 * (kind === 'amb' ? Snd.vAmb : Snd.vSfx)) : 0; },
  el(name) {
    if (this.bad[name]) return null;
    let a = this.base[name];
    if (!a) {
      try { a = new Audio(AUDIO_DIR + name + '.ogg'); a.preload = 'auto'; a.addEventListener('error', () => { this.bad[name] = 1; }); this.base[name] = a; }
      catch (e) { this.bad[name] = 1; return null; }
    }
    return a;
  },
  sfx(name, gain = 1, rate = 1) {
    const now = performance.now(); if (now - (this.last[name] || 0) < 45) return true; // the same sound twice in a frame: once
    const b = this.el(name); if (!b) return false;
    this.last[name] = now;
    // at most 6 players a sound, the oldest first in the list and used again: Chrome blocks new ones past about 1000, and a long session went quiet
    try { const L = this.pool[name] = this.pool[name] || [], a = L.length && (L[0].ended || L.length > 5) ? L.shift() : b.cloneNode(); L.push(a); if (a.currentTime) a.currentTime = 0; a.volume = Math.min(1, this.vol('sfx') * gain); a.preservesPitch = rate === 1; a.playbackRate = rate; a.play().catch(() => { }); } catch (e) { return false; }
    return true;
  },
  music(name) { // returns false when there is no file for this name (the procedural song then plays)
    const file = MUSIC_FILE[name];
    if (!file || this.bad[file]) { this.fadeOut(); return false; }
    if (this.musName === file && this.mus) return true;
    this.fadeOut();
    const b = this.el(file); if (!b) return false;
    const a = b.cloneNode(); a.loop = true; a.volume = 0; this.mus = a; this.musName = file;
    a.play().catch(() => { });
    this.fade(a, () => this.vol('mus') * this.duck, 0.8);
    return true;
  },
  drop(a) { try { a.pause(); a.removeAttribute('src'); a.load(); } catch (e) { } }, // done with a looping player: let go of its file too
  fadeOut() {
    const a = this.mus; this.mus = null; this.musName = null; if (!a) return;
    this.fade(a, () => 0, 0.8, () => this.drop(a));
  },
  fade(a, to, sec, done) {
    const v0 = a.volume, t0 = performance.now();
    const f = { a, step: () => { const k = Math.min(1, (performance.now() - t0) / (sec * 1000)); a.volume = Math.max(0, Math.min(1, v0 + (to() - v0) * k)); if (k >= 1) { done && done(); return true; } } };
    this.fades = this.fades.filter(o => o.a !== a); this.fades.push(f);
  },
  tick() {
    this.fades = this.fades.filter(f => !f.step());
    if (this.mus && !this.fades.some(f => f.a === this.mus)) this.mus.volume = Math.min(1, this.vol('mus') * this.duck);
  },
  jingle(name, sec) { // duck the music under a short jingle
    if (!this.sfx(name, 1.1)) return false;
    this.duck = 0.25; clearTimeout(this.jt); this.jt = setTimeout(() => { this.duck = 1; }, sec * 1000);
    return true;
  },
};
setInterval(() => AudioF.tick(), 50);
{
  // music: a file when there is one, otherwise the procedural song
  const mus0 = Snd.music;
  Snd.music = function (name) {
    if (!SONGS[name] && !MUSIC_FILE[name]) name = SONG_AS[name] || name;
    if (AudioF.music(name)) { if (this.timer) { clearInterval(this.timer); this.timer = null; } this.cur = name; return; }
    return mus0.call(this, name);
  };
  const stop0 = Snd.stop;
  Snd.stop = function () { AudioF.fadeOut(); return stop0.call(this); };
  // effects: the skill sounds from files; footsteps by ground; jingles for level up
  const sfx0 = Snd.sfx;
  Snd.sfx = function (n) {
    if (SFX_AS[n] && !SFX_FILE[n]) n = SFX_AS[n];
    if (!this.ac) return sfx0.call(this, n); // not unlocked yet (no user input): stay silent like before
    if (n === 'foot') { const th = World.m && World.m.theme; if (AudioF.sfx(th === 'snow' || th === 'ice' || th === 'throne' ? 'sfx_step_snow' : th === 'cave' || th === 'temple' || th === 'room' || th === 'town' ? 'sfx_step_stone' : 'sfx_step_grass', 0.6)) return; }
    else if (n === 'lvl') { if (AudioF.jingle('jg_levelup', 2.3)) return; }
    else if (SFX_FILE[n]) { if (AudioF.sfx('sfx_' + n)) return; }
    return sfx0.call(this, n);
  };
}
{
  // rest at a save brazier and a boss going down get their jingles (function declarations are hoisted, so wrap here)
  const rs0 = restSave;
  restSave = async function (e) { AudioF.jingle('jg_rest', 4.5); return rs0.apply(this, arguments); };
  const km0 = killMon;
  killMon = function (m) { const r = km0.apply(this, arguments); if (m && m.boss) AudioF.jingle('jg_victory', 3.2); return r; };
}
Object.defineProperty(window, "__audio", { get: () => AudioF }); // test hook
