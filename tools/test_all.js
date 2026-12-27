// Everything we can test, over and over:  node tools/test_all.js <outdir> [rounds=10] [at once=4] [port=8123] [only=regexp]
// One round = every scenario, random keys on all maps and menus, all three stories played to the end, losing to every boss, the phone screen.
// The random parts use the round number as their seed. A failure is run once more alone: "flaky" if it passes then, "FAIL" if not.
// Results go to <outdir>/results.jsonl; run the same command again to go on from there. Do not rebuild dist/ while it runs.
const { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const out = path.resolve(process.argv[2] || 'test_all'), rounds = +(process.argv[3] || 10), wide = +(process.argv[4] || 4), port = +(process.argv[5] || 8123), only = new RegExp(process.argv[6] || '.');
const root = path.join(__dirname, '..'), file = path.join(out, 'results.jsonl'); fs.mkdirSync(out, { recursive: true });
const done = new Set(fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(l => { const r = JSON.parse(l); return r.round + ':' + r.name; }) : []);

const jobs = r => {
  const L = fs.readdirSync(__dirname).filter(f => /^scenario_.*\.js$/.test(f)).map(f => ({ name: f.slice(9, -3), a: d => ['play.js', d, 'tools/' + f], good: /errors \(0\)/ }));
  L.push({ name: '~whole', a: d => ['whole.js', d, r, '123', 45], good: /: clean ·/, env: { IDLE: '600' }, min: 150 });
  for (let k = 0; k < 4; k++) L.push({ name: '~monkey' + k, a: () => ['monkey.js', k, 4, port, 12, r], good: /^part \d+: \d+ maps, 0 with notes, 0 errors/m, min: 40 });
  L.push({ name: '~monkeymenu', a: () => ['monkey.js', 0, 1, port, 12, r], good: /^part \d+: \d+ maps, 0 with notes, 0 errors/m, env: { MENU: '1' } });
  for (const t of ['lose', 'lose1']) for (let k = 0; k < 2; k++) L.push({ name: '~' + t + k, a: () => [t + '.js', k, 2, port], good: /^ok /m, min: 40 });
  if (port === 8123) L.push({ name: '~mobile', a: d => ['mobile_check.js', d], good: /errors \[\]/ });
  return L.filter(j => only.test(j.name));
};
const run = (j, r, again) => new Promise(res => {
  const d = path.join(out, 'r' + r, j.name + (again ? '_again' : '')); fs.mkdirSync(d, { recursive: true }); const t0 = Date.now(); let s = '';
  const p = spawn(process.execPath, j.a(d).map((x, i) => i ? String(x) : 'tools/' + x), { cwd: root, env: { ...process.env, PORT: port, ...j.env } });
  p.stdout.on('data', x => s += x); p.stderr.on('data', x => s += x);
  let late = 0; const T = setTimeout(() => { late = 1; if (process.platform === 'win32') spawn('taskkill', ['/T', '/F', '/PID', String(p.pid)]); else p.kill('SIGKILL'); }, (j.min || 15) * 60000);
  p.on('close', code => { clearTimeout(T); fs.writeFileSync(path.join(d, 'log.txt'), s); const bad = late || code || !j.good.test(s) || /^(check: )?BAD\b/m.test(s);
    res({ bad: !!bad, sec: Math.round((Date.now() - t0) / 1000), why: bad ? (late ? ['timeout'] : []).concat(s.split('\n').filter(l => /BAD|ERR |errors? ?\(?[1-9]|error:|stuck|scenario:|Error/i.test(l)).slice(0, 8)).map(l => l.slice(0, 300)) : undefined }); });
});
(async () => {
  const srv = spawn(process.execPath, ['tools/serve.js', 'dist', port], { cwd: root, stdio: 'ignore' }); let gone = 0; srv.on('exit', () => gone = 1);
  await new Promise(r => setTimeout(r, 1500)); if (gone) { console.log('port ' + port + ' is taken'); process.exit(2); }
  const note = o => { fs.appendFileSync(file, JSON.stringify(o) + '\n'); };
  for (let r = 1; r <= rounds; r++) {
    const todo = jobs(r).filter(j => !done.has(r + ':' + j.name)), solo = todo.filter(j => /^balance/.test(j.name)), q = todo.filter(j => !solo.includes(j)).sort((a, b) => (b.min || 0) - (a.min || 0)), fails = [], t0 = Date.now(); let flaky = 0, dead = 0;
    const one = async j => { const x = await run(j, r); if (x.bad) fails.push([j, x]); else note({ round: r, name: j.name, res: 'ok', sec: x.sec }); };
    await Promise.all(Array.from({ length: wide }, async () => { while (q.length) await one(q.shift()); }));
    for (const j of solo) await one(j);
    for (const [j, x] of fails) { const y = await run(j, r, 1), res = y.bad ? 'FAIL' : 'flaky'; y.bad ? dead++ : flaky++; note({ round: r, name: j.name, res, sec: x.sec, why: x.why, again: y.why }); console.log(`${res} round ${r} ${j.name}: ${(x.why || []).join(' | ').slice(0, 300)}`); }
    console.log(`round ${r}: ${todo.length} tests, ${dead} FAIL, ${flaky} flaky, ${Math.round((Date.now() - t0) / 60000)} min`);
  }
  srv.kill(); const R = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)), c = k => R.filter(x => x.res === k).length;
  console.log(`--- all: ${R.length} runs, ok ${c('ok')}, flaky ${c('flaky')}, FAIL ${c('FAIL')} ---`);
})();
