// REQ-MUS-016, 018~022: every theme has its own song, Kael and Morkan their fight songs, Rian's skills, small monsters and places their sounds.
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a), ok = (n, c, x) => console.log(c ? 'ok  ' : 'BAD ', n, x === undefined ? '' : JSON.stringify(x));
  await t.wait(900); await D(() => localStorage.clear()); await t.key('ok'); await t.wait(900);
  ok('title song', await D(() => __audio.musName === 'mus_title' && __audio.mus.volume > 0.05 && !tSongs.Amb.a), await D(() => __audio.musName));
  await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => {
    const d = __dbg, P = d.P; Object.assign(P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1 }); P.lv = 40; Object.assign(P.base, { hp: 9000, mp: 9000 }); P.hp = P.mp = 9000;
    window.__heard = []; const f = __audio.sfx; __audio.sfx = function (n, g) { const r = f.call(this, n, g); __heard.push(n + (r ? '' : '!')); return r; };
    window.__go = (id, sp) => { const W = d.World; W.hero = null; W.load(id, sp); W.mons.length = 0; W.hero.inv = 9999; P.map = id; };
  });
  const st = () => D(() => ({ mus: __audio.musName, v: __audio.mus ? +__audio.mus.volume.toFixed(2) : 0, amb: tSongs.Amb.name, a: +tSongs.Amb.v.toFixed(3) }));
  const at = [['forest', 'mus_forest', 'forest'], ['citadel1', 'mus_citadel', 'citadel'], ['starhall', 'mus_shrine', 'cave'], ['r5city', 'mus_capital', 'town'], ['kv1', 'mus_childhood', 'town'], ['kwhite', 'mus_white', ''], ['ktrial', 'mus_temple', 'temple'], ['forge1', 'mus_cave', 'forge'], ['plains', 'mus_field', 'plain']];
  for (const [id, mus, amb] of at) {
    await D(id => { __heard.length = 0; __go(id); }, id); await t.wait(2300); const s = await st();
    ok(id, s.mus === mus && s.v > 0.1 && s.amb === amb && (amb ? s.a > 0.02 && s.a < 0.4 : !s.a), s);
    if (id === 'kwhite') ok('the white room rings', await D(() => __heard.includes('sfx_portal')));
  }
  for (const [id, mus, music] of [['kael', 'mus_kael', 'boss'], ['r10mor', 'mus_morkan', 'final'], ['treant', 'mus_boss', 'boss'], ['wolf', 'mus_battle', 'battle']]) {
    await D(([id, music]) => { __go('plains'); tSongs.fight(id, { music, canLose: 1 }).catch(() => { }); }, [id, music]); await t.wait(500);
    const s = await st(); ok('fight with ' + id, s.mus === mus, s.mus); await D(() => { const F = __dbg.World.fight; __dbg.World.fight = null; if (F) F.res('win'); __dbg.World.mons.length = 0; }); await t.wait(200);
  }
  await D(() => __go('plains')); await t.wait(400);
  for (const id of await D(() => [...tSongs.SK_SOUND2, 'w_wing'])) {
    const r = await D(id => { const h = __dbg.World.hero; __heard.length = 0; h.castT = 0; h.dash = h.roll = null; h.st = {}; __dbg.SKILLS[id].cast(3); return __heard.slice(); }, id);
    const f = id[1] === '_' ? 'sfx_sk_weapon' : 'sfx_sk_' + id; ok(id + ' has its own sound', r.filter(n => n === f).length === 1 && !r.some(n => /!$/.test(n)), r); await t.wait(70);
  }
  const two = await D(() => { const h = __dbg.World.hero, P = __dbg.P; __heard.length = 0; tSongs.counter(); const a = __heard.slice(); __heard.length = 0; P.skills.legion = 1; h.castT = 0; __dbg.SKILLS.spirit.cast(3); return [a, __heard.slice()]; });
  ok('counter and legion', two[0].join() === 'sfx_sk_counter' && two[1][0] === 'sfx_sk_legion', two);
  const v = await D(() => { const o = {}; for (const [k, d] of Object.entries(__dbg.ENEMIES)) if (!d.boss) { const x = tSongs.mobVoice({ d }); (o[x ? x[0] : '-'] = o[x ? x[0] : '-'] || []).push(d.name); } return o; });
  ok('monsters have voices', ['m_spider', 'm_ghoul', 'm_wolf', 'm_skel', 'm_golem', 'm_rat', 'm_bat', 'm_slime', 'm_ghost'].every(n => v[n]), v['-']);
  await D(() => { __go('plains'); __heard.length = 0; const h = __dbg.World.hero; for (const id of ['slime', 'bat', 'wolf']) __dbg.spawnMon(id, h.x + 260, h.y + 64); }); await t.wait(4500);
  ok('heard near the hero', await D(() => __heard.some(n => /^sfx_m_\w+$/.test(n))), await D(() => __heard.filter(n => /sfx_m_/.test(n))));
  const more = await D(async () => { const o = []; __heard.length = 0; const h = __dbg.World.hero; h.inv = 0; h.st = {}; __dbg.World.mons.length = 0; tSongs.hurt(5, 'mag', null, { poison: 1 }); o.push(__heard.includes('sfx_debuff')); tSongs.float(h.x, h.y, '빗나감', '#ccc'); o.push(__heard.includes('sfx_miss')); tSongs.haz({ x: h.x + 900, y: 0, w: 10, h: 10, life: 0.1, atk: 1, draw: 'laser' }); o.push(__heard.includes('sfx_beam')); return o; });
  ok('poison, a miss, a beam', more.every(Boolean), more);
  await D(() => { __heard.length = 0; __dbg.World.hero.inv = 0; __dbg.P.hp = 0; __dbg.heroDown ? __dbg.heroDown() : 0; }); await t.wait(1200);
  ok('game over notes', await D(() => __heard.includes('jg_gameover') && !__audio.mus), await D(() => __heard.slice(-4)));
  ok('no file is missing', await D(() => !Object.keys(__audio.bad).length), await D(() => Object.keys(__audio.bad)));
};
