"""Gemini motion strips of 2026-12-23 (REQ-ART-075, 078, 079, 081) -> g2_<name> (walk) and g2_<name>_act (stand / raise / strike / hurt).
Each strip gets its own scale from the size its first figure should have, and every figure is centred on its own mass.
usage: python3 assets/pipeline/mob2_gemini.py [name ...]"""
import json, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mob_gemini import cells, shrink, RAW, GAME  # noqa: E402

# name, cell w, h, walk file, (h|w, size), act file, frames, (h|w, size of the standing figure)
JOBS = [('bella', 96, 80, '078_bella_walk', 'h', 58, '078_bella_action', 4, 'h', 57), ('iska', 96, 80, '078_iska_walk', 'h', 60, '078_iska_action', 4, 'h', 58),
        ('berk', 96, 80, '078_berk_walk', 'h', 62, '078_berk_action', 4, 'h', 62), ('vaylen', 96, 80, '078_vaylen_walk', 'h', 58, '078_vaylen_action', 4, 'h', 57),
        ('archwarden', 128, 112, '079_archwarden_walk', 'h', 80, '079_archwarden_action', 4, 'h', 74), ('tombwarden', 128, 112, '079_tombwarden_walk', 'h', 78, '079_tombwarden_action', 4, 'h', 78),
        ('wardenchief', 128, 112, '079_wardenchief_walk', 'h', 76, '079_wardenchief_action', 4, 'h', 76), ('runeguard', 112, 96, '079_runeguard_walk', 'h', 74, '079_runeguard_action', 4, 'h', 72),
        ('forgekeeper', 128, 112, '079_forgekeeper_walk', 'h', 80, '079_forgekeeper_action', 4, 'h', 74),
        ('archarmor', 96, 80, '081_m_archarmor_walk', 'h', 66, '081_m_archarmor_action', 3, 'h', 66), ('ashskel', 96, 80, '081_m_ashskel_walk', 'h', 54, '081_m_ashskel_action', 3, 'h', 62),
        ('cultist', 96, 80, '081_m_cultist_walk', 'h', 60, '081_m_cultist_action', 3, 'h', 57), ('fireskull', 96, 80, '081_m_fireskull_walk', 'h', 58, '081_m_fireskull_action', 3, 'h', 58),
        ('frostminer', 96, 80, '081_m_frostminer_walk', 'h', 62, '081_m_frostminer_action', 3, 'h', 62), ('frostspider', 96, 64, '081_m_frostspider_walk', 'h', 38, '081_m_frostspider_action', 3, 'h', 38),
        ('frostwolf', 96, 64, '081_m_frostwolf_walk', 'w', 68, '081_m_frostwolf_action', 3, 'w', 68), ('tombwisp', 80, 64, '081_m_tombwisp_walk', 'h', 50, '081_m_tombwisp_action', 3, 'h', 40),
        ('wilddog', 96, 64, '081_m_wilddog_walk', 'w', 60, '081_m_wilddog_action', 3, 'w', 60)]
JOBS += [('sw_' + n, 64, 56, '075_swarm_' + n, 'h', h, None, 0, '', 0) for n, h in (('rat', 24), ('sprout', 40), ('coal', 32), ('rabbit', 32), ('icesoldier', 42))]


def strip(f, n, cw, ch, mode, size, key):
    fs = [c for c, _, _ in cells(RAW + 'REQ-ART-' + f + '.png', n)]; bbs = [c.getbbox() for c in fs]; b = bbs[0]
    p = (b[3] - b[1] if mode == 'h' else b[2] - b[0]) / size; foot = sorted(x[3] for x in bbs)[len(bbs) // 2]; sheet = Image.new('RGBA', (cw * n, ch), (0, 0, 0, 0))
    for i, c in enumerate(fs):
        b = bbs[i]; art = shrink(c.crop(b), p); a = art.getchannel('A').load(); m = [x for y in range(art.height) for x in range(art.width) if a[x, y]]
        x = max(0, min(cw - art.width, round(cw / 2 - sum(m) / len(m)))); up = round((foot - b[3]) / p); y = ch - 2 - (up if up > 4 else 0) - art.height
        if y < 0 or art.width > cw: print('  !! does not fit', key, i, art.size)
        sheet.alpha_composite(art, (i * cw + x, max(0, y)))
    sheet.save(GAME + key + '.png', optimize=True); return {'file': key + '.png', 'fw': cw, 'fh': ch, 'n': n}


if __name__ == '__main__':
    mp = GAME + 'manifest.json'; add = {}
    for n, cw, ch, wf, wm, ws, af, an, am, sz in JOBS:
        if sys.argv[1:] and n not in sys.argv[1:]: continue
        k = 'g2_' + n; add[k] = strip(wf, 4 if af else 5, cw, ch, wm, ws, k)
        if af: add[k + '_act'] = strip(af, an, cw, ch, am, sz, k + '_act')
    man = json.load(open(mp, encoding='utf8')); man.update(add); print(len(add))
    json.dump(man, open(mp, 'w', encoding='utf8', newline='\n'), indent=1)
