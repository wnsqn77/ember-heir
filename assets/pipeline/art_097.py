"""REQ-ART-097~104 and FREE_20261224 (Gemini) -> game sheets: rolling things, shortcut doors, the sleeping bat, icicles, cracks, howling wolves, the practice yard, the skeleton foreman.
Cuts, scales, colour-fits only (the heroes' new poses are in hero_093.py).   usage (repo root): python3 assets/pipeline/art_097.py [outdir]"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from dev_087 import clean, box, fit, one, save, strip, cells, rim, reduce, load, man, OUT, GAME


def row(k, figs, w, h, s, foot, at, mid=None, line=True, tone=None):  # one scale for all, feet on row `foot`, the point mid(figure) (raw) on column `at`
    r = []
    for i, q in enumerate(figs):
        q = tone(q) if tone else q; W, H = max(1, round(q.shape[1] * s)), max(1, round(q.shape[0] * s)); t = reduce(q, W, H, .45); t = rim(t) if line else t; o = np.zeros((h, w, 4), 'uint8')
        x = round(at - (mid(q, i) if mid else q.shape[1] / 2) * s); y = foot + 1 - H
        for yy in range(max(0, y), min(h, y + H)):
            x0, x1 = max(0, x), min(w, x + W); o[yy, x0:x1] = t[yy - y, x0 - x:x1 - x]
        r.append(o)
    save(k, np.hstack(r), w)


def low(q, part=.1):  # the middle of what stands on the ground
    h = q.shape[0]; ys, xs = np.where(q[int(h * (1 - part)):, :, 3] > 0); return (xs.min() + xs.max()) / 2


def figs(name, n): return [box(c) for c in cells(name, n)]


def paler(k, up, add=0):  # the coat of the wolf that already walks in the game: less colour, lighter
    def f(q): q = q.copy(); a = q[..., :3].astype(float); L = (a * [.3, .59, .11]).sum(2)[..., None]; eye = (a[..., 0] - a[..., 2] > 60)[..., None]; q[..., :3] = np.where(eye, a, np.clip((L + (a - L) * k) * up + add * (L > 40), 0, 255)); return q
    return f


def big(q):  # only the largest piece, no sparks round it
    lab, n = nd.label(q[..., 3] > 0, np.ones((3, 3))); size = nd.sum(q[..., 3] > 0, lab, range(1, n + 1)); q = q.copy(); q[lab != int(np.argmax(size)) + 1] = 0; return box(q)


def framed(name, x0, x1, y0, y1, n):  # drawn inside ruled boxes: each box without its line
    a = clean(name); W = (x1 - x0) / n; return [a[y0 + 6:y1 - 6, int(x0 + i * W) + 7:int(x0 + (i + 1) * W) - 7] for i in range(n)]


def ruled(name):  # where the ruled boxes stand
    a = load(name); dark = (a[..., :3].astype(int).sum(2) < 120) & (a[..., 3] > 0); ys = np.where(dark.sum(1) > a.shape[1] * .5)[0]; xs = np.where(dark[ys.min():ys.max()].mean(0) > .9)[0]; return int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())


if __name__ == '__main__':
    # 097 rolling things
    strip('roll_hay', [big(c) for c in cells('097_roll_haybale', 4)], 24, 24, foot=False)
    q = figs('097_hay_fire', 4); bale = min(c.shape[1] for c in q); row('hay_fire', q, 40, 40, 26 / 190, 38, 25, lambda c, i: c.shape[1] - 95)
    q = [big(c) for c in cells('097_roll_boulder', 4)]; row('roll_boulder', q, 38, 38, 36 / max(c.shape[0] for c in q), 36, 19)
    q = [big(c) for c in cells('097_roll_iceball', 4)]; hh = max(c.shape[0] for c in q)
    for i, n in enumerate((20, 26, 32, 38, 46)): row(f'roll_ice{i}', q, n, n, (n - 2) / hh, n - 2, n // 2)  # one ball in five sizes: melting, melting, whole, grown, grown
    strip('roll_log2', cells('097_log_roll', 4), 44, 30); one('cart_fire', '097_cart_fire', 50, 50)
    # 098 shortcut doors: shut and open are drawn at different sizes, both are brought to the same frame
    for th, w, h in (('plains', 44, 44), ('forest', 48, 50), ('cave', 46, 48), ('snow', 42, 50), ('ice', 34, 48)):
        for st in ('shut', 'open'): one('sc_%s_%s' % (th, st), '098_sc_%s_%s' % (th, st), w, h, stretch=True)
    # 099 the sleeping bat: three asleep, one waking with its wings open
    g = [box(c) for c in framed('099_g2_ashbat_sleep', *ruled('099_g2_ashbat_sleep'), 4)]; w = box(cells('099_ashbat_sleep', 2)[1]); H = 32; r = []
    for c in g[:3] + [w]:
        k = H / c.shape[0]; t = rim(reduce(c, max(1, round(c.shape[1] * k)), H, .45)); o = np.zeros((H, 52, 4), 'uint8'); x = max(0, (52 - t.shape[1]) // 2); t = t[:, :52]; o[:, x:x + t.shape[1]] = t; r.append(o)
    save('g2_ashbat_sleep', np.hstack(r), 52)
    # 101 icicles, cracks, two items
    q = figs('101_icicle_big', 3); s = 69 / max(c.shape[0] for c in q[:2]); r = []
    for c in q: t = reduce(c, 56, min(70, round(c.shape[0] * s)), .45); o = np.zeros((70, 56, 4), 'uint8'); o[:t.shape[0]] = rim(t); r.append(o)
    save('icicle_big', np.hstack(r), 56); strip('icicle_break', cells('101_icicle_break', 3), 96, 48, line=False)
    a = cells('FREE_20261224_shrine_icicle_trap', 4)[3]; a = box(a[:a.shape[0] // 2]); save('icicle_stump', fit(a, 56, 16, stretch=True))
    a = clean('101_items_101'); W = a.shape[1] // 2; save('ui_items3', np.hstack([fit(box(a[:, :W]), 24, 24, foot=False), fit(box(a[:, W:]), 24, 24, foot=False)]), 24)
    a = np.array(Image.open('assets/design/raw/gemini/REQ-ART-101_wall_crack.png').convert('RGB')).astype(int); on = ~((a[..., 0] - a[..., 1] > 90) & (a[..., 2] - a[..., 1] > 90)); r = []  # the cracks lie on panels of a darker key colour
    lab, n = nd.label(on, np.ones((3, 3))); size = nd.sum(on, lab, range(1, n + 1)); W = a.shape[1] / 3
    for i in range(3):
        ks = [j + 1 for j in range(n) if size[j] > 60 and int(np.where(lab == j + 1)[1].mean() / W) == i]; m = np.isin(lab, ks); ys, xs = np.where(m); L = a.sum(2) / 3; q = np.zeros((*m.shape, 4), int); q[m] = (13, 10, 20, 255); q[m & (L > 95)] = (154, 144, 170, 255)
        half = 230 * 2 // 3; cx = int(np.median(xs)); q = q[ys.min():ys.max() + 1, max(0, cx - 195):cx + 195]; H, Wd = 48, 32; t = np.zeros((H, Wd, 4), 'uint8'); yy, xx = np.where(q[..., 3] > 0); cnt = np.zeros((H, Wd)); lit = np.zeros((H, Wd)); tot = q.shape[0] / H * q.shape[1] / Wd
        np.add.at(cnt, (yy * H // q.shape[0], xx * Wd // q.shape[1]), 1); np.add.at(lit, (yy * H // q.shape[0], xx * Wd // q.shape[1]), q[yy, xx, 0] > 100); t[cnt > tot * .2] = (13, 10, 20, 255); t[(cnt > tot * .2) & (lit > cnt * .5)] = (154, 144, 170, 255); r.append(t)
    save('wall_crack', np.hstack(r), 32)
    # 102 howls: hind legs stay where they are; the same length of body as the walking strips
    for n, k, wide, at, tone in (('wilddog', 'g2_wilddog_howl', 60, 17, None), ('forestwolf', 'g2_forestwolf_howl', 62, 17, paler(.12, 1.75, 14)), ('frostwolf', 'g2_frostwolf_howl', 68, 11, paler(.45, 1.1, 10))):
        q = [big(c) for c in cells('102_%s_howl' % n, 3)]; row(k, q, 96, 64, wide / q[0].shape[1], 61, at + wide / 2, lambda c, i, b=q[0].shape[1]: b / 2, tone=tone)
    b = framed('102_lead_mark', *ruled('102_lead_mark'), 3); save('lead_mark', np.hstack([fit(big(b[0]), 16, 14, foot=False), fit(big(b[1]), 16, 14, foot=False), np.vstack([np.zeros((3, 16, 4), 'uint8'), fit(box(b[2]), 16, 8, foot=False), np.zeros((3, 16, 4), 'uint8')])]), 16)
    # 103 the yard
    q = [big(c) for c in cells('103_straw_post', 4)]; row('straw_post', q, 60, 48, 44 / q[0].shape[0], 45, 30, lambda c, i: low(c, .06)); one('yard_sign', '103_yard_sign', 32, 32); a = box(clean('103_yard_fence')); save('yard_fence', fit(a, 64, 24, stretch=True))
    # 104 the foreman, as tall as his diggers and a little over
    q = [big(c) for c in cells('104_foreman', 4)]; head = lambda c, i: (lambda xs: (xs.min() + xs.max()) / 2)(np.where(c[:int(c.shape[0] * .2), :, 3] > 0)[1]); row('g2_foreman', q, 96, 80, 62 / max(c.shape[0] for c in q), 77, 48, head)
    q = [big(c) for c in cells('104_foreman_act', 4)]; row('g2_foreman_act', q, 96, 80, 62 / q[0].shape[0], 77, 48, head)
    a = clean('104_call_mark'); W = a.shape[1] // 2; save('call_mark', np.hstack([fit(box(a[:, :W]), 20, 14, foot=False), fit(box(a[:, W:]), 20, 14, foot=False)]), 20)
    # 100: the crab whole (the blast is the plume of its first picture on the new shell; it cools grey), and the poultry. The bearer's new walk is another man than the one who tips the pot, so it waits.
    q = [big(c) for c in cells('100_lava_crab_walk', 4)]; k = 52 / max(c.shape[0] for c in q); row('g2_crab', q, 78, 66, k, 65, 39); w = np.asarray(Image.open(os.path.join(OUT, 'g2_crab.png')))
    old = box(cells('063_lava_crab_actions', 3)[2]); old = old[:int(old.shape[0] * .47)]; p = fit(box(old), 34, 34, line=False); a = w[:, :78].copy(); b = w[:, 78:156].copy(); c = a.copy(); hot = np.zeros((66, 78, 4), 'uint8'); top = np.where(c[..., 3] > 0)[0].min(); cx = int(np.where(c[top:top + 5, :, 3] > 0)[1].mean())
    y1 = min(66, top + 8); y0 = y1 - 34; src = p[max(0, -y0):]; y0 = max(0, y0); m = src[..., 3] > 0; c[y0:y1, cx - 17:cx + 17][m] = src[m]; save('g2_crab_act', np.hstack([a, b, c]), 78)
    g = a.copy(); L = (g[..., :3] * [.3, .59, .11]).sum(2) * .9 + 26; g[..., :3] = np.clip(L[..., None] * [1, .98, 1.08], 0, 255); pal = np.array([[13, 10, 20], [30, 24, 48], [52, 42, 72], [78, 66, 100], [110, 98, 132], [154, 144, 170], [212, 206, 222]]); g[..., :3] = pal[np.abs(g[..., :3].sum(2)[..., None].astype(int) - pal.sum(1)).argmin(-1)]; save('g2_crabcool', g)
    for n, k, w, h in (('hen', 'pr_henw', 26, 24), ('rooster', 'pr_roosterw', 30, 26)):
        q = [c[:int(c.shape[0] * .955)] if n == 'rooster' else c for c in (big(c) for c in cells('100_%s_walk' % n, 6))]; row(k, q, w, h, (h - 4) / q[0].shape[0], h - 1, w / 2)
    # FREE
    one('pr_board', 'FREE_20261224_sweep_scoreboard', 48, 48); one('pr_qlamp', 'FREE_20261224_quarry_lantern_post', 26, 54); one('fx_howl', 'FREE_20261224_howl_shockwave_fx', 56, 58, foot=False, line=False)
    # the gargoyle: a dead statue (its embers and eyes turned to stone), then the same awake
    q = big(clean('FREE_20261224_cinder_gargoyle')); w = fit(q, 78, 72); g = w.copy(); hot = (g[..., 3] > 0) & (g[..., 0].astype(int) - g[..., 2] > 50); L = (g[..., :3] * [.3, .59, .11]).sum(2); g[hot] = [[78, 66, 100, 255] if v < 150 else [110, 98, 132, 255] for v in L[hot]]; save('g2_garg', np.hstack([g, w]), 78)
    if OUT == GAME: mp = GAME + 'manifest.json'; m = json.load(open(mp, encoding='utf8')); m.update(man); json.dump(m, open(mp, 'w', encoding='utf8', newline='\n'), indent=1)
