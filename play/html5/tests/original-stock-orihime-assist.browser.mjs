// Signed original city component, real input and owner-only medicine.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block",viewport:{width:840,height:610}}),outside=[],errors=[];
 p.on("pageerror",e=>errors.push(e.message));await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();outside.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-orihime-assist.mjs",url).href);
 const source=await p.evaluate(async()=>{
  const [M,R,W,D,A,PAIR,INPUT,G,MEDIA,S,N,FJ]=await Promise.all(["original-stock-orihime-assist","original-training-orihime-assist-resources","stock-orihime-assist-clock","local-duel-state","local-duel-actors","local-duel-contact","local-duel-input","original-mode21-garra-resources","stock-training-orihime-assist-media","xianshi-stage","stock-naruto-j","stock-first-j"].map(v=>import("./"+v+".mjs")));
  const [pack,garra]=await Promise.all([R.loadTrainingOrihimeAssistResources({id:"orihime",seat:1}),G.loadOriginalMode21GarraPacks({id:"garra",seat:2})]);
  const actor=pack?.actor,view=MEDIA.createTrainingOrihimeAssistMedia({orihime:pack,garra});
  if(!M.isOriginalOrihimeAssist(actor)||!view)throw Error("Original Orihime source not admitted");
  const canvas=document.createElement("canvas");canvas.width=800;canvas.height=600;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),rawDraw=ctx.drawImage.bind(ctx),draws=[],voices=[];
  ctx.drawImage=function(img,...a){const m=this.getTransform();draws.push({size:[img.width,img.height],alpha:this.globalAlpha,m:[m.a,m.d,m.e,m.f],dest:a.slice(-4)});return rawDraw(img,...a);};
  const oldStart=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){voices.push([this.buffer.length,this.buffer.numberOfChannels,this.buffer.sampleRate]);return oldStart.apply(this,a);};
  canvas.addEventListener("pointerdown",view.unlock);const input=INPUT.bindLocalDuelInput(window,{p1Assist:true});
  function init(){const w=D.createLocalDuel({createActor:A.createLocalStockActor,mode:40,fightTime:-1,stage:S.XIANSHI_STAGE});return {...w,p1:{...w.p1,qi:0,hpMax:1000,fzqi:100},p2:{...w.p2,qi:0,hpMax:1000}};}
  let world=init(),assist=W.newTrainingOrihime(),events=[],hits=[],normal=[],rows=[],paused=false,actorPaint=0,fieldPaint=0,fieldPixels=0;
  const base=A.makeLocalStockStep({narutoJ:N,capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump","ground-j1"]}});
  function frame(){
   const keys=input.sample(),prior=world,animation=(world.outerTick+1)%2===0;
   const lane=W.beginTrainingOrihimeWall(assist,{input:keys[0],paused,effectAnimation:animation,media:pack,stage:world.stage});
   if(!paused)world=D.stepLocalDuel(world,keys,{trackQi:true,pauseWorld:lane.pauseWorld,
    stepActor(a,v,k,c){const next=base(a.slot==="p1"?lane.beforeActor(a):a,v,k,c);return a.slot==="p1"?lane.afterActor(next,c.animation):next;},
    pushBodies:PAIR.pushLocalStockBodies,beforeContacts:lane.beforeContacts,
    resolveContacts(a,v,c){return PAIR.resolveLocalStockContacts(lane.applyOwnerHeal(a),v,c);}
   });
   const done=lane.finish();assist=done.state;events.push(...done.evidence.events);hits.push(...done.evidence.contacts);
   if(prior.tick!==world.tick)normal.push(...world.contacts.filter(h=>h.attacker==="p2"));
   if(!paused){rows.push({tick:world.tick,outer:world.outerTick,f:assist.actor?.frame??null,hero:world.p1.x,actor:assist.actor?.x??null,cinematic:assist.actor?.cinematic??false});view.consume(done.evidence);}
   ctx.fillStyle="#a5a5a5";ctx.fillRect(0,0,800,600);ctx.fillStyle="#715e44";ctx.fillRect(0,570,800,30);
   const old=draws.length;view.draw(ctx,assist);
   const list=draws.slice(old).filter(v=>v.size.join()==="102,1599");actorPaint+=list.length;
   const field=list.filter(v=>v.alpha>0&&v.alpha<1);fieldPaint+=field.length;
   if(field.length&&assist.actor) {
    const x=Math.max(0,Math.min(740,Math.floor(assist.actor.x-30))),y=Math.max(0,Math.min(540,Math.floor(assist.actor.y-80)));
    const d=ctx.getImageData(x,y,60,60).data;for(let i=0;i<d.length;i+=4)if(d[i]!==165||d[i+1]!==165||d[i+2]!==165)fieldPixels++;
   }
  }
  window.orihimeTest={advance(n){for(let i=0;i<n;i++)frame();return this.read();},
   read(){return {actor:assist.actor,events:events.slice(),hits:hits.slice(),normal:normal.slice(),rows,
    hp:[world.p1.hp,world.p2.hp],qi:[world.p1.qi,world.p2.qi],fz:world.p1.fzqi,phase:[world.p1.active,world.p2.active],x:[world.p1.x,world.p2.x],y:[world.p1.y,world.p2.y],tick:world.tick,effects:assist.effects.length,actorPaint,fieldPaint,fieldPixels,voices:voices.slice()};},
   reset(){world=init();assist=W.newTrainingOrihime();events=[];hits=[];normal=[];rows=[];actorPaint=fieldPaint=fieldPixels=0;input.reset();},
   pause(v){paused=v;},dispose(){input.teardown();view.dispose();pack.dispose();for(const o of Object.values(garra))o.dispose();}
  };
  const a={kind:"orihime",x:100,y:570,direct:1,frame:50,isAttacking:true};
  const owner={...world.p1,frame:1,cachedBodyFrame:1,y:570,hp:995,hpMax:1000,facing:1};
  const body=FJ.readStockFirstJFrame("ichigo",1).body,marker=actor.heal(50),edge=a.x+marker.x+marker.width-body.x;
  const sample=d=>W.sampleTrainingOrihimeHeal(pack,a,{...owner,x:edge+d},{animation:true,stage:S.XIANSHI_STAGE});
  const revEdge=500-marker.x-marker.width-body.x-body.width;
  const reverse=d=>W.sampleTrainingOrihimeHeal(pack,{...a,x:500,direct:-1},{...owner,x:revEdge+d},{animation:true,stage:S.XIANSHI_STAGE});
  const sourceDraw=[];const prev=draws.length;actor.drawActor(ctx,50,300,570,1);actor.drawActor(ctx,69,300,570,-1);sourceDraw.push(...draws.slice(prev));
  ctx.clearRect(0,0,800,600);actor.drawActor(ctx,50,300,570,1);
  const withField=ctx.getImageData(200,450,200,150).data,observedDraw=ctx.drawImage;
  ctx.drawImage=function(img,...args){if(this.globalAlpha===1)return observedDraw.call(this,img,...args);};
  ctx.clearRect(0,0,800,600);actor.drawActor(ctx,50,300,570,1);ctx.drawImage=observedDraw;
  const withoutField=ctx.getImageData(200,450,200,150).data;let exactFieldPixels=0;
  for(let i=0;i<withField.length;i+=4)if([0,1,2,3].some(c=>withField[i+c]!==withoutField[i+c]))exactFieldPixels++;
  return {face:[actor.face("small").width,actor.face("big").width],marker,near:sample(-.125),far:sample(.001),reverseNear:reverse(.125),reverseFar:reverse(-.001),
   wrongOwner:W.sampleTrainingOrihimeHeal(pack,a,{...owner,slot:"p2",id:"naruto",x:edge-.125},{animation:true,stage:S.XIANSHI_STAGE}),
   cold:W.sampleTrainingOrihimeHeal(pack,a,{...owner,cachedBodyFrame:null,x:edge-.125},{animation:true,stage:S.XIANSHI_STAGE}),sourceDraw,exactFieldPixels,
   cues:[28,31].map(f=>{const v=actor.sound(f);return [v.length,v.numberOfChannels,v.sampleRate,v.getChannelData(0).some(x=>Math.abs(x)>.005)];})};
 });
 assert.deepEqual(source.face,[50,245]);assert.deepEqual(source.cues,[[4130,1,11025,true],[51264,1,22050,true]]);
 assert.equal(source.far,null);assert.equal(source.reverseFar,null);assert.equal(source.wrongOwner,null);assert.equal(source.cold,null);
 assert.equal(source.near.hpAfter,1000);assert(Math.abs(source.near.hitRect.width-.125)<1e-6);assert(Math.abs(source.reverseNear.hitRect.width-.125)<1e-6);
 assert(source.exactFieldPixels>100);assert(source.sourceDraw.some(d=>d.alpha===.5&&Math.abs(d.dest[2]-31.3125)<.001)&&source.sourceDraw.some(d=>d.alpha===.375));
 await p.locator("canvas").click({position:{x:10,y:10}});const step=n=>p.evaluate(n=>window.orihimeTest.advance(n),n);
 async function wound(hp){
  await step(6);await p.keyboard.down("ArrowLeft");let r;
  for(let i=0;i<100;i++){r=await step(1);if(r.x[1]-r.x[0]<36)break;}await p.keyboard.up("ArrowLeft");
  let held=false;
  for(let i=0;i<500;i++){
   r=await step(1);if(r.hp[0]<=hp&&r.phase[0]==="move"&&r.phase[1]==="move")break;
   const push=r.hp[0]>hp&&r.phase[1]==="move";
   if(push&&!held){await p.keyboard.down("Numpad1");held=true;}else if(!push&&held){await p.keyboard.up("Numpad1");held=false;}
  }
  if(held)await p.keyboard.up("Numpad1");
  assert(r.hp[0]<=hp&&r.normal.length>0&&r.phase[0]==="move","actual Naruto damage "+JSON.stringify({hp:r.hp,phase:r.phase,normal:r.normal}));return r;
 }
 const wounded=await wound(880);
 await p.keyboard.down("o");let r=await step(5);await p.keyboard.up("o");assert(r.actor);
 while(r.actor?.frame<25)r=await step(1);assert.equal(r.actor.frame,25);const frozen=r.tick;
 await p.evaluate(()=>window.orihimeTest.pause(true));r=await step(12);assert.equal(r.actor.frame,25);assert.equal(r.tick,frozen);
 await p.evaluate(()=>window.orihimeTest.pause(false));while(r.actor?.frame<48)r=await step(1);assert(r.tick-frozen<=1);
 await p.keyboard.down("o");r=await step(230);await p.keyboard.up("o");
 const heal=r.events.filter(e=>e.type==="heal");
 assert.deepEqual(heal.map(e=>e.frame),[50,52,54,56,58,60,62,64,66,68],JSON.stringify(r.events));
 assert.equal(heal.at(-1).hpAfter,wounded.hp[0]+100);assert.equal(r.hp[0],wounded.hp[0]+100);
 assert.equal(r.hp[1],1000);assert(!r.hits.length);assert(r.actor===null&&r.effects===0);
 assert(r.events.some(e=>e.type==="move"&&e.frame===11&&Math.abs(e.vecX)===6)&&r.events.some(e=>e.type==="move"&&e.frame===21&&e.vecX===0)&&r.events.some(e=>e.type==="retire"&&e.frame===77));
 assert.equal(r.events.filter(e=>e.type==="call").length,1);
 assert(r.actorPaint>100&&r.fieldPaint>25&&r.fieldPixels>0);
 assert([17952,13248,4130,51264].every(n=>r.voices.some(v=>v[0]===n)));
 assert(r.events.filter(e=>e.type==="portal").every(e=>e.symbol===336&&e.sound===20));assert(!r.voices.some(v=>v[0]===8992)); const good=r;await p.evaluate(()=>window.orihimeTest.reset());
 await step(6);await p.keyboard.down("o");await step(5);await p.keyboard.up("o");
 await p.keyboard.down("a");r=await step(70);await p.keyboard.up("a");r=await step(230);
 assert(r.events.some(e=>e.type==="heal-miss")&&!r.hits.length&&r.hp[1]===1000&&r.actor===null,JSON.stringify(r.events));const miss=r;
 for(const route of ["stock-orihime-assist/actor.png","stock-orihime-assist/orihime-b.png","stock-orihime-assist/sound-17.wav","stock-orihime-assist/sound-20.wav","stock-orihime-assist/orihime.png"]){
  const path="**/assets/"+route;await p.route(path,z=>z.abort());
  assert(await p.evaluate(async()=>!(await(await import("./original-training-orihime-assist-resources.mjs")).loadTrainingOrihimeAssistResources({id:"orihime",seat:1}))),route);await p.unroute(path);
 }
 assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);await p.evaluate(()=>window.orihimeTest.dispose());console.log(JSON.stringify({source,wounded,good,miss}));
}finally{await b.close();}
