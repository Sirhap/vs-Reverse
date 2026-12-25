import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block",viewport:{width:840,height:610}}),outside=[],errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();outside.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-temari-assist.mjs",url).href);
 const source=await p.evaluate(async()=>{
  const [M,R,W,C,D,A,PAIR,INPUT,MEDIA,S,N,FJ,H,J]=await Promise.all([
   "original-stock-temari-assist","original-training-temari-assist-resources","stock-temari-assist-clock","stock-temari-assist-contact","local-duel-state","local-duel-actors","local-duel-contact","local-duel-input",
   "stock-training-temari-assist-media","xianshi-stage","stock-naruto-j","stock-first-j","original-first-j-pack","original-jump-pack"].map(v=>import("./"+v+".mjs")));
  const pack=await R.loadTrainingTemariAssistResources({id:"temari",seat:1});
  const hurt=await H.loadOriginalFirstJPack({expectedManifestSha256:"88dd8dfaae1643743c106de2c3d9eb718f64b1e983711eb78bb38901f4fdbe0e"});
  const jump=await J.loadOriginalJumpPack({expectedManifestSha256:"7de3d20780d96d6ebd6f611d51e89839aec2c7f3df93fabeeee71dcc41b92519"});
  const actor=pack?.actor;let view=MEDIA.createTrainingTemariAssistMedia({temari:pack},{rng:()=>.5});
  if(!M.isOriginalTemariAssist(actor)||!view)throw Error("Original Temari source not admitted");
  const canvas=document.createElement("canvas");canvas.width=800;canvas.height=600;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx),fill=ctx.fillRect.bind(ctx),draws=[],voices=[],shines=[];
  ctx.drawImage=function(img,...args){draws.push({size:[img.width,img.height],blend:this.globalCompositeOperation,sh:args[3]});return draw(img,...args);};
  ctx.fillRect=function(...args){if(this.globalCompositeOperation==="lighter")shines.push([this.fillStyle,this.globalAlpha]);return fill(...args);};
  const oldStart=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){voices.push([this.buffer.length,this.buffer.numberOfChannels,this.buffer.sampleRate]);return oldStart.apply(this,a);};
  canvas.addEventListener("pointerdown",e=>view.unlock(e));const input=INPUT.bindLocalDuelInput(window,{p1Assist:true});
  function init(){const w=D.createLocalDuel({createActor:A.createLocalStockActor,mode:40,fightTime:-1,stage:S.XIANSHI_STAGE});return {...w,p1:{...w.p1,qi:0,hpMax:1000,fzqi:100},p2:{...w.p2,qi:0,hpMax:1000}};}
  let world=init(),assist=W.newTrainingTemari(),events=[],hits=[],path=[],rows=[],paused=false,actorPaint=0,hurtPaint=0,bulletPaint=0,fallPaint=0;
  const base=A.makeLocalStockStep({narutoJ:N,capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump","ground-j1"]}});
  function frame(){
   const keys=input.sample(),prior=world,animation=(world.outerTick+1)%2===0;
   const lane=W.beginTrainingTemariWall(assist,{input:keys[0],paused,effectAnimation:animation,media:pack,stage:world.stage});
   if(!paused)world=D.stepLocalDuel(world,keys,{trackQi:true,pauseWorld:lane.pauseWorld,
    stepActor(a,v,k,c){if(a.active==="temari-assist-hurt")return W.stepTemariAssistVictim(a,c);if(a.active==="temari-fall"||a.active==="temari-land")return W.stepTemariAssistFall(a,c);if(a.temariResume&&c.animation)a={...a,temariResume:false,canBeHit:true,isAllowBeHit:true};
     const next=base(a.slot==="p1"?lane.beforeActor(a):a,v,k,c);return a.slot==="p1"?lane.afterActor(next,c.animation):next;},
    pushBodies:PAIR.pushLocalStockBodies,beforeContacts:lane.beforeContacts,resolveContacts(a,v,c){return lane.afterContacts(PAIR.resolveLocalStockContacts(a,v,c),c);}
   });
   const done=lane.finish();assist=done.state;events.push(...done.evidence.events);hits.push(...done.evidence.contacts);
   if(world.p2.frame!==path.at(-1))path.push(world.p2.frame);
   if(!paused){rows.push([world.outerTick,world.tick,assist.actor?.frame??null,world.p2.frame,world.p2.x]);view.consume(done.evidence,{animation,battle:world,previous:prior,worldRan:prior.tick!==world.tick});}
   ctx.fillStyle="#9da4ae";ctx.fillRect(0,0,800,600);ctx.fillStyle="#715e44";ctx.fillRect(0,570,800,30);
   const old=draws.length;view.draw(ctx,assist);view.shine(ctx);
   const v=world.p2;if(v.active==="temari-assist-hurt"){
    const c=H.findOriginalFirstJCell(hurt,"naruto","hurt",v.frame);
    if(!c)throw Error("Missing original ordinary Naruto frame");
    ctx.save();ctx.translate(v.x,v.y);ctx.scale(v.facing,1);
    ctx.drawImage(hurt.images.naruto,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);ctx.restore();hurtPaint++;
   }
   if(v.active==="temari-fall"||v.active==="temari-land"){
    const c=J.findOriginalJumpCell(jump,"naruto",v.frame,v.childFrame??0);
    if(!c)throw Error("Missing authentic Naruto fall");
    ctx.save();ctx.translate(v.x,v.y);ctx.scale(v.facing,1);ctx.drawImage(jump.images.naruto,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);ctx.restore();fallPaint++;
   }
   actorPaint+=draws.slice(old).filter(z=>z.size.join()==="91,7636"&&z.sh<100).length;
   bulletPaint+=draws.slice(old).filter(z=>z.size.join()==="91,7636"&&z.sh===206).length;
  }
  window.temariTest={advance(n){for(let i=0;i<n;i++)frame();return this.read();},
   read(){return {actor:assist.actor,bullets:assist.bullets,events,hits,path,rows,hp:[world.p1.hp,world.p2.hp],qi:[world.p1.qi,world.p2.qi],fz:world.p1.fzqi,phase:world.p2.active,x:[world.p1.x,world.p2.x],y:world.p2.y,tick:world.tick,effects:assist.effects.length,actorPaint,hurtPaint,bulletPaint,fallPaint,hurtHold:world.p2.temariHurtHold??null,hurtAge:world.p2.hurtAge??null,voices,shines,draws:draws.filter(z=>z.size.join()==="237,138").length};},
   pause(v){paused=v;},reset(){world=init();assist=W.newTrainingTemari();events=[];hits=[];path=[];rows=[];actorPaint=hurtPaint=bulletPaint=fallPaint=0;draws.length=0;voices.length=0;shines.length=0;input.reset();view.dispose();view=MEDIA.createTrainingTemariAssistMedia({temari:pack},{rng:()=>.5});},
   dispose(){input.teardown();view.dispose();pack.dispose();hurt.dispose?.();jump.dispose?.();}
  };
  const bullet=actor.bullet(),a={kind:"temari-wind",x:100,y:363.1,direct:1,frame:29,id:1};
  const target={...world.p2,y:S.XIANSHI_STAGE.playerBottom,cachedBodyFrame:1,frame:1,facing:1,grounded:true,hp:1000};
  const loc=FJ.readStockFirstJFrame("naruto",1).body,edge=a.x+bullet.box[0]+bullet.box[2]-loc.x;
  const sample=d=>C.sampleTrainingTemariContact(pack,a,{...target,x:edge+d},{animation:true,stage:S.XIANSHI_STAGE});
  ctx.clearRect(0,0,800,600);actor.drawBullet(ctx,29,300,363.1,1);const pixels=ctx.getImageData(0,0,800,600).data;
  return {bullet,face:[actor.face("small").width,actor.face("big").width],near:sample(-.125),far:sample(.001),
    pixels:pixels.filter((v,i)=>i%4===3&&v>0).length,cues:actor.sounds(38).map(({id,buffer:v})=>[id,v.length,v.numberOfChannels,v.sampleRate,v.getChannelData(0).some(x=>Math.abs(x)>.005)])};
 });
 assert.deepEqual(source.face,[50,245]);assert.deepEqual(source.cues,[[84,8064,1,22050,true],[85,4130,1,11025,true]]);
 assert.equal(source.bullet.start,20);assert.equal(source.bullet.hit,1);assert.equal(source.bullet.hits,-1);assert.equal(source.bullet.remove,65);
 assert(source.pixels>100&&source.far===null&&source.near&&Math.abs(source.near.hitRect.width-.125)<1e-6&&source.near.hurtVelocity.y===-7);
 await p.locator("canvas").click({position:{x:10,y:10}});
 const step=n=>p.evaluate(n=>window.temariTest.advance(n),n);
 await step(6);await p.keyboard.down("o");let r=await step(4);await p.keyboard.up("o");assert(r.actor);
 while(r.actor?.frame<20)r=await step(1);assert.equal(r.actor.frame,20);const frozen=r.tick;
 await p.evaluate(()=>window.temariTest.pause(true));r=await step(20);assert.equal(r.actor.frame,20);assert.equal(r.tick,frozen);
 await p.evaluate(()=>window.temariTest.pause(false));while(r.actor?.frame<36)r=await step(1);assert(r.tick-frozen<=1);
 await p.keyboard.down("o");r=await step(360);await p.keyboard.up("o");
 assert.equal(r.events.filter(e=>e.type==="call").length,1);assert.equal(r.events.filter(e=>e.type==="fire").length,1);
 assert.deepEqual(r.hits.map(h=>h.sourceFrame),[15,19,23,27,31,35,39,43,47,51,55,59,63]);assert(r.hits.every(h=>h.projectileId===1&&h.rawDamage===10&&h.hitVO.hurtType===0),JSON.stringify({hits:r.hits,x:r.x,events:r.events}));
 assert.equal(r.hp[1],870);assert.equal(r.qi[0],0);assert(Math.abs(r.qi[1]-10.4)<1e-8);assert(r.hits[0].hurtVelocity.y===-7&&r.hits.slice(1).every(h=>h.hurtVelocity.y===-4));
 assert(r.events.filter(e=>e.type==="hit").every(e=>e.speed===1));
 assert(r.actor===null&&r.bullets.length===0&&r.effects===0&&r.actorPaint>100&&r.bulletPaint>50&&r.hurtPaint>20&&r.fallPaint>0&&r.phase==="move");
 assert(r.events.some(e=>e.type==="retire"&&e.frame===79)&&r.events.some(e=>e.type==="bullet-retire"&&e.reason==="timeline"&&e.frame===65));assert(r.events.findIndex(e=>e.type==="retire")<r.events.findIndex(e=>e.type==="bullet-retire"));assert(r.events.slice(r.events.findIndex(e=>e.type==="retire")+1).some(e=>e.type==="hit"));
 assert(r.events.filter(e=>e.type==="portal").every(e=>e.symbol===776&&e.sound===10));
 assert([8992,13248,8064,4130,16128].every(n=>r.voices.some(v=>v[0]===n)));assert(r.shines.some(e=>e[0]==="#906068"&&e[1]===.2));const good=r;
 await p.evaluate(()=>window.temariTest.reset());await p.locator("canvas").click({position:{x:10,y:10}});await step(6);
 // Face away from the stationary P2 via actual held left, then summon on the source facing.
 await p.keyboard.down("a");r=await step(4);await p.keyboard.down("o");r=await step(4);await p.keyboard.up("o");await p.keyboard.up("a");
 assert(r.actor&&r.actor.direct===-1);r=await step(300);
 assert(r.hits.length===0&&r.hp[1]===1000&&r.events.some(e=>e.type==="retire"&&e.frame===79)&&r.events.some(e=>e.type==="bullet-retire"&&e.reason==="outside")&&r.actor===null&&r.bullets.length===0,JSON.stringify({hits:r.hits,x:r.x,events:r.events}));const evade=r;
 const rejected=[];
 for(const route of ["stock-temari-assist/actor.png","stock-temari-assist/temari-b.png","stock-temari-assist/sound-84.wav","stock-temari-assist/sound-85.wav","garra-effects/naruto-portal.png","garra-audio/garra-portal.wav","stock-light-magic-hit-effects/light-magic-hit.png","effects/naruto-j-hit.wav"]){
  const path="**/assets/"+route;assert(await p.evaluate(r=>fetch(new URL("../assets/"+r,location.href)).then(z=>z.ok),route),route);
  await p.route(path,z=>z.abort());assert(await p.evaluate(async()=>!(await(await import("./original-training-temari-assist-resources.mjs")).loadTrainingTemariAssistResources({id:"temari",seat:1}))),route);
  await p.unroute(path);rejected.push(route);
 }
 assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);await p.evaluate(()=>window.temariTest.dispose());console.log(JSON.stringify({source,good,evade,rejected}));
}finally{await b.close();}
