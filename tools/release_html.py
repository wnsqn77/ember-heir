# One HTML file from a built folder: python3 tools/release_html.py <dist> <out.html> <stamp>   (called by make_release.sh)
# Every file of assets/, music/ and fonts/ that this build uses goes in as text; a few lines in front of the game hand it
# out when the game asks for 'assets/x.png' or 'music/x.ogg', so src/ knows nothing about it.
#   pictures: data: addresses (from file:// a picture file "taints" the canvas and getImageData stops the game)
#   sounds:   blob: addresses, made when first asked for (the game copies the <audio> element for every hit)
import base64, json, os, re, sys
dist, out, stamp = sys.argv[1:4]
MIME = {'.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.ogg': 'audio/ogg', '.mp3': 'audio/mpeg',
        '.wav': 'audio/wav', '.json': 'application/json', '.woff2': 'font/woff2'}
b64 = lambda p: base64.b64encode(open(os.path.join(dist, p), 'rb').read()).decode()
t = open(os.path.join(dist, 'index.html'), encoding='utf-8').read()

# fonts: into the style sheet, and no address on the net
def font(m):
    return f"url('data:font/woff2;base64,{b64(m[1])}') format('woff2')"
t, nf = re.subn(r"url\('(fonts/[^']+\.woff2)'\) format\('woff2'\)(?:,url\('https?://[^']+'\) format\('woff2'\))?", font, t)
if not nf: raise SystemExit('release_html: no @font-face found in template.html, the way fonts are loaded changed')

files = {}
for d in ('assets', 'music'):
    for r, _, fs in os.walk(os.path.join(dist, d)):
        for f in fs:
            p = os.path.relpath(os.path.join(r, f), dist).replace(os.sep, '/'); e = os.path.splitext(f)[1].lower()
            if e not in MIME: print('left out (unknown kind):', p); continue
            files[p] = [MIME[e], b64(p)]
SHIM = r'''
{
  const made = {}, find = u => { let s = String(u); if (/^(data|blob|https?):/i.test(s)) return null; try { s = decodeURI(s); } catch (e) { } s = s.split(/[?#]/)[0].replace(/^(\.\/)+/, ''); return Object.prototype.hasOwnProperty.call(FILES, s) ? s : null; };
  const bytes = k => { const b = atob(FILES[k][1]), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return new Blob([a], { type: FILES[k][0] }); };
  const addr = u => { const k = find(u); return k == null ? u : made[k] || (made[k] = FILES[k][0].startsWith('image/') ? 'data:' + FILES[k][0] + ';base64,' + FILES[k][1] : URL.createObjectURL(bytes(k))); };
  for (const T of [HTMLImageElement, HTMLMediaElement]) { const d = Object.getOwnPropertyDescriptor(T.prototype, 'src'); Object.defineProperty(T.prototype, 'src', { configurable: true, enumerable: d.enumerable, get: d.get, set(v) { d.set.call(this, addr(v)); } }); }
  const A0 = window.Audio; window.Audio = function (u) { return u === undefined ? new A0() : new A0(addr(u)); }; window.Audio.prototype = A0.prototype;
  const f0 = window.fetch; window.fetch = function (u, o) { const k = typeof u === 'string' ? find(u) : null; return k == null ? f0.call(window, u, o) : Promise.resolve(new Response(bytes(k))); };
}
'''
one = f'<script>\nwindow.EMBER_BUILD={json.dumps(stamp)};{{\nconst FILES={json.dumps(files, separators=(",", ":"))};{SHIM}}}\n</script>\n'
i = t.rfind('<script>')  # the game itself is the last script of the template
if i < 0 or 'ASSET_MAN' not in t[i:i + 200]: raise SystemExit('release_html: the game script was not found where it should be')
t = t[:i] + one + t[i:]
head = t[:i]
left = re.findall(r'''(?:src|href)=["'](?!data:|#)[^"']+|url\((?!['"]?data:)[^)]{1,80}''', head)
if left: raise SystemExit('release_html: still points outside the file: ' + str(left[:5]))
open(out, 'w', encoding='utf-8', newline='\n').write(t)
print(f'{len(files)} files and {nf} fonts inside, {os.path.getsize(out) / 1e6:.1f} MB')
