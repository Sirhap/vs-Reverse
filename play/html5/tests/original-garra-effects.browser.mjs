// Signed stock #679/#776 assets and independent Canvas draw proof, no gameplay.
import assert from "node:assert/strict";
import {createRequire} from "node:module";

const {chromium}=createRequire(import.meta.url)("playwright");
const refer=new URL(process.env.BVN_PREVIEW_URL);
assert(refer.protocol==="http:"&&refer.hostname==="127.0.0.1"&&refer.pathname==="/html5/"&&
  !refer.username&&!refer.password);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--no-sandbox"]});
try{
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  await page.goto(refer.href);
  const observe=()=>page.evaluate(async()=>{
    const m=await import("./core/original-garra-effects.mjs");
    const pack=await m.loadOriginalGarraEffects(),verified=m.isVerifiedOriginalGarraEffects(pack);
    if(!verified)return {state:pack.state,verified};
    const at=(kind,age)=>m.readOriginalGarraEffectFrame(pack,kind,age);
    const row=(key,ages)=>ages.map(age=>{
      const r=at(key,age);
      return r&&[r.frame,r.cell?.shapeId??null,r.cell?.x??null,r.cell?.y??null];
    });
    const say=(key,age,rotation=0,blend=null,dx=0,dy=0)=>{
      const ctx=new OffscreenCanvas(800,600).getContext("2d",{willReadFrequently:true});
      ctx.fillStyle="#20262a";ctx.fillRect(0,0,800,600);
      const r=at(key,age);
      if(r?.cell){
        const c=r.cell;
        ctx.globalCompositeOperation=blend??(r.blendMode==="add"?"lighter":"source-over");
        ctx.imageSmoothingEnabled=r.smoothing;
        ctx.translate(400+dx,300+dy);
        ctx.rotate(r.rotation?rotation*Math.PI/180:0);
        ctx.drawImage(r.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);
      }
      return ctx.getImageData(0,0,800,600).data;
    };
    const diff=(a,b)=>{
      let count=0,x0=800,y0=600,x1=-1,y1=-1;
      for(let i=0;i<a.length;i+=4){
        if(a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2]&&a[i+3]===b[i+3])continue;
        const pixel=i/4,x=pixel%800,y=(pixel/800)|0;
        count++;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);
      }
      return {count,x0,y0,x1,y1};
    };
    const blank=say("hit-type5",16),h0=say("hit-type5",0),p0=say("naruto-portal",0);
    const result={
      state:pack.state,verified,forgery:m.isVerifiedOriginalGarraEffects({...pack}),
      hit:row("hit-type5",[0,1,2,3,4,15,16]),portal:row("naruto-portal",[0,1,2,3,10,11]),
      hitPixels:diff(h0,blank),rotated:diff(say("hit-type5",0,90),blank),
      rotatedChanged:diff(h0,say("hit-type5",0,90)).count,
      hitFirstRepeat:diff(h0,say("hit-type5",1)).count,
      secondHitCel:diff(h0,say("hit-type5",2)).count,
      additiveMatters:diff(h0,say("hit-type5",0,0,"source-over")).count,
      portalPixels:diff(p0,blank),portalMoved:diff(say("naruto-portal",0,77,null,30,-9),blank),
      portalUnaffectedByRotation:diff(p0,say("naruto-portal",0,77)).count,
    };
    pack.dispose();
    return {...result,disposed:!m.isVerifiedOriginalGarraEffects(pack)&&at("hit-type5",0)===null};
  });
  const result=await observe();
  assert.equal(result.verified,true);
  assert.equal(result.forgery,false);
  assert.equal(result.disposed,true);
  assert.deepEqual(result.hit,[[1,636,-100.25,-99.85],[1,636,-100.25,-99.85],[2,636,-127.25,-126.85],
    [3,638,-127.25,-126.85],[4,638,-127.25,-126.85],[15,650,-127.25,-126.85],null]);
  assert.deepEqual(result.portal,[[1,767,-40,-62.7],[1,767,-40,-62.7],[2,767,-40,-62.7],
    [3,769,-40,-62.7],[10,775,-40,-62.7],null]);
  assert(result.hitPixels.count>0&&result.portalPixels.count>0&&result.additiveMatters>0&&result.secondHitCel>0&&result.rotatedChanged>0);
  assert.equal(result.hitFirstRepeat,0);
  assert.equal(result.portalUnaffectedByRotation,0);
  const p0=result.portalPixels,p1=result.portalMoved;
  assert.deepEqual([p1.count,p1.x0-p0.x0,p1.y0-p0.y0,p1.x1-p0.x1,p1.y1-p0.y1],[p0.count,30,-9,30,-9]);
  const r0=result.hitPixels,r1=result.rotated;
  for(const [a,b] of [[r1.x0+r0.y1,699],[r1.x1+r0.y0,699],[r1.y0-r0.x0,-100],[r1.y1-r0.x1,-100]])
    assert(Math.abs(a-b)<=1,"90-degree pixel bounds must rotate around unchanged contact center");
  const tamper="**/garra-effects/hit-type5.png";
  await page.route(tamper,async route=>{
    const response=await route.fetch(),binary=await response.body();
    binary[binary.length-1]^=1;await route.fulfill({response,body:binary});
  });
  assert.deepEqual(await observe(),{state:"unavailable",verified:false});
  await page.unroute(tamper);
  await page.route("**/garra-effects/naruto-portal.png",route=>route.fulfill({status:404,body:"missing"}));
  assert.deepEqual(await observe(),{state:"unavailable",verified:false});
  console.log(JSON.stringify({result,rejected:["altered-type5","missing-portal"]}));
}finally{await browser.close();}
