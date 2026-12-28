import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-uryuu.mjs",url).href);
 const proof=await p.evaluate(async()=>{
  const m=await import("./original-stock-uryuu.mjs"),air=await import("./stock-uryuu-air.mjs"),first=await import("./stock-uryuu-first-j.mjs"),g=await import("./stock-uryuu-ground.mjs"),{createStockJump}=await import("./stock-jump.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const [uryuuAirJ,uryuuAirU,arrow,arrowU,uryuuUpJ,j2,j3]=await Promise.all([m.loadOriginalUryuuAirJ(),m.loadOriginalUryuuAirU(),m.loadOriginalUryuuArrow(),m.loadOriginalUryuuGroundArrow(),m.loadOriginalUryuuUpJ(),m.loadOriginalUryuuSecondJ(),m.loadOriginalUryuuThirdJ()]);
  if(!m.isOriginalUryuuAirJ(uryuuAirJ)||!m.isOriginalUryuuAirU(uryuuAirU))throw Error("signed source air");
  const entry={uryuuAirJ,uryuuAirU,uryuuUpJ},rows=[],cv=document.createElement("canvas");cv.width=600;cv.height=450;const ctx=cv.getContext("2d"),draw=ctx.drawImage;let rotated=0;
  ctx.drawImage=function(...a){if(Math.abs(this.getTransform().b)>.1)rotated++;return draw.apply(this,a);};
  for(const d of [-1,1]){
   const seed={id:"uryuu",actorSymbol:387,slot:"p2",alive:true,grounded:false,inAir:true,x:500,y:300,facing:d,active:"move",pose:"jump",move:{jumpState:createStockJump("uryuu",{x:500,y:300,facing:d,phase:"fall",inAir:true,controllerOnFloor:false,gravity:4,jumpTimes:1,airHitTimes:1})}};
   const opts={stage,enabled:true};if(air.enterUryuuAir(entry,{...seed,uryuuAirSpent:true},{attack:true},opts)||air.enterUryuuAir(entry,{...seed,move:{jumpState:{...seed.move.jumpState,airHitTimes:0}}},{skill:true},opts))throw Error("air hit budget");
   let a=air.enterUryuuAir(entry,seed,{attack:true},opts),q=0,cues=[],shots=[],frames=[],cancel=null;
   if(a.frame!==81||a.vecY!==-2||a.airHitTimes!==0||a.jumpTimes!==0)throw Error("native air entry");
   try{air.stepUryuuAir(entry,{...a},{},{...opts,animation:true});throw Error("forged source accepted");}catch(e){if(e.message==="forged source accepted")throw e;}
   for(let i=0;i<160&&a.phase!=="fall";i++){
    const pack=a.phase==="air-j"?uryuuAirJ:uryuuAirU;if(!pack.draw(ctx,a.frame,300,240,d,a.childTick))throw Error("source frame draw");
    frames.push(a.frame);
    const doCancel=a.phase==="air-j"&&a.skillGrant;
    a=air.stepUryuuAir(entry,a,{skill:doCancel},{...opts,animation:i%2===1});q+=a.qiDelta;if(a.soundFrame)cues.push(a.soundFrame);if(doCancel&&a.phase==="air-u"&&!cancel)cancel=a.frame;
    if(a.fire){
     const skill=a.phase==="air-u",root=skill?uryuuAirU:uryuuAirJ,p=skill?arrowU:arrow,shot=first.spawnUryuuAirArrow(root,p,a);
     if(!shot||first.spawnUryuuAirArrow(root,p,a))throw Error("source arrow once");
     const [l,t,w,h]=shot.bounds,body={x:shot.x+(d===1?l:-l-w),y:shot.y+t,width:w,height:h},hit=first.sampleUryuuFirstArrow(p,shot,body,{animationTick:true,opposingPair:true});
     if(!hit)throw Error("source real rectangle");
     shots.push({kind:shot.kind,f:shot.sourceFrame,rot:shot.render[2],hp:shot.hp,hold:shot.hold,vel:[shot.vecX,shot.vecY],vo:hit.hitVO});
    }
   }
   const out=air.resumeUryuuAir(seed,a,100);
   if(air.enterUryuuAir(entry,out,{attack:true},opts))throw Error("spent");
   // Native W+J at F371 can transfer to either air action, J3 at F217 only U.
   const ground={...seed,x:500,y:570,pose:"idle",frame:1,active:"move",actionState:0,inAir:false,grounded:true,vecX:0,vecY:0};
   let up=g.enterUryuuUpJ(uryuuUpJ,ground,{up:true,attack:true},opts);
   for(let n=0;up.frame<371&&n<80;n++)up=g.stepUryuuUpJ(uryuuUpJ,up,{stage,animation:n%2===1});
   const rising={...ground,...up,active:"uryuu-up-j",uryuuUpJ:up,actorSymbol:387};
   const fromUpper=air.enterUryuuAir(entry,rising,{attack:true},opts);
   if(!fromUpper||fromUpper.from!=="砍技2")throw Error("source upper grant");
   let j=first.enterUryuuFirstJ(ground,{attack:true},{alive:true,grounded:true});while(j.frame<155)j=first.stepUryuuFirstJ(j,{animation:true});
   j=first.stepUryuuFirstJ(j,{chainPack:j2,input:{attack:true}});while(j.frame<185)j=first.stepUryuuFirstJ(j,{animation:true});
   j=first.stepUryuuFirstJ(j,{thirdPack:j3,input:{attack:true},actorSnapshot:ground});
   for(let n=0;j.frame<217&&n<80;n++)j=first.stepUryuuFirstJ(j,{stage,animation:n%2===1});
   const from3={...ground,...j,active:"candidate-j",candidateJ:j,actorSymbol:387};
   const fromThird=air.enterUryuuAir(entry,from3,{skill:true},opts);
   if(!fromThird||fromThird.from!=="砍3"||air.enterUryuuAir(entry,from3,{attack:true},opts))throw Error("source third only grants air U");
   rows.push({d,q,cues,shots,cancel,end:[out.frame,out.move.jumpState.jumpTimes,out.move.jumpState.airHitTimes],upper:fromUpper.frame,third:fromThird.frame,frames:[...new Set(frames)]});
  }
  const pcm=[uryuuAirJ.sound(86),uryuuAirJ.sound(91),uryuuAirJ.sound(96),uryuuAirU.sound(111),uryuuAirU.sound(119)].map(a=>[a.sampleRate,a.numberOfChannels,a.length]);for(const p of [uryuuAirJ,uryuuAirU,arrow,arrowU,uryuuUpJ,j2,j3])p.dispose();return {rows,pcm,rotated};
 });
 console.log(JSON.stringify(proof));assert.deepEqual(proof.pcm,[[22050,1,9868],[22050,1,9868],[22050,1,9868],[22050,1,12172],[22050,1,18897]]);assert(proof.rotated>100);
 for(const r of proof.rows){assert.equal(r.q,5);assert.deepEqual(r.cues,[86,91,96,111,119]);assert.equal(r.cancel,109);assert.deepEqual(r.end,[63,0,0]);assert.deepEqual([r.upper,r.third],[81,109]);assert.deepEqual(r.shots.map(a=>[a.kind,a.f,a.rot,a.hp,a.hold,a.vel,a.vo.power,a.vo.hitType,a.vo.hity]),[...([86,91,96].map(f=>["tk",f,40,100,30,[15*r.d,13],20,4,2])),["tz",119,0,100,60,[20*r.d,10],80,5,5]]);}
 for(const [path,loader] of [["stock-uryuu-air-j/actor.png","loadOriginalUryuuAirJ"],["stock-uryuu-j1/sound-73.wav","loadOriginalUryuuAirJ"],["stock-uryuu-air-u/actor.png","loadOriginalUryuuAirU"],["stock-uryuu-air-u/sound-77.wav","loadOriginalUryuuAirU"],["stock-uryuu-down-u/sound-89.wav","loadOriginalUryuuAirU"]]){const q=await b.newPage({serviceWorkers:"block"});await q.route("**/"+path,r=>r.abort());await q.goto(new URL("core/original-stock-uryuu.mjs",url).href);assert.equal(await q.evaluate(async key=>await(await import("./original-stock-uryuu.mjs"))[key]()===null,loader),true);await q.close();}
}finally{await b.close();}
