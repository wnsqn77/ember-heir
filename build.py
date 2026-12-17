import glob,os
src=''.join(open(f).read()+'\n' for f in sorted(glob.glob('src/*.js')))
t=open('template.html').read()
out=t.replace('/*__GAME__*/','{\n'+src+'\n}')
os.makedirs('dist',exist_ok=True)
open('dist/index.html','w').write(out)
print(len(out))
