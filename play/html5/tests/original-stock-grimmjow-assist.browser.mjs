import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block",viewport:{width:840,height:610}}),outside=[],errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();outside.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-grimmjow-assist.mjs",url).href);
 const source=await p.evaluate(async()=>{
  const [M,R,W,C,D,A,PAIR,INPUT,MEDIA,S,N,FJ,V]=await Promise.all([
   "original-stock-grimmjow-assist","original-training-grimmjow-assist-resources","stock-grimmjow-assist-clock","stock-grimmjow-assist-contact","local-duel-state","local-duel-actors","local-duel-contact","local-duel-input",
   "stock-training-grimmjow-assist-media","xianshi-stage","stock-naruto-j","stock-first-j","stock-naruto-ground-u-fly"].map(v=>import("./"+v+".mjs")));
  const pack=await R.loadTrainingGrimmjowAssistResources({id:"grimmjow",seat:1});
  const actor=pack?.actor;let view=MEDIA.createTrainingGrimmjowAssistMedia({grimmjow:pack},{rng:()=>.5});
  if(!M.isOriginalGrimmjowAssist(actor)||!view)throw Error("Original Grimmjow source not admitted");
  const canvas=document.createElement("canvas");canvas.width=800;canvas.height=600;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx),fill=ctx.fillRect.bind(ctx),draws=[],voices=[],shines=[];
  ctx.drawImage=function(img,...args){draws.push({size:[img.width,img.height],blend:this.globalCompositeOperation});return draw(img,...args);};
  ctx.fillRect=function(...args){if(this.globalCompositeOperation==="lighter")shines.push([this.fillStyle,this.globalAlpha]);return fill(...args);};
  const oldStart=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){voices.push([this.buffer.length,this.buffer.numberOfChannels,this.buffer.sampleRate]);return oldStart.apply(this,a);};
  canvas.addEventListener("pointerdown",e=>view.unlock(e));const input=INPUT.bindLocalDuelInput(window,{p1Assist:true});
  function init(){const w=D.createLocalDuel({createActor:A.createLocalStockActor,mode:40,fightTime:-1,stage:S.XIANSHI_STAGE});return {...w,p1:{...w.p1,qi:0,hpMax:1000,fzqi:100},p2:{...w.p2,qi:0,hpMax:1000}};}
  let world=init(),assist=W.newTrainingGrimmjow(),events=[],hits=[],path=[],rows=[],paused=false,actorPaint=0,flyPaint=0;
  const base=A.makeLocalStockStep({narutoJ:N,capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump","ground-j1"]}});
  function frame(){
   const keys=input.sample(),prior=world,animation=(world.outerTick+1)%2===0;
   const lane=W.beginTrainingGrimmjowWall(assist,{input:keys[0],paused,effectAnimation:animation,media:pack,stage:world.stage});
   if(!paused)world=D.stepLocalDuel(world,keys,{trackQi:true,pauseWorld:lane.pauseWorld,
    stepActor(a,v,k,c){if(a.active==="grimmjow-assist-hurt")return W.stepGrimmjowAssistVictim(a,c);if(a.grimmjowResume&&c.animation)a={...a,grimmjowResume:false,canBeHit:true,isAllowBeHit:true};
     const next=base(a.slot==="p1"?lane.beforeActor(a):a,v,k,c);return a.slot==="p1"?lane.afterActor(next,c.animation):next;},
    pushBodies:PAIR.pushLocalStockBodies,beforeContacts:lane.beforeContacts,resolveContacts(a,v,c){return lane.afterContacts(PAIR.resolveLocalStockContacts(a,v,c),c);}
   });
   const done=lane.finish();assist=done.state;events.push(...done.evidence.events);hits.push(...done.evidence.contacts);
   if(world.p2.frame!==path.at(-1))path.push(world.p2.frame);
   if(!paused){rows.push([world.outerTick,world.tick,assist.actor?.frame??null,world.p2.frame,world.p2.x]);view.consume(done.evidence,{animation,battle:world,previous:prior,worldRan:prior.tick!==world.tick});}
   ctx.fillStyle="#9da4ae";ctx.fillRect(0,0,800,600);ctx.fillStyle="#715e44";ctx.fillRect(0,570,800,30);
   const old=draws.length;view.draw(ctx,assist);view.shine(ctx);if(view.drawReaction(ctx,world.p2))flyPaint++;
   actorPaint+=draws.slice(old).filter(z=>z.size.join()==="252,1443").length;
  }
  window.grimmjowTest={advance(n){for(let i=0;i<n;i++)frame();return this.read();},
   read(){return {actor:assist.actor,events,hits,path,rows,hp:[world.p1.hp,world.p2.hp],qi:[world.p1.qi,world.p2.qi],fz:world.p1.fzqi,phase:world.p2.active,x:[world.p1.x,world.p2.x],y:world.p2.y,tick:world.tick,effects:assist.effects.length,actorPaint,flyPaint,voices,shines,draws:draws.filter(z=>z.size.join()==="435,268").length};},
   pause(v){paused=v;},reset(){world=init();assist=W.newTrainingGrimmjow();events=[];hits=[];path=[];rows=[];actorPaint=flyPaint=0;draws.length=0;voices.length=0;shines.length=0;input.reset();view.dispose();view=MEDIA.createTrainingGrimmjowAssistMedia({grimmjow:pack},{rng:()=>.5});},
   dispose(){input.teardown();view.dispose();pack.dispose();}
  };
  const a={kind:"grimmjow-assist",x:100,y:570,direct:1,frame:96,isAttacking:true};
  const target={...world.p2,y:570,cachedBodyFrame:1,frame:1,facing:1,grounded:true,hp:1000};
  const marker=actor.hit(96),loc=FJ.readStockFirstJFrame("naruto",1).body,edge=a.x+marker.x+marker.width-loc.x;
  const sample=d=>C.sampleTrainingGrimmjowContact(pack,a,{...target,x:edge+d},{animation:true,stage:S.XIANSHI_STAGE});
  const v={...target,x:160},hit=C.sampleTrainingGrimmjowContact(pack,a,v,{animation:true,stage:S.XIANSHI_STAGE}),fly=V.beginStockNarutoGrimmjowFly(v,hit);
  ctx.clearRect(0,0,800,600);actor.drawActor(ctx,96,300,570,1);const pixels=ctx.getImageData(0,0,800,600).data;
  const env=actor.sound(37),l=env.getChannelData(0),r=env.getChannelData(1),i=l.findIndex(n=>Math.abs(n)>.01);
  return {marker,face:[actor.face("small").width,actor.face("big").width],near:sample(-.125),far:sample(.001),flyHp:fly.state.hp,flyReplay:V.beginStockNarutoGrimmjowFly(v,hit),
   pixels:pixels.filter((v,i)=>i%4===3&&v>0).length,env:{ratio:l[i]/r[i],tail:l.slice(8342).every(x=>x===0)&&r.slice(8342).every(x=>x===0)},
   cues:[37,45,50,55,96].map(f=>{const v=actor.sound(f);return [v.length,v.numberOfChannels,v.sampleRate,v.getChannelData(0).some(x=>Math.abs(x)>.005)];}),
   marks:[45,46,47,50,55,91,92,96,98,99].map(f=>[f,actor.hit(f)?.id??null])};
 });
 assert.deepEqual(source.face,[50,245]);assert.deepEqual(source.cues,[[9792,2,11025,true],[5286,1,44100,true],[5286,1,44100,true],[19872,1,11025,true],[10973,1,11025,true]]);
 assert(source.pixels>100&&Math.abs(source.env.ratio-16532/15646)<1e-5&&source.env.tail);
 assert.equal(source.far,null);assert(Math.abs(source.near.hitRect.width-.125)<1e-6);assert.equal(source.flyHp,950);assert.equal(source.flyReplay,null);
 assert.deepEqual(source.marks,[[45,"atm1"],[46,"atm1"],[47,null],[50,"atm1"],[55,"atm2"],[91,"atm2"],[92,null],[96,"atm3"],[98,"atm3"],[99,null]]);
 await p.locator("canvas").click({position:{x:10,y:10}});const step=n=>p.evaluate(n=>window.grimmjowTest.advance(n),n);
 await step(6);await p.keyboard.down("o");let r=await step(4);await p.keyboard.up("o");assert(r.actor);
 while(r.actor?.frame<20)r=await step(1);assert.equal(r.actor.frame,20);const frozen=r.tick;
 await p.evaluate(()=>window.grimmjowTest.pause(true));r=await step(20);assert.equal(r.actor.frame,20);assert.equal(r.tick,frozen);
 await p.evaluate(()=>window.grimmjowTest.pause(false));while(r.actor?.frame<36)r=await step(1);assert(r.tick-frozen<=1);
 await p.keyboard.down("o");r=await step(360);await p.keyboard.up("o");
 assert.equal(r.events.filter(e=>e.type==="call").length,1);
 assert(r.hits.some(h=>h.id==="atm1")&&r.hits.filter(h=>h.id==="atm2").length>1&&r.hits.some(h=>h.id==="atm3"),"actual three original hit phases "+JSON.stringify({hits:r.hits,x:r.x,events:r.events}));
 assert.deepEqual(r.hits.map(h=>h.sourceFrame),[45,50,55,59,63,67,71,75,79,83,87,91,96]);assert.equal(r.hp[1],860);assert.equal(r.hits.at(-1).hpAfter,r.hp[1]);assert(r.hits.every((h,i)=>i===0||h.hpBefore===r.hits[i-1].hpAfter&&h.sourceFrame-r.hits[i-1].sourceFrame>=4));
 assert(r.events.some(e=>e.type==="retire"&&e.frame===117)&&r.actor===null&&r.effects===0&&r.actorPaint>100&&r.flyPaint>20);
 assert([1046,1051,1061,1070,1079,1].every(f=>r.path.includes(f)));
 assert([17952,13248,9792,5286,19872,10973,16128,7423,9024].every(n=>r.voices.some(v=>v[0]===n)),JSON.stringify(r.voices));
 assert(r.events.filter(e=>e.type==="portal").every(e=>e.symbol===336&&e.sound===20));assert(!r.voices.some(v=>v[0]===8992));assert(r.shines.some(e=>e[0]==="#906068"&&e[1]===.2));const good=r;
 await p.evaluate(()=>window.grimmjowTest.reset());await p.locator("canvas").click({position:{x:10,y:10}});await step(6);
 await p.keyboard.down("o");await step(4);await p.keyboard.up("o");while(r.actor?.frame<36)r=await step(1);
 // Input remains native: flee after original target teleport rather than edit coordinates.
 for(let i=0;i<120;i++){r=await step(1);if(r.actor?.frame===41)break;}
 assert.equal(r.actor.frame,41);await p.keyboard.down("ArrowRight");r=await step(320);await p.keyboard.up("ArrowRight");
 assert(r.hits.length===0&&r.hp[1]===1000&&r.events.some(e=>e.type==="retire"&&e.frame===117)&&r.actor===null);const evade=r;
 const rejected=[];
 for(const route of ["stock-grimmjow-assist/actor.png","stock-grimmjow-assist/grimmjow-b.png","stock-grimmjow-assist/sound-14.wav","kon-effects/portal.png","kon-audio/kon-portal.wav","effects/ichigo-j-hit.wav","effects/naruto-j-hit.wav","stock-type6-impact/type6-impact.wav"]){
  const path="**/assets/"+route;assert(await p.evaluate(r=>fetch(new URL("../assets/"+r,location.href)).then(z=>z.ok),route),route);
  await p.route(path,z=>z.abort());assert(await p.evaluate(async()=>!(await(await import("./original-training-grimmjow-assist-resources.mjs")).loadTrainingGrimmjowAssistResources({id:"grimmjow",seat:1}))),route);
  await p.unroute(path);rejected.push(route);
 }
 assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);await p.evaluate(()=>window.grimmjowTest.dispose());console.log(JSON.stringify({source,good,evade,rejected}));
}finally{await b.close();}
