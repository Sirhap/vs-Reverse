import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block",viewport:{width:840,height:610}}),outside=[],errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();outside.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-madara-assist.mjs",url).href);
 const source=await p.evaluate(async()=>{
  const [M,R,W,C,D,A,PAIR,INPUT,MEDIA,S,N,FJ,V,GUARD]=await Promise.all([
   "original-stock-madara-assist","original-training-madara-assist-resources","stock-madara-assist-clock","stock-madara-assist-contact","local-duel-state","local-duel-actors","local-duel-contact","local-duel-input",
   "stock-training-madara-assist-media","xianshi-stage","stock-naruto-j","stock-first-j","stock-naruto-ground-u-fly","stock-guard"].map(v=>import("./"+v+".mjs")));
  const pack=await R.loadTrainingMadaraAssistResources({id:"madara",seat:1});
  const actor=pack?.actor;let view=MEDIA.createTrainingMadaraAssistMedia({madara:pack},{rng:()=>.5});
  if(!M.isOriginalMadaraAssist(actor)||!view)throw Error("Original Madara source not admitted");
  const canvas=document.createElement("canvas");canvas.width=800;canvas.height=600;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx),fill=ctx.fillRect.bind(ctx),draws=[],voices=[],shines=[];
  ctx.drawImage=function(img,...args){draws.push({size:[img.width,img.height],blend:this.globalCompositeOperation,filter:this.filter});return draw(img,...args);};
  ctx.fillRect=function(...args){if(this.globalCompositeOperation==="lighter")shines.push([this.fillStyle,this.globalAlpha]);return fill(...args);};
  const oldStart=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){voices.push([this.buffer.length,this.buffer.numberOfChannels,this.buffer.sampleRate]);return oldStart.apply(this,a);};
  canvas.addEventListener("pointerdown",e=>view.unlock(e));const input=INPUT.bindLocalDuelInput(window,{p1Assist:true});
  function init(){const w=D.createLocalDuel({createActor:A.createLocalStockActor,mode:40,fightTime:-1,stage:S.XIANSHI_STAGE});return {...w,p1:{...w.p1,qi:0,hpMax:1000,fzqi:100},p2:{...w.p2,qi:0,hpMax:1000}};}
  let world=init(),assist=W.newTrainingMadara(),events=[],hits=[],path=[],rows=[],paused=false,actorPaint=0,flyPaint=0,firePaint=0;
  const base=A.makeLocalStockStep({narutoJ:N,capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump","ground-j1","guard"]}});
  function frame(){
   const keys=input.sample(),prior=world,animation=(world.outerTick+1)%2===0;
   const lane=W.beginTrainingMadaraWall(assist,{input:keys[0],paused,effectAnimation:animation,media:pack,stage:world.stage});
   if(!paused)world=D.stepLocalDuel(world,keys,{trackQi:true,pauseWorld:lane.pauseWorld,
    stepActor(a,v,k,c){if(a.active==="madara-assist-hurt")return W.stepMadaraAssistVictim(a,c);if(a.active==="madara-guard-break")return C.stepMadaraGuardBreak(a,c);if(a.madaraResume&&c.animation)a={...a,madaraResume:false,canBeHit:true,isAllowBeHit:true};
     const next=base(a.slot==="p1"?lane.beforeActor(a):a,v,k,c);return a.slot==="p1"?lane.afterActor(next,c.animation):next;},
    pushBodies:PAIR.pushLocalStockBodies,beforeContacts:lane.beforeContacts,resolveContacts(a,v,c){return lane.afterContacts(PAIR.resolveLocalStockContacts(a,v,c),c);}
   });
   const done=lane.finish();assist=done.state;events.push(...done.evidence.events);hits.push(...done.evidence.contacts);
   if(world.p2.frame!==path.at(-1))path.push(world.p2.frame);
   if(!paused){rows.push([world.outerTick,world.tick,assist.actor?.frame??null,world.p2.frame,world.p2.x]);view.consume(done.evidence,{animation,battle:world,previous:prior,worldRan:prior.tick!==world.tick});}
   ctx.fillStyle="#9da4ae";ctx.fillRect(0,0,800,600);ctx.fillStyle="#715e44";ctx.fillRect(0,570,800,30);
   const old=draws.length;view.draw(ctx,assist);view.shine(ctx);if(view.drawReaction(ctx,world.p2))flyPaint++;
   actorPaint+=draws.slice(old).filter(z=>z.size.join()==="120,2705").length;firePaint+=draws.slice(old).filter(z=>z.filter==="brightness(0)").length;
  }
  window.madaraTest={advance(n){for(let i=0;i<n;i++)frame();return this.read();},
   read(){return {actor:assist.actor,attackers:assist.attackers,events,hits,path,rows,hp:[world.p1.hp,world.p2.hp],qi:[world.p1.qi,world.p2.qi],fz:world.p1.fzqi,phase:world.p2.active,x:[world.p1.x,world.p2.x],y:world.p2.y,tick:world.tick,effects:assist.effects.length,actorPaint,flyPaint,firePaint,voices,shines,draws:draws.filter(z=>z.size.join()==="435,268").length};},
   pause(v){paused=v;},reset(){world=init();assist=W.newTrainingMadara();events=[];hits=[];path=[];rows=[];actorPaint=flyPaint=firePaint=0;draws.length=0;voices.length=0;shines.length=0;input.reset();view.dispose();view=MEDIA.createTrainingMadaraAssistMedia({madara:pack},{rng:()=>.5});},
   dispose(){input.teardown();view.dispose();pack.dispose();}
  };
  const a={kind:"madara-attacker",x:100,y:484,direct:1,ownerX:50,frame:27,isAttacking:true};
  const target={...world.p2,y:570,cachedBodyFrame:1,frame:1,facing:1,grounded:true,hp:1000};
  const marker=actor.hit(27),loc=FJ.readStockFirstJFrame("naruto",1).body,edge=a.x+marker.x+marker.width-loc.x;
  const front={...GUARD.createStockGuard({...target,x:120,facing:-1},{freshIdle:true}),x:120,y:570,slot:"p2",active:"guard",alive:true,grounded:true,frame:1018,cachedBodyFrame:1018,actionState:20,pose:"guard",defenseActive:true,isDefensing:true,canBeHit:true};
  function guardCase(frame,energy){const v={...front,energy,hp:1000,qi:0},c=C.sampleTrainingMadaraContact(pack,{...a,frame},v,{animation:true,stage:S.XIANSHI_STAGE}),after=C.applyTrainingMadaraGuard(v,c);return {kind:c.kind,hp:after.hp,energy:after.energy,hold:after.defenseHold||after.madaraHurtHold,gap:after.hitGap,vecX:after.vecX,replay:C.applyTrainingMadaraGuard(v,c),forged:C.applyTrainingMadaraGuard(v,{...c})};}
  const sample=d=>C.sampleTrainingMadaraContact(pack,a,{...target,x:edge+d},{animation:true,stage:S.XIANSHI_STAGE});
  const v={...target,x:120},hit=C.sampleTrainingMadaraContact(pack,a,v,{animation:true,stage:S.XIANSHI_STAGE}),fly=V.beginStockNarutoMadaraFly(v,hit);
  ctx.clearRect(0,0,800,600);actor.drawAttacker(ctx,1,400,400,1);const px=ctx.getImageData(0,0,800,600).data;
  return {marker,face:[actor.face("small").width,actor.face("big").width],near:sample(-.125),far:sample(.001),flyHp:fly?.state.hp,flyReplay:V.beginStockNarutoMadaraFly(v,hit),guard:guardCase(7,90),break:guardCase(7,89.999),
   whitePixels:px.filter((v,i)=>i%4===3&&v>0&&px[i-1]===255&&px[i-2]===255&&px[i-3]===255).length,
   cues:[actor.sounds(20)[0].buffer,actor.attackerSound(5),actor.attackerSound(15)].map(v=>[v.length,v.numberOfChannels,v.sampleRate,v.getChannelData(0).some(x=>Math.abs(x)>.005)]),
   marks:[6,7,9,10,14,15,26,27,30,31,39,51].map(f=>[f,actor.hit(f)?.id??null])};
 });
 assert.deepEqual(source.face,[50,245]);assert(source.whitePixels>1000&&source.far===null&&Math.abs(source.near.hitRect.width-.125)<1e-6&&source.flyHp===900&&source.flyReplay===null);
 assert.deepEqual(source.guard,{kind:"block",hp:999,energy:0,hold:10,gap:4,vecX:0,replay:null,forged:null});
 assert.deepEqual(source.break,{kind:"break",hp:997,energy:0,hold:42,gap:4,vecX:5,replay:null,forged:null});
 assert.deepEqual(source.cues,[[12096,1,11025,true],[4130,1,11025,true],[15752,1,11025,true]]);
 assert.deepEqual(source.marks,[[6,null],[7,"atm1"],[9,"atm1"],[10,null],[14,null],[15,"atm2"],[26,"atm2"],[27,"atm3"],[30,"atm3"],[31,null],[39,null],[51,null]]);
 console.log("source",JSON.stringify(source));
 await p.locator("canvas").click({position:{x:10,y:10}});const step=n=>p.evaluate(n=>window.madaraTest.advance(n),n);
 await step(6);await p.keyboard.down("o");let r=await step(4);await p.keyboard.up("o");assert(r.actor);
 while(r.actor?.frame<15)r=await step(1);assert.equal(r.actor.frame,15);const frozen=r.tick;
 await p.evaluate(()=>window.madaraTest.pause(true));r=await step(20);assert.equal(r.actor.frame,15);assert.equal(r.tick,frozen);
 await p.evaluate(()=>window.madaraTest.pause(false));while(r.actor?.frame<31)r=await step(1);assert(r.tick-frozen<=1);
 r=await step(500);console.log("good",JSON.stringify({hits:r.hits,hp:r.hp,qi:r.qi,events:r.events,actorPaint:r.actorPaint,flyPaint:r.flyPaint,firePaint:r.firePaint,voices:r.voices,x:r.x,path:r.path}));
 assert.deepEqual(r.hp,[1000,850]);assert.deepEqual(r.hits.map(h=>[h.sourceFrame,h.hitType,h.hpAfter]),[[7,3,980],[15,4,970],[19,4,960],[23,4,950],[27,7,850]]);
 assert.deepEqual(r.hits.map(h=>h.hitVO.hurtType),[0,0,0,0,1]);assert.deepEqual(r.qi,[22.5,12]);assert(r.path.includes(1033)&&r.path.includes(1046)&&r.path.includes(1079)&&r.flyPaint>50&&r.firePaint>30);
 const spawn=r.events.find(e=>e.type==="spawn");assert(spawn&&spawn.symbol===45&&spawn.x===617.1&&spawn.y===484&&!spawn.applyG);
 assert(r.events.some(e=>e.type==="just-hit"&&e.frame===12&&e.eligible)&&r.events.some(e=>e.type==="attacker-retire"&&e.frame===35)&&r.events.some(e=>e.type==="retire"&&e.frame===78));
 assert(r.actor===null&&r.attackers.length===0&&r.effects===0&&r.actorPaint>200);
 for(const n of [12096,4130,15752,51350,8064,16128,10944,8992])assert(r.voices.some(v=>v[0]===n),"source PCM "+n);
 await p.evaluate(()=>window.madaraTest.reset());await p.locator("canvas").click({position:{x:10,y:10}});await step(6);await p.keyboard.down("ArrowDown");await step(8);
 await p.keyboard.down("o");r=await step(4);await p.keyboard.up("o");r=await step(450);await p.keyboard.up("ArrowDown");console.log("guard",JSON.stringify({hits:r.hits,hp:r.hp,voices:r.voices,events:r.events,x:r.x}));
 assert.deepEqual(r.hp,[1000,999]);assert.equal(r.hits.length,1);assert.equal(r.hits[0].kind,"block");assert.equal(r.hits[0].energyCost,90);assert.equal(r.hits[0].energyAfter,10);
 assert(r.events.some(e=>e.type==="miss-branch"&&e.frame===39)&&r.events.some(e=>e.type==="attacker-retire"&&e.frame===51));assert(!r.voices.some(v=>v[0]===15752||v[0]===51350)&&r.firePaint===0);
 await p.evaluate(()=>window.madaraTest.reset());await p.locator("canvas").click({position:{x:10,y:10}});await step(6);
 await p.keyboard.down("o");r=await step(4);await p.keyboard.up("o");while(!r.attackers.length)r=await step(1);
 await p.keyboard.down("ArrowRight");await p.keyboard.down("Numpad2");r=await step(30);await p.keyboard.up("Numpad2");r=await step(400);await p.keyboard.up("ArrowRight");
 console.log("evade",JSON.stringify({hits:r.hits,hp:r.hp,events:r.events,x:r.x}));
 assert.deepEqual(r.hp,[1000,1000]);assert(r.hits.length===0&&r.events.some(e=>e.type==="miss-branch"&&e.frame===39)&&r.events.some(e=>e.type==="attacker-retire"&&e.frame===51)&&r.actor===null&&r.attackers.length===0&&r.effects===0);
 const rejected=[];
 for(const route of ["stock-madara-assist/actor.png","stock-madara-assist/madara-b.png","stock-madara-assist/sound-12.wav","stock-madara-assist/sound-19.wav","stock-madara-assist/sound-28.wav","garra-audio/garra-portal.wav","stock-heavy-hit-effects/heavy-hit.png","stock-light-magic-hit-effects/light-magic-hit.png","stock-light-magic-guard/magic.png","zhao3-contact-fx/guard-554.png","stock-rukia-fire/fire-825.png","stock-fire-guard/guard.png","stock-naruto-air-u-hurt/naruto.png"]){
  const path="**/assets/"+route;assert(await p.evaluate(r=>fetch(new URL("../assets/"+r,location.href)).then(z=>z.ok),route),route);
  await p.route(path,z=>z.abort());assert(await p.evaluate(async()=>!(await(await import("./original-training-madara-assist-resources.mjs")).loadTrainingMadaraAssistResources({id:"madara",seat:1}))),route);
  await p.unroute(path);rejected.push(route);
 }
 console.log("rejected",JSON.stringify(rejected));
 await p.evaluate(()=>window.madaraTest.dispose());assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);
}finally{await b.close();}
