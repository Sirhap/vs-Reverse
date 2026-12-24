// Actual source city world and real keyboard, not a title-selection claim.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block",viewport:{width:840,height:610}}),outside=[],errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();outside.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-tsunate-assist.mjs",url).href);
 const source=await p.evaluate(async()=>{
  const [M,R,W,C,D,A,PAIR,INPUT,G,MEDIA,S,N]=await Promise.all([
   "original-stock-tsunate-assist","original-training-tsunate-assist-resources","stock-tsunate-assist-clock","stock-tsunate-assist-contact","local-duel-state","local-duel-actors","local-duel-contact","local-duel-input",
   "original-mode21-garra-resources","stock-training-tsunate-assist-media","xianshi-stage","stock-naruto-j"].map(v=>import("./"+v+".mjs")));
  const [pack,garra]=await Promise.all([R.loadTrainingTsunateAssistResources({id:"tsunate",seat:1}),G.loadOriginalMode21GarraPacks({id:"garra",seat:2})]);
  const actor=pack?.actor,view=MEDIA.createTrainingTsunateAssistMedia({tsunate:pack,garra});
  if(!M.isOriginalTsunateAssist(actor)||!view)throw Error("Original Tsunate source not admitted");
  const canvas=document.createElement("canvas");canvas.width=800;canvas.height=600;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),rawDraw=ctx.drawImage.bind(ctx),draws=[],voices=[];
  ctx.drawImage=function(img,...a){const m=this.getTransform();draws.push({size:[img.width,img.height],blend:this.globalCompositeOperation,m:[m.a,m.d,m.e,m.f]});return rawDraw(img,...a);};
  const oldStart=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...a){voices.push([this.buffer.length,this.buffer.numberOfChannels,this.buffer.sampleRate]);return oldStart.apply(this,a);};
  canvas.addEventListener("pointerdown",view.unlock);const input=INPUT.bindLocalDuelInput(window,{p1Assist:true});
  function init(){const w=D.createLocalDuel({createActor:A.createLocalStockActor,mode:40,fightTime:-1,stage:S.XIANSHI_STAGE});
   return {...w,p1:{...w.p1,qi:0,hpMax:1000,fzqi:100},p2:{...w.p2,qi:0,hpMax:1000}};}
  let world=init(),assist=W.newTrainingTsunate(),events=[],hits=[],normal=[],path=[],paused=false,actorPaint=0,healsPaint=0,flyPaint=0;
  const base=A.makeLocalStockStep({narutoJ:N,capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump","ground-j1"]}});
  function frame(){
   const keys=input.sample(),prior=world,animation=(world.outerTick+1)%2===0;
   const lane=W.beginTrainingTsunateWall(assist,{input:keys[0],paused,effectAnimation:animation,media:pack,stage:world.stage});
   if(!paused)world=D.stepLocalDuel(world,keys,{trackQi:true,
    stepActor(a,v,k,c){const next=base(a.slot==="p1"?lane.beforeActor(a):a,v,k,c);return a.slot==="p1"?lane.afterActor(next,c.animation):next;},
    pushBodies:PAIR.pushLocalStockBodies,beforeContacts:lane.beforeContacts,
    resolveContacts(a,v,c){return lane.afterContacts(PAIR.resolveLocalStockContacts(lane.applyOwnerHeal(a),v,c),c);}
   });
   const done=lane.finish();assist=done.state;events.push(...done.evidence.events);hits.push(...done.evidence.contacts);
   normal.push(...world.contacts.filter(h=>h.attacker==="p2"));
   if(world.p2.frame!==path.at(-1))path.push(world.p2.frame);
   ctx.fillStyle="#9da4ae";ctx.fillRect(0,0,800,600);ctx.fillStyle="#715e44";ctx.fillRect(0,570,800,30);
   const old=draws.length;view.draw(ctx,assist);view.shine(ctx);if(view.drawReaction(ctx,world.p2))flyPaint++;
   view.consume(done.evidence,{animation,battle:world,previous:prior,worldRan:prior.tick!==world.tick});
   const current=draws.slice(old).filter(v=>v.size.join()==="103,2321");actorPaint+=current.length;healsPaint+=current.filter(v=>v.blend==="lighter").length;
  }
  window.tsunateTest={advance(n){for(let i=0;i<n;i++)frame();return this.read();},
   read(){return {actor:assist.actor,events:events.slice(),hits:hits.slice(),normal:normal.slice(),path:path.slice(),hp:[world.p1.hp,world.p2.hp],qi:[world.p1.qi,world.p2.qi],fz:world.p1.fzqi,phase:[world.p1.active,world.p2.active],x:[world.p1.x,world.p2.x],y:[world.p1.y,world.p2.y],tick:world.tick,effects:assist.effects.length,actorPaint,healsPaint,flyPaint,voices:voices.slice()};},
   reset(){world=init();assist=W.newTrainingTsunate();events=[];hits=[];normal=[];path=[];actorPaint=healsPaint=flyPaint=0;input.reset();},
   pause(v){paused=v;},dispose(){input.teardown();view.dispose();pack.dispose();for(const o of Object.values(garra))o.dispose();}
  };
  const a={kind:"tsunate",x:100,y:570,direct:1,frame:7,isAttacking:true};
  const owner={...world.p1,y:570,frame:1,cachedBodyFrame:1,hp:960,hpMax:1000,facing:1};
  const FJ=await import("./stock-first-j.mjs"),body=FJ.readStockFirstJFrame("ichigo",1).body;
  const marker=actor.heal(7),edge=a.x+marker.x+marker.width-body.x;
  const sample=d=>C.sampleTrainingTsunateHeal(pack,a,{...owner,x:edge+d},{animation:true,stage:S.XIANSHI_STAGE});
  const reverseEdge=500-marker.x-marker.width-body.x-body.width;
  const reverse=d=>C.sampleTrainingTsunateHeal(pack,{...a,x:500,direct:-1},{...owner,x:reverseEdge+d},{animation:true,stage:S.XIANSHI_STAGE});
  return {face:[actor.face("small").width,actor.face("big").width],marker,hit:actor.hit(46),near:sample(-.125),far:sample(.001),reverseNear:reverse(.125),reverseFar:reverse(-.001),
   cues:[6,35,42,44].map(f=>{const v=actor.sound(f);return [v.length,v.numberOfChannels,v.sampleRate,v.getChannelData(0).some(x=>Math.abs(x)>.005)];})};
 });
 assert.deepEqual(source.face,[50,245]);assert.deepEqual(source.cues,[[10542,1,11025,true],[8064,2,11025,true],[3332,1,11025,true],[4130,1,11025,true]]);
 assert.equal(source.far,null);assert.equal(source.reverseFar,null);assert(Math.abs(source.near.hitRect.width-.125)<1e-6);assert(Math.abs(source.reverseNear.hitRect.width-.125)<1e-6);
 await p.locator("canvas").click({position:{x:10,y:10}});
 const step=n=>p.evaluate(n=>window.tsunateTest.advance(n),n);
 async function wound(){
  await step(6);
  await p.keyboard.down("ArrowLeft");let r;
  for(let i=0;i<100;i++){r=await step(1);if(r.x[1]-r.x[0]<36)break;}
  await p.keyboard.up("ArrowLeft");
  let held=false;
  for(let i=0;i<180;i++){
   r=await step(1);
   if(r.hp[0]<=960&&r.phase[0]==="move"&&r.phase[1]==="move")break;
   const push=r.hp[0]>960&&r.phase[1]==="move";
   if(push&&!held){await p.keyboard.down("Numpad1");held=true;}else if(!push&&held){await p.keyboard.up("Numpad1");held=false;}
  }
  if(held)await p.keyboard.up("Numpad1");
  assert(r.hp[0]<=960&&r.normal.length>0&&r.phase[0]==="move","actual Naruto damage "+JSON.stringify(r));
  return r;
 }
 const wounded=await wound();
 await p.keyboard.down("o");let r=await step(5);await p.keyboard.up("o");
 assert.equal(r.events.filter(e=>e.type==="call").length,1);
 await p.evaluate(()=>window.tsunateTest.pause(true));const before=r.actor.frame,oldTick=r.tick;r=await step(20);assert.equal(r.actor.frame,before);assert.equal(r.tick,oldTick);
 await p.evaluate(()=>window.tsunateTest.pause(false));
 await p.keyboard.down("o");r=await step(250);await p.keyboard.up("o");
 const heal=r.events.filter(e=>e.type==="heal");assert.deepEqual(heal.map(e=>e.frame),[7,10,13,16,19,22,25,28]);assert.equal(heal.at(-1).hpAfter,Math.min(1000,wounded.hp[0]+40));
 assert.equal(r.events.filter(e=>e.type==="call").length,1);assert.equal(r.hits.length,1);assert.equal(r.hits[0].hpAfter,950);assert.equal(r.hits[0].hitVO.hitType,5);assert.equal(Math.abs(r.hits[0].hurtVelocity.x),15);
 assert(r.events.some(e=>e.type==="move-target"&&e.frame===39)&&r.events.some(e=>e.type==="retire"&&e.frame===78)&&r.actor===null&&r.hp[1]===950&&r.effects===0&&r.healsPaint>20&&r.flyPaint>10);
 assert([1046,1051,1061,1070,1079,1].every(f=>r.path.includes(f)));
 assert([8992,10542,8064,3332,4130,10944,9216,26262,15296].every(n=>r.voices.some(v=>v[0]===n)));
 assert(r.voices.some(v=>v.join() === "8064,2,11025"));
 const good=r;
 await p.evaluate(()=>window.tsunateTest.reset());await step(6);
 // Owner runs away from the actual additive healing actor; the target
 // remains still for the source move-to-target strike.
 await p.keyboard.down("o");await step(4);await p.keyboard.up("o");await p.keyboard.down("d");r=await step(53);await p.keyboard.up("d");r=await step(210);
 assert(r.events.some(e=>e.type==="heal-miss")&&r.events.filter(e=>e.type==="heal").length<8&&r.hp[0]===1000&&r.actor===null);
 const miss=r;
 await p.evaluate(()=>window.tsunateTest.reset());await step(6);
 await p.keyboard.down("o");await step(4);await p.keyboard.up("o");
 for(let i=0;i<100;i++){r=await step(1);if(r.actor?.frame===34)break;}
 assert.equal(r.actor?.frame,34);
 await p.keyboard.down("Numpad2");await step(4);await p.keyboard.up("Numpad2");
 const strikeWindow=[];
 for(let i=0;i<220;i++){r=await step(1);if(r.actor?.frame>=46&&r.actor.frame<=48)strikeWindow.push([r.actor.frame,r.y[1]]);}
 assert(strikeWindow.length&&strikeWindow.every(([,y])=>y<531)&&!r.hits.length&&r.actor===null&&r.hp[1]===1000,"actual airborne escape "+JSON.stringify({strikeWindow,r}));
 const evade={strikeWindow,hp:r.hp,events:r.events,x:r.x,y:r.y};
 for(const route of ["stock-tsunate-assist/actor.png","stock-tsunate-assist/tsunate-b.png","stock-tsunate-assist/sound-39.wav","garra-hit-audio/garra-type5-hit.wav","stock-naruto-air-u-hurt/naruto.png"]){
  const path="**/assets/"+route;
  assert(await p.evaluate(async r=>(await fetch(new URL("../assets/"+r,location.href))).ok,route),route);
  await p.route(path,z=>z.abort());assert(await p.evaluate(async()=>!(await(await import("./original-training-tsunate-assist-resources.mjs")).loadTrainingTsunateAssistResources({id:"tsunate",seat:1}))),route);await p.unroute(path);
 }
 assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);await p.evaluate(()=>window.tsunateTest.dispose());
 console.log(JSON.stringify({source,wounded,good,miss,evade}));
}finally{await b.close();}
