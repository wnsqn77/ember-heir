"""REQ-ART-133, 134, 153~155 (Gemini): dialog faces -> por_<name> 108x122 and face_<name> 52x52, drawn like por_greta. Cuts and scales only.
Every head: crown to chin 44 of the 52 dots, eyes on row 27 (28~31 under a tall hood or horns), the star mark (right bottom) outside the cut.   usage (repo root): python3 assets/pipeline/last_faces.py [outdir]"""
import json, os, sys
from PIL import Image
RAW, GAME = 'assets/design/raw/gemini/REQ-ART-', 'assets/game/'
OUT = sys.argv[1] + '/' if len(sys.argv) > 1 else GAME
STAR = (735, 965)  # everything right of and below this belongs to the mark
# picture, key: crown y, eyes y, chin y, middle x of the head, in raw dots
HEAD = {
    ('153_por_bern', 'bern'): (171, 412, 595, 460), ('153_por_bori', 'boriyoung'): (214, 472, 672, 478), ('153_por_hans', 'hans'): (233, 460, 665, 466),
    ('153_por_mina', 'mina'): (164, 424, 598, 455), ('153_por_orin', 'orin'): (174, 450, 660, 460), ('153_por_tom', 'tom'): (200, 448, 650, 476),
    ('154_por_arten', 'arten'): (190, 464, 700, 455), ('154_por_barka', 'barka'): (133, 414, 690, 440), ('154_por_bella', 'bella'): (148, 419, 626, 470), ('154_por_berk', 'berk'): (210, 455, 674, 455),
    ('154_por_heila', 'heila'): (152, 433, 657, 440), ('154_por_hild', 'hild'): (181, 431, 645, 440), ('154_por_refugee', 'refugee'): (178, 507, 700, 436), ('154_por_vaylen', 'vaylen'): (160, 445, 676, 455), ('154_por_yuna', 'yuna'): (150, 460, 674, 447),
    ('155_por_father', 'kfather'): (157, 450, 690, 452), ('155_por_mother', 'kmother'): (145, 455, 676, 445), ('155_por_noah', 'noah'): (133, 483, 681, 457), ('155_por_singer', 'sirinyoung'): (140, 455, 648, 462), ('155_por_ignar', 'ignar'): (140, 486, 700, 450),
    ('133_por_morkan', 'morkan'): (88, 462, 767, 420), ('134_por_midwife', 'midwife'): (133, 433, 700, 470),
}
if __name__ == '__main__':
    man = {}
    for (raw, key), (top, eye, chin, cx) in HEAD.items():
        im = Image.open(RAW + raw + '.png').convert('RGB'); s = round((chin - top) * 52 / 44)
        y = max(0, min(eye - round(27 * s / 52), top - round(2 * s / 52))); x = min(max(0, cx - s // 2), im.width - s); assert (y + s <= STAR[1] or x + s <= STAR[0]), key
        im.crop((x, y, x + s, y + s)).resize((52, 52), Image.BOX).convert('RGBA').save(f'{OUT}face_{key}.png'); print(key, s, 'eyes at', round((eye - y) * 52 / s, 1), 'crown', round((top - y) * 52 / s, 1))
        w, h = 760, 858; px, py = min(max(0, cx - w // 2), im.width - w), min(max(0, top - 70), STAR[1] - h)
        im.crop((px, py, px + w, py + h)).resize((108, 122), Image.BOX).convert('RGBA').save(f'{OUT}por_{key}.png')
        man[f'por_{key}'] = {'file': f'por_{key}.png', 'fw': 108, 'fh': 122, 'n': 1}; man[f'face_{key}'] = {'file': f'face_{key}.png', 'fw': 52, 'fh': 52, 'n': 1}
    if os.path.abspath(OUT) == os.path.abspath(GAME): mp = GAME + 'manifest.json'; m = json.load(open(mp, encoding='utf8')); m.update(man); json.dump(m, open(mp, 'w', encoding='utf8', newline='\n'), indent=1)
