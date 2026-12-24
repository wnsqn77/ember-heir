// 「소리로 찾는 보물」: six rooms in solid rock, invisible until broken, wind near them, a real shot brings the wall down, the room stays open, the hero can walk in and take the chest
module.exports = async (t) => { await t.wait(700); const D = (f, a) => t.ev(f, a), ok = (n, c, x) => console.log((c ? 'ok   ' : 'BAD  ') + n, c || x === undefined ? '' : JSON.stringify(x));
  await D(() => localStorage.clear()); await t.key('ok'); await t.wait(400); await t.key('ok'); await t.wait(300); await t.skip(400);
  await D(() => { const d = __dbg; Object.assign(d.P.flags, { stolen: 1, intro: 1, igni: 1, ember1: 1, ember2: 1, shrineDone: 1, thinTip: 1, chSeen: {} }); d.P.lv = 12; Object.assign(d.P.base, { hp: 9000 }); d.P.hp = 9000; });
  const go = (id, tx, ty, face) => D(([id, tx, ty, face]) => { const W = __dbg.World; W.hero = null; W.load(id, 'L'); const h = W.hero; W.mons.forEach(m => { m.alive = false; m.respawn = false; }); h.x = tx * 32 + 4; h.y = (ty + 1) * 32 - h.h; h.face = face; h.inv = 99; }, [id, tx, ty, face]);
  const W6 = await D(() => tWind().W); let shots = 0;
  for (let i = 0; i < W6.length; i++) {
    const [id, wx, s, y] = W6[i]; await go(id, wx - s * 5, y, s); await t.wait(500);
    const a = await D(([wx, s, y]) => { const W = __dbg.World; let rock = 0, all = 0; for (let k = 0; k < 9; k++) for (let h = -1; h < 5; h++) { if (k === 8 && (h < 0 || h > 3)) continue; all++; /* the room and one layer around it */ if (W.tileAt(wx + s * k, y - h) === '#') rock++; } return { rock, all, open: W.tileAt(wx - s, y) !== '#', chest: W.ents.filter(e => /^wb/.test(e.id || '') && (!e.cond || e.cond())).length }; }, [wx, s, y]);
    ok(id + ' closed: solid rock, open side, chest hidden', a.rock === a.all && a.open && a.chest === 0, a); if (i % 2 === 0) await t.shot('closed' + i);
    await D(([wx, s, y]) => { const h = __dbg.World.hero; h.x = (wx - s * 3) * 32; h.y = (y + 1) * 32 - h.h; h.vx = 0; h.face = s; }, [wx, s, y]); for (let k = 0; k < 4 && await D(() => tWind().now !== null); k++) { await t.key('atk', 60); await t.wait(500); } if (i % 2 === 0) await t.shot('open' + i);
    ok(id + ' a real shot opens it', await D(i => __dbg.P.flags['wb' + (i + 1)] === 1, i), await D(() => [__dbg.World.hero.x / 32, __dbg.World.hero.y / 32]));
    await t.wait(300); for (let k = 0; k < 10 && await D(() => __dbg.World.busy); k++) { await t.key('ok', 50); await t.wait(150); } let x = 0; for (let k = 0; k < 6; k++) { await t.key(s < 0 ? 'left' : 'right', 400); x = await D(() => __dbg.World.hero.x / 32); if (s < 0 ? x < wx - 4.6 : x > wx + 5) break; } ok(id + ' walk in', s < 0 ? x < wx - 3 : x > wx + 3, [x, wx]);
    await D(([wx, s]) => { const h = __dbg.World.hero; h.x = (wx + s * 6) * 32 + 4; h.vx = 0; }, [wx, s]); await t.wait(200); await t.key('up', 60); await t.wait(400); if (i % 2 === 0) await t.shot('chest' + i); for (let k = 0; k < 10; k++) { await t.key('ok', 50); await t.wait(120); if (!(await D(() => __dbg.World.busy))) break; }
    ok(id + ' chest', !!(await D(i => __dbg.P.flags['chest_wb' + (i + 1)], i)));
  }
  await go('plains', 18, 28, -1); await t.wait(300); ok('stays open', await D(() => __dbg.World.tileAt(15, 28)) !== '#' && await D(() => tWind().now) === null);
  ok('all six give the earring once', await D(() => __dbg.P.flags.wbAll === 1 && (JSON.stringify(__dbg.P).match(/windcharm/g) || []).length === 1), await D(() => JSON.stringify(__dbg.P).match(/.{30}windcharm.{10}/g)));
  ok('quest log', await D(() => __dbg.questList().some(q => q[0] === '바람이 새는 벽' && q[2] === true)));
};
