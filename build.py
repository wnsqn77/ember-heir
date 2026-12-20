import glob, os, json, shutil
U = {'encoding': 'utf-8'}  # Windows default is cp949: always read/write UTF-8
man = json.load(open('assets/game/manifest.json', **U))
src = 'const ASSET_MAN = ' + json.dumps(man, separators=(',', ':')) + ';\n'
src += ''.join(open(f, **U).read() + '\n' for f in sorted(glob.glob('src/*.js')))
t = open('template.html', **U).read()
out = t.replace('/*__GAME__*/', '{\n' + src + '\n}')
os.makedirs('dist/assets', exist_ok=True)
open('dist/index.html', 'w', newline='\n', **U).write(out)
for v in man.values(): shutil.copy('assets/game/' + v['file'], 'dist/assets/' + v['file'])
shutil.copytree('assets/fonts', 'dist/fonts', dirs_exist_ok=True)  # Galmuri (OFL), dist/ is not in git
print(len(out), 'bytes,', len(man), 'assets')
