import glob, os, json, shutil
man = json.load(open('assets/game/manifest.json'))
src = 'const ASSET_MAN = ' + json.dumps(man, separators=(',', ':')) + ';\n'
src += ''.join(open(f).read() + '\n' for f in sorted(glob.glob('src/*.js')))
t = open('template.html').read()
out = t.replace('/*__GAME__*/', '{\n' + src + '\n}')
os.makedirs('dist/assets', exist_ok=True)
open('dist/index.html', 'w').write(out)
for v in man.values(): shutil.copy('assets/game/' + v['file'], 'dist/assets/' + v['file'])
print(len(out), 'bytes,', len(man), 'assets')
