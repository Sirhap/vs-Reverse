import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
try{
  const page=await browser.newPage();
  await page.goto(new URL("core/original-stock-sakura-j1.mjs",process.env.BVN_PREVIEW_URL).href);
  const r=await page.evaluate(async()=>{
    const {loadOriginalStockSakuraJ1}=await import("./original-stock-sakura-j1.mjs");
    const pack=await loadOriginalStockSakuraJ1();if(!pack)throw Error("no media");
    const m=await(await fetch("../assets/stock-sakura-j1/manifest.json")).json();
    const ctx=document.createElement("canvas").getContext("2d",{willReadFrequently:true});
    ctx.canvas.width=ctx.canvas.height=120;ctx.imageSmoothingEnabled=false;
    const cut=document.createElement("canvas").getContext("2d",{willReadFrequently:true});
    const draw=ctx.drawImage.bind(ctx);let image,rect;ctx.drawImage=(i,...args)=>{image=i;rect=args;draw(i,...args);};
    const active=[],shapes=new Set(),cues=[];
    for(const row of m.cells){
      const p={frame:row.frame,x:60,y:60,facing:1};
      if(!pack.draw(ctx,p)||JSON.stringify(rect)!==JSON.stringify([...row.src,...row.dest]))throw Error("registration");
      const a=ctx.getImageData(0,0,120,120).data;ctx.clearRect(0,0,120,120);pack.draw(ctx,{...p,facing:-1});
      const b=ctx.getImageData(0,0,120,120).data;
      let ink=0;for(let y=0;y<120;y++)for(let x=0;x<120;x++){
        const i=(y*120+x)*4,j=(y*120+119-x)*4;if(a[i+3])ink++;
        for(let k=0;k<4;k++)if(a[i+k]!==b[j+k])throw Error("mirror");
      }
      if(!ink)throw Error("empty art");ctx.clearRect(0,0,120,120);
      if(!shapes.has(row.shape)){
        cut.canvas.width=row.src[2];cut.canvas.height=row.src[3];cut.drawImage(image,...row.src,0,0,row.src[2],row.src[3]);
        const actual=await crypto.subtle.digest("SHA-256",cut.getImageData(0,0,cut.canvas.width,cut.canvas.height).data);
        if([...new Uint8Array(actual)].map(v=>v.toString(16).padStart(2,"0")).join("")!==row.rgba)throw Error("cut");
        shapes.add(row.shape);
      }
      if(pack.attack(p))active.push(p.frame);
      const sound=pack.swing(p.frame);if(sound){
        const ac=new OfflineAudioContext(1,sound.length,sound.sampleRate),src=ac.createBufferSource();
        src.buffer=sound;src.connect(ac.destination);src.start(0);const rendered=(await ac.startRendering()).getChannelData(0);
        cues.push([p.frame,rendered.length,rendered.some(x=>Math.abs(x)>0.01)]);
      }
    }
    const p={frame:162,x:0,y:0,facing:1},attack=pack.attack(p),left=pack.attack({...p,facing:-1}),body=pack.body(p);
    pack.dispose();return {shapes:[...shapes],active,cues,attack,left,body,closed:!pack.attack(p)&&!pack.swing(160)&&!pack.draw(ctx,p)};
  });
  assert.deepEqual(r.shapes,[110,112,114,116]);assert.deepEqual(r.active,[162,163]);assert.deepEqual(r.cues,[[160,8064,true]]);
  assert.equal(r.attack.left,-.1);assert.equal(r.attack.top,-33.25705413818359);assert.equal(r.attack.right,31.66238784790039);
  assert.equal(r.left.left,-r.attack.right);assert.equal(r.body.left,-11.35);assert(r.closed);
  for(const file of ["manifest.json","swing.wav","j1.png"]){
    const path="**/stock-sakura-j1/"+file;await page.route(path,route=>route.fulfill({status:200,body:"bad"}));
    assert(await page.evaluate(async()=>!(await (await import("./original-stock-sakura-j1.mjs")).loadOriginalStockSakuraJ1())));await page.unroute(path);
  }
  console.log(r);
}finally{await browser.close();}
