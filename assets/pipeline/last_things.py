"""REQ-ART-137, 160~163, 168, 169 (Gemini): things, icons and scene pictures -> game sheets. Cuts, scales, colour-fits only.
usage (repo root): python3 assets/pipeline/last_things.py [outdir] [word in the job name]"""
import os, sys
from art_105 import *  # its cutters; its own jobs are not run
JOBS.clear()
WARM = [((198, 58, 52), (78, 66, 100)), ((239, 106, 58), (110, 98, 132)), ((255, 166, 48), (110, 98, 132)), ((255, 224, 112), (154, 144, 170)), ((142, 34, 48), (52, 42, 72)), ((90, 20, 36), (30, 24, 48))]
COLD = [((90, 20, 36), (18, 28, 56)), ((142, 34, 48), (30, 52, 88)), ((198, 58, 52), (46, 82, 132)), ((239, 106, 58), (74, 126, 182))]


def swap(a, pairs):  # one ramp of the 32 colours for another
    o = a.copy()
    for p, q in pairs: o[(a[..., :3] == p).all(2) & (a[..., 3] > 0), :3] = q
    return o


def ink(s):  # the outline took on the magenta of the ground (dark red, violet): it is the dark dot again wherever there is something inside to go round
    on = s[..., 3] > 0; p = np.pad(on, 1); inner = nd.binary_erosion(p)[1:-1, 1:-1]; e = on & ~inner & nd.binary_dilation(inner, np.ones((3, 3))); s = s.copy()
    for c in ((90, 20, 36), (142, 34, 48), (58, 42, 90), (52, 42, 72), (138, 106, 160)): s[e & (s[..., :3] == c).all(2)] = (30, 24, 48, 255)
    return s


def rind(s):  # one dark dot all round, outside the figure, so that thin blades and shafts keep their colour
    s = np.pad(s, ((1, 1), (1, 1), (0, 0))); on = s[..., 3] > 0; s[nd.binary_dilation(on) & ~on] = (13, 10, 20, 255); return s


