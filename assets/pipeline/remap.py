"""Ramp-aware palette mapping: move a sprite into the game's 32 colours without losing its shading.

The game snaps every pixel to the nearest palette colour. For saturated art that splits one material
across unrelated ramps (a magenta robe becomes half red, half blue) and merges shades (a 6-step slime
becomes 2 steps). This script instead:
  1. sorts the sprite's colours into hue groups (grey, brown, fire, green, ice, violet),
  2. gives each group one palette ramp (ART_GUIDE.md section 3, extended with ink and white ends),
  3. maps colours by lightness, keeping their order and keeping different shades apart.
Every output pixel is an exact palette colour, so the game's own snap leaves it unchanged.

usage: python3 assets/pipeline/remap.py OUT_DIR [--preview DIR] [--ramp hue=ramp ...] [--contrast 0..1] FILE ...
  --ramp violet=ink   send a hue group to another ramp for these files (groups: grey brown fire green ice violet)
  --contrast 0.5      how far to stretch each group's lightness range onto its ramp (0 = keep, 1 = full)
"""
import argparse, colorsys, glob, math, os, sys
from collections import Counter
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pal import hex_rgb, rgb_lab, preview, nearest

RAMP_HEX = {
    'grey':   ['#0d0a14', '#1e1830', '#342a48', '#4e4264', '#6e6284', '#9a90aa', '#d4cede', '#fffaf0'],
    'brown':  ['#0d0a14', '#2a1a18', '#4a2e22', '#6e4630', '#94663e', '#bf9058', '#e6c48e', '#fffaf0'],
    'fire':   ['#0d0a14', '#2a1a18', '#5a1424', '#8e2230', '#c63a34', '#ef6a3a', '#ffa630', '#ffe070', '#fffaf0'],
    'green':  ['#0d0a14', '#1c3024', '#30502e', '#52783a', '#8cae52', '#ffe070', '#fffaf0'],
    'ice':    ['#0d0a14', '#121c38', '#1e3458', '#2e5284', '#4a7eb6', '#82b6e2', '#c4e8ff', '#fffaf0'],
    'violet': ['#0d0a14', '#1e1830', '#3a2a5a', '#8a6aa0', '#d4cede', '#fffaf0'],
}
RAMPS = {k: [hex_rgb(h) for h in v] for k, v in RAMP_HEX.items()}
RAMP_L = {k: [rgb_lab(*c)[0] for c in v] for k, v in RAMPS.items()}


def group_of(rgb):
    """Hue group by HSV hue; low saturation = grey."""
    h, s, v = colorsys.rgb_to_hsv(*(c / 255 for c in rgb))
    if s < 0.22 or v < 0.10:
        return 'grey'
    d = h * 360
    if d < 15 or d >= 335:
        return 'fire'
    if d < 50:
        return 'brown' if (s < 0.65 or v < 0.55) else 'fire'
    if d < 70:
        return 'fire' if v > 0.75 and s > 0.5 else 'brown'
    if d < 170:
        return 'green'
    if d < 250:
        return 'ice'
    return 'violet'


def assign(cols, ramp, contrast):
    """cols: [(L, rgb)] sorted by L. Monotonic assignment to ramp indices by dynamic programming:
    cost = lightness error, plus a penalty when two clearly different shades share one index."""
    RL = RAMP_L[ramp]
    lo, hi = cols[0][0], cols[-1][0]
    # stretch the group's lightness range toward the ramp's usable range (skip the ink end for non-dark)
    tlo, thi = RL[1], RL[-2]
    def target(L):
        if hi - lo < 1:
            return L
        t = (L - lo) / (hi - lo)
        stretched = tlo + t * (thi - tlo)
        return L + (stretched - L) * contrast
    n, m = len(cols), len(RL)
    INF = float('inf')
    best = [[INF] * m for _ in range(n)]; back = [[0] * m for _ in range(n)]
    for j in range(m):
        best[0][j] = abs(target(cols[0][0]) - RL[j])
    for i in range(1, n):
        dL = cols[i][0] - cols[i - 1][0]
        for j in range(m):
            e = abs(target(cols[i][0]) - RL[j])
            for k in range(j + 1):
                pen = 0 if k < j else (max(0, dL - 4) * 2.5)  # same index for different shades
                v = best[i - 1][k] + e + pen
                if v < best[i][j]:
                    best[i][j] = v; back[i][j] = k
    j = min(range(m), key=lambda q: best[n - 1][q])
    out = [0] * n
    for i in range(n - 1, -1, -1):
        out[i] = j; j = back[i][j]
    return {cols[i][1]: RAMPS[ramp][out[i]] for i in range(n)}


def remap(im, override=None, contrast=0.25):
    im = im.convert('RGBA')
    cnt = Counter(c[:3] for c in (im.getpixel((x, y)) for x in range(im.width) for y in range(im.height)) if c[3] >= 128)
    groups = {}
    for c in cnt:
        L = rgb_lab(*c)[0]
        g = 'grey' if L < 9 else group_of(c)  # near-black outline stays ink
        g = (override or {}).get(g, g)
        groups.setdefault(g, []).append((L, c))
    table = {}
    for g, cols in groups.items():
        cols.sort()
        table.update(assign(cols, g, contrast))
    out = Image.new('RGBA', im.size)
    src, dst = im.load(), out.load()
    for y in range(im.height):
        for x in range(im.width):
            r, gg, b, a = src[x, y]
            if a >= 128:
                dst[x, y] = table[(r, gg, b)] + (255,)
    return out, {g: len(v) for g, v in groups.items()}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('out_dir'); ap.add_argument('files', nargs='+')
    ap.add_argument('--preview'); ap.add_argument('--ramp', action='append', default=[])
    ap.add_argument('--contrast', type=float, default=0.25)
    a = ap.parse_args()
    override = dict(r.split('=') for r in a.ramp)
    os.makedirs(a.out_dir, exist_ok=True)
    for f in sorted({f for g in a.files for f in glob.glob(g)}):
        im = Image.open(f)
        out, info = remap(im, override, a.contrast)
        out.save(os.path.join(a.out_dir, os.path.basename(f)))
        print(os.path.basename(f), info)
        if a.preview:
            os.makedirs(a.preview, exist_ok=True)
            src = im.convert('RGBA'); px = src.load()
            snap = Image.new('RGBA', src.size); sp = snap.load()
            for y in range(src.height):
                for x in range(src.width):
                    r, g, b, al = px[x, y]
                    if al >= 8:
                        sp[x, y] = nearest((r, g, b)) + (255,)
            w = min(src.width, 400); s = 3
            rows = [preview(i.crop((0, 0, w, src.height)), s) for i in (src, snap, out)]
            sheet = Image.new('RGBA', (rows[0].width, sum(r.height + 4 for r in rows)), (0, 0, 0, 255))
            y = 0
            for r in rows:
                sheet.paste(r, (0, y)); y += r.height + 4
            sheet.save(os.path.join(a.preview, 'remap_' + os.path.basename(f)))


if __name__ == '__main__':
    main()
