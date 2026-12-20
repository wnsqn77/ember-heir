// Cross-platform PC build (Windows, macOS, Linux). Same steps as tools/build_pc.sh.
// Usage: node tools/build_pc.js [win|linux|all|run]
//   default on Windows: win (installer + zip, made natively, with exe metadata), elsewhere: linux
//   run: build the web game, copy it into desktop/app and start the game window (no packaging)
const { execSync } = require('child_process');
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..');
const sh = (cmd, cwd = root) => execSync(cmd, { cwd, stdio: 'inherit', shell: true });
const mode = process.argv[2] || (process.platform === 'win32' ? 'win' : 'linux');
const py = ['python3', 'python', 'py'].find(c => { try { execSync(c + ' --version', { stdio: 'ignore' }); return true; } catch (e) { return false; } });
if (!py) { console.error('Python 3 is needed for build.py'); process.exit(1); }
sh(py + ' build.py');
const app = path.join(root, 'desktop', 'app');
fs.rmSync(app, { recursive: true, force: true });
fs.cpSync(path.join(root, 'dist'), app, { recursive: true });
fs.rmSync(path.join(app, 'tiletest.html'), { force: true });
const desk = path.join(root, 'desktop');
if (!fs.existsSync(path.join(desk, 'node_modules'))) sh('npm install --no-audit --no-fund', desk);
// Electron's own postinstall sometimes leaves dist/ empty (seen on Windows under a OneDrive/Korean path): unpack it ourselves.
const el = path.join(desk, 'node_modules', 'electron');
if (!fs.existsSync(path.join(el, 'path.txt'))) {
  try { sh('node install.js', el); } catch (e) {}
  if (!fs.existsSync(path.join(el, 'path.txt')) && process.platform === 'win32') {
    const v = require(path.join(el, 'package.json')).version;
    const zip = execSync(`node -e "require('@electron/get').downloadArtifact({version:'${v}',artifactName:'electron',platform:'win32',arch:'x64'}).then(p=>console.log(p))"`, { cwd: desk }).toString().trim().split('\n').pop();
    sh(`powershell -NoProfile -Command "Expand-Archive -Path '${zip}' -DestinationPath '${path.join(el, 'dist')}' -Force"`);
    fs.writeFileSync(path.join(el, 'path.txt'), 'electron.exe');
  }
}
// Windows: keep the tool caches on the same drive as the project (Node fails to copy/rename across drives here),
// and unpack 7z tool bundles ourselves when 7za cannot create their macOS symlinks (no admin / developer mode).
if (process.platform === 'win32') {
  process.env.ELECTRON_BUILDER_CACHE = path.join(desk, '.cache', 'builder');
  process.env.electron_config_cache = path.join(desk, '.cache', 'electron');
}
function fixToolCache() {
  const c = process.env.ELECTRON_BUILDER_CACHE; if (!c || !fs.existsSync(c)) return;
  const z = path.join(desk, 'node_modules', '7zip-bin', 'win', 'x64', '7za.exe');
  const want = { winCodeSign: 'winCodeSign-2.6.0', nsis: 'nsis-3.0.4.1', 'nsis-resources': 'nsis-resources-3.4.1' };
  for (const [dir, final] of Object.entries(want)) {
    const d = path.join(c, dir); if (!fs.existsSync(d) || fs.existsSync(path.join(d, final))) continue;
    const a = fs.readdirSync(d).find(f => f.endsWith('.7z')); if (!a) continue;
    try { execSync(`"${z}" x -bd -y "${path.join(d, a)}" -o"${path.join(d, final)}"`, { stdio: 'ignore' }); } catch (e) { /* symlink errors only */ }
  }
}
const builder = cmd => { try { sh(cmd, desk); } catch (e) { fixToolCache(); sh(cmd, desk); } };
if (mode === 'run') sh('npm start', desk);
else if (mode === 'win') builder(process.platform === 'win32' ? 'npx electron-builder --win nsis zip --x64 --publish never -c.win.signAndEditExecutable=true' : 'npm run dist:win');
else if (mode === 'linux') sh('npm run dist:linux', desk);
else { sh('npm run dist:win', desk); sh('npm run dist:linux', desk); }
console.log('done: see desktop/release/');
