"""Gemini motion strips (REQ-ART-054~057) -> game sheets. Only cuts, scales and colour-fits; draws nothing.
Every sheet of one creature shares one scale, one foot line (cell bottom - 2) and one body centre, so switching
between walk / attack / hurt does not jump.   usage: python3 assets/pipeline/mob_gemini.py"""
import json, os, sys
from collections import deque
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pal import nearest, INK  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RAW = os.path.join(ROOT, 'assets/design/raw/gemini/')
GAME = os.path.join(ROOT, 'assets/game/')
# key, cell w, cell h, raw pixels per art pixel in a strip, {suffix: (file, frames, scale factor)}; hurt pictures are drawn at 2x the strip
JOBS = [
    ('gm_hardun', 128, 128, 4.9, {'': ('055_boss_hardun_walk', 4, 1), '_atk': ('055_boss_hardun_attack', 4, 1), '_hurt': ('055_boss_hardun_hurt', 1, 2)}),
    ('gm_nightmare', 128, 128, 4.9, {'': ('055_boss_nightmare_walk', 4, 1), '_atk': ('055_boss_nightmare_attack', 4, 1), '_hurt': ('055_boss_nightmare_hurt', 1, 2)}),
    ('gm_ifrit', 128, 128, 4.6, {'': ('056_boss_ifrit_walk', 4, 1), '_atk': ('056_boss_ifrit_attack', 4, 1), '_hurt': ('056_boss_ifrit_hurt', 1, 2)}),
    ('gm_ignar', 160, 160, 3.7, {'': ('056_boss_ignar_walk', 4, 1), '_atk': ('056_boss_ignar_attack', 4, 1), '_hurt': ('056_boss_ignar_hurt', 1, 2)}),
    ('gm_heart', 160, 160, 3.6, {'': ('057_boss_heart_pulse', 4, 1), '_atk': ('057_boss_heart_attack', 3, .815), '_low': ('057_boss_heart_cracked', 1, 1.95)}),
    ('gm_sirin', 128, 128, 5.0, {'': ('057_boss_sirin_idle', 4, 1), '_atk': ('057_boss_sirin_cast', 4, 1), '_hurt': ('057_boss_sirin_hurt', 1, 2)}),
    ('gm_hellcat', 80, 64, 7.6, {'': ('054_m_hellcat_walk', 4, 1), '_atk': ('054_m_hellcat_attack', 4, 1), '_hurt': ('054_m_hellcat_hurt', 1, 2)}),
    ('gm_ashwolf', 80, 64, 7.6, {'': ('054_m_ashwolf_walk', 4, 1), '_atk': ('054_m_ashwolf_attack', 4, 1), '_hurt': ('054_m_ashwolf_hurt', 1, 2)}),
]


def is_bg(c):  # magenta, its soft edge, and the pale pink star the generator stamps on it
    r, g, b = c[:3]
    return min(r, b) - g > 75 and abs(r - b) < 70 and max(r, b) > 120


def blobs(on, w, h):
    seen = bytearray(w * h); out = []
    for i in range(w * h):
        if on[i] and not seen[i]:
            seen[i] = 1; q = deque([i]); b = []
            while q:
                p = q.popleft(); b.append(p); x, y = p % w, p // w
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)):
                    a, c = x + dx, y + dy
                    if 0 <= a < w and 0 <= c < h and on[c * w + a] and not seen[c * w + a]:
                        seen[c * w + a] = 1; q.append(c * w + a)
            out.append(b)
    return out


def shrink(im, per):
    """RGBA cut-out -> art pixels: coverage decides the shape, the averaged colour snaps to the palette."""
    w, h = im.size; tw, th = max(1, round(w / per)), max(1, round(h / per))
    pre = Image.new('RGBA', im.size, (0, 0, 0, 0)); pre.paste(im, (0, 0), im)
    a = im.getchannel('A').resize((tw, th), Image.BOX); bands = [b.resize((tw, th), Image.BOX) for b in pre.split()[:3]]
    out = Image.new('RGBA', (tw, th), (0, 0, 0, 0)); o = out.load(); A = a.load(); B = [b.load() for b in bands]
    for y in range(th):
        for x in range(tw):
            if A[x, y] >= 118:
                o[x, y] = nearest(tuple(min(255, round(b[x, y] * 255 / A[x, y])) for b in B)) + (255,)
    # outline: silhouette edge goes to ink unless it is already dark
    src = out.copy().load()
    for y in range(th):
        for x in range(tw):
            if src[x, y][3] and any(not (0 <= x + dx < tw and 0 <= y + dy < th) or not src[x + dx, y + dy][3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                o[x, y] = INK + (255,)
    return out


def cells(path, n):
    im = Image.open(path).convert('RGB'); w, h = im.size; px = im.load()
    on = bytearray(w * h)
    for y in range(h):
        for x in range(w):
            on[y * w + x] = 0 if is_bg(px[x, y]) else 1
    bl = blobs(on, w, h); big = max(len(b) for b in bl)
    fr = [set() for _ in range(n)]
    for b in bl:  # whole pieces go to the cell that holds their centre, so a limb over the line is not cut
        if len(b) < max(40, big // 1500):
            continue
        cx = sum(p % w for p in b) / len(b); fr[min(n - 1, int(cx * n / w))].update(b)
    out = []
    for i, s in enumerate(fr):
        c = Image.new('RGBA', (w, h), (0, 0, 0, 0)); q = c.load()
        for p in s:
            q[p % w, p // w] = px[p % w, p // w] + (255,)
        out.append((c, i * w / n, w / n))
    return out


def main():
    mp = GAME + 'manifest.json'; man = json.load(open(mp, encoding='utf8'))
    only = sys.argv[1:]
    for key, cw, ch, per, parts in JOBS:
        if only and key not in only:
            continue
        for suf, (f, n, k) in parts.items():
            fs = cells(RAW + 'REQ-ART-' + f + '.png', n); p = per * k
            sheet = Image.new('RGBA', (cw * n, ch), (0, 0, 0, 0)); bbs = [c.getbbox() for c, _, _ in fs]
            foot = max(b[3] for b in bbs)
            for i, (c, x0, w0) in enumerate(fs):
                b = bbs[i]; art = shrink(c.crop(b), p)
                x = round(cw / 2 + ((b[0] + b[2]) / 2 - (x0 + w0 / 2)) / p - art.width / 2); up = round((foot - b[3]) / p); y = ch - 2 - (up if up > 4 else 0) - art.height  # small wobbles stand on the foot line; leaps stay up
                x = max(0, min(cw - art.width, x))
                if y < 0 or art.width > cw: print('  !! does not fit', key + suf, i, art.size)
                sheet.alpha_composite(art, (i * cw + x, max(0, y)))
            sheet.save(GAME + key + suf + '.png', optimize=True)
            man[key + suf] = {'file': key + suf + '.png', 'fw': cw, 'fh': ch, 'n': n}
            print(key + suf, [sheet.crop((i * cw, 0, (i + 1) * cw, ch)).getbbox() for i in range(n)])
    with open(mp, 'w', encoding='utf8', newline='\n') as fp:
        json.dump(man, fp, indent=1)


if __name__ == "__main__":
    main()
