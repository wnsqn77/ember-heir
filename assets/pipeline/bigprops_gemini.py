"""Gemini big structures (REQ-ART-072, 073) -> bp_<name>, drawn 2x behind the play layer by src/11zy_newart.js. usage: python3 assets/pipeline/bigprops_gemini.py"""
import json, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mob_gemini import cells, shrink, RAW, GAME  # noqa: E402
P = {'big_tree': ('072', 128, 136), 'hay_cart': ('072', 60, 40), 'mine_gate': ('072', 96, 80), 'mushroom_trio': ('072', 52, 56), 'spiderweb': ('072', 60, 60), 'stone_arch': ('072', 96, 80),
     'stone_shrine': ('072', 48, 56), 'tree_trunk': ('072', 80, 130), 'windmill': ('072', 100, 128), 'amber_crystal': ('073', 56, 64), 'broken_pillar': ('073', 44, 76), 'broken_wagon': ('073', 84, 62),
     'frozen_knight': ('073', 50, 66), 'ice_pillars': ('073', 56, 72), 'minecart_rail': ('073', 60, 44), 'mining_machine': ('073', 80, 72), 'snow_pine': ('073', 76, 124), 'tattered_banner': ('073', 40, 76)}
mp = GAME + 'manifest.json'; add = {}
for n, (r, w, h) in P.items():
    c = cells(RAW + 'REQ-ART-%s_%s.png' % (r, n), 1)[0][0]; c = c.crop(c.getbbox()); im = shrink(c, max(c.width / w, c.height / h)); q = im.load()
    for y in range(im.height):  # it stands behind the fighters: a little darker
        for x in range(im.width):
            if q[x, y][3]: q[x, y] = tuple(int(v * .86) for v in q[x, y][:3]) + (255,)
    k = 'bp_' + n; im.save(GAME + k + '.png', optimize=True); add[k] = {'file': k + '.png', 'fw': im.width, 'fh': im.height, 'n': 1}; print(k, im.size)
man = json.load(open(mp, encoding='utf8')); man.update(add); json.dump(man, open(mp, 'w', encoding='utf8', newline='\n'), indent=1)
