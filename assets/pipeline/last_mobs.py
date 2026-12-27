"""REQ-ART-148, 149, 164, 167 and FREE_20261227_cinder_hound_mob (Gemini): monsters -> g3_<name> (walk 4) and g3_<name>_act (ready / gather / strike / back).
Cuts, scales and colour-fits only. The scale is one raw dot = one game dot wherever the size allows it.   usage (repo root): python3 assets/pipeline/last_mobs.py [outdir] [word in the name]"""
import json, os, sys
import cv2
from art_105 import *  # its cutters; its own jobs are not run

WALK = [0, 1, 2, 3]
SWAP = lambda **k: {tuple(int(a[i:i + 2], 16) for i in (1, 3, 5)): tuple(int(b[i:i + 2], 16) for i in (1, 3, 5)) for a, b in zip(k['a'].split(), k['b'].split())}
BONE = SWAP(a='#94663e #bf9058 #e6c48e #6e4630 #4a2e22 #2a1a18', b='#6e6284 #9a90aa #d4cede #4e4264 #342a48 #1e1830')  # the yellow skull of the attack takes the grey of the one that floats
WHITE = SWAP(a='#121c38 #1e3458 #2e5284 #4a7eb6 #82b6e2 #c4e8ff', b='#1e1830 #342a48 #6e6284 #9a90aa #d4cede #fffaf0')  # blue plate -> the white of the soldiers it belongs to
HARE = SWAP(a='#1e3458 #2e5284 #4a7eb6', b='#342a48 #6e6284 #9a90aa')
STEEL = SWAP(a='#4a2e22 #6e4630 #94663e #bf9058', b='#342a48 #4e4264 #6e6284 #9a90aa')


def hue(r, g, b, keep):  # the coat of the one that already walks in the game: the light and dark of the picture in another colour, eyes and embers kept
    def f(a): a = a.copy(); c = a[..., :3].astype(float); L = (c * [.3, .59, .11]).sum(2)[..., None]; a[..., :3] = np.where(keep(c)[..., None], c, np.clip(L * [r, g, b], 0, 255)); return a
    return f


GREY = hue(1.18, 1.12, 1.25, lambda c: (c[..., 0] > 150) & (c[..., 1] < 80)); NAVY = hue(1.2, 1.08, 1.9, lambda c: (c[..., 0] > 140) & (c[..., 1] < 70)); PALE = hue(1.75, 1.7, 1.8, lambda c: c[..., 1] > 200); ASH = hue(.52, .47, .62, lambda c: (c[..., 0] > 170) & (c[..., 2] < 130))


def frill(t):  # the line only round bodies: thin strokes of wind, claws and sparks keep their light
    on = t[..., 3] > 0; core = nd.binary_dilation(nd.binary_erosion(np.pad(on, 1), np.ones((3, 3)), iterations=2)[1:-1, 1:-1], np.ones((3, 3)), iterations=3); return np.where(core[..., None], rim(t), t)


def quad(shape, pts): m = np.zeros(shape, 'uint8'); cv2.fillPoly(m, [np.array(pts, int)], 1); return m > 0


def plug(a):  # holes that the key left inside a figure: light purple flame was taken for the ground and comes back, a little hole (an open mouth) closes with the line colour
    lab, n = nd.label(a[..., 3] == 0); idx = range(1, n + 1); size = nd.sum(lab > 0, lab, idx); g = nd.mean(a[..., 1], lab, idx); a = a.copy()
    back = np.isin(lab, [i + 1 for i in range(n) if g[i] > 45 and size[i] < 9000]); a[back, 3] = 255; a[np.isin(lab, [i + 1 for i in range(n) if size[i] < 260 and g[i] <= 45])] = (30, 24, 48, 255); return a


