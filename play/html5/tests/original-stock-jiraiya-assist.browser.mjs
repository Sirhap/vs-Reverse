import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block",viewport:{width:840,height:610}}),outside=[],errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();outside.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-jiraiya-assist.mjs",url).href);
 const source=await p.evaluate(async()=>{
  const [M,R,W,C,D,A,PAIR,INPUT,MEDIA,S,N,FJ,V,GUARD]=await Promise.all([
   "original-stock-jiraiya-assist","original-training-jiraiya-assist-resources","stock-jiraiya-assist-clock","stock-jiraiya-assist-contact","local-duel-state","local-duel-actors","local-duel-contact","local-duel-input",
   "stock-training-jiraiya-assist-media","xianshi-stage","stock-naruto-j","stock-first-j","stock-naruto-ground-u-fly","stock-guard"].map(v=>import("./"+v+".mjs")));
  const pack=await R.loadTrainingJiraiyaAssistResources({id:"jiraiya",seat:1});
  const actor=pack?.actor;let view=MEDIA.createTrainingJiraiyaAssistMedia({jiraiya:pack},{rng:()=>.5});
  if(!M.isOriginalJiraiyaAssist(actor)||!view)throw Error("Original Jiraiya source not admitted");
  const canvas=document.createElement("canvas");canvas.width=800;canvas.height=600;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx),fill=ctx.fillRect.bind(ctx),draws=[],voices=[],shines=[];
  ctx.drawImage=function(img,...args){draws.push({size:[img.width,img.height],blend:this.globalCompositeOperation});return draw(img,...args);};
  ctx.fillRect=function(...args){if(this.globalCompositeOperation==="lighter")shines.push([this.fillStyle,this.globalAlpha]);return fill(...args);};
  const oldStart=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){voices.push([this.buffer.length,this.buffer.numberOfChannels,this.buffer.sampleRate]);return oldStart.apply(this,a);};
  canvas.addEventListener("pointerdown",e=>view.unlock(e));const input=INPUT.bindLocalDuelInput(window,{p1Assist:true});
  function init(){const w=D.createLocalDuel({createActor:A.createLocalStockActor,mode:40,fightTime:-1,stage:S.XIANSHI_STAGE});return {...w,p1:{...w.p1,qi:0,hpMax:1000,fzqi:100},p2:{...w.p2,qi:0,hpMax:1000}};}
  let world=init(),assist=W.newTrainingJiraiya(),events=[],hits=[],path=[],rows=[],paused=false,actorPaint=0,flyPaint=0;
  const base=A.makeLocalStockStep({narutoJ:N,capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump","ground-j1","guard"]}});
  function frame(){
   const keys=input.sample(),prior=world,animation=(world.outerTick+1)%2===0;
   const lane=W.beginTrainingJiraiyaWall(assist,{input:keys[0],paused,effectAnimation:animation,media:pack,stage:world.stage});
   if(!paused)world=D.stepLocalDuel(world,keys,{trackQi:true,pauseWorld:lane.pauseWorld,
    stepActor(a,v,k,c){if(a.active==="jiraiya-assist-hurt")return W.stepJiraiyaAssistVictim(a,c);if(a.active==="jiraiya-guard-break")return C.stepJiraiyaGuardBreak(a,c);if(a.jiraiyaResume&&c.animation)a={...a,jiraiyaResume:false,canBeHit:true,isAllowBeHit:true};
     const next=base(a.slot==="p1"?lane.beforeActor(a):a,v,k,c);return a.slot==="p1"?lane.afterActor(next,c.animation):next;},
    pushBodies:PAIR.pushLocalStockBodies,beforeContacts:lane.beforeContacts,resolveContacts(a,v,c){return lane.afterContacts(PAIR.resolveLocalStockContacts(a,v,c),c);}
   });
   const done=lane.finish();assist=done.state;events.push(...done.evidence.events);hits.push(...done.evidence.contacts);
   if(world.p2.frame!==path.at(-1))path.push(world.p2.frame);
   if(!paused){rows.push([world.outerTick,world.tick,assist.actor?.frame??null,world.p2.frame,world.p2.x]);view.consume(done.evidence,{animation,battle:world,previous:prior,worldRan:prior.tick!==world.tick});}
   ctx.fillStyle="#9da4ae";ctx.fillRect(0,0,800,600);ctx.fillStyle="#715e44";ctx.fillRect(0,570,800,30);
   const old=draws.length;view.draw(ctx,assist);view.shine(ctx);if(view.drawReaction(ctx,world.p2))flyPaint++;
   actorPaint+=draws.slice(old).filter(z=>z.size.join()==="267,3142").length;
  }
  window.jiraiyaTest={advance(n){for(let i=0;i<n;i++)frame();return this.read();},
   read(){return {actor:assist.actor,events,hits,path,rows,hp:[world.p1.hp,world.p2.hp],qi:[world.p1.qi,world.p2.qi],fz:world.p1.fzqi,phase:world.p2.active,x:[world.p1.x,world.p2.x],y:world.p2.y,tick:world.tick,effects:assist.effects.length,actorPaint,flyPaint,voices,shines,draws:draws.filter(z=>z.size.join()==="435,268").length};},
   pause(v){paused=v;},reset(){world=init();assist=W.newTrainingJiraiya();events=[];hits=[];path=[];rows=[];actorPaint=flyPaint=0;draws.length=0;voices.length=0;shines.length=0;input.reset();view.dispose();view=MEDIA.createTrainingJiraiyaAssistMedia({jiraiya:pack},{rng:()=>.5});},
   dispose(){input.teardown();view.dispose();pack.dispose();}
  };
  const a={kind:"jiraiya-assist",x:100,y:570,direct:1,frame:67,isAttacking:true};
  const target={...world.p2,y:570,cachedBodyFrame:1,frame:1,facing:1,grounded:true,hp:1000};
  const marker=actor.hit(67),loc=FJ.readStockFirstJFrame("naruto",1).body,edge=a.x+marker.x+marker.width-loc.x;
  const front={...GUARD.createStockGuard({...target,x:180,facing:-1},{freshIdle:true}),x:180,y:570,slot:"p2",active:"guard",alive:true,grounded:true,frame:1018,cachedBodyFrame:1018,actionState:20,pose:"guard",defenseActive:true,isDefensing:true,canBeHit:true};
  function guardCase(frame,energy){const v={...front,energy,hp:1000,qi:0},c=C.sampleTrainingJiraiyaContact(pack,{...a,frame},v,{animation:true,stage:S.XIANSHI_STAGE}),after=C.applyTrainingJiraiyaGuard(v,c);
   return {kind:c.kind,hp:after.hp,energy:after.energy,hold:after.defenseHold||after.jiraiyaHurtHold,gap:after.hitGap,vecX:after.vecX,replay:C.applyTrainingJiraiyaGuard(v,c),forged:C.applyTrainingJiraiyaGuard(v,{...c})};}
  const filters=[12,19,32,33,34,35,36,37,38,39,67].map(f=>{ctx.clearRect(0,0,800,600);actor.drawActor(ctx,f,400,400,1);const a=ctx.getImageData(0,0,800,600).data;return [f,a.filter((v,i)=>i%4===3&&v>0).length,a.filter((v,i)=>i%4===3&&v>0&&v<255).length];});
  const sample=d=>C.sampleTrainingJiraiyaContact(pack,a,{...target,x:edge+d},{animation:true,stage:S.XIANSHI_STAGE});
  const v={...target,x:180},hit=C.sampleTrainingJiraiyaContact(pack,a,v,{animation:true,stage:S.XIANSHI_STAGE}),fly=V.beginStockNarutoJiraiyaFly(v,hit);
  ctx.clearRect(0,0,800,600);actor.drawActor(ctx,67,300,570,1);const pixels=ctx.getImageData(0,0,800,600).data;
  return {filters,guard4:guardCase(45,10),guard5:guardCase(67,10),break4:guardCase(45,9.999),break5:guardCase(67,9.999),marker,face:[actor.face("small").width,actor.face("big").width],near:sample(-.125),far:sample(.001),flyHp:fly?.state.hp,flyReplay:V.beginStockNarutoJiraiyaFly(v,hit),forged:V.beginStockNarutoJiraiyaFly(v,{...hit}),
   pixels:pixels.filter((v,i)=>i%4===3&&v>0).length,
   cues:[41].map(f=>{const v=actor.sound(f);return [v.length,v.numberOfChannels,v.sampleRate,v.getChannelData(0).some(x=>Math.abs(x)>.005)];}),
   marks:[44,45,63,64,66,67,69,70].map(f=>[f,actor.hit(f)?.id??null])};
 });
 assert.deepEqual(source.face,[50,245]);assert.deepEqual(source.cues,[[7933,1,11025,true]]);
 assert(source.pixels>10000&&source.far===null&&Math.abs(source.near.hitRect.width-.125)<1e-6&&source.flyHp===950&&source.flyReplay===null&&source.forged===null);
 assert.deepEqual(source.marks,[[44,null],[45,"atm1"],[63,"atm1"],[64,null],[66,null],[67,"atm2"],[69,"atm2"],[70,null]]);
 assert(source.filters.filter(f=>f[0]>=34&&f[0]<=36).every(f=>f[1]===0));assert(source.filters.filter(f=>[32,33,37,38].includes(f[0])).every(f=>f[1]>1000&&f[2]>500));
 assert.deepEqual(source.guard4,{kind:"block",hp:997.5,energy:0,hold:5,gap:4,vecX:3,replay:null,forged:null});
 assert.deepEqual(source.guard5,{kind:"block",hp:997.5,energy:0,hold:10,gap:8,vecX:15,replay:null,forged:null});
 assert.deepEqual(source.break4,{kind:"break",hp:992.5,energy:0,hold:42,gap:4,vecX:5,replay:null,forged:null});
 assert.deepEqual(source.break5,{kind:"break",hp:992.5,energy:0,hold:42,gap:10,vecX:10,replay:null,forged:null});
 console.log("source",JSON.stringify(source));
 await p.locator("canvas").click({position:{x:10,y:10}});const step=n=>p.evaluate(n=>window.jiraiyaTest.advance(n),n);
 await step(6);await p.keyboard.down("o");let r=await step(4);await p.keyboard.up("o");assert(r.actor);
 while(r.actor?.frame<10)r=await step(1);assert.equal(r.actor.frame,10);const frozen=r.tick;
 await p.evaluate(()=>window.jiraiyaTest.pause(true));r=await step(20);assert.equal(r.actor.frame,10);assert.equal(r.tick,frozen);
 await p.evaluate(()=>window.jiraiyaTest.pause(false));while(r.actor?.frame<30)r=await step(1);assert(r.tick-frozen<=1);
 await p.keyboard.down("o");r=await step(480);await p.keyboard.up("o");
 console.log("good",JSON.stringify({hits:r.hits,hp:r.hp,qi:r.qi,events:r.events,path:r.path,actorPaint:r.actorPaint,flyPaint:r.flyPaint,voices:r.voices,fx:r.effects,phase:r.phase,x:r.x}));
 assert(r.events.some(e=>e.type==="retire"&&e.frame===85)&&r.actor===null&&r.effects===0&&r.actorPaint>100&&r.flyPaint>20);
 assert.deepEqual(r.hits.map(h=>h.sourceFrame),[45,49,53,57,61,67]);
 assert.deepEqual(r.hits.map(h=>h.hitType),[4,4,4,4,4,5]);assert.deepEqual(r.hp,[1000,700]);assert.deepEqual(r.qi,[45,24]);
 assert([1033,1046,1051,1061,1070,1079,1].every(f=>r.path.includes(f)));assert(r.voices.some(v=>v[0]===7933)&&r.voices.some(v=>v[0]===17952));
 assert(r.events.filter(e=>e.type==="call").length===1&&r.events.filter(e=>e.type==="portal").every(e=>e.symbol===776&&e.sound===10));
 const good=r;
 await p.evaluate(()=>window.jiraiyaTest.reset());await p.locator("canvas").click({position:{x:10,y:10}});await step(6);await p.keyboard.down("ArrowDown");await step(8);
 await p.keyboard.down("o");r=await step(4);await p.keyboard.up("o");r=await step(480);await p.keyboard.up("ArrowDown");
 console.log("guard",JSON.stringify({hits:r.hits,hp:r.hp,voices:r.voices,x:r.x,actorPaint:r.actorPaint,flyPaint:r.flyPaint}));
 assert(r.hits.length>0&&r.hits.every(c=>c.kind==="block"&&c.energyCost===10));assert(r.hp[1]===1000-2.5*r.hits.length);
 const block=r;
 await p.evaluate(()=>window.jiraiyaTest.reset());await p.locator("canvas").click({position:{x:10,y:10}});await step(6);
 await p.keyboard.down("o");r=await step(4);await p.keyboard.up("o");while(r.actor?.frame<36)r=await step(1);
 // F36 tracks the target. Flee with real P2 keys immediately afterward.
 await p.keyboard.down("ArrowRight");await p.keyboard.down("Numpad2");r=await step(30);await p.keyboard.up("Numpad2");r=await step(450);await p.keyboard.up("ArrowRight");
 console.log("evade",JSON.stringify({hits:r.hits,hp:r.hp,events:r.events,x:r.x}));
 assert(r.hits.length===0&&r.hp[1]===1000&&r.actor===null&&r.effects===0);
 const rejected=[];
 for(const route of ["stock-jiraiya-assist/actor.png","stock-jiraiya-assist/jiraiya-b.png","stock-jiraiya-assist/sound-21.wav","garra-effects/naruto-portal.png","garra-audio/garra-portal.wav","stock-ground-dash-fx/dust.png","stock-ground-dash-fx/dash.wav","stock-light-magic-hit-effects/light-magic-hit.png","stock-light-magic-guard/magic.png","guard/naruto-guard-contact.wav","garra-effects/hit-type5.png","stock-heavy-guard/guard.png","stock-naruto-air-u-hurt/naruto.png"]){
  const path="**/assets/"+route;assert(await p.evaluate(r=>fetch(new URL("../assets/"+r,location.href)).then(z=>z.ok),route),route);
  await p.route(path,z=>z.abort());assert(await p.evaluate(async()=>!(await(await import("./original-training-jiraiya-assist-resources.mjs")).loadTrainingJiraiyaAssistResources({id:"jiraiya",seat:1}))),route);await p.unroute(path);rejected.push(route);
 }
 console.log("rejected",JSON.stringify(rejected));
 await p.evaluate(()=>window.jiraiyaTest.dispose());assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);
}finally{await b.close();}
