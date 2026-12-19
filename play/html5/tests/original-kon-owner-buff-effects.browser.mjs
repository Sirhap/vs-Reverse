// Independent stock-media admission and canvas pixels, not live O/gameplay.
import assert from "node:assert/strict";
import {createRequire} from "node:module";

const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(url.protocol==="http:"&&url.hostname==="127.0.0.1"&&url.pathname==="/html5/"&&!url.username&&!url.password);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--no-sandbox"]});
try{
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  await page.goto(url.href);
  const measure=()=>page.evaluate(async()=>{
    const m=await import("./core/original-kon-owner-buff-effects.mjs");
    const pack=await m.loadOriginalKonOwnerBuffEffects();
    const verified=m.isVerifiedOriginalKonOwnerBuffEffects(pack);
    if(!verified)return {state:pack.state,verified};
    const frame=(kind,age,finished=false)=>m.readOriginalKonOwnerBuffEffectFrame(pack,kind,age,{buffFinished:finished});
    const rows=(kind,ages)=>ages.map(age=>{const r=frame(kind,age);return r&&[r.frame,r.cell.shapeId];});
    function render(kind,age,{finished=false,x=400,y=320,facing=1,blend=null}={}){
      const ctx=new OffscreenCanvas(800,600).getContext("2d",{willReadFrequently:true});
      ctx.fillStyle="#20262a";ctx.fillRect(0,0,800,600);
      const r=frame(kind,age,finished);
      if(r){
        const f=r.cell;
        ctx.globalCompositeOperation=blend??"lighter";
        ctx.imageSmoothingEnabled=r.smoothing;
        ctx.translate(x,y);
        ctx.scale(r.facing==="right"?1:facing,1);
        ctx.drawImage(r.image,f.sx,f.sy,f.sw,f.sh,f.x,f.y,f.sw,f.sh);
      }
      return ctx.getImageData(0,0,800,600).data;
    }
    function diff(a,b){
      let count=0,x0=800,y0=600,x1=-1,y1=-1;
      for(let i=0;i<a.length;i+=4){
        if(a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2]&&a[i+3]===b[i+3])continue;
        const pixel=i/4,x=pixel%800,y=Math.floor(pixel/800);
        x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);count++;
      }
      return {count,x0,y0,x1,y1};
    }
    const blank=render("sustain",7,{finished:true}),grant=render("grant",0),sustain=render("sustain",1);
    return {state:pack.state,verified,forged:m.isVerifiedOriginalKonOwnerBuffEffects({...pack}),
      atlas:[pack.images.grant.width,pack.images.grant.height,pack.images.sustain.width,pack.images.sustain.height],
      grant:rows("grant",[0,1,2,3,14,15,16]),sustain:rows("sustain",[0,1,2,3,5,6,7,13,151]),
      receipts:[frame("grant",0).anchor,frame("grant",0).facing,frame("sustain",0).anchor,frame("sustain",0).facing],
      grantPixels:diff(grant,blank),sustainPixels:diff(sustain,blank),
      held:diff(grant,render("grant",1)).count,looped:diff(sustain,render("sustain",7)).count,
      finished:diff(blank,render("grant",16)).count,
      liveAfterArbitraryAge:diff(sustain,render("sustain",151)).count,
      grantIgnoresBuffFinish:diff(grant,render("grant",0,{finished:true})).count,
      ownerMoved:diff(render("sustain",1,{x:435,y:311}),blank),
      mirror:diff(render("sustain",1,{facing:-1}),blank),
      blendDistinction:diff(grant,render("grant",0,{blend:"source-over"})).count};
  });
  const result=await measure();
  assert.equal(result.verified,true);assert.equal(result.forged,false);
  assert.deepEqual(result.atlas,[420,298,136,42]);
  assert.deepEqual(result.grant,[[1,143],[1,143],[2,143],[3,145],[14,155],[15,157],null]);
  assert.deepEqual(result.sustain,[[1,133],[1,133],[2,133],[3,135],[5,137],[6,137],[1,133],[1,133],[1,133]]);
  assert.deepEqual(result.receipts,["owner-position-at-grant","right","owner-live-position","owner-facing-at-grant"]);
  assert(result.grantPixels.count>0&&result.sustainPixels.count>0&&result.blendDistinction>0);
  assert.deepEqual([result.held,result.looped,result.finished,result.liveAfterArbitraryAge,result.grantIgnoresBuffFinish],[0,0,0,0,0]);
  const s=result.sustainPixels,m=result.mirror,o=result.ownerMoved;
  assert.deepEqual([o.count,o.x0-s.x0,o.y0-s.y0,o.x1-s.x1,o.y1-s.y1],[s.count,35,-9,35,-9]);
  // At a half-pixel source edge Chromium nearest can round the reflected
  // shape one pixel right and quantize one additive sample differently.
  assert.deepEqual([m.y0,m.y1,m.x1-m.x0],[s.y0,s.y1,s.x1-s.x0]);
  assert(Math.abs(m.x0+s.x1-799)<=1 && Math.abs(m.x1+s.x0-799)<=1);
  assert(Math.abs(m.count-s.count)<=1);
  const unavailable={state:"unavailable",verified:false};
  const atlas="**/kon-owner-buff/sustain.png",manifest="**/kon-owner-buff/manifest.json";
  await page.route(atlas,async route=>{
    const response=await route.fetch(),body=await response.body();
    body[body.length-1]^=1;await route.fulfill({response,body});
  });
  assert.deepEqual(await measure(),unavailable);await page.unroute(atlas);
  await page.route(manifest,async route=>{
    const response=await route.fetch();await route.fulfill({response,body:(await response.body()).toString()+" "});
  });
  assert.deepEqual(await measure(),unavailable);await page.unroute(manifest);
  await page.route(atlas,route=>route.fulfill({status:404,body:"missing"}));
  assert.deepEqual(await measure(),unavailable);
  console.log(JSON.stringify({result,rejected:["altered-atlas","altered-manifest","missing-atlas"]}));
}finally{await browser.close();}
