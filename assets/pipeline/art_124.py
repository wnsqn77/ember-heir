"""REQ-ART-124~132 and FREE_20261226 (Gemini) -> game sheets: Greta's face, rat den, hollow floor, drum cave, sack way, gold thieves, observatory, hands in the ash, fallen star, ore cart, healing sparks, ember slime.
Cuts, scales, colour-fits only.   usage (repo root): python3 assets/pipeline/art_124.py [outdir] [word in the job name]"""
import sys
from art_105 import *  # its cutters; its own jobs are not run

from ter_gemini import RAW
from dev_087 import flat

JOBS.clear()


def pieces(name, n, pad=0):  # n figures side by side, cut at the widest gaps, all with the same floor line
    q = split(name, n); y1 = max(y + c.shape[0] for c, x, y in q); return [np.pad(c, ((0, y1 - y - c.shape[0]), (0, 0), (0, 0))) for c, x, y in q]


@job
def greta():
    im = Image.open(RAW + 'REQ-ART-124_por_greta_v2.png').convert('RGB'); w, h = im.size
    save('por_greta', np.asarray(im.crop((60, 100, 60 + 760, 100 + round(760 * 122 / 108))).resize((108, 122), Image.BOX).convert('RGBA')))
    save('face_greta', np.asarray(im.crop((130, 95, 130 + 640, 95 + 640)).resize((52, 52), Image.BOX).convert('RGBA')))


@job
def icons(): save('ui_items5', np.hstack([icon(n) for n in ('125_acc_ratshell', '126_acc_thudstone', '127_acc_dripring', '128_acc_woodlace', '130_acc_starbead')]), 24)


@job
def den():
    one('den_hole', '125_den_hole', 44, 40); q = figs('125_den_wall', 3); s = 32 / q[0].shape[1]
    save('den_wall', np.hstack([reduce(c, 32, 64, .45) for c in q]), 32)


@job
def hollow(): q = pieces('126_hollow_floor', 2); save('hollow_floor', np.hstack([fit(c, 52, 12, stretch=True) for c in q]), 52)


@job
def drum(): save('drum_slab', flat(fit(box(clean('127_drum_slab')), 48, 12, stretch=True))); save('drum_hole', fit(box(clean('127_drum_hole')), 56, 20)[:15])  # its near rim lies under the floor line: a hole, not a wheel


