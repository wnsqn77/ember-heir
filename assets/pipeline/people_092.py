"""REQ-ART-091, 092 (Gemini) -> the people, beasts and backdrops of Kael's first part. Cuts, sizes and colour-fits only.
usage (repo root): python3 assets/pipeline/people_092.py [outdir]"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import hero_093 as H
from pal import PALETTE, hex_rgb
OUT = sys.argv[1] if len(sys.argv) > 1 else 'assets/game'; man = {}
def save(name, a, fw, fh, n):
    Image.fromarray(a, 'RGBA').save(os.path.join(OUT, name + '.png')); man[name] = dict(file=name + '.png', fw=fw, fh=fh, n=n); print(name, fw, fh, n)
HD = 1.5  # the folk are cut as fine as the heroes (hero_093.RES): cells of 144 drawn at 1x, marked hd in the manifest
def hd(name, figs, W=96, HH=96, tone=lambda c: c): strip(name, [(q, s * HD) for q, s in figs], int(W * HD), int(HH * HD), tone); man[name]['hd'] = 1
def body(q, s, W, HH, tone=lambda c: c, foot=2):
    """one figure in a cell: middle of the body (rows 30-70%) in the middle of the cell, soles `foot` dots above the bottom"""
    r = H.small(q, s, tone); h, w = r.shape[:2]; m = r[..., 3] > 0; cx = int(np.median(np.where(m[int(h * .3):int(h * .7) + 1])[1])); c = np.zeros((HH, W, 4), 'uint8'); ox = max(1, min(W // 2 - cx, W - 1 - w)) if w < W - 1 else W // 2 - w // 2; oy = HH - foot - 1 - h
    for y, x in zip(*np.where(m)):
        if 0 <= x + ox < W and 0 <= y + oy < HH: c[y + oy, x + ox] = r[y, x]
    lab, n = nd.label(c[..., 3] > 0, np.ones((3, 3)))
    for t in range(1, n + 1):
        if (lab == t).sum() < 4: c[lab == t] = 0
    return H.outline(c)
def strip(name, figs, W=96, HH=96, tone=lambda c: c, foot=2): save(name, np.hstack([body(q, s, W, HH, tone, foot) for q, s in figs]), W, HH, len(figs))
def by(raw, n, tall, ref=None):  # `tall` dots for the median figure
    q = H.cut(raw, n); s = tall / float(np.median([i.shape[0] for i in q])); return [(i, s) for i in q]
pale = lambda c: np.minimum(c, 236)  # pure white is left to the masks and eyes

if __name__ == '__main__':
    wk, at = by('092_whitecloak_walk', 4, 47), by('092_whitecloak_attack', 4, 1); s = 47 / H.cut('092_whitecloak_walk', 4)[0].shape[0]
    hs = lambda q: q.shape[0]
    a = [i for i, _ in at]; k = 42 / hs(a[1]); strip('g2_whitecloak', wk, 96, 80, pale); strip('g2_whitecloak_act', [wk[1], (a[0], k), (a[2], k), (a[3], k)], 96, 80, pale)
    hd('fk_whitemask_idle', by('092_whitemask_idle', 4, 50)); hd('fk_whitemask_walk', by('092_whitemask_walk', 4, 50))
    hd('fk_sirinyoung_idle', by('092_sirin_young_idle', 4, 46)); hd('fk_sirinyoung_walk', by('092_sirin_young_walk', 4, 46))
    idl, att = by('092_captain_idle', 4, 74), H.cut('092_captain_attack', 4); k = 60 / hs(att[1]); strip('g2_captain', idl, 160, 112, foot=1); strip('g2_captain_act', [idl[0], (att[0], k), (att[2], k), (att[3], k)], 160, 112, foot=1)
    idl, att = by('092_eraser_idle', 4, 78), H.cut('092_eraser_attack', 4); k = 74 / hs(att[0]); strip('g2_eraser', idl, 160, 112, foot=1); strip('g2_eraser_act', [idl[0], (att[0], k), (att[2], k), (att[3], k)], 160, 112, foot=1)
    f = H.cut('092_elda_fight', 4); k = 46 / hs(f[1]); I, U = H.cut('093_elda_idle', 4), H.cut('093_elda_hurt', 2); strip('g2_elda', [(q, .0975) for q in H.cut('093_elda_walk', 4)], 96, 80, H.elda); strip('g2_elda_act', [(I[0], .0955), (f[0], k), (f[2], k), (U[0], .078)], 96, 80, H.elda)
    pup = [(q, 17 / np.median([i.shape[0] for i in H.cut('091_white_puppy', 6)])) for q in H.cut('091_white_puppy', 6)]; hd('fk_puppy_idle', pup[:2], 48, 32); hd('fk_puppy_walk', pup[2:], 48, 32)
    q = H.cut('091_wolf_den', 1)[0]; r = H.outline(np.pad(H.small(q, 84 / q.shape[1], lambda c: c), ((1, 0), (1, 1), (0, 0)))); save('wolf_den', r, r.shape[1], r.shape[0], 1)
    # backdrops: 272x153 like the others of this kind, in all 32 colours
    H.PAL = np.array([hex_rgb(c) for c in PALETTE], float)
    for g, raw in (('gbefore', '091_frostvale_before'), ('gwhite', '092_white_room')):
        for part in ('back', 'middle', 'front'):
            a = np.array(Image.open(H.RAW + raw + '_' + part + '.png').convert('RGBA')); r_, g_, b_ = [a[..., i].astype(int) for i in range(3)]; a[..., 3] = np.where((r_ > 120) & (b_ > 120) & (g_ < 125) & (abs(r_ - b_) < 80), 0, 255);
            q = a.copy(); ys, xs = (slice(604, 676), slice(1190, 1262)); 
            if part != 'front': q[ys, xs] = q[604:676, 1112:1184] if g == 'gbefore' else q[526:598, 1190:1262]  # the generator's mark: covered with what is beside it (the slope) or above it (the wall)
            save(g + '_' + part, H.small(q, 272 / a.shape[1], lambda c: c), 272, 153, 1)
    a = np.array(Image.open(H.RAW + '092_bridge_harben.png').convert('RGBA')); a[604:676, 1190:1262] = a[604:676, 1112:1184]; save('gbridge_back', H.small(a, 272 / a.shape[1], lambda c: c), 272, 153, 1)
    M = 'assets/game/manifest.json'; m = json.load(open(M, encoding='utf8')); m.update(man)
    if OUT == 'assets/game': json.dump(m, open(M, 'w', encoding='utf8', newline='\n'), indent=1)
