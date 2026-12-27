"""REQ-ART-136, 156~159 (Gemini): backgrounds -> 640x360 strips the game draws 2x (src/11zz9b_bg.js).
1) the star mark (bottom right) is covered with the neighbouring part of the picture that fits its surroundings best
2) magenta -> clear, BOX-reduce to 640x360, hard alpha   3) a layer that stops above the picture's bottom is set down on it (its ragged underside is left out)
4) the wrap: the best cut positions are searched, then the end runs into the start along the path where they differ least (no smoothing)
5) calmer and darker (dim, less colour), then the 32 colours by the same Lab match the game uses
usage (repo root): python3 assets/pipeline/last_bg.py [outdir] [word in the key]"""
import json, os, sys
import numpy as np
from PIL import Image
from pal import PAL_RGB, rgb_lab

RAW, GAME = 'assets/design/raw/gemini/REQ-ART-%s.png', 'assets/game/'
OUT = sys.argv[1] if len(sys.argv) > 1 else GAME; ONLY = sys.argv[2] if len(sys.argv) > 2 else ''
W, H = 640, 360
LAB = np.array([rgb_lab(*c) for c in PAL_RGB]); PAL = np.array(PAL_RGB, 'uint8')

# key: raw, dim, mute(0..1 less colour and contrast), options: base = the layer is set down on the picture's bottom, trim = how much of each end the cut may leave out
D = dict
def three(key, raw, back, mid, fore, names=('back', 'mid', 'fore'), set=0, sat=None, green=0, stone=''):
    return {'bg_%s_%s' % (key, l): D(raw='%s_%s' % (raw, n), dim=v[0], mute=v[1], base=set and l == 'mid', trim=6 if l == 'fore' else 70, sat=sat, green=green, stone=l in stone) for l, n, v in zip(('back', 'mid', 'fore'), names, (back, mid, fore))}

N156 = ('back', 'middle', 'front')
JOBS = {}
for a in (
    three('temple', '156_bg_temple', (.8, .35), (.68, .35), (.6, .3), N156),
    three('harven', '156_bg_harven', (.78, .4), (.52, .5), (.5, .4), N156, green=1),
    three('lair', '156_bg_lair', (.7, .4), (.45, .45), (.6, .3), N156),
    three('archive', '157_archive', (.78, .3), (.55, .4), (.5, .4), sat=1.2),
    three('chaintower', '157_chaintower', (.75, .3), (.5, .4), (.45, .45), sat=1.25),
    three('mirrorhall', '157_mirrorhall', (.5, .45), (.4, .45), (.42, .4), set=1, sat=1.3),
    three('roots', '157_roots', (.62, .4), (.5, .45), (.45, .4), set=1, sat=1.25),
    three('drumcave', '158_drumcave', (.75, .3), (.42, .5), (.5, .4), set=1, stone='back'),
    three('forge', '158_forge', (.85, .3), (.58, .4), (.5, .4), set=1),
    three('hotcave', '158_hotcave', (.62, .45), (.6, .35), (.5, .35), set=1),
    three('tomb', '158_tomb', (.8, .3), (.6, .4), (.78, .3), set=1, sat=.7, stone='back mid fore'),
    three('burning', '159_burning', (.7, .3), (.6, .35), (.5, .35), sat=1.05),
    three('whitepass', '159_whitepass', (.74, .4), (.55, .4), (.36, .4), set=1, sat=1.35, stone='back fore'),
    three('snowplain', '159_snowplain', (.7, .4), (.6, .4), (.36, .4), sat=1.35, stone='back fore'),
    three('harvensnow', '159_harvensnow', (.7, .35), (.55, .4), (.36, .4), set=1, sat=1.3, stone='back fore'),
    three('starhall', '159_starhall', (.8, .3), (.55, .4), (.5, .4), set=1),
    {'bg_capital': D(raw='136_bg_capital', dim=.68, mute=.35, sat=1.1), 'bg_springvale': D(raw='136_bg_springvale', dim=.78, mute=.35, green=1), 'bg_firstfire': D(raw='136_bg_firstfire', dim=1, mute=.2)},
): JOBS.update(a)
for k in ('bg_harven_fore', 'bg_harvensnow_fore'): del JOBS[k]  # one thick post in front of the town: it hid the houses and the people


