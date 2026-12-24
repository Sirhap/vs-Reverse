// Real local city controls and the original independent aerial arrow film.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block",viewport:{width:840,height:610}}),outside=[],errors=[];
 p.on("pageerror",e=>errors.push(e.message));await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();outside.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-uryuu-assist.mjs",url).href);
 const source=await p.evaluate(async()=>{
  const [M,R,W,D,A,PAIR,INPUT,G,MEDIA,S,N,FP,FJ,WALK,JUMP,RECIP]=await Promise.all([
   "original-stock-uryuu-assist","original-training-uryuu-assist-resources","stock-uryuu-assist-clock","local-duel-state","local-duel-actors","local-duel-contact","local-duel-input",
   "original-mode21-garra-resources","stock-training-uryuu-assist-media","xianshi-stage","stock-naruto-j","original-mode21-fighter-resources","original-first-j-pack","original-walk-pack","original-jump-pack","original-local-2p-pack"].map(v=>import("./"+v+".mjs")));
  const [pack,garra,naruto]=await Promise.all([R.loadTrainingUryuuAssistResources({id:"uryuu",seat:1}),G.loadOriginalMode21GarraPacks({id:"garra",seat:2}),FP.loadOriginalMode21FighterPacks({id:"naruto",seat:2})]);
  const actor=pack?.actor;let view=MEDIA.createTrainingUryuuAssistMedia({uryuu:pack,garra},{rng:()=>.5});
  if(!M.isOriginalUryuuAssist(actor)||!view||!naruto)throw Error("Original Uryuu assist not admitted");
  const canvas=document.createElement("canvas");canvas.width=800;canvas.height=600;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),rawDraw=ctx.drawImage.bind(ctx),rawFill=ctx.fillRect.bind(ctx),draws=[],shines=[],voices=[];
  ctx.drawImage=function(img,...a){const m=this.getTransform();draws.push({size:[img.width,img.height],blend:this.globalCompositeOperation,m:[m.a,m.b,m.c,m.d,m.e,m.f],dest:a.slice(-4)});return rawDraw(img,...a);};
  ctx.fillRect=function(...a){if(this.globalCompositeOperation!=="source-over")shines.push({blend:this.globalCompositeOperation,color:this.fillStyle,alpha:this.globalAlpha});return rawFill(...a);};
  const oldStart=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){voices.push([this.buffer.length,this.buffer.numberOfChannels,this.buffer.sampleRate]);return oldStart.apply(this,a);};
  canvas.addEventListener("pointerdown",e=>view.unlock(e));const input=INPUT.bindLocalDuelInput(window,{p1Assist:true});
  function init(){const w=D.createLocalDuel({createActor:A.createLocalStockActor,mode:40,fightTime:-1,stage:S.XIANSHI_STAGE});return {...w,p1:{...w.p1,qi:0,hpMax:1000,fzqi:100},p2:{...w.p2,qi:0,hpMax:1000}};}
  let world=init(),assist=W.newTrainingUryuu(),events=[],hits=[],path=[],rows=[],paused=false,actorPaint=0,impactPaint=0,arrowPaint=0;
  const base=A.makeLocalStockStep({narutoJ:N,capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump","ground-j1"]}});
  function drawVictim(){
   const a=world.p2,d=A.localStockDrawable(a),f=d.visualFrame;
   let source,cell;if(d.timeline==="hurt"){source=naruto.basic;cell=FJ.findOriginalFirstJCell(source,"naruto","hurt",f,d.childFrame??0);}
   else if(d.timeline==="jump"){source=naruto.jump;cell=JUMP.findOriginalJumpCell(source,"naruto",f,d.childFrame??0);}
   else if(d.timeline==="attack"){source=naruto.reciprocal;cell=RECIP.findOriginalLocal2pCell(source,"naruto","attack",f,d.childFrame??0);}
   else{source=naruto.walk;cell=WALK.findOriginalWalkCell(source,"naruto",d.timeline,f);}
   if(!cell)throw Error("Missing actual Naruto hurt "+JSON.stringify(d));
   ctx.save();try{ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);ctx.drawImage(source.images.naruto,cell.sx,cell.sy,cell.sw,cell.sh,cell.x,cell.y,cell.width,cell.height);}finally{ctx.restore();}
  }
  function frame(){
   const keys=input.sample(),prior=world,animation=(world.outerTick+1)%2===0;
   const lane=W.beginTrainingUryuuWall(assist,{input:keys[0],paused,effectAnimation:animation,media:pack,stage:world.stage});
   if(!paused)world=D.stepLocalDuel(world,keys,{trackQi:true,pauseWorld:lane.pauseWorld,
    stepActor(a,v,k,c){
     if(a.active==="uryuu-assist-hurt")return W.stepUryuuAssistVictim(a,c);
     if(a.uryuuResume&&c.animation)a={...a,uryuuResume:false,canBeHit:true,isAllowBeHit:true};
     const next=base(a.slot==="p1"?lane.beforeActor(a):a,v,k,c);return a.slot==="p1"?lane.afterActor(next,c.animation):next;
    },pushBodies:PAIR.pushLocalStockBodies,beforeContacts:lane.beforeContacts,
    resolveContacts(a,v,c){return lane.afterContacts(PAIR.resolveLocalStockContacts(a,v,c),c);}
   });
   const done=lane.finish();assist=done.state;events.push(...done.evidence.events);hits.push(...done.evidence.contacts);
   if(world.p2.frame!==path.at(-1))path.push(world.p2.frame);
   if(!paused){rows.push({outer:world.outerTick,tick:world.tick,frame:assist.actor?.frame??null,cinematic:assist.actor?.cinematic??false,x:assist.actor?.x,y:assist.actor?.y,p2x:world.p2.x,p2y:world.p2.y});view.consume(done.evidence,{animation,worldRan:prior.tick!==world.tick});}
   ctx.fillStyle="#aaa";ctx.fillRect(0,0,800,600);ctx.fillStyle="#715e44";ctx.fillRect(0,570,800,30);
   const old=draws.length;drawVictim();view.draw(ctx,assist);view.shine(ctx);
   const list=draws.slice(old);actorPaint+=list.filter(v=>v.size.join()==="510,6236").length;impactPaint+=list.filter(v=>v.size.join()==="756,756").length;
   arrowPaint+=list.filter(v=>v.size.join()==="510,6236"&&Math.abs(v.m[1])>0&&Math.abs(v.m[2])>0).length;
  }
  window.uryuuAssistTest={advance(n){for(let i=0;i<n;i++)frame();return this.read();},
   read(){return {actor:assist.actor,events:events.slice(),hits:hits.slice(),path:path.slice(),hp:[world.p1.hp,world.p2.hp],qi:[world.p1.qi,world.p2.qi],fz:world.p1.fzqi,phase:world.p2.active,x:[world.p1.x,world.p2.x],y:world.p2.y,tick:world.tick,effects:assist.effects.length,rows,actorPaint,impactPaint,arrowPaint,shines:shines.slice(),voices:voices.slice(),fx:view.witness()};},
   pause(v){paused=v;},reset(roll=.5){world=init();assist=W.newTrainingUryuu();events=[];hits=[];path=[];rows=[];actorPaint=impactPaint=arrowPaint=0;shines.length=0;voices.length=0;input.reset();view.dispose();view=MEDIA.createTrainingUryuuAssistMedia({uryuu:pack,garra},{rng:()=>roll});},
   dispose(){input.teardown();view.dispose();pack.dispose();for(const o of Object.values(garra))o.dispose();for(const o of Object.values(naruto))o.dispose?.();}
  };
  const a={kind:"uryuu-assist",x:500,y:470,direct:-1,frame:42,isAttacking:true},target={...world.p2,y:570,frame:1,cachedBodyFrame:1,facing:1,grounded:true};
  const Q=await import("./stock-first-j.mjs"),body=Q.readStockFirstJFrame("naruto",1).body,m=actor.hit(42),edge=a.x-m.x-m.width-body.x-body.width;
  const sample=d=>W.sampleTrainingUryuuContact(pack,a,{...target,x:edge+d},{animation:true,stage:S.XIANSHI_STAGE});
  const edge2=100+m.x+m.width-body.x,s2=d=>W.sampleTrainingUryuuContact(pack,{...a,x:100,direct:1},{...target,x:edge2+d},{animation:true,stage:S.XIANSHI_STAGE});
  const snd=actor.sound(10),l=snd.getChannelData(0),r=snd.getChannelData(1),amp=l.findIndex(n=>Math.abs(n)>.01);
  return {face:[actor.face("small").width,actor.face("big").width],marker:m,near:sample(.125),far:sample(-.001),reverseNear:s2(-.125),reverseFar:s2(.001),
   cues:[actor.cues(15),actor.cues(40)],pcm:[10,35,36].map(i=>{const v=actor.sound(i);return [v.length,v.numberOfChannels,v.sampleRate,v.getChannelData(0).some(x=>Math.abs(x)>.005)];}),
   env:{amp,ratio:l[amp]/r[amp],zero:l.slice(8342).every(x=>x===0)&&r.slice(8342).every(x=>x===0)}};
 });
 assert.deepEqual(source.face,[50,245]);assert.deepEqual(source.pcm,[[9792,2,11025,true],[17280,1,22050,true],[4130,1,11025,true]]);
 assert.deepEqual(source.cues,[[10],[35,36]]);assert(Math.abs(source.env.ratio-16532/15646)<1e-5&&source.env.zero);
 assert.equal(source.far,null);assert.equal(source.reverseFar,null);assert(Math.abs(source.near.hitRect.width-.125)<1e-6);assert(Math.abs(source.reverseNear.hitRect.width-.125)<1e-6);
 await p.locator("canvas").click({position:{x:10,y:10}});const step=n=>p.evaluate(n=>window.uryuuAssistTest.advance(n),n);
 await step(6);await p.keyboard.down("o");let r=await step(5);await p.keyboard.up("o");assert(r.actor);
 while(r.actor?.frame<17)r=await step(1);assert.equal(r.actor.frame,17);
 assert.equal(r.actor.x,r.x[1]);assert.equal(r.actor.y,r.y-100);assert.equal(r.actor.direct,-1);assert.equal(r.actor.isApplyG,false);
 while(r.actor?.frame<20)r=await step(1);assert.equal(r.actor.frame,20);const frozen=r.tick;
 await p.evaluate(()=>window.uryuuAssistTest.pause(true));r=await step(10);assert.equal(r.actor.frame,20);assert.equal(r.tick,frozen);
 await p.evaluate(()=>window.uryuuAssistTest.pause(false));while(r.actor?.frame<39)r=await step(1);assert(r.tick-frozen<=1);
 await p.keyboard.down("o");r=await step(275);await p.keyboard.up("o");
 assert.equal(r.hits.length,1);const hit=r.hits[0];assert.equal(hit.sourceFrame,42);assert.equal(hit.hpAfter,920);assert.equal(hit.hitType,5);assert.equal(hit.hitVO.hurtType,0);
 assert.deepEqual(hit.hurtVelocity,{x:-3,y:10});assert.deepEqual(r.qi,[12,6.4]);assert.equal(r.hp[1],920);assert.equal(r.phase,"move");
 assert(r.actor===null&&r.effects===0&&r.events.some(e=>e.type==="retire"&&e.frame===62)&&r.events.some(e=>e.type==="end-act"&&e.frame===47));
 assert(r.actorPaint>100&&r.impactPaint>8&&r.arrowPaint>=5);assert(r.events.filter(e=>e.type==="call").length===1);
 assert([17952,13248,9792,17280,4130,10944,9216].every(n=>r.voices.some(v=>v[0]===n)));
 assert(r.shines.some(e=>e.blend==="darken"&&e.color==="#6fd7ff"&&Math.abs(e.alpha-.16)<.001)&&r.shines.some(e=>e.blend==="lighter"&&e.color==="#ffffff"&&Math.abs(e.alpha-.3)<.001));
 assert([1033,1034,1035,1036,1037,1038,1039,1040,1].every(f=>r.path.includes(f)));assert.deepEqual(r.fx.voiceDecision,{roll:.5,played:true});
 assert(r.events.filter(e=>e.type==="portal").every(e=>e.symbol===336&&e.sound===20));assert(!r.voices.some(v=>v[0]===8992)); const good=r;
 await p.evaluate(()=>window.uryuuAssistTest.reset(.5001));await p.locator("canvas").click({position:{x:10,y:10}});await step(6);
 await p.keyboard.down("o");await step(5);await p.keyboard.up("o");r=await step(300);
 assert.equal(r.hp[1],920);assert.deepEqual(r.fx.voiceDecision,{roll:.5001,played:false});assert(!r.voices.some(v=>v[0]===10944));const noVoice=r;
 await p.evaluate(()=>window.uryuuAssistTest.reset());await step(6);await p.keyboard.down("o");r=await step(5);await p.keyboard.up("o");
 while(r.actor?.frame<17)r=await step(1);await p.keyboard.down("ArrowRight");r=await step(120);await p.keyboard.up("ArrowRight");r=await step(150);
 assert.equal(r.hp[1],1000);assert.equal(r.hits.length,0);assert(r.actor===null&&r.effects===0);const miss=r;
 const missing=[];
 for(const route of ["stock-uryuu-assist/actor.png","stock-uryuu-assist/uryuu-b.png","stock-uryuu-assist/sound-10.wav","stock-uryuu-assist/sound-35.wav","stock-uryuu-assist/sound-36.wav","garra-effects/hit-type5.png","garra-hit-audio/garra-type5-hit.wav","ko-victim-voices/naruto-death.wav"]){
  const path="**/assets/"+route;let blocked=0;await p.route(path,z=>{blocked++;return z.abort();});
  assert(await p.evaluate(async()=>!(await(await import("./original-training-uryuu-assist-resources.mjs")).loadTrainingUryuuAssistResources({id:"uryuu",seat:1}))),route);await p.unroute(path);assert(blocked>0);missing.push({route,blocked});
 }
 assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);await p.evaluate(()=>window.uryuuAssistTest.dispose());
 console.log(JSON.stringify({source,good,noVoice,miss,missing}));
}finally{await b.close();}
