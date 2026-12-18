"""Unify pixel size: resample a sprite sheet by a factor in art space, so the game can draw it at the
standard scale 2 (1 art px = 2x2 screen px) instead of an odd scale like 2.5 or 4.5.

  on-screen size before: art * old_scale
  on-screen size after : (art * factor) * 2      with factor = old_scale / 2   -> same size, even pixels

--to-scale 1 draws the sheet at 1 art px = 1 screen px (the fine grid the fire skull already uses).

Method: Scale2x (EPX) as often as needed for clean diagonals at 4x, then majority-colour downsample to the target
(per frame, so frames never bleed into each other). Output colours = input colours only.

usage: python3 assets/pipeline/rescale.py IN.png OUT.png --from-scale 2.5 --fw 32 [--fh 52] [--preview P.png]
Prints the new frame size for manifest.json.
"""
import argparse, json, os, sys
from collections import Counter
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pal import preview


def epx(im):
    W, H = im.size
    s = im.load(); out = Image.new('RGBA', (W * 2, H * 2)); o = out.load()
    g = lambda x, y: s[min(max(x, 0), W - 1), min(max(y, 0), H - 1)]
    for y in range(H):
        for x in range(W):
            P = s[x, y]; A = g(x, y - 1); B = g(x + 1, y); C = g(x - 1, y); D = g(x, y + 1)
            e0 = e1 = e2 = e3 = P
            if C == A and C != D and A != B: e0 = A
            if A == B and A != C and B != D: e1 = B
            if D == C and D != B and C != A: e2 = C
            if B == D and B != A and D != C: e3 = D
            o[2 * x, 2 * y] = e0; o[2 * x + 1, 2 * y] = e1; o[2 * x, 2 * y + 1] = e2; o[2 * x + 1, 2 * y + 1] = e3
    return out


def norm(im):
    """alpha 0/255 so EPX compares clean colours."""
    im = im.convert('RGBA'); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            p = px[x, y]
            px[x, y] = (0, 0, 0, 0) if p[3] < 128 else p[:3] + (255,)
    return im


def downsample(big, w, h):
    W, H = big.size; s = big.load(); out = Image.new('RGBA', (w, h)); o = out.load()
    sx, sy = W / w, H / h
    for j in range(h):
        for i in range(w):
            cnt = Counter()
            for y in range(int(j * sy), max(int(j * sy) + 1, int((j + 1) * sy))):
                for x in range(int(i * sx), max(int(i * sx) + 1, int((i + 1) * sx))):
                    cnt[s[min(x, W - 1), min(y, H - 1)]] += 1
            c, n = cnt.most_common(1)[0]
            # keep thin details: a transparent majority loses to a colour that has at least 40%
            if c[3] == 0 and len(cnt) > 1:
                c2, n2 = cnt.most_common(2)[1]
                if n2 >= n * 0.66:
                    c = c2
            o[i, j] = c
    return out


def rescale_frame(fr, factor):
    w, h = max(1, round(fr.width * factor)), max(1, round(fr.height * factor))
    big, k = fr, 1
    while k < factor - 1e-6:  # Scale2x until at least the target size
        big, k = epx(big), k * 2
    if big.size == (w, h):
        return big
    return downsample(big, w, h)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('src'); ap.add_argument('dst')
    ap.add_argument('--from-scale', type=float, required=True)
    ap.add_argument('--to-scale', type=float, default=2, help='scale the game will draw the new sheet at (2 = standard grid, 1 = fine grid)')
    ap.add_argument('--fw', type=int, required=True); ap.add_argument('--fh', type=int)
    ap.add_argument('--preview')
    a = ap.parse_args()
    im = norm(Image.open(a.src))
    fh = a.fh or im.height; n = im.width // a.fw
    factor = a.from_scale / a.to_scale
    frames = [rescale_frame(im.crop((i * a.fw, 0, (i + 1) * a.fw, fh)), factor) for i in range(n)]
    nw, nh = frames[0].size
    out = Image.new('RGBA', (nw * n, nh))
    for i, f in enumerate(frames):
        out.paste(f, (i * nw, 0))
    out.save(a.dst)
    key = os.path.splitext(os.path.basename(a.dst))[0]
    print(json.dumps({key: {'file': key + '.png', 'fw': nw, 'fh': nh, 'n': n}}))
    if a.preview:
        # left: old (nearest at old scale), right: new at scale 2, first frame, same on-screen size
        f0 = im.crop((0, 0, a.fw, fh))
        old = f0.resize((round(a.fw * a.from_scale), round(fh * a.from_scale)), Image.NEAREST)
        new = frames[0].resize((round(nw * a.to_scale), round(nh * a.to_scale)), Image.NEAREST)
        W = old.width + new.width + 12; H = max(old.height, new.height)
        c = Image.new('RGBA', (W, H), (36, 34, 44, 255))
        c.alpha_composite(old, (0, H - old.height)); c.alpha_composite(new, (old.width + 12, H - new.height))
        c = c.resize((W * 2, H * 2), Image.NEAREST)
        c.save(a.preview)


if __name__ == '__main__':
    main()
