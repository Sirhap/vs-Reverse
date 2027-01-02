import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try {
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-uryuu.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const m=await import("./original-stock-uryuu.mjs"),u=await import("./stock-uryuu-ground.mjs"),k=await import("./stock-uryuu-first-j.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const [pack,j2,j3]=await Promise.all([m.loadOriginalUryuuUpJ(),m.loadOriginalUryuuSecondJ(),m.loadOriginalUryuuThirdJ()]);
  if(!m.isOriginalUryuuUpJ(pack))throw Error("source upper J");
  const cv=document.createElement("canvas");cv.width=800;cv.height=600;const ctx=cv.getContext("2d"),draw=ctx.drawImage;
  let mirrored=0;ctx.drawImage=function(...args){if(this.getTransform().d<0)mirrored++;return draw.apply(this,args);};
  const rows=[];const jump=await import("./stock-jump.mjs");
  for(const d of [-1,1]){
   const seed={id:"uryuu",actorSymbol:387,slot:"p2",alive:true,grounded:true,inAir:false,x:500,y:570,facing:d,pose:"idle",frame:1,active:"move",actionState:0,vecX:0,vecY:0};
   const input={up:true,attack:true},opts={enabled:true};let j=k.enterUryuuFirstJ(seed,{attack:true},{alive:true,grounded:true});
   while(j.frame<155)j=k.stepUryuuFirstJ(j,{animation:true});
   if(u.enterUryuuUpJ(pack,{...seed,...j,active:"candidate-j",candidateJ:j},input,opts))throw Error("early J1 grant");
   j=k.stepUryuuFirstJ(j,{chainPack:j2,input:{attack:true}});while(j.frame<185)j=k.stepUryuuFirstJ(j,{animation:true});
   if(!u.enterUryuuUpJ(pack,{...seed,...j,active:"candidate-j",candidateJ:j},input,opts)||u.enterUryuuUpJ(pack,{...seed,...j,active:"candidate-j",candidateJ:{...j}},input,opts))throw Error("J2 signed grant");
   let a=u.enterUryuuUpJ(pack,seed,input,opts),handoff=null,cues=[],qi=0,frames=[],air=[],floor=[],hits=[],absent=[],minY=a.y;
   for(let n=0;n<200&&a.pose!=="idle";n++){
    if(a.phase==="attack"){if(!pack.draw(ctx,a.frame,400,500,d))throw Error("source draw");if(!pack.bodyArea(a.frame,400,500,d))absent.push(a.frame);const marker=pack.attackArea(a.frame,a.x,a.y,d);if(marker){const hit=u.sampleUryuuUpJ(pack,a,a,marker);if(hit)hits.push([a.frame,hit.hitVO]);}}
    if(a.phase==="fall"&&!handoff){const s=u.seedUryuuUpJFallJump(pack,a);if(!s||u.seedUryuuUpJFallJump(pack,{...a}))throw Error("unsigned F63 jump seed");const pending=jump.pollStockJump(s,{jump:true}),launch=jump.stepStockJumpAnimation(pending);handoff=[a.frame,s.jumpTimes,s.airHitTimes,pending.jumpDelay,launch.frame,launch.jumpTimes,launch.airHitTimes,launch.vecY,launch.inAir];}if(n%2===0)frames.push(a.frame);
    a=u.stepUryuuUpJ(pack,a,{animation:n%2===1,stage});qi+=a.qiDelta;if(a.soundFrame)cues.push(a.soundFrame);if(a.airGrant&&n%2===1)air.push(a.frame);if(a.event==="land")floor.push(a.frame);minY=Math.min(minY,a.y);
   }
   rows.push({d,qi,cues,air,floor,frames,handoff,hitFrames:[...new Set(hits.map(q=>q[0]))],vo:hits[0]?.[1],absent:[...new Set(absent)],end:[a.frame,a.y,a.pose],minY});
  }
  const pcm=[364,367].map(f=>{const a=pack.sound(f);return [a.sampleRate,a.numberOfChannels,a.length]});pack.dispose();j2.dispose();j3.dispose();return {rows,pcm,mirrored};
 });
 console.log(JSON.stringify(proof));
 assert.deepEqual(proof.pcm,[[22050,1,16405],[22050,1,8261]]);assert(proof.mirrored>0);
 for(const r of proof.rows){assert.deepEqual(r.handoff,[63,2,1,1,53,1,1,-15,true]);assert.equal(r.qi,10);assert.deepEqual(r.cues,[364,367]);assert.deepEqual(r.air,[371,372,373,374,375,376,377,378]);assert.deepEqual(r.hitFrames,[366,367]);assert.deepEqual(r.absent,[364,365,366]);assert.equal(r.vo.power,80);assert.equal(r.vo.hitType,3);assert.deepEqual(r.floor,[68]);assert.deepEqual(r.end,[1,570,"idle"]);assert(r.minY<510);}
 for(const path of ["actor.png","manifest.json","sound-145.wav","sound-150.wav"]){const p=await b.newPage({serviceWorkers:"block"});await p.route("**/stock-uryuu-up-j/"+path,r=>r.abort());await p.goto(new URL("core/original-stock-uryuu.mjs",url).href);assert.equal(await p.evaluate(async()=>await(await import("./original-stock-uryuu.mjs")).loadOriginalUryuuUpJ()===null),true);await p.close();}
}finally{await b.close();}
