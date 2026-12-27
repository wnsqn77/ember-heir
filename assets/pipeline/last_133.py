"""REQ-ART-133~169 and FREE_20261227 (Gemini): the last batch -> game sheets. Cuts, scales, colour-fits only.
usage (repo root): python3 assets/pipeline/last_133.py [outdir] [word in the job name]"""
import os, sys
from art_105 import *  # its cutters; its own jobs are not run
import skill_044 as S
JOBS.clear()
C = lambda n, k: cells(n, k)


def G(name, n):  # figures of uneven width: cut at the emptiest column near each border, rows kept
    a = clean(name); on = (a[..., 3] > 0).sum(0).astype(float); W = len(on); on = np.convolve(on, np.ones(5) / 5, 'same'); cut = [0]
    for i in range(1, n):
        m = i * W / n; lo, hi = max(cut[-1] + 20, int(m - W / n * .6)), int(m + W / n * .45); z = np.arange(lo, hi); cut.append(int(z[np.argmin(on[lo:hi] * 1e3 + abs(z - m))]))
    cut.append(W); return [a[:, cut[i]:cut[i + 1]] for i in range(n)]


@job
def skicons(): S.ICONS = [('139_ui_skicons_kael', 11, 3)]; keep = S.save; S.save = lambda k, a, w: save('skicons_kael', a, w); S.icons(); S.save = keep


def lay(k, q, w, h, side='c', own=False, s=None):  # whole pictures of one strip at one scale; own: each stands on its own lowest dot, else they keep their height in the strip
    q = [box(c) if own else c for c in q]; b = [np.where(c[..., 3] > 0) for c in q]; y0, y1 = min(v[0].min() for v in b), max(v[0].max() for v in b) + 1; W = max(v[1].max() - v[1].min() + 1 for v in b); s = s or min(w / W, h / (y1 - y0)); r = []
    for c, v in zip(q, b):
        g = c[(0 if own else y0):(c.shape[0] if own else y1), v[1].min():v[1].max() + 1]; t = ice(reduce(g, max(1, round(g.shape[1] * s)), max(1, round(g.shape[0] * s)), .42)); o = np.zeros((h, w, 4), 'uint8'); t = t[-h:, :w]
        X = 0 if side == 'l' else w - t.shape[1] if side == 'r' else (w - t.shape[1]) // 2; o[h - t.shape[0]:, X:X + t.shape[1]] = t; r.append(o)
    save(k, np.hstack(r), w)


def ice(t):  # edge dots that took a little of the key colour are the dark blues
    t = t.copy(); 
    for a, b in (((58, 42, 90), (30, 52, 88)), ((138, 106, 160), (74, 126, 182)), ((78, 66, 100), (46, 82, 132)), ((110, 98, 132), (74, 126, 182)), ((154, 144, 170), (130, 182, 226)), ((212, 206, 222), (196, 232, 255))): t[(t[..., :3] == a).all(-1), :3] = b
    return t


POSE = {'throw': (.236, [(230, 85), (146, 42), (113, 42), (123, 57)]), 'rise': (.165, [(165, 74), (164, 72), (164, 73), (165, 74)]), 'glide': (.262, [(220, 40), (246, 39), (237, 38), (230, 40)]),
        'spin': (.262, [(158, 61), (182, 50), (162, 48), (167, 50)]), 'guard': (.2, [(115, 60), (150, 40), (72, 88), (169, 69)]), 'kneel': (.194, [(154, 53), (155, 50), (155, 50), (89, 48)])}


@job
def poses():  # Kael's skill movements, behind the 63 cells there are: 63 throw, 67 rise, 71 glide, 75 spin, 79 guard, 83 kneel
    import hero_093 as H; from PIL import Image
    old = np.array(Image.open(GAME + 'hero_kael.png').convert('RGBA'))[:, :63 * 144]; r = [old]
    for k, (s, at) in POSE.items():
        for j, q in enumerate(H.cut('142_kael_sk_' + k, 4)):
            t = H.small(q, s, H.kael)
            if k == 'kneel': g = t[:, :, :3]; g[(g == (196, 232, 255)).all(-1)] = (212, 206, 222); g[(g == (130, 182, 226)).all(-1)] = (154, 144, 170)  # his hair is white, not blue
            t = H.outline(np.pad(t, ((1, 1), (1, 1), (0, 0)))); c = np.zeros((144, 144, 4), 'uint8'); h, w = t.shape[:2]; x = int(72 - at[j][0] * s) if k != 'glide' else 72 - w // 2 + 4; x = max(0, min(x, 144 - w)); t = t[-141:]; c[141 - t.shape[0]:141, x:x + w] = t[:, :144 - x]; r.append(c)
    save('hero_kael', np.hstack(r), 144)


@job
def kaelfx():
    f = lambda k, n, w, h, side='c', by=C, raw='140', **o: lay('fx_k_' + k, by('%s_fx_k_%s' % (raw, k), n), w, h, side, **o)
    f('lance', 4, 128, 40, 'r', G); f('lance_hit', 4, 112, 112); f('splinter', 4, 40, 40); f('mark', 5, 36, 36); f('icicle', 4, 60, 72, own=True); f('winterspear', 4, 320, 160, 'r', G); f('glacier', 5, 110, 176)
    f('freeze', 4, 104, 112); f('spread', 4, 240, 240); q = apart('140_fx_k_zero', 5); H = max(c.shape[0] for c in q); lay('fx_k_zero', [np.pad(c, (((H - c.shape[0]) // 2, H - c.shape[0] - (H - c.shape[0]) // 2), (0, 0), (0, 0))) for c in q], 400, 400)
    q = C('140_fx_k_avalanche', 4)
    for c in q:  # its left side was cut straight by the edge of the picture: round it off
        ys, xs = np.where(c[..., 3] > 0); y0, y1, x0 = ys.min(), ys.max(), xs.min(); h = y1 - y0; Y, X = np.mgrid[0:c.shape[0], 0:c.shape[1]]; u = np.clip((y1 - Y) / h, 0, 1); c[X < x0 + h * .42 * (1 - np.sqrt(np.clip(1 - u ** 2, 0, 1))) + h * .05 * np.abs(np.sin(u * 9))] = 0
    lay('fx_k_avalanche', q, 168, 130)
    q = [box(c) for c in C('140_fx_k_field', 4)]; save('fx_k_field', np.hstack([ice(loop(c, 96, 24)) for c in q]), 96)
    g = lambda *a, **k: f(*a, raw='141', **k)
    g('glide', 4, 192, 72, 'r', G); g('dance', 4, 208, 152); g('whiteout', 6, 236, 190); g('leap', 4, 100, 150); g('step', 4, 48, 28); g('mirror', 4, 76, 100); g('mirror_break', 4, 200, 200)
    g('wall', 5, 76, 134); g('thorn', 4, 200, 180); g('keep', 4, 200, 176); g('keep_wave', 4, 320, 52); g('shardfan', 4, 72, 56, 'l')


if __name__ == '__main__':
    for n, f in JOBS.items():
        if only in n: f()
    if os.path.abspath(OUT) == os.path.abspath(GAME): mp = GAME + 'manifest.json'; m = json.load(open(mp, encoding='utf8')); m.update(man); json.dump(m, open(mp, 'w', encoding='utf8', newline='\n'), indent=1)
