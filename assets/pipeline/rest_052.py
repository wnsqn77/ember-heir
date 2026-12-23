"""Doors, small props, five enemies, rooms, item icons and screen frames (REQ-ART-052, 058~065, 080, 084~086, FREE 20261223) -> game sheets.
Cuts, scales, colour-fits only.   usage (repo root): python3 assets/pipeline/rest_052.py [outdir]"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
import dev_087 as D
from dev_087 import clean, box, fit, one, save, strip, cells, reduce, man, OUT, GAME
from hero_093 import cut


def squash(k, q, w, h, hs, **kw):  # one figure at a few heights: it breathes and hops instead of sliding along
    r = []
    for t in hs: s = fit(q, w, t, stretch=True, **kw); o = np.zeros((h, w, 4), 'uint8'); o[h - t:] = s; r.append(o)
    save(k, np.hstack(r), w)


def lean(k, q, w, h, n):  # one figure stepping: a dot up and down, and its feet a dot apart
    s = fit(q, w - 2, h - 1); r = []
    for i in range(n):
        o = np.zeros((h, w, 4), 'uint8'); u = i % 2; f = h * 3 // 4; o[1 - u:1 - u + f, 1:-1] = s[:f]; leg = np.zeros((h - 1 - f, w, 4), 'uint8'); leg[:, 1 + (i == 1) - (i == 3):w - 1 + (i == 1) - (i == 3)] = s[f:]; o[f + 1:] = leg
        if not u: pass
        else: o[f] = np.where(o[f][:, 3:] > 0, o[f], o[f + 1])
        r.append(o)
    save(k, np.hstack(r), w)


def frame(k, name, w, h, well=None):  # a frame with its middle cut out
    q = box(clean(name)); s = reduce(q, w, h, .45); s[..., 3] = np.where(s[..., 3] > 0, 255, 0)
    for x0, y0, x1, y1 in well: s[y0:y1, x0:x1] = 0
    save(k, s)


FOES = [('root_crawler', 'g2_rootling', 72, 54), ('bog_rooter', 'g2_bogroot', 68, 62), ('bog_rooter', 'g2_rootcore', 128, 116), ('thorn_stalker', 'g2_thornroot', 60, 56), ('shadow_shade', 'g2_shade', 60, 54), ('gloom_wisp', 'g2_gloom', 52, 34)]
if __name__ == '__main__':
    for n, k in (('bars', 'bars'), ('cart', 'cart'), ('iron_hot', 'iron'), ('rune', 'rune')):
        q = [box(c) for c in cells('052_gate_' + n, 2)]; H = 46; per = q[0].shape[0] / H
        for i, c in enumerate(q):
            t = fit(c, round(c.shape[1] / per), round(c.shape[0] / per))
            if not i: t[t[..., 3] == 0] = (13, 10, 20, 255)  # shut: dark behind the bars, not the rock
            save('gt_%s%d' % (k, i), t)
    q = [box(c) for c in cells('058_cultist_uncloaked_bread', 2)]; save('pr_bread', fit(q[1], 22, 20))
    q = [box(c) for c in cells('059_furnace_ledger_braces', 2)]; save('pr_ledger', fit(q[0], 18, 22)); save('pr_braces', fit(q[1], 34, 25))
    q = [box(c) for c in cells('060_hollow_tree_door', 2)]; save('pr_holdoor', fit(q[0], 52, 48)); save('pr_holamber', fit(q[1], 40, 37)); one('pr_holshelf', '060_hollow_tree_shelf', 52, 60)
    q = [box(c) for c in cut('061_crucible_bearer', 3)]; s = q[0].shape[0] / 50; W = 60
    def pad(a): o = np.zeros((51, W, 4), 'uint8'); x = 6; h = a.shape[0]; w = min(a.shape[1], W - x); o[51 - h:, x:x + w] = a[:, :w]; return o
    a = q[0].shape[1]; lean('g2_crubear', np.hstack([np.zeros((q[0].shape[0], int(5 * s), 4), int), q[0], np.zeros((q[0].shape[0], int((W - 7) * s) - a, 4), int)]) if (W - 7) * s > a else q[0], W, 51, 4)
    st = np.asarray(Image.open(os.path.join(OUT, 'g2_crubear.png')))[:, :W]; pr = q[1]; po = fit(pr, round(pr.shape[1] / s), round(pr.shape[0] / s)); e = pr.copy(); hot = (e[..., 0] > 170) & (e[..., 1] > 60) & (e[..., 2] < 170) & (np.arange(e.shape[1]) > e.shape[1] * .55); out = hot & (np.arange(e.shape[1]) > e.shape[1] * .8)
    e[hot] = (30, 24, 48, 255); e[out] = 0; eb = fit(e, po.shape[1], po.shape[0]); save('g2_crubear_act', np.hstack([st, pad(po)]), W); lean('g2_cruempty', np.hstack([np.zeros((e.shape[0], int(5 * s), 4), int), e, np.zeros((e.shape[0], max(0, int((W - 7) * s) - e.shape[1]), 4), int)]), W, 51, 4)
    save('pr_crucible', fit(q[2], 26, 28))
    q = [box(c) for c in cells('062_mine_track_props', 4)]; save('pr_cart0', fit(q[0], 30, 26)); a = fit(q[1], 36, 28, stretch=True); save('pr_boards', np.vstack([a[:-1], a[:, ::-1], a[2:]])); save('pr_orepile', fit(q[2], 20, 13)); save('pr_track', D.loop_x(fit(q[3], 40, 11, stretch=True), 32))
    q = [box(c) for c in cells('063_lava_crab_actions', 3)]; s = q[0].shape[0] / 52
    def on(c, w=62, h=66): a = fit(c, round(c.shape[1] / s), round(c.shape[0] / s)); o = np.zeros((h, w, 4), 'uint8'); x = max(0, (w - a.shape[1]) // 2); o[h - a.shape[0]:, x:x + a.shape[1]] = a[:, :w]; return o
    g = q[0].copy(); L = (g[..., :3] * [.3, .59, .11]).sum(2) * .9 + 26; g[..., :3] = np.clip(L[..., None] * [1, .98, 1.08], 0, 255); st = on(q[0]); w = []
    for i in range(4): o = np.zeros_like(st); u = i % 2; o[1 - u:57 - u] = st[1:57]; k = (i == 1) - (i == 3); o[57:, 1:-1] = st[57:, 1 + k:st.shape[1] - 1 + k]; o[56] = np.where(o[56][:, 3:] > 0, o[56], st[56]); w.append(o)
    save('g2_crab', np.hstack(w), 62); save('g2_crab_act', np.hstack([st, on(q[1]), on(q[2])]), 62); save('g2_crabcool', on(g))
    q = [box(c) for c in cells('064_mirror_hall_props', 4)]; save('pr_mirror', fit(q[0], 30, 52)); save('pr_pedestal', fit(q[1], 26, 28)); save('pr_icelamp', fit(q[2], 18, 30)); g = q[2].copy(); ice = (g[..., 2].astype(int) - g[..., 0]) > 34
    L = (g[..., :3] * [.3, .59, .11]).sum(2)[..., None] / 255.; hot = np.clip(np.concatenate([L * 2.2, L * 1.25 - .06, L * .55 - .1], 2), 0, 1) * 255; g[..., :3] = np.where(ice[..., None], hot, g[..., :3]); save('pr_icelamp1', fit(g, 18, 30)); save('pr_crank', fit(q[3], 24, 24))
    q = [box(c) for c in cut('065_harben_chickens', 4)]; squash('pr_hen', q[0], 18, 20, [19, 20, 17]); squash('pr_chick', q[1], 10, 12, [11, 12]); squash('pr_rooster', q[2], 22, 24, [23, 24, 20]); save('pr_coop', fit(q[3], 40, 42))
    for n, k, w, h in FOES:
        a, b = cells('080_%s_walk' % n, 4), cells('080_%s_action' % n, 4); strip(k, a + b, w, h); im = np.asarray(Image.open(os.path.join(OUT, k + '.png'))); save(k, im[:, :w * 4].copy(), w); save(k + '_act', im[:, w * 4:].copy(), w)
    for n, k, w, h in (('bed_wood', 'bed', 48, 24), ('bookshelf', 'books', 26, 44), ('candle_stand', 'candle', 16, 38), ('chair_wood', 'chair', 14, 26), ('crate_barrel', 'cratebar', 40, 30), ('door_wood_closed', 'door', 30, 42), ('door_wood_open', 'door1', 30, 42), ('door_iron_closed', 'door2', 32, 44),
                       ('fireplace', 'hearth', 44, 40), ('rug_crimson', 'rug', 56, 10), ('table_round', 'table', 42, 25), ('wall_torch', 'walltorch', 14, 30), ('wardrobe', 'wardrobe', 28, 42), ('window_lit', 'window', 28, 30)): one('pr_' + k, '084_' + n, w, h, stretch=k == 'rug')
    a = clean('085_item_icons_32'); H, W = a.shape[:2]; save('ui_items2', np.hstack([fit(box(a[int(H * j / 4):int(H * (j + 1) / 4), int(W * i / 8):int(W * (i + 1) / 8)]), 24, 24, foot=False) for j in range(4) for i in range(8)]), 24)
    frame('ui_panel2', '086_menu_panel', 72, 54, [(7, 7, 65, 47)]); frame('ui_dlg2', '086_dlg_box', 110, 40, [(6, 6, 104, 34)]); frame('ui_face2', '086_portrait_frame', 32, 32, [(5, 5, 27, 27)]); frame('ui_slot2', '086_skill_slot', 21, 21, [(2, 2, 19, 19)]); frame('ui_slot3', '086_skill_slot_active', 21, 21, [(2, 2, 19, 19)])
    q = box(clean('086_boss_bar_frame')); a = reduce(q, 180, 28, .45); need = 162 - 137; a = np.hstack([a[:, :60], a[:, 40:40 + need // 2], a[:, 60:120], a[:, 140 - (need - need // 2):140], a[:, 120:]]); m = a.shape[0] // 2 + 1
    fill = lambda v: v[..., :3].astype(int).sum(-1) < 110  # the dark well
    xs = [x for x in range(a.shape[1]) if fill(a[m, x]) and a[m, x, 3]]; ys = [y for y in range(28) if fill(a[y, 50]) and a[y, 50, 3]]; ys = [y for y in ys if abs(y - m) < 8]; print('well', xs[0], xs[-1], ys[0], ys[-1], a.shape); a[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1] = 0; save('ui_bossbar2', a)
    one('pr_campfire', 'FREE_20261223_ember_campfire', 28, 28); one('pr_frostlamp', 'FREE_20261223_frost_crystal_lantern', 20, 56); q = box(clean('FREE_20261223_frost_slime')); squash('g2_frostslime', q, 46, 34, [28, 25, 28, 32]); squash('g2_frostslime_act', q, 46, 34, [28, 22, 33, 26])
    if OUT == GAME: mp = GAME + 'manifest.json'; m = json.load(open(mp, encoding='utf8')); m.update(man); json.dump(m, open(mp, 'w', encoding='utf8', newline='\n'), indent=1)