def parts(name, n, by, tone=None):  # [(figure, its top in the strip, where the middle of its cell lies)]
    a = plug(clean(name)); a = tone(a) if tone else a; r = []; W = a.shape[1] / n
    if by == 'cell': q = [a[:, int(i * a.shape[1] / n):int((i + 1) * a.shape[1] / n)] for i in range(n)]
    else:  # the largest piece of each part of the strip, with the crumbs nearest to it
        lab, m = nd.label(a[..., 3] > 0, np.ones((3, 3))); size = nd.sum(a[..., 3] > 0, lab, range(1, m + 1)); C = nd.center_of_mass(a[..., 3] > 0, lab, range(1, m + 1)); q = []
        top = [max((i for i in range(m) if int(C[i][1] // W) == k), key=lambda i: size[i]) for k in range(n)]; ob = nd.find_objects(lab)
        gap = lambda i, t: max(0, ob[i][1].start - ob[t][1].stop, ob[t][1].start - ob[i][1].stop)
        own = [min(range(n), key=lambda k: (0 if i == top[k] else 1, gap(i, top[k]), abs(C[i][1] - C[top[k]][1]))) for i in range(m)]
        for k in range(n): c = a.copy(); c[~np.isin(lab, [i + 1 for i in range(m) if own[i] == k])] = 0; q.append(c)
    for c in q: ys, xs = np.where(c[..., 3] > 0); r.append((box(c), ys.min(), W / 2 - xs.min()))
    return r


def sheet(k, name, n, s, take=None, fly=0, up=0, at=0, swap=None, by='', off=None, tone=None):
    """the cell is as wide and high as its figures need. fly: keep how high each one hangs in the strip; up: rows of air under it; at: columns the figure stands off the middle; off: the same per frame"""
    q = parts(name, n, by, tone); q = [q[i] for i in take] if take else q; base = max(y + c.shape[0] for c, y, z in q); r = []
    for i, (c, y, z) in enumerate(q):
        t = reduce(c, max(1, round(c.shape[1] * s)), max(1, round(c.shape[0] * s)), .5)
        if swap:
            src = t.copy()
            for a, b in swap.items(): t[(src[..., :3] == a).all(2) & (src[..., 3] > 0), :3] = b
        t = frill(t); lab, k2 = nd.label(t[..., 3] > 0, np.ones((3, 3))); on = lab == 1 + int(np.argmax(nd.sum(lab > 0, lab, range(1, k2 + 1)))); m = z * s if by == 'cell' else (on.sum(0) * np.arange(t.shape[1])).sum() / on.sum()
        r.append((t, round(at + (off[i] if off else 0) - m), up + (round((base - y - c.shape[0]) * s) if fly else 0)))
    pack(k, r)


def pack(k, r):  # figures (picture, x of its left side from the middle of the cell, rows of air under it) -> one strip
    w = 2 * max(max(-x, x + t.shape[1]) for t, x, u in r) + 4; h = max(t.shape[0] + u for t, x, u in r) + 4; h += h % 2; o = np.zeros((h, w * len(r), 4), 'uint8')
    for i, (t, x, u) in enumerate(r): X = i * w + w // 2 + x; Y = h - 2 - u - t.shape[0]; o[Y:Y + t.shape[0], X:X + t.shape[1]] = t
    save(k, o, int(w))


# the soldier with the mirror: where the mirror stands in each frame (corners in the raw strip). His plate goes white, the mirror keeps its ice; `bare` is the same man without it
R = lambda x0, y0, x1, y1: [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
MIRROR = {'': [R(313, 111, 409, 418), R(823, 113, 921, 418), R(1335, 110, 1434, 418), [(1848, 123), (1935, 114), (1962, 420), (1874, 427)]],
          '_act': [R(311, 135, 402, 442), [(806, 116), (888, 105), (954, 399), (873, 412)], [(1349, 105), (1442, 100), (1467, 403), (1370, 409)], [(1848, 126), (1934, 117), (1962, 422), (1874, 430)]],
          '_turn': [R(313, 111, 409, 418), [(808, 122), (914, 118), (928, 415), (817, 419)], [(1304, 120), (1408, 116), (1437, 418), (1329, 424)], [(1643, 118), (1732, 118), (1723, 425), (1631, 418)]],
          '_daze': [[(275, 109), (363, 95), (442, 384), (354, 405)], [(783, 107), (866, 90), (959, 373), (886, 391)], [(1295, 116), (1379, 101), (1471, 379), (1391, 405)], None]}


def mirrorman(s=.2):
    done = {}
    for k, Q in MIRROR.items():
        a = plug(clean('167_g3_mirrorman' + k)); W = a.shape[1] // 4; r = []; bare = []
        for i, pts in enumerate(Q):
            if not pts: continue
            m = quad(a.shape[:2], pts); c = np.zeros_like(a); x0 = i * W; c[:, x0:x0 + W] = a[:, x0:x0 + W]
            if k == '_act' and i == 2: right = np.maximum.accumulate(m, 1) & ~m; c[right] = 0; star = quad(a.shape[:2], R(1440, 150, 1536, 300)) & ~m; c[star] = 0  # the arrow drawn on the push is left out
            man_ = c.copy(); man_[nd.binary_dilation(m, np.ones((3, 3)), iterations=7)] = 0; lab, n = nd.label(man_[..., 3] > 0, np.ones((3, 3))); size = nd.sum(lab > 0, lab, range(1, n + 1)); big = int(np.argmax(size)) + 1
            man_[np.isin(lab, [j + 1 for j, v in enumerate(size) if v < 1200 and (k != '_daze' or nd.center_of_mass(lab == j + 1)[0] > 90)])] = 0
            ys, xs = np.where(lab == big); mid = (xs.min() + xs.max()) / 2 if k != '_act' else xs.mean(); base = ys.max() + 1; H, WW = round(base * s), 160
            def put(q, fill): S = np.zeros((base, round(WW / s), 4), int); X0 = round(mid - WW / s / 2); A0, A1 = max(0, X0), min(q.shape[1], X0 + S.shape[1]); S[:, A0 - X0:A1 - X0] = q[:base, A0:A1]; return reduce(S, WW, H, .5)
            body = put(man_, 0); src = body.copy()
            for p, b in WHITE.items(): body[(src[..., :3] == p).all(2) & (src[..., 3] > 0), :3] = b
            body = frill(body); g = c.copy(); g[~m] = 0; glass = put(g, 0); both = np.where(glass[..., 3:] > 0, glass, body); done.setdefault(k, []).append(both); bare.append(body)
        if k in ('', '_daze', '_act'): done['_bare' + k] = bare
        if k == '_daze': del done[k]
    for k, L in done.items():
        r = []
        for t in L: ys, xs = np.where(t[..., 3] > 0); r.append((t[ys.min():ys.max() + 1, xs.min():xs.max() + 1], xs.min() - 80, t.shape[0] - ys.max() - 1))
        pack('g3_mirrorman' + k, r)


def pair(n, nr, s, sa, **kw):  # two strips of four; _name=.. is for the attack strip only
    a = {k[1:]: kw.pop(k) for k in list(kw) if k[0] == '_'}
    if only not in n: return
    sheet('g3_' + n, nr + '_g3_' + n, 4, s, **kw); sheet('g3_' + n + '_act', nr + '_g3_' + n + '_act', 4, sa, **{**kw, **a})


def eight(n, s, **kw):  # one strip of eight
    if only not in n: return
    raw = '149_g2_' + n; a = {k[1:]: kw.pop(k) for k in list(kw) if k[0] == '_'}; sheet('g3_' + n, raw, 8, s, take=WALK, **kw); sheet('g3_' + n + '_act', raw, 8, s, take=[4, 5, 6, 7], **{**kw, **a})


if __name__ == '__main__':
    N = 1 / 4.6656  # the dot of the strips that came 1493 wide
    for n, s, t in (('wolf', .15, GREY), ('spider', .145, NAVY), ('cinderwisp', .25, ASH), ('ember_slime', .188, None)):
        if only in n: sheet('pl_m_%s_atk' % n, '148_pl_m_%s_atk' % n, 4, s, tone=t)
    pair('wraith', '148', .25, .25, fly=1); pair('icewisp', '148', .25, .25, fly=1); pair('frostghost', '148', .25, .25, fly=1, up=6)
    pair('ashbat', '148', 1 / 8, .15, fly=1, _fly=0)
    eight('culthound', .22); eight('whitehound', .22); eight('icepatrol', .32); eight('patrolman', .287); eight('shieldman', .3); eight('ashguard', .29)
    eight('ashshadow', .3, tone=PALE); eight('lastwinter', .36, up=4, fly=1); eight('wickwisp', .32, fly=1); eight('firemote', .25, by='cell', fly=1); eight('ratboss', .4); eight('rabbitboss', .38)
    pair('tombwisp', '164', N, N, fly=1, up=4); pair('swamp', '164', N, N); pair('fireskull', '164', N, .235, fly=1, _swap=BONE); pair('frostfiend', '164', N, N)
    if only in 'frostbeast': [sheet('g3_frostbeast' + a, '164_g3_frostfiend' + a, 4, .25) for a in ('', '_act')]  # the great one of the plains, drawn at twice the dot
    pair('frostgolem', '164', .25, .25); pair('iceskel', '164', .25, .25, swap=STEEL); pair('ghoul', '164', .24, .27); pair('rabbit', '164', .185, .16, swap=HARE)
    if only in 'mirrorman': mirrorman()
    if os.path.abspath(OUT) == os.path.abspath(GAME): mp = GAME + 'manifest.json'; m = json.load(open(mp, encoding='utf8')); m.update(man); json.dump(m, open(mp, 'w', encoding='utf8', newline='\n'), indent=1)
