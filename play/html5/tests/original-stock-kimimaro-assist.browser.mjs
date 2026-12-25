import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block",viewport:{width:840,height:610}}),outside=[],errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();outside.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-kimimaro-assist.mjs",url).href);
 const source=await p.evaluate(async()=>{
  const [M,R,W,C,D,A,PAIR,INPUT,MEDIA,S,N,FJ,GUARD]=await Promise.all([
   "original-stock-kimimaro-assist","original-training-kimimaro-assist-resources","stock-kimimaro-assist-clock","stock-kimimaro-assist-contact","local-duel-state","local-duel-actors","local-duel-contact","local-duel-input",
   "stock-training-kimimaro-assist-media","xianshi-stage","stock-naruto-j","stock-first-j","stock-guard"].map(v=>import("./"+v+".mjs")));
  const pack=await R.loadTrainingKimimaroAssistResources({id:"kimimaro",seat:1});
  const actor=pack?.actor;let view=MEDIA.createTrainingKimimaroAssistMedia({kimimaro:pack},{rng:()=>.5});
  if(!M.isOriginalKimimaroAssist(actor)||!view)throw Error("Original Kimimaro source not admitted");
  const canvas=document.createElement("canvas");canvas.width=800;canvas.height=600;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx),fill=ctx.fillRect.bind(ctx),draws=[],voices=[],shines=[];
  ctx.drawImage=function(img,...args){draws.push({size:[img.width,img.height],blend:this.globalCompositeOperation});return draw(img,...args);};
  ctx.fillRect=function(...args){if(this.globalCompositeOperation==="lighter")shines.push([this.fillStyle,this.globalAlpha]);return fill(...args);};
  const oldStart=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){voices.push([this.buffer.length,this.buffer.numberOfChannels,this.buffer.sampleRate]);return oldStart.apply(this,a);};
  canvas.addEventListener("pointerdown",e=>view.unlock(e));const input=INPUT.bindLocalDuelInput(window,{p1Assist:true});
  function init(){const w=D.createLocalDuel({createActor:A.createLocalStockActor,mode:40,fightTime:-1,stage:S.XIANSHI_STAGE});return {...w,p1:{...w.p1,qi:0,hpMax:1000,fzqi:100},p2:{...w.p2,qi:0,hpMax:1000}};}
  let world=init(),assist=W.newTrainingKimimaro(),events=[],hits=[],path=[],rows=[],paused=false,actorPaint=0,flyPaint=0;
  const base=A.makeLocalStockStep({narutoJ:N,capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump","ground-j1","guard"]}});
  function frame(){
   const keys=input.sample(),prior=world,animation=(world.outerTick+1)%2===0;
   const lane=W.beginTrainingKimimaroWall(assist,{input:keys[0],paused,effectAnimation:animation,media:pack,stage:world.stage});
   if(!paused)world=D.stepLocalDuel(world,keys,{trackQi:true,pauseWorld:lane.pauseWorld,
    stepActor(a,v,k,c){if(a.active==="kimimaro-assist-hurt")return W.stepKimimaroAssistVictim(a,c);if(a.active==="kimimaro-guard-break")return C.stepKimimaroGuardBreak(a,c);if(a.kimimaroResume&&c.animation)a={...a,kimimaroResume:false,canBeHit:true,isAllowBeHit:true};
     const next=base(a.slot==="p1"?lane.beforeActor(a):a,v,k,c);return a.slot==="p1"?lane.afterActor(next,c.animation):next;},
    pushBodies:PAIR.pushLocalStockBodies,beforeContacts:lane.beforeContacts,resolveContacts(a,v,c){return lane.afterContacts(PAIR.resolveLocalStockContacts(a,v,c),c);}
   });
   const done=lane.finish();assist=done.state;events.push(...done.evidence.events);hits.push(...done.evidence.contacts);
   if(world.p2.frame!==path.at(-1))path.push(world.p2.frame);
   if(!paused){rows.push([world.outerTick,world.tick,assist.actor?.frame??null,world.p2.frame,world.p2.x]);view.consume(done.evidence,{animation,battle:world,previous:prior,worldRan:prior.tick!==world.tick});}
   ctx.fillStyle="#9da4ae";ctx.fillRect(0,0,800,600);ctx.fillStyle="#715e44";ctx.fillRect(0,570,800,30);
   const old=draws.length;view.draw(ctx,assist);view.shine(ctx);if(world.p2.active==="kimimaro-assist-hurt")flyPaint++;
   actorPaint+=draws.slice(old).filter(z=>z.size.join()==="310,1579").length;
  }
  window.kimimaroTest={advance(n){for(let i=0;i<n;i++)frame();return this.read();},
   read(){return {actor:assist.actor,events,hits,path,rows,hp:[world.p1.hp,world.p2.hp],qi:[world.p1.qi,world.p2.qi],fz:world.p1.fzqi,phase:world.p2.active,x:[world.p1.x,world.p2.x],y:world.p2.y,tick:world.tick,effects:assist.effects.length,actorPaint,flyPaint,voices,shines,draws:draws.filter(z=>z.size.join()==="435,268").length};},
   pause(v){paused=v;},reset(){world=init();assist=W.newTrainingKimimaro();events=[];hits=[];path=[];rows=[];actorPaint=flyPaint=0;draws.length=0;voices.length=0;shines.length=0;input.reset();view.dispose();view=MEDIA.createTrainingKimimaroAssistMedia({kimimaro:pack},{rng:()=>.5});},
   dispose(){input.teardown();view.dispose();pack.dispose();}
  };
  const a={kind:"kimimaro-assist",x:100,y:570,direct:1,frame:70,isAttacking:true,checking:false};
  const target={...world.p2,y:570,cachedBodyFrame:1,frame:1,facing:1,grounded:true,hp:1000};
  const marker=actor.hit(70),loc=FJ.readStockFirstJFrame("naruto",1).body,edge=a.x+marker.x+marker.width-loc.x;
  const front={...GUARD.createStockGuard({...target,x:155,facing:-1},{freshIdle:true}),x:155,y:570,slot:"p2",active:"guard",alive:true,grounded:true,frame:1018,cachedBodyFrame:1018,actionState:20,pose:"guard",defenseActive:true,isDefensing:true,canBeHit:true};
  function guardCase(frame,energy){const v={...front,energy,hp:1000,qi:0},c=C.sampleTrainingKimimaroContact(pack,{...a,frame},v,{animation:true,stage:S.XIANSHI_STAGE}),after=C.applyTrainingKimimaroGuard(v,c);
   return {kind:c.kind,hp:after.hp,energy:after.energy,hold:after.defenseHold||after.kimimaroHurtHold,gap:after.hitGap,vecX:after.vecX,replay:C.applyTrainingKimimaroGuard(v,c),forged:C.applyTrainingKimimaroGuard(v,{...c})};}
  const alphaFrames=[34,50,51,54,55,70,102,106,110,111].map(f=>{ctx.clearRect(0,0,800,600);actor.drawActor(ctx,f,400,400,1);const a=ctx.getImageData(0,0,800,600).data;return [f,a.filter((v,i)=>i%4===3&&v>0).length,a.filter((v,i)=>i%4===3&&v>0&&v<255).length];});
  const sample=d=>C.sampleTrainingKimimaroContact(pack,a,{...target,x:edge+d},{animation:true,stage:S.XIANSHI_STAGE});
  const checker={...a,frame:34,checking:true},check=actor.check(34),edgeCheck=checker.x+check.x+check.width-loc.x,checkAt=d=>C.sampleTrainingKimimaroCheck(pack,checker,{...target,x:edgeCheck+d},{stage:S.XIANSHI_STAGE});
  ctx.clearRect(0,0,800,600);actor.drawActor(ctx,70,300,400,1);const pixels=ctx.getImageData(0,0,800,600).data;
  return {alphaFrames,guard:guardCase(70,3),break:guardCase(70,2.999),marker,check,face:[actor.face("small").width,actor.face("big").width],near:sample(-.125),far:sample(.001),checkNear:checkAt(-.125),checkFar:checkAt(.001),
   pixels:pixels.filter((v,i)=>i%4===3&&v>0).length,marks:[33,34,49,50,69,70,100,101].map(f=>[f,actor.check(f)?"check":actor.hit(f)?"hit":null])};
 });
 assert.deepEqual(source.face,[50,245]);assert(source.pixels>1000&&source.far===null&&Math.abs(source.near.hitRect.width-.125)<1e-6&&source.checkFar===null&&source.checkNear.kind==="target-check");
 assert.deepEqual(source.marks,[[33,null],[34,"check"],[49,"check"],[50,null],[69,null],[70,"hit"],[100,"hit"],[101,null]]);
 assert.deepEqual(source.guard,{kind:"block",hp:999.25,energy:0,hold:5,gap:4,vecX:0,replay:null,forged:null});
 assert.deepEqual(source.break,{kind:"break",hp:997.75,energy:0,hold:42,gap:4,vecX:5,replay:null,forged:null});
 assert(source.alphaFrames.filter(([f])=>[34,50,51,54,70,102,106,110].includes(f)).every(([,total,alpha])=>total>1000&&alpha>500));
 assert(source.alphaFrames.filter(([f])=>[55,111].includes(f)).every(([,total,alpha])=>total>1000&&alpha===0));
 console.log("source",JSON.stringify(source));
 await p.locator("canvas").click({position:{x:10,y:10}});const step=n=>p.evaluate(n=>window.kimimaroTest.advance(n),n);
 await step(6);await p.keyboard.down("o");let r=await step(4);await p.keyboard.up("o");assert(r.actor);
 while(r.actor?.frame<16)r=await step(1);assert.equal(r.actor.frame,16);const frozen=r.tick;
 await p.evaluate(()=>window.kimimaroTest.pause(true));r=await step(20);assert.equal(r.actor.frame,16);assert.equal(r.tick,frozen);
 await p.evaluate(()=>window.kimimaroTest.pause(false));while(r.actor?.frame<30)r=await step(1);assert(r.tick-frozen<=1);
 await p.keyboard.down("o");r=await step(480);await p.keyboard.up("o");
 console.log("good",JSON.stringify({hits:r.hits,hp:r.hp,qi:r.qi,events:r.events,path:r.path,actorPaint:r.actorPaint,flyPaint:r.flyPaint,voices:r.voices,fx:r.effects,phase:r.phase,x:r.x}));
 assert(r.events.some(e=>e.type==="retire"&&e.frame===129)&&r.actor===null&&r.effects===0&&r.actorPaint>100&&r.flyPaint>20);
 assert(r.events.filter(e=>e.type==="target-branch").length===1&&r.hits.every(h=>h.sourceFrame>=70&&h.hitType===1));
 assert.deepEqual(r.hits.map(h=>h.sourceFrame),[71,75,79,83,87,91,95,99]);assert.deepEqual(r.hp,[1000,880]);
 assert(Math.abs(r.qi[0]-18)<1e-6&&Math.abs(r.qi[1]-9.6)<1e-6);
 const branch=r.events.find(e=>e.type==="target-branch");assert.equal(branch.from,43);assert.equal(branch.frame,70);assert(branch.hitRect.width>0);
 assert(r.events.some(e=>e.type==="brake"&&e.frame===70&&e.dampingX===4));
 assert(r.path.includes(1033)&&r.path.includes(1040)&&!r.path.some(f=>f>=1046));
 for(const n of [8992,13248,17952,7423])assert(r.voices.some(v=>v[0]===n),"original sound "+n);
 const good=r;
 await p.evaluate(()=>window.kimimaroTest.reset());await p.locator("canvas").click({position:{x:10,y:10}});await step(6);await p.keyboard.down("ArrowDown");await step(8);
 await p.keyboard.down("o");r=await step(4);await p.keyboard.up("o");r=await step(480);await p.keyboard.up("ArrowDown");
 console.log("guard",JSON.stringify({hits:r.hits,hp:r.hp,voices:r.voices,x:r.x,actorPaint:r.actorPaint,flyPaint:r.flyPaint}));
 assert.deepEqual(r.hits.map(h=>h.sourceFrame),[71,75,79,83,87,91,95,99]);assert(r.hits.every(c=>c.kind==="block"&&c.energyCost===3));assert.equal(r.hp[1],994);assert.equal(r.hits[0].energyBefore,100);assert.equal(r.hits.at(-1).energyAfter,76);assert.equal(r.voices.filter(v=>v[0]===13824).length,8);
 await p.evaluate(()=>window.kimimaroTest.reset());await p.locator("canvas").click({position:{x:10,y:10}});await step(6);
 await p.keyboard.down("a");r=await step(4);await p.keyboard.down("o");r=await step(4);await p.keyboard.up("o");await p.keyboard.up("a");r=await step(380);
 console.log("evade",JSON.stringify({hits:r.hits,hp:r.hp,events:r.events,x:r.x}));
 assert(r.hits.length===0&&r.hp[1]===1000&&r.actor===null&&r.effects===0&&r.events.some(e=>e.type==="retire"&&e.frame===65)&&!r.events.some(e=>e.type==="target-branch"));
 const rejected=[];
 for(const route of ["stock-kimimaro-assist/actor.png","stock-kimimaro-assist/kimimaro-b.png","garra-effects/naruto-portal.png","garra-audio/garra-portal.wav","stock-ground-dash-fx/dust.png","stock-ground-dash-fx/dash.wav","effects/ichigo-j-hit.wav","guard/naruto-guard-contact.png","guard/naruto-guard-contact.wav","garra-hit-audio/garra-type5-hit.wav"]){
  const path="**/assets/"+route;assert(await p.evaluate(r=>fetch(new URL("../assets/"+r,location.href)).then(z=>z.ok),route),route);
  await p.route(path,z=>z.abort());assert(await p.evaluate(async()=>!(await(await import("./original-training-kimimaro-assist-resources.mjs")).loadTrainingKimimaroAssistResources({id:"kimimaro",seat:1}))),route);
  await p.unroute(path);rejected.push(route);
 }
 console.log("rejected",JSON.stringify(rejected));
 await p.evaluate(()=>window.kimimaroTest.dispose());assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);
}finally{await b.close();}
