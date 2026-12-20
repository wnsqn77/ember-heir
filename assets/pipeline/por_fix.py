# REQ-ART-012 dialog portraits: magenta -> flat backdrop, bottom-right watermark blobs removed, crop to 108:122, box-reduce to 108x122.
# usage (repo root): python3 assets/pipeline/por_fix.py
import sys
from PIL import Image
from collections import deque
SRC='assets/design/raw/gemini/REQ-ART-012_por_%s.png'; DST='assets/game/por_%s.png'
BG={'elda':(78,42,48),'bram':(52,42,72),'sirin':(42,52,86),'igni':(60,26,30)}  # flat backdrop per character (palette-ish, quantised at runtime)
def mag(c): return c[3]<128 or (c[0]>200 and c[2]>200 and c[1]<80)
for n,bg in BG.items():
    im=Image.open(SRC%n).convert('RGBA'); W,H=im.size; p=im.load()
    seen=[[0]*H for _ in range(W)]
    # watermark: small non-magenta blobs in the bottom-right corner box become background
    x0,y0=int(W*0.86),int(H*0.86)
    for sx in range(x0,W):
        for sy in range(y0,H):
            if seen[sx][sy] or mag(p[sx,sy]): continue
            comp=[];q=deque([(sx,sy)]);seen[sx][sy]=1;big=False
            while q:
                x,y=q.popleft();comp.append((x,y))
                if x<x0-20 or y<y0-20 or len(comp)>4000: big=True
                for dx,dy in((1,0),(-1,0),(0,1),(0,-1)):
                    nx,ny=x+dx,y+dy
                    if 0<=nx<W and 0<=ny<H and not seen[nx][ny] and not mag(p[nx,ny]): seen[nx][ny]=1;q.append((nx,ny))
            if not big:
                for x,y in comp: p[x,y]=(255,0,255,255)
            print(n,'blob',len(comp),'kept' if big else 'removed')
    out=Image.new('RGB',(W,H),bg); op=out.load()
    for y in range(H):
        for x in range(W):
            c=p[x,y]
            if not mag(c): op[x,y]=c[:3]
    th=round(W*122/108); top=max(0,(H-th)//3); out=out.crop((0,top,W,top+th))
    out=out.resize((108,122),Image.BOX); out.save(DST%n); print(n,'->',DST%n)
