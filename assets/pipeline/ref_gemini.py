# Refugee family (REQ-ART-025): Gemini walk strips (4 frames) and the crouch sheet (3 people) -> 64x64 game cells.
# One scale per person (still height / tallest walk frame), so the walk bob and the crouch keep their size.
# usage: python3 assets/pipeline/ref_gemini.py   (needs assets/pipeline/pixel_fix.py)
import os, subprocess, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from props_gemini import bg
from PIL import Image

RAW = 'assets/design/raw/gemini/REQ-ART-025_npc_ref_%s.png'
HST = {'father': 58, 'mother': 54, 'kid': 42}  # heights of the standing stills (pl_n_ref*.png)
TMP = tempfile.mkdtemp()

def span(im, axis):
    p = im.load(); W, H = im.size
    pts = [(x, y) for y in range(0, H, 2) for x in range(0, W, 2) if not bg(p[x, y])]
    v = [q[axis] for q in pts]; return min(v), max(v) + 1

def unmark(im):  # the sparkle watermark sits in the bottom-right corner
    p = im.load(); W, H = im.size
    for y in range(int(H * 0.74), int(H * 0.93)):
        for x in range(int(W * 0.86), W): p[x, y] = (255, 0, 255, 255)
    return im

def fix(im, h, out):
    a = os.path.join(TMP, 'in.png'); im.save(a)
    subprocess.run(['python3', 'assets/pipeline/pixel_fix.py', a, out, '--height', str(h), '--cell', '64x64', '--foot', '2'], check=True, capture_output=True)
    return Image.open(out).convert('RGBA')

scale = {}
for n, hs in HST.items():
    im = Image.open(RAW % (n + '_walk')).convert('RGBA'); fw = im.width // 4
    frames = [unmark(im.crop((f * fw, 0, f * fw + fw, im.height))) for f in range(4)]
    hr = [span(f, 1)[1] - span(f, 1)[0] for f in frames]; scale[n] = k = hs / max(hr)
    strip = Image.new('RGBA', (256, 64))
    for i, f in enumerate(frames): strip.alpha_composite(fix(f, round(hr[i] * k), os.path.join(TMP, 'o.png')), (i * 64, 0))
    strip.save('assets/game/pl_n_ref%s_walk.png' % n); print('walk', n)

im = unmark(Image.open(RAW % 'crouch').convert('RGBA')); p = im.load(); W, H = im.size
cols = [any(not bg(p[x, y]) for y in range(0, H, 2)) for x in range(W)]
segs, s = [], None
for x, v in enumerate(cols + [False]):
    if v and s is None: s = x
    if not v and s is not None:
        if x - s > 40: segs.append((s, x))
        s = None
for n, (a, b) in zip(['father', 'mother', 'kid'], segs):
    piece = im.crop((max(0, a - 4), 0, min(W, b + 4), H)); y0, y1 = span(piece, 1)
    fix(piece, round((y1 - y0) * scale[n]), 'assets/game/pl_n_ref%s_crouch.png' % n); print('crouch', n)
