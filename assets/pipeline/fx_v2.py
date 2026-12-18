"""fx_v2: hero skill effect sheets, drawn in code (original, CC0-compatible). Spec: assets/specs/fx_redesign.md.

Every frame is built from a scalar 'heat' field (0..1) that is cut into 3-5 flat colour bands of ONE ramp
(+ #fffaf0 for the hottest core), so there is no alpha, no gradient and no anti-aliasing. Sparks are 2x1 / 2x2 / plus
shapes, never single stray pixels. Art px: drawn by the game at scale 2 (same pixel size as hero / NPC / tiles).

Timing model (see fx_redesign.md): 1 bright 'impact' frame that is the largest / whitest silhouette, then the shape
breaks up, cools down the ramp (white -> yellow -> orange -> red -> smoke) and thins out.

usage: python3 assets/pipeline/fx_v2.py
  -> assets/design/out/fx_v2/*.png + manifest_entries.jsonl
  -> assets/design/preview/fx_v2_*.gif, fx_v2_sheet.png
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
from pal import PALETTE  # noqa: E402

OUT = os.path.join(ROOT, 'assets', 'design', 'out', 'fx_v2')
PRE = os.path.join(ROOT, 'assets', 'design', 'preview')

W = '#fffaf0'
FIRE = ['#5a1424', '#8e2230', '#c63a34', '#ef6a3a', '#ffa630', '#ffe070']
ICE = ['#121c38', '#1e3458', '#2e5284', '#4a7eb6', '#82b6e2', '#c4e8ff']
SMOKE = ['#1e1830', '#342a48', '#4e4264', '#6e6284']


def hx(h):
    return (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16), 255)


# ------------------------------------------------------------------ fields
def grid(w, h):
    Y, X = np.mgrid[0:h, 0:w].astype(float)
    return X + 0.5, Y + 0.5


def vnoise(w, h, cell, seed):
    """value noise 0..1, bilinear between random lattice values (deterministic)"""
    rng = np.random.RandomState(seed)
    gw, gh = int(w / cell) + 2, int(h / cell) + 2
    g = rng.rand(gh, gw)
    X, Y = grid(w, h)
    fx, fy = X / cell, Y / cell
    x0, y0 = np.floor(fx).astype(int), np.floor(fy).astype(int)
    tx, ty = fx - x0, fy - y0
    tx, ty = tx * tx * (3 - 2 * tx), ty * ty * (3 - 2 * ty)
    a, b = g[y0, x0], g[y0, x0 + 1]
    c, d = g[y0 + 1, x0], g[y0 + 1, x0 + 1]
    return (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty


class Canvas:
    def __init__(s, w, h):
        s.w, s.h = w, h
        s.px = np.zeros((h, w, 4), np.uint8)

    def bands(s, field, cuts):
        """cuts: [(threshold, colour), ...] ascending; field >= threshold -> colour (last match wins)"""
        for t, col in cuts:
            m = field >= t
            s.px[m] = hx(col)

    def dot(s, x, y, col, shape='2x2'):
        pts = {'2x2': [(0, 0), (1, 0), (0, 1), (1, 1)], '2x1': [(0, 0), (1, 0)], '1x2': [(0, 0), (0, 1)],
               'plus': [(0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)], 'dot': [(0, 0)]}[shape]
        x, y = int(round(x)), int(round(y))
        for dx, dy in pts:
            if 0 <= x + dx < s.w and 0 <= y + dy < s.h:
                s.px[y + dy, x + dx] = hx(col)

    def star(s, x, y, r, col, core=W):
        """4-point glint: arms of length r, 1 px wide, core 1 px"""
        x, y = int(round(x)), int(round(y))
        for k in range(1, r + 1):
            for dx, dy in ((k, 0), (-k, 0), (0, k), (0, -k)):
                if 0 <= x + dx < s.w and 0 <= y + dy < s.h:
                    s.px[y + dy, x + dx] = hx(col)
        if 0 <= x < s.w and 0 <= y < s.h:
            s.px[y, x] = hx(core)

    def poly(s, pts, col):
        im = Image.new('L', (s.w, s.h), 0)
        ImageDraw.Draw(im).polygon([(float(a), float(b)) for a, b in pts], fill=255)
        m = np.array(im) > 0
        s.px[m] = hx(col)

    def clean(s):
        """drop orphan pixels (no opaque 8-neighbour) and 1-px islands of a colour inside another band"""
        a = s.px[:, :, 3] > 0
        p = np.pad(a, 1)
        n = sum(p[1 + dy:s.h + 1 + dy, 1 + dx:s.w + 1 + dx] for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dx or dy)
        s.px[a & (n == 0)] = 0
        return s

    def img(s):
        return Image.fromarray(s.px, 'RGBA')


def ramp_cuts(ramp, lo=0.08, hi=0.9, white=True, n=None):
    """evenly spaced cuts from the ramp's dark end to white"""
    cols = list(ramp) + ([W] if white else [])
    if n:
        cols = cols[-n:]
    ts = np.linspace(lo, hi, len(cols))
    return list(zip(ts, cols))


