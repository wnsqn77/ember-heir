"""Dialog faces (52x52, drawn at 2x) cut from the big Gemini portraits so the whole head fits: python3 tools/make_faces.py
Also makes the 108x122 illustration. When a portrait is replaced adjust its box: x, y, size in raw pixels."""
import json
from PIL import Image
BOX = {'elda': (170, 70, 580), 'bram': (170, 60, 640), 'sirin': (160, 100, 600)}  # REQ-ART-053 v2: painted backdrops, no key colour
M = 'assets/game/manifest.json'
man = json.load(open(M, encoding='utf8'))
for k, (x, y, s) in BOX.items():
    im = Image.open(f'assets/design/raw/gemini/REQ-ART-053_por_{k}_v2.png').convert('RGB')
    im.crop((0, 0, im.width, round(im.width * 122 / 108))).resize((108, 122), Image.BOX).convert('RGBA').save(f'assets/game/por_{k}.png')
    im.crop((x, y, x + s, y + s)).resize((52, 52), Image.BOX).convert('RGBA').save(f'assets/game/face_{k}.png')
    man[f'face_{k}'] = {'file': f'face_{k}.png', 'fw': 52, 'fh': 52, 'n': 1}
json.dump(man, open(M, 'w', encoding='utf8', newline='\n'), indent=1)
