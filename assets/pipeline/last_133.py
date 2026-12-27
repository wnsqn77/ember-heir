"""REQ-ART-133~169 and FREE_20261227 (Gemini): the last batch -> game sheets. Cuts, scales, colour-fits only.
usage (repo root): python3 assets/pipeline/last_133.py [outdir] [word in the job name]"""
import os, sys
from art_105 import *  # its cutters; its own jobs are not run
import skill_044 as S
JOBS.clear()
C = lambda n, k: cells(n, k)


def G(name, n):  # figures of uneven width: cut at the emptiest column near each border, rows kept
    a = clean(name); on = (a[..., 3] > 0).sum(0).astype(float); W = len(on); on = np.convolve(on, np.ones(5) / 5, 'same'); cut = [0]
    for i in range(1, n):
        m = i * W / n; lo, hi = max(cut[-1] + 20, int(m - W / n * .6)), int(m + W / n * .45); z = np.arange(lo, hi); cut.append(int(z[np.argmin(on[lo:hi] * 1e3 + abs(z - m))]))
    cut.append(W); return [a[:, cut[i]:cut[i + 1]] for i in range(n)]


@job
def skicons(): S.ICONS = [('139_ui_skicons_kael', 11, 3)]; keep = S.save; S.save = lambda k, a, w: save('skicons_kael', a, w); S.icons(); S.save = keep


@job
def kaelfx():
    f = lambda k, n, w, h, side='c', foot=False, raw='140', by=C: S.fx('fx_k_' + k, by('%s_fx_k_%s' % (raw, k), n), w, h, side, foot=foot)
    f('lance', 4, 128, 40, by=G); f('lance_hit', 4, 96, 96, by=G); f('splinter', 4, 32, 32); f('mark', 5, 36, 36); f('icicle', 4, 44, 104, foot=True); f('winterspear', 4, 320, 160, by=G); f('glacier', 5, 96, 160, foot=True)
    f('avalanche', 4, 168, 130, foot=True); f('freeze', 4, 104, 112, foot=True); f('spread', 4, 176, 176); f('zero', 5, 400, 400, by=G)
    q = [box(c) for c in C('140_fx_k_field', 4)]; save('fx_k_field', np.hstack([loop(c, 96, 24) for c in q]), 96)
    g = lambda *a, **k: f(*a, raw='141', **k)
    g('glide', 4, 192, 72, foot=True, by=G); g('dance', 4, 176, 128); g('whiteout', 6, 236, 190); g('leap', 4, 100, 150, foot=True); g('step', 4, 48, 32, foot=True); g('mirror', 4, 76, 100); g('mirror_break', 4, 200, 200)
    g('wall', 5, 76, 134, foot=True); g('thorn', 4, 176, 160); g('keep', 4, 200, 176, foot=True); g('keep_wave', 4, 320, 52, foot=True); g('shardfan', 4, 64, 56, 'l')


if __name__ == '__main__':
    for n, f in JOBS.items():
        if only in n: f()
    if os.path.abspath(OUT) == os.path.abspath(GAME): mp = GAME + 'manifest.json'; m = json.load(open(mp, encoding='utf8')); m.update(man); json.dump(m, open(mp, 'w', encoding='utf8', newline='\n'), indent=1)
