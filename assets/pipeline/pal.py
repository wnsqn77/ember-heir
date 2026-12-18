"""Shared helpers: the game's 32-colour palette and the same Lab nearest-colour match the game uses
(src/02b_assets.js palNearest), plus small pixel utilities. Pillow only."""
from PIL import Image

PALETTE = ['#0d0a14', '#1e1830', '#342a48', '#4e4264', '#6e6284', '#9a90aa', '#d4cede', '#fffaf0',
           '#2a1a18', '#4a2e22', '#6e4630', '#94663e', '#bf9058', '#e6c48e',
           '#5a1424', '#8e2230', '#c63a34', '#ef6a3a', '#ffa630', '#ffe070',
           '#1c3024', '#30502e', '#52783a', '#8cae52',
           '#121c38', '#1e3458', '#2e5284', '#4a7eb6', '#82b6e2', '#c4e8ff',
           '#3a2a5a', '#8a6aa0']
INK = (13, 10, 20)
# ramps, dark -> light (ART_GUIDE.md section 3)
RAMPS = {'ink': PALETTE[0:8], 'brown': PALETTE[8:14], 'fire': PALETTE[14:20], 'green': PALETTE[20:24],
         'ice': PALETTE[24:30], 'violet': PALETTE[30:32]}


def hex_rgb(h):
    return (int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16))


PAL_RGB = [hex_rgb(h) for h in PALETTE]


def rgb_lab(r, g, b):
    def f(v):
        v /= 255
        return ((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92
    R, G, B = f(r), f(g), f(b)
    x = (R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.9505
    y = R * 0.2126 + G * 0.7152 + B * 0.0722
    z = (R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.089
    h = lambda t: t ** (1 / 3) if t > 0.008856 else 7.787 * t + 16 / 116
    return (116 * h(y) - 16, 500 * (h(x) - h(y)), 200 * (h(y) - h(z)))


PAL_LAB = [rgb_lab(*c) for c in PAL_RGB]
_memo = {}


def de(a, b):
    return ((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2) ** 0.5


def nearest(rgb, pal_rgb=PAL_RGB, pal_lab=PAL_LAB):
    """Same rule as the game: smallest Lab distance."""
    key = (rgb, id(pal_rgb))
    if key in _memo:
        return _memo[key]
    L = rgb_lab(*rgb)
    best = min(range(len(pal_rgb)), key=lambda i: de(L, pal_lab[i]))
    _memo[key] = pal_rgb[best]
    return pal_rgb[best]


def quantize(im, alpha_cut=128):
    """RGBA image -> every opaque pixel snapped to the 32 colours, alpha 0 or 255."""
    im = im.convert('RGBA')
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a < alpha_cut:
                px[x, y] = (0, 0, 0, 0)
            else:
                px[x, y] = nearest((r, g, b)) + (255,)
    return im


def preview(im, scale=4, bg=(36, 34, 44, 255)):
    """Nearest-neighbour enlargement on a flat dark background, for review images."""
    out = Image.new('RGBA', im.size, bg)
    out.alpha_composite(im.convert('RGBA'))
    return out.resize((im.width * scale, im.height * scale), Image.NEAREST)
