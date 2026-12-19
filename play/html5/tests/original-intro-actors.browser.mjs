import assert from "node:assert/strict";
import {createRequire} from "node:module";

const {chromium}=createRequire(import.meta.url)("playwright");
const target=new URL(process.env.BVN_PREVIEW_URL);
assert(target.protocol==="http:"&&target.hostname==="127.0.0.1"&&target.pathname==="/html5/");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--no-sandbox"]});
try {
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  const module=new URL("core/original-intro-actors.mjs",target).href;
  await page.goto(module);
  const load=()=>page.evaluate(async url=>{
    const m=await import(url);
    const pack=await m.loadOriginalIntroActors();
    if(!pack)return null;
    const rows={};
    const ctx=document.createElement("canvas").getContext("2d",{willReadFrequently:true});
    ctx.canvas.width=240;ctx.canvas.height=160;
    for(const [id,start] of [["ichigo",861],["naruto",1118]]){
      const im=pack.images[id], painted=[];
      for(let f=start;f<start+61;f++){
        const r=m.findOriginalIntroActorRow(pack,id,f);
        if(!r)throw new Error("missing opening cel");
        ctx.setTransform(Math.sign(id==="ichigo"?1:-1),0,0,1,120,128);
        ctx.clearRect(-120,-128,240,160);
        ctx.drawImage(im,r.sx,r.sy,r.sw,r.sh,r.x,r.y,r.width,r.height);
        const px=ctx.getImageData(0,0,240,160).data;
        let visible=0;
        for(let i=3;i<px.length;i+=4)if(px[i])visible++;
        painted.push(visible);
      }
      rows[id]={painted,noIdle:m.findOriginalIntroActorRow(pack,id,start+61)===null,
        noBefore:m.findOriginalIntroActorRow(pack,id,start-1)===null};
    }
    const verified=m.isVerifiedOriginalIntroActors(pack), forged=m.isVerifiedOriginalIntroActors({...pack});
    pack.dispose();
    return {rows,verified,forged,disposed:!m.isVerifiedOriginalIntroActors(pack)};
  },module);
  const r=await load();
  assert(r?.verified&&r.disposed&&!r.forged);
  for(const v of Object.values(r.rows)){
    assert(v.noIdle&&v.noBefore);
    assert.equal(v.painted.length,61);
    assert(v.painted.every(n=>n>0));
    assert.equal(v.painted[0],v.painted[1]);
    assert(new Set(v.painted).size>10);
  }
  await page.route("**/intro-actors/naruto.png",async route=>{
    const response=await route.fetch();
    const bytes=await response.body();
    bytes[80]^=1;
    await route.fulfill({response,body:bytes});
  });
  assert.equal(await load(),null);
  console.log("Chromium: 122 source opening cels drawn, idle boundaries and atlas tamper rejection verified");
} finally {
  await browser.close();
}
