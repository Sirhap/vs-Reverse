import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block",viewport:{width:840,height:610}}),outside=[],errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();outside.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-tsuchikage-assist.mjs",url).href);
 const source=await p.evaluate(async()=>{
  const [M,R,W,C,D,A,PAIR,INPUT,MEDIA,S,N,FJ,V,GUARD]=await Promise.all([
   "original-stock-tsuchikage-assist","original-training-tsuchikage-assist-resources","stock-tsuchikage-assist-clock","stock-tsuchikage-assist-contact","local-duel-state","local-duel-actors","local-duel-contact","local-duel-input",
   "stock-training-tsuchikage-assist-media","xianshi-stage","stock-naruto-j","stock-first-j","stock-naruto-ground-u-fly","stock-guard"].map(v=>import("./"+v+".mjs")));
  const pack=await R.loadTrainingTsuchikageAssistResources({id:"tsuchikage",seat:1});
  const actor=pack?.actor;let view=MEDIA.createTrainingTsuchikageAssistMedia({tsuchikage:pack},{rng:()=>.5});
  if(!M.isOriginalTsuchikageAssist(actor)||!view)throw Error("Original Tsuchikage source not admitted");
  const canvas=document.createElement("canvas");canvas.width=800;canvas.height=600;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx),fill=ctx.fillRect.bind(ctx),draws=[],voices=[],shines=[];
  ctx.drawImage=function(img,...args){draws.push({size:[img.width,img.height],blend:this.globalCompositeOperation});return draw(img,...args);};
  ctx.fillRect=function(...args){if(this.globalCompositeOperation==="lighter")shines.push([this.fillStyle,this.globalAlpha]);return fill(...args);};
  const oldStart=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){voices.push([this.buffer.length,this.buffer.numberOfChannels,this.buffer.sampleRate]);return oldStart.apply(this,a);};
  canvas.addEventListener("pointerdown",e=>view.unlock(e));const input=INPUT.bindLocalDuelInput(window,{p1Assist:true});
  function init(){const w=D.createLocalDuel({createActor:A.createLocalStockActor,mode:40,fightTime:-1,stage:S.XIANSHI_STAGE});return {...w,p1:{...w.p1,qi:0,hpMax:1000,fzqi:100},p2:{...w.p2,qi:0,hpMax:1000}};}
  let world=init(),assist=W.newTrainingTsuchikage(),events=[],hits=[],incoming=[],path=[],rows=[],paused=false,actorPaint=0,flyPaint=0,grantPaint=0,sustainPaint=0;
  const base=A.makeLocalStockStep({narutoJ:N,capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump","ground-j1","guard"]}});
  function frame(){
   const keys=input.sample(),prior=world,animation=(world.outerTick+1)%2===0;
   const lane=W.beginTrainingTsuchikageWall(assist,{input:keys[0],paused,effectAnimation:animation,media:pack,stage:world.stage});
   if(!paused)world=D.stepLocalDuel(world,keys,{trackQi:true,pauseWorld:lane.pauseWorld,
    stepActor(a,v,k,c){if(a.active==="tsuchikage-assist-hurt")return W.stepTsuchikageAssistVictim(a,c);if(a.active==="tsuchikage-guard-break")return C.stepTsuchikageGuardBreak(a,c);if(a.tsuchikageResume&&c.animation)a={...a,tsuchikageResume:false,canBeHit:true,isAllowBeHit:true};
     const next=base(a.slot==="p1"?lane.beforeActor(a):a,v,k,c);return a.slot==="p1"?lane.afterActor(next,c.animation):next;},
    pushBodies:PAIR.pushLocalStockBodies,beforeContacts:lane.beforeContacts,resolveContacts(a,v,c){const pair=lane.afterContacts(PAIR.resolveLocalStockContacts(a,v,c),c);incoming.push(...pair.contacts.filter(h=>h.target==="p1"&&h.attacker==="p2"));return pair;}
   });
   const done=lane.finish(world.p1);assist=done.state;events.push(...done.evidence.events);hits.push(...done.evidence.contacts);
   if(world.p2.frame!==path.at(-1))path.push(world.p2.frame);
   if(!paused){rows.push([world.outerTick,world.tick,assist.actor?.frame??null,world.p2.frame,world.p2.x]);view.consume(done.evidence,{animation,battle:world,previous:prior,worldRan:prior.tick!==world.tick});}
   ctx.fillStyle="#9da4ae";ctx.fillRect(0,0,800,600);ctx.fillStyle="#715e44";ctx.fillRect(0,570,800,30);
   const old=draws.length;view.draw(ctx,assist);view.shine(ctx);if(view.drawReaction(ctx,world.p2))flyPaint++;
   actorPaint+=draws.slice(old).filter(z=>z.size.join()==="306,4368").length;grantPaint+=draws.slice(old).filter(z=>z.size.join()==="420,298").length;sustainPaint+=draws.slice(old).filter(z=>z.size.join()==="122,42").length;
  }
  window.tsuchikageTest={advance(n){for(let i=0;i<n;i++)frame();return this.read();},
   read(){return {actor:assist.actor,buff:assist.buff,events,hits,incoming,path,rows,hp:[world.p1.hp,world.p2.hp],qi:[world.p1.qi,world.p2.qi],fz:world.p1.fzqi,phase:world.p2.active,x:[world.p1.x,world.p2.x],y:world.p2.y,tick:world.tick,effects:assist.effects.length,actorPaint,flyPaint,grantPaint,sustainPaint,voices,shines,draws:draws.filter(z=>z.size.join()==="435,268").length};},
   pause(v){paused=v;},reset(){world=init();assist=W.newTrainingTsuchikage();events=[];hits=[];incoming=[];path=[];rows=[];actorPaint=flyPaint=grantPaint=sustainPaint=0;draws.length=0;voices.length=0;shines.length=0;input.reset();view.dispose();view=MEDIA.createTrainingTsuchikageAssistMedia({tsuchikage:pack},{rng:()=>.5});},
   dispose(){input.teardown();view.dispose();pack.dispose();}
  };
  const a={kind:"tsuchikage-assist",x:100,y:570,direct:1,frame:51,isAttacking:true};
  const target={...world.p2,y:570,cachedBodyFrame:1,frame:1,facing:1,grounded:true,hp:1000};
  const marker=actor.hit(51),loc=FJ.readStockFirstJFrame("naruto",1).body,edge=a.x+marker.x+marker.width-loc.x;
  const sample=d=>C.sampleTrainingTsuchikageContact(pack,a,{...target,x:edge+d},{animation:true,stage:S.XIANSHI_STAGE});
  const v={...target,x:310},hit=C.sampleTrainingTsuchikageContact(pack,a,v,{animation:true,stage:S.XIANSHI_STAGE}),fly=V.beginStockNarutoTsuchikageFly(v,hit);
  ctx.clearRect(0,0,800,600);actor.drawActor(ctx,51,300,570,1);const pixels=ctx.getImageData(0,0,800,600).data;
  return {marker,face:[actor.face("small").width,actor.face("big").width],near:sample(-.125),far:sample(.001),flyHp:fly?.state.hp,flyReplay:V.beginStockNarutoTsuchikageFly(v,hit),
   pixels:pixels.filter((v,i)=>i%4===3&&v>0).length,
   cues:[32,50].flatMap(f=>actor.sounds(f).map(({id,buffer:v})=>[id,v.length,v.numberOfChannels,v.sampleRate,v.getChannelData(0).some(x=>Math.abs(x)>.005)])),
   marks:[32,33,36,37,48,49,50,51,53,54].map(f=>[f,actor.hit(f)?.id??null])};
 });
 assert.deepEqual(source.face,[50,245]);assert.deepEqual(source.cues,[[18,5236,1,11025,true],[19,4130,2,11025,true],[42,9216,2,11025,true]]);
 assert(source.pixels>1000&&source.far===null&&Math.abs(source.near.hitRect.width-.125)<1e-6&&source.flyHp===900&&source.flyReplay===null);
 assert.deepEqual(source.marks,[[32,null],[33,"atm1"],[36,"atm1"],[37,"atm2"],[48,"atm2"],[49,null],[50,null],[51,"atm3"],[53,"atm3"],[54,null]]);
 console.log("source",JSON.stringify(source));
 await p.locator("canvas").click({position:{x:10,y:10}});const step=n=>p.evaluate(n=>window.tsuchikageTest.advance(n),n);
 await step(6);await p.keyboard.down("o");let r=await step(4);await p.keyboard.up("o");assert(r.actor);
 while(r.actor?.frame<16)r=await step(1);const frozen=r.tick;
 await p.evaluate(()=>window.tsuchikageTest.pause(true));r=await step(20);assert.equal(r.actor.frame,16);assert.equal(r.tick,frozen);
 await p.evaluate(()=>window.tsuchikageTest.pause(false));while(r.actor?.frame<30)r=await step(1);assert(r.tick-frozen<=1);
 r=await step(450);console.log("far",JSON.stringify({hits:r.hits,hp:r.hp,qi:r.qi,buff:r.buff,events:r.events,actorPaint:r.actorPaint,flyPaint:r.flyPaint,voices:r.voices,path:r.path}));
 assert(r.actor===null&&r.buff?.remaining===0&&r.hp[1]===950);assert.deepEqual(r.hits.map(h=>h.sourceFrame),[48]);
 assert(r.grantPaint>20&&r.sustainPaint>150&&r.events.some(e=>e.type==="defense"&&e.remaining===300)&&r.events.some(e=>e.type==="defense-restored"));
 await p.evaluate(()=>window.tsuchikageTest.reset());await p.locator("canvas").click({position:{x:10,y:10}});await step(6);
 await p.keyboard.down("ArrowLeft");for(let i=0;i<70;i++){r=await step(1);if(r.x[1]-r.x[0]<65)break;}await p.keyboard.up("ArrowLeft");
 await p.keyboard.down("o");r=await step(4);await p.keyboard.up("o");r=await step(450);
 console.log("near",JSON.stringify({hits:r.hits,hp:r.hp,qi:r.qi,buff:r.buff,events:r.events,actorPaint:r.actorPaint,flyPaint:r.flyPaint,grantPaint:r.grantPaint,sustainPaint:r.sustainPaint,voices:r.voices,path:r.path,x:r.x}));
 assert.deepEqual(r.hp,[1000,730]);assert.deepEqual(r.hits.map(h=>[h.sourceFrame,h.hitType,h.hpAfter]),[[33,2,980],[37,1,930],[41,1,880],[45,1,830],[51,3,730]]);
 assert(r.flyPaint>20&&r.path.includes(1046)&&r.path.includes(1079)&&r.grantPaint>20&&r.sustainPaint>150);
 for(const [n,ch] of [[5236,1],[4130,2],[9216,2],[16128,1],[7423,1]])assert(r.voices.some(v=>v[0]===n&&v[1]===ch),"original PCM "+n);
 await p.evaluate(()=>window.tsuchikageTest.reset());await p.locator("canvas").click({position:{x:10,y:10}});await step(6);
 await p.keyboard.down("ArrowLeft");for(let i=0;i<70;i++){r=await step(1);if(r.x[1]-r.x[0]<65)break;}await p.keyboard.up("ArrowLeft");await p.keyboard.down("ArrowDown");await step(8);
 await p.keyboard.down("o");r=await step(4);await p.keyboard.up("o");r=await step(450);await p.keyboard.up("ArrowDown");
 console.log("guard",JSON.stringify({hp:r.hp,hits:r.hits,voices:r.voices,events:r.events}));
 assert(r.hits.length>0&&r.hits.every(h=>h.kind==="block"&&h.energyCost===h.hitVO.power/5));
 await p.evaluate(()=>window.tsuchikageTest.reset());await p.locator("canvas").click({position:{x:10,y:10}});await step(6);
 await p.keyboard.down("a");r=await step(4);await p.keyboard.down("o");r=await step(4);await p.keyboard.up("o");await p.keyboard.up("a");
 while(r.actor?.frame<33)r=await step(1);assert.equal(r.buff.remaining,300);
 await p.keyboard.down("ArrowLeft");for(let i=0;i<150;i++){r=await step(1);if(r.x[1]-r.x[0]<36)break;}await p.keyboard.up("ArrowLeft");console.log("buff-near",JSON.stringify({x:r.x,buff:r.buff}));
 await p.keyboard.down("Numpad1");r=await step(30);await p.keyboard.up("Numpad1");r=await step(50);
 console.log("buff-hit",JSON.stringify({hp:r.hp,incoming:r.incoming,buff:r.buff,events:r.events,x:r.x}));
 assert(r.incoming.length===2&&r.incoming.every(h=>h.rawDamage===20&&h.hpLost===14&&h.ownerDefenseRate===1.3));assert.deepEqual(r.hp,[972,1000]);
 while(r.buff?.remaining>0)r=await step(10);
 await p.keyboard.down("ArrowLeft");for(let i=0;i<60;i++){r=await step(1);if(r.x[1]-r.x[0]<36)break;}await p.keyboard.up("ArrowLeft");
 await p.keyboard.down("Numpad1");r=await step(50);await p.keyboard.up("Numpad1");
 console.log("after-buff",JSON.stringify({hp:r.hp,incoming:r.incoming,buff:r.buff,events:r.events,x:r.x}));
 assert.deepEqual(r.incoming.map(h=>h.hpLost),[14,14,20,20]);assert.deepEqual(r.hp,[932,1000]);assert.equal(r.buff.defenseRate,1);
 assert(r.hits.length===0&&r.events.some(e=>e.type==="retire"&&e.frame===65)&&r.effects===0);
 const rejected=[];
 for(const route of ["stock-tsuchikage-assist/actor.png","stock-tsuchikage-assist/tsuchikage-b.png","stock-tsuchikage-assist/sound-18.wav","stock-tsuchikage-assist/sound-19.wav","stock-tsuchikage-assist/sound-42.wav","tsuchikage-owner-buff/grant.png","tsuchikage-owner-buff/sustain.png","garra-audio/garra-portal.wav","effects/ichigo-j-hit.wav","effects/naruto-j-hit.wav","stock-heavy-hit-effects/heavy-hit.png","guard/naruto-guard-contact.wav","stock-naruto-air-u-hurt/naruto.png"]){
  const path="**/assets/"+route;assert(await p.evaluate(r=>fetch(new URL("../assets/"+r,location.href)).then(z=>z.ok),route),route);
  await p.route(path,z=>z.abort());assert(await p.evaluate(async()=>!(await(await import("./original-training-tsuchikage-assist-resources.mjs")).loadTrainingTsuchikageAssistResources({id:"tsuchikage",seat:1}))),route);await p.unroute(path);rejected.push(route);
 }
 console.log("rejected",JSON.stringify(rejected));
 await p.evaluate(()=>window.tsuchikageTest.dispose());assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);
}finally{await b.close();}
