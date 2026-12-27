# The Windows folder and its zip, made on any system (called by make_release.sh):
#   release_win.py <checkout> <work: has dist/> <electron win32 zip> <folder with resedit> <out.zip> <stamp>
# = Electron's own Windows release + the game in resources/app (the same main.js as the native build of tools/build_pc.js).
import hashlib, json, os, shutil, subprocess, sys, zipfile
root, work, ezip, tools, out, stamp = sys.argv[1:7]
NAME, EXE = '잿불의계승자', 'EmberHeir.exe'  # the .exe keeps a plain name; the folder and the window have the Korean one
top = os.path.join(work, 'win', NAME); shutil.rmtree(top, ignore_errors=True); os.makedirs(top)
with zipfile.ZipFile(ezip) as z: z.extractall(top)
os.rename(os.path.join(top, 'electron.exe'), os.path.join(top, EXE))
os.remove(os.path.join(top, 'resources', 'default_app.asar'))
loc = os.path.join(top, 'locales')
for f in os.listdir(loc):  # words of Chromium's own menus: Korean and English are enough
    if f not in ('ko.pak', 'en-US.pak'): os.remove(os.path.join(loc, f))
app = os.path.join(top, 'resources', 'app'); os.makedirs(app)
pk = json.load(open(os.path.join(root, 'desktop', 'package.json'), encoding='utf-8'))
# name and productName as in the native build: the saves (%APPDATA%) stay the same
json.dump({k: pk[k] for k in ('name', 'productName', 'version', 'description', 'main', 'author', 'license') if k in pk}, open(os.path.join(app, 'package.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
for f in [f for f in os.listdir(os.path.join(root, 'desktop')) if f.endswith('.js')] + ['icon.png']: shutil.copy(os.path.join(root, 'desktop', f), app)
shutil.copytree(os.path.join(work, 'dist'), os.path.join(app, 'app'))
note = f'''잿불의 계승자 {stamp}

실행: 압축을 모두 푼 다음 {EXE} 를 두 번 누르세요. (압축 파일 안에서 바로 열면 실행되지 않습니다.)
「Windows의 PC 보호」 창이 뜨면 [추가 정보] → [실행]을 누르세요. 서명하지 않은 프로그램이라 나오는 안내입니다.
F11 또는 Alt+Enter: 전체 화면.
기록은 이 PC의 %APPDATA%\\{pk.get("productName", pk["name"])} 에 남습니다. 폴더를 지우거나 새 판으로 바꿔도 이어집니다.
'''
open(os.path.join(top, '먼저 읽어 주세요.txt'), 'w', encoding='utf-8-sig', newline='\r\n').write(note)
r = subprocess.run(['node', os.path.join(root, 'tools', 'release_exe.mjs'), tools, os.path.join(top, EXE), os.path.join(root, 'desktop', 'icon.ico'), pk['version'], '잿불의 계승자', EXE])
if r.returncode: print('WARNING: the .exe keeps the Electron icon and name (see above); the game itself is complete')
sha = lambda b: hashlib.sha256(b).hexdigest()
want = {}
if os.path.exists(out): os.remove(out)
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as z:  # python marks Korean names as UTF-8 (flag 0x800), which Windows Explorer reads
    for d, _, fs in sorted(os.walk(top)):
        for f in sorted(fs):
            p = os.path.join(d, f); a = os.path.relpath(p, os.path.dirname(top)).replace(os.sep, '/'); z.write(p, a); want[a] = sha(open(p, 'rb').read())
with zipfile.ZipFile(out) as z:  # read it back
    got = {i.filename: sha(z.read(i)) for i in z.infolist()}
    odd = [i.filename for i in z.infolist() if not i.filename.isascii() and not i.flag_bits & 0x800]
if got != want or odd: raise SystemExit('release_win: the zip does not match the folder')
for f in (EXE, 'ffmpeg.dll', 'icudtl.dat', 'resources.pak', 'v8_context_snapshot.bin', 'resources/app/main.js', 'resources/app/app/index.html', 'locales/ko.pak'):
    if f'{NAME}/{f}' not in got: raise SystemExit('release_win: missing ' + f)
print(f'{len(got)} files, {os.path.getsize(out) / 1e6:.0f} MB zipped, {sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(top) for f in fs) / 1e6:.0f} MB unpacked')
