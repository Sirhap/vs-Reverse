// Original R1 six-receipt Uryuu ground skill2, actual signed AI and live jumping target.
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
    const ctx={camera,stage,mode:20,resources:grant,receipts:state.completedReceipts,actionEnabled:true},rows=[],sounds=[],hurtFrames=new Set(),jumpFrames=new Set(),casterFrames=new Set();
    let command={action:"idle",left:false,right:false},requested=false,hit=null,actorIdle=false,victimIdle=false,chosen=null,priorGrants=null;const recoveryDraws=[],recoverySelections=[];
    for(let t=1;t<=260;t++){
      const animation=t%2===0;
      if(!victimIdle){const r=player.stepArcadeNarutoPlayer(a,mission,b,t<=2?{jump:true}:{}, {...ctx,tick:t,animation});ok(r&&!r.boundary,"actual Naruto jump/hurt "+r?.boundary);a=player.captureArcadeNarutoRender(r.actor,mission);if(!hit&&player.isArcadeNarutoPlayerJump(a,mission))jumpFrames.add(a.frame);if(hit){hurtFrames.add(a.frame);if(a.active==="move"&&a.frame===1)victimIdle=true;}}
      if(animation){
        const args={mission,map:grant.map,level:1,cpu:b,target:a,moveFrame:60,otherTargets:0,defenseWasHeld:false};
        const probe=ai.sampleArcadeBleachFirstNeutral({...args,rng:()=>.95});ok(probe,"source AI continuation "+JSON.stringify({caster:[b.frame,b.x,b.y,b.pose,b.active],target:[a.frame,a.x,a.y,a.pose,a.active]}));
        if(b.active==="uryuu-arcade-skill2"&&[63,68,69,70].includes(b.frame)){
          const keys=probe.draws.map(d=>d.key),phase=b.uryuuUpJ.phase;
          recoveryDraws.push({tick:t,frame:b.frame,phase,keys,hittable:a.isAllowBeHit,inRange:probe.inRange,action:probe.action});
          if(phase==="fall"){
           ok(keys.includes("skillAIR"),"F385 idle→F63 source AIR grant missing: "+JSON.stringify(recoveryDraws.at(-1)));
           ok(keys.includes("attack")===a.isAllowBeHit,"F63 original attack draw iff target hittable");
           const ix=probe.draws.findIndex(d=>d.key==="jump"&&d.threshold>0),choose=(i)=>{let k=0;return ai.sampleArcadeBleachFirstNeutral({...args,rng:()=>k++===i?0:.95});};
           if(ix>=0){const q=choose(ix);ok(q?.action==="jump","real F63 original jump choice");recoverySelections.push({frame:b.frame,action:q.action,draw:q.draws[ix]});}
          }else if(b.frame===68)ok(!keys.includes("attack")&&!keys.includes("skillAIR"),"F68 no premature landing grant");
          else if(a.isAllowBeHit){
           ok(keys.includes("attack")&&!keys.includes("skillAIR"),"F69–70 original landing attack draw");
           const ix=probe.draws.findIndex(d=>d.key==="attack"&&d.threshold>0);
           if(ix>=0&&probe.inRange.attack){let k=0;const q=ai.sampleArcadeBleachFirstNeutral({...args,rng:()=>k++===ix?0:.95});ok(q?.action==="landing-j","source landing J actual marker");recoverySelections.push({frame:b.frame,action:q.action,draw:q.draws[ix]});}
          }
        }
        const key=requested?null:probe.draws.findIndex(d=>d.key==="skill2"&&d.threshold>0&&probe.inRange.skill2);
        let draw=0;command=ai.sampleArcadeBleachFirstNeutral({...args,rng:()=>key!==null&&draw++===key?0:.95});ok(command,"source sampled");
        if(command.action==="skill2"){requested=true;chosen={tick:t,target:[a.x,a.y,a.frame,a.inAir],caster:[b.x,b.y,b.frame,b.grounded],roll:command.draws.find(d=>d.key==="skill2")};}
      }
      if(requested&&b.active==="uryuu-arcade-skill2"&&command.action!=="skill2-active")command={action:"skill2-active",left:false,right:false};
      b=lane.advance(b,a,command,{...ctx,tick:t,animation});ok(b,"original skill2 actor admitted");b=lane.capture(b);
      if(command.action==="skill2")ok(b.active==="uryuu-arcade-skill2","skill2 true frame admission, got "+b.active);
      if(requested&&!actorIdle)ok(b.active==="uryuu-arcade-skill2"||b.pose==="idle"&&b.frame===1,"skill2 true frame continuation, got "+b.active);
      if(animation&&b.uryuuUpJ?.soundFrame)sounds.push(b.uryuuUpJ.soundFrame);
      if(requested){casterFrames.add(b.frame);rows.push([t,b.frame,b.pose,b.x,b.y,b.facing,b.qi,b.inAir,b.uryuuUpJ?.airGrant??false,!!lane.body(b)]);}
      if(animation&&!hit&&b.active==="uryuu-arcade-skill2"){
       const previous=a,r=player.receiveArcadeNarutoUryuuSkill2(a,mission,entryPack,b,{animation:true,resources:grant,receipts:state.completedReceipts});
       if(r){ok(!r.boundary&&r.actor,"source melee contact "+r.boundary);
        const c=r.hit;ok(c.hitVO.id==="kj2"&&c.hitVO.power===80&&c.hitVO.hitType===3&&c.hitVO.hurtType===0&&c.hitVO.hity===-8&&c.hurtVelocity.y===-11&&r.actor.hp===420&&r.actor.frame===1033&&r.actor.actionState===21&&r.actor.hurtHold===21,"original normal hurt, not hurt-fly");
        priorGrants={air:previous.inAir,jump:previous.move?.jumpState?.jumpTimes,attack:previous.move?.jumpState?.airHitTimes};
        ok(previous.inAir&&player.isArcadeNarutoPlayerJump(previous,mission),"real airborne target, no injected Y");
        ok(!player.receiveArcadeNarutoUryuuSkill2({...previous},mission,entryPack,b,{animation:true,resources:grant,receipts:state.completedReceipts}),"copied victim refused");
        ok(!player.receiveArcadeNarutoUryuuSkill2(previous,mission,entryPack,b,{animation:true,resources:grant,receipts:state.completedReceipts}),"duplicate sampled contact refused");
        hit=c;a=r.actor;hurtFrames.add(a.frame);const prior=b;b=lane.skill2Contact(b,r.hit);ok(b&&Math.abs(b.qi-23.6)<1e-9&&!lane.skill2Contact(prior,r.hit),"one actual melee credit");
       }
      }
      if(requested&&b.active==="move"&&b.pose==="idle")actorIdle=true;
      if(actorIdle&&victimIdle)break;
    }
    ok(requested&&actorIdle&&victimIdle&&sounds.join()==="364,367"&&hit&&Math.abs(b.qi-23.6)<1e-9&&a.hp===420&&a.qi===6.4&&[1033,1040,1].every(f=>hurtFrames.has(f)),"original skill2 recovery "+JSON.stringify({chosen,sounds,hit,actorIdle,victimIdle,rows}));
    ok([364,365,366].every(f=>rows.some(r=>r[1]===f&&!r[9])),"original body absent only early launch");
    ok(rows.some(r=>r[1]===371&&r[8])&&rows.some(r=>r[1]===379&&!r[8]),"original independent air grant and release");
    ok(recoveryDraws.some(r=>r.frame===63)&&recoveryDraws.some(r=>r.frame===68)&&recoveryDraws.some(r=>r.frame>=69&&r.keys.includes("attack"))&&recoverySelections.some(r=>r.frame===63&&r.action==="jump"),"signed recovery probes reached");
    out.push({facing,chosen,sounds,priorGrants,hit,recoveryDraws,recoverySelections,hurtFrames:[...hurtFrames],jumpFrames:[...jumpFrames],casterFrames:[...casterFrames],rows});
   }return out;
  }finally{clearTimeout(timeout);grant?.dispose();runtime.dispose();}
 });
 assert.equal(reports.length,2);console.log(JSON.stringify(reports));
}finally{await browser.close();}
