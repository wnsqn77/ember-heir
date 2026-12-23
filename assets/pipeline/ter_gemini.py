"""Gemini land pictures (REQ-ART-066~071) -> ter_/plt_/leg_ sheets for src/03b_terslot.js.
Only cuts, scales, colour-fits and joins: the repeating middle is closed with a least-difference seam, nothing is painted.
usage: python3 assets/pipeline/ter_gemini.py [theme ...]"""
import json, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pal import nearest  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RAW, GAME = os.path.join(ROOT, 'assets/design/raw/gemini/'), os.path.join(ROOT, 'assets/game/')
DEEP = {'plains': 50, 'forest': 40, 'cave': 38, 'snow': 56, 'ice': 32, 'ashwood': 40, 'town': 44, 'temple': 44, 'lair': 40, 'throne': 44}  # art row where the repeating inside is taken from
SETS = {'plains': '066', 'forest': '067', 'cave': '068', 'snow': '069', 'ice': '070', 'ashwood': '071', 'town': '076', 'temple': '076', 'lair': '076', 'throne': '076'}
FILE = {'town': 'village', 'temple': 'shrine', 'lair': 'nest'}  # the names the pictures came under


def load(name):
    a = np.asarray(Image.open(RAW + ('' if name.startswith('FREE') else 'REQ-ART-') + name + '.png').convert('RGB')).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; mn, mx = np.minimum(r, b), np.maximum(r, b)
    bg = (mn - g > 60) & (abs(r - b) < 80) & (mx > 110)
    return np.dstack([a, np.where(bg, 0, 255)])


def reduce(a, w, h, cut=.5):  # box average per art pixel, snapped to the 32 colours, hard alpha
    im = Image.fromarray(a.astype('uint8'), 'RGBA').convert('RGBa').resize((w, h), Image.BOX).convert('RGBA'); s = np.asarray(im); o = np.zeros_like(s)
    for y in range(h):
        for x in range(w):
            if s[y, x, 3] >= cut * 255: o[y, x] = nearest(tuple(int(v) for v in s[y, x, :3])) + (255,)
    return o


def blend(A, B):  # A -> B from left to right over their width, along the path where they differ least
    d = ((A[..., :3].astype(int) - B[..., :3]) ** 2).sum(2) + (A[..., 3] != B[..., 3]) * 60000; h, w = d.shape; c = d.astype(float).copy()
    for y in range(1, h):
        for x in range(w): c[y, x] += c[y - 1, max(0, x - 1):x + 2].min()
    x = int(c[-1].argmin()); out = B.copy()
    for y in range(h - 1, -1, -1):
        out[y, :x] = A[y, :x]
        if y: lo = max(0, x - 1); x = lo + int(c[y - 1, lo:x + 2].argmin())
    return out


vblend = lambda A, B: blend(A.transpose(1, 0, 2), B.transpose(1, 0, 2)).transpose(1, 0, 2)


def land(name, th):
    a = load(name); on = a[..., 3] > 0; cols = np.where(on.mean(0) > .15)[0]; x0, x1 = cols[0], cols[-1] + 1
    cov = on[:, x0:x1].mean(1); top = int(np.where(cov > .8)[0][0]); low = int(np.where(cov > .25)[0][-1]) + 1
    per = (low - top) / 96; w = int((x1 - x0) / per); y0 = max(0, int(top - 8 * per))
    src = a[y0:int(y0 + 104 * per) + 1, x0:x1]; pad = int(104 * per) + 1 - src.shape[0]
    if pad > 0: src = np.vstack([src, np.zeros((pad, src.shape[1], 4), int)])
    up = int(8 * per - top)
    if up > 2: src = np.vstack([np.zeros((up, src.shape[1], 4), int), src[:-up]])  # painted right up to the top edge
    s = reduce(src, w, 104); s[8:80, 1:-1, 3] = np.where(True, 255, 0)
    for y in range(8, 80):  # a hole left by the key inside the mass: take the pixel beside it
        for x in range(1, w):
            if not s[y, x, :3].any(): s[y, x] = s[y, x - 1]
    side = x0 > 12  # the picture shows its own cliffs; otherwise the cut edge is made uneven and closed with the darkest colour
    O = 14; L, R = s[:, :32].copy(), (s[:, -32:] if side or up <= 2 else s[:, 90:122]).copy()  # full-bleed pictures carry the maker's mark at the right
    M = s[:, 32:128].copy()
    M[:, -O:] = blend(M[:, -O:], s[:, 32 - O:32]); R[:, :O] = blend(s[:, 32:32 + O], R[:, :O])
    if not side:
        rng = np.random.RandomState(7); d = 1
        for y in range(6, 104):
            if y % 3 == 0: d = int(np.clip(d + rng.randint(-1, 2), 0, 3))
            for P, q in ((L, lambda i: i), (R, lambda i: 31 - i)):
                for i in range(d): P[y, q(i)] = 0
                if P[y, q(d), 3]: P[y, q(d)] = (13, 10, 20, 255)
    t = np.hstack([L, M, R]); V = 10; t0 = t.copy()  # rows: 8 overhang, 0-31 surface, 32-63 repeats, 64-95 underside
    r = lambda y: y + 8; D = DEEP[th]
    dark = lambda A, k: np.array([[tuple(nearest(tuple(int(v * k) for v in p[:3]))) + (int(p[3]),) if p[3] else (0, 0, 0, 0) for p in q] for q in A], 'uint8')
    deep = dark(t0[r(D):r(D) + 32], .74); before = dark(t0[r(D) - V:r(D)], .74); deep[-V:] = vblend(deep[-V:], before)  # closes on itself downward
    t[r(32):r(64)] = deep; t[r(32) - V:r(32), 2:-2] = vblend(t0[r(32) - V:r(32), 2:-2], before[:, 2:-2])
    t[r(64):r(64) + V, 1:-1] = vblend(deep[:V, 1:-1], t0[r(64):r(64) + V, 1:-1])
    for y in range(r(32), r(64)):  # the inside must have no holes
        for x in range(4, 156):
            if not t[y, x, 3]: t[y, x] = t[y, x - 1]
    return t


