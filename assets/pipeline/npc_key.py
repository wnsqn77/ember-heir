# One standing drawing (REQ-ART-003) -> a small townsfolk strip: 60 px tall, 32 colours, one ink line, two breathing cells.
# usage (repo root): python3 assets/pipeline/npc_key.py [outdir]
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import hero_gemini as H
from pal import PALETTE, hex_rgb
OUT = sys.argv[1] if len(sys.argv) > 1 else 'assets/game'; CELL = 96
PAL = np.array([hex_rgb(c) for c in PALETTE], float)
# name: (raw, standing height in cell px without the ink line, top of the head in the drawing 0..1 - a spear may stand higher)
WHO = {'pl_n_bram2': ('REQ-ART-003_npc_bram.png', 59, .1), 'pl_n_sirin2': ('REQ-ART-003_npc_sirin.png', 57, 0)}
for name, (raw, tall, head) in WHO.items():
    a = np.array(Image.open('assets/design/raw/gemini/' + raw).convert('RGBA')); r, g, b = [a[..., i].astype(int) for i in range(3)]
    on = ~((r > 150) & (b > 150) & (g < 120) & (abs(r - b) < 60)); lab, n = nd.label(on); on = lab == int(np.argmax(nd.sum(on, lab, range(1, n + 1)))) + 1
    ys, xs = np.where(on); a[..., 3] = on * 255; im = Image.fromarray(a, 'RGBA').crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)); s = tall / (im.height * (1 - head)); q = np.array(H.reduce(im, s)); m = q[..., 3] > 0
    col = PAL[np.argmin(((q[..., None, :3].astype(float) * .93 - PAL) ** 2 * [.3, .59, .11]).sum(-1), -1)].astype('uint8'); h, w = m.shape; body = int(np.median(np.where(m[int(h * .4):int(h * .6)])[1])); sheet = Image.new('RGBA', (CELL * 2, CELL))
    for f in (0, 1):
        c = np.zeros((CELL, CELL, 4), 'uint8'); ox, oy = CELL // 2 - body, CELL - 3 - h
        for y in range(h - 1, -1, -1):
            Y = y + oy + (1 if f and y < h * .55 else 0)  # breath: everything above the waist sinks one dot
            for x in range(w):
                if m[y, x] and 0 <= x + ox < CELL and 0 <= Y < CELL: c[Y, x + ox] = [*col[y, x], 255]
        k = c[..., 3] > 0; c[nd.binary_dilation(k) & ~k] = [*hex_rgb('#0d0a14'), 255]; sheet.paste(Image.fromarray(c, 'RGBA'), (CELL * f, 0))
    sheet.save(os.path.join(OUT, name + '.png')); print(name, (w, h))
