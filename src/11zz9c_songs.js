// ===================== own songs, map sounds, voices of small monsters, the rest of Rian's skill sounds (2026-12-27, REQ-MUS-016, 018~022) =====================
Object.assign(MUSIC_FILE, { sad: 'mus_sad', title: 'mus_title', temple: 'mus_temple', battle: 'mus_battle', ending: 'mus_ending', forest: 'mus_forest', citadel: 'mus_citadel', final: 'mus_final',
  kael: 'mus_kael', childhood: 'mus_childhood', white: 'mus_white', town: 'mus_capital', morkan: 'mus_morkan', shrine: 'mus_shrine' });
// the new songs were made louder than the old ones (measured): brought down to the same loudness
Object.assign(MUS_GAIN, { mus_title: 0.93, mus_temple: 0.69, mus_battle: 0.58, mus_ending: 0.75, mus_forest: 0.39, mus_citadel: 0.6, mus_final: 0.82, mus_kael: 0.73, mus_childhood: 0.75, mus_capital: 0.5, mus_morkan: 0.55, mus_shrine: 0.65 });
Object.assign(SFX_FILE, { miss: 1, debuff: 1, beam: 1, portal: 1 });
const WHITE_ROOMS = ['kwhite', 'kinner', 'r4white', 'r7white'];
for (const id of ['tomb', 'tombice', 'windshrine', 'starhall', 'r6deep']) if (MAPS[id]) MAPS[id].music = 'shrine'; // old halls and places under the ground
for (const id of WHITE_ROOMS) if (MAPS[id]) MAPS[id].music = 'white';
if (MAPS.kv1) MAPS.kv1.music = 'childhood'; // Frostvale before the fire
// Kael and Morkan have a fight song of their own; so have the fights with people in Kael's story
const FIGHT_SONG = { kael: 'kael', kaelR: 'kael', kaelG: 'kael', k10rian: 'kael', k10rian2: 'kael', k2hunter: 'kael', k5duel: 'kael', k7elda: 'kael', k8captain: 'kael', r10mor: 'morkan', r10mor2: 'morkan' };
{
  const ft = fight; fight = function (mons, o = {}) {
    const b = o.music && mons.find(m => FIGHT_SONG[m.id]), s = b ? FIGHT_SONG[b.id] : o.music === 'battle' && P.tale === 1 ? 'kael' : null;
    return ft.call(this, mons, s ? Object.assign({}, o, { music: s }) : o);
  };
  // the fire goes out: three falling notes, then nothing
  const mu = Snd.music; Snd.music = function (n) {
    if (n === 'gameover' && this.ac && !AudioF.bad.jg_gameover) { this.stop(); this.cur = n; if (AudioF.sfx('jg_gameover', 0.8)) return; }
    return mu.apply(this, arguments);
  };
}
// ---- Rian's skills (the ones REQ-MUS-015 left out), same rule as 11zz2: the skill's own sound stands in for the shared ones while it is cast
const SK_SOUND2 = ['fireball', 'flamewall', 'scorch', 'sunfall', 'descent', 'flameblade', 'dance', 'release', 'quake', 'volcano'];
{
  const own = (sk, f) => { const cast = sk.cast; sk.cast = function () { const was = skSounding; if (Snd.ac && AudioF.sfx(f)) skSounding = true; try { return cast.apply(this, arguments); } finally { skSounding = was; } }; };
  for (const id of SK_SOUND2) if (SKILLS[id] && SKILLS[id].cast) own(SKILLS[id], 'sfx_sk_' + id);
  for (const id in SKILLS) if (SKILLS[id].wsk && SKILLS[id].cast) own(SKILLS[id], 'sfx_sk_weapon');
  // two that are not cast: the counter goes off by itself, the legion is the spirit skill calling two at a time
  { const c = A.counter; A.counter = function () { const was = skSounding; if (Snd.ac && AudioF.sfx('sfx_sk_counter')) skSounding = true; try { return c.apply(this, arguments); } finally { skSounding = was; } }; }
  { const c = SKILLS.spirit.cast; SKILLS.spirit.cast = function () { if (Snd.ac && skillRank('legion') && AudioF.sfx('sfx_sk_legion')) AudioF.last.sfx_sk_spirit = performance.now(); return c.apply(this, arguments); }; } // (counts the single spirit's sound as just played)
  const sf = Snd.sfx; Snd.sfx = function (n) { // the second jump is a gust of hot air
    if (n === 'jump' && this.ac && !isKael() && World.hero && World.hero.djUsed && !World.hero.onGround && AudioF.sfx('sfx_sk_updraft')) return; return sf.apply(this, arguments);
  };
  // a chill or poison taken, a blow that finds nothing, a beam, the white room
  const hh = hurtHero; hurtHero = function () { const h = World.hero, a = h && h.st && !!h.st.poison, b = h && h.st && !!h.st.slow, r = hh.apply(this, arguments), s = World.hero && World.hero.st; if (s && ((s.poison && !a) || (s.slow && !b))) Snd.sfx('debuff'); return r; };
  const fl = floatW; floatW = function (x, y, t) { if (t === '빗나감') Snd.sfx('miss'); return fl.apply(this, arguments); };
  const hz = haz; haz = function (o) { if (o && (o.draw === 'laser' || o.draw === 'lavabeam')) Snd.sfx('beam'); return hz.apply(this, arguments); };
}
// ---- small monsters have a voice: heard when they go for the hero and, now and then, when they are near. One at a time, never over a talk.
const MOB_VOICE = [['m_spider', /거미/], ['m_ghoul', /구울|마귀|마왕귀|설인/, 0.9], ['m_wolf', /늑대|들개|사냥개/, 1, 0.45], ['m_wolf', /지옥묘/, 1.35, 0.45], ['m_skel', /해골/], ['m_golem', /골렘|석상|용암게|돌이 된|룬 문지기/], ['m_rat', /들쥐|돌등쥐/], ['m_bat', /박쥐/], ['m_slime', /슬라임|괴물/], ['m_ghost', /망령|그림자|정령|불티|도깨비불|겨울|껍질/]];
const mobVoice = m => { const d = m.d || {}; if (d.voice === undefined) d.voice = MOB_VOICE.find(v => v[1].test(d.name || '')) || null; return d.voice; };
let voiceT = 0; // game time before which nobody speaks
function mobSpeak(m) {
  const v = mobVoice(m); if (!v || !CFG.mob || !Snd.ac || World.busy || gameTime < voiceT) return false;
  voiceT = gameTime + 0.7; m.voT = gameTime + 4 + Math.random() * 5; const far = Math.abs(heroCX() - m.x - m.w / 2) / 640;
  return AudioF.sfx('sfx_' + v[0], (v[3] || 0.8) * Math.max(0.25, 1 - far), (v[2] || 1) * (0.93 + Math.random() * 0.14));
}
{
  const ld = World.load; World.load = function (id) { const r = ld.apply(this, arguments); if (WHITE_ROOMS.includes(id)) Snd.sfx('portal'); return r; };
  const lh = leadHowl; leadHowl = function () { voiceT = gameTime + 2; return lh.apply(this, arguments); }; // the pack is quiet while its head howls
  const mu = monUpdate; monUpdate = function (m, dt) {
    const s = m.st, r = mu.apply(this, arguments); if (!m.alive || m.boss || m.vw || m.fearD || !World.hero || World.hero.dead) return r;
    const near = Math.abs(World.hero.x - m.x) < 520 && Math.abs(World.hero.y - m.y) < 260; if (!near) return r;
    if (m.st !== s && (m.st === 'wind' || m.st === 'cast')) mobSpeak(m); else if (m.voT === undefined) m.voT = gameTime + 0.5 + Math.random() * 3; else if (gameTime > m.voT) mobSpeak(m);
    return r;
  };
}
// ---- the sound of the place, very low under the music; a little more where there is no music
const AMB_OF = { plains: 'plain', forest: 'forest', ashwood: 'snow', cave: 'cave', lair: 'forge', snow: 'snow', ice: 'citadel', throne: 'citadel', temple: 'temple', town: 'town' };
const AMB_MAP = { forge1: 'forge', forge2: 'forge', tomb: 'cave', tombice: 'cave', windshrine: 'cave', starhall: 'cave', millinside: 'plain', kbridge: 'snow', r8bridge: 'snow', kv1: 'town', kv2: 'temple', kh7: 'snow', kh10: 'snow', r3haven: 'snow', kwhite: '', kinner: '', r4white: '', r7white: '', r5hall: '' };
const AMB_GAIN = { plain: 0.35, forest: 0.25, cave: 0.76, forge: 0.32, snow: 0.34, citadel: 0.26, temple: 0.28, town: 0.32 };
const Amb = {
  a: null, name: '', v: 0,
  want() { if (!Snd.ac || !World.m || !World.hero || !Game.stack.includes(WorldMode)) return ''; const n = AMB_MAP[P.map]; return n !== undefined ? n : AMB_OF[World.m.theme] || ''; },
  tick() {
    const w = this.want(); let to = 0;
    if (w !== this.name) { if (this.a && this.v > 0.004) to = 0; else { if (this.a) try { this.a.pause(); } catch (e) { } this.a = null; this.name = w; this.v = 0; const b = w && AudioF.el('amb_' + w); if (b) { this.a = b.cloneNode(); this.a.loop = true; this.a.volume = 0; this.a.play().catch(() => { }); } } }
    if (!this.a) return;
    if (w === this.name) to = AudioF.vol('amb') * AMB_GAIN[w] * AudioF.duck * (AudioF.mus || Snd.timer ? 1 : 1.8);
    this.v += Math.max(-0.02, Math.min(0.02, to - this.v)); this.a.volume = Math.max(0, Math.min(1, this.v));
  },
};
setInterval(() => { if (Amb.stop) return; Amb.tick(); }, 50);
{
  const ga = goAway; goAway = function () { ga.apply(this, arguments); if (away) { Amb.stop = 1; if (Amb.a) Amb.a.pause(); } };
  const cb = comeBack; comeBack = function () { const was = away; cb.apply(this, arguments); if (was && !away) { Amb.stop = 0; if (Amb.a) Amb.a.play().catch(() => { }); } };
  // short sounds ready before they are needed, a few at a time
  const un = Snd.unlock; let asked = false; Snd.unlock = function () {
    const r = un.apply(this, arguments); if (asked || !this.ac) return r; asked = true;
    const L = [...SK_SOUND2.map(n => 'sfx_sk_' + n), 'sfx_sk_weapon', 'sfx_sk_updraft', 'sfx_sk_counter', 'sfx_sk_legion', 'jg_gameover', ...new Set(MOB_VOICE.map(v => 'sfx_' + v[0]))];
    const go = () => { for (const n of L.splice(0, 4)) AudioF.el(n); if (L.length) setTimeout(go, 150); }; setTimeout(go, 900); return r;
  };
}
window.tSongs = { Amb, MUSIC_FILE, FIGHT_SONG, SK_SOUND2, mobVoice, mobSpeak: m => mobSpeak(m), counter: () => A.counter(), fight: (id, o) => fight([spawnMon(id, World.hero.x + 200, World.hero.y + 64)], o), hurt: (...a) => hurtHero(...a), haz: o => haz(o), float: (...a) => floatW(...a), hush: () => { voiceT = 0; } }; // tests only
