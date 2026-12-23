# 2026-12-23 (user: "match the heroes to the NPCs", "the colours stick out", "take Rian's hat off, short coat, tidy").
# Kael and Rian rebuilt from the large REQ-ART-027/028 originals: as tall as the townsfolk, one ink line round the outside,
# calmer palette colours. Rian has no hatless original yet, so until REQ-ART-093 he is Kael's drawing with black hair,
# a dark red coat cut at the thigh and a fire staff.
# usage (repo root): python3 assets/pipeline/hero_match.py [outdir]
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
import hero_gemini as H
from pal import PALETTE, hex_rgb
OUT = sys.argv[1] if len(sys.argv) > 1 else 'assets/game'
CELL, FACE_X, TALL = 96, 49, 58  # 58 + the ink line above and below = 60 (townsfolk are 54-62)
INK = hex_rgb('#0d0a14')
PAL = np.array([hex_rgb(c) for c in PALETTE if c not in ('#1c3024', '#30502e', '#52783a', '#8cae52')], float)  # no green on them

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

def as_rian(a, on, f, h):
    """a: float rgb, h: standing height in source px"""
    fx, f0, f1 = f; H_, W_ = on.shape; Y, X = np.mgrid[0:H_, 0:W_]; L = lum(a); r, b = a[..., 0], a[..., 2]; ch = a.max(-1) - a.min(-1)
    ice = on & (b - r > 45) & (L > 125); skin = on & (r - b > 22) & (r > 150); pale = on & ~ice & ~skin & (L > 62)
    hair = pale & (np.abs(X - fx) < h * .115) & (Y < f1 - h * .012) & (Y > f0 - h * .13)
    eyes = hair & (Y > f0 + (f1 - f0) * .45) & (np.abs(X - fx) < h * .05) & (L > 120); hair &= ~eyes  # white of the eye and pale cheek
    wide = nd.binary_opening(pale & ~hair, iterations=max(2, int(h * .011))); wide = nd.binary_dilation(wide, iterations=max(2, int(h * .012))) & pale & ~hair
    thin = pale & ~hair & ~wide
    dark = on & ~pale & ~ice & ~skin; legs = nd.binary_dilation(nd.binary_opening(dark, iterations=max(2, int(h * .012))), iterations=max(2, int(h * .01))) & dark
    # the coat ends at the thigh
    belt = f0 + h * .40; cut = f0 + h * .505; row = legs[min(H_ - 1, int(belt)):min(H_, int(belt + h * .05))]; hx = np.where(row)[1].mean() if row.any() else fx
    low = (Y > cut) | ((np.abs(X - hx) > h * .17) & (Y > belt)); gone = wide & low
    near = nd.binary_dilation(gone, iterations=max(2, int(h * .012))); gone |= near & dark & ~legs & low
    out = a.copy(); 
    out[hair] = ramp(L, [(60, '#0d0a14'), (170, '#1e1830'), (225, '#1e1830'), (255, '#342a48')])[hair]
    out[skin] = ramp(L, [(110, '#94663e'), (165, '#bf9058'), (200, '#e6c48e')])[skin]; out[eyes] = hex_rgb('#e6c48e')
    out[wide] = ramp(L, [(60, '#2a1a18'), (105, '#5a1424'), (175, '#5a1424'), (215, '#8e2230'), (255, '#a02c32')])[wide]
    out[thin] = ramp(L, [(60, '#2a1a18'), (120, '#4a2e22'), (200, '#94663e'), (255, '#bf9058')])[thin]
    out[ice] = ramp(L, [(125, '#c63a34'), (170, '#ef6a3a'), (205, '#ffa630'), (245, '#ffe070')])[ice]
    out[dark] = ramp(L, [(0, '#0d0a14'), (35, '#1e1830'), (62, '#342a48')])[dark]
    return out, on & ~gone

def as_kael(a, on):
    L = lum(a)[..., None]; m = a.mean(-1, keepdims=True); return m + (a - m) * .85 - np.clip(L - 200, 0, 55) * .35, on

def cell(who, k, j, frames, s):
    fr = frames[k][j][0]; arr = np.array(fr).astype(float); on = arr[..., 3] > 0; a = arr[..., :3]; f = head(a, on, 2 if (k, j) == ('extra', 2) else 1); h = TALL / s  # kneeling: the hand is the larger patch
    if f is None: f = (a.shape[1] / 2, 0.1 * h, 0.2 * h)
    a, on = as_rian(a, on, f, h) if who == 'rian' else as_kael(a, on)
    im = Image.fromarray(np.dstack([np.clip(a, 0, 255), on * 255.]).astype('uint8'), 'RGBA'); r = np.array(H.reduce(im, s)); o = r[..., 3] > 0
    lab, n = nd.label(o, np.ones((3, 3)))  # loose dots
    for i in range(1, n + 1):
        if (lab == i).sum() < 5: o[lab == i] = False
    c = np.zeros((CELL, CELL, 4), 'uint8'); ys = np.where(o.any(1))[0]; ox = round(FACE_X - f[0] * s); oy = CELL - 3 - (ys.max() + 1)
    q = PAL[np.argmin(((r[..., None, :3].astype(float) - PAL) ** 2 * [.3, .59, .11]).sum(-1), -1)]
    for y, x in zip(*np.where(o)):
        X, Y = x + ox, y + oy
        if 0 <= X < CELL and 0 <= Y < CELL: c[Y, X] = [*q[y, x], 255]
    if who == 'rian' and k in ('idle', 'hurt'):  # the staff ran behind the coat that is gone: join its two ends again
        br = np.zeros(c.shape[:2], bool)
        for t in ('#4a2e22', '#2a1a18', '#6e4630', '#94663e'): br |= (c[..., :3] == hex_rgb(t)).all(-1)
        br &= c[..., 3] > 0; br[:, FACE_X - (9 if k == 'idle' else 4):] = False; up = np.argwhere(br[:78]); dn = np.argwhere(br[78:]) + [78, 0]
        if len(up) and len(dn):
            (y0, x0), (y1, x1) = up[up[:, 0] == up[:, 0].max()][0], dn[dn[:, 0] == dn[:, 0].min()][0]
            for y in range(y0, y1 + 1):
                x = round(x0 + (x1 - x0) * (y - y0) / max(1, y1 - y0))
                for d in (0, 1):
                    if not c[y, x + d, 3]: c[y, x + d] = [*hex_rgb('#4a2e22' if d else '#6e4630'), 255]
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
    for who, fn in (('rian', 'hero.png'), ('kael', 'hero_kael.png')):
        sh = Image.new('RGBA', (CELL * len(ORDER), CELL)); faces = []
        for i, (k, j) in enumerate(ORDER):
            ready = who == 'rian' and k == 'idle'  # his own way of standing: knees bent, both hands on the staff (Kael stands straight)
            c, f = cell(who, *(('extra', 3) if ready else (k, j)), S, sc['extra' if ready else k])
            if ready and j in (1, 2):  # breath: everything above the waist sinks one dot
                q = np.array(c); w = CELL - 30; q[1:w] = q[:w - 1].copy(); c = Image.fromarray(q, 'RGBA'); f = [f[0], f[1] + 1]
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