# ------------------------------------------------------------------ 1. fire bolt
def firebolt_loop(ramp=FIRE, ice=False):
    w, h = 24, 12
    out = []
    for f in range(4):
        c = Canvas(w, h); X, Y = grid(w, h)
        hx0, hy0 = 17.5, 6.0
        d = np.sqrt(((X - hx0) / 5.0) ** 2 + ((Y - hy0) / 3.3) ** 2)
        head = 1.15 - d
        wob = np.sin(X * 0.8 - f * math.pi / 2) * 0.9
        L = (X - 2) / 15.5
        tw = 3.4 * np.clip(L, 0, 1) ** 0.8
        tail = np.where((X < hx0) & (L > 0), (1 - np.abs(Y - hy0 - wob * (1 - L)) / np.maximum(tw, 0.01)) * (0.25 + 0.6 * L), 0)
        nz = vnoise(w, h, 3, 11 + f) - 0.5
        field = np.maximum(head, tail) + nz * 0.3
        c.bands(field, [(0.08, ramp[2]), (0.3, ramp[3]), (0.55, ramp[4]), (0.78, ramp[5]), (0.98, W)])
        c.clean()
        # two embers peeling off the tail
        for k in range(2):
            ex = 3 + ((f * 3 + k * 6) % 9); ey = 6 + (-2 if (f + k) % 2 else 2)
            c.dot(ex, ey, ramp[3] if k else ramp[4], '2x1')
        out.append(c.img())
    return out


def burst_hit(ramp=FIRE, size=24, seed=3):
    """6f: flash star -> hot disc + rays -> broken ring -> sparks -> cooling sparks -> 3 specks"""
    w = h = size; cx = cy = size / 2
    out = []
    X, Y = grid(w, h); R = np.hypot(X - cx, Y - cy); A = np.arctan2(Y - cy, X - cx)
    for f in range(6):
        c = Canvas(w, h)
        nz = vnoise(w, h, 3, seed + f)
        if f == 0:
            c.bands(1 - R / 4.5 + (nz - .5) * .2, [(0.05, ramp[4]), (0.4, ramp[5]), (0.7, W)])
            c.star(cx - .5, cy - .5, 9, ramp[5])
            for a in (0.785, 2.356, 3.927, 5.498):
                for k in range(2, 6):
                    c.dot(cx - .5 + math.cos(a) * k, cy - .5 + math.sin(a) * k, ramp[4], 'dot')
        elif f == 1:
            c.bands(1 - R / 8.0 + (nz - .5) * .35, [(0.02, ramp[2]), (0.22, ramp[3]), (0.45, ramp[4]), (0.65, ramp[5]), (0.82, W)])
            for i in range(8):
                a = i * math.pi / 4 + 0.39
                for k in range(8, 11):
                    c.dot(cx - .5 + math.cos(a) * k, cy - .5 + math.sin(a) * k, ramp[5] if k < 10 else ramp[4], 'dot')
        elif f in (2, 3):
            Rr, T = (8.0, 3.2) if f == 2 else (10.0, 2.2)
            ring = 1 - np.abs(R - Rr) / T
            seg = vnoise(w, h, 4, seed * 7 + f) > (0.25 if f == 2 else 0.45)
            ring = np.where(seg, ring, ring - 0.6)
            cuts = [(0.05, ramp[2]), (0.35, ramp[3]), (0.7, ramp[4])] if f == 2 else [(0.05, ramp[1]), (0.4, ramp[2]), (0.8, ramp[3])]
            c.bands(ring + (nz - .5) * .3, cuts)
            if f == 2:
                c.bands(1 - R / 3.0, [(0.01, ramp[4]), (0.5, ramp[5])])
            c.clean()
            for i in range(6):
                a = i * 1.047 + f * 0.3
                c.dot(cx + math.cos(a) * (Rr + 2.5), cy + math.sin(a) * (Rr + 2.5), ramp[4] if f == 2 else ramp[3], '2x2' if f == 2 else '2x1')
        else:
            n = 6 if f == 4 else 3
            for i in range(n):
                a = i * (2 * math.pi / n) + 0.5 + f
                rr = 11 + (f - 4) * 1.5
                c.dot(cx + math.cos(a) * rr - 1, cy + math.sin(a) * rr + (f - 3), ramp[2] if f == 4 else ramp[1], '2x1' if f == 4 else 'dot')
            if f == 5:
                c.clean()
                for i in range(3):
                    a = i * 2.09 + 1.2
                    c.dot(cx + math.cos(a) * 12, cy + math.sin(a) * 12 + 2, ramp[1], '2x1')
        out.append(c.img())
    return out


