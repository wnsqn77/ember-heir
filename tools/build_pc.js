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
if (mode === 'run') sh('npm start', desk);
else if (mode === 'win') sh(process.platform === 'win32' ? 'npx electron-builder --win nsis zip --x64 --publish never -c.win.signAndEditExecutable=true' : 'npm run dist:win', desk);
else if (mode === 'linux') sh('npm run dist:linux', desk);
else { sh('npm run dist:win', desk); sh('npm run dist:linux', desk); }
console.log('done: see desktop/release/');
