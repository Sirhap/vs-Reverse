import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {playWinnerSeries} from "./helpers/arcade-winner-series.mjs";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(root.hostname));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-arcade-tenten-host.mjs",root).href);await p.evaluate("globalThis.playSeries="+playWinnerSeries.toString());
 await p.evaluate(async()=>{
  const {loadOriginalTenten}=await import("./original-stock-tenten.mjs"),{loadArcadeTentenPresentation}=await import("./stock-arcade-tenten-presentation.mjs");
  const media=window.media=await loadOriginalTenten(),show=window.show=await loadArcadeTentenPresentation(media);if(!show)throw Error("No Tenten presentation");
  window.soundTrace=[];const old=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){window.soundTrace.push([this.buffer.length,this.buffer.sampleRate]);return old.apply(this,args);};
  document.body.innerHTML='<button>Start</button>';document.querySelector("button").onclick=e=>show.unlock(e);
 });await p.getByRole("button").click();
 const result=await p.evaluate(async()=>{
  const {createArcadeTentenHost:host}=await import(location.href),{loadOriginalTenten}=await import("./original-stock-tenten.mjs"),
    {loadOriginalMode40SenlinPack}=await import("./original-mode40-senlin-resources.mjs"),{createArcadeWinnerFlow:flow}=await import("./stock-arcade-winner-flow.mjs"),
    {loadOriginalArcadeMission,createStockSingleArcade}=await import("./stock-arcade-mission.mjs");
  const [stage,media,catalog,{geometry}]=await Promise.all([loadOriginalMode40SenlinPack({id:"senlin"}),window.media,
    loadOriginalArcadeMission(),fetch("../assets/muyecun/stage.json").then(r=>r.json())]);
  if(!stage||!media||!catalog)throw Error("unsigned resources");
  document.body.innerHTML='<canvas width="800" height="600"></canvas>';const ctx=document.querySelector("canvas").getContext("2d",{willReadFrequently:true});
  const stage1=()=>createStockSingleArcade(catalog,{comicType:0,p1:"ichigo",assist:"kon",keyMode:1,aiLevel:1},()=>0);
  async function next(level,draw){
   const mission=stage1(),outcome=await globalThis.playSeries(mission,geometry,new URL(".",location.href));
   const h=flow({mission,...outcome,quotes:["original"],readConfig:()=>({aiLevel:level,keyMode:1}),random:()=>draw});
   for(let i=0;i<91;i++)h.tick();h.goNext();for(let i=0;i<17;i++)h.tick();return h.read().next;
  }
  const seats=(mission,d)=>({owner:{slot:"p2",id:mission.p2.fighter,alive:true,grounded:true,facing:d,x:400,y:556,actionState:0,fzqi:100},
    target:{slot:"p1",id:"ichigo",actionState:0,actionLabel:"站立",cachedBodyFrame:1,frame:1,alive:true,grounded:true,x:400+d*170,y:556,facing:-d}});
  const low=await next(1,.99),a=host({mission:low,stage,media});if(!a||host({mission:{...low},stage,media})||host({mission:stage1(),stage,media}))throw Error("mission admission");
  const pair=seats(low,-1);const lowAllowed=[0,10,12,13,20,21,30].some(actionState=>a.sample({...pair.target,actionState},0).assist);
  const denied=a.step({...pair,animation:true,controlsEnabled:true});a.dispose();
  const logs=[];
  for(const [facing,draw] of [[-1,.34],[1,0]]){
   const mission=await next(6,draw),h=host({mission,stage,media}),{owner,target}=seats(mission,facing),guard={...target,actionState:20};
   if(!h||h.sample(target,0).assist||h.sample(guard,.05).assist||!h.sample(guard,.0499).assist)throw Error("AI thresholds");
   for(const changed of [{fzqi:99},{grounded:false},{actionState:10}])if(h.step({owner:{...owner,...changed},target:guard,controlsEnabled:true}).state.actor)throw Error("owner gate");
   let paintedFX=0,restore=false,retired=false,fired=[],overlaps=[],misses=[],recovered=[],sounds=[],actorFrames=[],first=null,spent=0;
   for(let i=0;i<490;i++){
    // Supply a warm standing P1 in two windows; the intervening misses travel out of range.
    const victim=i<97||i>=160&&i<=200?target:{...target,cachedBodyFrame:0};
    const r=h.step({owner:{...owner,fzqi:i===0?100:spent},target:victim,animation:i%2===1,effectAnimation:i%2===1,controlsEnabled:true});spent=r.fzqi;
    if(i===0){h.sample(target,0);first=[r.state.actor.x,r.state.actor.frame,r.fzqi,r.events[0].symbol];}
    ctx.clearRect(0,0,800,600);
    if(r.state.actor){const act=r.state.actor;media.drawActor(ctx,act.frame,act.x,act.y,act.direct);actorFrames.push(act.frame);}
    for(const b of r.state.bullets)media.drawBullet(ctx,b.kind,b.frame,b.x,b.y,b.direct);
    if(r.events.some(e=>e.type==="portal"||e.type==="bisha")){
     const capture=()=>ctx.getImageData(150,330,500,270).data;const before=capture();
     window.show.consume(r,{effectAnimation:i%2===1});ctx.clearRect(0,0,800,600);window.show.draw(ctx,r.state);
     const after=capture();if(after.some((v,i)=>v!==before[i]))paintedFX++;
    }else{window.show.consume(r,{effectAnimation:i%2===1});ctx.clearRect(0,0,800,600);window.show.draw(ctx,r.state);}
    if(r.events.some(e=>e.type==="fire")){
     const e=r.events.find(e=>e.type==="fire"),b=r.state.bullets.find(b=>b.id===e.id);
     if(!b||b.frame!==2||Math.abs(b.x-e.x-(b.kind==="atm1"?10:15)*facing)>1e-7)throw Error("live list birth order");
    }
    for(const e of r.events){if(e.type==="restore")restore=true;if(e.type==="fire")fired.push(e.frame);if(e.type==="retire")retired=e.frame;if(e.type==="miss")misses.push(e.id);
     if(e.type==="bullet-retire")recovered.push(e.id);if(e.type==="sound")sounds.push(e.frame);}
    for(const c of r.contacts)overlaps.push([c.id,c.kind,c.hitVO.power,c.rect.width,c.rect.height]);
    if(i===2){const before=h.read();const frozen=h.step({owner,target,paused:true,animation:true,effectAnimation:true});
     if(frozen.events.length||frozen.state.actor.frame!==before.actor.frame)throw Error("paused clock");}
   }
   if(!actorFrames.includes(16)||!restore||!actorFrames.includes(114)||h.read().actor||h.read().bullets.length)throw Error("clock/cleanup "+JSON.stringify({missing:[16,38,114].filter(f=>!actorFrames.includes(f)),s:h.read()}));
   const dedup=new Set(overlaps.map(x=>x[0]));if(dedup.size!==overlaps.length||!overlaps.length||overlaps.some(x=>x[3]<=0||x[4]<=0))throw Error("contact");
   logs.push({paintedFX,facing,first,fired,retired,sounds,overlaps:overlaps.map(x=>x.slice(0,3)),misses,recovered});
   h.dispose();
  }
  window.show.dispose();stage.dispose();media.dispose();return {voices:window.soundTrace,lowAllowed,low:denied.state.actor,unspent:denied.fzqi,logs};
 });
 assert.equal(result.lowAllowed,false);assert.equal(result.low,null);assert.equal(result.unspent,100);
 for(const v of result.logs){
  assert(v.paintedFX>0);assert.deepEqual(v.first,[400-30*v.facing,2,0,776]);assert.deepEqual(v.fired,[40,46,52,58,64,78]);assert.equal(v.retired,117);
  assert.deepEqual(v.sounds,[18,40,46,52,58,64,78]);assert.deepEqual(v.overlaps,[[1,"atm1",10],[6,"atm2",50]]);assert.deepEqual(v.misses,[2,3,4,5]);assert.deepEqual(v.recovered,[1,6]);
 }
 const audio=[[8992,22050],[13248,11025],[6888,11025],...[0,0,0,0,0].map(()=>[2352,11025]),[6216,11025],[8992,22050]];
 assert.deepEqual(result.voices,[...audio,...audio]);console.log(JSON.stringify(result));
}finally{await browser.close();}
