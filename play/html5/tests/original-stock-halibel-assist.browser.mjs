import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block",viewport:{width:840,height:610}}),outside=[],errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();outside.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-halibel-assist.mjs",url).href);
 const source=await p.evaluate(async()=>{
  const [M,R,W,C,D,A,PAIR,INPUT,MEDIA,S,N,FJ,V]=await Promise.all([
   "original-stock-halibel-assist","original-training-halibel-assist-resources","stock-halibel-assist-clock","stock-halibel-assist-contact","local-duel-state","local-duel-actors","local-duel-contact","local-duel-input",
   "stock-training-halibel-assist-media","xianshi-stage","stock-naruto-j","stock-first-j","stock-naruto-ground-u-fly"].map(v=>import("./"+v+".mjs")));
  const pack=await R.loadTrainingHalibelAssistResources({id:"halibel",seat:1});
  const actor=pack?.actor;let view=MEDIA.createTrainingHalibelAssistMedia({halibel:pack},{rng:()=>.5});
  if(!M.isOriginalHalibelAssist(actor)||!view)throw Error("Original Halibel source not admitted");
  const canvas=document.createElement("canvas");canvas.width=800;canvas.height=600;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx),fill=ctx.fillRect.bind(ctx),draws=[],voices=[],shines=[];
  ctx.drawImage=function(img,...args){draws.push({size:[img.width,img.height],blend:this.globalCompositeOperation});return draw(img,...args);};
  ctx.fillRect=function(...args){if(this.globalCompositeOperation==="lighter")shines.push([this.fillStyle,this.globalAlpha]);return fill(...args);};
  const oldStart=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){voices.push([this.buffer.length,this.buffer.numberOfChannels,this.buffer.sampleRate]);return oldStart.apply(this,a);};
  canvas.addEventListener("pointerdown",e=>view.unlock(e));const input=INPUT.bindLocalDuelInput(window,{p1Assist:true});
  function init(){const w=D.createLocalDuel({createActor:A.createLocalStockActor,mode:40,fightTime:-1,stage:S.XIANSHI_STAGE});return {...w,p1:{...w.p1,qi:0,hpMax:1000,fzqi:100},p2:{...w.p2,qi:0,hpMax:1000}};}
  let world=init(),assist=W.newTrainingHalibel(),events=[],hits=[],path=[],rows=[],paused=false,actorPaint=0,flyPaint=0;
  const base=A.makeLocalStockStep({narutoJ:N,capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump","ground-j1"]}});
  function frame(){
   const keys=input.sample(),prior=world,animation=(world.outerTick+1)%2===0;
   const lane=W.beginTrainingHalibelWall(assist,{input:keys[0],paused,effectAnimation:animation,media:pack,stage:world.stage});
   if(!paused)world=D.stepLocalDuel(world,keys,{trackQi:true,pauseWorld:lane.pauseWorld,
    stepActor(a,v,k,c){
     const next=base(a.slot==="p1"?lane.beforeActor(a):a,v,k,c);return a.slot==="p1"?lane.afterActor(next,c.animation):next;},
    pushBodies:PAIR.pushLocalStockBodies,beforeContacts:lane.beforeContacts,resolveContacts(a,v,c){return lane.afterContacts(PAIR.resolveLocalStockContacts(a,v,c),c);}
   });
   const done=lane.finish();assist=done.state;events.push(...done.evidence.events);hits.push(...done.evidence.contacts);
   if(world.p2.frame!==path.at(-1))path.push(world.p2.frame);
   if(!paused){rows.push([world.outerTick,world.tick,assist.actor?.frame??null,world.p2.frame,world.p2.x]);view.consume(done.evidence,{animation,battle:world,previous:prior,worldRan:prior.tick!==world.tick});}
   ctx.fillStyle="#9da4ae";ctx.fillRect(0,0,800,600);ctx.fillStyle="#715e44";ctx.fillRect(0,570,800,30);
   const old=draws.length;view.draw(ctx,assist);view.shine(ctx);if(view.drawReaction(ctx,world.p2))flyPaint++;
   actorPaint+=draws.slice(old).filter(z=>z.size.join()==="306,2723").length;
  }
  window.halibelTest={advance(n){for(let i=0;i<n;i++)frame();return this.read();},
   read(){return {actor:assist.actor,events,hits,path,rows,hp:[world.p1.hp,world.p2.hp],qi:[world.p1.qi,world.p2.qi],fz:world.p1.fzqi,phase:world.p2.active,x:[world.p1.x,world.p2.x],y:world.p2.y,tick:world.tick,effects:assist.effects.length,actorPaint,flyPaint,voices,shines,draws:draws.filter(z=>z.size.join()==="435,268").length};},
   pause(v){paused=v;},reset(){world=init();assist=W.newTrainingHalibel();events=[];hits=[];path=[];rows=[];actorPaint=flyPaint=0;draws.length=0;voices.length=0;shines.length=0;input.reset();view.dispose();view=MEDIA.createTrainingHalibelAssistMedia({halibel:pack},{rng:()=>.5});},
   dispose(){input.teardown();view.dispose();pack.dispose();}
  };
  const a={kind:"halibel-assist",x:100,y:570,direct:1,frame:32,isAttacking:true};
  const target={...world.p2,y:570,cachedBodyFrame:1,frame:1,facing:1,grounded:true,hp:1000};
  const marker=actor.hit(32),loc=FJ.readStockFirstJFrame("naruto",1).body,edge=a.x+marker.x+marker.width-loc.x;
  const sample=d=>C.sampleTrainingHalibelContact(pack,a,{...target,x:edge+d},{animation:true,stage:S.XIANSHI_STAGE});
  const v={...target,x:100},hit=C.sampleTrainingHalibelContact(pack,a,v,{animation:true,stage:S.XIANSHI_STAGE}),fly=V.beginStockNarutoHalibelFly(v,hit);
  ctx.clearRect(0,0,800,600);actor.drawActor(ctx,32,300,570,1);const pixels=ctx.getImageData(0,0,800,600).data;
  return {marker,face:[actor.face("small").width,actor.face("big").width],near:sample(-.125),far:sample(.001),flyHp:fly.state.hp,flyReplay:V.beginStockNarutoHalibelFly(v,hit),forged:V.beginStockNarutoHalibelFly(v,{...hit}),
   pixels:pixels.filter((v,i)=>i%4===3&&v>0).length,cyan:pixels.filter((v,i)=>i%4===3&&v>0&&v<255&&pixels[i-1]===255&&pixels[i-2]===255).length,
   cues:[33].map(f=>{const v=actor.sound(f);return [v.length,v.numberOfChannels,v.sampleRate,v.getChannelData(0).some(x=>Math.abs(x)>.005)];}),
   marks:[31,32,42,43].map(f=>[f,actor.hit(f)?.id??null])};
 });
 assert.deepEqual(source.face,[50,245]);assert.deepEqual(source.cues,[[10973,1,11025,true]]);
 assert(source.pixels>100&&source.cyan>10&&source.far===null&&source.near&&source.flyHp===890&&source.flyReplay===null&&source.forged===null);
 assert.deepEqual(source.marks,[[31,null],[32,"atm1"],[42,"atm1"],[43,null]]);
 await p.locator("canvas").click({position:{x:10,y:10}});const step=n=>p.evaluate(n=>window.halibelTest.advance(n),n);
 await step(6);await p.keyboard.down("o");let r=await step(4);await p.keyboard.up("o");assert(r.actor);
 while(r.actor?.frame<16)r=await step(1);assert.equal(r.actor.frame,16);const frozen=r.tick;
 await p.evaluate(()=>window.halibelTest.pause(true));r=await step(20);assert.equal(r.actor.frame,16);assert.equal(r.tick,frozen);
 await p.evaluate(()=>window.halibelTest.pause(false));while(r.actor?.frame<30)r=await step(1);assert(r.tick-frozen<=1);
 await p.keyboard.down("o");r=await step(360);await p.keyboard.up("o");
 assert.equal(r.events.filter(e=>e.type==="call").length,1);
 assert.equal(r.hits.length,1,JSON.stringify({hits:r.hits,x:r.x,events:r.events}));
 assert(r.hits[0].sourceFrame===40&&r.hits[0].hpAfter===890&&r.hits[0].hitVO.hurtType===1);
 assert(r.events.some(e=>e.type==="retire"&&e.frame===60)&&r.actor===null&&r.effects===0&&r.actorPaint>60&&r.flyPaint>20);
 assert([1046,1051,1061,1070,1079,1].every(f=>r.path.includes(f)));
 assert([17952,13248,10973,9216,10944].every(n=>r.voices.some(v=>v[0]===n)),JSON.stringify(r.voices));
 assert(r.events.filter(e=>e.type==="portal").every(e=>e.symbol===336&&e.sound===20));assert(!r.voices.some(v=>v[0]===8992));assert(r.shines.some(e=>e[0]==="#906068"&&e[1]===.2));const good=r;
 await p.evaluate(()=>window.halibelTest.reset());await p.locator("canvas").click({position:{x:10,y:10}});await step(6);
 await p.keyboard.down("ArrowRight");r=await step(90);await p.keyboard.up("ArrowRight");await p.keyboard.down("o");r=await step(4);await p.keyboard.up("o");
 assert(r.actor);r=await step(320);
 assert(r.hits.length===0&&r.hp[1]===1000&&r.events.some(e=>e.type==="retire"&&e.frame===60)&&r.actor===null,JSON.stringify({hits:r.hits,x:r.x,events:r.events}));const evade=r;
 const rejected=[];
 for(const route of ["stock-halibel-assist/actor.png","stock-halibel-assist/harribel-b.png","stock-halibel-assist/sound-13.wav","kon-effects/portal.png","kon-audio/kon-portal.wav","garra-hit-audio/garra-type5-hit.wav","stock-naruto-air-u-hurt/naruto.png","garra-effects/hit-type5.png"]){
  const path="**/assets/"+route;assert(await p.evaluate(r=>fetch(new URL("../assets/"+r,location.href)).then(z=>z.ok),route),route);
  await p.route(path,z=>z.abort());assert(await p.evaluate(async()=>!(await(await import("./original-training-halibel-assist-resources.mjs")).loadTrainingHalibelAssistResources({id:"halibel",seat:1}))),route);
  await p.unroute(path);rejected.push(route);
 }
 assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);await p.evaluate(()=>window.halibelTest.dispose());console.log(JSON.stringify({source,good,evade,rejected}));
}finally{await b.close();}