# ------------------------------------------------------------------ 2. fireball explosion
def explosion():
    w = h = 64; cx, cy = 32, 36
    X, Y = grid(w, h)
    out = []
    plan = [  # (fire radius, fire cut shift, smoke radius, smoke rise, erosion)
        (6, 0.0, 0, 0, 0),
        (17, -0.05, 0, 0, 0),
        (23, 0.0, 0, 0, 0.0),
        (26, 0.12, 14, 4, 0.1),
        (27, 0.26, 20, 8, 0.3),
        (22, 0.42, 24, 13, 0.5),
        (14, 0.6, 26, 18, 0.7),
        (0, 0, 27, 23, 0.85),
    ]
    for f, (fr, sh, sr, rise, ero) in enumerate(plan):
        c = Canvas(w, h)
        nz = vnoise(w, h, 5, 40 + f); nz2 = vnoise(w, h, 3, 90 + f)
        if sr:
            scy = cy - rise
            # smoke: lumpy cloud made of 5 overlapping puffs, eroded with noise
            puffs = [(0, 0, 1.0), (-0.45, 0.2, 0.7), (0.45, 0.15, 0.72), (-0.2, -0.45, 0.65), (0.25, -0.4, 0.6)]
            sm = np.zeros_like(X)
            for px_, py_, k in puffs:
                d = np.hypot(X - (cx + px_ * sr), Y - (scy + py_ * sr)) / (sr * 0.62 * k)
                sm = np.maximum(sm, 1 - d)
            sm = np.where(sm > -0.15, sm + (nz - 0.5) * 0.4 - ero * 0.45, -1)
            c.bands(sm, [(0.08, SMOKE[1]), (0.3, SMOKE[2]), (0.55, SMOKE[3])])
        if fr:
            R = np.hypot(X - cx, (Y - cy) * 1.05)
            lob = 1 + 0.08 * np.sin(np.arctan2(Y - cy, X - cx) * 3 + f) + 0.06 * np.sin(np.arctan2(Y - cy, X - cx) * 7 - f)
            fld = 1 - R / (fr * lob) + (nz - 0.5) * (0.15 + 0.35 * min(1, f / 3)) + (nz2 - 0.5) * 0.15
            if ero:
                fld = fld - np.clip(vnoise(w, h, 4, 70 + f) - (1 - ero), 0, 1) * 2.0
            if f == 0:
                cuts = [(0.0, FIRE[4]), (0.35, FIRE[5]), (0.6, W)]
            elif f == 1:
                cuts = [(0.0, FIRE[3]), (0.12, FIRE[4]), (0.3, FIRE[5]), (0.48, W)]
            else:
                cuts = [(0.0 + sh, FIRE[1]), (0.1 + sh, FIRE[2]), (0.25 + sh, FIRE[3]), (0.42 + sh, FIRE[4]), (0.6 + sh, FIRE[5]), (0.8 + sh, W)]
            c.bands(fld, cuts)
        c.clean()
        if f == 0:
            c.star(cx - .5, cy - .5, 12, FIRE[5])
        if f == 1:
            for i in range(10):
                a = i * 0.628 + 0.2
                for k in range(19, 24, 2):
                    c.dot(cx + math.cos(a) * k, cy + math.sin(a) * k, FIRE[5] if k < 21 else FIRE[4], '2x2' if k < 21 else '2x1')
        if 2 <= f <= 6:
            rng = np.random.RandomState(5)
            for i in range(10):
                a = rng.rand() * 6.283; v = 0.7 + rng.rand() * 0.5
                rr = (fr or 20) + 2 + f * 2.2 * v
                ex, ey = cx + math.cos(a) * rr, cy + math.sin(a) * rr * 0.9 + (f - 2) ** 2 * 0.5
                col = [FIRE[5], FIRE[4], FIRE[3], FIRE[2], FIRE[1]][f - 2]
                if i % (1 if f < 5 else 2) == 0:
                    c.dot(ex, ey, col, '2x2' if f < 4 else '2x1')
        out.append(c.img())
    return out


