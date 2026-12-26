"""REQ-ART-082, 083, 058 (Gemini) -> seventeen townsfolk (stand 1 + walk 4) and the man out of his cloak. Cuts, sizes and colour-fits only.
usage (repo root): python3 assets/pipeline/folk_082.py [outdir]"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import hero_093 as H, people_092 as P
from pal import PALETTE, hex_rgb
H.PAL = np.array([hex_rgb(c) for c in PALETTE if c not in ('#3a2a5a', '#8a6aa0')], float)  # the heroes' colours and the greens
FOLK = {'tom': ('082_01_tom', 46), 'bori': ('082_02_bori', 48), 'hans': ('082_03_hans', 48), 'mina': ('082_04_mina', 45), 'felix': ('082_05_felix', 36), 'aunt': ('082_06_aunt', 45), 'farmer': ('082_07_farmer', 46),
        'woodcutter': ('082_08_woodcutter', 50), 'bold': ('082_09_miner_bold', 45), 'benny': ('082_10_benny', 46), 'otto': ('082_11_otto', 50), 'orin': ('082_12_orin', 41),
        'dorin': ('083_01_dorin', 41), 'marg': ('083_02_marg', 47), 'pio': ('083_03_pio', 35), 'hermit': ('083_04_hermit', 43), 'bern': ('083_05_bern', 50)}
calm = lambda c: c * .95
def breathe(c, tall):  # everything above the waist sinks one dot
    d = c.copy(); w = 144 - 3 - int(tall * P.HD * .45); d[1:w] = c[:w - 1]; return np.hstack([c, d])
if __name__ == '__main__':
    for k, (raw, tall) in FOLK.items():
        q = H.cut(raw, 5); s = tall / q[0].shape[0]; P.save('fk_%s_idle' % k, breathe(P.body(q[0], s * P.HD, 144, 144, calm), tall), 144, 144, 2); P.man['fk_%s_idle' % k]['hd'] = 1; P.hd('fk_%s_walk' % k, [(i, tall / float(np.median([j.shape[0] for j in q[1:]]))) for i in q[1:]], tone=calm)
    q = H.cut('058_cultist_uncloaked_bread', 2)[0]; c = breathe(P.body(q, 46 * P.HD / q.shape[0], 144, 144, calm), 46)
    for k in ('idle', 'walk'): P.save('fk_uncloaked_' + k, c, 144, 144, 2); P.man['fk_uncloaked_' + k]['hd'] = 1
    M = 'assets/game/manifest.json'; m = json.load(open(M, encoding='utf8')); m.update(P.man)
    if P.OUT == 'assets/game': json.dump(m, open(M, 'w', encoding='utf8', newline='\n'), indent=1)
