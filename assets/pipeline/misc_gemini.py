"""Gemini map pieces (REQ-ART-077) and 384-wide backdrops (REQ-ART-074) -> game sheets. Cuts, scales, colour-fits and joins only.
usage: python3 assets/pipeline/misc_gemini.py"""
import json, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ter_gemini import load, reduce, blend, vblend, GAME  # noqa: E402

HV = lambda a, y0, y1, x0, x1: a[int(y0):int(y1), int(x0):int(x1)]


def loop_x(s, w):  # s is wider than w: close it on itself
    o = s.shape[1] - w; t = s[:, :w].copy(); t[:, :o] = blend(s[:, w:w + o], s[:, :o]); return t


def loop_y(s, h):
    return loop_x(s.transpose(1, 0, 2), h).transpose(1, 0, 2)


def ladder(n, rungs):  # whole number of rungs in one 16px tile
    a = load('077_ladder_' + n); on = a[..., 3] > 0; H = a.shape[0]; xs = np.where(on.mean(0) > .5)[0]; x0, x1 = xs[0], xs[-1] + 1; mid = (x0 + x1) // 2
    r = on[:int(H * .9), mid - 8:mid + 8].mean(1) > .5; st = [y for y in range(1, len(r)) if r[y] and not r[y - 1]]; per = (st[-1] - st[0]) / (len(st) - 1); y = st[1] - per * .4
    s = reduce(HV(a, y, y + per * rungs, x0, x1), 14, 16, .42); o = np.zeros((16, 16, 4), 'uint8'); o[:, 1:15] = s; print('ladder', n, len(st), round(per)); return o


def spikes(n):
    if n == 'thorn':  # the second, red one: one bush a tile
        a = load('077_spike_thorn_v2'); on = a[..., 3] > 0; ys = np.where(on.mean(1) > .02)[0]; s = loop_x(reduce(HV(a, ys[0], ys[-1] + 1, 0, a.shape[1]), 20, 16, .4), 16); return np.hstack([s, s])
    a = load('077_spike_' + n); on = a[..., 3] > 0; on[:, int(a.shape[1] * .92):] &= n != 'iron'; ys, xs = np.where(on)
    if n == 'iron': s = reduce(HV(a, ys.min(), ys.max() + 1, xs.min(), xs.max() + 1), 32, 13, .45)
    else: s = loop_x(reduce(HV(a, ys.min(), ys.max() + 1, 0, a.shape[1] * .74), 38, 16, .45), 32)
    o = np.zeros((16, 32, 4), 'uint8'); o[16 - s.shape[0]:] = s; return o


def liquid(n):  # one picture that slides sideways: the four pictures differ too much to be frames of one wave
    a = load('077_liq_' + n); on = a[..., 3] > 0; top = int(np.where(on.mean(1) > .5)[0][0]); per = a.shape[1] / 38
    s = loop_x(reduce(HV(a, max(0, top - 3 * per), top + 26 * per, 0, a.shape[1]), 38, 29, .5), 32); s[6:, :, 3] = 255; d = s[17:25]; s = np.vstack([s[:16], d, d[::-1]]);  # deep rows mirror, so they stack
    return np.hstack([s, s])


def block():
    a = load('077_iceblock'); a = a.copy(); a[int(a.shape[0] * .88):] = 0; ys, xs = np.where(a[..., 3] > 0); s = reduce(HV(a, ys.min(), ys.max() + 1, xs.min(), xs.max() + 1), 32, 64, .4); return s


def wall(n):
    a = load('077_wall_' + n); a = a.copy(); a[..., 3] = 255; h, w = a.shape[:2]; a[int(h * .74):int(h * .94), int(w * .8):] = a[int(h * .5):int(h * .5) + int(h * .94) - int(h * .74), int(w * .8):]  # the generator's star
    return loop_y(loop_x(reduce(a[int(h * .12):int(h * .9)], 142, 106), 128), 96)


def back(n, dim):
    a = load('074_' + n); h, w = a.shape[:2]; key = n.endswith('back'); a = a.copy()
    if key: a[..., 3] = 255
    y0, y1, x0, x1 = int(h * .76), int(h * .92), int(w * .87), int(w * .95); a[y0:y1, x0:x1] = a[y0:y1, 2 * x0 - x1:x0]
    s = loop_x(reduce(a, 424, 238, .45), 384); s = s[:, :].copy(); s[..., :3] = (s[..., :3] * dim).astype('uint8'); return s


if __name__ == '__main__':
    out = {'lad_wood': ladder('wood', 2), 'lad_rope': ladder('rope', 2), 'lad_ice': ladder('ice', 2), 'iceblock': block()}
    for n in ('iron', 'thorn', 'ice'): out['spk_' + n] = spikes(n)
    out['liq_water'] = liquid('water_4'); out['liq_lava'] = liquid('lava_1')
    for n in ('dirt', 'mine', 'ice'): out['wall_' + n] = wall(n)
    for n, d in (('gplains_back', .92), ('gplains_middle', .85), ('gplains_front', 1), ('gsnow_back', .9), ('gsnow_middle', .8), ('gsnow_front', .9)): out[n] = back(n, d)
    mp = GAME + 'manifest.json'; man = json.load(open(mp, encoding='utf8'))
    for k, im in out.items():
        Image.fromarray(im.astype('uint8'), 'RGBA').save(GAME + k + '.png'); man[k] = dict(file=k + '.png', fw=im.shape[1], fh=im.shape[0], n=1); print(k, im.shape[1], im.shape[0])
    json.dump(man, open(mp, 'w', encoding='utf8', newline='\n'), indent=1)