def grid(name, nx, ny, w=24, h=24, green=(), violet=()):  # equal cells; every icon at the same scale, in the middle of its cell
    a = clean(name); H, W = a.shape[0] / ny, a.shape[1] / nx
    for i in violet: c = a[int(i // nx * H):int((i // nx + 1) * H), int(i % nx * W):int((i % nx + 1) * W)]; c[..., 3] = np.where((c[..., 0] > 222) & (c[..., 2] > 222) & (c[..., 1] < 60), 0, 255)  # a violet stone is not the magenta ground
    q = [box(a[int(j * H):int((j + 1) * H), int(i * W):int((i + 1) * W)]) for j in range(ny) for i in range(nx) if (a[int(j * H):int((j + 1) * H), int(i * W):int((i + 1) * W), 3] > 0).sum() > 400]
    for i in green: c = q[i]; c[..., 0] = np.where(c[..., 1] >= c[..., 0] - 14, c[..., 0] * .72, c[..., 0])  # olive leaves stay green among the 32 colours
    return [rind(ink(fit(c, w - 2, h - 2, foot=False, line=False))) for c in q]


@job
def goods(): save('ui_goods', np.hstack(grid('162_ui_goods', 8, 2, green=[4])), 24)


@job
def weapons(): save('ui_weapons', np.hstack(grid('162_ui_weapons', 8, 3)), 24)


@job
def items(): save('ui_items6', np.hstack(grid('161_ui_items5', 10, 3, violet=[13, 18])), 24)


@job
def skicons():  # the same dark frame round 15x15 as the other skill icons, on a dark ground
    r = []
    for c in cells('169_ui_skicons_wpn', 11):
        o = np.zeros((17, 17, 4), 'uint8'); o[...] = (13, 10, 20, 255); b = box(c); k = 15 / max(b.shape[:2]); w, h = max(1, round(b.shape[1] * k)), max(1, round(b.shape[0] * k)); s = reduce(b, w, h, .45); y, x = 1 + (15 - h) // 2, 1 + (15 - w) // 2; o[1:16, 1:16, :3] = (30, 24, 48); p = o[y:y + h, x:x + w]; p[s[..., 3] > 0] = s[s[..., 3] > 0]; r.append(o)
    save('skicons_wpn', np.hstack(r), 17)


@job
def rian2():
    a = fit(box(clean('137_first_hearth')), 48, 44); save('first_hearth', np.hstack([swap(a, WARM), a]), 48)
    one('cradle_empty', '137_cradle_empty', 36, 28); one('mural_three', '137_mural_three', 72, 40); one('ui_duo', '137_ui_duo', 16, 16, foot=False)
    save('duo_lamps', np.hstack([fit(box(clean('137_lamp_' + n)), 20, 42, foot=False) for n in ('ice', 'fire', 'both')]), 20)


@job
def things():
    one('pr_gate', '160_pr_gate', 56, 56); one('pr_tent', '160_tent', 72, 56); one('pr_minedoor', '160_minedoor', 64, 56)
    b = clean('160_banner'); ys, xs = np.where(b[..., 3] > 0); b = b[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; w = (b[..., 3] > 0).sum(1); y = max(i for i in range(len(w)) if w[i] > 60); b = b[:y + 1]  # the pole under the cloth is cut off: it hangs on a wall
    f = fit(b, 34, 48, foot=False); save('pr_banner', f); save('pr_banner_ice', swap(f, COLD))
    one('pr_mirror', '160_mirwall', 40, 60); one('pr_cellwin', '160_hollowwin', 36, 44); one('pr_niche', '160_hollowback', 48, 50); one('pr_barrel2', '160_barrel', 24, 32); one('pr_crate2', '160_crate', 28, 30)
    one('den_hole2', '160_denhole', 56, 32); one('star_scope2', '160_scope', 40, 48); one('drum_hole2', '160_drumhole', 48, 44); one('kb_stones', '168_kb_stones', 36, 44); one('kb_altar', '168_kb_altar', 52, 42); one('kb_lamp', '168_kb_lamp', 16, 68)
    one('fire_tripod', 'FREE_20261227_ember_brazier_prop', 30, 42); one('scroll', 'FREE_20261227_archive_scroll_icon', 24, 24, foot=False)


def raw(n): return np.asarray(Image.open(os.path.join(GAME, '../design/raw/gemini/REQ-ART-%s.png' % n)).convert('RGB')).astype(float)


def unmark(a):  # the maker's star is a thin white veil at one fixed spot: how thick it is shows on the magenta sheet of the same size, so it can be taken off again
    m = raw('137_mural_three'); y0, y1, x0, x1 = 600, 675, 1185, 1262; v = m[y0:y1, x0:x1]; k = np.clip((v[..., 1] - 6) / 249, 0, .9)[..., None]; k[k < .04] = 0
    a = a.copy(); a[y0:y1, x0:x1] = np.clip((a[y0:y1, x0:x1] - 255 * k) / (1 - k), 0, 255); return a.round().astype('uint8')


@job
def scenes():  # like title_bg: one dot of the picture = one dot of the game, its own colours (256, flat)
    for n in ('cut_bridge', 'cut_burn', 'cut_heart', 'cut_home', 'cut_mask'):
        a = Image.fromarray(unmark(raw('163_' + n))).resize((640, 360), Image.BOX).quantize(256, Image.MEDIANCUT, kmeans=4, dither=Image.NONE)
        a.save(os.path.join(OUT, n + '.png'), optimize=True); man[n] = dict(file=n + '.png', fw=640, fh=360, n=1); print(n)


if __name__ == '__main__':
    for n, f in JOBS.items():
        if only in n: f()
    if os.path.abspath(OUT) == os.path.abspath(GAME): mp = GAME + 'manifest.json'; m = json.load(open(mp, encoding='utf8')); m.update(man); json.dump(m, open(mp, 'w', encoding='utf8', newline='\n'), indent=1)
