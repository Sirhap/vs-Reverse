// Original R1 six-receipt Uryuu neutral U, actual source AI and detached projectile.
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
   const stage=grant.map.stage,y=stage.playerBottom,out=[],arrowAPI=await load("stock-uryuu-first-j");
   for(const facing of [1,-1]){
    const lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),pos={slot:"p1",x:1000,y,facing};
    let a=player.beginArcadeNarutoPlayer(mission,pos,500),b=lane.beginTarget({x:1000+facing*55,y,facing:-facing,hp:500});
    const camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,b);
    const ctx={camera,stage,mode:20,resources:grant,receipts:state.completedReceipts,actionEnabled:true},rows=[],birth=[],sounds=[],hurtFrames=new Set(),flyEvents=[];
    let command={action:"idle",left:false,right:false},requested=false,hit=null,actorIdle=false,arrowGone=false,victimIdle=false;
    const entryPack=grant.p2.stageTwo;
    for(let t=1;t<=180;t++){
      const animation=t%2===0;
      if(hit&&!victimIdle){
       const r=player.stepArcadeNarutoPlayer(a,mission,b,{}, {...ctx,tick:t,animation});
       ok(r&&!r.boundary,"actual source Naruto fly "+r?.boundary);a=player.captureArcadeNarutoRender(r.actor,mission);
       hurtFrames.add(a.frame);for(const e of a.groundUFlyEvents??[])flyEvents.push(e.type);
       if(a.active==="move"&&a.frame===1)victimIdle=true;
      }
      if(animation){
        const args={mission,map:grant.map,level:1,cpu:b,target:a,moveFrame:60,otherTargets:0,defenseWasHeld:false};
        const probe=ai.sampleArcadeBleachFirstNeutral({...args,rng:()=>.95});ok(probe,"source AI continuation on original cast");
        const key=requested?null:probe.draws.findIndex(d=>d.key==="zhao1"&&d.threshold>0);
        let draw=0;command=ai.sampleArcadeBleachFirstNeutral({...args,rng:()=>key!==null&&draw++===key?0:.95});ok(command,"source sampled");
        if(command.action==="zhao1")requested=true;
      }
      b=lane.advance(b,a,command,{...ctx,tick:t,animation});ok(b,"original zhao1 actor admitted");
      b=lane.capture(b);
      if(requested&&!actorIdle)ok(b.active==="uryuu-arcade-ground-u"||b.pose==="idle"&&b.frame===1,"CPU zhao1 true frame admission");
      if(requested&&!birth.length)ok(b.active==="uryuu-arcade-ground-u","zhao1 must enter original frame, got "+b.active);
      if(animation&&b.uryuuGroundU?.soundFrame)sounds.push(b.uryuuGroundU.soundFrame);
      const births=(b.uryuuArrows??[]).filter(s=>s.kind==="zh1"&&s.frame===1&&s.hold===60);
      if(births.length)birth.push(...births.map(s=>({frame:b.frame,kind:s.kind,x:s.x,y:s.y,v:s.vecX,hold:s.hold})));
      b=lane.moveArrows(b,animation);
      if(animation&&!hit){
        const index=(b.uryuuArrows??[]).findIndex(s=>s.kind==="zh1"),h=b.uryuuArrows?.[index];
        if(h){
         const result=player.receiveArcadeNarutoArrow(a,mission,entryPack,h,{animation:true,attacker:b,resources:grant,receipts:state.completedReceipts});
         if(result){
          ok(!result.boundary&&result.actor,"source Naruto hit admitted "+result.boundary);
          const c=result.hit;ok(c.hitVO.power===130&&c.hitVO.hitType===5&&c.hitVO.hurtType===1&&c.sourceFrame===336&&result.actor.hp===370&&result.actor.frame===1033,"original #88 hitVO and real victim");
          ok(!player.receiveArcadeNarutoArrow({...a},mission,entryPack,h,{animation:true,attacker:b,resources:grant,receipts:state.completedReceipts}),"copied player rejected");
          hit=c;hurtFrames.add(result.actor.frame);a=result.actor;b=lane.arrowContact(b,index,result.arrow);
          ok(b&&b.qi===18&&result.arrow.phase==="hit"&&result.arrow.hitTimes===0,"source bullet credits 13 qi exactly once and disables hit");
         }
        }
      }
      if(requested&&b.active==="move"&&b.pose==="idle")actorIdle=true;
      if(hit&&!(b.uryuuArrows??[]).length)arrowGone=true;
      if(requested)rows.push([t,b.frame,b.pose,b.qi,(b.uryuuArrows??[]).map(s=>[s.frame,s.phase,s.kind])]);
      if(actorIdle&&arrowGone&&victimIdle)break;
    }
    ok(requested&&actorIdle&&arrowGone&&victimIdle&&birth.length===1&&birth[0].frame===336&&sounds.join()==="330,339"&&hit&&b.qi===18&&a.hp===370&&a.qi===10.4&&[1033,1046,1051,1061,1070,1079,1].every(f=>hurtFrames.has(f)),
       "expected one source U cast, arrow contact and disposal "+JSON.stringify({birth,sounds,hit,actorIdle,arrowGone,rows}));
    out.push({facing,birth,sounds,hit,hurtFrames:[...hurtFrames],flyEvents,rows});
   }
   return out;
  }finally{clearTimeout(timeout);grant?.dispose();runtime.dispose();}
 });
 assert.equal(reports.length,2);console.log(JSON.stringify(reports));
}finally{await browser.close();}
