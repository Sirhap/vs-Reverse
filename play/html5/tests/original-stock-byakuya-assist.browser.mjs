import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block",viewport:{width:840,height:610}}),outside=[],errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();outside.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-byakuya-assist.mjs",url).href);
 const source=await p.evaluate(async()=>{
  const [M,R,W,C,D,A,PAIR,INPUT,MEDIA,S,N,FJ,GUARD]=await Promise.all([
   "original-stock-byakuya-assist","original-training-byakuya-assist-resources","stock-byakuya-assist-clock","stock-byakuya-assist-contact","local-duel-state","local-duel-actors","local-duel-contact","local-duel-input",
   "stock-training-byakuya-assist-media","xianshi-stage","stock-naruto-j","stock-first-j","stock-guard"].map(v=>import("./"+v+".mjs")));
  const pack=await R.loadTrainingByakuyaAssistResources({id:"byakuya",seat:1});
  const actor=pack?.actor;let view=MEDIA.createTrainingByakuyaAssistMedia({byakuya:pack},{rng:()=>.5});
  if(!M.isOriginalByakuyaAssist(actor)||!view)throw Error("Original Byakuya source not admitted");
  const canvas=document.createElement("canvas");canvas.width=800;canvas.height=600;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx),fill=ctx.fillRect.bind(ctx),draws=[],voices=[],shines=[];
  ctx.drawImage=function(img,...args){draws.push({size:[img.width,img.height],blend:this.globalCompositeOperation,alpha:this.globalAlpha,filter:this.filter,crop:args.slice(0,4)});return draw(img,...args);};
  ctx.fillRect=function(...args){if(this.globalCompositeOperation==="lighter")shines.push([this.fillStyle,this.globalAlpha]);return fill(...args);};
  const oldStart=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){voices.push([this.buffer.length,this.buffer.numberOfChannels,this.buffer.sampleRate]);return oldStart.apply(this,a);};
  canvas.addEventListener("pointerdown",e=>view.unlock(e));const input=INPUT.bindLocalDuelInput(window,{p1Assist:true});
  function init(){const w=D.createLocalDuel({createActor:A.createLocalStockActor,mode:40,fightTime:-1,stage:S.XIANSHI_STAGE});return {...w,p1:{...w.p1,qi:0,hpMax:1000,fzqi:100},p2:{...w.p2,qi:0,hpMax:1000}};}
  let world=init(),assist=W.newTrainingByakuya(),events=[],hits=[],path=[],rows=[],paused=false,actorPaint=0,flyPaint=0,shadowPaint=0;
  const base=A.makeLocalStockStep({narutoJ:N,capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump","ground-j1","guard"]}});
  function frame(){
   const keys=input.sample(),prior=world,animation=(world.outerTick+1)%2===0;
   const lane=W.beginTrainingByakuyaWall(assist,{input:keys[0],paused,effectAnimation:animation,media:pack,stage:world.stage});
   if(!paused)world=D.stepLocalDuel(world,keys,{trackQi:true,pauseWorld:lane.pauseWorld,
    stepActor(a,v,k,c){if(a.active==="byakuya-assist-hurt")return W.stepByakuyaAssistVictim(a,c);if(a.active==="byakuya-guard-break")return C.stepByakuyaGuardBreak(a,c);if(a.byakuyaResume&&c.animation)a={...a,byakuyaResume:false,canBeHit:true,isAllowBeHit:true};
     const next=base(a.slot==="p1"?lane.beforeActor(a):a,v,k,c);return a.slot==="p1"?lane.afterActor(next,c.animation):next;},
    pushBodies:PAIR.pushLocalStockBodies,beforeContacts:lane.beforeContacts,resolveContacts(a,v,c){return lane.afterContacts(PAIR.resolveLocalStockContacts(a,v,c),c);}
   });
   const done=lane.finish();assist=done.state;events.push(...done.evidence.events);hits.push(...done.evidence.contacts);
   if(world.p2.frame!==path.at(-1))path.push(world.p2.frame);
   if(!paused){rows.push([world.outerTick,world.tick,assist.actor?.frame??null,world.p2.frame,world.p2.x,world.p2.active,world.p2.isApplyG]);view.consume(done.evidence,{animation,battle:world,previous:prior,worldRan:prior.tick!==world.tick});}
   ctx.fillStyle="#9da4ae";ctx.fillRect(0,0,800,600);ctx.fillStyle="#715e44";ctx.fillRect(0,570,800,30);
   const old=draws.length;view.draw(ctx,assist);view.shine(ctx);if(world.p2.active==="byakuya-assist-hurt")flyPaint++;
   actorPaint+=draws.slice(old).filter(z=>z.size.join()==="614,1243"&&z.alpha===1).length;shadowPaint+=draws.slice(old).filter(z=>z.size.join()==="614,1243"&&z.alpha>0&&z.alpha<1).length;
  }
  window.byakuyaTest={advance(n){for(let i=0;i<n;i++)frame();return this.read();},
   read(){return {actor:assist.actor,child:assist.child,watching:assist.watching,events,hits,path,rows,hp:[world.p1.hp,world.p2.hp],qi:[world.p1.qi,world.p2.qi],fz:world.p1.fzqi,phase:world.p2.active,gravity:world.p2.isApplyG,x:[world.p1.x,world.p2.x],y:world.p2.y,tick:world.tick,effects:assist.effects.length,actorPaint,flyPaint,shadowPaint,voices,shines,childPaint:draws.filter(z=>z.size.join()==="614,1243"&&z.crop[2]!==612).length,rootPaint:draws.filter(z=>z.size.join()==="614,1243"&&z.crop[2]===612).length};},
   pause(v){paused=v;},reset(){world=init();assist=W.newTrainingByakuya();events=[];hits=[];path=[];rows=[];actorPaint=flyPaint=shadowPaint=0;draws.length=0;voices.length=0;shines.length=0;input.reset();view.dispose();view=MEDIA.createTrainingByakuyaAssistMedia({byakuya:pack},{rng:()=>.5});},
   dispose(){input.teardown();view.dispose();pack.dispose();}
  };
  const a={kind:"byakuya-attacker",x:120,y:540,direct:1,frame:5};
  const target={...world.p2,x:120,y:570,cachedBodyFrame:1,frame:1,facing:1,grounded:true,hp:1000};
  const marker=actor.hit(5),loc=FJ.readStockFirstJFrame("naruto",1).body,edge=a.x+marker.x+marker.width-loc.x;
  const front={...GUARD.createStockGuard({...target,x:120,facing:-1},{freshIdle:true}),x:120,y:570,slot:"p2",active:"guard",alive:true,grounded:true,frame:1018,cachedBodyFrame:1018,actionState:20,pose:"guard",defenseActive:true,isDefensing:true,canBeHit:true,energy:100};
  const hit=C.sampleTrainingByakuyaContact(pack,a,target,{animation:true,stage:S.XIANSHI_STAGE});
  function guardCase(energy){const v={...front,energy,hp:1000,qi:0},c=C.sampleTrainingByakuyaContact(pack,a,v,{animation:true,stage:S.XIANSHI_STAGE}),after=C.applyTrainingByakuyaGuard(v,c);return {kind:c.kind,hp:after.hp,energy:after.energy,hold:after.defenseHold||after.byakuyaHurtHold,gap:after.hitGap,vecX:after.vecX,replay:C.applyTrainingByakuyaGuard(v,c),forged:C.applyTrainingByakuyaGuard(v,{...c})};}
  const sample=d=>C.sampleTrainingByakuyaContact(pack,a,{...target,x:edge+d},{animation:true,stage:S.XIANSHI_STAGE});
  const checker={kind:"byakuya-assist",x:100,y:570,direct:1,frame:50,checking:true},check=actor.check(50),edgeCheck=checker.x+check.x+check.width-loc.x,checkAt=d=>C.sampleTrainingByakuyaCheck(pack,checker,{...target,x:edgeCheck+d},{stage:S.XIANSHI_STAGE});
  ctx.clearRect(0,0,800,600);actor.drawActor(ctx,52,350,400,1);const px=ctx.getImageData(0,0,800,600).data;
  let visible=0,outsideMask=0;for(let i=0;i<px.length;i+=4)if(px[i+3]){visible++;const x=(i/4)%800,y=Math.floor(i/4/800);if(x<335||x>399||y<337||y>407)outsideMask++;}
  ctx.clearRect(0,0,800,600);actor.drawAttacker(ctx,9,350,400,1);const a9=ctx.getImageData(0,0,800,600).data;
  ctx.clearRect(0,0,800,600);actor.drawAttacker(ctx,13,350,400,1);const a13=ctx.getImageData(0,0,800,600).data;let fade=0;for(let i=3;i<a9.length;i+=4)if(a9[i]>20&&Math.abs(a13[i]-a9[i]*.25)<=1)fade++;
  return {visible,outsideMask,fade,hit,guard:guardCase(10),break:guardCase(9.999),marker,check,face:[actor.face("small").width,actor.face("big").width],near:sample(-.125),far:sample(.001),checkNear:checkAt(-.125),checkFar:checkAt(.001),
   cues:[[...actor.sounds(19)],[...actor.childSounds(1)]].flat().map(({id,buffer:v})=>[id,v.length,v.numberOfChannels,v.sampleRate,v.getChannelData(0).some(x=>Math.abs(x)>.005)]),
   marks:[4,5,6,7,8,9,10].map(f=>[f,!!actor.hit(f)])};
 });
 console.log("source",JSON.stringify(source));
 assert.deepEqual(source.face,[50,245]);assert(source.visible>100&&source.outsideMask===0&&source.fade>100&&source.near&&source.far===null&&source.checkNear&&source.checkFar===null);
 assert.equal(source.hit.kind,"hit");assert.equal(source.hit.hitType,11);assert.equal(source.hit.hpAfter,950);
 assert.deepEqual(source.guard,{kind:"block",hp:997.5,energy:0,hold:10,gap:4,vecX:0,replay:null,forged:null});
 assert.deepEqual(source.break,{kind:"break",hp:992.5,energy:0,hold:42,gap:4,vecX:5,replay:null,forged:null});
 assert.deepEqual(source.marks,[[4,false],[5,true],[6,true],[7,true],[8,true],[9,false],[10,false]]);
 assert.deepEqual(source.cues,[[4,27516,2,22050,true],[9,86700,2,22050,true]]);
 await p.locator("canvas").click({position:{x:10,y:10}});const step=n=>p.evaluate(n=>window.byakuyaTest.advance(n),n);
 await step(6);await p.keyboard.down("o");let r=await step(4);await p.keyboard.up("o");assert(r.actor);
 while(r.actor?.frame<19)r=await step(1);assert.equal(r.actor.frame,19);const frozen=r.tick;
 await p.evaluate(()=>window.byakuyaTest.pause(true));r=await step(20);assert.equal(r.actor.frame,19);assert.equal(r.tick,frozen);
 await p.evaluate(()=>window.byakuyaTest.pause(false));while(r.actor?.frame<47)r=await step(1);assert(r.tick-frozen<=1);
 r=await step(450);console.log("good",JSON.stringify({hits:r.hits,hp:r.hp,qi:r.qi,events:r.events,actorPaint:r.actorPaint,shadowPaint:r.shadowPaint,hurtTicks:r.flyPaint,voices:r.voices,x:r.x,path:r.path}));
 const held=r.rows.filter(z=>z[5]==="byakuya-assist-hurt"),disabled=held.filter(z=>!z[6]);console.log("held",held.length,"disabled",disabled.length,"gravity",r.gravity,"rootPaint",r.rootPaint,"childPaint",r.childPaint,"fadePaint",r.shadowPaint);
 assert.deepEqual(r.hp,[1000,950]);assert.deepEqual(r.qi,[7.5,4]);assert.deepEqual(r.hits.map(h=>[h.sourceFrame,h.hitType,h.kind,h.hpAfter,h.freeze]),[[5,11,"hit",950,24]]);
 assert(held.length>100&&held.every(z=>z[3]===1033)&&disabled.length>70&&r.gravity===true);
 const eventOrder=r.events.map(e=>e.type);
 assert(eventOrder.indexOf("retire")<eventOrder.indexOf("attacker-end")&&eventOrder.indexOf("attacker-end")<eventOrder.indexOf("attacker-retire"));
 assert(r.events.some(e=>e.type==="success-branch"&&e.frame===52&&e.from===50)&&r.events.some(e=>e.type==="attacker-stop"&&e.frame===9)&&r.events.some(e=>e.type==="hurt-state-watch"&&e.disableGravity)&&r.events.some(e=>e.type==="attacker-retire"&&e.frame===14)&&r.events.some(e=>e.type==="retire"&&e.frame===84));
 assert([27516,86700,5344].every(n=>r.voices.some(v=>v[0]===n))&&r.actor===null&&r.child===null&&!r.watching&&r.effects===0&&r.rootPaint>100&&r.childPaint>100&&r.shadowPaint>=3);
 await p.evaluate(()=>window.byakuyaTest.reset());await p.locator("canvas").click({position:{x:10,y:10}});await step(6);await p.keyboard.down("ArrowDown");await step(8);
 await p.keyboard.down("o");r=await step(4);await p.keyboard.up("o");r=await step(450);await p.keyboard.up("ArrowDown");console.log("guard",JSON.stringify({hits:r.hits,hp:r.hp,voices:r.voices,events:r.events,x:r.x}));
 assert.deepEqual(r.hp,[1000,997.5]);assert.deepEqual(r.hits.map(h=>[h.sourceFrame,h.kind,h.energyCost,h.energyAfter]),[[5,"block",10,90]]);
 assert(r.events.some(e=>e.type==="hurt-state-watch"&&!e.disableGravity&&e.targetState===20)&&r.events.some(e=>e.type==="attacker-end"&&e.targetState===20)&&!r.events.some(e=>e.type==="gravity-disabled"));
 assert(r.voices.some(v=>v[0]===14842)&&!r.voices.some(v=>v[0]===5344)&&r.child===null&&!r.watching);
 await p.evaluate(()=>window.byakuyaTest.reset());await p.locator("canvas").click({position:{x:10,y:10}});await step(6);
 await p.keyboard.down("o");r=await step(4);await p.keyboard.up("o");while(!r.child)r=await step(1);
 const originalX=r.x[1];await p.keyboard.down("ArrowRight");r=await step(4);await p.keyboard.up("ArrowRight");assert(r.x[1]>originalX&&Math.abs(r.child.x-r.x[1])<.001&&r.child.y===r.y-30);
 r=await step(350);assert.deepEqual(r.hp,[1000,950]);assert(r.actor===null&&r.child===null);
 console.log("follow",JSON.stringify({originalX,targetX:r.x[1],hit:r.hits[0].sourceFrame}));
 await p.evaluate(()=>window.byakuyaTest.reset());await p.locator("canvas").click({position:{x:10,y:10}});await step(6);
 await p.keyboard.down("a");r=await step(4);await p.keyboard.down("o");r=await step(4);await p.keyboard.up("o");await p.keyboard.up("a");r=await step(380);
 console.log("evade",JSON.stringify({hits:r.hits,hp:r.hp,events:r.events,x:r.x,shadowPaint:r.shadowPaint}));
 assert.deepEqual(r.hp,[1000,1000]);assert(!r.hits.length&&r.events.some(e=>e.type==="failure-branch"&&e.frame===53)&&!r.events.some(e=>e.type==="success-branch")&&r.events.some(e=>e.type==="retire"&&e.frame===84)&&r.actor===null&&r.child===null&&r.effects===0);
 const rejected=[];
 for(const route of ["stock-byakuya-assist/actor.png","stock-byakuya-assist/byakuya-b.png","stock-byakuya-assist/sound-4.wav","stock-byakuya-assist/sound-9.wav","kon-effects/portal.png","kon-audio/kon-portal.wav","stock-catch-hit/catch-hit.png","stock-catch-hit/catch-hit.wav","stock-heavy-guard/guard.png","stock-heavy-guard/guard.wav"]){
  const path="**/assets/"+route;assert(await p.evaluate(r=>fetch(new URL("../assets/"+r,location.href)).then(z=>z.ok),route),route);
  await p.route(path,z=>z.abort());assert(await p.evaluate(async()=>!(await(await import("./original-training-byakuya-assist-resources.mjs")).loadTrainingByakuyaAssistResources({id:"byakuya",seat:1}))),route);await p.unroute(path);rejected.push(route);
 }
 console.log("rejected",JSON.stringify(rejected));
 await p.evaluate(()=>window.byakuyaTest.dispose());assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);
}finally{await b.close();}
