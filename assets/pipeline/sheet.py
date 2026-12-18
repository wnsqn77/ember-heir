"""Assemble single-pose frames into one horizontal strip the game can load (ART_GUIDE.md section 5).

Every frame is put into a WxH cell with its feet on the same row and the same x, so the animation
does not jitter. Prints the manifest.json entry to paste (developers add it).

usage:
  python3 assets/pipeline/sheet.py OUT.png --cell 48x48 [--foot 2] [--fix --height 40] FRAME1.png FRAME2.png ...
  python3 assets/pipeline/sheet.py OUT.png --cell 48x48 --list frames.txt     (one path per line, in order)

--fix runs pixel_fix.py on each frame first (for raw AI images); --height/--block are passed through.
A frame may carry a manual nudge in its name: walk_03@+1,-2.png moves it 1px right, 2px up.
"""
import argparse, json, os, re, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pal import preview
import pixel_fix


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('out'); ap.add_argument('frames', nargs='*')
    ap.add_argument('--list'); ap.add_argument('--cell', required=True); ap.add_argument('--foot', type=int, default=2)
    ap.add_argument('--fix', action='store_true'); ap.add_argument('--height', type=int); ap.add_argument('--block', type=float)
    ap.add_argument('--outline', default='auto')
    a = ap.parse_args()
    files = list(a.frames)
    if a.list:
        files += [l.strip() for l in open(a.list) if l.strip() and not l.startswith('#')]
    if not files:
        raise SystemExit('no frames')
    cw, ch = (int(v) for v in a.cell.lower().split('x'))
    sheet = Image.new('RGBA', (cw * len(files), ch))
    for i, f in enumerate(files):
        m = re.search(r'@([+-]?\d+),([+-]?\d+)', os.path.basename(f))
        dx, dy = (int(m.group(1)), int(m.group(2))) if m else (0, 0)
        if a.fix:
            tmp = os.path.join(os.path.dirname(os.path.abspath(a.out)), f'.frame_{i}.png')
            im = pixel_fix.run(f, tmp, a.height, a.block, None, a.foot, a.outline)
            os.remove(tmp)
        else:
            im = Image.open(f).convert('RGBA')
        cell = pixel_fix.place(im, cw, ch, a.foot)
        sheet.paste(cell, (i * cw + dx, -dy), cell)
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    sheet.save(a.out)
    pv = os.path.splitext(a.out)[0] + '_preview.png'
    preview(sheet, 4).save(pv)
    key = os.path.splitext(os.path.basename(a.out))[0]
    print(json.dumps({key: {'file': key + '.png', 'fw': cw, 'fh': ch, 'n': len(files)}}, ensure_ascii=False))
    print('preview:', pv)


if __name__ == '__main__':
    main()