# ------------------------------------------------------------------ 3. slash smear
def slash(ramp=FIRE):
    w = h = 48; cx, cy, Rr = 12, 24, 22
    X, Y = grid(w, h)
    R = np.hypot(X - cx, Y - cy); A = np.arctan2(Y - cy, X - cx)
    out = []
    plan = [  # (a0, a1, Tmax, cool, broken)
        (-1.35, -0.55, 2.2, 0, 0),
        (-1.25, 1.25, 8.5, 0, 0),
        (-0.75, 1.40, 6.0, 1, 0.15),
        (-0.15, 1.45, 4.0, 2, 0.3),
        (0.5, 1.45, 2.5, 3, 0.55),
    ]
    for f, (a0, a1, T, cool, brk) in enumerate(plan):
        c = Canvas(w, h)
        s = (A - a0) / (a1 - a0)
        inside = (s >= 0) & (s <= 1)
        thick = T * np.sin(np.clip(s, 0, 1) * math.pi) ** 0.6 * (0.55 + 0.45 * np.clip(s, 0, 1))
        v = np.where(inside & (R <= Rr + 0.5) & (R >= Rr - thick), (R - (Rr - thick)) / np.maximum(thick, 0.01), -1)
        v = v * (0.75 + 0.25 * np.clip(s, 0, 1))
        if brk:
            v = np.where(vnoise(w, h, 3, 20 + f) > brk, v, -1)
        cols = [ramp[1], ramp[2], ramp[3], ramp[4], ramp[5], W]
        cols = cols[:len(cols) - cool] if cool else cols
        cols = cols[-4:]
        ts = [0.0, 0.3, 0.55, 0.8][:len(cols)]
        c.bands(v, list(zip(ts, cols)))
        c.clean()
        if f >= 2:
            for i in range(3 if f < 4 else 2):
                a = a1 - 0.25 - i * 0.35
                rr = Rr + 2 + (f - 1) * 2 + i
                c.dot(cx + math.cos(a) * rr + (f - 2) * 2, cy + math.sin(a) * rr, ramp[4 - min(3, f - 1)], '2x1')
        out.append(c.img())
    return out


