"""REQ-ART-105~121, 123 and FREE_20261225/26 (Gemini) -> game sheets: quarry, nest, gargoyle, boulder, ice store, ice thrower, ember run, bridge, egg room, mill, kite scarecrow, hoist, picnic, stone rat, tracks.
Cuts, scales, colour-fits only (the heroes' slam poses are in hero_093.py).   usage (repo root): python3 assets/pipeline/art_105.py [outdir] [word in the job name]"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from dev_087 import clean, box, fit, one, save, cells, rim, reduce, man, OUT, GAME, patch
from art_097 import row, low, big

only = sys.argv[2] if len(sys.argv) > 2 else ''


def split(name, n):  # n figures: cut at the n-1 widest empty gaps, each boxed; also where each one stood (x, y)
    a = clean(name); on = (a[..., 3] > 0).any(0); xs = np.where(on)[0]; g = np.where(np.diff(xs) > 1)[0]; g = sorted(sorted(g, key=lambda i: xs[i] - xs[i + 1])[:n - 1]); e = [xs[0]] + [v for i in g for v in (xs[i] + 1, xs[i + 1])] + [xs[-1] + 1]; r = []
    for i in range(n): c = a[:, e[2 * i]:e[2 * i + 1]]; ys = np.where((c[..., 3] > 0).any(1))[0]; r.append((c[ys[0]:ys[-1] + 1], e[2 * i], ys[0]))
    return r


def figs(name, n): return [q[0] for q in split(name, n)]


def apart(name, n):  # figures whose boxes touch: the n largest pieces, left to right, each with the crumbs that lie nearest to it
    a = clean(name); lab, m = nd.label(a[..., 3] > 0, np.ones((3, 3))); size = nd.sum(a[..., 3] > 0, lab, range(1, m + 1)); top = sorted(np.argsort(-size)[:n] + 1, key=lambda i: nd.center_of_mass(lab == i)[1]); cx = [nd.center_of_mass(lab == i)[1] for i in top]; r = []
    own = {i: top[int(np.argmin([abs(nd.center_of_mass(lab == i)[1] - c) for c in cx]))] for i in range(1, m + 1) if size[i - 1] > 40}; own.update({i: i for i in top})
    for t in top: c = a.copy(); c[~np.isin(lab, [i for i, o in own.items() if o == t])] = 0; r.append(box(c))
    return r


def level(k, name, n, w, h, s, y0, mid=None, line=False, cut=.45, at=None):  # the same window of rows for every cell (raw row y0 on top), so nothing jumps up or down
    r = []
    for i, (q, x, y) in enumerate(split(name, n)):
        m = mid(q) if mid else q.shape[1] / 2; W, H = round(w / s), round(h / s); o = np.zeros((H, W, 4), int); X = round((w / 2 if at is None else at) / s - m); Y = round(y - y0)
        for yy in range(max(0, Y), min(H, Y + q.shape[0])): a, b = max(0, X), min(W, X + q.shape[1]); o[yy, a:b] = q[yy - Y, a - X:b - X]
        t = reduce(o, w, h, cut); r.append(rim(t) if line else t)
    save(k, np.hstack(r), w)


def head(q, part=.12): xs = np.where(q[:int(q.shape[0] * part) + 1, :, 3] > 0)[1]; return (xs.min() + xs.max()) / 2


def icon(name): return fit(box(clean(name)), 24, 24, foot=False)


def loop(q, w, h): return reduce(q, w, h, .45)


JOBS = {}


def job(f): JOBS[f.__name__] = f; return f


@job
def icons(): save('ui_items4', np.hstack([icon(n) for n in ('105_slingband', '107_capbrooch', '109_icon_rollglove', '110_icon_storescarf')]), 24)


@job
def quarry():
    q = figs('105_quarry_wall', 4); row('quarry_wall', q, 44, 64, 64 / q[0].shape[0], 63, 22, line=False); one('quarry_mark', '105_quarry_mark', 24, 24, foot=False, line=False)


@job
def people():
    q = apart('106_crucible_bearer_walk_v2', 4); s = 50 / max(c.shape[0] for c in q); row('g2_crubear', q, 64, 51, s, 50, 25, lambda c, i: head(c, .2)); r = []
    for c in q:  # the same walk with the pot poured out
        e = c.copy(); hot = (e[..., 0] > 170) & (e[..., 1] > 60) & (e[..., 2] < 170) & (np.arange(e.shape[1]) > e.shape[1] * .45); e[hot] = (30, 24, 48, 255); r.append(e)
    row('g2_cruempty', r, 64, 51, s, 50, 25, lambda c, i: head(c, .2))
    q = [big(c) for c in cells('106_foreman_walk_v2', 4)]; row('g2_foreman', q, 96, 80, 62 / max(c.shape[0] for c in q), 77, 48, lambda c, i: head(c, .2))
    q = apart('106_wilddog_howl_v2', 4); row('g2_wilddog_howl', q, 96, 64, 60 / q[0].shape[1], 61, 47, lambda c, i, b=q[0].shape[1]: b / 2)
    r = []
    for c in cells('106_frostarmor_ring', 4): b = box(c); r.append(reduce(np.pad(b, ((0, 0), (0, 0), (0, 0))), 44, 54, .4))
    save('frostarmor_ring', np.hstack(r), 44)


@job
def nest(): q = figs('107_nest_mushroom', 4); row('nest_mushroom', q, 60, 64, 63 / q[0].shape[0], 63, 30)


@job
def gargoyle():
    q = apart('108_gargoyle_stone', 3); s = 70 / q[0].shape[0]; row('garg_stone', q, 84, 72, s, 71, 42); row('garg_creep', apart('108_gargoyle_creep', 4), 84, 72, s * 1.32, 71, 42)
    row('garg_leap', apart('108_gargoyle_leap', 4), 92, 92, s * 1.32, 91, 46)


@job
def boulder():
    q = figs('109_boulder_break', 3); row('boulder_break', q, 48, 42, 36 / q[0].shape[0], 40, 24)
    a = clean('109_boulder_chock'); W = a.shape[1] // 2; q = [box(a[:, :W]), box(a[:, W:])]; row('boulder_chock', q, 60, 42, 36 / q[0].shape[0], 40, 19, lambda c, i, r=18 * q[0].shape[0] / 36: r)


@job
def store():
    one('store_crate', '110_store_crate', 80, 48, stretch=True); q = figs('110_pit_water', 3); save('pit_water', np.hstack([fit(c, 80, 48, stretch=True, line=False) for c in q]), 80)
    q = figs('110_melt_run', 4); save('melt_run', np.hstack([fit(c, 32, 6, stretch=True, line=False) for c in q]), 32)


@job
def thrower():
    q = figs('111_icethrower_walk', 4); row('icer_walk', q, 64, 56, 42 / max(c.shape[0] for c in q), 53, 32, lambda c, i: head(c, .3))
    a = cells('111_icethrower_act', 5); q = [box(c) for c in a]; row('icer_act', q, 64, 60, 42 / q[2].shape[0], 57, 28, lambda c, i, r=(.55, .5, .33, .5, .36): c.shape[1] * r[i])


@job
def ember():
    row('ice_hatch', figs('112_ice_hatch', 3), 40, 20, 36 / figs('112_ice_hatch', 3)[0].shape[1], 19, 20)
    for n in ('carry_ember', 'carry_frostflower'): q = figs('112_' + n, 4); row(n, q, 24, 30, 28 / q[0].shape[0], 29, 12, lambda c, i: low(c, .2))
    q = figs('112_brazier_frost', 3); row('brazier_frost', q, 28, 46, 44 / max(c.shape[0] for c in q), 45, 14, lambda c, i: low(c, .2))


@job
def bridge():
    one('gale_gate', '113_bridge_gate', 48, 48)
    q = split('113_rope_bridge', 6); s = 32 / q[2][0].shape[1]; y0 = min(c[2] for c in q[1:]); H = 40; r = []
    for i, w in ((1, 32), (2, 32), (3, 32), (4, 32), (5, 32)):
        c, x, y = q[i]; o = np.zeros((round(H / s), round(w / s), 4), int); g = c[:, :o.shape[1]]; o[y - y0:y - y0 + g.shape[0], :g.shape[1]] = g[:o.shape[0] - (y - y0)]; r.append(reduce(o, w, H, .4))
    save('rope_bridge', np.hstack(r), 32)
    q = figs('113_wind_flag', 7); row('wind_flag', q, 44, 56, 55 / q[0].shape[0], 55, 4, lambda c, i: low(c, .1))
    a = patch('113_bg_gorge'); a[..., 3] = 255; save('bg_gorge', reduce(a[:, :], 640, 360, 0))


@job
def eggs():
    q = split('114_egg_sac', 6); y0 = min(c[2] for c in q); s = 25 / q[0][0].shape[1]; level('egg_sac', '114_egg_sac', 6, 34, 60, s, y0, lambda c: head(c, .08), line=True)
    q = split('114_web_walk', 4); level('web_walk', '114_web_walk', 4, 64, 30, 64 / q[0][0].shape[1], min(c[2] for c in q), cut=.3)
    q = figs('114_spiderling_walk', 4); row('spiderling_walk', q, 26, 18, 24 / max(c.shape[1] for c in q), 17, 13); save('web_corner', reduce(box(clean('114_web_corner')), 48, 48, .3))


@job
def mill():
    a = patch('115_mill_wall'); save('mill_wall', reduce(a, 384, 688, 0)); one('mill_door', '115_mill_door', 28, 40)
    for i, c in enumerate(figs('115_mill_gears', 3)):  # an eighth of a turn in eight steps
        n = max(c.shape[:2]); o = np.zeros((n, n, 4), 'uint8'); y, x = (n - c.shape[0]) // 2, (n - c.shape[1]) // 2; o[y:y + c.shape[0], x:x + c.shape[1]] = c; im = Image.fromarray(o, 'RGBA'); r = []
        for k in range(8): r.append(rim(reduce(np.asarray(im.rotate(-k * 45 / 8, Image.BICUBIC)).astype(int), (76, 48, 44)[i], (76, 48, 44)[i], .45)))
        save('mill_gear%d' % i, np.hstack(r), (76, 48, 44)[i])
    q = split('115_mill_board', 2); r = [reduce(c[0], 48, round(48 * c[0].shape[0] / c[0].shape[1]), .45) for c in q]; h = min(c.shape[0] for c in r); save('mill_board', np.hstack([rim(c[-h:]) for c in r]), 48); one('mill_wheel_board', '115_mill_wheel_board', 42, 8, stretch=True)


@job
def kite():
    q = figs('116_kitecrow', 8); s = 47 / q[0].shape[0]; row('kitecrow', q, 64, 60, s, 59, 32, lambda c, i: c.shape[1] / 2)
    q = figs('116_kite', 3); row('kite', q, 48, 60, 58 / max(c.shape[0] for c in q), 59, 24); one('kite_post', '116_kite_post', 16, 24)


@job
def hoist():
    one('hoist_gate', '117_hoist_gate', 48, 54); q = figs('117_hoist_bucket', 1)[0]; save('hoist_bucket', rim(reduce(q, 48, round(48 * q.shape[0] / q.shape[1]), .45)))
    q = split('117_hoist_beam', 3); y0 = min(c[2] for c in q); s = 28 / q[1][0].shape[1]; r = []
    for c, x, y in q: H = round(32 / s); o = np.zeros((H, c.shape[1], 4), int); o[y - y0:y - y0 + c.shape[0]] = c[:H - (y - y0)]; r.append(reduce(o, 28, 32, .45))
    save('hoist_beam', np.hstack(r), 28)
    q = figs('117_hoist_stone', 4); row('hoist_stone', q, 44, 48, 46 / q[0].shape[0], 47, 22); q = figs('117_hoist_knot', 3); row('hoist_knot', q, 26, 44, 42 / q[0].shape[0], 43, 13, lambda c, i: low(c, .1))


@job
def picnic():
    one('pic_mat', '118_pic_mat', 80, 9, stretch=True); one('pic_basket', '118_pic_basket', 26, 26); one('pic_logs', '118_pic_logs', 44, 26)
    q = split('118_wind_board', 2); save('wind_board', np.hstack([rim(reduce(c[0], 48, 58, .45)) for c in q]), 48)


@job
def sparks():
    for n in ('cinder', 'cinder_ice'): save(n, np.hstack([fit(c, 9, 11, line=False) for c in figs('119_' + n, 2)]), 9)
    for n in ('slam_fire', 'slam_ice'):
        c = cells('120_' + n, 5); ys = [np.where((v[..., 3] > 0).any(1))[0] for v in c]; y1 = max(v.max() for v in ys) + 1; s = 130 / c[0].shape[1]; h = round(44 / s); save(n, np.hstack([reduce(v[y1 - h:y1], 130, 44, .35) for v in c]), 130)


@job
def rat():
    q = figs('121_stonerat', 4); s = 50 / max(c.shape[1] for c in q); row('stonerat', q, 64, 48, s, 47, 32); row('stonerat_ball', figs('121_stonerat_ball', 5), 48, 40, s, 37, 24); row('stonerat_flip', figs('121_stonerat_flip', 4), 64, 48, s, 47, 32)


@job
def tracks():
    q = figs('123_snow_heap', 4); r = []
    for c in q: r.append(fit(c[:int(c.shape[0] * .8)] if c is not q[3] else c[:int(c.shape[0] * .72)], 40, 20, line=False))
    save('snow_heap', np.hstack(r), 40)
    save('print_small', np.hstack([fit(c, 9, 4, stretch=True, line=False) for c in figs('123_print_small', 2)]), 9); save('print_claw', np.hstack([fit(np.rot90(c, -1), 13, 6, stretch=True, line=False) for c in figs('123_print_claw', 2)]), 13)


@job
def free():
    for k, n, w, h in (('ash_crystal', '25_ash_crystal_cluster', 40, 46), ('anvil_shrine', '25_ember_anvil_shrine', 36, 46), ('ember_bowl', '25_ember_healing_brazier', 34, 42), ('warn_bell', '25_mine_warning_bell', 44, 52), ('chest_obs', '25_obsidian_chest_closed', 32, 28), ('chest_obsO', '25_obsidian_chest_open', 32, 32), ('ember_post', '26_ember_signpost', 32, 48)): one(k, 'FREE_202612' + n, w, h)
    one('slash_arc', 'FREE_20261225_ember_slash_arc_fx', 60, 60, foot=False, line=False); q = figs('FREE_20261226_frost_moth', 4); H = max(c.shape[0] for c in q); save('frost_moth', np.hstack([fit(c, 18, 18, foot=False) for c in q]), 18)
    a = [box(c) for c in cells('FREE_20261226_frost_shatter_fx', 5)]; s = 56 / max(max(c.shape[:2]) for c in a); row('frost_shatter', [np.pad(c, ((0, max(0, round(28 / s - c.shape[0] / 2))), (0, 0), (0, 0))) for c in a], 58, 58, s, 57, 29, line=False)


if __name__ == '__main__':
    for n, f in JOBS.items():
        if only in n: f()
    if os.path.abspath(OUT) == os.path.abspath(GAME): mp = GAME + 'manifest.json'; m = json.load(open(mp, encoding='utf8')); m.update(man); json.dump(m, open(mp, 'w', encoding='utf8', newline='\n'), indent=1)
