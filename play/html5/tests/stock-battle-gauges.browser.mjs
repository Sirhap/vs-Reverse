import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const target=new URL(process.env.BVN_PREVIEW_URL);
assert(target.protocol==="http:"&&target.hostname==="127.0.0.1"&&target.pathname==="/html5/");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:["--no-sandbox"]});
try{
  const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});
  const module=id=>new URL("core/"+id+".mjs",target).href;
  const cols=["original-battle-hud","original-battle-gauge-companion","stock-battle-gauges"].map(module);
  await p.goto(cols[2]);
  const r=await p.evaluate(async ([u,v,w])=>{
    const [h,c,s]=await Promise.all([import(u),import(v),import(w)]);
    const base=await h.loadOriginalBattleHud({expectedManifestSha256:h.ORIGINAL_BATTLE_HUD_MANIFEST_SHA256});
    const companion=await c.loadOriginalBattleGaugeCompanion();
    const o={assists:["kon","garra"],comicTypes:[0,1]};
    const g=s.createStockBattleGauges(base,companion,o);
    if(!g)throw new Error("authentic gauge packs not admitted");
    const canvas=new OffscreenCanvas(800,600),ctx=canvas.getContext("2d",{willReadFrequently:true});
    const samples=(energy,qi,fzqi,energyOverLoad=false)=>({energy,energyMax:100,qi,fzqi,energyOverLoad});
    const advance=(tick,animation,a,b)=>g.update({tick,animation,seats:[a,b]});
    const paint=()=>{
      ctx.clearRect(0,0,800,600);
      g.drawQi(ctx);g.drawEnergy(ctx);
      return ctx.getImageData(0,0,800,600);
    };
    const delta=(a,b,x,y,w,h)=>{
      let n=0;
      for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++){
        const i=(yy*800+xx)*4;
        if(a.data[i]!==b.data[i]||a.data[i+1]!==b.data[i+1]||a.data[i+2]!==b.data[i+2]||a.data[i+3]!==b.data[i+3])n++;
      }
      return n;
    };
    const full=samples(100,0,100), half=samples(100,0,50), low=samples(20,300,50), overload=samples(20,300,50,true);
    if(!advance(0,0,full,full))throw new Error("initial sample");
    const first=paint();
    if(!advance(1,0,half,full))throw new Error("assist sample");
    const second=paint();
    if(!advance(2,0,low,full))throw new Error("low sample");
    const third=paint();
    if(!advance(3,1,overload,full))throw new Error("overload sample");
    const fourth=paint();
    for(let t=4;t<=19;t++) if(!advance(t,t-2,overload,full))throw new Error("consecutive sample");
    const last=paint();
    const overshoot=advance(20,18,samples(101.9,0,100),full);
    const invalid=advance(21,19,samples(102,0,100),full);
    const skip=advance(22,19,full,full);
    const fake=s.createStockBattleGauges({...base},companion,o);
    companion.dispose();base.dispose();
    return {firstToSecond:delta(first,second,20,520,70,62),qi:delta(second,last,80,540,200,42),
      energy:delta(third,fourth,190,45,190,25),ready:delta(fourth,last,705,525,60,30),
      rightUnchanged:delta(first,second,700,520,75,65),overshoot,invalid,skip,fake,
      disposed:!c.isVerifiedOriginalBattleGaugeCompanion(companion)&&!g.drawQi(ctx)&&!g.drawEnergy(ctx)};
  },cols);
  assert(r.firstToSecond>300&&r.qi>500&&r.energy>100&&r.ready>20);
  assert.equal(r.rightUnchanged,0);assert(r.overshoot);assert.equal(r.invalid,false);
  assert(!r.skip&&!r.fake&&r.disposed);
  await p.route("**/battle-gauge-companion/assist-face-garra.png",async route=>{
    const response=await route.fetch(), body=await response.body();
    body[100]^=1;
    await route.fulfill({response,body});
  });
  assert.equal(await p.evaluate(async u=>(await import(u)).loadOriginalBattleGaugeCompanion(),cols[1]),null);
  console.log("Verified original energy alert, three Qi segments, independent assist gauge and ready loop",r);
}finally{await b.close();}
