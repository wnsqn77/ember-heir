# 2026-12-23. Both heroes from the large REQ-ART-026/027/028 originals: one outline, calmer palette colours, 48 dots tall
# (user: 104 px on screen was too small, 180 too large, "is there no middle?").
# Rian is his own drawing now (his poses, coat and staff, not Kael's body): the hat comes off, the coat ends at the thigh.
# Both heads are set dot by dot, the reduction smears a face this small. All of it stands in until REQ-ART-093.
# usage (repo root): python3 assets/pipeline/hero_match.py [outdir]
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
import hero_gemini as H
from pal import PALETTE, hex_rgb
OUT = sys.argv[1] if len(sys.argv) > 1 else 'assets/game'
CELL, FACE_X, TALL = 96, 49, 46  # 46 + the outline above and below = 48: 144 px on screen, between the 104 that was too small and the 180 that was too large (2026-12-23 user)
INK = hex_rgb('#1e1830')  # was the darkest ink: too hard an edge against the backdrops (2026-12-23 user)
PAL = np.array([hex_rgb(c) for c in PALETTE if c not in ('#1c3024', '#30502e', '#52783a', '#8cae52')], float)  # no green on them

HEADS = {'rian': ([
    '......hhhh....', '...hhhHHHHhh..', '..hHHHLLHHHHh.', '.hhHHLLHHHHHh.', '..hHHHHHHHHHh.', '.hhHHHHHHHHHh.', 'hhHHHHhHHhHHh.', '..hHHdhHshHs..', '.hhHhdsesses..', '...hddsesse...', '...h.ddssss...', '......ddss....'],
    {'h': '#0d0a14', 'H': '#1e1830', 'L': '#342a48', 's': '#e6c48e', 'd': '#bf9058', 'e': '#2a1a18'}),
  'kael': ([
    '.....WWWW.....', '...WWWWWWWW...', '..WWWLLWWWWW..', '.WWWLLWWWWWWW.', '.WWWWWWWWWWWW.', '.wWWWWWWWwWWW.', '.wWWWwWWWwWWw.', '.wwWWwsWWwsWw.', '..wWwdsWwses..', '..wwwdsswses..', '..ww.ddssss...', '......ddss....'],
    {'W': '#d4cede', 'w': '#9a90aa', 'L': '#fffaf0', 's': '#e6c48e', 'd': '#bf9058', 'e': '#342a48'})}
def lum(a): return a[..., 0] * .3 + a[..., 1] * .59 + a[..., 2] * .11
def ramp(L, stops):
    xs = [s[0] for s in stops]; cs = np.array([hex_rgb(s[1]) for s in stops], float)
    return np.stack([np.interp(L, xs, cs[:, i]) for i in range(3)], -1)

