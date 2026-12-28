import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-uryuu.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const m=await import("./original-stock-uryuu.mjs"),u=await import("./stock-uryuu-ground.mjs"),k=await import("./stock-uryuu-first-j.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const [pack,j2]=await Promise.all([m.loadOriginalUryuuDownJ(),m.loadOriginalUryuuSecondJ()]);if(!m.isOriginalUryuuDownJ(pack))throw Error("source down J");
  const cv=document.createElement("canvas");cv.width=800;cv.height=600;const ctx=cv.getContext("2d"),draw=ctx.drawImage;
  let rotated=0;ctx.drawImage=function(...args){if(Math.abs(this.getTransform().b)>.01)rotated++;return draw.apply(this,args);};
  const rows=[];
  for(const [d,tx] of [[-1,500],[1,500],[-1,30],[1,970]]){
   const seed={id:"uryuu",actorSymbol:387,slot:"p2",alive:true,grounded:true,inAir:false,x:600,y:570,facing:d,pose:"idle",frame:1,active:"move",actionState:0,vecX:0,vecY:0},target={x:tx,y:570};
   const input={down:true,attack:true},opts={enabled:true};let j=k.enterUryuuFirstJ(seed,{attack:true},{alive:true,grounded:true});
   while(j.frame<155)j=k.stepUryuuFirstJ(j,{animation:true});
   if(u.enterUryuuDownJ(pack,{...seed,...j,active:"candidate-j",candidateJ:j},input,opts)||u.enterUryuuDownJ(pack,{...seed,pose:"walk"},input,opts))throw Error("source disallowed entry");
   j=k.stepUryuuFirstJ(j,{chainPack:j2,input:{attack:true}});while(j.frame<185)j=k.stepUryuuFirstJ(j,{animation:true});
   if(!u.enterUryuuDownJ(pack,{...seed,...j,active:"candidate-j",candidateJ:j},input,opts)||u.enterUryuuDownJ(pack,{...seed,...j,active:"candidate-j",candidateJ:{...j}},input,opts))throw Error("J2 signed grant");
   let a=u.enterUryuuDownJ(pack,seed,input,opts),cues=[],qi=0,frames=[],floor=[],hits=[],absent=[],steps=[],slow=0,slowLeft=0;
   for(let n=0;n<240&&a.pose!=="idle";n++){
    if(a.phase==="attack"){if(!pack.draw(ctx,a.frame,400,500,a.facing))throw Error("source draw");if(!pack.bodyArea(a.frame,400,500,d))absent.push(a.frame);const marker=pack.attackArea(a.frame,a.x,a.y,a.facing);if(marker){const hit=u.sampleUryuuDownJ(pack,a,a,marker);if(hit)hits.push([a.frame,hit.hitVO]);}}
    if(n%2===0)frames.push(a.frame);
    a=u.stepUryuuDownJ(pack,a,{animation:n%2===1,stage,target,speedPlus:slowLeft>0?1/3:.5});if(slowLeft>0)slowLeft--;qi+=a.qiDelta;if(a.soundFrame)cues.push(a.soundFrame);if(a.slowCue){slow++;slowLeft=30;}if(a.event==="target-step")steps.push([a.x,a.y,a.facing]);if(a.event==="land")floor.push(a.frame);
   }
   rows.push({d,tx,qi,cues,slow,steps,floor,frames,hitFrames:[...new Set(hits.map(q=>q[0]))],vo:hits[0]?.[1],absent:[...new Set(absent)],end:[a.frame,a.y,a.pose]});
  }
  const pcm=[256,264].map(f=>{const a=pack.sound(f);return [a.sampleRate,a.numberOfChannels,a.length]});pack.dispose();j2.dispose();return {rows,pcm,rotated};
 });
 console.log(JSON.stringify(proof));assert.deepEqual(proof.pcm,[[22050,1,16934],[22050,1,27078]]);assert(proof.rotated>0);
 for(const r of proof.rows){assert.equal(r.qi,0);assert.deepEqual(r.cues,[256,264]);assert.equal(r.slow,1);assert.deepEqual(r.hitFrames,[265,266,267]);assert.deepEqual(r.absent,[254,255]);assert.equal(r.vo.power,130);assert.equal(r.vo.hitType,5);const x=r.tx<100?r.tx+100:r.tx>900?r.tx-100:r.tx+100*r.d;assert.deepEqual(r.steps,[[x,530,x<r.tx?1:-1]]);assert.equal(r.end[0],1);}
 for(const path of ["actor.png","manifest.json","sound-105.wav"]){const p=await b.newPage({serviceWorkers:"block"});await p.route("**/stock-uryuu-down-j/"+path,r=>r.abort());await p.goto(new URL("core/original-stock-uryuu.mjs",url).href);assert.equal(await p.evaluate(async()=>await(await import("./original-stock-uryuu.mjs")).loadOriginalUryuuDownJ()===null),true);await p.close();}
}finally{await b.close();}
