// Signed six-job Mode20 first-stage source component, not the menu host.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});
 await page.goto(new URL("core/stock-loading-fighter-executor.mjs",url).href);
 const report=await page.evaluate(async()=>{
  const load=n=>import("./"+n+".mjs"),ok=(v,msg)=>{if(!v)throw Error(msg);};
  const [m,l,cat,ex,fighter,kon,enemy,map,bgm,entry,strike,dash,ai,player]=await Promise.all(["stock-arcade-mission","stock-initial-loading-state","original-loading-catalog","stock-loading-fighter-executor","original-mode21-fighter-resources","original-mode21-kon-resources","original-arcade-orihime-resources","original-mode40-jianchang-resources","original-stock-fight-bgm","original-arcade-second-stage","stock-arcade-bleach-naruto-strike","stock-arcade-candidate-dash","stock-arcade-candidate-ai","stock-arcade-naruto-player"].map(load));
  const catalog=await m.loadOriginalArcadeMission(),model=await cat.loadOriginalLoadingCatalog(),out=[];
  for(const [id,pick,frames,speed,distance] of [["uryuu",.1,[30,31,38,43],30,232.5],["chad",.5,[32,33,44,47],18,211.5],["ichigo_zero",.9,[28,29,38,43],17.5,170.625]]){
   const mission=m.createStockSingleArcade(catalog,{comicType:1,p1:"naruto",assist:"kon",aiLevel:6},()=>pick);
   let now=1000,state=l.createStockInitialLoading({fighters:["naruto",id],assists:["kon","orihime"],mapId:"jianchang",fighterModel:model.fighterModel,mapModel:model.mapModel},{mode:20,now:0,barScale:1,panelY:0});
   const {promise:done,resolve:end,reject:fail}=Promise.withResolvers();
   const runtime=ex.createStockLoadingFighterExecutor({mode:20,mission,
    loadFighterPacks:async job=>job.seat===1?fighter.loadOriginalMode21FighterPacks(job):{stageTwo:await entry.loadOriginalArcadeSecondFighter(job)},
    loadKonPacks:kon.loadOriginalMode21KonPacks,loadArcadeOrihimePacks:enemy.loadOriginalArcadeOrihime,loadMapPack:map.loadOriginalMode40JianchangPack,loadBgmTrack:bgm.loadOriginalFightBgmTrack,
    onCallback(cb){state=l.updateStockInitialLoading(state,{now:++now,callback:cb});if(cb.type==="fail")return fail(Error("load failed"));for(const e of state.events)if(e.type==="load-job"&&!runtime.dispatch(e))fail(Error("dispatch refused"));if(cb.late)end();},
    onBoundary:e=>fail(Error("boundary "+e.reason))});
   const timeout=setTimeout(()=>fail(Error("six job timeout")),30000);let resources;
   try{
    state=l.updateStockInitialLoading(state,{now});ok(runtime.dispatch(state.events[0]),"first job");await done;
    state=l.updateStockInitialLoading(state,{now:state.panelStarted+3000});resources=runtime.takeReady(state);
    const receipts=state.completedReceipts,pack=resources.p2.stageTwo.dash,lane=strike.createArcadeBleachNarutoStrike({resources,receipts}),y=resources.map.stage.playerBottom;
    ok(lane&&receipts.length===6&&[pack.first,pack.launch,pack.brake,pack.idle].join()===frames.join(),"true original six jobs, own native frames");
    for(const facing of [-1,1]){
     const sounds=[],opts={mission,pack,resources,receipts,play:buf=>sounds.push(buf)},sim=dash.createArcadeCandidateDash(opts);
     ok(sim&&!dash.createArcadeCandidateDash({...opts,mission:{...mission}})&&!dash.createArcadeCandidateDash({...opts,resources:{...resources}})&&!dash.createArcadeCandidateDash({...opts,pack:{...pack}}),"bound dash and cloned grants reject");
     const actor=lane.beginTarget({x:1000,y,facing,hp:500}),target=player.beginArcadeNarutoPlayer(mission,{slot:"p1",x:1000+250*facing,y,facing:-facing});
     const key=ai.sampleArcadeBleachFirstNeutral({mission,map:resources.map,level:6,cpu:actor,target,moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>.4});
     ok(key?.action==="dash"&&(facing===1?key.right:key.left),"original Level6 far dash "+JSON.stringify(key));
     ok(!sim.enter({...actor},key,false)&&!sim.enter(lane.retainGauges(actor,{y:y-1}),key,false)&&!sim.enter(lane.retainGauges(actor,{energy:10,energyOverLoad:true}),key,false),"reject clone, wrong ground, exhausted overdraft");
     let a=sim.enter(actor,key,false);ok(a&&a.frame===frames[0]&&a.energy===actor.energy-20&&!a.isAllowBeHit&&!a.canBeHit,"enter original action and charge");
     ok(!sim.step({...a},true),"copied in-flight state refused");
     const c=new OffscreenCanvas(800,650),ctx=c.getContext("2d",{willReadFrequently:true});ctx.translate(-600,0);
     let launch=0,brake=0,body=0,shadow=0;
     for(let n=1;n<100&&a.pose==="dash";n++){
      const anim=n%2===1;sim.advance(anim,a);a=sim.step(a,anim);ok(a,"source step");
      if(a.frame===frames[1]){ok(a.isCross&&!a.isAllowBeHit&&!a.canBeHit,"true invulnerable motion");launch=Math.abs(a.vecX);}
      if(a.frame===frames[2]){ok(!a.isCross&&a.isAllowBeHit&&a.canBeHit,"original brake restores contact");brake++;}
      if(a.pose==="dash"&&pack.draw(ctx,a))body++;
      if(sim.read().shadows.length){sim.drawShadows(ctx);shadow++;}
      sim.drawDust(ctx);
     }
     const pixels=ctx.getImageData(0,0,800,650).data;let visible=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i])visible++;
     ok(launch===speed&&brake&&a.frame===1&&a.pose==="idle"&&Math.abs((a.x-1000)*facing-distance)<1e-8&&a.y===y&&body&&shadow&&visible>100,"native motion/body/shadow "+JSON.stringify({id,facing,launch,brake,x:a.x,body,shadow,visible}));
     ok(sounds.length===1&&sounds[0].length===17952,"original cue #18");
     const audio=new OfflineAudioContext(sounds[0].numberOfChannels,17952,sounds[0].sampleRate),node=audio.createBufferSource();node.buffer=sounds[0];node.connect(audio.destination);node.start();const pcm=await audio.startRendering();
     ok(pcm.getChannelData(0).some(x=>x!==0),"non-empty original PCM");
     out.push({id,facing,frames,speed,distance,body,shadow,visible,pcm:pcm.length,events:sim.read().events.map(e=>[e.type,e.frame])});sim.clear();
    }
   }finally{clearTimeout(timeout);resources?.dispose();runtime.dispose();}
  }return out;
 });
 assert.equal(report.length,6);console.log(JSON.stringify(report));
}finally{await browser.close();}
