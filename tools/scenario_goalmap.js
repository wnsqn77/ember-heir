// 지도의 「갈 곳」 한 줄: 할 일마다 장소가 잡히고 길이 이어지는지, 이야기 편에서는 안 나오는지
module.exports = async (t) => {
  const D = (f, a) => t.ev(f, a), ok = (n, v, x = '') => console.log((v ? 'ok   ' : 'BAD  ') + n, x);
  await t.wait(500); await D(() => localStorage.clear()); await t.key('ok'); await t.wait(300); await t.key('ok'); await t.wait(300); await t.skip(400);
  const base = { stolen: 1, intro: 1, proDone: 1, proPatrol: 1, proLamp: 1 };
  const line = (fl, map) => D(([fl, map]) => { const d = __dbg, P = d.P; P.flags = Object.assign({}, fl); d.MAPS[map].onEnter = null; d.Game.stack = [d.WorldMode]; d.World.load(map); d.World.busy = 0; return [d.placeLine(), d.goalMaps(), d.questList()[0][1]]; }, [fl, map]);
  const C = [
    ['temple first', {}, 'village', 'temple', /문으로/], ['wind shrine from the village', base, 'village', 'windshrine|temple|village', null],
    ['mines', { ...base, ember1: 1, mainSeal: 1, gateMine: 1, tombDone: 1 }, 'plains', 'mines2', null],
    ['snow shrine', { ...base, ember1: 1, ember2: 1, gateMine: 1, gateSnow: 1, beacon1: 1, beacon2: 1, beacon3: 1, havenRaid: 1, confess: 1 }, 'village', 'snow2', /오른쪽 끝/],
    ['frost village', { ...base, ember1: 1, ember2: 1, ember3: 1, gateMine: 1, gateSnow: 1, archiveDone: 1, frostQ: 1, fvMelt1: 1 }, 'tomb', 'frost2', /맵 \d+개 너머/],
  ];
  for (const [n, f, m, to, re] of C) { const [l, g, q] = await line(f, m); ok(n, g.length && g.every(x => to.split('|').includes(x)) && l.startsWith('갈 곳: ') && (!re || re.test(l)), `${l}  <- ${q}`); }
  // every main-task sentence in the source has a place
  const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..', 'src'), S = [];
  for (const f of fs.readdirSync(dir)) { if (/zz0_|kaelrun/.test(f)) continue; for (const l of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) { if (!/q\[0\]\[1\] = /.test(l) && !/^\s+: .*['`].*자\.?.*['`];$/.test(l) && !/^  (else )?if \(!f\.\w+\) main = /.test(l)) continue; const k = l.slice(l.indexOf('main = ') >= 0 ? l.indexOf('main = ') : l.search(/q\[0\]\[1\] = |^\s+: /)); for (const m of k.matchAll(/'([^'\\]{12,})'|`([^`]{12,})`/g)) { const x = m[1] || m[2]; if (/[가-힣]/.test(x) && /주 임무|자\.|자 |기다린다|묻자|과제/.test(x)) S.push([f, x]); } } }
  const none = await D(S => S.filter(([, x]) => !__dbg.GOAL_AT.some(([re]) => re.test(x))), S); ok(`${S.length} task sentences have a place`, S.length > 15 && !none.length, JSON.stringify(none).slice(0, 900));
  const h = await line({ ...base, ember1: 1, ember2: 1, ember3: 1, gateMine: 1, gateSnow: 1, archiveDone: 1, frostQ: 1, fvMelt1: 1 }, 'frost2'); ok('already there', /바로 여기/.test(h[0]), h[0]);
  await line(C[4][1], 'tomb'); await t.key('menu'); await t.wait(200); for (let i = 0; i < 7; i++) await t.key('down', 60); await t.key('ok'); await t.wait(300);
  ok('the map shows the line', await D(() => !!(__dbg.top && __dbg.top.placeLine))); await t.shot('goalmap');
  ok('no line in a tale', (await D(() => { const P = __dbg.P, o = P.tale; P.tale = 'k1'; let r; try { r = __dbg.placeLine(); } finally { P.tale = o; } return r; })) === '');
  // the task line at the top left stays the task itself (2026-12-27: a second function with the same name had put the place there)
  const hud = await D(async ([a, b]) => { const d = __dbg, P = d.P, out = []; for (const [tale, map, fl] of [['', 'village', b], ['k1', 'village', {}]]) { P.flags = Object.assign({}, fl); P.tale = tale; d.Game.stack = [d.WorldMode]; d.World.load(map); d.World.busy = 0; out.push([d.goalLine(), d.questList()[0][1]]); } P.tale = ''; return out; }, [0, C[2][1]]);
  hud.forEach(([l, q], i) => ok('task line ' + (i ? 'in a tale' : 'in part 1'), l.length > 3 && q.startsWith(l) && !l.startsWith('갈 곳'), l));
};
