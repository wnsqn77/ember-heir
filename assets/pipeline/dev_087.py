"""Map devices and set pieces (REQ-ART-087, 088, 090, 094, 095, 096) -> game sheets. Cuts, scales, colour-fits and joins only.
usage (repo root): python3 assets/pipeline/dev_087.py [outdir]"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from ter_gemini import load, reduce, blend, GAME
from misc_gemini import loop_x, loop_y

OUT = sys.argv[1] if len(sys.argv) > 1 else GAME
man = {}


def save(k, a, fw=None):
    a = np.asarray(a).astype('uint8'); fw = fw or a.shape[1]; a[a[..., 3] == 0] = 0
    Image.fromarray(a, 'RGBA').save(os.path.join(OUT, k + '.png')); man[k] = dict(file=k + '.png', fw=fw, fh=a.shape[0], n=a.shape[1] // fw); print(k, a.shape[1], a.shape[0])


def clean(name):  # keyed, without the maker's mark and stray dots
    a = load(name).copy(); on = a[..., 3] > 0; H, W = on.shape; lab, n = nd.label(on, np.ones((3, 3)))
    for i, s in enumerate(nd.find_objects(lab), 1):
        y, x = s; small = (y.stop - y.start) < 60 and (x.stop - x.start) < 60
        if (small and x.start > W * .8 and y.start > H * .66 and x.stop < W * .985) or (lab[s] == i).sum() < 40: a[s][lab[s] == i] = 0
    a[..., 3] = np.where(a[..., 3] > 0, 255, 0); return a


def box(a): ys, xs = np.where(a[..., 3] > 0); return a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]


def rim(s):  # one dark dot around the figure where the picture's own outline was lost
    on = s[..., 3] > 0; e = on & ~nd.binary_erosion(np.pad(on, 1), np.ones((3, 3)))[1:-1, 1:-1]; L = s[..., :3].astype(int).sum(2); s = s.copy(); s[e & (L > 330)] = (30, 24, 48, 255); return s


def fit(q, w, h, foot=True, tone=1., line=True, stretch=False):
    q = q.copy(); q[..., :3] = q[..., :3] * tone; k = min(w / q.shape[1], h / q.shape[0]); W, H = (w, h) if stretch else (max(1, round(q.shape[1] * k)), max(1, round(q.shape[0] * k))); s = reduce(q, W, H, .45)
    if line: s = rim(s)
    o = np.zeros((h, w, 4), 'uint8'); y = h - H if foot else (h - H) // 2; x = (w - W) // 2; o[y:y + H, x:x + W] = s; return o


def one(k, name, w, h, **kw): save(k, fit(box(clean(name)), w, h, **kw))


def cells(name, n):  # n figures, each cut from its own part of the strip, all at the same scale around the same middle
    a = clean(name); W = a.shape[1] / n; return [a[:, int(i * W):int((i + 1) * W)] for i in range(n)]


def strip(k, q, w, h, foot=True, line=True, tone=1.):
    b = [np.where(c[..., 3] > 0) for c in q]; y0, y1 = min(v[0].min() for v in b), max(v[0].max() for v in b) + 1; half = max(max(abs(v[1].min() - (v[1].min() + v[1].max()) / 2), 1) for v in b); r = []
    s = min(w / (2 * half + 1), h / (y1 - y0))
    for c, v in zip(q, b):
        m = (v[1].min() + v[1].max()) // 2; hw = int(w / s / 2); src = np.zeros((int(h / s), 2 * hw, 4), int); top = src.shape[0] - (y1 - y0) if foot else (src.shape[0] - (y1 - y0)) // 2
        x0, x1 = max(0, m - hw), min(c.shape[1], m + hw); g = c[y0:y1, x0:x1]; top = max(0, top); src[top:top + g.shape[0], x0 - (m - hw):x0 - (m - hw) + g.shape[1]] = g[:src.shape[0] - top]
        src[..., :3] = src[..., :3] * tone; t = reduce(src, w, h, .45); r.append(rim(t) if line else t)
    save(k, np.hstack(r), w)


def ends(name, w=96, h=24, tone=1.):  # a long thing -> 16 end, 64 that repeats, 16 end
    q = box(clean(name)).copy(); q[..., :3] = q[..., :3] * tone; per = q.shape[0] / h; W = max(100, round(q.shape[1] / per)); s = reduce(q, W, h, .45); O = 8
    if W > 128: s = np.hstack([s[:, :64], s[:, -64:]])
    L, R, M = s[:, :16].copy(), s[:, -16:].copy(), s[:, 16:80].copy(); M[:, -O:] = blend(M[:, -O:], s[:, 16 - O:16]); return np.hstack([L, M, R])


def flat(s):  # the top row carries feet: no holes in it
    s = s.copy(); f = np.array([30, 24, 48, 255])
    for x in range(s.shape[1]): s[0, x] = s[0, x] if s[0, x, 3] else (s[1, x] if s[1, x, 3] else f)
    return s


def patch(name):  # opaque picture: the maker's mark is covered by the piece beside it
    a = load(name).copy(); a[..., 3] = 255; h, w = a.shape[:2]; y0, y1, x0, x1 = int(h * .8), int(h * .93), int(w * .84), int(w * .95); a[y0:y1, x0:x1] = a[y0:y1, 2 * x0 - x1:x0]; return a


if __name__ == '__main__':
    logs = [clean('087_forest_roll_%d' % i) for i in (1, 2, 3, 4)]; save('roll_log', np.hstack([fit(box(q), 54, 24, stretch=True) for q in logs]), 54); one('roll_log_brk', '087_forest_roll_break', 72, 40)
    save('roll_cart', np.hstack([fit(box(clean('088_minecart_big_%d' % i)), 50, 40, stretch=True) for i in (1, 2)]), 50); one('roll_cart_brk', '088_minecart_big_break', 72, 40)
    one('crate_pile', '088_crate_wall', 34, 66, stretch=True, tone=.9); one('crate_pile_brk', '088_crate_wall_broken', 64, 20); one('mine_lamp', '088_mine_lamp', 24, 48, foot=False)
    save('shaft_back', loop_y(loop_x(reduce(patch('088_shaft_back'), 270, 270), 256), 256))
    for k, w in (('small', 24), ('mid', 36), ('big', 52)): strip('ball_' + k, cells('090_snowball_' + k, 4), w, w, foot=False)
    q = cells('090_snowball_burst', 4)  # each was painted against a stone wall and on a line: only the snow is kept
    for c in q:
        L = c[..., :3].sum(2); c[(L < 560) & (c[..., 3] > 0)] = 0
    strip('ball_burst', q[:3], 64, 48, foot=False, line=False); one('pass_flag', '090_snow_pass_flag', 24, 64)
    a = clean('094_fall_ice'); a[a[..., 3] == 0] = 0; s = reduce(box(a), 160, 104, .5); save('fall_ice', loop_y(s, 96)); a = clean('094_fall_ice_top'); save('fall_top', reduce(box(a), 160, 32, .5)); one('fall_foot', '094_fall_ice_foot', 192, 48, line=False)
    save('thin_ice', np.hstack([np.vstack([reduce(box(c), 32, h, .4), np.zeros((12 - h, 32, 4), 'uint8')]) for c, h in zip(cells('094_thin_ice', 4), (7, 7, 8, 12))]), 32); save('plt_ledge', ends('094_ledge_lamp'))
    strip('bal_ice', cells('095_bal_ice', 4), 48, 32); one('bal_bolt', '095_bal_bolt', 40, 9, foot=False, line=False, stretch=True); strip('ice_gate', cells('095_ice_gate', 4), 32, 48, line=False); one('sewer_grate', '095_sewer_grate', 64, 64); save('wall_top', ends('095_wall_top'))
    save('chan_ice', flat(fit(box(clean('096_chan_ice')), 84, 22, stretch=True, line=False))); q = clean('096_chan_break'); W = q.shape[1] // 3; strip('chan_break', [q[:, i * W:(i + 1) * W] for i in range(3)], 96, 40)
    q = fit(box(clean('096_table_ice')), 96, 24, stretch=True); save('table_ice', q); one('chair_ice', '096_chair_ice', 28, 30); one('wine_rack', '096_wine_rack', 30, 56); one('floor_crack', '096_floor_crack', 80, 20, stretch=True, line=False, tone=.5)
    # the tall wood: a filled far layer and a near frame of trunks and boughs, both 272x240
    a = patch('087_forest_back_tall'); a[..., :3] = a[..., :3] * .72; save('gforest_back', loop_x(reduce(a, 290, 240), 272)); a = load('087_forest_front_tall').copy(); h, w = a.shape[:2]; y0, y1, x0, x1 = int(h * .81), int(h * .93), int(w * .85), int(w * .95)
    a[y0:y1, x0:x1] = a[2 * y0 - y1:y0, x0:x1]; a[..., :3] = a[..., :3] * .5; save('gforest_front', loop_x(reduce(a, 290, 240, .5), 272))
    mp = GAME + 'manifest.json'
    if OUT == GAME: m = json.load(open(mp, encoding='utf8')); m.update(man); json.dump(m, open(mp, 'w', encoding='utf8', newline='\n'), indent=1)
