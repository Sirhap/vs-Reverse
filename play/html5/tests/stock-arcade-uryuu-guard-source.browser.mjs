// Original R1 six-receipt Uryuu defender, actual source decisions and direct J1 contact.
// Component positions and RNG are bounded deliberately; this is not a menu route.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true});
try{
 const page=await browser.newPage({serviceWorkers:"block"});await page.goto(new URL("core/stock-loading-fighter-executor.mjs",url).href);
 const reports=await page.evaluate(async()=>{
  const load=n=>import("./"+n+".mjs"),[m,l,cat,ex,fighter,kon,enemy,map,bgm,entry,player,strike,cam,ai]=await Promise.all(["stock-arcade-mission","stock-initial-loading-state","original-loading-catalog","stock-loading-fighter-executor","original-mode21-fighter-resources","original-mode21-kon-resources","original-arcade-orihime-resources","original-mode40-jianchang-resources","original-stock-fight-bgm","original-arcade-second-stage","stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-arcade-candidate-ai"].map(load));
  const ok=(v,msg)=>{if(!v)throw Error(msg);},catalog=await m.loadOriginalArcadeMission(),mission=m.createStockSingleArcade(catalog,{comicType:1,p1:"naruto",assist:"kon"},()=>.1),model=await cat.loadOriginalLoadingCatalog();
  let now=1000,state=l.createStockInitialLoading({fighters:["naruto","uryuu"],assists:["kon","orihime"],mapId:"jianchang",fighterModel:model.fighterModel,mapModel:model.mapModel},{mode:20,now:0,barScale:1,panelY:0});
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
    let a=player.beginArcadeNarutoPlayer(mission,pos,500),b=lane.beginTarget({x:1000+facing*45,y,facing:-facing,hp:500});
    const camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,b);
    const ctx={camera,stage,mode:20,resources:grant,receipts:state.completedReceipts,actionEnabled:true},rows=[];
    let command={action:"idle",left:false,right:false},needed=false,guard=null,contact=null;
    for(let t=1;t<=150;t++){
      const animation=t%2===0,r=player.stepArcadeNarutoPlayer(a,mission,b,{attack:t===1},{...ctx,tick:t,animation});
      ok(r&&!r.boundary,"source player "+r?.boundary);a=player.captureArcadeNarutoRender(r.actor,mission);
      if(animation){
        const args={mission,map:grant.map,level:1,cpu:b,target:a,moveFrame:60,otherTargets:0,defenseWasHeld:command.defense===true};
        const probe=ai.sampleArcadeBleachFirstNeutral({...args,rng:()=>.95});ok(probe,"source AI on real signed guard");
        const key=contact?null:probe.draws.findIndex(d=>(d.key==="defense"||d.key==="heldDefense")&&d.threshold>0);
        let draw=0;command=ai.sampleArcadeBleachFirstNeutral({...args,rng:()=>key!==null&&draw++===key?0:.95});
        ok(command,"source sampled");
        if(command.action==="defense")needed=true;
      }
      b=lane.advance(b,a,command,{...ctx,tick:t,animation});ok(b,"guard step admitted");
      b=lane.capture(b);
      if(needed&&!contact){ok(b.pose==="guard"||b.pose==="guard-recovery","natural admitted defense must actually enter guard, got "+b.pose);}
      if(b.pose==="guard"&&b.frame===964&&b.defenseActive)guard=b;
      if(animation){
        const hit=lane.sample(a,b,{animation:true,opposingPair:true});
        if(hit){
          ok(!contact,"same signed attack not consumed twice");
          const g=lane.beginGuardContact(hit,b);ok(g?.actor&&!g.boundary,"source guard contact accepted (not normal damage)");
          ok(!lane.beginGuardContact(hit,b),"duplicate receipt refused");
          contact=g.row;b=g.actor;
          ok(b.hp===499&&b.energy===146&&b.energyCooldown===24&&b.qi===1.6&&b.defenseHiting&&b.hitGap===4,"source chip/stamina/recontact/cooldown");
        }
      }
      if(needed)rows.push([t,b.frame,b.pose,b.defenseActive,b.hp,b.energy,b.hitGap]);
      if(contact&&b.pose==="idle")break;
    }
    ok(needed&&guard&&contact&&b.pose==="idle"&&b.frame===1&&b.hp===499&&!b.defenseActive&&b.hitGap===0,"entry contact and release proved "+JSON.stringify({rows,contact}));
    out.push({facing,contact,rows});
   }
   return out;
  }finally{clearTimeout(timeout);grant?.dispose();runtime.dispose();}
 });
 assert.equal(reports.length,2);console.log(JSON.stringify(reports));
}finally{await browser.close();}
