// Component scope: genuine two-win stage transfer → six forest loader receipts.
// We control the component's dash command, not the live enemy RNG or a home-route victory.
import assert from "node:assert/strict";import {createRequire} from "node:module";
import {playWinnerSeries} from "./helpers/arcade-winner-series.mjs";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(base.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-arcade-candidate-dash.mjs",base).href);
 await p.evaluate("globalThis.nejiFixtureSeries="+playWinnerSeries.toString());
 const out=await p.evaluate(async()=>{
  const ok=(s,m)=>{if(!s)throw Error(m);};
  const [{loadOriginalArcadeMission,createStockSingleArcade},{createArcadeWinnerFlow},{loadOriginalLoadingCatalog},{createArcadeWinnerLoading},{loadOriginalArcadeCandidateDash},{createArcadeCandidateDash},{resolveStagePosition}]=await Promise.all(
   ["stock-arcade-mission","stock-arcade-winner-flow","original-loading-catalog","stock-arcade-winner-loading","original-arcade-candidate-dash","stock-arcade-candidate-dash","xianshi-stage"].map(m=>import("./"+m+".mjs")));
  const [catalog,loads,village,pack]=await Promise.all([loadOriginalArcadeMission(),loadOriginalLoadingCatalog(),fetch("../assets/muyecun/stage.json").then(r=>r.json()),loadOriginalArcadeCandidateDash({id:"neji"})]);ok(pack?.offset===null,"no dynamic shadow");
  const m=createStockSingleArcade(catalog,{comicType:0,p1:"ichigo",assist:"kon",keyMode:1,aiLevel:1},()=>0),win=await window.nejiFixtureSeries(m,village.geometry,new URL("./",location.href));
  const h=createArcadeWinnerFlow({...win,mission:m,quotes:["test"],random:()=>.95});for(let i=0;i<91;i++)h.tick();h.goNext();for(let i=0;i<17;i++)h.tick();
  const mission=h.read().next;ok(mission.p2.fighter==="neji"&&mission.map==="senlin","forest selection");
  let time=0;const lane=createArcadeWinnerLoading({mission,catalog:loads,now:()=>time});time=1000;lane.tick();const start=performance.now();
  while(!["ready-boundary","failed"].includes(lane.read().state.phase)&&performance.now()-start<45000){time+=100;lane.tick();await new Promise(r=>setTimeout(r,10));}
  const r=lane.takeReady();ok(r,"six original jobs");const {resources,receipts}=r,map=resources.map;
  const audio=new AudioContext(),played=[];const params={mission,resources,receipts,pack,play(buf){const s=audio.createBufferSource();s.buffer=buf;s.connect(audio.destination);s.start();played.push([buf.length,buf.sampleRate,buf.numberOfChannels]);}};
  ok(!createArcadeCandidateDash({...params,mission:{...mission}})&&!createArcadeCandidateDash({...params,receipts:receipts.map(a=>({...a}))}),"no forged loading");
  const body=resolveStagePosition({id:"neji",slot:"p2",x:700,y:317.85,facing:1,alive:true,inAir:false,isFighter:true,vecX:0,vecY:0,isApplyG:true,gravity:4},{stage:map.stage});
  const actor={...body,actorSymbol:539,pose:"idle",actionState:0,frame:1,grounded:!body.inAir,canBeHit:true,isAllowBeHit:true,energy:100,energyOverLoad:false};
  ok(actor.platformContact===map.stage.floors[1]&&actor.y===315.05,"source platform");
  const sim=createArcadeCandidateDash(params);
  for(const v of [{...actor,actorSymbol:642},{...actor,platformContact:{...actor.platformContact}},{...actor,inAir:true},{...actor,energy:19,energyOverLoad:true}])ok(sim.enter(v,{action:"dash"},false)===null,"wrong owner/platform/energy");
  const c=new OffscreenCanvas(350,250),g=c.getContext("2d",{willReadFrequently:true}),draw=(f,mirror)=>{
   g.clearRect(0,0,c.width,c.height);ok(pack.draw(g,{frame:f,x:140,y:150,facing:mirror}),"valid draw "+f);
   return g.getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v!==0);
  };
  const expectedBodies=new Set([26,35,36,37,38,39]),trace=[];
  for(const face of [1,-1]){
   let a=sim.enter(actor,{action:"dash",left:face===-1,right:face===1},false),drewDust=false;
   ok(a.energy===80&&a.energyCooldown===24&&a.frame===26&&!a.isApplyG&&!a.isAllowBeHit,"entry");
   for(let i=0;i<35&&a.pose==="dash";i++){
    const frame=a.frame,rect=pack.body(a);ok(draw(frame,face)===(frame<29||frame>32),"transparent F"+frame);
    ok(Boolean(rect)===expectedBodies.has(frame),"absent original bdmn F"+frame);
    if(rect)ok(rect.width>17&&rect.width<18&&rect.height>47&&rect.height<49,"scaled marker");
    if(frame<33)ok(!a.isAllowBeHit&&a.actionState===15,"invulnerable before brake");
    if(frame>=33)ok(a.isAllowBeHit&&a.actionState===0&&!a.isCross,"brake gate before geometry");
    ok((frame>=29&&frame<33)===a.isCross,"actual crossing");
    const anim=i%2===0;sim.advance(anim,a);a=sim.step(a,anim);ok(a,"mid-platform motion");const w=sim.read();
    if(anim&&[29,33,35,39].includes(a.frame))trace.push([face,a.frame,a.x,a.vecX,a.dampingX]);
    ok(!w.shadows.length,"no dynamic shadows");g.clearRect(0,0,c.width,c.height);
    g.save();g.translate(140-actor.x,150-actor.y);sim.drawDust(g);sim.drawShadows(g);g.restore();
    if(g.getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v!==0))drewDust=true;
   }
   ok(a.frame===1&&a.child===3&&a.pose==="idle"&&a.isApplyG&&a.vecX===0&&a.x===actor.x+face*190,"original displacement, root F40 → idle");
   ok(drewDust,"#386 actually painted");sim.clear();
  }
  ok(!pack.draw(g,{frame:40,x:140,y:150,facing:1})&&!pack.draw(g,{frame:26,x:140,y:150,facing:1},true),"no fake pose/shadow");
  const n=receipts.length;pack.dispose();resources.dispose();lane.dispose();h.dispose();await audio.close();
  return {receipts:n,platform:actor.y,trace,played};
 });console.log(JSON.stringify(out));
 assert.equal(out.receipts,6);assert.deepEqual(out.played,[[17952,22050,1],[17952,22050,1]]);
 for(const [i,sign] of [[0,1],[4,-1]]){
  assert.deepEqual(out.trace[i],[sign,29,700,sign*40,0]);
  assert.deepEqual(out.trace[i+1],[sign,33,700+sign*160,sign*40,20]);
  assert.equal(out.trace[i+2][2],700+sign*190);assert.equal(out.trace[i+3][2],700+sign*190);
 }
 for(const bad of ["candidate-dash/neji/dash.png","stock-ground-dash-fx/dash.wav","stock-ground-dash-fx/dust.png"]){
  const intercept="**/assets/"+bad;await p.route(intercept,r=>r.abort());
  assert(await p.evaluate(async()=>!(await(await import("./original-arcade-candidate-dash.mjs")).loadOriginalArcadeCandidateDash({id:"neji"}))));
  await p.unroute(intercept);
 }
}finally{await b.close();}
