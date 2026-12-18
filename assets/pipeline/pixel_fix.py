"""AI image -> game-ready pixel sprite (ART_GUIDE.md).

Steps: remove flat background -> find the fake-pixel size -> shrink to real art pixels
(majority colour per block) -> snap to the game's 32 colours -> alpha 0/255 -> remove stray pixels
-> optional 1px ink outline -> crop and place in a fixed cell with the feet on a fixed row.

usage:
  python3 assets/pipeline/pixel_fix.py IN.png OUT.png [--height 40 | --block 8]
         [--cell 48x48] [--foot 2] [--outline auto|on|off] [--key ff00ff] [--tol 60] [--preview P.png]

--height  target height of the sprite in art px (from the spec). Overrides block detection.
--block   size of one fake pixel in the source image, if you already know it.
--cell    output canvas; the sprite's feet sit --foot px above the bottom, centred on the feet.
          Leave out to crop tightly.
"""
import argparse, os, sys
from collections import Counter
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pal import quantize, preview, INK, rgb_lab


def remove_bg(im, key=None, tol=60):
    im = im.convert('RGBA')
    W, H = im.size
    px = im.load()
    if key is None:  # corner colour (AI output is asked for a flat magenta background)
        key = Counter(px[x, y][:3] for x, y in [(0, 0), (W - 1, 0), (0, H - 1), (W - 1, H - 1)]).most_common(1)[0][0]
    close = lambda c: c[3] < 16 or sum((c[i] - key[i]) ** 2 for i in range(3)) <= tol * tol
    seen = bytearray(W * H)
    stack = [(x, y) for x in range(W) for y in (0, H - 1)] + [(x, y) for y in range(H) for x in (0, W - 1)]
    while stack:  # flood from the border so same-coloured details inside the figure survive
        x, y = stack.pop()
        if not (0 <= x < W and 0 <= y < H) or seen[y * W + x]:
            continue
        seen[y * W + x] = 1
        if close(px[x, y]):
            px[x, y] = (0, 0, 0, 0)
            stack += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    # key-coloured fringe left next to the cleared area
    for y in range(H):
        for x in range(W):
            c = px[x, y]
            if c[3] and sum((c[i] - key[i]) ** 2 for i in range(3)) <= (tol * 1.6) ** 2:
                px[x, y] = (0, 0, 0, 0)
    return im