FAR = ('starhall_fore', 'lair_front', 'archive_mid', 'mirrorhall_fore', 'chaintower_fore', 'roots_back')  # upright things: the best fitting part stands above or below the mark, not beside it


def star(a, far=False):  # 48x48 mark at a fixed place
    y0, y1, x0, x1 = 608, 664, 1196, 1252; m = np.zeros(a.shape[:2], bool); yy, xx = np.mgrid[y0:y1, x0:x1]
    m[y0:y1, x0:x1] = (np.abs(xx - 1223.5) + np.abs(yy - 635.5)) < 36
    P = 10; Y, X = slice(y0 - P, y1 + P), slice(x0 - P, x1 + P); near = a[Y, X, :3].astype(int); ring = ~m[Y, X]; best = (1e18, 0, 0)
    for dy in range(-240 if far else -90, 41, 2):
        for dx in range(-420, 41, 2) if far else [*range(-420, -59, 2), 60, 62]:
            ys, xs = y0 - P + dy, x0 - P + dx
            if ys < 0 or ys + near.shape[0] > a.shape[0] or xs + near.shape[1] > a.shape[1]: continue
            if far and (abs(dy) + abs(dx) < 76 or min(abs(dy), abs(dx)) > 90): continue
            e = ((a[ys:ys + near.shape[0]:2, xs:xs + near.shape[1]:2, :3].astype(int) - near[::2, ::2]) ** 2).sum(2)[ring[::2, ::2]].sum() * (1 + (abs(dx) + abs(dy)) / 4000)
            if e < best[0]: best = (e, dy, dx)
    _, dy, dx = best; ys, xs = np.where(m); a[ys, xs] = a[ys + dy, xs + dx]; return a


def load(raw):
    a = star(np.array(Image.open(RAW % raw).convert('RGBA')), raw.endswith(FAR)); r, g, b = (a[..., i].astype(int) for i in range(3))
    k = (r > 100) & (b > 100) & (g < np.minimum(r, b) - 60) & (abs(r - b) < 60); full = not k.any() or k.mean() < .01
    f = a.astype(float); al = np.where(k & (not full), 0., 1.)
    pre = np.dstack([f[..., :3] * al[..., None], al * 255]).round().astype('uint8')
    s = np.dstack([np.array(Image.fromarray(pre[..., i]).resize((W, H), Image.BOX)) for i in range(4)]).astype(float); on = s[..., 3] >= 128
    out = np.zeros((H, W, 4)); out[on, :3] = np.clip(s[on, :3] / (s[on, 3:4] / 255), 0, 255); out[on, 3] = 255; return out


