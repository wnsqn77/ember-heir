"""Dialog faces (52x52, drawn at 2x) cut from the big Gemini portraits so the whole head fits: python3 tools/make_faces.py
When a portrait is replaced (REQ-ART-053) adjust its box: x, y, size in raw pixels."""
import json
import numpy as np
from PIL import Image
BOX = {'elda': (176, 172, 580), 'bram': (170, 108, 590), 'sirin': (190, 80, 620)}
M = 'assets/game/manifest.json'
man = json.load(open(M, encoding='utf8'))
for k, (x, y, s) in BOX.items():
    im = Image.open(f'assets/design/raw/gemini/REQ-ART-012_por_{k}.png').convert('RGB').crop((x, y, x + s, y + s))
    a = np.asarray(im).astype(float)
    key = (a[..., 0] - a[..., 1] > 90) & (a[..., 2] - a[..., 1] > 90)  # magenta backdrop and its fringe
    rgba = np.dstack([a * ~key[..., None], ~key * 255.0]).astype('uint8')
    # premultiplied average, then a hard edge over the portrait's own backdrop colour
    small = np.asarray(Image.fromarray(rgba, 'RGBA').convert('RGBa').resize((52, 52), Image.BOX).convert('RGBA'))
    bg = Image.open(f'assets/game/por_{k}.png').convert('RGB').getpixel((3, 3))
    out = np.where(small[..., 3:] >= 128, small[..., :3], np.array(bg, 'uint8'))
    Image.fromarray(out.astype('uint8')).convert('RGBA').save(f'assets/game/face_{k}.png')
    man[f'face_{k}'] = {'file': f'face_{k}.png', 'fw': 52, 'fh': 52, 'n': 1}
json.dump(man, open(M, 'w', encoding='utf8', newline='\n'), indent=1)