# ------------------------------------------------------------------ 4. blink out / in
def blink(ramp, ice=False, arrive=False):
    w, h = 32, 48; cx, fy = 16, 46
    X, Y = grid(w, h)
    out = []
    mote = 'plus' if ice else '2x2'

    def column(c, wd, top, bot, cuts, seed):
        nz = vnoise(w, h, 3, seed) - 0.5
        hor = 1 - np.abs(X - cx) / max(wd, 0.5)
        ver = np.minimum(np.minimum(Y - top, bot - Y) / 4.0, 1)
        fld = np.minimum(hor, ver) + nz * 0.25 * np.clip(ver, 0, 1)
        c.bands(fld, [(max(t, 0.06), col) for t, col in cuts])
        return fld

    def floor_ring(c, rx, col_in, col_out):
        d = np.hypot((X - cx) / rx, (Y - fy) / 2.2)
        c.bands(np.where(d <= 1.0, 1 - d, -1), [(0.0, col_out), (0.45, col_in)])

    rng = np.random.RandomState(9 if ice else 7)
    motes = [(rng.uniform(-11, 11), rng.uniform(6, 40), rng.uniform(0.6, 1.2)) for _ in range(10)]
    seq = range(5)
    for f in seq:
        c = Canvas(w, h)
        g = f if not arrive else 4 - f      # arrive mirrors the depart timeline...
        if arrive:
            # ...but the arrival impact is f2 (biggest), not the first frame
            if f == 0:
                for i, (mx, my, sp) in enumerate(motes[:8]):
                    c.dot(cx + mx * 1.2, my, ramp[3], mote)
            elif f == 1:
                for i, (mx, my, sp) in enumerate(motes[:8]):
                    c.dot(cx + mx * 0.6, my * 0.8 + 6, ramp[4], mote)
                column(c, 1.2, 2, fy, [(0.05, ramp[5]), (0.5, W)], 31)
            elif f == 2:
                column(c, 6.5, 6, fy, [(0.0, ramp[3]), (0.3, ramp[4]), (0.55, ramp[5]), (0.8, W)], 32)
                floor_ring(c, 15, W, ramp[4])
                c.star(cx - .5, 24, 14, ramp[5])
            elif f == 3:
                fl = column(c, 7.5, 9, fy, [(0.0, ramp[2]), (0.3, ramp[3])], 33)
                c.px[fl > 0.55] = 0     # hollow: the column burns out from the inside
                floor_ring(c, 13, ramp[3], ramp[2])
            else:
                for i, (mx, my, sp) in enumerate(motes[:5]):
                    c.dot(cx + mx, fy - 3 - (i % 3) * 3, ramp[2], '2x1')
            c.clean()
            out.append(c.img()); continue
        if f == 0:   # flash silhouette (impact frame of the vanish)
            column(c, 6.5, 8, fy, [(0.0, ramp[3]), (0.3, ramp[4]), (0.6, ramp[5]), (0.85, W)], 21)
            c.star(cx - .5, 26, 12, ramp[5])
        elif f == 1:  # squeeze into a slit, ground ring
            column(c, 2.2, 1, fy, [(0.0, ramp[4]), (0.4, ramp[5]), (0.75, W)], 22)
            floor_ring(c, 12, ramp[5], ramp[4])
        elif f == 2:  # slit breaks upward into motes
            col = Canvas(w, h); column(col, 1.6, 0, 30, [(0.0, ramp[4]), (0.5, ramp[5])], 23)
            seg = (np.floor(Y / 4) % 2 == 0)
            c.px[seg & (col.px[:, :, 3] > 0)] = col.px[seg & (col.px[:, :, 3] > 0)]
            floor_ring(c, 15, ramp[3], ramp[2])
            for mx, my, sp in motes:
                c.dot(cx + mx * 0.8, my - 6 * sp, ramp[4], mote)
        elif f == 3:
            for mx, my, sp in motes[:7]:
                c.dot(cx + mx, my - 14 * sp, ramp[3], mote)
        else:
            for mx, my, sp in motes[:4]:
                c.dot(cx + mx * 1.1, my - 22 * sp, ramp[2], '2x1')
        c.clean()
        out.append(c.img())
    return out


