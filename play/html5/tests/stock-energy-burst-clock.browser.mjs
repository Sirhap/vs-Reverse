import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.route("**/burst-clock",r=>r.fulfill({contentType:"text/html",body:"<main>Clock</main>"}));await p.goto(new URL("burst-clock",url).href);
 const proof=await p.evaluate(async()=>{
  const api=await import("./core/stock-energy-burst.mjs"),src=await import("./core/original-stock-energy-burst.mjs"),pack=await src.loadOriginalStockEnergyBurst();
  const runs=[];
  for(const facing of [-1,1]){
   const a={alive:true,actionState:21,comicType:0,energy:facing===-1?50:100,qi:125,x:396,y:492,facing},held={assist:true};
   let s=api.startStockEnergyBurst(pack,a,held,[{id:"k1",power:40}]);
   if(s.paidQi!==25||s.paidEnergy!==0||s.overload!==(facing===-1)||s.energyCooldown!==24||s.playSound!==12||!s.hurtResume)throw Error("pay/start");
   if(api.stepStockEnergyBurst(pack,{...s})!==null||api.stepStockEnergyBurst(pack,s,{manualPause:true})!==s)throw Error("counterfeit/pause");
   const sounds=[s.playSound],hits=[],idle=[];let live=0,steel=0;
   for(let wall=1;wall<=42;wall++){
    s=api.stepStockEnergyBurst(pack,s,{effectAnimation:wall%2===0,fighterAnimation:true});
    if(s.hold!==42-wall||s.hitFrames!==10||s.steelFrames!==60||s.hurtResume||api.readStockEnergyBurstHit(pack,s))throw Error("live fighter ran in paused world");
    if(s.playSound)sounds.push(s.playSound);
   }
   if(s.fx!==911||s.fxAge!==0)throw Error("second pulse");
   for(let wall=1;wall<=120;wall++){
    const anim=wall%2===0;s=api.stepStockEnergyBurst(pack,s,{effectAnimation:anim,fighterAnimation:anim});if(!anim)continue;
    live++;if(s.steelFrames>0)steel++;if(s.idleNow)idle.push(live);
    const h=api.readStockEnergyBurstHit(pack,s);if(h){if(h.power!==50||h.hitType!==5||h.hurtType!==1||h.hitx!==15*facing||h.hity!==0||h.hurtTime!==300)throw Error("native hit");hits.push(live);}
   }
   runs.push({hits,idle,steel,sounds,area:s.area});
  }
  pack.dispose();if(api.stepStockEnergyBurst(pack,{})!==null)throw Error("dispose");return runs;
 });
 for(const r of proof)assert.deepEqual(r,{hits:[3,4,5,6,7,8,9],idle:[2],steel:59,sounds:[12,24],area:{x:296,y:292,width:200,height:210}});
 console.log(JSON.stringify({directions:2,...proof[0]}));
}finally{await b.close();}