def head(a, on, nth=1):
    """face box from the largest skin patch (a raised hand is smaller)"""
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    sk = on & (r > 200) & (g > 140) & (b > 100) & (b < 215) & (r - b > 25)
    lab, n = nd.label(nd.binary_dilation(sk, iterations=max(2, a.shape[0] // 90)))
    if not n: return None
    size = nd.sum(sk, lab, range(1, n + 1)); k = int(np.argsort(size)[-min(nth, n)]) + 1; ys, xs = np.where((lab == k) & sk)
    return xs.mean(), ys.min(), ys.max()

def lian_face(a, on):
    """x, top, chin and hat width: pale skin right under the brown hat"""
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; h = a.shape[0]
    sk = on & (r > 215) & (g > 165) & (b > 125) & (b < 215) & (r - b > 25) & (g - b < 60) & (g - b > 8); hat = on & (r < 125) & (r > g + 8) & (g > b) & (r > 35) & (r - b > 14)
    lab, n = nd.label(nd.binary_dilation(sk, iterations=max(2, h // 110))); best = None; w = int(h * .08)
    for i in range(1, n + 1):
        ys, xs = np.where((lab == i) & sk)
        if len(ys) < 20: continue
        y0, x = ys.min(), xs.mean(); up = hat[max(0, int(y0 - h * .13)):y0, max(0, int(x - w)):int(x + w)]; sc = up.mean() * len(ys) ** .5 if up.size else 0
        if best is None or sc > best[0]: best = (sc, x, y0, ys.max())
    _, x, y0, y1 = best; dark = on & ~((r > g * 1.75) & (r > 60)) & ~((r > 215) & (b < 150)); wide = 0; c = int(x)
    for y in range(max(0, int(y0 - h * .12)), int(y0 + h * .03)):  # the brim: the longest unbroken row over the face
        row = dark[y]; l = c; q = c
        if not row[max(0, c - 3):c + 4].any(): continue
        while l > 0 and row[max(0, l - 3):l].any(): l -= 1
        while q < len(row) - 1 and row[q + 1:q + 4].any(): q += 1
        wide = max(wide, q - l)
    return x, y0, min(y1, y0 + wide * .27), wide, dark

def as_rian(a, on, f, hw0):
    """Rian's own originals (REQ-ART-026/028): the hat and head come off (Kael's head in black goes on later), the coat ends at the thigh"""
    fx, f0, f1, hw, hat = f; H_, W_ = on.shape; Y, X = np.mgrid[0:H_, 0:W_]; L = lum(a); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    red = on & (r > g * 1.75) & (r > 45) & (g < 95); fire = on & (r > 215) & (b < 150) & ~red & (np.abs(X - fx) > hw * .3)
    lab, n = nd.label(hat & on & (Y < f1) & (np.abs(X - fx) < hw * .56), np.ones((3, 3))); hit = np.unique(lab[max(0, int(f0 - hw * .3)):int(f1), int(fx - hw * .12):int(fx + hw * .12)]); off = np.isin(lab, hit[hit > 0]); off |= on & (np.abs(X - fx) < hw * .2) & (Y < f1) & (Y > f0 - hw * .5) & ~fire
    foot = np.where(on)[0].max(); belt = f1 + (foot - f1) * .36; cut = f1 + (foot - f1) * .60; row = on & ~red & (Y > belt + 4) & (Y < cut) & (L < 90); hx = X[row].mean() if row.any() else fx
    gone = red & ((Y > cut + (X - hx) * .12) | ((np.abs(X - hx) > hw * .56) & (Y > belt)))
    k = max(3, int(hw * .035)); near = nd.binary_dilation(gone, iterations=k) & on & ~red & (Y > belt) & (((r > 120) & (r > b + 45) & (L < 215) & ~fire) | (nd.binary_dilation(~on | gone, iterations=k) & (L < 45) & ~nd.binary_opening(on & ~red & ~gone, iterations=k)))
    out = a.copy(); coat = red & ~gone
    out[coat] = ramp(L, [(10, '#2a1a18'), (26, '#5a1424'), (54, '#8e2230'), (100, '#a02c32')])[coat]
    trim = on & ~red & ~fire & (r > 130) & (g < 190) & (r > b + 45); out[trim] = ramp(L, [(90, '#4a2e22'), (170, '#94663e'), (215, '#bf9058')])[trim]
    pants = on & (np.abs(r - b) < 22) & (L < 80); out[pants] = ramp(L, [(0, '#1e1830'), (30, '#342a48'), (62, '#4a3e66')])[pants]
    return out, on & ~off & ~gone & ~near

def as_kael(a, on):
    L = lum(a)[..., None]; m = a.mean(-1, keepdims=True); return m + (a - m) * .85 - np.clip(L - 200, 0, 55) * .35, on

def cell(who, k, j, frames, s):
    fr = frames[k][j][0]; arr = np.array(fr).astype(float); on = arr[..., 3] > 0; a = arr[..., :3]
    if who == 'rian':
        f = lian_face(a, on); a, on = as_rian(a, on, f, None)
    else:
        f = head(a, on, 2 if (k, j) == ('extra', 2) else 1); h = TALL / s  # kneeling: the hand is the larger patch
        if f is None: f = (a.shape[1] / 2, 0.1 * h, 0.2 * h)
        a, on = as_kael(a, on)
    im = Image.fromarray(np.dstack([np.clip(a, 0, 255), on * 255.]).astype('uint8'), 'RGBA'); r = np.array(H.reduce(im, s)); o = r[..., 3] > 0
    lab, n = nd.label(o, np.ones((3, 3)))  # loose dots
    for i in range(1, n + 1):
        if (lab == i).sum() < 5: o[lab == i] = False
    c = np.zeros((CELL, CELL, 4), 'uint8'); ys = np.where(o.any(1))[0]; ox = round(FACE_X - f[0] * s); oy = CELL - 3 - (ys.max() + 1)
    q = PAL[np.argmin(((r[..., None, :3].astype(float) - PAL) ** 2 * [.3, .59, .11]).sum(-1), -1)]
    for y, x in zip(*np.where(o)):
        X, Y = x + ox, y + oy
        if 0 <= X < CELL and 0 <= Y < CELL: c[Y, X] = [*q[y, x], 255]
    # the head is only a dozen dots wide: the reduction smears it, so both heads are set dot by dot (until REQ-ART-093)
    chin = round(f[2] * s + oy) - (1 if who == 'kael' else 0); rows, key = HEADS[who]; top = chin - len(rows) + 1
    if who == 'rian':  # what is left of the hat; the staff beside it stays
        for y in range(max(0, top - 4), chin):
            for x in range(FACE_X - (6 if k == 'extra' else 10), FACE_X + 7):
                if not ((x > FACE_X + 4 or x < FACE_X - 6) and c[y, x, 0] > 130): c[y, x] = 0
    for r_, row in enumerate(rows):
        for q_, ch in enumerate(row):
            if ch != '.' and 0 <= top + r_ < CELL: c[top + r_, FACE_X - 8 + q_] = [*hex_rgb(key[ch]), 255]
    m = c[..., 3] > 0; edge = nd.binary_dilation(m, [[0, 1, 0], [1, 1, 1], [0, 1, 0]]) & ~m; c[edge] = [*INK, 255]
    return Image.fromarray(c, 'RGBA'), [FACE_X, round((f[1] + f[2]) / 2 * s + oy)]

ORDER = [('idle', 0), ('idle', 1), ('idle', 2), ('idle', 3)] + [('run', i) for i in range(6)] + [('jump', 0), ('jump', 2), ('cast', 1), ('cast', 2), ('cast', 3), ('hurt', 0), ('idle', 0), ('idle', 2),
    ('dash', 0), ('ult', 1), ('jump', 0), ('jump', 1), ('jump', 2), ('extra', 0), ('extra', 2), ('cast', 0), ('hurt', 1), ('hurt', 0), ('extra', 0), ('dash', 1),
    ('idle', 0), ('idle', 2), ('idle', 0), ('idle', 2), ('idle', 0), ('idle', 0), ('idle', 0), ('idle', 2)]
if __name__ == '__main__':
    S = {k: H.load('kael', k) for k in H.STRIPS}
    # one scale per strip, from the size of the face
    def fh(k):
        v = []
        for fr, _ in S[k]:
            arr = np.array(fr).astype(float); f = head(arr[..., :3], arr[..., 3] > 0)
            if f: v.append(f[2] - f[1] + 1)
        return float(np.median(v))
    base = TALL / float(np.median([f.size[1] for f, _ in S['idle']])); F = {k: fh(k) for k in S}; sc = {k: base * F['idle'] / F[k] for k in S}; sc['hurt'] = base;  # the grimace makes that face taller; same drawing size as idle
    print({k: round(v, 4) for k, v in sc.items()})
    # Rian: his body (chin to sole) as long as Kael's times 0.97; each strip's scale from the width of the hat
    R = {k: H.load('lian', k) for k in H.STRIPS}; hats = {k: float(np.median([lian_face(np.array(fr).astype(float)[..., :3], np.array(fr)[..., 3] > 0)[3] for fr, _ in R[k]])) for k in R}
    body = lambda fr, f1: fr.size[1] - f1; kb = np.median([body(fr, head(np.array(fr).astype(float)[..., :3], np.array(fr)[..., 3] > 0)[2]) for fr, _ in S['idle']]) * sc['idle']
    rb = np.median([body(fr, lian_face(np.array(fr).astype(float)[..., :3], np.array(fr)[..., 3] > 0)[2]) for fr, _ in R['idle']]); rs = {'idle': kb * .97 / rb, 'run': .126, 'cast': .112, 'jump': .072, 'dash': .076, 'hurt': .062, 'ult': .065, 'extra': .092}  # the strips are drawn in different proportions, so: chin to sole against the standing frame, by pose
    for who, fn in (('rian', 'hero.png'), ('kael', 'hero_kael.png')):
        sh = Image.new('RGBA', (CELL * len(ORDER), CELL)); faces = []
        for i, (k, j) in enumerate(ORDER):
            ready = who == 'rian' and k == 'idle'  # his own way of standing: knees bent, both hands on the staff (Kael stands straight)
            kk = ('extra', 3) if ready else (k, j); c, f = cell(who, *kk, R, rs[kk[0]]) if who == 'rian' else cell(who, *kk, S, sc[kk[0]])
            if ready and j in (1, 2):  # breath: everything above the waist sinks one dot
                q = np.array(c); w = CELL - 24; q[1:w] = q[:w - 1].copy(); c = Image.fromarray(q, 'RGBA'); f = [f[0], f[1] + 1]
            sh.alpha_composite(c, (i * CELL, 0)); faces.append(f)
        sh.save(os.path.join(OUT, fn)); print('FACE', who, faces)
    # Elda: the townswoman's apron made her a housewife. Until REQ-ART-093 she is the staff bearer (g2_iska) in her portrait's colours
    for part in ('', '_act'):
        a = np.array(Image.open('assets/game/g2_iska%s.png' % part).convert('RGBA')); h_, w_ = a.shape[:2]; c = a[..., :3].astype(float); on = a[..., 3] > 0; L = lum(c); b_r = c[..., 2] - c[..., 0]; out = c.copy(); Y = np.mgrid[0:h_, 0:w_][0]
        for i in range(w_ // 96):
            S_ = (slice(None), slice(i * 96, i * 96 + 96)); o = on[S_]; sk = o & (c[S_][..., 0] - c[S_][..., 2] > 20) & (L[S_] > 90); body = np.where(o & (c[S_][..., 0] - c[S_][..., 2] > 20) & (L[S_] > 90)); 
            lab, n = nd.label(nd.binary_dilation(sk, iterations=1)); size = nd.sum(sk, lab, range(1, n + 1)); k = int(np.argmax(size)) + 1; ys, xs = np.where((lab == k) & sk); fx, fy = xs.mean(), ys.mean(); X = np.mgrid[0:h_, 0:96][1]
            q = c[S_]; l = L[S_]; br = b_r[S_]; hair = o & ~sk & (br < 45) & (l > 14) & (Y[S_] < fy + 4) & (X < fx + 8) & (X > fx - 20) & (Y[S_] > fy - 12)
            ice = o & (br > 25) & (l > 150); robe = o & ~hair & ~ice & ~sk & (br > 18) & (l > 22); t = out[S_]
            t[robe] = ramp(l, [(22, '#2a1a18'), (45, '#5a1424'), (80, '#8e2230'), (120, '#bf9058'), (160, '#e6c48e')])[robe]
            t[hair] = ramp(l, [(14, '#6e6284'), (40, '#9a90aa'), (80, '#d4cede')])[hair]; t[ice] = ramp(l, [(150, '#ef6a3a'), (185, '#ffa630'), (225, '#ffe070'), (250, '#fffaf0')])[ice]
        q = PAL[np.argmin(((out[..., None, :] - PAL) ** 2 * [.3, .59, .11]).sum(-1), -1)]; Image.fromarray(np.dstack([q, on * 255.]).astype('uint8'), 'RGBA').save(os.path.join(OUT, 'g2_elda%s.png' % part))
