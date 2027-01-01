// Source component only: actual original six-resource loading receipts and
// actor functions, explicit RNG/positions, no claim of natural menu gameplay.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
try{
 const page=await browser.newPage({serviceWorkers:"block"});await page.goto(new URL("core/stock-loading-fighter-executor.mjs",url).href);
 const reports=await page.evaluate(async()=>{
  const load=n=>import("./"+n+".mjs"),[m,l,cat,ex,fighter,kon,enemy,map,bgm,entry,player,strike,cam,ai]=await Promise.all(["stock-arcade-mission","stock-initial-loading-state","original-loading-catalog","stock-loading-fighter-executor","original-mode21-fighter-resources","original-mode21-kon-resources","original-arcade-orihime-resources","original-mode40-jianchang-resources","original-stock-fight-bgm","original-arcade-second-stage","stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-arcade-candidate-ai"].map(load));
  const ok=(v,msg)=>{if(!v)throw Error(msg);},catalog=await m.loadOriginalArcadeMission(),mission=m.createStockSingleArcade(catalog,{comicType:1,p1:"naruto",assist:"kon"},()=>.5),model=await cat.loadOriginalLoadingCatalog();
  let now=1000,state=l.createStockInitialLoading({fighters:["naruto","chad"],assists:["kon","orihime"],mapId:"jianchang",fighterModel:model.fighterModel,mapModel:model.mapModel},{mode:20,now:0,barScale:1,panelY:0});
  const {promise:done,resolve:end,reject:fail}=Promise.withResolvers();
  const runtime=ex.createStockLoadingFighterExecutor({mode:20,mission,
    loadFighterPacks:async job=>job.seat===1?fighter.loadOriginalMode21FighterPacks(job):{stageTwo:await entry.loadOriginalArcadeSecondFighter(job)},
    loadKonPacks:kon.loadOriginalMode21KonPacks,loadArcadeOrihimePacks:enemy.loadOriginalArcadeOrihime,loadMapPack:map.loadOriginalMode40JianchangPack,loadBgmTrack:bgm.loadOriginalFightBgmTrack,
    onCallback(cb){state=l.updateStockInitialLoading(state,{now:++now,callback:cb});if(cb.type==="fail")return fail(Error("original resource rejected"));
      for(const e of state.events)if(e.type==="load-job"&&!runtime.dispatch(e))fail(Error("load job refused"));if(cb.late)end();},onBoundary(e){if(e?.reason)fail(Error(e.reason));else end();}});
  let grant;const timeout=setTimeout(()=>fail(Error("source loading timeout")),45000);
  try{
   state=l.updateStockInitialLoading(state,{now});ok(runtime.dispatch(state.events[0]),"source first load");await done;
   ok(state.phase==="panel-in","source panel");state=l.updateStockInitialLoading(state,{now:state.panelStarted+3000});
   grant=runtime.takeReady(state);ok(ex.ownsStockBattleLoadingReceipts(grant,state.completedReceipts),"authentic six resources");
   const stage=grant.map.stage,y=stage.playerBottom,out=[];
   for(const facing of [1,-1]){
    const lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),pos={slot:"p1",x:1000,y,facing};
    const initial=player.beginArcadeNarutoPlayer(mission,pos,1000),near=lane.beginTarget({x:1000+facing*230,y,facing:-facing,hp:1000});
    const camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),initial,near);
    const ctx={camera,stage,mode:20,resources:grant,receipts:state.completedReceipts,actionEnabled:true,catch1Buffered:false,catch2Buffered:false};
    let proof=null;const failures=[];
    for(let gap=30;gap<=130&&!proof;gap+=5)for(const delay of [null,0,4,8,12,16,20,24]){
     if(proof)break;
     let a=initial,b=lane.beginTarget({x:pos.x+facing*gap,y,facing:-facing,hp:1000}),moveFrame=60,second=false,regrant=-1,hit=null,draws=[],hurtFrames=new Set(),recovered=false,airReturn=false,launch=false,recoverySamples=0;
     for(let t=1;t<500;t++){
      const animation=t%2===0,j=a.move?.jumpState;let input=t===1?{jump:true}:{};
      if(delay!==null&&!second&&j?.inAir&&j.jumpGranted&&j.jumpTimes===1){if(regrant<0)regrant=t;if(t-regrant>=delay){input={jump:true};second=true;}}
      const r=player.stepArcadeNarutoPlayer(a,mission,b,input,{...ctx,tick:t,animation});ok(r&&!r.boundary,"source target "+r?.boundary);a=player.captureArcadeNarutoRender(r.actor,mission);
      let command={action:"idle",left:false,right:false};
      if(b.active!=="native-air-j"&&!hit){
       command=ai.sampleArcadeBleachFirstNeutral({mission,map:grant.map,level:1,cpu:b,target:a,moveFrame,otherTargets:0,defenseWasHeld:false,rng:()=>b.y-a.y>50?.15:b.active==="native-jump"&&b.y<a.y&&a.inAir?.0499:.95});
       if(!command||!["jump","jump-motion","idle","walk","attackAIR"].includes(command.action))break;moveFrame=command.nextMoveFrame;
       if(command.action==="attackAIR"){draws.push({tick:t,cpuY:b.y,targetY:a.y,draw:command.draws.find(d=>d.key==="attack"),inRange:command.inRange.attackAIR});launch=true;}
      }
      if(hit&&animation&&b.active!=="native-air-j"&&a.active==="naruto-ordinary-air-hurt"){
       const d=ai.sampleArcadeBleachFirstNeutral({mission,map:grant.map,level:1,cpu:b,target:a,moveFrame,otherTargets:0,defenseWasHeld:false,rng:()=>.95});
       ok(d&&!d.draws.some(v=>v.key==="catch1"||v.key==="catch2"),"authentic ordinary state21 accepted by real AI source");
       recoverySamples++;command=d;moveFrame=d.nextMoveFrame;
      }
      const before=b;b=lane.advance(b,a,command,{...ctx,tick:t,animation});if(!b)break;b=lane.capture(b);
      if(!hit&&b.active==="native-air-j"&&animation){
       const h=player.receiveArcadeChadAirJ(a,mission,grant.p2.stageTwo,b,{animation:true});
       if(h?.boundary){failures.push({gap,delay,t,frame:b.frame,aY:a.y,bY:b.y,boundary:h.boundary});break;}
       if(h?.actor){
        ok(h.hit.sourceAction==="naruto-ordinary-chad-air-counter"&&[86,87].includes(h.hit.frame)&&h.hit.hurtVelocity.y===3,"base source hit");
        ok(h.actor.hp===930&&Math.abs(h.actor.qi-a.qi-5.6)<1e-8&&h.actor.actorSymbol===737&&h.actor.frame===1033&&h.actor.hurtHold===27,"base ordinary hurt");
        ok(!player.receiveArcadeChadAirJ({...a},mission,grant.p2.stageTwo,b,{animation:true})&&!player.receiveArcadeChadAirJ(a,mission,grant.p2.stageTwo,{...b},{animation:true}),"forged owners rejected");
        const far=player.moveArcadeNarutoPush(a,mission,a.x+600*facing);ok(!player.receiveArcadeChadAirJ(far,mission,grant.p2.stageTwo,b,{animation:true}),"actual signed far miss");
        for(const off of [0,-1]){const upper=player.retainArcadeNarutoGauges(a,mission,{y:b.y+off});ok(!player.receiveArcadeChadAirJ(upper,mission,grant.p2.stageTwo,b,{animation:true})?.actor,"no equal or above victim admission");}
        const lethal=player.retainArcadeNarutoGauges(a,mission,{hp:70});ok(player.receiveArcadeChadAirJ(lethal,mission,grant.p2.stageTwo,b,{animation:true})?.boundary==="chad-native-air-j-contact","fatal source remains unsupported");
        hit=h.hit;a=h.actor;ok(!lane.chadAirContact(b,{...hit}),"forged hit");const old=b;const qi=b.qi;b=lane.chadAirContact(b,hit);
        ok(b?.nativeAirHit&&Math.abs(b.qi-qi-11.9)<1e-8&&!lane.chadAirContact(old,hit),"one source contact receipt");
        ok(!player.receiveArcadeChadAirJ(a,mission,grant.p2.stageTwo,b,{animation:true}),"repeat rejected");
       }
      }
      if(hit){if(a.active==="naruto-ordinary-air-hurt"){hurtFrames.add(a.frame);ok(player.readArcadeNarutoPlayerDrawable(a,mission).timeline==="hurt","base signed hurt drawable");}
       recovered||=a.active==="move"&&a.actorSymbol===737;airReturn||=before.active==="native-air-j"&&b.active==="native-jump";
       if(a.active==="move"&&!a.inAir&&a.frame===1&&b.active==="move"&&b.frame===1){proof={gap,delay,hit,draws,airReturn,hurtFrames:[...hurtFrames],recovered,recoverySamples,end:[a.hp,a.qi,a.y,b.hp,b.qi,b.y]};break;}}
      else if(t>130&&a.active==="move"&&a.frame===1&&b.active==="move")break;
     }
    }
    ok(proof&&proof.airReturn&&proof.recovered&&proof.hurtFrames.includes(1033)&&proof.hurtFrames.includes(1040)&&proof.recoverySamples>0,"ordinary signed counter not reached "+JSON.stringify(failures.slice(0,12)));
    out.push({facing,...proof});
   }
   return out;
  }finally{clearTimeout(timeout);grant?.dispose();runtime.dispose();}
 });
 assert.equal(reports.length,2);console.log(JSON.stringify(reports));
}finally{await browser.close();}
