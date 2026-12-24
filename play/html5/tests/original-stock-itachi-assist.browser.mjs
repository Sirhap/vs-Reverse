// Selective Mode40 harness with actual source arena pair, local keyboard bindings,
// root SWF frames, collision and source media. Not a title-selection acceptance.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block",viewport:{width:840,height:610}}),outside=[],errs=[];
 p.on("pageerror",e=>errs.push(e.message));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();outside.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-itachi-assist.mjs",url).href);
 const source=await p.evaluate(async()=>{
  const [M,RES,C,W,D,A,CONTACT,INPUT,G,FX1,FX2,PAINT,S]=await Promise.all([
   import("./original-stock-itachi-assist.mjs"),import("./original-training-itachi-assist-resources.mjs"),
   import("./stock-itachi-assist-contact.mjs"),import("./stock-itachi-assist-clock.mjs"),import("./local-duel-state.mjs"),
   import("./local-duel-actors.mjs"),import("./local-duel-contact.mjs"),import("./local-duel-input.mjs"),
   import("./original-mode21-garra-resources.mjs"),import("./original-first-j-fx.mjs"),import("./original-naruto-j1-fx.mjs"),
   import("./stock-training-itachi-assist-media.mjs"),import("./xianshi-stage.mjs")]);
  const [itachi,garra,ichigoFx,narutoFx]=await Promise.all([RES.loadTrainingItachiAssistResources({id:"itachi",seat:1}),G.loadOriginalMode21GarraPacks({id:"garra",seat:2}),
   FX1.loadOriginalFirstJFx({expectedManifestSha256:"15716c483476b9aecbbe303b477e7b397a3e3de44a90958a181a02c26467b04b"}),
   FX2.loadOriginalNarutoJ1Fx({expectedManifestSha256:"feec9939c19ee59917a74f9b1aa4f7b602f6f0986904d207b68bedea94bcf946"})]);
  const pack=itachi?.actor,view=PAINT.createTrainingItachiAssistMedia({itachi,garra},{ichigoFx,narutoFx});
  if(!M.isOriginalItachiAssist(pack)||!view)throw Error("original resources not verified");
  const canvas=document.createElement("canvas");canvas.width=800;canvas.height=600;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),originalDraw=ctx.drawImage.bind(ctx),calls=[],voices=[];
  ctx.drawImage=function(image,...a){const tr=this.getTransform();calls.push({atlas:[image.width,image.height],mat:[tr.a,tr.b,tr.c,tr.d],filter:this.filter});return originalDraw(image,...a);};
  const orig=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...a){voices.push([this.buffer.length,this.buffer.sampleRate]);return orig.apply(this,a);};
  canvas.addEventListener("pointerdown",e=>view.unlock(e));
  const input=INPUT.bindLocalDuelInput(window,{p1Assist:true});
  function init(){
   const state=D.createLocalDuel({createActor:A.createLocalStockActor,mode:40,fightTime:-1,stage:S.XIANSHI_STAGE});
   return {...state,p1:{...state.p1,qi:0,fzqi:100,hpMax:1000},p2:{...state.p2,qi:0,hpMax:1000}};
  }
  let world=init(),assist=W.newTrainingItachiAssist(),events=[],hits=[],path=[],paused=false,actorPaint=0;
  const base=A.makeLocalStockStep({capabilities:{p1:[],p2:[]}});
  function frame(){
   const keys=input.sample();
   const lane=W.beginTrainingItachiAssistWall(assist,{input:keys[0],paused,effectAnimation:((world.outerTick+1)%2===0),media:pack,stage:world.stage,random:()=>.5});
   if(!paused){
    world=D.stepLocalDuel(world,keys,{pauseWorld:lane.pauseWorld,
     stepActor(a,v,i,c){const next=base(a.slot==="p1"?lane.beforeActor(a):a,v,i,c);return a.slot==="p1"?lane.afterActor(next,c.animation):next;},
     pushBodies:CONTACT.pushLocalStockBodies,beforeContacts:lane.beforeContacts,
     resolveContacts(a,v,c){return lane.afterContacts(CONTACT.resolveLocalStockContacts(a,v,c),c);}
    });
   }
   const done=lane.finish();assist=done.state;
   events.push(...done.evidence.events);hits.push(...done.evidence.contacts);
   if(world.p2.frame!==path.at(-1))path.push(world.p2.frame);
   ctx.fillStyle="#9da4ae";ctx.fillRect(0,0,800,600);
   ctx.fillStyle="#715e44";ctx.fillRect(0,570,800,30);
   const prev=calls.length;view.draw(ctx,assist);view.drawShines(ctx,assist);view.consume(done.evidence);
   actorPaint+=calls.slice(prev).filter(c=>c.atlas.join()==="48,1408").length;
  }
  window.assistTest={advance(n){for(let i=0;i<n;i++)frame();return this.read();},
   read(){return {actor:assist.actor,events:events.slice(),hits:hits.slice(),path:path.slice(),hp:world.p2.hp,qi:[world.p1.qi,world.p2.qi],fzqi:world.p1.fzqi,phase:world.p2.active,mode:world.mode,tick:world.tick,outer:world.outerTick,p1x:world.p1.x,p2x:world.p2.x,effects:assist.effects.length,actorPaint,voices:voices.slice()};},
   reset(){world=init();assist=W.newTrainingItachiAssist();events=[];hits=[];path=[];actorPaint=0;input.reset();},
   pause(on){paused=on;},
   montage(){ctx.fillStyle="#ccc";ctx.fillRect(0,0,800,600);calls.length=0;for(const [f,x,y,d] of [[2,50,120,1],[48,130,120,-1],[92,260,120,1],[105,430,120,1],[128,620,120,1],[144,180,300,1],[160,380,300,1],[176,580,300,-1]])pack.drawActor(ctx,f,x,y,d);
    let pixels=0;const data=ctx.getImageData(0,0,800,600).data;for(let i=0;i<data.length;i+=4)if(data[i]!==204||data[i+1]!==204||data[i+2]!==204)pixels++;
    return {pixels,calls:calls.slice()};},
   dispose(){input.teardown();view.dispose();itachi.dispose();for(const x of Object.values(garra))x.dispose();ichigoFx.dispose();narutoFx.dispose();}
  };
  const sourceFrames=[48,49,128,129,144,145,160,161,176,177].map(f=>[f,pack.hit(f)]);
  // Marker actual signed Naruto standing body boundary, for both facings:
  const body={...world.p2,y:570},a={kind:"itachi-assist",frame:48,x:100,y:570,direct:1,isAttacking:true};
  // Use the signed body's width rather than a guessed image bounding box:
  const FJ=await import("./stock-first-j.mjs"),local=FJ.readStockFirstJFrame("naruto",1).body;
  const edge=a.x+pack.hit(48).x+pack.hit(48).width+local.x+local.width;
  const sample=d=>C.sampleItachiAssistContact(pack,a,{...body,x:edge+d},{animation:true,stage:S.XIANSHI_STAGE});
  const reverseEdge=500-pack.hit(48).x-pack.hit(48).width-local.x-local.width;
  const reverse=d=>C.sampleItachiAssistContact(pack,{...a,x:500,direct:-1},{...body,facing:1,x:reverseEdge+d},{animation:true,stage:S.XIANSHI_STAGE});
  const r={marker:sourceFrames,face:[pack.face("small").width,pack.face("big").width],miss:sample(.001),hit:sample(-.125),reverseMiss:reverse(-.001),reverseHit:reverse(.125),audio:[pack.sound(92),pack.sound(127)].map(v=>[v.length,v.sampleRate,v.getChannelData(0).some(x=>Math.abs(x)>.005)])};
  return r;
 });
 assert.deepEqual(source.face,[50,245]);assert.deepEqual(source.audio,[[42624,22050,true],[4130,11025,true]]);
 assert.equal(source.miss,null);assert(Math.abs(source.hit.hitRect.width-.125)<1e-7);assert.equal(source.hit.rawDamage,0);assert.equal(source.reverseMiss,null);assert(Math.abs(source.reverseHit.hitRect.width-.125)<1e-7);
 await p.locator("canvas").click({position:{x:10,y:10}});
 const step=n=>p.evaluate(n=>window.assistTest.advance(n),n);
 await step(8);await p.keyboard.down("o");let r=await step(4);await p.keyboard.up("o");
 assert.equal(r.events.filter(e=>e.type==="call").length,1);assert.equal(r.events.find(e=>e.type==="call").fzqiBefore,100);
 r=await step(45);assert(r.actor?.cinematic);const pausedAt=r.actor.frame,worldTick=r.tick;
 await p.evaluate(()=>window.assistTest.pause(true));r=await step(15);
 assert.equal(r.actor.frame,pausedAt);assert.equal(r.tick,worldTick);
 await p.evaluate(()=>window.assistTest.pause(false));r=await step(16);
 assert.equal(r.tick,worldTick);assert(r.actor.frame>pausedAt);
 // Cannot resummon while the original gauge is empty.
 await p.keyboard.down("o");r=await step(70);await p.keyboard.up("o");
 assert.equal(r.events.filter(e=>e.type==="call").length,1);
 r=await step(310);
 assert.deepEqual(r.hits.map(h=>[h.sourceFrame,h.id,h.hitVO.power,h.hpBefore,h.hpAfter]),[[48,"atm1",0,1000,1000],[128,"atm2",20,1000,980],[144,"atm2",20,980,960],[160,"atm2",20,960,940],[176,"atm3",40,940,900]]);
 assert.equal(r.hits.at(-1).hitVO.hurtTime,100);assert.equal(r.events.find(e=>e.type==="just-hit").next,92);assert(r.events.some(e=>e.type==="move-target"&&e.frame===92&&e.x===e.targetX));
 assert.deepEqual(r.qi.map(v=>Math.round(v*10)/10),[15,8]);assert.equal(r.mode,40);assert.equal(r.hp,900);
 assert(r.path.includes(1046)&&r.path.includes(1051)&&r.path.includes(1061)&&r.path.includes(1070)&&r.path.includes(1079));
 assert(r.actor===null&&r.phase==="move"&&r.effects===0&&r.actorPaint>100);
 assert(r.voices.some(v=>v[0]===42624)&&r.voices.filter(v=>v[0]===4130).length===4&&r.voices.some(v=>v[0]===7423)&&r.voices.some(v=>v[0]===16128));
 const hit=r;
 await p.evaluate(()=>window.assistTest.reset());await step(8);
 await p.keyboard.down("ArrowRight");r=await step(100);await p.keyboard.up("ArrowRight");assert(r.p2x>780);
 await p.keyboard.down("o");r=await step(5);await p.keyboard.up("o");r=await step(210);
 assert(r.actor===null&&r.hp===1000&&r.hits.length===0&&r.effects===0);
 assert(r.events.some(e=>e.type==="retire"&&e.frame===76)&&!r.events.some(e=>e.type==="just-hit"));
 const montage=await p.evaluate(()=>window.assistTest.montage());
 assert(montage.pixels>3000&&montage.calls.some(e=>e.filter==="brightness(0%)")&&montage.calls.some(e=>e.mat[1]!==0));
 if(process.env.BVN_ITACHI_ASSIST_SHOT)await p.screenshot({path:process.env.BVN_ITACHI_ASSIST_SHOT});
 // Assets, not optimistic metadata, admit the claimed pack. Missing common
 // Type4 pixel media also rejects the dedicated normal-training receipt.
 for(const file of ["actor.png","itachi-b.png","sound-43.wav"]){
  const route="**/assets/stock-itachi-assist/"+file;await p.route(route,x=>x.abort());
  assert(await p.evaluate(async()=>!(await(await import("./original-stock-itachi-assist.mjs")).loadOriginalItachiAssist())));await p.unroute(route);
 }
 const route="**/assets/stock-light-magic-hit-effects/light-magic-hit.png";await p.route(route,x=>x.abort());
 assert(await p.evaluate(async()=>!(await(await import("./original-training-itachi-assist-resources.mjs")).loadTrainingItachiAssistResources({id:"itachi",seat:1}))));await p.unroute(route);
 await p.evaluate(()=>window.assistTest.dispose());assert.deepEqual(outside,[]);assert.deepEqual(errs,[]);
 console.log(JSON.stringify({source,hit,miss:r,montage:{pixels:montage.pixels,draws:montage.calls.length}}));
}finally{await b.close();}
