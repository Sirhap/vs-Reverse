import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block",viewport:{width:840,height:610}}),outside=[],errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();outside.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-shishio-assist.mjs",url).href);
 const source=await p.evaluate(async()=>{
  const [M,R,W,C,D,A,PAIR,INPUT,MEDIA,S,N,FJ,GUARD]=await Promise.all([
   "original-stock-shishio-assist","original-training-shishio-assist-resources","stock-shishio-assist-clock","stock-shishio-assist-contact","local-duel-state","local-duel-actors","local-duel-contact","local-duel-input",
   "stock-training-shishio-assist-media","xianshi-stage","stock-naruto-j","stock-first-j","stock-guard"].map(v=>import("./"+v+".mjs")));
  const pack=await R.loadTrainingShishioAssistResources({id:"shishio",seat:1});
  const actor=pack?.actor;let view=MEDIA.createTrainingShishioAssistMedia({shishio:pack},{rng:()=>.5});
  if(!M.isOriginalShishioAssist(actor)||!view)throw Error("Original Shishio source not admitted");
  const canvas=document.createElement("canvas");canvas.width=800;canvas.height=600;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx),fill=ctx.fillRect.bind(ctx),draws=[],voices=[],shines=[];
  ctx.drawImage=function(img,...args){draws.push({size:[img.width,img.height],blend:this.globalCompositeOperation,alpha:this.globalAlpha,filter:this.filter});return draw(img,...args);};
  ctx.fillRect=function(...args){if(this.globalCompositeOperation==="lighter")shines.push([this.fillStyle,this.globalAlpha]);return fill(...args);};
  const oldStart=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){voices.push([this.buffer.length,this.buffer.numberOfChannels,this.buffer.sampleRate]);return oldStart.apply(this,a);};
  canvas.addEventListener("pointerdown",e=>view.unlock(e));const input=INPUT.bindLocalDuelInput(window,{p1Assist:true});
  function init(){const w=D.createLocalDuel({createActor:A.createLocalStockActor,mode:40,fightTime:-1,stage:S.XIANSHI_STAGE});return {...w,p1:{...w.p1,qi:0,hpMax:1000,fzqi:100},p2:{...w.p2,qi:0,hpMax:1000}};}
  let world=init(),assist=W.newTrainingShishio(),events=[],hits=[],path=[],rows=[],paused=false,actorPaint=0,flyPaint=0,shadowPaint=0;
  const base=A.makeLocalStockStep({narutoJ:N,capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump","ground-j1","guard"]}});
  function frame(){
   const keys=input.sample(),prior=world,animation=(world.outerTick+1)%2===0;
   const lane=W.beginTrainingShishioWall(assist,{input:keys[0],paused,effectAnimation:animation,media:pack,stage:world.stage});
   if(!paused)world=D.stepLocalDuel(world,keys,{trackQi:true,pauseWorld:lane.pauseWorld,
    stepActor(a,v,k,c){if(a.active==="shishio-assist-hurt")return W.stepShishioAssistVictim(a,c);if(a.active==="shishio-guard-break")return C.stepShishioGuardBreak(a,c);if(a.shishioResume&&c.animation)a={...a,shishioResume:false,canBeHit:true,isAllowBeHit:true};
     const next=base(a.slot==="p1"?lane.beforeActor(a):a,v,k,c);return a.slot==="p1"?lane.afterActor(next,c.animation):next;},
    pushBodies:PAIR.pushLocalStockBodies,beforeContacts:lane.beforeContacts,resolveContacts(a,v,c){return lane.afterContacts(PAIR.resolveLocalStockContacts(a,v,c),c);}
   });
   const done=lane.finish();assist=done.state;events.push(...done.evidence.events);hits.push(...done.evidence.contacts);
   if(world.p2.frame!==path.at(-1))path.push(world.p2.frame);
   if(!paused){rows.push([world.outerTick,world.tick,assist.actor?.frame??null,world.p2.frame,world.p2.x,world.p2.active,world.p2.shishioGrab]);view.consume(done.evidence,{animation,battle:world,previous:prior,worldRan:prior.tick!==world.tick});}
   ctx.fillStyle="#9da4ae";ctx.fillRect(0,0,800,600);ctx.fillStyle="#715e44";ctx.fillRect(0,570,800,30);
   const old=draws.length;if(view.drawReaction(ctx,world.p2))flyPaint++;view.draw(ctx,assist);view.shine(ctx);
   actorPaint+=draws.slice(old).filter(z=>z.size.join()==="233,7037"&&z.alpha===1).length;shadowPaint+=draws.slice(old).filter(z=>z.size.join()==="233,7037"&&z.alpha>0&&z.alpha<1).length;
  }
  window.shishioTest={advance(n){for(let i=0;i<n;i++)frame();return this.read();},
   read(){return {actor:assist.actor,events,hits,path,rows,hp:[world.p1.hp,world.p2.hp],qi:[world.p1.qi,world.p2.qi],fz:world.p1.fzqi,phase:world.p2.active,x:[world.p1.x,world.p2.x],y:world.p2.y,tick:world.tick,effects:assist.effects.length,actorPaint,flyPaint,shadowPaint,voices,shines,screen:draws.filter(z=>z.blend==="screen").length,firePaint:draws.filter(z=>z.filter==="brightness(0)").length};},
   pause(v){paused=v;},reset(){world=init();assist=W.newTrainingShishio();events=[];hits=[];path=[];rows=[];actorPaint=flyPaint=shadowPaint=0;draws.length=0;voices.length=0;shines.length=0;input.reset();view.dispose();view=MEDIA.createTrainingShishioAssistMedia({shishio:pack},{rng:()=>.5});},
   dispose(){input.teardown();view.dispose();pack.dispose();}
  };
  const a={kind:"shishio-assist",x:100,y:570,direct:1,frame:67,isAttacking:true,checking:false};
  const target={...world.p2,y:570,cachedBodyFrame:1,frame:1,facing:1,grounded:true,hp:1000};
  const marker=actor.hit(67),loc=FJ.readStockFirstJFrame("naruto",1).body,edge=a.x+marker.x+marker.width-loc.x;
  const front={...GUARD.createStockGuard({...target,x:120,facing:-1},{freshIdle:true}),x:120,y:570,slot:"p2",active:"guard",alive:true,grounded:true,frame:1018,cachedBodyFrame:1018,actionState:20,pose:"guard",defenseActive:true,isDefensing:true,canBeHit:true,energy:100};
  const catchHit=C.sampleTrainingShishioContact(pack,a,front,{animation:true,stage:S.XIANSHI_STAGE});
  function guardCase(frame,energy){const v={...front,energy,hp:1000,qi:0},c=C.sampleTrainingShishioContact(pack,{...a,frame},v,{animation:true,stage:S.XIANSHI_STAGE}),after=C.applyTrainingShishioGuard(v,c);return {kind:c.kind,hp:after.hp,energy:after.energy,hold:after.defenseHold||after.shishioHurtHold,gap:after.hitGap,vecX:after.vecX,replay:C.applyTrainingShishioGuard(v,c),forged:C.applyTrainingShishioGuard(v,{...c})};}
  const sample=d=>C.sampleTrainingShishioContact(pack,a,{...target,x:edge+d},{animation:true,stage:S.XIANSHI_STAGE});
  const checker={...a,frame:36,checking:true},check=actor.check(36),edgeCheck=checker.x+check.x+check.width-loc.x,checkAt=d=>C.sampleTrainingShishioCheck(pack,checker,{...target,x:edgeCheck+d},{stage:S.XIANSHI_STAGE});
  ctx.clearRect(0,0,800,600);actor.drawActor(ctx,86,300,400,1);const px=ctx.getImageData(0,0,800,600).data;
  ctx.clearRect(0,0,800,600);actor.drawActor(ctx,86,300,400,1,true);const shadow=ctx.getImageData(0,0,800,600).data;let tinted=0;for(let i=0;i<px.length;i+=4)if(px[i+3]&&px[i+3]===shadow[i+3]&&px[i+2]!==shadow[i+2])tinted++;
  return {tinted,catchHit,guard1:guardCase(81,10),guard7:guardCase(86,10),break7:guardCase(86,9.999),marker,check,face:[actor.face("small").width,actor.face("big").width],near:sample(-.125),far:sample(.001),checkNear:checkAt(-.125),checkFar:checkAt(.001),
   cues:[37,81].flatMap(f=>actor.sounds(f).map(({id,buffer:v})=>[id,v.length,v.numberOfChannels,v.sampleRate,v.getChannelData(0).some(x=>Math.abs(x)>.005)])),
   marks:[34,35,54,55,65,66,67,68,69,80,81,82,83,85,86,87,88,89].map(f=>[f,actor.check(f)?"check":actor.hit(f)?.id??null])};
 });
 console.log("source",JSON.stringify(source));
 assert.deepEqual(source.face,[50,245]);assert(source.tinted>500&&source.near&&source.far===null&&source.checkNear&&source.checkFar===null);
 assert.equal(source.catchHit.kind,"hit");assert.equal(source.catchHit.hitType,11);assert.equal(source.catchHit.hpAfter,990);
 assert.deepEqual(source.guard1,{kind:"block",hp:997.5,energy:0,hold:6,gap:4,vecX:0,replay:null,forged:null});
 assert.deepEqual(source.guard7,{kind:"block",hp:997.5,energy:0,hold:10,gap:8,vecX:15,replay:null,forged:null});
 assert.deepEqual(source.break7,{kind:"break",hp:992.5,energy:0,hold:42,gap:10,vecX:10,replay:null,forged:null});
 assert.deepEqual(source.marks,[[34,null],[35,"check"],[54,"check"],[55,null],[65,null],[66,null],[67,"atm1"],[68,"atm1"],[69,null],[80,null],[81,"atm3"],[82,"atm3"],[83,null],[85,null],[86,"atm2"],[87,"atm2"],[88,"atm2"],[89,null]]);
 assert.deepEqual(source.cues,[[15,40320,2,44100,true],[22,62208,2,44100,true]]);
 await p.locator("canvas").click({position:{x:10,y:10}});const step=n=>p.evaluate(n=>window.shishioTest.advance(n),n);
 await step(6);await p.keyboard.down("o");let r=await step(4);await p.keyboard.up("o");assert(r.actor);
 while(r.actor?.frame<16)r=await step(1);assert.equal(r.actor.frame,16);const frozen=r.tick;
 await p.evaluate(()=>window.shishioTest.pause(true));r=await step(20);assert.equal(r.actor.frame,16);assert.equal(r.tick,frozen);
 await p.evaluate(()=>window.shishioTest.pause(false));while(r.actor?.frame<35)r=await step(1);assert(r.tick-frozen<=1);
 r=await step(450);console.log("good",JSON.stringify({hits:r.hits,hp:r.hp,qi:r.qi,events:r.events,actorPaint:r.actorPaint,shadowPaint:r.shadowPaint,hurtTicks:r.flyPaint,voices:r.voices,x:r.x,path:r.path}));
 const held=r.rows.filter(z=>z[5]==="shishio-assist-hurt"&&z[6]);console.log("frozen",held.length,"screen",r.screen,"fly",r.flyPaint,"fire",r.firePaint);
 assert.deepEqual(r.hp,[1000,890]);assert.deepEqual(r.hits.map(h=>[h.sourceFrame,h.hitType,h.hpAfter,h.hitVO.hurtType,h.freeze]),[[67,11,990,0,24],[81,1,940,0,3],[86,7,890,1,24]]);
 assert.deepEqual(r.qi,[16.5,8.8]);assert(held.length>35&&held.every(z=>z[3]===1033));assert(r.path.includes(1046)&&r.path.includes(1085));
 assert(r.events.some(e=>e.type==="target-branch"&&e.from===52&&e.frame===65)&&r.events.some(e=>e.type==="shadow-stop"&&e.frame===66)&&r.events.some(e=>e.type==="retire"&&e.frame===116));
 assert(r.actor===null&&r.effects===0&&r.screen>20&&r.actorPaint>300&&r.shadowPaint>50&&r.flyPaint>60&&r.firePaint>20);
 assert([40320,62208,5344,7423,51350,10944,17952].every(n=>r.voices.some(v=>v[0]===n)));
 await p.evaluate(()=>window.shishioTest.reset());await p.locator("canvas").click({position:{x:10,y:10}});await step(6);await p.keyboard.down("ArrowDown");await step(8);
 await p.keyboard.down("o");r=await step(4);await p.keyboard.up("o");r=await step(450);await p.keyboard.up("ArrowDown");console.log("guard",JSON.stringify({hits:r.hits,hp:r.hp,voices:r.voices,events:r.events,x:r.x}));
 assert.deepEqual(r.hp,[1000,890]);assert.deepEqual(r.hits.map(h=>[h.sourceFrame,h.kind]),[[67,"hit"],[81,"hit"],[86,"hit"]]);assert(r.events.some(e=>e.type==="target-branch"&&e.from===53));
 await p.evaluate(()=>window.shishioTest.reset());await p.locator("canvas").click({position:{x:10,y:10}});await step(6);
 await p.evaluate(()=>window.shishioTest.reset());await p.locator("canvas").click({position:{x:10,y:10}});await step(6);
 await p.keyboard.down("a");r=await step(4);await p.keyboard.down("o");r=await step(4);await p.keyboard.up("o");await p.keyboard.up("a");r=await step(380);
 console.log("evade",JSON.stringify({hits:r.hits,hp:r.hp,events:r.events,x:r.x,shadowPaint:r.shadowPaint}));
 assert.deepEqual(r.hp,[1000,1000]);assert(r.hits.length===0&&!r.events.some(e=>e.type==="target-branch")&&r.events.some(e=>e.type==="retire"&&e.frame===60)&&r.events.some(e=>e.type==="shadow-remove")&&r.shadowPaint>100&&r.actor===null&&r.effects===0);
 const rejected=[];
 for(const route of ["stock-shishio-assist/actor.png","stock-shishio-assist/shadow.png","stock-shishio-assist/shishio-b.png","stock-shishio-assist/sound-15.wav","stock-shishio-assist/sound-22.wav","kon-effects/portal.png","kon-audio/kon-portal.wav","stock-catch-hit/catch-hit.png","stock-catch-hit/catch-hit.wav","effects/ichigo-j-hit.wav","stock-rukia-fire/fire-825.png","stock-fire-guard/guard.png","stock-ground-dash-fx/dust.png"]){
  const path="**/assets/"+route;assert(await p.evaluate(r=>fetch(new URL("../assets/"+r,location.href)).then(z=>z.ok),route),route);
  await p.route(path,z=>z.abort());assert(await p.evaluate(async()=>!(await(await import("./original-training-shishio-assist-resources.mjs")).loadTrainingShishioAssistResources({id:"shishio",seat:1}))),route);await p.unroute(path);rejected.push(route);
 }
 console.log("rejected",JSON.stringify(rejected));
 await p.evaluate(()=>window.shishioTest.dispose());assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);
}finally{await b.close();}