def plank(name):
    a = load(name); on = a[..., 3] > 0
    ys, xs = np.where(on); cov = on.mean(1); rows = np.where(cov > (.5 if cov.max() > .5 else cov.max() * .6))[0]; x0, x1 = xs.min(), xs.max() + 1; top = int(rows[0]); per = (rows[-1] + 1 - top) / 13
    a = a.copy(); a[..., 3] = np.where(on, 255, 0); w = int((x1 - x0) / per); src = a[top:int(top + 24 * per), x0:x1]; pad = int(24 * per) - src.shape[0]
    if pad > 0: src = np.vstack([src, np.zeros((pad, src.shape[1], 4), int)])
    s = reduce(src, w, 24, .45); print('   plank', w)
    if w < 112: s = np.hstack([s[:, :w // 2], s[:, w // 2 - 60:w // 2], s[:, w // 2:]])
    O = 8; L, R, M = s[:, :16].copy(), s[:, -16:].copy(), s[:, 16:80].copy(); M[:, -O:] = blend(M[:, -O:], s[:, 16 - O:16]); R[:, :O // 2] = blend(s[:, 16:16 + O // 2], R[:, :O // 2])
    return np.hstack([L, M, R])


def post(name):
    a = load(name); on = a[..., 3] > 0; cols = np.where(on[:int(a.shape[0] * .8)].mean(0) > .5)[0]; x0, x1 = cols[0], cols[-1] + 1; per = (x1 - x0) / 12
    a = a.copy(); a[..., :3] = a[..., :3] * .62; h = int(a.shape[0] / per); s = reduce(a[:, x0:x1], 12, h); V = 8
    if h < 42: s = np.vstack([s[:h - V], vblend(s[h - V:], s[:V]), s[V:], s[V:]]); h = s.shape[0]  # a short wide pillar
    y = max(V, h // 2 - 16); p = s[y:y + 32].copy(); p[-V:] = vblend(p[-V:], s[y - V:y]); o = np.zeros((32, 16, 4), 'uint8'); o[:, 2:14] = p; o[:, 2:14, 3] = 255
    return o


if __name__ == '__main__':
    mp = GAME + 'manifest.json'; man = json.load(open(mp, encoding='utf8'))
    for th, n in SETS.items():
        if sys.argv[1:] and th not in sys.argv[1:]: continue
        f = FILE.get(th, th)
        for k, im in (('ter', land(n + '_ter_' + f, th)), ('plt', plank(n + '_plt_' + f)), ('leg', post(n + '_leg_' + f))):
            Image.fromarray(im.astype('uint8'), 'RGBA').save(GAME + '%s_%s.png' % (k, th)); print(k, th, im.shape[1], im.shape[0])
            man['%s_%s' % (k, th)] = dict(file='%s_%s.png' % (k, th), fw=im.shape[1], fh=im.shape[0], n=1)
    json.dump(man, open(mp, 'w', encoding='utf8', newline='\n'), indent=1)
