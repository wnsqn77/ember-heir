"""Spell effect strips from PixelLab stills (assets/design/raw/pl_fx_*.png), drawn at 1x.

Motion is made with whole-pixel moves only (no scaling, no rotation):
  bolt  - 4 frames: the trail (left of the core) ripples up/down and shortens/lengthens
  burst - grows out from the centre (radius mask), then breaks up with an ordered dither
          while the colours cool one step per frame

usage: python3 tools/pl_fx_anim.py  -> assets/game/pl_fx_*.png
"""
import os
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'assets', 'design', 'raw')
OUT = os.path.join(ROOT, 'assets', 'game')
BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]


def still(name):
    im = Image.open(os.path.join(RAW, 'pl_%s.png' % name)).convert('RGBA')
    p = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = p[x, y]
            p[x, y] = (r, g, b, 255) if a >= 128 else (0, 0, 0, 0)
    return im.crop(im.getbbox())


def bolt(src):
    w, h = src.size; sp = src.load(); core = int(w * 0.62)
    fr = []
    for i in range(4):
        out = Image.new('RGBA', (w, h), (0, 0, 0, 0)); dp = out.load()
        cut = (0, 2, 4, 2)[i]  # trail length breathes
        for y in range(h):
            for x in range(w):
                c = sp[x, y]
                if not c[3]:
                    continue
                if x < core:
                    if x < cut and BAYER[y % 4][x % 4] < 10:
                        continue
                    dy = (1 if (x // 3 + i) % 2 else -1) if x < core - 4 and i % 2 else 0
                    ny = y + dy
                    if 0 <= ny < h:
                        dp[x, ny] = c
                else:
                    dp[x, y] = c
        fr.append(out)
    return fr


def cool(c, k):
    """one step towards ash: darker, a little less saturated."""
    r, g, b, a = c
    f = 1 - 0.16 * k
    m = (r + g + b) / 3
    return (int((r * 0.8 + m * 0.2) * f), int((g * 0.75 + m * 0.25) * f), int((b * 0.8 + m * 0.2) * f), a)


def burst(src, n_grow, n_fade):
    w, h = src.size; sp = src.load(); cx, cy = w / 2, h / 2
    R = max(((x - cx) ** 2 + (y - cy) ** 2) ** 0.5 for y in range(h) for x in range(w) if sp[x, y][3]) + 1
    fr = []
    for i in range(n_grow):
        r = R * (i + 1) / n_grow
        out = Image.new('RGBA', (w, h), (0, 0, 0, 0)); dp = out.load()
        for y in range(h):
            for x in range(w):
                c = sp[x, y]
                if c[3] and ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5 <= r:
                    dp[x, y] = c
        fr.append(out)
    for k in range(1, n_fade + 1):
        th = 16 * k / (n_fade + 1)
        out = Image.new('RGBA', (w, h), (0, 0, 0, 0)); dp = out.load()
        for y in range(h):
            for x in range(w):
                c = sp[x, y]
                # the middle burns out first, the rim lingers
                d = ((x - cx) ** 2 + (y - cy) ** 2) ** 0.5 / R
                if c[3] and BAYER[y % 4][x % 4] >= th * (1.25 - 0.5 * d):
                    dp[x, y] = cool(c, k)
        fr.append(out)
    return fr


def save(name, fr):
    w, h = fr[0].size
    out = Image.new('RGBA', (w * len(fr), h), (0, 0, 0, 0))
    for i, f in enumerate(fr):
        out.alpha_composite(f, (i * w, 0))
    out.save(os.path.join(OUT, 'pl_%s.png' % name))
    print('pl_%s.png' % name, w, h, len(fr))


if __name__ == '__main__':
    save('fx_firebolt', bolt(still('fx_firebolt')))
    if os.path.exists(os.path.join(RAW, 'pl_fx_icebolt2.png')):
        save('fx_icebolt', bolt(still('fx_icebolt2')))
    save('fx_firebolt_hit', burst(still('fx_fireboom'), 2, 4))
    save('fx_fireboom', burst(still('fx_fireboom'), 3, 5))
    save('fx_icebolt_hit', burst(still('fx_iceshatter'), 2, 4))
