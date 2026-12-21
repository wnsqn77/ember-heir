# Gemini parallax backgrounds (REQ-ART-018~020) -> 272-wide layers drawn 3x by drawBG.
# 1) cover the generator's sparkle watermark (bottom right) with the strip just left of it
# 2) magenta -> transparent  3) BOX-reduce to width 272, hard alpha
# usage: python3 assets/pipeline/bg_gemini.py
import sys
from PIL import Image

RAW = 'assets/design/raw/gemini/REQ-ART-%s_%s.png'
OUT = 'assets/game/%s.png'
SETS = {'005': 'frostvale', '018': 'citadel', '019': 'cave', '020': 'throne'}
W = 272
DIM = {'back': 0.9, 'middle': 0.62, 'front': 0.72}  # keep the play layer (platforms) brighter than the backdrop

def bg(c): return c[3] < 128 or (c[0] > 180 and c[2] > 180 and c[1] < 90)
# 005 has thin branches against the magenta: also key the darker magenta fringe left between them
def bg_wide(c): return bg(c) or (c[0] > 110 and c[2] > 110 and c[1] < min(c[0], c[2]) - 60)

def fix(im, dim=1.0, key=None):
    key = key or bg
    w, h = im.size
    x0, x1, y0, y1 = int(w * 0.87), int(w * 0.95), int(h * 0.76), int(h * 0.91)
    patch = im.crop((x0 - (x1 - x0), y0, x0, y1)); im.paste(patch, (x0, y0))
    p = im.load()
    for y in range(h):
        for x in range(w):
            if key(p[x, y]): p[x, y] = (0, 0, 0, 0)
    s = W / w; nw, nh = W, round(h * s)
    r = im.convert('RGBa').resize((nw, nh), Image.BOX).convert('RGBA'); rp = r.load()
    for y in range(nh):
        for x in range(nw):
            c = rp[x, y]; rp[x, y] = (int(c[0] * dim), int(c[1] * dim), int(c[2] * dim), 255) if c[3] >= 110 else (0, 0, 0, 0)
    return r

if __name__ == '__main__':
    only = sys.argv[1:]
    for req, name in SETS.items():
        if only and name not in only: continue
        for layer in ('back', 'middle', 'front'):
            out = fix(Image.open(RAW % (req, '%s_%s' % (name, layer))).convert('RGBA'), 1.0 if name == 'cave' else DIM[layer], bg_wide if req == '005' else None)
            key = 'g%s_%s' % (name, layer); out.save(OUT % key); print(key, out.size)