@job
def sacks():
    q = figs('128_hang_sack', 2); row('hang_sack', q, 30, 30, 28 / q[0].shape[0], 29, 15); one('forest_gate', '128_forest_gate', 40, 48)
    a = clean('128_rope_net'); a = a[np.where((a[..., 3] > 0).any(1))[0][0]:]; ys = np.where((a[..., 3] > 0).any(1))[0]; H = ys[-1] + 1; on = (a[:, :, 3] > 0)[H // 12:H // 2].sum(0).astype(float); on -= on.mean()
    ac = [float((on[:-k] * on[k:]).mean()) for k in range(60, 400)]; per = 60 + int(np.argmax(ac)); print('net period', per)  # one row of meshes, with the lower rope put back under it
    b = np.vstack([a[:H // 2 - 6], a[H - 34:H]]); x0 = (a.shape[1] - 2 * per) // 2; c = b[:, x0:x0 + 2 * per]; save('rope_net', reduce(c, 32, round(b.shape[0] * 32 / (2 * per)), .34))


@job
def thieves():
    q = pieces('129_coin_pouch', 4); s = 20 / q[3].shape[0]; row('coin_pouch', q, 24, 22, s, 21, 12); q = pieces('129_dig_hole', 3); save('dig_hole', np.hstack([fit(c, 28, 12, line=False) if i != 1 else fit(c, 28, 12, line=False) for i, c in enumerate(q)]), 28)
    q = pieces('129_king_sack', 4); row('king_sack', q, 52, 54, 52 / q[0].shape[0], 53, 26)


@job
def stars():
    one('star_scope', '130_star_scope', 36, 36); a = clean('130_star_disc'); save('star_disc', rim(reduce(box(a), 104, 104, .45))); a = patch('130_star_slab'); b = box(clean('130_star_slab')); s = fit(b, 62, 62, stretch=True, line=False); save('star_slab', s)
    q = box(clean('130_star_step')); n = q.shape[1] // 16; t = np.zeros((24, 32, 4), 'uint8'); t[:8] = reduce(q, 32, 8, .4); m = np.zeros((24, 64, 4), 'uint8'); m[:8] = reduce(q[:, n:-n], 64, 8, .4); save('plt_star', np.hstack([t[:, :16], m, t[:, 16:]]))  # laid out like the other platforms: end, four that repeat, end


@job
def hands():
    q = pieces('131_ash_hand', 4); row('ash_hand', q, 30, 30, 28 / q[2].shape[0], 29, 15, lambda c, i: low(c, .1)); q = figs('131_ash_grip', 2)
    for i in (0, 1): q[i] = q[i][:, :int(q[i].shape[1] * (.72 if i == 0 else .7))]  # the fingers; the arm goes down into the ash
    save('ash_grip', np.hstack([fit(c, 20, 16) for c in q]), 20); q = pieces('131_ash_heap', 3); save('ash_heap', np.hstack([reduce(np.pad(c, ((max(0, q[2].shape[0] - c.shape[0]), 0), (0, 0), (0, 0))), 32, round(32 * max(v.shape[0] for v in q) / c.shape[1]), .45) for c in q]), 32)


@job
def fallen():
    q = figs('132_fallen_star', 4); s = 24 / max(max(c.shape[:2]) for c in q); row('fallen_star', q, 26, 26, s, 25, 13); one('star_dent', '132_star_dent', 32, 9, line=False)
    save('star_dust', np.hstack([fit(c, 14, 8, foot=False, line=False) for c in [box(v) for v in cells('132_star_dust', 3)]]), 14)


@job
def free():
    one('ore_cart', 'FREE_20261226_mine_ore_cart', 44, 40); q = figs('FREE_20261226_ember_slime', 4); row('g2_emberslime', q, 34, 30, 28 / q[0].shape[1], 29, 17)
    a = cells('FREE_20261226_heal_spark_fx', 5); save('heal_spark', np.hstack([reduce(c, 56, round(56 * c.shape[0] / c.shape[1]), .2) for c in a]), 56)


@job
def column():  # the old church pillar carried a piece of dark ceiling between its arches: a box in every open place
    a = np.asarray(Image.open(GAME + 'church_column.png').convert('RGBA')).copy(); key = a[0, 0].copy()
    if key[3]:
        same = (np.abs(a[..., :3].astype(int) - key[:3]).max(2) <= 2) & (a[..., 3] > 0); same[58:] = False; p = np.pad(same, 4, mode='edge')
        core = nd.binary_opening(p, np.ones((4, 4)))[4:-4, 4:-4]; a[core & same] = 0  # only the wide patches: the joints between the stones are of the same colour
    save('church_column', a)


@job
def roomwall():  # the inside of a house: the timber storey of town_house_b with its window filled with the plaster beside it
    a = np.asarray(Image.open(GAME + 'town_house_b.png').convert('RGBA'))[94:158, 50:127].copy(); a[14:42, 31:52] = a[11, 45]
    save('room_wall', a)


@job
def onemoon():  # the bridge backdrop repeats across the screen: every second piece goes without the moon, its sky taken from the right half
    a = np.asarray(Image.open(GAME + 'gbridge_back.png').convert('RGBA')).copy()
    if a.shape[1] == 272:
        b = a.copy(); b[:70, :112] = a[:70, 112:224][:, ::-1]; save('gbridge_back', np.concatenate([a, b], 1))


if __name__ == '__main__':
    for n, f in JOBS.items():
        if only in n: f()
    if os.path.abspath(OUT) == os.path.abspath(GAME): mp = GAME + 'manifest.json'; m = json.load(open(mp, encoding='utf8')); m.update(man); json.dump(m, open(mp, 'w', encoding='utf8', newline='\n'), indent=1)
