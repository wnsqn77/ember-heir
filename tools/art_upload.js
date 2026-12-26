// 제미나이가 준 그림과 음악을 GitHub에 올리는 도구. 「그림올리기.bat」을 두 번 누르면 켜지고, 켜 둔 동안 1분마다 살핀다.
//   node tools/art_upload.js           한 번만 올리고 끝낸다
//   node tools/art_upload.js --watch   켜 둔 동안 1분마다 살핀다
//   node tools/art_upload.js --dry     무엇을 올릴지 보여 주기만 한다
// 보는 곳: ① 그림넣는곳/ (받은 그림·음악·zip을 여기에 끌어다 놓는다) ② assets/design/raw/gemini/ (제미나이가 직접 저장하는 곳)
// 작업 폴더의 다른 파일은 건드리지 않는다: 깨끗한 사본(.git 안)에서 커밋하고 올린다. 그림과 음악이 아닌 파일은 올리지 않는다(저장소가 공개라서).
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.resolve(__dirname, '..'), RAW = 'assets/design/raw/gemini', DROP = path.join(ROOT, '그림넣는곳'), DONE = path.join(DROP, '올린것');
const PIC = /\.(png|webp|gif|jpe?g)$/i, SND = /\.(ogg|mp3|wav|m4a|flac)$/i, REST = 15000, BIG = 50e6, args = process.argv.slice(2), dry = args.includes('--dry');
const say = s => console.log(`[${new Date().toLocaleTimeString('ko-KR')}] ${s}`);
function git(a, cwd = ROOT, soft) {
  const r = spawnSync('git', a, { cwd, encoding: 'buffer', maxBuffer: 1 << 28, env: Object.assign({}, process.env, { LC_ALL: 'C' }) });
  if (r.error) throw new Error('git을 찾지 못했다. Git for Windows를 먼저 설치해야 한다.');
  if (r.status !== 0 && !soft) throw new Error(`git ${a[0]} 실패: ${r.stderr.toString().trim().split('\n').slice(-3).join(' / ')}`);
  return { ok: r.status === 0, out: r.stdout.toString('utf8'), buf: r.stdout, err: r.stderr.toString() };
}
const list = s => s.split('\0').filter(Boolean), hash = f => git(['hash-object', '--no-filters', f]).out.trim();
function walk(d, skip, out = []) { if (fs.existsSync(d)) for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (f === skip) continue; if (e.isDirectory()) walk(f, skip, out); else if (e.isFile()) out.push(f); } return out; }
const settled = f => { const s = fs.statSync(f); return s.size > 0 && Date.now() - s.mtimeMs > REST; }; // 아직 받는 중인 파일은 다음에
const target = name => RAW + (SND.test(name) ? '/music/' : '/') + name;
function unzip(f) { // 그림과 음악만 꺼낸다. 폴더는 펴서 이름만 쓴다
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ember-art-')); let r = spawnSync('tar', ['-xf', f, '-C', tmp]); if (r.error || r.status !== 0) r = spawnSync('unzip', ['-q', '-o', f, '-d', tmp]);
  if (r.error || r.status !== 0) { fs.rmSync(tmp, { recursive: true, force: true }); say(`압축을 풀지 못했다: ${path.basename(f)} — 직접 풀어서 넣어 주세요.`); return null; } return tmp;
}
function gather(main) { // [{ src, dst, from }] : 아직 GitHub에 없는 것
  const jobs = [], used = new Set(), tmps = [], moves = [];
  const add = (src, name, dst) => { // 같은 그림이면 넘기고, 이름만 같고 다른 그림이면 _v2, _v3
    if (!PIC.test(name) && !SND.test(name)) return false; if (fs.statSync(src).size > BIG) { say(`너무 크다(50MB 넘음): ${name}`); return false; }
    const h = hash(src); let d = dst || target(name); const x = path.extname(d), b = d.slice(0, -x.length); for (let n = 2; main.has(d) || used.has(d); n++) { if (main.get(d) === h) return true; d = `${b}_v${n}${x}`; } used.add(d); jobs.push({ src, dst: d }); return true;
  };
  for (const f of walk(DROP, DONE)) {
    const n = path.basename(f); if (/^(\.|~|desktop\.ini$|thumbs\.db$|읽어보세요)/i.test(n)) continue; if (!settled(f)) continue;
    if (/\.zip$/i.test(n)) { const t = unzip(f); if (!t) continue; tmps.push(t); let k = 0; for (const g of walk(t)) if (fs.lstatSync(g).isFile() && !/^\._/.test(path.basename(g)) && add(g, path.basename(g))) k++; if (k) moves.push(f); else say(`안에 그림이나 음악이 없다: ${n}`); }
    else if (add(f, n)) moves.push(f); else say(`그림이나 음악이 아니라서 두고 간다: ${n}`);
  }
  // 제미나이가 폴더에 바로 저장한 것: 새 파일
  for (const p of list(git(['ls-files', '-z', '--others', '--exclude-standard', '--', RAW]).out)) { const f = path.join(ROOT, p); if (settled(f) && add(f, path.basename(p), p)) moves.push(f); }
  // 같은 이름으로 다시 그린 것. 그 사이 GitHub 쪽도 바뀌었으면 건드리지 않는다
  for (const p of list(git(['diff', '-z', '--name-only', '--diff-filter=M', 'HEAD', '--', RAW]).out)) { const f = path.join(ROOT, p); if (!(PIC.test(p) || SND.test(p)) || !settled(f) || used.has(p)) continue; const old = git(['rev-parse', `HEAD:${p}`]).out.trim(), h = hash(f), now = main.get(p); if (h === now) continue; if (now !== old) { say(`GitHub에서도 바뀌어서 두고 간다: ${p}`); continue; } used.add(p); jobs.push({ src: f, dst: p }); }
  // 커밋은 했는데 올리지 못한 것
  for (const p of list(git(['diff', '-z', '--name-only', '--diff-filter=A', 'origin/main...HEAD', '--', RAW], ROOT, 1).out)) { if (!(PIC.test(p) || SND.test(p)) || main.has(p) || used.has(p)) continue; used.add(p); jobs.push({ blob: `HEAD:${p}`, dst: p }); }
  return { jobs, tmps, moves };
}
function once() {
  const hour = +new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Seoul', hour: '2-digit', hourCycle: 'h23' }).format(new Date()); if (hour === 21 && !dry && !args.includes('--now')) { say('밤 9시대는 PC 테스트 시간이라 쉰다. 10시에 다시 올린다.'); return 0; }
  fs.mkdirSync(DROP, { recursive: true }); git(['fetch', '-q', 'origin', 'main']);
  const main = new Map(list(git(['ls-tree', '-r', '-z', 'origin/main', '--', RAW]).out).map(l => { const [a, p] = l.split('\t'); return [p, a.split(' ')[2]]; })), G = gather(main);
  try {
    if (dry) { for (const j of G.jobs) say(`올릴 것: ${j.dst}`); if (!G.jobs.length) say('올릴 것이 없다.'); return G.jobs.length; }
    if (G.jobs.length) {
      const W = path.join(git(['rev-parse', '--absolute-git-dir']).out.trim(), 'art-upload'); git(['worktree', 'remove', '--force', W], ROOT, 1); fs.rmSync(W, { recursive: true, force: true }); git(['worktree', 'prune']); git(['worktree', 'add', '-q', '--detach', '--no-checkout', W, 'origin/main']);
      try {
        git(['reset', '-q'], W); for (const j of G.jobs) { const f = path.join(W, j.dst); fs.mkdirSync(path.dirname(f), { recursive: true }); if (j.blob) fs.writeFileSync(f, git(['cat-file', 'blob', j.blob]).buf); else fs.copyFileSync(j.src, f); }
        git(['add', '-f', '--', ...G.jobs.map(j => j.dst)], W);
        const no = [...new Set(G.jobs.map(j => (/REQ-(?:ART|MUS)-\d+/.exec(j.dst) || [])[0]).filter(Boolean))]; git(['-c', 'user.name=Gemini Design Team', '-c', 'user.email=design-team@ember-heir.local', 'commit', '-q', '--no-verify', '-m', `제미나이: 그림과 소리 ${G.jobs.length}개${no.length ? ` (${no.slice(0, 8).join(', ')}${no.length > 8 ? ' 등' : ''})` : ''}`], W);
        for (let k = 0; ; k++) { const r = git(['push', '-q', 'origin', 'HEAD:main'], W, 1); if (r.ok) break; if (k >= 3) throw new Error(`올리지 못했다. 다음에 다시 해 본다. ${r.err.trim().split('\n').slice(-2).join(' / ')}`); git(['fetch', '-q', 'origin', 'main'], W); git(['-c', 'user.name=Gemini Design Team', '-c', 'user.email=design-team@ember-heir.local', 'rebase', '-q', 'origin/main'], W); }
      } finally { git(['worktree', 'remove', '--force', W], ROOT, 1); }
      for (const j of G.jobs) say(`올렸다: ${j.dst}`); say(`모두 ${G.jobs.length}개. 개발팀이 다음 정각 무렵에 게임에 넣는다.`);
    }
    // 올라간 원본은 그림넣는곳/올린것 으로 옮긴다(지우지 않는다). 폴더에 있던 것은 다음에 최신을 받을 때 다시 생긴다
    if (G.moves.length) { fs.mkdirSync(DONE, { recursive: true }); for (const f of G.moves) { const x = path.extname(f), b = path.basename(f, x); let d = path.join(DONE, b + x); for (let n = 2; fs.existsSync(d); n++) d = path.join(DONE, `${b} (${n})${x}`); try { fs.renameSync(f, d); } catch (e) { say(`옮기지 못했다(다른 프로그램이 쓰는 중): ${path.basename(f)}`); } } }
    return G.jobs.length;
  } finally { for (const t of G.tmps) fs.rmSync(t, { recursive: true, force: true }); }
}
if (args.includes('--watch')) {
  say('켜졌다. 이 창을 켜 두면 1분마다 살펴서 올린다. 끄려면 창을 닫는다.'); say(`받은 그림과 zip을 넣는 곳: ${DROP}`); let last = '';
  const turn = () => { try { once(); last = ''; } catch (e) { if (e.message !== last) say(last = e.message); } setTimeout(turn, 60000); }; turn();
} else { try { if (!once() && !dry) say('올릴 새 그림이 없다.'); } catch (e) { say(e.message); process.exitCode = 1; } }
