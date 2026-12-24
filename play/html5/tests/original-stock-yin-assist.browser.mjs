// Independently signed assist components in actual local city world.
// This is not ordinary menu admission or the later Arcade mission.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block",viewport:{width:840,height:610}}),outside=[],errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();outside.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-yin-assist.mjs",url).href);
 const source=await p.evaluate(async()=>{
  const [M,R,W,C,D,A,PAIR,INPUT,G,MEDIA,S,N,V,GUARD,FJ]=await Promise.all([
   "original-stock-yin-assist","original-training-yin-assist-resources","stock-yin-assist-clock","stock-yin-assist-contact","local-duel-state","local-duel-actors","local-duel-contact","local-duel-input",
   "original-mode21-garra-resources","stock-training-yin-assist-media","xianshi-stage","stock-naruto-j","stock-naruto-ground-u-fly","stock-guard","stock-first-j"].map(v=>import("./"+v+".mjs")));
  const [pack,garra]=await Promise.all([R.loadTrainingYinAssistResources({id:"yin",seat:1}),G.loadOriginalMode21GarraPacks({id:"garra",seat:2})]);
  const actor=pack?.actor;let view=MEDIA.createTrainingYinAssistMedia({yin:pack,garra},{rng:()=>.5});
  if(!M.isOriginalYinAssist(actor)||!view)throw Error("Original Yin source not admitted");
  const canvas=document.createElement("canvas");canvas.width=800;canvas.height=600;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx),draws=[],voices=[],shines=[];
  ctx.drawImage=function(img,...args){draws.push({size:[img.width,img.height],alpha:this.globalAlpha,blend:this.globalCompositeOperation});return draw(img,...args);};
  const fill=ctx.fillRect.bind(ctx);ctx.fillRect=function(...z){if(["lighter","darken"].includes(this.globalCompositeOperation))shines.push([this.globalCompositeOperation,this.fillStyle,this.globalAlpha]);return fill(...z);};
 const oldStart=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...a){voices.push([this.buffer.length,this.buffer.numberOfChannels,this.buffer.sampleRate]);return oldStart.apply(this,a);};
  canvas.addEventListener("pointerdown",e=>view.unlock(e));const input=INPUT.bindLocalDuelInput(window,{p1Assist:true});
  function init(){const w=D.createLocalDuel({createActor:A.createLocalStockActor,mode:40,fightTime:-1,stage:S.XIANSHI_STAGE});return {...w,p1:{...w.p1,qi:0,hpMax:1000,fzqi:100},p2:{...w.p2,qi:0,hpMax:1000}};}
  let world=init(),assist=W.newTrainingYin(),events=[],hits=[],path=[],rows=[],paused=false,actorPaint=0,flyPaint=0,guardPaint=0;
  const base=A.makeLocalStockStep({narutoJ:N,capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump","ground-j1","guard"]}});
  function frame(){
   const keys=input.sample(),prior=world,animation=(world.outerTick+1)%2===0;
   const lane=W.beginTrainingYinWall(assist,{input:keys[0],paused,effectAnimation:animation,media:pack,stage:world.stage});
   if(!paused)world=D.stepLocalDuel(world,keys,{trackQi:true,pauseWorld:lane.pauseWorld,
    stepActor(a,v,k,c){
     if(a.active==="yin-guard-break")return C.stepYinGuardBreak(a,c);
     if(a.yinResume&&c.animation)a={...a,yinResume:false,canBeHit:true,isAllowBeHit:true};
     const next=base(a.slot==="p1"?lane.beforeActor(a):a,v,k,c);return a.slot==="p1"?lane.afterActor(next,c.animation):next;
    },pushBodies:PAIR.pushLocalStockBodies,beforeContacts:lane.beforeContacts,
    resolveContacts(a,v,c){return lane.afterContacts(PAIR.resolveLocalStockContacts(a,v,c),c);}
   });
   const done=lane.finish();assist=done.state;events.push(...done.evidence.events);hits.push(...done.evidence.contacts);
   if(world.p2.frame!==path.at(-1))path.push(world.p2.frame);
   if(!paused){rows.push([world.outerTick,world.tick,assist.actor?.frame??null,world.p2.frame,world.p2.energy]);view.consume(done.evidence,{animation,battle:world,previous:prior,worldRan:prior.tick!==world.tick});}
   ctx.fillStyle="#9da4ae";ctx.fillRect(0,0,800,600);ctx.fillStyle="#715e44";ctx.fillRect(0,570,800,30);
   const old=draws.length;view.draw(ctx,assist);view.shine(ctx);if(view.drawReaction(ctx,world.p2))flyPaint++;
   actorPaint+=draws.slice(old).filter(z=>z.size.join()==="517,1735").length;
   guardPaint+=view.witness().effects.filter(z=>z.source===663).length;
  }
  window.yinTest={advance(n){for(let i=0;i<n;i++)frame();return this.read();},
   read(){return {actor:assist.actor,events,hits,path,rows,hp:[world.p1.hp,world.p2.hp],qi:[world.p1.qi,world.p2.qi],fz:world.p1.fzqi,phase:world.p2.active,x:[world.p1.x,world.p2.x],
    y:world.p2.y,tick:world.tick,energy:world.p2.energy,effects:assist.effects.length,actorPaint,flyPaint,guardPaint,voices,shines,additive:draws.filter(z=>z.size.join()==="517,1735"&&z.blend==="lighter").length,draws:draws.filter(z=>z.size.join()==="517,1735").length,alphaHalf:draws.some(z=>z.size.join()==="517,1735"&&z.alpha===.5)};},
   pause(v){paused=v;},reset(){world=init();assist=W.newTrainingYin();events=[];hits=[];path=[];rows=[];actorPaint=flyPaint=guardPaint=0;draws.length=0;voices.length=0;shines.length=0;input.reset();view.dispose();view=MEDIA.createTrainingYinAssistMedia({yin:pack,garra},{rng:()=>.5});},
   dispose(){input.teardown();view.dispose();pack.dispose();for(const o of Object.values(garra))o.dispose?.();}
  };
  const a={kind:"yin-assist",x:100,y:570,direct:1,frame:46,isAttacking:true};
  const target={...world.p2,y:570,cachedBodyFrame:1,frame:1,facing:1,grounded:true,hp:1000};
  const marker=actor.hit(46),loc=FJ.readStockFirstJFrame("naruto",1).body,edge=a.x+marker.x+marker.width-loc.x;
  const sample=d=>C.sampleTrainingYinContact(pack,a,{...target,x:edge+d},{animation:true,stage:S.XIANSHI_STAGE});
  const g=GUARD.createStockGuard({...target,x:200,facing:-1},{freshIdle:true});
  const front={...g,x:200,y:570,slot:"p2",active:"guard",alive:true,grounded:true,frame:1018,cachedBodyFrame:1018,actionState:20,pose:"guard",defenseActive:true,isDefensing:true,canBeHit:true};
  const guardCase=energy=>{
   const v={...front,energy,hp:1000,qi:0},hit=C.sampleTrainingYinContact(pack,a,v,{animation:true,stage:S.XIANSHI_STAGE}),after=C.applyTrainingYinGuard(v,hit);
   return {hit,after:{hp:after.hp,energy:after.energy,hold:after.defenseHold||after.yinBreakHold,hitGap:after.hitGap,active:after.active,vecX:after.vecX},replay:C.applyTrainingYinGuard(v,hit),forged:C.applyTrainingYinGuard(v,{...hit})};
  };
  const rear={...front,facing:1,hp:1000,energy:100};
  const rearHit=C.sampleTrainingYinContact(pack,a,rear,{animation:true,stage:S.XIANSHI_STAGE}),fly=V.beginStockNarutoYinFly(rear,rearHit);
  ctx.clearRect(0,0,800,600);actor.drawActor(ctx,46,200,570,1);const pixels=ctx.getImageData(0,0,800,600).data;
  return {marker,face:[actor.face("small").width,actor.face("big").width],near:sample(-.125),far:sample(.001),guard:guardCase(90),guardLow:guardCase(89.999),
   rear:rearHit,fly:fly.state,flyReplay:V.beginStockNarutoYinFly(rear,rearHit),pixels:pixels.filter((v,i)=>i%4===3&&v>0).length,
   cues:[20,43].map(f=>{const v=actor.sound(f);return [v.length,v.numberOfChannels,v.sampleRate,v.getChannelData(0).some(x=>Math.abs(x)>.005)];})};
 });
 assert.deepEqual(source.face,[50,245]);assert.deepEqual(source.cues,[[6988,1,11025,true],[16491,1,11025,true]]);
 assert(source.pixels>1000);assert.equal(source.far,null);assert(Math.abs(source.near.hitRect.width-.125)<1e-6);
 assert.equal(source.guard.hit.kind,"block");assert.deepEqual(source.guard.after,{hp:992.5,energy:0,hold:10,hitGap:8,active:"guard",vecX:10});
 assert.equal(source.guardLow.hit.kind,"break");assert.deepEqual(source.guardLow.after,{hp:977.5,energy:0,hold:42,hitGap:10,active:"yin-guard-break",vecX:10});
 for(const g of [source.guard,source.guardLow]){assert.equal(g.replay,null);assert.equal(g.forged,null);}
 assert.equal(source.rear.kind,"hit");assert.equal(source.fly.hp,850);assert.equal(source.flyReplay,null);
 await p.locator("canvas").click({position:{x:10,y:10}});
 const step=n=>p.evaluate(n=>window.yinTest.advance(n),n);
 await step(6);await p.keyboard.down("o");let r=await step(4);await p.keyboard.up("o");assert(r.actor);
 while(r.actor?.frame<13)r=await step(1);assert.equal(r.actor.frame,13);const frozen=r.tick;
 await p.evaluate(()=>window.yinTest.pause(true));r=await step(20);assert.equal(r.actor.frame,13);assert.equal(r.tick,frozen);
 await p.evaluate(()=>window.yinTest.pause(false));
 while(r.actor?.frame<40)r=await step(1);assert(r.tick-frozen<=1);
 await p.keyboard.down("o");r=await step(300);await p.keyboard.up("o");
 assert.equal(r.events.filter(e=>e.type==="call").length,1);assert.equal(r.hits.length,1,"actual Yin contact "+JSON.stringify({r: r.hits,x:r.x,events:r.events}));
 assert.equal(r.hits[0].kind,"hit");assert.equal(r.hits[0].hpAfter,850);assert.equal(r.hits[0].sourceFrame,46);
 assert(r.events.some(e=>e.type==="retire"&&e.frame===69)&&r.actor===null&&r.hp[1]===850&&r.effects===0&&r.actorPaint>100&&r.flyPaint>20);
 assert([1046,1051,1061,1070,1079,1].every(f=>r.path.includes(f)));assert([17952,13248,6988,16491,10944,9216].every(n=>r.voices.some(v=>v[0]===n)));
 assert(r.events.filter(e=>e.type==="portal").every(e=>e.symbol===336&&e.sound===20));assert(!r.voices.some(v=>v[0]===8992));assert(r.additive>10&&r.shines.some(z=>z[0]==="darken"&&z[1]==="#1050c0"&&z[2]===.16)&&r.shines.some(z=>z[0]==="lighter"&&z[1]==="#ffffff"&&z[2]===.3));const good=r;
 await p.evaluate(()=>window.yinTest.reset());await p.locator("canvas").click({position:{x:10,y:10}});await step(6);await p.keyboard.down("ArrowDown");await step(8);
 await p.keyboard.down("o");await step(4);await p.keyboard.up("o");r=await step(250);await p.keyboard.up("ArrowDown");
 assert.equal(r.hits.length,1);assert.equal(r.hits[0].kind,"block","actual guard "+JSON.stringify({hits:r.hits,path:r.path,x:r.x}));assert.equal(r.hp[1],992.5);
 assert.equal(r.hits[0].energyBefore,100);assert.equal(r.hits[0].energyAfter,10);assert(r.guardPaint>0&&r.voices.some(v=>v[0]===14842));const block=r;
 await p.evaluate(()=>window.yinTest.reset());await p.locator("canvas").click({position:{x:10,y:10}});await step(6);
 await p.keyboard.down("ArrowRight");await step(38);await p.keyboard.down("o");await step(4);await p.keyboard.up("o");r=await step(330);await p.keyboard.up("ArrowRight");
 assert.equal(r.hits.length,0,"actual target evasion "+JSON.stringify({hits:r.hits,x:r.x,events:r.events}));assert.equal(r.hp[1],1000);assert(r.events.some(e=>e.type==="retire"&&e.frame===69)&&r.actor===null);const miss=r;
 const rejected=[];
 for(const route of ["stock-yin-assist/actor.png","stock-yin-assist/yin-b.png","stock-yin-assist/sound-32.wav","garra-hit-audio/garra-type5-hit.wav","stock-naruto-air-u-hurt/naruto.png","stock-heavy-guard/guard.png","stock-heavy-guard/guard.wav","kon-effects/portal.png","kon-audio/kon-portal.wav"]){
  const path="**/assets/"+route;assert(await p.evaluate(r=>fetch(new URL("../assets/"+r,location.href)).then(z=>z.ok),route),route);
  await p.route(path,z=>z.abort());assert(await p.evaluate(async()=>!(await(await import("./original-training-yin-assist-resources.mjs")).loadTrainingYinAssistResources({id:"yin",seat:1}))),route);
  await p.unroute(path);rejected.push(route);
 }
 assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);await p.evaluate(()=>window.yinTest.dispose());
 console.log(JSON.stringify({source,good,block,miss,rejected}));
}finally{await b.close();}
