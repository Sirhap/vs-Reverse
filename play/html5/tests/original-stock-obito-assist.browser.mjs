// Independent real city world with native controls, not a title-selection claim.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block",viewport:{width:840,height:610}}),outside=[],errors=[];
 p.on("pageerror",e=>errors.push(e.message));await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();outside.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-obito-assist.mjs",url).href);
 const source=await p.evaluate(async()=>{
  const [M,R,W,D,A,PAIR,INPUT,G,MEDIA,S,N,FP,FJ,WALK,JUMP,RECIP]=await Promise.all([
   "original-stock-obito-assist","original-training-obito-assist-resources","stock-obito-assist-clock","local-duel-state","local-duel-actors","local-duel-contact","local-duel-input",
   "original-mode21-garra-resources","stock-training-obito-assist-media","xianshi-stage","stock-naruto-j","original-mode21-fighter-resources","original-first-j-pack","original-walk-pack","original-jump-pack","original-local-2p-pack"].map(v=>import("./"+v+".mjs")));
  const [pack,garra,naruto]=await Promise.all([R.loadTrainingObitoAssistResources({id:"obito",seat:1}),G.loadOriginalMode21GarraPacks({id:"garra",seat:2}),FP.loadOriginalMode21FighterPacks({id:"naruto",seat:2})]);
  const actor=pack?.actor;let view=MEDIA.createTrainingObitoAssistMedia({obito:pack,garra},{rng:()=>.5});
  if(!M.isOriginalObitoAssist(actor)||!view||!naruto)throw Error("Original Obito source not admitted");
  const canvas=document.createElement("canvas");canvas.width=800;canvas.height=600;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),rawDraw=ctx.drawImage.bind(ctx),draws=[],voices=[];
  ctx.drawImage=function(img,...a){const m=this.getTransform();draws.push({size:[img.width,img.height],blend:this.globalCompositeOperation,filter:this.filter,m:[m.a,m.d,m.e,m.f]});return rawDraw(img,...a);};
  const oldStart=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...a){voices.push([this.buffer.length,this.buffer.numberOfChannels,this.buffer.sampleRate]);return oldStart.apply(this,a);};
  canvas.addEventListener("pointerdown",e=>view.unlock(e));const input=INPUT.bindLocalDuelInput(window,{p1Assist:true});
  function init(){const w=D.createLocalDuel({createActor:A.createLocalStockActor,mode:40,fightTime:-1,stage:S.XIANSHI_STAGE});
   return {...w,p1:{...w.p1,qi:0,hpMax:1000,fzqi:100},p2:{...w.p2,qi:0,hpMax:1000}};}
  let world=init(),assist=W.newTrainingObito(),events=[],hits=[],path=[],clockRows=[],paused=false,actorPaint=0,impactPaint=0,firePaint=0,tintPaint=0,finishSeen=false,blackPixels=0;
  const base=A.makeLocalStockStep({narutoJ:N,capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump","ground-j1"]}});
  function drawVictim(){
   const a=world.p2,d=A.localStockDrawable(a),f=d.visualFrame;
   let pack,cell;
   if(d.timeline==="hurt"){pack=naruto.basic;cell=FJ.findOriginalFirstJCell(pack,"naruto","hurt",f,d.childFrame??0);}
   else if(d.timeline==="jump"){pack=naruto.jump;cell=JUMP.findOriginalJumpCell(pack,"naruto",f,d.childFrame??0);}
   else if(d.timeline==="attack"){pack=naruto.reciprocal;cell=RECIP.findOriginalLocal2pCell(pack,"naruto","attack",f,d.childFrame??0);}
   else{pack=naruto.walk;cell=WALK.findOriginalWalkCell(pack,"naruto",d.timeline,f);}
   if(!cell)throw Error("missing authentic victim frame "+JSON.stringify(d));
   ctx.save();try{ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);
    if(view.tintActive(a))ctx.filter="brightness(0)";
    ctx.drawImage(pack.images.naruto,cell.sx,cell.sy,cell.sw,cell.sh,cell.x,cell.y,cell.width,cell.height);
   }finally{ctx.restore();}
  }
  function frame(){
   const keys=input.sample(),prior=world,animation=(world.outerTick+1)%2===0;
   const lane=W.beginTrainingObitoWall(assist,{input:keys[0],paused,effectAnimation:animation,media:pack,stage:world.stage,clock:world.clock});
   if(!paused)world=D.stepLocalDuel(world,keys,{trackQi:true,pauseWorld:lane.pauseWorld,speedPlus:lane.speedPlus,cameraTween:lane.cameraTween,
    stepActor(a,v,k,c){
     if(a.active==="obito-hurt")return W.stepObitoAssistVictim(a,c);
     if(a.obitoResume&&c.animation)a={...a,obitoResume:false,canBeHit:true,isAllowBeHit:true};
     const next=base(a.slot==="p1"?lane.beforeActor(a):a,v,k,c);return a.slot==="p1"?lane.afterActor(next,c.animation):next;
    },pushBodies:PAIR.pushLocalStockBodies,beforeContacts:lane.beforeContacts,
    resolveContacts(a,v,c){return lane.afterContacts(PAIR.resolveLocalStockContacts(a,v,c),c);}
   });
   const done=lane.finish();assist=done.state;events.push(...done.evidence.events);hits.push(...done.evidence.contacts);
   if(world.p2.frame!==path.at(-1))path.push(world.p2.frame);
   if(!paused){clockRows.push({outer:world.outerTick,tick:world.tick,frame:assist.actor?.frame??null,slow:assist.slow,speed:lane.speedPlus,effect:done.evidence.effectAnimation,p1x:world.p1.x,p2y:world.p2.y,anim:world.animation});
    view.consume(done.evidence,{animation,battle:world,worldRan:prior.tick!==world.tick});}
   const fx=view.witness();if(fx.fire?.finished)finishSeen=true;
   ctx.fillStyle="#aaa";ctx.fillRect(0,0,800,600);ctx.fillStyle="#715e44";ctx.fillRect(0,570,800,30);
   const old=draws.length;drawVictim();
   if(view.tintActive(world.p2)){const d=ctx.getImageData(Math.max(0,Math.min(740,Math.floor(world.p2.x-25))),Math.max(0,Math.min(550,Math.floor(world.p2.y-45))),50,45).data;for(let i=0;i<d.length;i+=4)if(d[i]===0&&d[i+1]===0&&d[i+2]===0)blackPixels++;}
   view.draw(ctx,assist);view.shine(ctx);
   const current=draws.slice(old);actorPaint+=current.filter(v=>v.size.join()==="252,3430").length;impactPaint+=current.filter(v=>v.size.join()==="209,1773").length;
   firePaint+=current.filter(v=>v.size.join()==="78,1235").length;tintPaint+=current.filter(v=>v.filter==="brightness(0)").length;
  }
  window.obitoTest={advance(n){for(let i=0;i<n;i++)frame();return this.read();},
   read(){return {actor:assist.actor,events:events.slice(),hits:hits.slice(),path:path.slice(),hp:[world.p1.hp,world.p2.hp],qi:[world.p1.qi,world.p2.qi],fz:world.p1.fzqi,phase:world.p2.active,x:[world.p1.x,world.p2.x],y:world.p2.y,tick:world.tick,effects:assist.effects.length,
    slow:assist.slow,actorPaint,impactPaint,firePaint,tintPaint,blackPixels,finishSeen,voices:voices.slice(),fx:view.witness(),clockRows:clockRows.slice()};},
   pause(v){paused=v;},reset(roll=.5){world=init();assist=W.newTrainingObito();events=[];hits=[];path=[];clockRows=[];actorPaint=impactPaint=firePaint=tintPaint=blackPixels=0;finishSeen=false;input.reset();view.dispose();voices.length=0;view=MEDIA.createTrainingObitoAssistMedia({obito:pack,garra},{rng:()=>roll});},
   dispose(){input.teardown();view.dispose();pack.dispose();for(const o of Object.values(garra))o.dispose();for(const o of Object.values(naruto))o.dispose?.();}
  };
  const a={kind:"obito-assist",x:100,y:550,direct:1,frame:47,isAttacking:true},target={...world.p2,x:0,y:570,frame:1,cachedBodyFrame:1,facing:1,grounded:true};
  const Q=await import("./stock-first-j.mjs"),body=Q.readStockFirstJFrame("naruto",1).body,m=actor.hit(47),edge=a.x+m.x+m.width-body.x;
  const s=d=>W.sampleTrainingObitoContact(pack,a,{...target,x:edge+d},{animation:true,stage:S.XIANSHI_STAGE});
  const rear=500-m.x-m.width-body.x-body.width,t=d=>W.sampleTrainingObitoContact(pack,{...a,x:500,direct:-1},{...target,x:rear+d},{animation:true,stage:S.XIANSHI_STAGE});
  return {face:[actor.face("small").width,actor.face("big").width],hit:m,near:s(-.125),far:s(.001),reverseNear:t(.125),reverseFar:t(-.001),
    cues:[21,29,44].map(f=>{const v=actor.sound(f);return [v.length,v.numberOfChannels,v.sampleRate,v.getChannelData(0).some(x=>Math.abs(x)>.005)];})};
 });
 assert.deepEqual(source.face,[50,245]);assert.deepEqual(source.cues,[[4706,1,11025,true],[6339,2,11025,true],[32000,1,22050,true]]);
 assert.equal(source.far,null);assert.equal(source.reverseFar,null);assert(Math.abs(source.near.hitRect.width-.125)<1e-6);assert(Math.abs(source.reverseNear.hitRect.width-.125)<1e-6);
 await p.locator("canvas").click({position:{x:10,y:10}});const step=n=>p.evaluate(n=>window.obitoTest.advance(n),n);
 await step(6);await p.keyboard.down("o");let r=await step(5);await p.keyboard.up("o");assert(r.actor);
 while(r.actor?.frame<13)r=await step(1);assert.equal(r.actor.frame,13);const frozenAt=r.tick;
 await p.evaluate(()=>window.obitoTest.pause(true));r=await step(10);assert.equal(r.actor.frame,13);assert.equal(r.tick,frozenAt);await p.evaluate(()=>window.obitoTest.pause(false));
 while(r.actor?.frame<28)r=await step(1);assert(r.tick-frozenAt<=1);
 while(r.actor?.frame<40)r=await step(1);assert.equal(r.slow,30);
 await p.keyboard.down("d");await p.keyboard.down("o");r=await step(18);await p.keyboard.up("d");await p.keyboard.up("o");r=await step(310);
 assert.equal(r.hits.length,1);assert.equal(r.hits[0].hpAfter,900);assert.equal(r.hits[0].hitVO.hitType,7);assert.equal(r.hits[0].hitVO.hurtType,0);
 assert.deepEqual(r.hits[0].hurtVelocity,{x:-5,y:5});assert.deepEqual(r.qi,[15,8]);assert.equal(r.hp[1],900);assert.equal(r.phase,"move");
 assert(r.events.some(e=>e.type==="retire"&&e.frame===75)&&r.actor===null&&r.effects===0&&r.slow===0);
 assert.equal(r.events.filter(e=>e.type==="call").length,1);
 assert(r.firePaint>10&&r.impactPaint>10&&r.tintPaint>10&&r.blackPixels>0&&r.finishSeen&&!r.fx.fire,JSON.stringify({firePaint:r.firePaint,impactPaint:r.impactPaint,tintPaint:r.tintPaint,blackPixels:r.blackPixels,finishSeen:r.finishSeen,fx:r.fx}));
 assert.deepEqual(r.fx.voiceDecision,{roll:.5,played:true});assert([8992,13248,4706,6339,32000,10944,51350].every(id=>r.voices.some(v=>v[0]===id)));
 const slowRows=r.clockRows.filter(w=>w.speed===1/3);assert.equal(slowRows.length,29);assert.deepEqual(slowRows.flatMap((w,i)=>w.effect?[i]:[]),[1,4,7,10,13,16,19,22,25,28]);
 assert(slowRows.some((w,i)=>i>0&&w.effect&&slowRows[i-1].effect===false)&&slowRows.some((w,i)=>i>0&&Math.abs(w.p1x-slowRows[i-1].p1x-2)<.001));
 const good=r;
 // Separate victim motion: actual legal jump immediately before the
 // source turnaround gives disjoint geometry on the attack markers.
 await p.evaluate(()=>window.obitoTest.reset(.5001));await p.locator("canvas").click({position:{x:10,y:10}});await step(6);
 await p.keyboard.down("o");await step(4);await p.keyboard.up("o");
 for(let i=0;i<160;i++){r=await step(1);if(r.actor?.frame===40)break;}assert.equal(r.actor.frame,40);
 await p.keyboard.down("Numpad2");await step(4);await p.keyboard.up("Numpad2");r=await step(260);
 assert(r.actor===null&&r.hp[1]===1000&&!r.hits.length&&!r.impactPaint&&!r.firePaint,"actual evasion "+JSON.stringify({hp:r.hp,hits:r.hits,clockRows:r.clockRows.filter(w=>w.frame>=47&&w.frame<=49)}));
 const miss=r;assert(!miss.voices.some(v=>v[0]===51350||v[0]===10944));
 // Actual hit at the exclusive voice rejection boundary, separate sound bus.
 await p.evaluate(()=>window.obitoTest.reset(.5001));await p.locator("canvas").click({position:{x:10,y:10}});await step(6);
 await p.keyboard.down("o");await step(4);await p.keyboard.up("o");r=await step(330);assert.equal(r.hp[1],900);assert.deepEqual(r.fx.voiceDecision,{roll:.5001,played:false});assert(!r.voices.some(v=>v[0]===10944)&&r.voices.some(v=>v[0]===51350));
 for(const route of ["stock-obito-assist/actor.png","stock-obito-assist/obito-b.png","stock-obito-assist/sound-13.wav","stock-rukia-fire/fire-825.png","stock-rukia-fire/fire-73.png","stock-rukia-fire/fire-hit.wav","ko-victim-voices/naruto-death.wav"]){
  const path="**/assets/"+route;assert(await p.evaluate(async r=>(await fetch(new URL("../assets/"+r,location.href))).ok,route),route);
  await p.route(path,z=>z.abort());assert(await p.evaluate(async()=>!(await(await import("./original-training-obito-assist-resources.mjs")).loadTrainingObitoAssistResources({id:"obito",seat:1}))),route);await p.unroute(path);
 }
 assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);await p.evaluate(()=>window.obitoTest.dispose());
 console.log(JSON.stringify({source,good,miss,voiceDenied:r.fx.voiceDecision}));
}finally{await b.close();}