def base(a):  # set down: the last row that is mostly filled comes to the bottom of the picture
    cov = (a[..., 3] > 0).mean(1); y = int(np.where(cov > min(.9, cov[H // 2:].max() * .97))[0][-1]) + 1; b = np.zeros_like(a); b[H - y:] = a[:y]; return b


def path(A, B):  # as ter_gemini.blend, with the cost
    d = ((A[..., :3] - B[..., :3]) ** 2).sum(2) + (A[..., 3] != B[..., 3]) * 60000; h, w = d.shape; c = d.copy()
    for y in range(1, h):
        p = np.pad(c[y - 1], 1, constant_values=1e18); c[y] += np.minimum(np.minimum(p[:-2], p[1:-1]), p[2:])
    return c


def wrap(a, trim=70):
    return min((cut(a, trim, o) for o in (36, 90)), key=lambda q: q[0])[1]


def cut(a, trim, o):
    best = []; t = a[::3]; q = t[..., :3] / 16; al = t[..., 3] > 0
    for l in range(0, trim + 1, 2):
        for r in range(0, trim + 1, 2):
            e = W - r; A, B = slice(e - o, e), slice(l, l + o)
            best.append((((q[:, A] - q[:, B]) ** 2).sum() + (al[:, A] != al[:, B]).sum() * 200 * 36 / o + (l + r) * 40, l, r))
    best.sort(); cand = []
    for _, l, r in best[:60]:
        c = path(a[:, W - r - o:W - r], a[:, l:l + o]); cand.append((c[-1].min() * (1 + (l + r) / 400), l, r, c))
    k, l, r, c = min(cand, key=lambda q: q[0]); A, B = a[:, W - r - o:W - r], a[:, l:l + o]; J = B.copy(); x = int(c[-1].argmin())
    for y in range(H - 1, -1, -1):
        J[y, :x] = A[y, :x]
        if y: lo = max(0, x - 1); x = lo + int(c[y - 1, lo:x + 2].argmin())
    print('   cut', l, r, o, 'cost/row', int((k / H) ** .5)); return k * (1 + o / 400), np.hstack([J, a[:, l + o:W - r - o]])


def tone(a, dim, mute, sat=None, green=0, stone=''):
    c = a[..., :3] * dim; l = (c * [.3, .59, .11]).sum(2, keepdims=True); c = l + (c - l) * (sat if sat else 1 - mute * .5); m = c[a[..., 3] > 0].mean(0); c = m + (c - m) * (1 - mute * .35); c = np.clip(c, 0, 255).round().astype(int)
    u, inv = np.unique(c.reshape(-1, 3), axis=0, return_inverse=True); L = np.array([rgb_lab(*map(int, k)) for k in u]); i = np.empty(len(u), int); bad = np.zeros(32)
    if not green: bad[20:24] = 1e9  # no green specks in stone and snow
    if stone: bad[8:12] = 1e9  # grey stone and snow in shade stay grey, not brown
    for s in range(0, len(u), 20000): i[s:s + 20000] = (((L[s:s + 20000, None] - LAB[None]) ** 2).sum(2) + bad).argmin(1)
    q = i[inv.reshape(-1)].reshape(a.shape[:2]); q[a[..., 3] == 0] = 32
    for _ in range(3):  # a lone dot (at most one like it around) of nearly the same colour joins its neighbours: flat areas stay flat; bright dots (stars, sparks) stay
        n = np.stack([np.roll(q, (dy, dx), (0, 1)) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dx or dy]); lone = ((n == q).sum(0) <= 1) & (q < 32)
        r = q.copy()
        for y, x in zip(*np.where(lone)):
            v = np.bincount(n[:, y, x], minlength=33); v[32] = 0; b = int(v.argmax())
            if v[b] >= 3 and ((LAB[b] - LAB[q[y, x]]) ** 2).sum() < 900: r[y, x] = b
        q = r
    return q


if __name__ == '__main__':
    man = {}
    for key, j in JOBS.items():
        if ONLY not in key: continue
        print(key); a = load(j['raw'])
        if j.get('base'): a = base(a)
        a = wrap(a, j.get('trim', 70)); q = tone(a, j['dim'], j['mute'], j.get('sat'), j.get('green', 0), j.get('stone', 0)); on = a[..., 3] > 0
        im = Image.fromarray(np.where(on, q, 32).astype('uint8'), 'P'); im.putpalette([v for c in PAL_RGB for v in c] + [0, 0, 0])
        im.save(os.path.join(OUT, key + '.png'), optimize=True, **({} if on.all() else {'transparency': 32})); man[key] = {'file': key + '.png', 'fw': a.shape[1], 'fh': H, 'n': 1}
    if os.path.abspath(OUT) == os.path.abspath(GAME):
        mp = GAME + 'manifest.json'; m = json.load(open(mp, encoding='utf8')); m.update(man); json.dump(m, open(mp, 'w', encoding='utf8', newline='\n'), indent=1)
