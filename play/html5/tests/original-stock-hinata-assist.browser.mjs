import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block",viewport:{width:840,height:610}}),outside=[],errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();outside.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-hinata-assist.mjs",url).href);
 const source=await p.evaluate(async()=>{
  const [M,R,W,C,D,A,PAIR,INPUT,MEDIA,S,N,FJ,H]=await Promise.all([
   "original-stock-hinata-assist","original-training-hinata-assist-resources","stock-hinata-assist-clock","stock-hinata-assist-contact","local-duel-state","local-duel-actors","local-duel-contact","local-duel-input",
   "stock-training-hinata-assist-media","xianshi-stage","stock-naruto-j","stock-first-j","original-first-j-pack"].map(v=>import("./"+v+".mjs")));
  const pack=await R.loadTrainingHinataAssistResources({id:"hinata",seat:1});
  const hurt=await H.loadOriginalFirstJPack({expectedManifestSha256:"88dd8dfaae1643743c106de2c3d9eb718f64b1e983711eb78bb38901f4fdbe0e"});
  const actor=pack?.actor;let view=MEDIA.createTrainingHinataAssistMedia({hinata:pack},{rng:()=>.5});
  if(!M.isOriginalHinataAssist(actor)||!view)throw Error("Original Hinata source not admitted");
  const canvas=document.createElement("canvas");canvas.width=800;canvas.height=600;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx),fill=ctx.fillRect.bind(ctx),draws=[],voices=[],shines=[];
  ctx.drawImage=function(img,...args){draws.push({size:[img.width,img.height],blend:this.globalCompositeOperation});return draw(img,...args);};
  ctx.fillRect=function(...args){if(this.globalCompositeOperation==="lighter")shines.push([this.fillStyle,this.globalAlpha]);return fill(...args);};
  const oldStart=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){voices.push([this.buffer.length,this.buffer.numberOfChannels,this.buffer.sampleRate]);return oldStart.apply(this,a);};
  canvas.addEventListener("pointerdown",e=>view.unlock(e));const input=INPUT.bindLocalDuelInput(window,{p1Assist:true});
  function init(){const w=D.createLocalDuel({createActor:A.createLocalStockActor,mode:40,fightTime:-1,stage:S.XIANSHI_STAGE});return {...w,p1:{...w.p1,qi:0,hpMax:1000,fzqi:100},p2:{...w.p2,qi:0,hpMax:1000}};}
  let world=init(),assist=W.newTrainingHinata(),events=[],hits=[],path=[],rows=[],paused=false,actorPaint=0,hurtPaint=0;
  const base=A.makeLocalStockStep({narutoJ:N,capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump","ground-j1"]}});
  function frame(){
   const keys=input.sample(),prior=world,animation=(world.outerTick+1)%2===0;
   const lane=W.beginTrainingHinataWall(assist,{input:keys[0],paused,effectAnimation:animation,media:pack,stage:world.stage});
   if(!paused)world=D.stepLocalDuel(world,keys,{trackQi:true,pauseWorld:lane.pauseWorld,
    stepActor(a,v,k,c){if(a.active==="hinata-assist-hurt")return W.stepHinataAssistVictim(a,c);if(a.hinataResume&&c.animation)a={...a,hinataResume:false,canBeHit:true,isAllowBeHit:true};
     const next=base(a.slot==="p1"?lane.beforeActor(a):a,v,k,c);return a.slot==="p1"?lane.afterActor(next,c.animation):next;},
    pushBodies:PAIR.pushLocalStockBodies,beforeContacts:lane.beforeContacts,resolveContacts(a,v,c){return lane.afterContacts(PAIR.resolveLocalStockContacts(a,v,c),c);}
   });
   const done=lane.finish();assist=done.state;events.push(...done.evidence.events);hits.push(...done.evidence.contacts);
   if(world.p2.frame!==path.at(-1))path.push(world.p2.frame);
   if(!paused){rows.push([world.outerTick,world.tick,assist.actor?.frame??null,world.p2.frame,world.p2.x]);view.consume(done.evidence,{animation,battle:world,previous:prior,worldRan:prior.tick!==world.tick});}
   ctx.fillStyle="#9da4ae";ctx.fillRect(0,0,800,600);ctx.fillStyle="#715e44";ctx.fillRect(0,570,800,30);
   const old=draws.length;view.draw(ctx,assist);view.shine(ctx);
   const v=world.p2;if(v.active==="hinata-assist-hurt"){
    const c=H.findOriginalFirstJCell(hurt,"naruto","hurt",v.frame);
    if(!c)throw Error("Missing original ordinary Naruto frame");
    ctx.save();ctx.translate(v.x,v.y);ctx.scale(v.facing,1);
    ctx.drawImage(hurt.images.naruto,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);ctx.restore();hurtPaint++;
   }
   actorPaint+=draws.slice(old).filter(z=>z.size.join()==="250,2983").length;
  }
  window.hinataTest={advance(n){for(let i=0;i<n;i++)frame();return this.read();},
   read(){return {actor:assist.actor,events,hits,path,rows,hp:[world.p1.hp,world.p2.hp],qi:[world.p1.qi,world.p2.qi],fz:world.p1.fzqi,phase:world.p2.active,x:[world.p1.x,world.p2.x],y:world.p2.y,tick:world.tick,effects:assist.effects.length,actorPaint,hurtPaint,hurtHold:world.p2.hinataHurtHold??null,hurtAge:world.p2.hurtAge??null,voices,shines,draws:draws.filter(z=>z.size.join()==="237,138").length};},
   pause(v){paused=v;},reset(){world=init();assist=W.newTrainingHinata();events=[];hits=[];path=[];rows=[];actorPaint=hurtPaint=0;draws.length=0;voices.length=0;shines.length=0;input.reset();view.dispose();view=MEDIA.createTrainingHinataAssistMedia({hinata:pack},{rng:()=>.5});},
   dispose(){input.teardown();view.dispose();pack.dispose();hurt.dispose?.();}
  };
  const a={kind:"hinata-assist",x:100,y:S.XIANSHI_STAGE.playerBottom,direct:1,frame:29,isAttacking:true};
  const target={...world.p2,y:a.y,cachedBodyFrame:1,frame:1,facing:1,grounded:true,hp:1000};
  const marker=actor.hit(29),loc=FJ.readStockFirstJFrame("naruto",1).body,edge=a.x+marker.x+marker.width-loc.x;
  const sample=d=>C.sampleTrainingHinataContact(pack,a,{...target,x:edge+d},{animation:true,stage:S.XIANSHI_STAGE});
  ctx.clearRect(0,0,800,600);actor.drawActor(ctx,29,300,570,1);const pixels=ctx.getImageData(0,0,800,600).data;
  return {marker,face:[actor.face("small").width,actor.face("big").width],near:sample(-.125),far:sample(.001),
    pixels:pixels.filter((v,i)=>i%4===3&&v>0).length,
    cues:actor.sounds(29).map(({id,buffer:v})=>[id,v.length,v.numberOfChannels,v.sampleRate,v.getChannelData(0).some(x=>Math.abs(x)>.005)]),
    marks:[28,29,44,45].map(f=>[f,actor.hit(f)?.id??null])};
 });
 assert.deepEqual(source.face,[50,245]);assert.deepEqual(source.cues,[[22,5264,1,11025,true],[23,10416,1,11025,true]]);
 assert(source.pixels>100&&source.far===null&&source.near&&Math.abs(source.near.hitRect.width-.125)<1e-6&&source.near.hitVO.hurtType===0&&source.near.hitVO.hurtTime===1000&&source.near.hitVO.isBreakDef===true);
 assert.deepEqual(source.marks,[[28,null],[29,"atm1"],[44,"atm1"],[45,null]]);
 await p.locator("canvas").click({position:{x:10,y:10}});const step=n=>p.evaluate(n=>window.hinataTest.advance(n),n);
 await step(6);await p.keyboard.down("ArrowLeft");let r=await step(40);await p.keyboard.up("ArrowLeft");await p.keyboard.down("o");r=await step(4);await p.keyboard.up("o");assert(r.actor);
 while(r.actor?.frame<13)r=await step(1);assert.equal(r.actor.frame,13);const frozen=r.tick;
 await p.evaluate(()=>window.hinataTest.pause(true));r=await step(20);assert.equal(r.actor.frame,13);assert.equal(r.tick,frozen);
 await p.evaluate(()=>window.hinataTest.pause(false));while(r.actor?.frame<28)r=await step(1);assert(r.tick-frozen<=1);
 await p.keyboard.down("o");for(let i=0;i<200&&r.actor?.frame<45;i++)r=await step(1);await p.keyboard.up("o");
 assert.deepEqual(r.hits.map(h=>h.sourceFrame),[29,33,37,41],JSON.stringify({hits:r.hits,x:r.x,events:r.events}));assert.equal(r.hp[1],920);assert.equal(r.phase,"hinata-assist-hurt");assert.equal(r.hurtHold,33);
 // The Type4 impact is not a launch: hold the ordinary source frames for 33 animation steps.
 for(let i=0;i<250&&r.hurtAge!==33;i++)r=await step(1);
 assert.equal(r.hurtAge,33);assert.equal(r.phase,"hinata-assist-hurt");assert.equal(r.y,570);
 for(let i=0;i<5&&r.phase==="hinata-assist-hurt";i++)r=await step(1);assert.equal(r.phase,"move");
 r=await step(50);
 assert.equal(r.events.filter(e=>e.type==="call").length,1);assert.equal(r.hits.length,4);assert(r.actor===null&&r.effects===0&&r.actorPaint>60&&r.hurtPaint>20);
 assert(r.events.some(e=>e.type==="retire"&&e.frame===65)&&r.path.includes(1033)&&r.path.includes(1040)&&!r.path.some(f=>f>=1046));
 assert(r.events.filter(e=>e.type==="portal").every(e=>e.symbol===776&&e.sound===10));assert(!r.voices.some(v=>v[0]===17952));
 assert([8992,13248,5264,10416,16128].every(n=>r.voices.some(v=>v[0]===n)),JSON.stringify(r.voices));
 assert(r.events.filter(e=>e.type==="sound"&&e.frame===29).map(e=>e.sound).join()==="22,23");
 assert(r.shines.some(e=>e[0]==="#ffffff"&&e[1]===.3));const good=r;
 await p.evaluate(()=>window.hinataTest.reset());await p.locator("canvas").click({position:{x:10,y:10}});await step(6);
 // Move P2 farther away, then naturally cast and observe all windows miss.
 await p.keyboard.down("ArrowRight");r=await step(90);await p.keyboard.up("ArrowRight");await p.keyboard.down("o");r=await step(4);await p.keyboard.up("o");
 assert(r.actor);r=await step(280);
 assert(r.hits.length===0&&r.hp[1]===1000&&r.events.some(e=>e.type==="retire"&&e.frame===65)&&r.actor===null,JSON.stringify({hits:r.hits,x:r.x,events:r.events}));const evade=r;
 const rejected=[];
 for(const route of ["stock-hinata-assist/actor.png","stock-hinata-assist/hinata-b.png","stock-hinata-assist/sound-22.wav","stock-hinata-assist/sound-23.wav","garra-effects/naruto-portal.png","garra-audio/garra-portal.wav","stock-light-magic-hit-effects/light-magic-hit.png","effects/naruto-j-hit.wav"]){
  const path="**/assets/"+route;assert(await p.evaluate(r=>fetch(new URL("../assets/"+r,location.href)).then(z=>z.ok),route),route);
  await p.route(path,z=>z.abort());assert(await p.evaluate(async()=>!(await(await import("./original-training-hinata-assist-resources.mjs")).loadTrainingHinataAssistResources({id:"hinata",seat:1}))),route);
  await p.unroute(path);rejected.push(route);
 }
 assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);await p.evaluate(()=>window.hinataTest.dispose());console.log(JSON.stringify({source,good,evade,rejected}));
}finally{await b.close();}