# ------------------------------------------------------------------ 5. ice bolt + shatter
def icebolt_loop():
    w, h = 24, 12
    out = []
    for f in range(4):
        c = Canvas(w, h)
        # crystal: long diamond, upper facet light, lower facet mid, back edge dark
        tip, back, cy = 22, 9, 6
        c.poly([(tip, cy), (15, cy - 3.5), (back, cy), (15, cy + 3.5)], ICE[3])
        c.poly([(tip, cy), (15, cy - 3.5), (back + 1, cy), (16, cy)], ICE[5])
        c.poly([(tip - 1, cy), (16, cy - 2), (13, cy)], W)
        c.poly([(back, cy), (12, cy + 1.5), (15, cy + 3.5), (13, cy + 1)], ICE[2])
        # glint walks along the crystal
        gx = [14, 16, 18, 20][f]
        c.dot(gx, cy - 1, W, '2x1')
        # frost trail: plus sparkles that shrink with distance, flickering
        for k, (tx, ty) in enumerate([(6, 4), (3, 7), (7, 8), (1, 5)]):
            if (k + f) % 2 == 0:
                c.dot(tx, ty, ICE[5] if k < 2 else ICE[4], 'plus' if k < 2 else '2x1')
            else:
                c.dot(tx + 1, ty, ICE[4], '2x1')
        out.append(c.img())
    return out


def ice_shatter():
    w = h = 32; cx = cy = 16
    out = []
    for f in range(6):
        c = Canvas(w, h)
        X, Y = grid(w, h); R = np.hypot(X - cx, Y - cy)
        if f == 0:
            c.bands(1 - R / 5.0, [(0.0, ICE[5]), (0.45, W)])
            c.star(cx - .5, cy - .5, 11, ICE[5])
        else:
            if f == 1:
                c.bands(1 - R / 6.5, [(0.0, ICE[4]), (0.4, ICE[5]), (0.75, W)])
            rr = [0, 7, 10.5, 13, 14.5, 15][f]
            n = 8 if f < 5 else 4
            for i in range(n):
                a = i * 2 * math.pi / n + 0.2 + f * 0.12 * (1 if i % 2 else -1)
                x = cx + math.cos(a) * rr; y = cy + math.sin(a) * rr + max(0, f - 2) ** 2 * 0.6
                L = [0, 5, 4.5, 3.5, 2.5, 1.5][f] * (1.2 if i % 2 else 0.9)
                ux, uy = math.cos(a + f * 0.5 * (1 if i % 2 else -1)), math.sin(a + f * 0.5 * (1 if i % 2 else -1))
                tip = (x + ux * L, y + uy * L); tail = (x - ux * L * 0.6, y - uy * L * 0.6)
                side = (x - uy * 1.6, y + ux * 1.6)
                if f < 5:
                    c.poly([tip, side, tail], ICE[3] if f > 2 else ICE[4])
                    c.poly([tip, (x, y), tail], ICE[5] if f < 4 else ICE[4])
                else:
                    c.dot(x, y, ICE[4], 'plus' if i % 2 == 0 else '2x1')
            c.clean()
        out.append(c.img())
    return out


# ------------------------------------------------------------------ 6. heat wave ring
def heatwave():
    w, h = 96, 80; cx, cy = 48, 40
    X, Y = grid(w, h)
    R = np.hypot(X - cx, (Y - cy) * 1.2)
    out = []
    plan = [(0, 0, 0), (15, 8, 0), (25, 7, 0.1), (34, 5.5, 0.3), (41, 3.5, 0.5), (46, 2.2, 0.7)]
    for f, (Rr, T, brk) in enumerate(plan):
        c = Canvas(w, h)
        nz = vnoise(w, h, 4, 60 + f) - 0.5
        if f == 0:
            c.bands(1 - R / 9 + nz * 0.2, [(0.0, FIRE[4]), (0.35, FIRE[5]), (0.65, W)])
            c.star(cx - .5, cy - .5, 14, FIRE[5])
        else:
            v = (R - (Rr - T)) / T                 # 0 at the inner edge -> 1 at the leading (outer) edge
            v = np.where((R <= Rr) & (R >= Rr - T), v, -1) + nz * 0.25
            if brk:
                v = np.where(vnoise(w, h, 6, 80 + f) > brk * 0.8, v, -1)
            cool = [0, 0, 0, 1, 2, 3][f]
            cols = [FIRE[1], FIRE[2], FIRE[3], FIRE[4], FIRE[5], W]
            cols = (cols[:len(cols) - cool] if cool else cols)[-4:]
            c.bands(v, list(zip([0.0, 0.3, 0.55, 0.8][:len(cols)], cols)))
            if f in (1, 2):    # heat shimmer inside the ring: short horizontal dashes
                for i in range(5):
                    yy = cy - 10 + i * 5; xx = cx - 8 + ((i * 7 + f * 3) % 12)
                    c.dot(xx, yy, FIRE[3], '2x1'); c.dot(xx + 3, yy, FIRE[3], '2x1')
            c.clean()
        out.append(c.img())
    return out


