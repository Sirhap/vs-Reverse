// Original R1 six-receipt Uryuu ground skill1, actual signed AI and target-relative melee.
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
   const stage=grant.map.stage,y=stage.playerBottom,out=[],entryPack=grant.p2.stageTwo;
   for(const facing of [1,-1]){
    const lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),pos={slot:"p1",x:1000,y,facing};
    let a=player.beginArcadeNarutoPlayer(mission,pos,500),b=lane.beginTarget({x:1000+facing*45,y,facing:-facing,hp:500});
    const camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,b);
    const ctx={camera,stage,mode:20,resources:grant,receipts:state.completedReceipts,actionEnabled:true},rows=[],sounds=[],hurtFrames=new Set(),flyEvents=[],targets=[];
    let command={action:"idle",left:false,right:false},requested=false,hit=null,actorIdle=false,victimIdle=false,slowLeft=0,slowEvents=0;
    for(let t=1;t<=260;t++){
      const animation=t%2===0,speedPlus=slowLeft>0?1/3:.5;
      if(slowLeft>0)slowLeft--;
      if(hit&&!victimIdle){const r=player.stepArcadeNarutoPlayer(a,mission,b,{}, {...ctx,tick:t,animation,speedPlus});ok(r&&!r.boundary,"Naruto real launch "+r?.boundary);a=player.captureArcadeNarutoRender(r.actor,mission);hurtFrames.add(a.frame);for(const e of a.groundUFlyEvents??[])flyEvents.push(e.type);if(a.active==="move"&&a.frame===1)victimIdle=true;}
      if(animation){
        const args={mission,map:grant.map,level:1,cpu:b,target:a,moveFrame:60,otherTargets:0,defenseWasHeld:false};
        const probe=ai.sampleArcadeBleachFirstNeutral({...args,rng:()=>.95});ok(probe,"source AI continuation, "+JSON.stringify({frame:b.frame,pose:b.pose,active:b.active}));
        const key=requested?null:probe.draws.findIndex(d=>d.key==="skill1"&&d.threshold>0);
        let draw=0;command=ai.sampleArcadeBleachFirstNeutral({...args,rng:()=>key!==null&&draw++===key?0:.95});ok(command,"source sampled");
        if(command.action==="skill1")requested=true;
      }
      b=lane.advance(b,a,command,{...ctx,tick:t,animation,speedPlus});ok(b,"original skill1 actor admitted");b=lane.capture(b);
      if(command.action==="skill1")ok(b.active==="uryuu-arcade-skill1","skill1 true frame admission, got "+b.active);
      if(requested&&!actorIdle)ok(b.active==="uryuu-arcade-skill1"||b.pose==="idle"&&b.frame===1,"skill1 true frame continuation, got "+b.active);
      if(b.uryuuDownJ?.slowCue){slowLeft=30;slowEvents++;}
      if(b.uryuuDownJ?.event==="target-step")targets.push([b.x,b.y,b.facing,a.x,a.y]);
      if(animation&&b.uryuuDownJ?.soundFrame)sounds.push(b.uryuuDownJ.soundFrame);
      if(requested)rows.push([t,b.frame,b.pose,b.x,b.y,b.facing,b.qi,b.uryuuDownJ?.event??null,!!lane.body(b)]);
      if(animation&&!hit&&b.active==="uryuu-arcade-skill1"){
       const r=player.receiveArcadeNarutoUryuuSkill1(a,mission,entryPack,b,{animation:true,resources:grant,receipts:state.completedReceipts});
       if(r){ok(!r.boundary&&r.actor,"source melee contact "+r.boundary);
        const c=r.hit;ok(c.hitVO.id==="kj1"&&c.hitVO.power===130&&c.hitVO.hitType===5&&c.hitVO.hurtType===1&&c.hitVO.hity===-2&&c.hurtVelocity.y===-8&&r.actor.hp===370&&r.actor.frame===1033,"actual original hitVO and raw-to-fly Y");
        ok(!player.receiveArcadeNarutoUryuuSkill1({...a},mission,entryPack,b,{animation:true,resources:grant,receipts:state.completedReceipts}),"copied victim refused");hit=c;a=r.actor;hurtFrames.add(a.frame);b=lane.skill1Contact(b,r.hit);ok(b&&b.qi===13,"one actual melee credit");
       }
      }
      if(requested&&b.active==="move"&&b.pose==="idle")actorIdle=true;
      if(actorIdle&&victimIdle)break;
    }
    ok(requested&&actorIdle&&victimIdle&&targets.length===1&&slowEvents===1&&sounds.join()==="256,264"&&hit&&b.qi===13&&a.hp===370&&a.qi===10.4&&[1033,1046,1051,1061,1070,1079,1].every(f=>hurtFrames.has(f)),"original skill1 recovery "+JSON.stringify({targets,sounds,hit,actorIdle,victimIdle,rows}));
    const [x,ty,dir,tx,py]=targets[0];ok(Math.abs(x-tx)===100&&ty===py-40&&dir===Math.sign(tx-x),"authentic F254 relative step and turn");ok(rows.some(r=>r[1]===254&&!r[8])&&rows.some(r=>r[1]===255&&!r[8]),"no original body F254/255");
    out.push({facing,sounds,targets,hit,hurtFrames:[...hurtFrames],flyEvents,rows});
   }return out;
  }finally{clearTimeout(timeout);grant?.dispose();runtime.dispose();}
 });
 assert.equal(reports.length,2);console.log(JSON.stringify(reports));
}finally{await browser.close();}
