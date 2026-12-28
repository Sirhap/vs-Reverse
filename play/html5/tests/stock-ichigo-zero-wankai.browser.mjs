import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL),b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await b.newPage({serviceWorkers:"block"});await page.goto(new URL("core/original-stock-ichigo-zero-transform.mjs",url).href);
 const proof=await page.evaluate(async()=>{
  const M=await import("./original-stock-ichigo-neixu.mjs"),R=await import("./original-stock-ichigo-zero-transform.mjs"),C=await import("./stock-ichigo-zero-wankai.mjs"),J=await import("./stock-ichigo-zero-first-j.mjs"),next=await M.loadOriginalIchigoNeixuMotion(),p=await R.loadOriginalZeroWanKai(next);
  if(!R.isOriginalZeroWanKai(p)||R.isOriginalZeroWanKai({...p})||await R.loadOriginalZeroWanKai({...next}))throw Error("signed source");
  const ctx=new OffscreenCanvas(800,600).getContext("2d"),old=ctx.drawImage.bind(ctx),receipts=[];let air=0,blend=0;
  ctx.drawImage=function(i,...a){if(i.width===444&&i.height===11837)air++;if(this.globalCompositeOperation==="screen")blend++;return old(i,...a);};
  for(const facing of [-1,1]){
   const a={id:"ichigo_zero",actorSymbol:270,slot:"p2",alive:true,grounded:true,inAir:false,active:"move",pose:"idle",actionState:0,x:400,y:540,facing,qi:300,vecX:0},i={attack:true,jump:true};
   if(C.pollZeroWanKai(p,{...a,qi:299},i)?.state||C.pollZeroWanKai(p,a,{...i,down:true})||C.pollZeroWanKai(p,{...a,inAir:true},i)||C.pollZeroWanKai({...p},a,i))throw Error("bad transform request");
   const j=J.enterIchigoZeroFirstJ({...a,frame:1,vecY:0},{attack:true},{alive:true,grounded:true}),j99=J.stepIchigoZeroFirstJ(j,{animation:true}),j100=J.stepIchigoZeroFirstJ(j99,{animation:true});
   const early=q=>C.pollZeroWanKai(p,{...a,active:"candidate-j",frame:q.frame,actionState:10,candidateJ:q},i);
   if(early(j)?.state?.from!=="j1"||early(j99)?.state?.from!=="j1"||early(j100)||early({...j}))throw Error("authored early J grant");
   let s=C.pollZeroWanKai(p,a,i).state,frames=[],cues=[],shakes=[],min=1e9,held=0;
   for(let n=0;n<250&&s.pose!=="idle";n++){
    const key=[s.actorSymbol,s.frame].join(":");if(!frames.includes(key)){
     frames.push(key);if(s.casterOnly)held++;if(s.shake)shakes.push([s.frame,s.shake]);if(s.cues.length)cues.push(...s.cues.map(f=>[f,p.sound(f)?.length??null]));
     ctx.clearRect(0,0,800,600);if(!p.draw(ctx,s.actorSymbol,s.frame,s.x,s.y,s.facing))throw Error("missing original pose "+key);let count=0;const pix=ctx.getImageData(0,0,800,600).data;for(let k=3;k<pix.length;k+=4)if(pix[k])count++;if(!count)throw Error("blank pose "+key);min=Math.min(min,count);
    }
    s=C.stepZeroWanKai(p,s,{animation:true,worldRan:!s.casterOnly});
   }
   if(s.actorSymbol!==729||s.outerFrame!==3||s.frame!==1||s.qi!==0||!s.canBeHit||frames.length!==113||held!==107)throw Error("native transform boundaries "+JSON.stringify({s,frames:frames.length,held}));
   receipts.push({facing,min,frames:frames.length,held,cues,shakes:shakes.filter(([f])=>[852,853,871,1121,1160].includes(f))});
  }
  p.dispose();next.dispose();return {receipts,air,blend};
 });console.log(JSON.stringify(proof));assert.equal(proof.air,88);assert(proof.blend>0);for(const r of proof.receipts)assert.deepEqual(r.cues,[[4,null],[846,16189],[852,26262],[1130,8261],[1132,29372],[2132,17280]]);
 for(const part of ["manifest.json","actor.png","air.png","sound-252.wav","sound-255.wav","sound-6.wav"]){const pattern="**/assets/stock-ichigo-zero-transform/"+part;await page.route(pattern,r=>r.abort());assert.equal(await page.evaluate(async()=>{const M=await import("./original-stock-ichigo-neixu.mjs"),R=await import("./original-stock-ichigo-zero-transform.mjs"),next=await M.loadOriginalIchigoNeixuMotion(),p=await R.loadOriginalZeroWanKai(next);next.dispose();return p===null;}),true);await page.unroute(pattern);}
 console.log(JSON.stringify({missing:6}));
}finally{await b.close();}
