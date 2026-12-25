import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block",viewport:{width:840,height:610}}),outside=[],errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();outside.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-nemu-assist.mjs",url).href);
 const source=await p.evaluate(async()=>{
  const [M,R,W,C,D,A,PAIR,INPUT,MEDIA,S,N,FJ,GUARD]=await Promise.all([
   "original-stock-nemu-assist","original-training-nemu-assist-resources","stock-nemu-assist-clock","stock-nemu-assist-contact","local-duel-state","local-duel-actors","local-duel-contact","local-duel-input",
   "stock-training-nemu-assist-media","xianshi-stage","stock-naruto-j","stock-first-j","stock-guard"].map(v=>import("./"+v+".mjs")));
  const pack=await R.loadTrainingNemuAssistResources({id:"nemu",seat:1});
  const actor=pack?.actor;let view=MEDIA.createTrainingNemuAssistMedia({nemu:pack},{rng:()=>.5});
  if(!M.isOriginalNemuAssist(actor)||!view)throw Error("Original Nemu source not admitted");
  const canvas=document.createElement("canvas");canvas.width=800;canvas.height=600;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx),fill=ctx.fillRect.bind(ctx),draws=[],voices=[],shines=[];
  ctx.drawImage=function(img,...args){draws.push({size:[img.width,img.height],blend:this.globalCompositeOperation,alpha:this.globalAlpha});return draw(img,...args);};
  ctx.fillRect=function(...args){if(this.globalCompositeOperation==="lighter")shines.push([this.fillStyle,this.globalAlpha]);return fill(...args);};
  const oldStart=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){voices.push([this.buffer.length,this.buffer.numberOfChannels,this.buffer.sampleRate]);return oldStart.apply(this,a);};
  canvas.addEventListener("pointerdown",e=>view.unlock(e));const input=INPUT.bindLocalDuelInput(window,{p1Assist:true});
  function init(){const w=D.createLocalDuel({createActor:A.createLocalStockActor,mode:40,fightTime:-1,stage:S.XIANSHI_STAGE});return {...w,p1:{...w.p1,qi:0,hpMax:1000,fzqi:100},p2:{...w.p2,qi:0,hpMax:1000}};}
  let world=init(),assist=W.newTrainingNemu(),events=[],hits=[],path=[],rows=[],paused=false,actorPaint=0,flyPaint=0,shadowPaint=0;
  const base=A.makeLocalStockStep({narutoJ:N,capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump","ground-j1","guard"]}});
  function frame(){
   const keys=input.sample(),prior=world,animation=(world.outerTick+1)%2===0;
   const lane=W.beginTrainingNemuWall(assist,{input:keys[0],paused,effectAnimation:animation,media:pack,stage:world.stage});
   if(!paused)world=D.stepLocalDuel(world,keys,{trackQi:true,pauseWorld:lane.pauseWorld,
    stepActor(a,v,k,c){if(a.active==="nemu-assist-hurt")return W.stepNemuAssistVictim(a,c);if(a.active==="nemu-guard-break")return C.stepNemuGuardBreak(a,c);if(a.nemuResume&&c.animation)a={...a,nemuResume:false,canBeHit:true,isAllowBeHit:true};
     const next=base(a.slot==="p1"?lane.beforeActor(a):a,v,k,c);return a.slot==="p1"?lane.afterActor(next,c.animation):next;},
    pushBodies:PAIR.pushLocalStockBodies,beforeContacts:lane.beforeContacts,resolveContacts(a,v,c){return lane.afterContacts(PAIR.resolveLocalStockContacts(a,v,c),c);}
   });
   const done=lane.finish();assist=done.state;events.push(...done.evidence.events);hits.push(...done.evidence.contacts);
   if(world.p2.frame!==path.at(-1))path.push(world.p2.frame);
   if(!paused){rows.push([world.outerTick,world.tick,assist.actor?.frame??null,world.p2.frame,world.p2.x]);view.consume(done.evidence,{animation,battle:world,previous:prior,worldRan:prior.tick!==world.tick});}
   ctx.fillStyle="#9da4ae";ctx.fillRect(0,0,800,600);ctx.fillStyle="#715e44";ctx.fillRect(0,570,800,30);
   const old=draws.length;view.draw(ctx,assist);view.shine(ctx);if(world.p2.active==="nemu-assist-hurt")flyPaint++;
   actorPaint+=draws.slice(old).filter(z=>z.size.join()==="53,708"&&z.alpha===1).length;shadowPaint+=draws.slice(old).filter(z=>z.size.join()==="53,708"&&z.alpha>0&&z.alpha<1).length;
  }
  window.nemuTest={advance(n){for(let i=0;i<n;i++)frame();return this.read();},
   read(){return {actor:assist.actor,events,hits,path,rows,hp:[world.p1.hp,world.p2.hp],qi:[world.p1.qi,world.p2.qi],fz:world.p1.fzqi,phase:world.p2.active,x:[world.p1.x,world.p2.x],y:world.p2.y,tick:world.tick,effects:assist.effects.length,actorPaint,flyPaint,shadowPaint,voices,shines,draws:draws.filter(z=>z.size.join()==="435,268").length};},
   pause(v){paused=v;},reset(){world=init();assist=W.newTrainingNemu();events=[];hits=[];path=[];rows=[];actorPaint=flyPaint=shadowPaint=0;draws.length=0;voices.length=0;shines.length=0;input.reset();view.dispose();view=MEDIA.createTrainingNemuAssistMedia({nemu:pack},{rng:()=>.5});},
   dispose(){input.teardown();view.dispose();pack.dispose();}
  };
  const a={kind:"nemu-assist",x:100,y:570,direct:1,frame:84,isAttacking:true,checking:false};
  const target={...world.p2,y:570,cachedBodyFrame:1,frame:1,facing:1,grounded:true,hp:1000};
  const marker=actor.hit(84),loc=FJ.readStockFirstJFrame("naruto",1).body,edge=a.x+marker.x+marker.width-loc.x;
  const front={...GUARD.createStockGuard({...target,x:110,facing:-1},{freshIdle:true}),x:110,y:570,slot:"p2",active:"guard",alive:true,grounded:true,frame:1018,cachedBodyFrame:1018,actionState:20,pose:"guard",defenseActive:true,isDefensing:true,canBeHit:true};
  function guardCase(frame,energy){const v={...front,energy,hp:1000,qi:0},c=C.sampleTrainingNemuContact(pack,{...a,frame},v,{animation:true,stage:S.XIANSHI_STAGE}),after=C.applyTrainingNemuGuard(v,c);return {kind:c.kind,hp:after.hp,energy:after.energy,hold:after.defenseHold||after.nemuHurtHold,gap:after.hitGap,vecX:after.vecX,replay:C.applyTrainingNemuGuard(v,c),forged:C.applyTrainingNemuGuard(v,{...c})};}
  const sample=d=>C.sampleTrainingNemuContact(pack,a,{...target,x:edge+d},{animation:true,stage:S.XIANSHI_STAGE});
  const checker={...a,frame:32,checking:true},check=actor.check(32),edgeCheck=checker.x+check.x+check.width-loc.x,checkAt=d=>C.sampleTrainingNemuCheck(pack,checker,{...target,x:edgeCheck+d},{stage:S.XIANSHI_STAGE});
  ctx.clearRect(0,0,800,600);actor.drawActor(ctx,84,300,400,1);const px=ctx.getImageData(0,0,800,600).data;
  ctx.clearRect(0,0,800,600);actor.drawActor(ctx,84,300,400,1,true);const shadow=ctx.getImageData(0,0,800,600).data;let tinted=0;for(let i=0;i<px.length;i+=4)if(px[i+3]&&px[i+3]===shadow[i+3]&&px[i]!==shadow[i])tinted++;
  return {tinted,guard:guardCase(84,90),break:guardCase(84,89.999),marker,check,face:[actor.face("small").width,actor.face("big").width],near:sample(-.125),far:sample(.001),checkNear:checkAt(-.125),checkFar:checkAt(.001),
   cues:[33,51,57,84].flatMap(f=>actor.sounds(f).map(({id,buffer:v})=>[id,v.length,v.numberOfChannels,v.sampleRate,v.getChannelData(0).some(x=>Math.abs(x)>.005)])),
   marks:[31,32,49,50,51,53,54,57,59,60,83,84,86,87].map(f=>[f,actor.check(f)?"check":actor.hit(f)?.id??null])};
 });
 assert.deepEqual(source.face,[50,245]);assert(source.tinted>500&&source.near&&source.far===null&&source.checkNear&&source.checkFar===null);
 assert.deepEqual(source.guard,{kind:"block",hp:998,energy:0,hold:5,gap:4,vecX:10,replay:null,forged:null});
 assert.deepEqual(source.break,{kind:"break",hp:994,energy:0,hold:42,gap:4,vecX:10,replay:null,forged:null});
 assert.deepEqual(source.cues,[[14,2205,1,11025,true],[17,5286,1,44100,true],[17,5286,1,44100,true],[36,2541,1,11025,true],[37,4130,1,11025,true]]);
 assert.deepEqual(source.marks,[[31,null],[32,"check"],[49,"check"],[50,null],[51,"atm1"],[53,"atm1"],[54,null],[57,"atm1"],[59,"atm1"],[60,null],[83,null],[84,"atm2"],[86,"atm2"],[87,null]]);
 console.log("source",JSON.stringify(source));
 await p.locator("canvas").click({position:{x:10,y:10}});const step=n=>p.evaluate(n=>window.nemuTest.advance(n),n);
 await step(6);await p.keyboard.down("o");let r=await step(4);await p.keyboard.up("o");assert(r.actor);
 while(r.actor?.frame<15)r=await step(1);assert.equal(r.actor.frame,15);const frozen=r.tick;
 await p.evaluate(()=>window.nemuTest.pause(true));r=await step(20);assert.equal(r.actor.frame,15);assert.equal(r.tick,frozen);
 await p.evaluate(()=>window.nemuTest.pause(false));while(r.actor?.frame<31)r=await step(1);assert(r.tick-frozen<=1);
 r=await step(450);console.log("good",JSON.stringify({hits:r.hits,hp:r.hp,qi:r.qi,events:r.events,actorPaint:r.actorPaint,shadowPaint:r.shadowPaint,hurtTicks:r.flyPaint,voices:r.voices,x:r.x,path:r.path}));
 assert.deepEqual(r.hp,[1000,920]);assert.deepEqual(r.hits.map(h=>[h.sourceFrame,h.hitType,h.hpAfter]),[[51,2,980],[57,2,960],[84,3,920]]);
 assert.deepEqual(r.hits.map(h=>h.hitVO.hurtType),[0,0,0]);assert(r.path.includes(1033)&&!r.path.some(f=>f>=1046));
 assert(r.events.some(e=>e.type==="target-branch"&&e.from===44&&e.frame===50)&&r.events.some(e=>e.type==="just-hit"&&e.eligible&&e.frame===65)&&r.events.some(e=>e.type==="combo-branch"&&e.frame===75)&&r.events.some(e=>e.type==="face-target"&&e.frame===82));
 assert(r.events.some(e=>e.type==="retire"&&e.frame===100)&&r.events.some(e=>e.type==="shadow-remove")&&r.shadowPaint>100&&r.actor===null&&r.effects===0);
 assert([2205,5286,2541,4130].every(n=>r.voices.some(v=>v[0]===n)));
 await p.evaluate(()=>window.nemuTest.reset());await p.locator("canvas").click({position:{x:10,y:10}});await step(6);await p.keyboard.down("ArrowDown");await step(8);
 await p.keyboard.down("o");r=await step(4);await p.keyboard.up("o");r=await step(450);await p.keyboard.up("ArrowDown");console.log("guard",JSON.stringify({hits:r.hits,hp:r.hp,voices:r.voices,events:r.events,x:r.x}));
 assert.deepEqual(r.hp,[1000,998]);assert.deepEqual(r.hits.map(h=>[h.sourceFrame,h.kind,h.energyCost]),[[51,"block",4],[57,"block",4]]);
 assert(r.events.some(e=>e.type==="just-hit"&&e.eligible===false)&&!r.events.some(e=>e.type==="combo-branch")&&r.events.some(e=>e.type==="retire"&&e.frame===72));
 await p.evaluate(()=>window.nemuTest.reset());await p.locator("canvas").click({position:{x:10,y:10}});await step(6);
 await p.keyboard.down("o");r=await step(4);await p.keyboard.up("o");while(r.actor?.frame<75)r=await step(1);
 await p.keyboard.down("ArrowDown");r=await step(300);await p.keyboard.up("ArrowDown");
 console.log("late-guard",JSON.stringify({hits:r.hits,hp:r.hp,events:r.events,x:r.x,voices:r.voices}));
 assert.deepEqual(r.hp,[1000,920]);assert.equal(r.hits.at(-1).kind,"hit");
 await p.evaluate(()=>window.nemuTest.reset());await p.locator("canvas").click({position:{x:10,y:10}});await step(6);
 await p.keyboard.down("a");r=await step(4);await p.keyboard.down("o");r=await step(4);await p.keyboard.up("o");await p.keyboard.up("a");r=await step(380);
 console.log("evade",JSON.stringify({hits:r.hits,hp:r.hp,events:r.events,x:r.x,shadowPaint:r.shadowPaint}));
 assert.deepEqual(r.hp,[1000,1000]);assert(r.hits.length===0&&!r.events.some(e=>e.type==="target-branch"||e.type==="combo-branch")&&r.events.some(e=>e.type==="retire"&&e.frame===72)&&r.events.some(e=>e.type==="shadow-remove")&&r.shadowPaint>100&&r.actor===null&&r.effects===0);
 const rejected=[];
 for(const route of ["stock-nemu-assist/actor.png","stock-nemu-assist/shadow.png","stock-nemu-assist/nemu-b.png","stock-nemu-assist/sound-17.wav","stock-nemu-assist/sound-36.wav","kon-effects/portal.png","kon-audio/kon-portal.wav","effects/naruto-j-hit.wav","stock-heavy-hit-effects/heavy-hit.png","guard/naruto-guard-contact.wav","zhao3-contact-fx/guard-554.png"]){
  const path="**/assets/"+route;assert(await p.evaluate(r=>fetch(new URL("../assets/"+r,location.href)).then(z=>z.ok),route),route);
  await p.route(path,z=>z.abort());assert(await p.evaluate(async()=>!(await(await import("./original-training-nemu-assist-resources.mjs")).loadTrainingNemuAssistResources({id:"nemu",seat:1}))),route);await p.unroute(path);rejected.push(route);
 }
 console.log("rejected",JSON.stringify(rejected));
 await p.evaluate(()=>window.nemuTest.dispose());assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);
}finally{await b.close();}