# ------------------------------------------------------------------ 7. level-up / skill-learn pillar
def levelup():
    w, h = 48, 96; cx, fy = 24, 92
    X, Y = grid(w, h)
    out = []
    plan = [  # (column half-width, top, bottom, ring rx)
        (0, 0, 0, 10), (3, 58, fy, 16), (5.5, 4, fy, 20), (7.5, 0, fy, 22),
        (4.5, 0, fy, 18), (2.5, 0, 52, 0), (1.5, 0, 24, 0), (0, 0, 0, 0)]
    rng = np.random.RandomState(12)
    motes = [(rng.uniform(0, 6.283), rng.uniform(0, 1)) for _ in range(12)]
    for f, (hw, top, bot, rx) in enumerate(plan):
        c = Canvas(w, h)
        nz = vnoise(w, h, 3, 100 + f) - 0.5
        if rx:
            d = np.hypot((X - cx) / rx, (Y - fy) / 3.0)
            ring = np.where(d <= 1, 1 - np.abs(d - 0.8) / 0.2, -1)
            c.bands(ring, [(0.0, FIRE[3]), (0.5, FIRE[4] if f else FIRE[5])])
        if hw:
            hor = 1 - np.abs(X - cx) / hw
            ver = np.minimum(np.minimum(Y - top, bot - Y) / 6.0, 1)
            edge = np.sin(Y * 0.5 - f * 1.5) * 0.12          # wavy flame edge
            fld = np.minimum(hor + edge, ver) + nz * 0.2 * np.clip(ver, 0, 1)
            fld = np.where(ver > 0, fld, -1)
            cuts = [(0.0, FIRE[3]), (0.25, FIRE[4]), (0.5, FIRE[5]), (0.75, W)] if f <= 3 else [(0.0, FIRE[3]), (0.35, FIRE[4]), (0.7, FIRE[5])]
            c.bands(fld, cuts)
        c.clean()
        # motes spiral up around the column (front = bright, back = dark)
        if 1 <= f <= 6:
            for i, (a0, s) in enumerate(motes):
                a = a0 + f * 0.9
                yy = fy - 6 - (s * 50 + f * 9) % 86
                xx = cx + math.cos(a) * (hw + 6 + s * 4)
                front = math.sin(a) > 0
                if (i + f) % 3 != 0 or f < 5:
                    c.dot(xx, yy, FIRE[5] if front else FIRE[3], '2x1' if front else 'dot')
            c.clean()
        if f == 0:
            c.star(cx - .5, fy - 3, 5, FIRE[5])
        if f in (3, 6, 7):
            for k, (sx, sy) in enumerate([(cx - 8, 12), (cx + 9, 24), (cx + 2, 6)]):
                if f == 3 and k > 0:
                    continue
                c.star(sx, sy, 3 if f < 7 or k else 2, FIRE[5])
        out.append(c.img())
    return out


