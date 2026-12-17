const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const R = '/home/user/ember-heir/';
  const man = fs.readFileSync(R + 'assets/game/manifest.json', 'utf8');
  const js = ['01_engine', '02b_assets', '03_stage'].map(f => fs.readFileSync(R + 'src/' + f + '.js', 'utf8')).join('\n');
  const html = `<!DOCTYPE html><body style="margin:0;background:#000"><canvas id=cv width=640 height=480></canvas><script>const ASSET_MAN=${man};
  ${js}
  loadAssets().then(()=>{ ctx.imageSmoothingEnabled=false; const ths=Object.keys(TS_SPEC); const out=document.createElement('canvas'); out.width=640; out.height=ths.length*110; const o=out.getContext('2d'); o.imageSmoothingEnabled=false;
   ths.forEach((th,i)=>{ const y=i*110; o.fillStyle='#334'; o.fillRect(0,y,640,110); o.fillStyle='#fff'; o.fillText(th,4,y+12);
    for(let x=0;x<10;x++){ const m=(x==0?3:x==9?5:1); o.drawImage(groundTile(th,m,x),x*32,y+20-16,32,48); o.drawImage(groundTile(th,(x==0?2:x==9?4:0)|(0),x+3),x*32,y+52-16,32,48); o.drawImage(groundTile(th,(x==0?10:x==9?12:8),x,2),x*32,y+84-16,32,48);} 
    for(let x=12;x<16;x++) o.drawImage(platTile(th),x*32,y+40,32,32);
   });
   window.DONE=out.toDataURL(); });
  </script>`;
  fs.writeFileSync(R + 'dist/tiletest.html', html);
  const b = await chromium.launch(); const p = await b.newPage(); p.on('console', m => console.log('C:', m.text())); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8123/tiletest.html'); await p.waitForFunction(() => window.DONE, null, { timeout: 15000 });
  const d = await p.evaluate(() => window.DONE); fs.writeFileSync(process.argv[2] || 'tiles.png', Buffer.from(d.split(',')[1], 'base64'));
  await b.close(); fs.unlinkSync(R + 'dist/tiletest.html');
})();
