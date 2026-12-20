# PC icon: a 32x32 pixel ember flame on a dark tile, 32-colour palette only, scaled x8 to 256px (desktop/icon.png).
# Usage: python tools/make_icon.py
from PIL import Image
import math, os

INK, PANEL, P2, FRAME = '#0d0a14', '#1e1830', '#342a48', '#9a90aa'
FIRE = ['#5a1424', '#8e2230', '#c63a34', '#ef6a3a', '#ffa630', '#ffe070', '#fffaf0']
BROWN = ['#2a1a18', '#4a2e22', '#6e4630']
N = 32
img = Image.new('RGBA', (N, N), INK)
px = img.load()
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)

# tile: ink edge, frame line, panel inside, darker band at the bottom (square corners, no gradient)
for y in range(N):
    for x in range(N):
        e = min(x, y, N - 1 - x, N - 1 - y)
        px[x, y] = rgb(INK if e == 0 else FRAME if e == 1 else P2 if y >= 24 else PANEL)

# logs: two crossed bars under the flame
for x in range(7, 25):
    for dy, c in ((0, BROWN[2]), (1, BROWN[1]), (2, BROWN[0])):
        px[x, 24 + dy] = rgb(c)
for y in range(22, 28):
    for x in (6, 25):
        pass
for x in (7, 24):
    for y in (24, 25, 26):
        px[x, y] = rgb(INK)

# flame: a teardrop whose band index picks the fire ramp, hotter toward the core
cx, base, top = 15.5, 23.5, 3.0
def inside(x, y, s):
    t = (base - y) / (base - top)  # 0 at base, 1 at tip
    if t < 0 or t > 1: return False
    w = 8.0 * s * (math.sin(math.pi * min(1, t * 1.15)) ** 0.8) * (1 - t * 0.55)
    sway = 1.6 * math.sin(t * 3.2) * t
    return abs(x + 0.5 - (cx + sway)) <= w
layers = [(1.00, 1), (0.82, 2), (0.64, 3), (0.46, 4), (0.30, 5), (0.15, 6)]
for y in range(N):
    for x in range(N):
        lvl = 0
        for s, k in layers:
            if inside(x, y, s): lvl = k
        if lvl: px[x, y] = rgb(FIRE[lvl])
# 1px ink outline around the flame (selective: darkest fire red where it meets the tile)
mask = [[px[x, y][:3] in [rgb(c)[:3] for c in FIRE[1:]] for x in range(N)] for y in range(N)]
for y in range(2, N - 2):
    for x in range(2, N - 2):
        if not mask[y][x] and any(mask[y + dy][x + dx] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))) and y < 24:
            px[x, y] = rgb(FIRE[0])
# two sparks
for x, y, c in ((9, 6, FIRE[4]), (23, 9, FIRE[5]), (22, 4, FIRE[4])):
    px[x, y] = rgb(c)

out = os.path.join(os.path.dirname(__file__), '..', 'desktop')
img.resize((256, 256), Image.NEAREST).save(os.path.join(out, 'icon.png'))
img.resize((256, 256), Image.NEAREST).save(os.path.join(out, 'icon.ico'), sizes=[(256, 256), (128, 128), (64, 64), (48, 48), (32, 32), (16, 16)])
print('desktop/icon.png, desktop/icon.ico')
