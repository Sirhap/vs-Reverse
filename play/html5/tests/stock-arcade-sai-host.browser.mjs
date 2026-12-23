// A real asset/CPU-assist component test, not an assertion that level-six combat is wired.
import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const root=new URL(process.env.BVN_PREVIEW_URL);assert(["127.0.0.1","localhost"].includes(root.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});const errs=[];p.on("pageerror",e=>errs.push(e.message));
 await p.goto(new URL("core/stock-arcade-sai-host.mjs",root).href);
 await p.evaluate(async()=>{
  const {createArcadeSaiHost}=await import(location.href);
  const {loadArcadeEnemySaiResources,loadTrainingSaiResources}=await import("./original-training-sai-resources.mjs");
  const {loadOriginalKonEffects}=await import("./original-kon-effects.mjs");
  const {loadArcadeSaiMedia}=await import("./original-arcade-sai-media.mjs");
  const {loadOriginalArcadeMission,createStockSingleArcade}=await import("./stock-arcade-mission.mjs");
  const [enemy,flash,catalog,wrong]=await Promise.all([loadArcadeEnemySaiResources({id:"sai",seat:2}),loadOriginalKonEffects(),
   loadOriginalArcadeMission(),loadTrainingSaiResources({id:"sai",seat:1})]);
  if(!enemy||!catalog||!wrong)throw Error("Canonical packs not admitted");
  const mk=(level,pick=0)=>createStockSingleArcade(catalog,{comicType:0,p1:"ichigo",assist:"kon",aiLevel:level},()=>pick);
  if(createArcadeSaiHost({...mk(1)},enemy)||createArcadeSaiHost(mk(6,.9),enemy)||createArcadeSaiHost(mk(1),wrong))throw Error("forged actor or pack");
  const media=await loadArcadeSaiMedia(enemy,flash),host=createArcadeSaiHost(mk(6),enemy),first=createArcadeSaiHost(mk(1),enemy);
  if(!media||!host||!first)throw Error("Missing genuine mode20 enemy");
  document.body.innerHTML='<button>Enable original sound</button><canvas width="800" height="600"></canvas>';
  const ctx=document.querySelector("canvas").getContext("2d",{willReadFrequently:true});
  document.querySelector("button").onclick=e=>media.unlock(e);
  const source=AudioBufferSourceNode.prototype.start,played=[];
  AudioBufferSourceNode.prototype.start=function(...a){played.push(this.buffer.length);return source.apply(this,a);};
  const imageCount={},draw=ctx.drawImage.bind(ctx);ctx.drawImage=(im,...a)=>{const k=im.width+"x"+im.height;imageCount[k]=(imageCount[k]??0)+1;return draw(im,...a);};
  window.run=async()=>{
   const base1={slot:"p1",id:"ichigo",x:220,y:440,facing:1,actionState:0,actionLabel:"站立",frame:1,cachedBodyFrame:1,alive:true,grounded:true,fzqi:85,hp:1000};
   const base2={slot:"p2",id:"naruto",x:460,y:440,facing:-1,actionState:0,alive:true,grounded:true,fzqi:100,hp:1000};
   for(const state of [0,10,12,13,20,21])if(first.sample({...base1,actionState:state},0).assist)throw Error("level one assist");
   const cold=first.beginWall({controlsEnabled:true});if(cold.beforeOwner(base2).fzqi!==100||cold.finish(base2).actor)throw Error("forced level one");
   const p1={...base1,actionState:20},rolls=[.05,.049];
   if(host.sample(p1,rolls[0]).assist||!host.sample(p1,rolls[1]).assist)throw Error("threshold");
   for(const [over,controls] of [[{fzqi:99.99},true],[{grounded:false},true],[{alive:false},true],[{actionState:10},true],[{},false]]){
    const a={...base2,...over},l=host.beginWall({controlsEnabled:controls});
    let denied=false;try{l.beforeOwner(base1);}catch{denied=true;}
    if(!denied||l.beforeOwner(a).fzqi!==a.fzqi||l.finish(a).actor)throw Error("Source admission violated");
   }
   let p2=base2,events=[],pauseWalls=0,actorSeen=0,inkSeen=0,overlap=[],peak=0,wallCount=0,blank=[],sustain=0;
   let odd=true;const ownerTargetX=[];
   for(let i=0;i<450;i++){
    // Ability AI was sampled just before the first wall. Subsequent draws cannot
    // admit another call, regardless of FZ regeneration or cinematic ownership.
    const l=host.beginWall({controlsEnabled:true,effectAnimation:i%2===1});
    if(l.pauseWorld)pauseWalls++;
    else{
     const anim=!odd;odd=!odd;
     p2=l.beforeOwner(p2);peak=Math.max(peak,l.speed());p2=l.afterOwner(p2,anim);
     if(anim)host.sample(p1,.8);
     p1.x+=.03;l.beforeContacts({p1,p2},anim);wallCount++;
    }
    const r=l.finish(p2);

    for(const e of r.events){
     events.push([e.type,e.frame,e.ownerId??null]);
     if(e.type==="ink")ownerTargetX.push([e.x,p1.x,e.y,e.direct,e.ownerId]);
    }
    if(r.actor?.active)actorSeen++;if(r.ink?.visible)inkSeen++;
    if(r.ink?.active&&!r.ink.visible)blank.push(r.ink.frame);
    if(r.effects.some(e=>e.kind==="sustain"&&e.x===p2.x&&e.y===p2.y&&e.direct===p2.facing))sustain++;
    ctx.clearRect(0,0,800,600);media.draw(ctx,r);media.drawShine(ctx,r);media.consume(r);
    if(r.ink?.hitActive){
     const hit=host.sampleInkOverlap({...p1,actionState:0},true);
     if(hit&&host.sampleInkOverlap({...p1,actionState:0,x:2100},true)===null)overlap.push(r.ink.frame);
    }
   }
   await new Promise(r=>setTimeout(r,40));const s=host.read().state;
   const answer={events,base1,ownerTargetX,p2,pauseWalls,actorSeen,inkSeen,overlap:[...new Set(overlap)],
    blank:[...new Set(blank)],peak,sustain,actor:s.actor,ink:s.ink,buff:s.buff,played:[...played],imageCount,wallCount};
   media.dispose();enemy.dispose();wrong.dispose();flash.dispose();return answer;
  };
 });
 await p.getByRole("button").click();const r=await p.evaluate(()=>window.run());
 assert.deepEqual(r.events.map(e=>e[0]),["portal","call","bisha","speed","restore","ink","shine","sound","portal","remove"]);
 assert.deepEqual(r.events.filter(e=>e[2]).map(e=>e[2]),["p2","p2"]);assert.equal(r.peak,13);
 assert.equal(r.actor.x,490);assert.equal(r.actor.y,440);assert.equal(r.actor.direct,-1);assert.equal(r.actor.active,false);
 assert.equal(r.ink.active,false);assert.equal(r.ink.frame,27);assert.deepEqual(r.blank,[23,24,25,26]);
 assert.deepEqual(r.overlap,Array.from({length:16},(_,i)=>5+i));
 const [x,t,y,fac,owner]=r.ownerTargetX[0];assert.equal(x,t);assert.deepEqual([y,fac,owner],[445,-1,"p2"]);
 assert.deepEqual([r.buff.ownerId,r.buff.remaining,r.buff.value],["p2",0,8]);assert(r.p2.fzqi>0&&r.p2.fzqi<100);assert.equal(r.base1.fzqi,85);
 assert(r.sustain>0&&r.actorSeen>0&&r.inkSeen>0&&r.pauseWalls>0);
 assert.deepEqual(r.played,[8992,13248,16632,8992]);
 for(const k of ["520x1200","237x138","738x424"])assert(r.imageCount[k]>0);
 assert.deepEqual(errs,[]);console.log(JSON.stringify({scope:"component",peak:r.peak,retired:r.buff.value,inkBlank:r.blank,overlap:r.overlap,
  events:r.events,played:r.played,pauseWalls:r.pauseWalls,ownerTargetX:r.ownerTargetX,imageCount:r.imageCount}));
}finally{await b.close();}
