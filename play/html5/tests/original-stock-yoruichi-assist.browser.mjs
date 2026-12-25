import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block",viewport:{width:840,height:610}}),outside=[],errors=[];
 p.on("pageerror",e=>errors.push(e.message));await p.route("**/*",r=>{if(new URL(r.request().url()).origin===url.origin)return r.continue();outside.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-yoruichi-assist.mjs",url).href);
 const src=await p.evaluate(async()=>{
  const [M,R,W,D,A,PAIR,INPUT,MEDIA,S,N,K]=await Promise.all([
   "original-stock-yoruichi-assist","original-training-yoruichi-assist-resources","stock-yoruichi-assist-clock","local-duel-state","local-duel-actors","local-duel-contact","local-duel-input","stock-training-yoruichi-assist-media","xianshi-stage","stock-naruto-j","original-walk-pack"].map(v=>import("./"+v+".mjs")));
  const pack=await R.loadTrainingYoruichiAssistResources({id:"yoruichi",seat:1}),walk=await K.loadOriginalWalkPack({expectedManifestSha256:"cb318d6a5e6a3cdeb35fbcd7155a797bd81e795afcddb9413f0610cd19c984ed"});
  if(!M.isOriginalYoruichiAssist(pack?.actor)||!K.isVerifiedOriginalWalkPack(walk))throw Error("Signed Yoruichi and both hosts required");
  const media=()=>MEDIA.createTrainingYoruichiAssistMedia({yoruichi:pack});let view=media();
  const canvas=document.createElement("canvas");canvas.width=800;canvas.height=600;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage.bind(ctx),fill=ctx.fillRect.bind(ctx),draws=[],voices=[],shines=[];
  ctx.drawImage=function(img,...args){draws.push([img.width,img.height]);return draw(img,...args);};
  ctx.fillRect=function(...args){if(this.globalCompositeOperation==="lighter")shines.push([this.fillStyle,this.globalAlpha]);return fill(...args);};
  const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){voices.push([this.buffer.length,this.buffer.numberOfChannels,this.buffer.sampleRate]);return start.apply(this,a);};
  canvas.addEventListener("pointerdown",e=>view.unlock(e));const input=INPUT.bindLocalDuelInput(window,{p1Assist:true});
  function init(){const w=D.createLocalDuel({createActor:A.createLocalStockActor,mode:40,fightTime:-1,stage:S.XIANSHI_STAGE});return {...w,p1:{...w.p1,qi:0,hpMax:1000,fzqi:100},p2:{...w.p2,qi:0,hpMax:1000}};}
  const base=A.makeLocalStockStep({narutoJ:N,capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump","ground-j1"]}});
  let world=init(),assist=W.newTrainingYoruichi(),events=[],rows=[],paused=false;
  const renderHost=a=>{const action=a.pose==="walk"?"walk":"stand",c=K.findOriginalWalkCell(walk,a.id,action,action==="stand"?a.idleFrame:a.frame);if(!c)throw Error("Uncovered host cel");
   ctx.save();ctx.translate(a.x,a.y);ctx.scale(a.facing,1);ctx.drawImage(walk.images[a.id],c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);ctx.restore();};
  function frame(){
   const keys=input.sample(),prior=world,animation=(world.outerTick+1)%2===0;
   const lane=W.beginTrainingYoruichiWall(assist,{input:keys[0],paused,effectAnimation:animation,media:pack,stage:world.stage});
   if(!paused)world=D.stepLocalDuel(world,keys,{trackQi:true,
    stepActor(a,v,k,c){if(a.slot!=="p1")return base(a,v,k,c);const pre=lane.beforeActor(a);return lane.afterActor(base(pre,v,k,{...c,fighterSpeed:lane.speed()}),c.animation);},
    pushBodies:PAIR.pushLocalStockBodies,beforeContacts:lane.beforeContacts,resolveContacts(a,v,c){return lane.afterContacts(PAIR.resolveLocalStockContacts(a,v,c));}
   });
   const done=lane.finish(world.p1);assist=done.state;events.push(...done.evidence.events);
   if(!paused){rows.push([world.tick,world.p1.x,world.p1.vecX,world.p1.facing,assist.buff?.remaining??null,assist.actor?.frame??null]);view.consume(done.evidence,{animation});}
   ctx.clearRect(0,0,800,600);renderHost(world.p1);renderHost(world.p2);view.draw(ctx,assist);view.shine(ctx);
  }
  window.yoruichiTest={advance(n){for(let i=0;i<n;i++)frame();return this.read();},
   read(){return {actor:assist.actor,buff:assist.buff,effects:assist.effects,events,rows,x:[world.p1.x,world.p2.x],face:world.p1.facing,vecX:world.p1.vecX,hp:[world.p1.hp,world.p2.hp],fz:world.p1.fzqi,tick:world.tick,sound:voices,shines,
    draw:Object.fromEntries(["202,1081","420,298","106,42","97,585","44,578","435,268"].map(k=>[k,draws.filter(x=>x.join()===k).length]))};},
   pause(v){paused=v;},reset(){world=init();assist=W.newTrainingYoruichi();events=[];rows=[];draws.length=voices.length=shines.length=0;input.reset();view.dispose();view=media();},dispose(){input.teardown();view.dispose();pack.dispose();walk.dispose?.();}
  };
  const cue=pack.actor.sound(2),pixels=f=>{ctx.clearRect(0,0,800,600);pack.actor.drawActor(ctx,f,300,570,1);return [...ctx.getImageData(0,0,800,600).data].filter((v,i)=>i%4===3&&v>0).length;};
  return {faces:[pack.face("small").width,pack.face("big").width],cue:[cue.length,cue.numberOfChannels,cue.sampleRate],pixels:[2,3,14,15,16,17,18].map(f=>[f,pixels(f)])};
 });
 assert.deepEqual(src.faces,[50,245]);assert.deepEqual(src.cue,[23040,2,22050]);assert(src.pixels[0][1]===0&&src.pixels[1][1]>100&&src.pixels[2][1]>100&&src.pixels[3][1]>0&&src.pixels[4][1]>0&&src.pixels[5][1]===0&&src.pixels[6][1]===0);
 const step=n=>p.evaluate(n=>window.yoruichiTest.advance(n),n);await p.locator("canvas").click({position:{x:10,y:10}});await step(6);
 await p.keyboard.down("o");let r=await step(1);await p.keyboard.up("o");
 assert.deepEqual(r.hp,[1000,1000]);const jump=r.events.find(e=>e.type==="move-once");assert(jump&&Math.abs(jump.x-jump.from-120)<1e-9&&r.buff.remaining===299&&r.buff.value===11);
 const frozen=r.tick;await p.evaluate(()=>window.yoruichiTest.pause(true));r=await step(30);assert.equal(r.tick,frozen);assert.equal(r.buff.remaining,299);await p.evaluate(()=>window.yoruichiTest.pause(false));
 await p.keyboard.down("o");await p.keyboard.down("d");r=await step(8);await p.keyboard.up("d");await p.keyboard.up("o");assert(r.rows.some(x=>x[2]===11));
 r=await step(45);assert(r.actor===null&&r.buff.remaining>0&&r.events.some(e=>e.type==="retire"&&e.frame===19));
 assert(r.draw["202,1081"]>10&&r.draw["420,298"]>5&&r.draw["106,42"]>30&&r.draw["97,585"]>20&&r.draw["44,578"]>20);
 for(let i=0;i<300&&r.buff.remaining>1;i++)r=await step(1);
 assert.equal(r.buff.remaining,1);r=await step(1);assert.equal(r.buff.remaining,0);assert.equal(r.buff.value,6);assert(!r.effects.some(e=>e.kind==="sustain"));
 await p.keyboard.down("a");r=await step(8);await p.keyboard.up("a");assert(r.rows.slice(-8).some(x=>x[2]===-6));assert.equal(r.events.filter(e=>e.type==="call").length,1);
 assert(r.sound.some(n=>n.join()==="23040,2,22050")&&r.sound.filter(n=>n[0]===17952).length===2&&r.shines.some(e=>e[0]==="#ffff00"&&e[1]===.2));const good=r;
 // Native reverse walk and call: source direction applied once, no HP damage.
 await p.evaluate(()=>window.yoruichiTest.reset());await p.locator("canvas").click({position:{x:10,y:10}});await step(6);await p.keyboard.down("a");r=await step(3);await p.keyboard.up("a");assert.equal(r.face,-1);
 await p.keyboard.down("o");r=await step(1);await p.keyboard.up("o");assert.equal(r.events.find(e=>e.type==="move-once").delta,-120);
 r=await step(60);assert(r.actor===null&&r.buff.remaining>0&&r.hp[1]===1000);const reverse=r;
 // Real input at wall, transient raw source movement then engine clamp, no persistent out-of-stage.
 await p.evaluate(()=>window.yoruichiTest.reset());await p.locator("canvas").click({position:{x:10,y:10}});await step(6);await p.keyboard.down("a");r=await step(180);await p.keyboard.up("a");
 await p.keyboard.down("o");r=await step(1);await p.keyboard.up("o");assert.equal(r.events.find(e=>e.type==="move-once").delta,-120);r=await step(60);assert(r.x[0]>=0&&r.x[0]<=1000&&r.hp[1]===1000&&r.actor===null&&r.events.some(e=>e.type==="retire"&&e.frame===19));const wall=r;
 const rejected=[];for(const route of ["stock-yoruichi-assist/actor.png","stock-yoruichi-assist/yoruichi-b.png","stock-yoruichi-assist/sound-1.wav","kon-effects/portal.png","kon-audio/kon-portal.wav","stock-sai-speed/grant.png","stock-sai-speed/sustain.png"]){
  const path="**/assets/"+route;assert(await p.evaluate(r=>fetch(new URL("../assets/"+r,location.href)).then(z=>z.ok),route),route);await p.route(path,z=>z.abort());
  assert(await p.evaluate(async()=>!(await(await import("./original-training-yoruichi-assist-resources.mjs")).loadTrainingYoruichiAssistResources({id:"yoruichi",seat:1}))),route);await p.unroute(path);rejected.push(route);
 }
 assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);await p.evaluate(()=>window.yoruichiTest.dispose());console.log(JSON.stringify({src,good,reverse,wall,rejected}));
}finally{await b.close();}
