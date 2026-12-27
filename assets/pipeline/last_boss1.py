"""REQ-ART-133, 138, 143~147 (Gemini): the bosses' own pictures -> g2_<name> (stand and walk, 4) and g2_<name>_act (ready / raise / strike / recover).
Cuts, scales, colour-fits only. Each sheet has its own scale, so that the body is the same size in both; the ground line is the raw sheet's.
usage (repo root): python3 assets/pipeline/last_boss1.py [outdir] [word in the job name]"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from dev_087 import clean, box, fit, save, cells, rim, reduce, man, OUT, GAME

only = sys.argv[2] if len(sys.argv) > 2 else ''


def cutup(name, n):  # n figures: the n largest pieces, each with the crumbs of its own cell; rows kept
    a = clean(name); lab, m = nd.label(a[..., 3] > 0, np.ones((3, 3))); size = nd.sum(a[..., 3] > 0, lab, range(1, m + 1)); mid = nd.center_of_mass(a[..., 3] > 0, lab, range(1, m + 1)); W = a.shape[1] / n
    top = sorted(np.argsort(-size)[:n], key=lambda i: mid[i][1]); cx = [mid[i][1] for i in top]; own = {i: min(n - 1, int(mid[i][1] / W)) for i in range(m)}; own.update({t: j for j, t in enumerate(top)}); r = []
    if [int(c / W) for c in cx] != list(range(n)): print('  !! pieces', name, [round(c / W, 2) for c in cx])
    for j in range(n): c = a.copy(); c[~np.isin(lab, [i + 1 for i in own if own[i] == j])] = 0; r.append(c)
    return r


def strip(k, name, w, h, dot, mid='mass', n=4, foot=3, fly=False, at=None, dx=(0, 0, 0, 0), pick=None, line=True):
    """dot = raw pixels per picture dot; mid = what stands in the middle of the cell: 'mass', 'feet' or 'box'; fly = keep every height as it is in the raw, around the middle of the cell"""
    q = cutup(name, n); q = [q[i] for i in pick] if pick else q; B = [np.where(c[..., 3] > 0) for c in q]; low = [b[0].max() + 1 for b in B]; base = sorted(low)[len(low) // 2]; r = []; mids = (min(b[0].min() for b in B) + max(low)) / 2
    for i, (c, (ys, xs)) in enumerate(zip(q, B)):
        b = c[ys.min():low[i], xs.min():xs.max() + 1]; W, H = max(1, round(b.shape[1] / dot)), max(1, round(b.shape[0] / dot)); t = reduce(b, W, H, .45); t = rim(t) if line else t
        if mid == 'feet': f = np.where(b[int(b.shape[0] * .88):, :, 3].any(0))[0]; m = (f.min() + f.max()) / 2
        elif mid == 'mass': m = xs.mean() - xs.min()
        else: m = b.shape[1] / 2
        up = round((base - low[i]) / dot); y = round(h / 2 + (ys.min() - mids) / dot) if fly else h - foot + 1 - (up if abs(up) > 4 else 0) - H; x = round((at or w / 2) - m / dot) + dx[i]; o = np.zeros((h, w, 4), 'uint8')
        if x < 0 or y < 0 or x + W > w or y + H > h: print('  !! does not fit', k, i, 'x', x, x + W, 'y', y, y + H)
        x0, x1, y0, y1 = max(0, x), min(w, x + W), max(0, y), min(h, y + H); o[y0:y1, x0:x1] = t[y0 - y:y1 - y, x0 - x:x1 - x]; r.append(o)
    save(k, np.hstack(r), w)


def pair(k, raw, w, h, dw, da, **kw): a = kw.pop('act', {}); strip('g2_' + k, raw + '_g2_' + k, w, h, dw, **kw); strip('g2_' + k + '_act', raw + '_g2_' + k + '_act', w, h, da, **{**kw, 'mid': 'feet', **a})


def claws():  # the white gauntlets of the hooded one's reach, without him: a hand and its sleeve, afloat
    a = clean('143_g2_whitehand_act'); r = []; o = []
    for pts in ([(820, 219), (807, 231), (807, 255), (816, 272), (835, 275), (990, 300), (990, 196), (880, 196), (872, 222), (835, 219)], [(1382, 186), (1368, 200), (1368, 222), (1376, 238), (1390, 241), (1535, 250), (1535, 145), (1400, 145), (1400, 186)],
                [(1874, 242), (1856, 262), (1855, 292), (1862, 293), (1905, 303), (1915, 350), (1995, 350), (1995, 262), (1925, 262), (1890, 243)]):
        m = Image.new('L', a.shape[1::-1]); ImageDraw.Draw(m).polygon(pts, fill=1); c = a.copy(); c[np.asarray(m) == 0] = 0; r.append(box(c))
    for q in (r[0], r[1], r[0], r[2]):
        t = rim(reduce(q, round(q.shape[1] / 2.67), round(q.shape[0] / 2.67), .45)); c = np.zeros((64, 80, 4), 'uint8'); y, x = (64 - t.shape[0]) // 2, (80 - t.shape[1]) // 2; c[y:y + t.shape[0], x:x + t.shape[1]] = t; o.append(c)
    save('g2_whiteclaw', np.hstack(o), 80)


def ash(k, y0=0, dark=False):  # brown earth -> the grey ash that lies on the burnt path (from row y0 down; dark: only the three darkest, where there is skin and wood too)
    M = {'2a1a18': '342a48', '4a2e22': '4e4264', '6e4630': '6e6284', '94663e': '9a90aa', 'bf9058': '9a90aa', 'e6c48e': 'd4cede'}; p = os.path.join(OUT, k + '.png'); a = np.asarray(Image.open(p)).copy(); h = lambda c: [int(c[i:i + 2], 16) for i in (0, 2, 4)]
    for i, (f, t) in enumerate(M.items()):
        if dark and i > 2: break
        on = (a[..., :3] == h(f)).all(2) & (a[..., 3] > 0); on[:y0] = False; a[on, :3] = h(t)
    Image.fromarray(a).save(p)


def grave():
    strip('g2_gravekeeper_act', '138_g2_gravekeeper_act', 176, 144, 3.41, mid='feet')
    strip('g2_gravekeeper_out', '138_g2_gravekeeper_out', 144, 144, 3.7, mid='box')
    strip('grave_hands', '138_grave_hands', 72, 88, 5.12, mid='box'); strip('grave_heap', '138_grave_heap', 96, 48, 8, mid='box', n=3); q = cells('138_grave_ash', 4); save('grave_ash', np.hstack([reduce(c[96:480, 32:480], 56, 48, .45) for c in q]), 56)
    ash('grave_heap'); ash('grave_hands'); ash('g2_gravekeeper_out', 118, True)
    save('icon_gravebone', fit(box(clean('138_icon_gravebone')), 24, 24, foot=False), 24)


JOBS = dict(
    morkan=lambda: pair('morkan', '133', 208, 176, 4.67, 3.5, mid='box'),
    morkan2=lambda: pair('morkan2', '133', 208, 176, 4.67, 3.5, mid='box'),
    nightfire=lambda: pair('nightfire', '143', 272, 176, 3, 2.75),
    nightshades=lambda: pair('nightshades', '143', 320, 200, 2.25, 2.0),
    whitekeeper=lambda: pair('whitekeeper', '143', 240, 176, 3.5, 3.0),
    whitechief=lambda: pair('whitechief', '144', 224, 144, 4, 3.1),
    whiteexam=lambda: pair('whiteexam', '144', 192, 128, 4, 3.7),
    whitehunter=lambda: pair('whitehunter', '144', 216, 112, 4, 3.4),
    whitesoldier=lambda: pair('whitesoldier', '144', 112, 64, 8, 7),
    stonehearth=lambda: pair('stonehearth', '145', 176, 160, 4, 3.4),
    stonegate=lambda: pair('stonegate', '145', 160, 120, 5, 4.4),
    morkangeneral=lambda: pair('morkangeneral', '145', 208, 160, 4, 3.2),
    firestatue=lambda: pair('firestatue', '145', 256, 160, 3.2, 2.8),
    alphawolf=lambda: pair('alphawolf', '147', 176, 112, 4, 3.6),
    fiendking=lambda: pair('fiendking', '147', 240, 192, 2.9, 2.8),
    yeti=lambda: pair('yeti', '147', 176, 160, 4, 3.5),
    frostifrit=lambda: pair('frostifrit', '147', 256, 176, 3.12, 2.8),
    shardhardun=lambda: pair('shardhardun', '147', 224, 176, 3.1, 2.9),
    heartecho=lambda: strip('gm_heartecho', '146_gm_heartecho', 256, 256, 1.75, mid='box', fly=True),
    heartborn=lambda: (strip('gm_heartborn', '146_gm_heartborn', 160, 160, 4, mid='box', fly=True), strip('gm_heartborn_atk', '146_gm_heartborn_atk', 160, 160, 4, mid='box', fly=True)),
    shards=lambda: [strip('g2_heartshard_' + c, '146_g2_heartshard_' + c, 64, 64, 8, mid='box', fly=True) for c in ('red', 'blue')],
    whiteclaw=claws, grave=grave,
)

if __name__ == '__main__':
    for n, f in JOBS.items():
        if only in n: f()
    if os.path.abspath(OUT) == os.path.abspath(GAME): mp = GAME + 'manifest.json'; m = json.load(open(mp, encoding='utf8')); m.update(man); json.dump(m, open(mp, 'w', encoding='utf8', newline='\n'), indent=1)
