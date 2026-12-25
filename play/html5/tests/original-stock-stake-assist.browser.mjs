import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block",viewport:{width:840,height:610}}),outside=[],errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();outside.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-stake-assist.mjs",url).href);
 const source=await p.evaluate(async()=>{
  const [M,R,W,C,D,A,PAIR,INPUT,MEDIA,S,N,FJ,V]=await Promise.all([
   "original-stock-stake-assist","original-training-stake-assist-resources","stock-stake-assist-clock","stock-stake-assist-contact","local-duel-state","local-duel-actors","local-duel-contact","local-duel-input",
   "stock-training-stake-assist-media","xianshi-stage","stock-naruto-j","stock-first-j","stock-naruto-ground-u-fly"].map(v=>import("./"+v+".mjs")));
  const pack=await R.loadTrainingStakeAssistResources({id:"stake",seat:1});
  const actor=pack?.actor;let view=MEDIA.createTrainingStakeAssistMedia({stake:pack},{rng:()=>.5});
  if(!M.isOriginalStakeAssist(actor)||!view)throw Error("Original Stake source not admitted");
  const canvas=document.createElement("canvas");canvas.width=800;canvas.height=600;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx),fill=ctx.fillRect.bind(ctx),draws=[],voices=[],shines=[];
  ctx.drawImage=function(img,...args){draws.push({size:[img.width,img.height],blend:this.globalCompositeOperation});return draw(img,...args);};
  ctx.fillRect=function(...args){if(this.globalCompositeOperation==="lighter")shines.push([this.fillStyle,this.globalAlpha]);return fill(...args);};
  const oldStart=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){voices.push([this.buffer.length,this.buffer.numberOfChannels,this.buffer.sampleRate]);return oldStart.apply(this,a);};
  canvas.addEventListener("pointerdown",e=>view.unlock(e));const input=INPUT.bindLocalDuelInput(window,{p1Assist:true});
  function init(){const w=D.createLocalDuel({createActor:A.createLocalStockActor,mode:40,fightTime:-1,stage:S.XIANSHI_STAGE});return {...w,p1:{...w.p1,qi:0,hpMax:1000,fzqi:100},p2:{...w.p2,qi:0,hpMax:1000}};}
  let world=init(),assist=W.newTrainingStake(),events=[],hits=[],path=[],rows=[],paused=false,actorPaint=0,flyPaint=0;
  const base=A.makeLocalStockStep({narutoJ:N,capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump","ground-j1"]}});
  function frame(){
   const keys=input.sample(),prior=world,animation=(world.outerTick+1)%2===0;
   const lane=W.beginTrainingStakeWall(assist,{input:keys[0],paused,effectAnimation:animation,media:pack,stage:world.stage});
   if(!paused)world=D.stepLocalDuel(world,keys,{trackQi:true,pauseWorld:lane.pauseWorld,
    stepActor(a,v,k,c){if(a.active==="stake-assist-hurt")return W.stepStakeAssistVictim(a,c);if(a.stakeResume&&c.animation)a={...a,stakeResume:false,canBeHit:true,isAllowBeHit:true};
     const next=base(a.slot==="p1"?lane.beforeActor(a):a,v,k,c);return a.slot==="p1"?lane.afterActor(next,c.animation):next;},
    pushBodies:PAIR.pushLocalStockBodies,beforeContacts:lane.beforeContacts,resolveContacts(a,v,c){return lane.afterContacts(PAIR.resolveLocalStockContacts(a,v,c),c);}
   });
   const done=lane.finish();assist=done.state;events.push(...done.evidence.events);hits.push(...done.evidence.contacts);
   if(world.p2.frame!==path.at(-1))path.push(world.p2.frame);
   if(!paused){rows.push([world.outerTick,world.tick,assist.actor?.frame??null,world.p2.frame,world.p2.x]);view.consume(done.evidence,{animation,battle:world,previous:prior,worldRan:prior.tick!==world.tick});}
   ctx.fillStyle="#9da4ae";ctx.fillRect(0,0,800,600);ctx.fillStyle="#715e44";ctx.fillRect(0,570,800,30);
   const old=draws.length;view.draw(ctx,assist);view.shine(ctx);if(view.drawReaction(ctx,world.p2))flyPaint++;
   actorPaint+=draws.slice(old).filter(z=>z.size.join()==="302,5060").length;
  }
  window.stakeTest={advance(n){for(let i=0;i<n;i++)frame();return this.read();},
   read(){return {actor:assist.actor,events,hits,path,rows,hp:[world.p1.hp,world.p2.hp],qi:[world.p1.qi,world.p2.qi],fz:world.p1.fzqi,phase:world.p2.active,x:[world.p1.x,world.p2.x],y:world.p2.y,tick:world.tick,effects:assist.effects.length,actorPaint,flyPaint,voices,shines,draws:draws.filter(z=>z.size.join()==="435,268").length};},
   pause(v){paused=v;},reset(){world=init();assist=W.newTrainingStake();events=[];hits=[];path=[];rows=[];actorPaint=flyPaint=0;draws.length=0;voices.length=0;shines.length=0;input.reset();view.dispose();view=MEDIA.createTrainingStakeAssistMedia({stake:pack},{rng:()=>.5});},
   dispose(){input.teardown();view.dispose();pack.dispose();}
  };
  const a={kind:"stake-assist",x:100,y:570,direct:1,frame:59,isAttacking:true};
  const target={...world.p2,y:570,cachedBodyFrame:1,frame:1,facing:1,grounded:true,hp:1000};
  const marker=actor.hit(59),loc=FJ.readStockFirstJFrame("naruto",1).body,edge=a.x+marker.x+marker.width-loc.x;
  const sample=d=>C.sampleTrainingStakeContact(pack,a,{...target,x:edge+d},{animation:true,stage:S.XIANSHI_STAGE});
  const v={...target,x:160},hit=C.sampleTrainingStakeContact(pack,a,v,{animation:true,stage:S.XIANSHI_STAGE}),fly=V.beginStockNarutoStakeFly(v,hit);
  ctx.clearRect(0,0,800,600);actor.drawActor(ctx,59,300,570,1);const pixels=ctx.getImageData(0,0,800,600).data;
  return {marker,face:[actor.face("small").width,actor.face("big").width],near:sample(-.125),far:sample(.001),flyHp:fly.state.hp,flyReplay:V.beginStockNarutoStakeFly(v,hit),forged:V.beginStockNarutoStakeFly(v,{...hit}),
   pixels:pixels.filter((v,i)=>i%4===3&&v>0).length,
   cues:[34,43,54].map(f=>{const v=actor.sound(f);return [v.length,v.numberOfChannels,v.sampleRate,v.getChannelData(0).some(x=>Math.abs(x)>.005)];}),
   marks:[33,34,36,37,43,45,46,59,61,62].map(f=>[f,actor.hit(f)?.id??null])};
 });
 assert.deepEqual(source.face,[50,245]);assert.deepEqual(source.cues,[[8064,1,44100,true],[8064,1,44100,true],[9792,1,11025,true]]);
 assert(source.pixels>100&&source.far===null&&source.near&&source.flyHp===900&&source.flyReplay===null&&source.forged===null);
 assert.deepEqual(source.marks,[[33,null],[34,"atm1"],[36,"atm1"],[37,null],[43,"atm2"],[45,"atm2"],[46,null],[59,"atm3"],[61,"atm3"],[62,null]]);
 await p.locator("canvas").click({position:{x:10,y:10}});const step=n=>p.evaluate(n=>window.stakeTest.advance(n),n);
 await step(6);await p.keyboard.down("o");let r=await step(4);await p.keyboard.up("o");assert(r.actor);
 while(r.actor?.frame<10)r=await step(1);assert.equal(r.actor.frame,10);const frozen=r.tick;
 await p.evaluate(()=>window.stakeTest.pause(true));r=await step(20);assert.equal(r.actor.frame,10);assert.equal(r.tick,frozen);
 await p.evaluate(()=>window.stakeTest.pause(false));while(r.actor?.frame<21)r=await step(1);assert(r.tick-frozen<=1);
 await p.keyboard.down("o");r=await step(360);await p.keyboard.up("o");
 assert.equal(r.events.filter(e=>e.type==="call").length,1);
 assert(r.hits.some(h=>h.id==="atm1")&&r.hits.filter(h=>h.id==="atm2").length===1&&r.hits.some(h=>h.id==="atm3"),"actual three original hit phases "+JSON.stringify({hits:r.hits,x:r.x,events:r.events}));
 assert.deepEqual(r.hits.map(h=>h.sourceFrame),[34,43,59]);assert.equal(r.hp[1],860);assert.equal(r.hits.at(-1).hpAfter,r.hp[1]);assert(r.hits.every((h,i)=>i===0||h.hpBefore===r.hits[i-1].hpAfter&&h.sourceFrame-r.hits[i-1].sourceFrame>=4));
 assert(r.events.some(e=>e.type==="retire"&&e.frame===83)&&r.actor===null&&r.effects===0&&r.actorPaint>100&&r.flyPaint>20);
 assert([1046,1051,1061,1070,1079,1].every(f=>r.path.includes(f)));
 assert([17952,13248,8064,9792,16128,7423,10944,9216].every(n=>r.voices.some(v=>v[0]===n)),JSON.stringify(r.voices));
 assert(r.events.filter(e=>e.type==="portal").every(e=>e.symbol===336&&e.sound===20));assert(!r.voices.some(v=>v[0]===8992));const good=r;
 await p.evaluate(()=>window.stakeTest.reset());await p.locator("canvas").click({position:{x:10,y:10}});await step(6);
 await p.keyboard.down("o");await step(4);await p.keyboard.up("o");while(r.actor?.frame<21)r=await step(1);
 // Input remains native: flee after original target teleport rather than edit coordinates.
 for(let i=0;i<120;i++){r=await step(1);if(r.actor?.frame===27)break;}
 assert.equal(r.actor.frame,27);await p.keyboard.down("ArrowRight");for(let i=0;i<120&&r.actor?.frame<51;i++)r=await step(1);assert.equal(r.actor.frame,51);await p.keyboard.down("Numpad2");r=await step(20);await p.keyboard.up("Numpad2");r=await step(320);await p.keyboard.up("ArrowRight");
 assert(r.hits.length===0&&r.hp[1]===1000&&r.events.some(e=>e.type==="retire"&&e.frame===83)&&r.actor===null,JSON.stringify({hits:r.hits,x:r.x,events:r.events}));const evade=r;
 const rejected=[];
 for(const route of ["stock-stake-assist/actor.png","stock-stake-assist/stake-b.png","stock-stake-assist/sound-13.wav","kon-effects/portal.png","kon-audio/kon-portal.wav","effects/ichigo-j-hit.wav","effects/naruto-j-hit.wav","garra-effects/hit-type5.png"]){
  const path="**/assets/"+route;assert(await p.evaluate(r=>fetch(new URL("../assets/"+r,location.href)).then(z=>z.ok),route),route);
  await p.route(path,z=>z.abort());assert(await p.evaluate(async()=>!(await(await import("./original-training-stake-assist-resources.mjs")).loadTrainingStakeAssistResources({id:"stake",seat:1}))),route);
  await p.unroute(path);rejected.push(route);
 }
 assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);await p.evaluate(()=>window.stakeTest.dispose());console.log(JSON.stringify({source,good,evade,rejected}));
}finally{await b.close();}
