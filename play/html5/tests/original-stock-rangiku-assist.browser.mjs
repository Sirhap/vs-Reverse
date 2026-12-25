import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block",viewport:{width:840,height:610}}),outside=[],errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();outside.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-rangiku-assist.mjs",url).href);
 const source=await p.evaluate(async()=>{
  const [M,R,W,C,D,A,PAIR,INPUT,MEDIA,S,N,FJ,H,J,DASH,DASHART,GUARD]=await Promise.all([
   "original-stock-rangiku-assist","original-training-rangiku-assist-resources","stock-rangiku-assist-clock","stock-rangiku-assist-contact","local-duel-state","local-duel-actors","local-duel-contact","local-duel-input",
   "stock-training-rangiku-assist-media","xianshi-stage","stock-naruto-j","stock-first-j","original-first-j-pack","original-jump-pack","stock-ground-dash","stock-ground-dash-art","stock-guard"].map(v=>import("./"+v+".mjs")));
  const pack=await R.loadTrainingRangikuAssistResources({id:"rangiku",seat:1});
  const hurt=await H.loadOriginalFirstJPack({expectedManifestSha256:"88dd8dfaae1643743c106de2c3d9eb718f64b1e983711eb78bb38901f4fdbe0e"});
  const jump=await J.loadOriginalJumpPack({expectedManifestSha256:"7de3d20780d96d6ebd6f611d51e89839aec2c7f3df93fabeeee71dcc41b92519"});
  const dashArt=await DASHART.loadOriginalStockGroundDashArt();if(!DASHART.isVerifiedOriginalStockGroundDashArt(dashArt))throw Error("Original target dash art refused");
  const actor=pack?.actor;let view=MEDIA.createTrainingRangikuAssistMedia({rangiku:pack},{rng:()=>.5});
  if(!M.isOriginalRangikuAssist(actor)||!view)throw Error("Original Rangiku source not admitted");
  const canvas=document.createElement("canvas");canvas.width=800;canvas.height=600;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx),fill=ctx.fillRect.bind(ctx),draws=[],voices=[],shines=[];
  ctx.drawImage=function(img,...args){draws.push({size:[img.width,img.height],blend:this.globalCompositeOperation,sh:args[3],alpha:this.globalAlpha});return draw(img,...args);};
  ctx.fillRect=function(...args){if(this.globalCompositeOperation==="lighter")shines.push([this.fillStyle,this.globalAlpha]);return fill(...args);};
  const oldStart=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){voices.push([this.buffer.length,this.buffer.numberOfChannels,this.buffer.sampleRate]);return oldStart.apply(this,a);};
  canvas.addEventListener("pointerdown",e=>view.unlock(e));const input=INPUT.bindLocalDuelInput(window,{p1Assist:true,dashSeat:"p2"});
  function init(){const w=D.createLocalDuel({createActor:A.createLocalStockActor,mode:40,fightTime:-1,stage:S.XIANSHI_STAGE});return {...w,p1:{...w.p1,qi:0,hpMax:1000,fzqi:100},p2:{...w.p2,qi:0,hpMax:1000}};}
  let world=init(),assist=W.newTrainingRangiku(),events=[],hits=[],path=[],rows=[],paused=false,actorPaint=0,hurtPaint=0,ashPaint=0,fallPaint=0,dashPaint=0,guardPaint=0;
  const base=A.makeLocalStockStep({narutoJ:N,capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump","ground-j1","guard"]}});
  function frame(){
   const keys=input.sample(),prior=world,animation=(world.outerTick+1)%2===0;
   const lane=W.beginTrainingRangikuWall(assist,{input:keys[0],paused,effectAnimation:animation,media:pack,stage:world.stage});
   if(!paused)world=D.stepLocalDuel(world,keys,{trackQi:true,pauseWorld:lane.pauseWorld,
    stepActor(a,v,k,c){if(a.active==="rangiku-assist-hurt")return W.stepRangikuAssistVictim(a,c);if(a.active==="rangiku-fall"||a.active==="rangiku-land")return W.stepRangikuAssistFall(a,c);if(a.rangikuResume&&c.animation)a={...a,rangikuResume:false,canBeHit:true,isAllowBeHit:true};
     if(a.slot==="p2"){const dash=DASH.stepStockGroundDash(a,v,k,c,{seat:2,cross:true});if(dash)return dash.actor;}
     const next=base(a.slot==="p1"?lane.beforeActor(a):a,v,k,c);return a.slot==="p1"?lane.afterActor(next,c.animation):next;},
    pushBodies:PAIR.pushLocalStockBodies,beforeContacts:lane.beforeContacts,resolveContacts(a,v,c){return lane.afterContacts(PAIR.resolveLocalStockContacts(a,v,c),c);}
   });
   const done=lane.finish();assist=done.state;events.push(...done.evidence.events);hits.push(...done.evidence.contacts);
   if(world.p2.frame!==path.at(-1))path.push(world.p2.frame);
   if(!paused){rows.push([world.outerTick,world.tick,assist.actor?.frame??null,world.p2.frame,world.p2.x]);view.consume(done.evidence,{animation,battle:world,previous:prior,worldRan:prior.tick!==world.tick});}
   ctx.fillStyle="#9da4ae";ctx.fillRect(0,0,800,600);ctx.fillStyle="#715e44";ctx.fillRect(0,570,800,30);
   const old=draws.length;view.draw(ctx,assist);view.shine(ctx);
   const v=world.p2;if(v.active==="rangiku-assist-hurt"){
    const c=H.findOriginalFirstJCell(hurt,"naruto","hurt",v.frame);
    if(!c)throw Error("Missing original ordinary Naruto frame");
    ctx.save();ctx.translate(v.x,v.y);ctx.scale(v.facing,1);
    ctx.drawImage(hurt.images.naruto,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);ctx.restore();hurtPaint++;
   }
   if(v.active==="rangiku-fall"||v.active==="rangiku-land"){
    const c=J.findOriginalJumpCell(jump,"naruto",v.frame,v.childFrame??0);
    if(!c)throw Error("Missing authentic Naruto fall");
    ctx.save();ctx.translate(v.x,v.y);ctx.scale(v.facing,1);ctx.drawImage(jump.images.naruto,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);ctx.restore();fallPaint++;
   }
   if(v.active==="dash"){const c=DASHART.findOriginalStockGroundDashCell(dashArt,"naruto",v.frame);if(!c)throw Error("Missing original target dash draw");ctx.save();ctx.translate(v.x,v.y);ctx.scale(v.facing,1);ctx.drawImage(dashArt.images.naruto,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);ctx.restore();dashPaint++;}
   guardPaint+=draws.slice(old).filter(z=>z.size.join()==="90,594").length;
   actorPaint+=draws.slice(old).filter(z=>z.size.join()==="106,579"&&z.sh<69&&z.sh!==68).length;
   ashPaint+=draws.slice(old).filter(z=>z.size.join()==="106,579"&&(z.sh===69||z.sh===68)).length;
  }
  window.rangikuTest={advance(n){for(let i=0;i<n;i++)frame();return this.read();},
   read(){return {actor:assist.actor,attackers:assist.attackers,events,hits,path,rows,hp:[world.p1.hp,world.p2.hp],qi:[world.p1.qi,world.p2.qi],fz:world.p1.fzqi,phase:world.p2.active,x:[world.p1.x,world.p2.x],y:world.p2.y,tick:world.tick,effects:assist.effects.length,actorPaint,hurtPaint,ashPaint,fallPaint,dashPaint,guardPaint,alpha:draws.filter(z=>z.size.join()==="106,579"&&(z.sh===68||z.sh===69)).map(z=>z.alpha),hurtHold:world.p2.rangikuHurtHold??null,hurtAge:world.p2.hurtAge??null,voices,shines,draws:draws.filter(z=>z.size.join()==="237,138").length};},
   pause(v){paused=v;},reset(){world=init();assist=W.newTrainingRangiku();events=[];hits=[];path=[];rows=[];actorPaint=hurtPaint=ashPaint=fallPaint=dashPaint=guardPaint=0;draws.length=0;voices.length=0;shines.length=0;input.reset();view.dispose();view=MEDIA.createTrainingRangikuAssistMedia({rangiku:pack},{rng:()=>.5});},
   dispose(){input.teardown();view.dispose();pack.dispose();hurt.dispose?.();jump.dispose?.();dashArt.dispose?.();}
  };
  const spec=actor.attacker(),a={kind:"rangiku-ash",x:100,y:545,direct:1,frame:5,id:1};
  const target={...world.p2,y:S.XIANSHI_STAGE.playerBottom,cachedBodyFrame:1,frame:1,facing:1,grounded:true,hp:1000};
  const loc=FJ.readStockFirstJFrame("naruto",1).body,edge=a.x+spec.box[0]+spec.box[2]-loc.x;
  const sample=d=>C.sampleTrainingRangikuContact(pack,a,{...target,x:edge+d},{animation:true,stage:S.XIANSHI_STAGE});
  const airborne={...target,pose:"jump",frame:64,cachedBodyFrame:64,grounded:false,inAir:true,x:100,y:540};
  const airHit=C.sampleTrainingRangikuContact(pack,a,airborne,{animation:true,stage:S.XIANSHI_STAGE});
  const attacker={...a,ownerX:0},g=GUARD.createStockGuard({...target,x:100,facing:-1},{freshIdle:true});
  const front={...g,x:100,y:570,slot:"p2",active:"guard",alive:true,grounded:true,frame:1018,cachedBodyFrame:1018,actionState:20,pose:"guard",defenseActive:true,isDefensing:true,canBeHit:true};
  const guardCase=energy=>{
   const v={...front,energy,hp:1000,qi:0},hit=C.sampleTrainingRangikuContact(pack,attacker,v,{animation:true,stage:S.XIANSHI_STAGE}),after=C.applyTrainingRangikuGuard(v,hit);
   return {hit,after:{hp:after.hp,energy:after.energy,hold:after.defenseHold||after.rangikuHurtHold,hitGap:after.hitGap,active:after.active,vecX:after.vecX},replay:C.applyTrainingRangikuGuard(v,hit),forged:C.applyTrainingRangikuGuard(v,{...hit})};
  };
  const rear=C.sampleTrainingRangikuContact(pack,attacker,{...front,facing:1,energy:100},{animation:true,stage:S.XIANSHI_STAGE});
  const alphaFrames=[];
  for(const f of [1,3,5,36,38]){
   ctx.clearRect(0,0,800,600);actor.drawAttacker(ctx,f,300,545,1);
   const pixels=ctx.getImageData(0,0,800,600).data;
   alphaFrames.push([f,pixels.filter((v,i)=>i%4===3&&v>0).length,Math.max(...pixels.filter((_,i)=>i%4===3).filter(v=>v>0).slice(0,10000),0)]);
  }
  return {spec,face:[actor.face("small").width,actor.face("big").width],near:sample(-.125),far:sample(.001),airHit,alphaFrames,guard:guardCase(2),guardLow:guardCase(1.999),rear,
    cues:[...actor.sounds(37),...actor.sounds(45)].map(({id,buffer:v})=>[id,v.length,v.numberOfChannels,v.sampleRate,v.getChannelData(0).some(x=>Math.abs(x)>.005)])};
 });
 assert.deepEqual(source.face,[50,245]);assert.deepEqual(source.cues,[[15,12964,1,22050,true],[31,31505,1,22050,true]]);
 assert.deepEqual(source.spec.targetOffset,[0,-25]);assert.equal(source.spec.applyG,false);assert.equal(source.spec.remove,39);
 assert(source.alphaFrames[0][1]===0&&source.alphaFrames[1][1]>100&&source.alphaFrames[2][1]>100&&source.alphaFrames[1][2]<=128&&source.alphaFrames[2][2]>128&&source.far===null&&source.near&&Math.abs(source.near.hitRect.width-.125)<1e-6&&source.near.hurtVelocity.y===0&&source.airHit.hurtVelocity.y===-3);
 assert.equal(source.guard.hit.kind,"block");assert.deepEqual(source.guard.after,{hp:999.5,energy:0,hold:5,hitGap:4,active:"guard",vecX:0});
 assert.equal(source.guardLow.hit.kind,"break");assert.deepEqual(source.guardLow.after,{hp:998.5,energy:0,hold:42,hitGap:4,active:"rangiku-assist-hurt",vecX:5});
 for(const g of [source.guard,source.guardLow]){assert.equal(g.replay,null);assert.equal(g.forged,null);}
 assert.equal(source.rear.kind,"hit");
 await p.locator("canvas").click({position:{x:10,y:10}});
 const step=n=>p.evaluate(n=>window.rangikuTest.advance(n),n);
 await step(6);await p.keyboard.down("o");let r=await step(4);await p.keyboard.up("o");assert(r.actor);
 while(r.actor?.frame<12)r=await step(1);assert.equal(r.actor.frame,12);const frozen=r.tick;
 await p.evaluate(()=>window.rangikuTest.pause(true));r=await step(20);assert.equal(r.actor.frame,12);assert.equal(r.tick,frozen);
 await p.evaluate(()=>window.rangikuTest.pause(false));while(r.actor?.frame<37)r=await step(1);assert(r.tick-frozen<=1);
 await p.keyboard.down("o");r=await step(360);await p.keyboard.up("o");
 assert.equal(r.events.filter(e=>e.type==="call").length,1);assert.equal(r.events.filter(e=>e.type==="add-attacker").length,1);
 assert.deepEqual(r.hits.map(h=>h.sourceFrame),[5,9,13,17,21,25,29,33]);assert(r.hits.every(h=>h.attackerId===1&&h.rawDamage===10&&h.hitVO.hurtType===0),JSON.stringify({hits:r.hits,x:r.x,events:r.events}));
 assert.equal(r.hp[1],920);assert.equal(r.qi[0],12);assert(Math.abs(r.qi[1]-6.4)<1e-8);assert(r.hits.every(h=>h.hurtVelocity.y===0));
 const spawn=r.events.find(e=>e.type==="add-attacker"),exit=r.events.find(e=>e.type==="attacker-retire");
 assert(spawn.x===spawn.targetX&&spawn.y===spawn.targetY-25&&spawn.applyG===false&&spawn.x===exit.x&&spawn.y===exit.y);
 assert(r.events.filter(e=>e.type==="hit").every(e=>e.x===spawn.x&&e.y===spawn.y));
 assert(r.actor===null&&r.attackers.length===0&&r.effects===0&&r.actorPaint>100&&r.ashPaint>50&&r.hurtPaint>20&&r.phase==="move");
 assert(r.events.some(e=>e.type==="retire"&&e.frame===109)&&r.events.some(e=>e.type==="attacker-retire"&&e.reason==="timeline"&&e.frame===39));
 assert(r.events.findIndex(e=>e.type==="attacker-retire")<r.events.findIndex(e=>e.type==="retire"));
 assert(r.events.filter(e=>e.type==="portal").every(e=>e.symbol===336&&e.sound===20));
 assert([17952,13248,12964,31505,16128].every(n=>r.voices.some(v=>v[0]===n)));assert(r.shines.some(e=>e[0]==="#906038"&&e[1]===.2));const good=r;
 await p.evaluate(()=>window.rangikuTest.reset());await p.locator("canvas").click({position:{x:10,y:10}});await step(6);
 await p.keyboard.down("o");r=await step(4);await p.keyboard.up("o");
 while(r.actor?.frame<37)r=await step(1);
 // Actual original Naruto dash moves the target out only after the static ash spawns.
 r=await p.evaluate(()=>window.rangikuTest.read());
 while(r.actor?.frame<45)r=await step(1);
 await p.keyboard.down("ArrowRight");await p.keyboard.down("Numpad3");
 r=await step(175);await p.keyboard.up("Numpad3");await p.keyboard.up("ArrowRight");r=await step(180);
 assert(r.hits.length===0&&r.hp[1]===1000&&r.dashPaint>10&&r.path.includes(35)&&r.path.includes(44)&&r.events.some(e=>e.type==="retire"&&e.frame===109)&&r.events.some(e=>e.type==="attacker-retire"&&e.reason==="timeline")&&r.actor===null&&r.attackers.length===0,JSON.stringify({hits:r.hits,x:r.x,events:r.events}));const evade=r;
 await p.evaluate(()=>window.rangikuTest.reset());await p.locator("canvas").click({position:{x:10,y:10}});await step(6);
 await p.keyboard.down("ArrowDown");await step(8);await p.keyboard.down("o");await step(4);await p.keyboard.up("o");
 r=await step(320);await p.keyboard.up("ArrowDown");
 assert.deepEqual(r.hits.map(h=>h.sourceFrame),[5,9,13,17,21,25,29,33]);assert(r.hits.every(h=>h.kind==="block"&&h.chip===.5&&h.energyCost===2));
 assert.equal(r.hp[1],996);assert.equal(r.qi[0],12);assert(Math.abs(r.qi[1]-6.4)<1e-8);
 assert(r.voices.some(v=>v[0]===13824)&&!r.voices.some(v=>v[0]===16128));assert(r.guardPaint>10);const block=r;
 const rejected=[];
 for(const route of ["stock-rangiku-assist/actor.png","stock-rangiku-assist/rangiku-b.png","stock-rangiku-assist/sound-15.wav","stock-rangiku-assist/sound-31.wav","kon-effects/portal.png","kon-audio/kon-portal.wav","stock-light-magic-hit-effects/light-magic-hit.png","effects/naruto-j-hit.wav","stock-light-magic-guard/magic.png","guard/naruto-guard-contact.wav","garra-hit-audio/garra-type5-hit.wav"]){
  const path="**/assets/"+route;assert(await p.evaluate(r=>fetch(new URL("../assets/"+r,location.href)).then(z=>z.ok),route),route);
  await p.route(path,z=>z.abort());assert(await p.evaluate(async()=>!(await(await import("./original-training-rangiku-assist-resources.mjs")).loadTrainingRangikuAssistResources({id:"rangiku",seat:1}))),route);
  await p.unroute(path);rejected.push(route);
 }
 assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);await p.evaluate(()=>window.rangikuTest.dispose());console.log(JSON.stringify({source,good,evade,block,rejected}));
}finally{await b.close();}