def detect_block(im):
    """Size of one fake pixel: the largest block whose shrink -> enlarge round trip still matches the image.
    (Shrinking by more than the true block erases real pixels and the error jumps.)"""
    from PIL import ImageChops, ImageStat
    bb = im.getbbox()
    im = im.crop(bb)
    flat = Image.new('RGB', im.size, (0, 0, 0)); flat.paste(im, mask=im.split()[3])
    W, H = im.size
    if max(W, H) <= 160:  # already art-sized (AI output is hundreds of px): keep 1:1
        return 1
    def err(b):
        w, h = max(1, round(W / b)), max(1, round(H / b))
        back = flat.resize((w, h), Image.BOX).resize((W, H), Image.NEAREST)
        return sum(ImageStat.Stat(ImageChops.difference(flat, back)).mean)
    cands = [round(2 + i * 0.1, 1) for i in range(0, 301)]
    errs = {b: err(b) for b in cands if W / b >= 4 and H / b >= 4}
    # at the true block size the grid lines up and the error dips below its neighbours
    bs = sorted(errs)
    best, score = 1, 0
    for b in bs:
        near = [errs[c] for c in bs if abs(c - b) <= b * 0.15 and abs(c - b) >= 0.3]
        if len(near) < 2:
            continue
        near.sort(); ref = near[len(near) // 2]
        dip = (ref - errs[b]) / ref
        if dip > score + 0.02 or (dip > score - 0.02 and dip > 0.1 and b > best and errs[b] <= errs.get(best, 1e9) * 1.2):
            best, score = b, max(dip, score)
    if score < 0.08:  # no clear grid: assume a clean image at 1:1
        return 1
    return best


def shrink(im, block):
    """Majority colour of the centre of each block (block may be fractional)."""
    bb = im.getbbox()
    if not bb:
        raise SystemExit('empty image after background removal')
    im = im.crop(bb)
    W, H = im.size
    w, h = max(1, round(W / block)), max(1, round(H / block))
    sx, sy = W / w, H / h
    src = im.load()
    out = Image.new('RGBA', (w, h))
    o = out.load()
    for j in range(h):
        for i in range(w):
            x0, x1 = int(i * sx + sx * 0.2), max(int(i * sx + sx * 0.2) + 1, int((i + 1) * sx - sx * 0.2))
            y0, y1 = int(j * sy + sy * 0.2), max(int(j * sy + sy * 0.2) + 1, int((j + 1) * sy - sy * 0.2))
            cnt = Counter()
            for y in range(y0, min(y1, H)):
                for x in range(x0, min(x1, W)):
                    c = src[x, y]
                    cnt[(c[0] // 8 * 8, c[1] // 8 * 8, c[2] // 8 * 8, 255) if c[3] > 127 else (0, 0, 0, 0)] += 1
            o[i, j] = cnt.most_common(1)[0][0]
    return out


def clean(im):
    """Remove lone pixels and single-pixel speckles inside a flat area."""
    px = im.load()
    W, H = im.size
    get = lambda x, y: px[x, y] if 0 <= x < W and 0 <= y < H else (0, 0, 0, 0)
    changed = 0
    for y in range(H):
        for x in range(W):
            c = px[x, y]
            if not c[3]:
                continue
            n8 = [get(x + dx, y + dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1) if dx or dy]
            if not any(n[3] for n in n8):
                px[x, y] = (0, 0, 0, 0); changed += 1; continue
            n4 = [get(x + 1, y), get(x - 1, y), get(x, y + 1), get(x, y - 1)]
            if all(n[3] for n in n4) and c not in n4:
                top, k = Counter(n4).most_common(1)[0]
                if k >= 3:
                    px[x, y] = top; changed += 1
    return changed


def has_outline(im):
    px = im.load(); W, H = im.size
    edge = dark = 0
    for y in range(H):
        for x in range(W):
            if not px[x, y][3]:
                continue
            if any(not (0 <= x + dx < W and 0 <= y + dy < H) or not px[x + dx, y + dy][3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                edge += 1
                dark += rgb_lab(*px[x, y][:3])[0] < 22
    return edge and dark / edge > 0.6


def add_outline(im):
    im2 = Image.new('RGBA', (im.width + 2, im.height + 2))
    im2.paste(im, (1, 1))
    px = im2.load(); W, H = im2.size
    add = [(x, y) for y in range(H) for x in range(W) if not px[x, y][3] and any(
        0 <= x + dx < W and 0 <= y + dy < H and px[x + dx, y + dy][3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
    for x, y in add:
        px[x, y] = INK + (255,)
    return im2.crop(im2.getbbox())


def foot_x(im):
    """x of the feet: mean x of opaque pixels in the lowest 3 rows."""
    bb = im.getbbox(); px = im.load()
    xs = [x for y in range(max(bb[1], bb[3] - 3), bb[3]) for x in range(bb[0], bb[2]) if px[x, y][3]]
    return sum(xs) / len(xs)


def place(im, cw, ch, foot):
    im = im.crop(im.getbbox())
    if im.width > cw or im.height > ch - foot:
        print(f'warning: sprite {im.size} is larger than the cell {cw}x{ch} (foot {foot}); it will be clipped', file=sys.stderr)
    out = Image.new('RGBA', (cw, ch))
    out.paste(im, (round(cw / 2 - foot_x(im)), ch - foot - im.height), im)
    return out


def run(src, dst, height=None, block=None, cell=None, foot=2, outline='auto', key=None, tol=60, prev=None):
    im = remove_bg(Image.open(src), key, tol)
    if height:
        block = im.getbbox()[3] - im.getbbox()[1]
        block /= height
    elif not block:
        block = detect_block(im)
    small = shrink(im, block)
    small = quantize(small)
    n = clean(small)
    if outline == 'on' or (outline == 'auto' and not has_outline(small)):
        small = add_outline(small)
    if cell:
        small = place(small, *cell, foot)
    else:
        small = small.crop(small.getbbox())
    os.makedirs(os.path.dirname(os.path.abspath(dst)), exist_ok=True)
    small.save(dst)
    if prev:
        preview(small, 6).save(prev)
    cols = len({small.getpixel((x, y)) for x in range(small.width) for y in range(small.height) if small.getpixel((x, y))[3]})
    print(f'{os.path.basename(src)} -> {dst}: block {block:.2f}px, {small.size[0]}x{small.size[1]}, {cols} colours, {n} stray px fixed')
    return small


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('src'); ap.add_argument('dst')
    ap.add_argument('--height', type=int); ap.add_argument('--block', type=float)
    ap.add_argument('--cell'); ap.add_argument('--foot', type=int, default=2)
    ap.add_argument('--outline', default='auto', choices=['auto', 'on', 'off'])
    ap.add_argument('--key'); ap.add_argument('--tol', type=int, default=60)
    ap.add_argument('--preview')
    a = ap.parse_args()
    key = tuple(int(a.key[i:i + 2], 16) for i in (0, 2, 4)) if a.key else None
    cell = tuple(int(v) for v in a.cell.lower().split('x')) if a.cell else None
    run(a.src, a.dst, a.height, a.block, cell, a.foot, a.outline, key, a.tol, a.preview)
