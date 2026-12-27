// recorded sounds (11zz9b): every file is there, decodes, is short and not clipped; each thing that happens plays its own file once; volume and mute; the coded sound when a file is missing
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a), ok = (n, c, x) => console.log((c ? 'ok   ' : 'BAD  ') + n, x === undefined ? '' : JSON.stringify(x));
  await t.wait(600); await D(() => localStorage.clear()); await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { // every play is written down where it really starts, with its loudness; what is made in code too
    window.__pl = []; const p = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { const n = this.src.split('/').pop().replace('.ogg', ''); if (!/^mus/.test(n)) __pl.push(n + (this.volume > 0 ? '' : '~')); return p.apply(this, arguments); };
    window.__code = 0; for (const k of ['tone', 'noise']) { const f = tSound.Snd[k]; tSound.Snd[k] = function () { __code++; return f.apply(this, arguments); }; }
  });
  await t.wait(2500);
  // the files
  const F = await D(async () => { const A = __audio, out = [], ac = new OfflineAudioContext(1, 44100, 44100); for (const n of Object.keys(A.base).filter(n => /^(sfx|jg)/.test(n))) { try { const b = await ac.decodeAudioData(await (await fetch(A.base[n].src)).arrayBuffer()), d = b.getChannelData(0); let pk = 0; for (const v of d) pk = Math.max(pk, Math.abs(v)); const lead = d.findIndex(v => Math.abs(v) > pk * 0.05) / 44.1; out.push([n, +b.duration.toFixed(2), +pk.toFixed(2), Math.round(lead), Math.max(Math.abs(d[0]), Math.abs(d[d.length - 1])) < 0.02]); } catch (e) { out.push([n, 'no']); } } return [out, Object.keys(A.bad)]; });
  const names = await D(() => [...Object.keys(tSound.SFX_FILE), ...Object.values(tSound.KSND).map(k => 'k_' + k[0]), 'k_mirrorhit', 'k_leap', 'foot', 'm_wolf', 'm_howl', ...Object.values(tSound.BOSS_ROAR)].map(n => 'sfx_' + n));
  const got = new Set(F[0].map(f => f[0])); ok('all files are loaded before they are needed', names.every(n => got.has(n)) && !F[1].length, [names.filter(n => !got.has(n)), F[1]]);
  const old = /_(bolt|boom|fire|shatter)$/, wrong = F[0].filter(f => !(f[1] < 8 && f[2] > 0.008 && f[2] < 0.99 && (f[4] || old.test(f[0])))); ok(F[0].length + ' files decode, are short, not clipped, start and end in silence', !wrong.length, wrong); // four files of 2026-12-21 start on a loud sample
  ok('nothing waits in front', F[0].filter(f => /^sfx_(k_|b_|m_|cur|ok|hit|hurt|jump|coin|throw)/.test(f[0])).every(f => f[3] < 60), F[0].filter(f => f[3] >= 60));
  // names: one call, one play, nothing coded
  await D(() => { const d = __dbg; window.__noHorde = 1; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1 }); d.P.lv = 40; Object.assign(d.P.base, { hp: 9000, mp: 9000 }); d.P.hp = d.P.mp = 9000; const W = d.World; W.hero = null; W.load('plains', 'L'); W.mons.length = 0; W.hero.inv = 999; }); await t.wait(700); await t.skip(60);
  const one = async (f, a, ms = 60) => { await t.wait(70); await D(() => { __pl.length = 0; __code = 0; }); await D(f, a); await t.wait(ms); return D(() => [__pl.slice(), __code]); };
  let bad = []; for (const n of ['cur', 'ok', 'cancel', 'bad', 'talk', 'item', 'coin', 'learn', 'chest', 'holy', 'jump', 'throw', 'door', 'warp', 'hit', 'hurt', 'die', 'mdie', 'enc', 'wind', 'squish', 'charge', 'roar']) { const r = await one(n => tSound.Snd.sfx(n), n, 20); if (r[0].join() !== 'sfx_' + n || r[1]) bad.push([n, r]); } ok('each name plays its own file once', !bad.length, bad);
  // things that really happen
  let r = await one(() => __dbg.pressKey('jump'), 0, 120); await D(() => __dbg.releaseKey('jump')); ok('a jump', r[0].filter(n => n === 'sfx_jump').length === 1 && !r[1], r); await t.wait(900);
  r = await one(() => { __dbg.openMenu('status'); }, 0, 250); await D(() => { __pl.length = 0; }); await t.key('down', 60); await t.wait(120); r = await D(() => __pl.slice()); ok('a menu step ticks once', r.length === 1 && r[0] === 'sfx_cur', r); await D(() => { __pl.length = 0; }); await t.key('cancel', 60); await t.wait(150); r = await D(() => __pl.slice()); ok('closing it', r.length === 1 && r[0] === 'sfx_cancel', r);
  r = await one(() => { const W = __dbg.World, h = W.hero, m = tSound.mon('slime', h.x + 300, h.y + 64); m.hp = m.max = 50; m.spawnT = 0; W.mons.push(m); window.__m = m; __dbg.dmgMon(m, { fixed: 1, x: h.x }); }, 0, 40); ok('a blow', r[0].filter(n => /hit|crit/.test(n)).length === 1, r);
  r = await one(() => { __dbg.dmgMon(window.__m, { fixed: 999, x: 0 }); }, 0, 40); ok('a foe falls', r[0].filter(n => n === 'sfx_mdie').length === 1, r);
  r = await one(() => { const h = __dbg.World.hero; h.inv = 0; tSound.hurt(30, 'phys', null, {}); h.inv = 999; }, 0, 40); ok('the hero is struck', r[0].filter(n => n === 'sfx_hurt').length === 1, r);
  // Kael: each skill its own file, once (the four cuts of the dance: four times)
  await D(() => { const P = __dbg.P; Object.assign(P, { hero: 'kael', name: '카엘', cls: 'icemage', path: 'K' }); const W = __dbg.World; W.hero = null; W.load('plains', 'L'); W.mons.length = 0; }); await t.wait(700); await t.skip(60);
  const L = await D(() => Object.entries(tSound.KSND).map(([id, k]) => [id, k[0]])); bad = [];
  for (const [id, f] of L) { r = await one(id => { const W = __dbg.World, h = W.hero; W.mons.length = 0; h.inv = 999; h.x = 48 * 32; h.dash = h.roll = null; h.buffs = {}; __dbg.P.mp = 900; tSound.SKILLS[id].cast(3); }, id, id === 'absolutezero' ? 2000 : 700); const n = r[0].filter(x => x === 'sfx_k_' + f).length, old = r[0].filter(x => x !== 'sfx_k_' + f && !/step|wing/.test(x)); console.log('     ' + id, r[0].join(' ')); if (n !== (id === 'frostdance' ? 4 : 1) || r[0].indexOf('sfx_k_' + f) < 0) bad.push([id, r]); if (old.length > 5) bad.push([id, 'old', old]); }
  ok('each of Kael\'s ' + L.length + ' skills', !bad.length, bad);
  r = await one(() => { const h = __dbg.World.hero; h.buffs = { mirror: { t: 0.9 } }; h.inv = 0; h.roll = null; tSound.hurt(30, 'phys', null, {}); h.inv = 999; }, 0, 60); ok('the mirror breaks', r[0].join() === 'sfx_k_mirrorhit', r);
  r = await one(() => { const h = __dbg.World.hero; h.onGround = false; h.djUsed = 1; tSound.Snd.sfx('jump'); }, 0, 20); ok('the leap in the air', r[0].join() === 'sfx_k_leap', r);
  // roars
  bad = []; for (const [id, f] of [['crystal', 'b_ifrit'], ['giant', 'b_hardun'], ['dragon', 'b_dragon'], ['heart', 'b_heart'], ['k3statue', 'b_statue'], ['r7mask', 'b_mask'], ['k1alpha', 'm_howl'], ['treant', 'roar'], ['kael', 'enc'], ['iska', 'enc']]) { r = await one(id => { const W = __dbg.World; W.fight = null; W.mons.length = 0; const h = W.hero; h.inv = 999; tSound.fight(id, h.x + 200); }, id, 120); if (r[0].filter(x => /_(b|m)_|roar|enc/.test(x)).join() !== 'sfx_' + f) bad.push([id, r]); } ok('who roars how', !bad.length, bad);
  await D(() => { const W = __dbg.World; W.fight = null; W.bossIntro = null; W.mons.length = 0; W.haz.length = 0; }); await t.wait(200);
  r = await one(() => tSound.leadHowl(tSound.mon('wolf', __dbg.World.hero.x + 100, __dbg.World.hero.y + 64)), 0, 30); ok('a wolf calls', r[0].join() === 'sfx_m_howl' && !r[1], r); r = await one(() => tSound.leadHowl(tSound.mon('dog', __dbg.World.hero.x + 100, __dbg.World.hero.y + 64)), 0, 30); ok('a hound does not howl like a wolf', r[0].join() === 'sfx_roar' && r[1] === 1, r);
  // volume, mute, a missing file
  await D(() => { const W = __dbg.World; W.mons.length = 0; W.haz.length = 0; }); await t.wait(300);
  r = await one(() => { tSound.Snd.on = false; tSound.Snd.sfx('hit'); tSound.Snd.on = true; }, 0, 20); ok('muted', r[0].every(n => /~$/.test(n)), r);
  await t.wait(80); // the same sound twice within 45 ms is played once
  r = await D(async () => { const S = tSound.Snd, v = []; const p = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { v.push([this.src.split('/').pop(), this.volume]); return Promise.resolve(); }; const k = S.vol; for (const x of [0.2, 0.4]) { S.vol = x; S.sfx('hit'); await new Promise(r => setTimeout(r, 80)); } S.vol = k; HTMLMediaElement.prototype.play = p; return v; }); ok('the volume counts', r.filter(x => /sfx_hit/.test(x[0])).length === 2 && Math.abs(r[r.length - 1][1] / r[0][1] - 2) < 0.01, r);
  r = await one(() => { __audio.bad.sfx_hit = 1; tSound.Snd.sfx('hit'); delete __audio.bad.sfx_hit; }, 0, 20); ok('without the file the coded sound plays', !r[0].includes('sfx_hit') && r[1] === 2, r);
};