# ------------------------------------------------------------------ build
SHEETS = [
    # key, builder, fps, recommended draw scale, pivot note
    ('fx_s_firebolt', lambda: firebolt_loop(), 12, 2, 'centre; faces right (flip for left)'),
    ('fx_s_firebolt_hit', lambda: burst_hit(FIRE), 20, 2, 'centre on the contact point'),
    ('fx_s_fireball_boom', explosion, 16, 2, 'centre x 32, y 36 (blast centre; smoke rises above)'),
    ('fx_s_slash', lambda: slash(FIRE), 24, 2, 'arc centre x 12, y 24 = hero chest; faces right'),
    ('fx_s_blink_out', lambda: blink(FIRE), 20, 2, 'x 16 = hero centre, y 46 = feet'),
    ('fx_s_blink_in', lambda: blink(FIRE, arrive=True), 20, 2, 'x 16 = hero centre, y 46 = feet'),
    ('fx_s_frostblink_out', lambda: blink(ICE, ice=True), 20, 2, 'x 16 = hero centre, y 46 = feet'),
    ('fx_s_frostblink_in', lambda: blink(ICE, ice=True, arrive=True), 20, 2, 'x 16 = hero centre, y 46 = feet'),
    ('fx_s_icebolt', icebolt_loop, 12, 2, 'centre; faces right'),
    ('fx_s_icebolt_hit', ice_shatter, 20, 2, 'centre on the contact point'),
    ('fx_s_heatwave', heatwave, 18, 2, 'centre x 48, y 40 = hero centre'),
    ('fx_levelup', levelup, 12, 2, 'x 24 = hero centre, y 92 = feet'),
]


def check(im):
    pal = {hx(p)[:3] for p in PALETTE}
    a = np.array(im)
    op = a[:, :, 3] > 0
    cols = {tuple(c) for c in a[op][:, :3]}
    return dict(colors=len(cols), off_palette=len(cols - pal), semi_alpha=int(((a[:, :, 3] > 0) & (a[:, :, 3] < 255)).sum()))


def main():
    os.makedirs(OUT, exist_ok=True); os.makedirs(PRE, exist_ok=True)
    man, made = [], {}
    for key, fn, fps, sc, piv in SHEETS:
        frames = fn()
        fw, fh = frames[0].size
        sheet = Image.new('RGBA', (fw * len(frames), fh))
        for i, f in enumerate(frames):
            sheet.alpha_composite(f, (i * fw, 0))
        sheet.save(os.path.join(OUT, key + '.png'))
        man.append({key: {'file': key + '.png', 'fw': fw, 'fh': fh, 'n': len(frames)}})
        made[key] = (frames, fps, sc)
        print(key, fw, fh, len(frames), check(sheet))
    with open(os.path.join(OUT, 'manifest_entries.jsonl'), 'w') as fo:
        for e in man:
            fo.write(json.dumps(e) + '\n')
    previews(made)


def previews(made):
    bg = (30, 24, 48, 255)
    # GIFs at game size (x2) x2 for viewing = x4, on a dark backdrop with a floor line
    for key, (frames, fps, sc) in made.items():
        fw, fh = frames[0].size; z = sc * 2
        imgs = []
        for f in frames + [Image.new('RGBA', (fw, fh))] * 2:
            b = Image.new('RGBA', (fw, fh), bg); b.alpha_composite(f)
            imgs.append(b.resize((fw * z, fh * z), Image.NEAREST).convert('P', palette=Image.ADAPTIVE, colors=32))
        imgs[0].save(os.path.join(PRE, f'fx_v2_{key}.gif'), save_all=True, append_images=imgs[1:], duration=int(1000 / fps), loop=0, disposal=2)
    # contact sheet: each effect a row of frames at x3 (art px), labels
    z = 3; pad = 6
    rows = []
    for key, (frames, fps, sc) in made.items():
        fw, fh = frames[0].size
        r = Image.new('RGBA', (len(frames) * (fw * z + pad) + 200, fh * z + 18), bg)
        d = ImageDraw.Draw(r)
        d.text((4, 2), f'{key}  {fw}x{fh} x{len(frames)}  {fps}fps  draw x{sc}', fill=(255, 250, 240, 255))
        for i, f in enumerate(frames):
            x = 4 + i * (fw * z + pad)
            d.rectangle([x - 1, 15, x + fw * z, 16 + fh * z], outline=(52, 42, 72, 255))
            r.alpha_composite(f.resize((fw * z, fh * z), Image.NEAREST), (x, 16))
        rows.append(r)
    W_ = max(r.width for r in rows); H_ = sum(r.height + 4 for r in rows)
    sheet = Image.new('RGBA', (W_, H_), bg); y = 0
    for r in rows:
        sheet.alpha_composite(r, (0, y)); y += r.height + 4
    sheet.convert('RGB').save(os.path.join(PRE, 'fx_v2_sheet.png'))


if __name__ == '__main__':
    main()
