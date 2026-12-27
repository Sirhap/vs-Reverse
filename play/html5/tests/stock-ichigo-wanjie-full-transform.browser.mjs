import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage();await page.goto(new URL("index.html",url).href);
 const result=await page.evaluate(async()=>{
  const A=await import("./core/original-stock-ichigo-wanjie.mjs"),X=await import("./core/original-stock-ichigo-xuhua.mjs"),B=await import("./core/stock-ichigo-wanjie-full-transform.mjs"),J=await import("./core/stock-ichigo-wanjie-first-j.mjs");
  const [old,full,j1]=await Promise.all([A.loadOriginalIchigoWanjieFullTransform(),X.loadOriginalIchigoXuhuaMotion(),A.loadOriginalIchigoWanjieFirstJ()]),p=await B.loadOriginalBankaiFullTransform(full);
  if(!p||!old||!j1||p.face!==null)throw Error("wrong old face or source");
  const ctx=new OffscreenCanvas(720,480).getContext("2d",{willReadFrequently:true});let n=0,min=Infinity,privateCount=0,events=[];
  const base={id:"ichigo_wanjie",slot:"p1",alive:true,grounded:true,actorSymbol:1168,active:"move",actionState:0,pose:"idle",frame:1,x:350,y:300,facing:1,qi:300,vecX:0,vecY:0},input={attack:true,jump:true};
  for(const variant of [{id:"ichigo"},{actorSymbol:642},{inAir:true},{slot:"p2"},{pose:"walk"}])if(B.pollBankaiFullTransform(p,{...base,...variant},input))throw Error("false transform");
  if(B.pollBankaiFullTransform({...p},base,input)||B.pollBankaiFullTransform(p,base,{...input,down:true})||B.pollBankaiFullTransform(p,base,{...input,up:true}))throw Error("forged or nonexistent label");
  if(B.pollBankaiFullTransform(p,{...base,qi:299.999},input)?.state!==null)throw Error("insufficient qi");
  const first=J.enterIchigoWanjieFirstJ(base,{attack:true},{alive:true,grounded:true});
  if(B.pollBankaiFullTransform(p,{...base,...first,bankaiJ:first,active:"bankai-j"},input,{firstJPack:j1})?.state?.frame!==1060)throw Error("early actual J1 grant");
  for(const facing of [-1,1]){
   let s=B.pollBankaiFullTransform(p,{...base,facing},input).state;
   if(!s||s.qi!==0||s.frame!==1060)throw Error("source cost");
   while(s.pose!=="idle"){
    ctx.clearRect(0,0,720,480);if(!p.draw(ctx,s))throw Error("missing source frame");const px=ctx.getImageData(0,0,720,480).data;let ink=0;for(let i=3;i<px.length;i+=4)if(px[i])ink++;min=Math.min(min,ink);n++;
    if(s.actor===1168&&(old.bodyArea(s.frame,s.x,s.y,facing)||old.attackArea(s.frame,s.x,s.y,facing)))throw Error("false old BDMN");
    if(s.actor===2310&&(full.bodyArea(s.frame,s.x,s.y,facing)||full.attackArea(s.frame,s.x,s.y,facing)))throw Error("false opening BDMN");
    if(s.events.length)events.push([facing,s.actor,s.frame,...s.events.map(e=>[e.type,e.id??null,e.face??null,e.pcm?.length??null,e.ms??null])]);
    if(s.casterOnly){privateCount++;s=B.stepBankaiFullTransform(p,s,{animation:true,worldRan:false,constrainedX:999});if(s.x!==350)throw Error("private movement");}
    else{if(B.stepBankaiFullTransform(p,s,{animation:true,worldRan:false})!==s)throw Error("frozen world advanced");s=B.stepBankaiFullTransform(p,s,{animation:true});}
   }
   if(s.actor!==2310||s.outer!==5||s.frame!==1||s.actionState!==0||!s.allowBeHit)throw Error("wrong full handoff");
   events.push([facing,s.actor,s.frame,...s.events.map(e=>[e.type,e.id??null,e.face??null,e.pcm?.length??null,e.ms??null])]);
  }
  return {n,min,privateCount,events,pcm:p.sounds(990).map(v=>v.length)};
 });
 assert.equal(result.n,150);assert(result.min>0);assert.equal(result.privateCount,80);assert.deepEqual(result.pcm,[27445,31505]);
 assert.deepEqual(result.events.filter(r=>r[0]===1).map(r=>r.slice(1)),[[1168,1060,["request",null,null,null,null]],[1168,1063,["cut-in",null,null,null,null]],[2310,982,["handoff",null,null,null,null]],[2310,989,["shake",null,null,null,1000]],[2310,990,["voice",1028,null,27445,null],["voice",2213,null,31505,null]],[2310,1008,["resume",null,null,null,null]],[2310,1,["stand",null,null,null,null]]]);
 let refused=0;for(const path of ["stock-ichigo-wanjie-full-transform/manifest.json","stock-ichigo-wanjie-full-transform/actor.png","stock-ichigo-xuhua-motion/manifest.json","stock-ichigo-xuhua-motion/actor.png","stock-ichigo-xuhua-motion/sound-1028.wav","stock-ichigo-xuhua-motion/sound-2213.wav"])for(const corrupt of [false,true]){
  const route="**/"+path;await page.route(route,async o=>{if(!corrupt)return o.abort();const res=await o.fetch(),buf=Buffer.from(await res.body());buf[buf.length>>>1]^=1;await o.fulfill({response:res,body:buf});});
  assert(await page.evaluate(async()=>{const X=await import("./core/original-stock-ichigo-xuhua.mjs"),B=await import("./core/stock-ichigo-wanjie-full-transform.mjs");const full=await X.loadOriginalIchigoXuhuaMotion();return !await B.loadOriginalBankaiFullTransform(full);}));
  await page.unroute(route);refused++;
 }console.log(JSON.stringify({...result,refused}));
}finally{await browser.close();}
