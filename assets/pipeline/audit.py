"""Check game sprites against ART_GUIDE.md and measure what the game's 32-colour snap does to them.

For each PNG: colour count before/after the snap, how many source colours collapse into one palette
colour (lost shading), mean colour error (Lab dE), half-transparent pixels, stray pixels.
Writes a Markdown table and optional before/after previews.

usage: python3 assets/pipeline/audit.py OUT.md [--preview DIR] FILE_OR_GLOB ...
"""
import argparse, glob, os, sys
from collections import Counter, defaultdict
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pal import nearest, rgb_lab, de, preview


def audit(path):
    im = Image.open(path).convert('RGBA')
    px = im.load(); W, H = im.size
    src = Counter(c[:3] for c in im.getdata() if c[3] >= 128)
    semi = sum(1 for c in im.getdata() if 0 < c[3] < 255)
    groups = defaultdict(set); err = 0; n = 0
    for c, k in src.items():
        q = nearest(c); groups[q].add(c)
        err += de(rgb_lab(*c), rgb_lab(*q)) * k; n += k
    # shading lost: palette colours that receive source colours far apart in lightness
    lost = sum(1 for q, cs in groups.items() if len(cs) > 1 and
               max(rgb_lab(*c)[0] for c in cs) - min(rgb_lab(*c)[0] for c in cs) > 12)
    stray = 0
    for y in range(H):
        for x in range(W):
            if px[x, y][3] >= 128 and not any(0 <= x + dx < W and 0 <= y + dy < H and px[x + dx, y + dy][3] >= 128
                                              for dx in (-1, 0, 1) for dy in (-1, 0, 1) if dx or dy):
                stray += 1
    return dict(file=os.path.basename(path), size=f'{W}x{H}', src=len(src), out=len(groups),
                lost=lost, err=round(err / max(n, 1), 1), semi=semi, stray=stray)


def snapped(path):
    im = Image.open(path).convert('RGBA'); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            px[x, y] = nearest((r, g, b)) + (255,) if a >= 8 else (0, 0, 0, 0)
    return im


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('out'); ap.add_argument('files', nargs='+'); ap.add_argument('--preview')
    a = ap.parse_args()
    files = sorted({f for g in a.files for f in glob.glob(g)})
    rows = [audit(f) for f in files]
    rows.sort(key=lambda r: -r['err'])
    lines = ['| 파일 | 크기 | 원본 색 | 맞춘 뒤 색 | 명암 뭉개진 색 | 평균 색 오차(dE) | 반투명 px | 외톨이 px |', '|---|---|---|---|---|---|---|---|']
    lines += [f"| {r['file']} | {r['size']} | {r['src']} | {r['out']} | {r['lost']} | {r['err']} | {r['semi']} | {r['stray']} |" for r in rows]
    open(a.out, 'w').write('\n'.join(lines) + '\n')
    print('\n'.join(lines[:12]))
    if a.preview:
        os.makedirs(a.preview, exist_ok=True)
        for f in files:
            im = Image.open(f).convert('RGBA')
            if im.width > 1200:
                continue
            s = 3 if im.width <= 400 else 2
            before, after = preview(im, s), preview(snapped(f), s)
            both = Image.new('RGBA', (before.width, before.height * 2 + 4), (0, 0, 0, 255))
            both.paste(before, (0, 0)); both.paste(after, (0, before.height + 4))
            both.save(os.path.join(a.preview, 'audit_' + os.path.basename(f)))


if __name__ == '__main__':
    main()
