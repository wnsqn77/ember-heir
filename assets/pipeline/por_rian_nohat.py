# 2026-12-23 (user: take Rian's hat off). Until the portrait of REQ-ART-093 comes: Rian's own portrait with the hat painted
# over by the sky behind it, and the top of the hair borrowed from Kael's portrait in black.
# usage (repo root): python3 assets/pipeline/por_rian_nohat.py [out.png]
import sys, subprocess, io
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
OUT = sys.argv[1] if len(sys.argv) > 1 else 'assets/game/por_rian.png'
# the hatted original, as it was before this script
src = Image.open(io.BytesIO(subprocess.check_output(['git', 'show', '00900bc:assets/game/por_rian.png']))).convert('RGB'); K = np.array(Image.open('assets/game/por_kael.png').convert('RGB')).astype(float)
a = np.array(src).astype(float); H, W = a.shape[:2]; pal = np.unique(a.reshape(-1, 3), axis=0)
m = Image.new('L', (W, H)); ImageDraw.Draw(m).polygon([(22, 36), (38, 32), (44, 17), (58, 5), (66, 5), (76, 13), (86, 24), (86, 34), (77, 28), (80, 38), (97, 46), (97, 52), (82, 56), (72, 55), (70, 45), (60, 41), (46, 40), (37, 43), (35, 52), (25, 48), (22, 40)], fill=1); m = np.array(m) > 0
# sky: spread the colours around the hat inwards, then a little grain so it is not flat
sky = a.copy(); w = (~m).astype(float); w[:, :24] = 0; w[56:] = 0
num = np.stack([nd.gaussian_filter(a[..., i] * w, 9) for i in range(3)], -1); den = nd.gaussian_filter(w, 9)[..., None]; rng = np.random.default_rng(3)
sky[m] = (num / np.maximum(den, 1e-4))[m] + (nd.gaussian_filter(rng.normal(0, 1, (H, W)), 1.2)[..., None] * 14)[m]
# hair
L = K @ [.3, .59, .11]; Y, X = np.mgrid[0:H, 0:W]; hair = (L > 128) & (((X - 50) / 20.) ** 2 + ((Y - 30) / 17.5) ** 2 < 1) & (Y < 41); lab, n = nd.label(hair); hair = lab == np.argmax(nd.sum(hair, lab, range(1, n + 1))) + 1
hair = nd.binary_fill_holes(nd.binary_closing(hair, iterations=1)); dx, dy, sx = 5, 12, 1.06
for y in range(H):
    for x in range(W):
        u, v = round((x - 54) / sx + 49), y - dy
        if 0 <= u < W and 0 <= v < H and hair[v, u] and y < 47 + (abs(x - 54) > 13) * 4:
            l = np.clip((L[v, u] - 90) / 140, 0, 1); sky[y, x] = np.array([20, 14, 20]) * (1 - l) + np.array([58, 48, 62]) * l
q = pal[np.argmin(((sky[..., None, :] - pal) ** 2 * [.3, .59, .11]).sum(-1), -1)]; q[~(m | (np.abs(sky - a).sum(-1) > 0))] = a[~(m | (np.abs(sky - a).sum(-1) > 0))]
g = (q @ [.3, .59, .11])[..., None]; q = g + (q - g) * .8  # calmer, like the figure in the game
Image.fromarray(q.astype('uint8')).save(OUT)
