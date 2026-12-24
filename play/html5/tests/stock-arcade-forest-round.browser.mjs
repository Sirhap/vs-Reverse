// Isolated component integration, not the default game. Contacts use real strike frames
// against a fixed in-range standing pair. Life starts at 1000 and every decrement consumes
// a signed hit. World/animation steps are driven deterministically; the 500ms UI timer is real.
import {verifyFinalRivalCpuCounter} from "./helpers/arcade-final-rival-cpu-counter.mjs";
import {trialWaterShadowObito} from "./helpers/arcade-water-shadow-obito.mjs";
import {verifyHotSpringsContinue} from "./helpers/arcade-hot-springs-continue.mjs";
import {trialHotSpringsTsunate} from "./helpers/arcade-hot-springs-tsunate.mjs";
import {trialVillageItachiAssist} from "./helpers/arcade-village-itachi-assist.mjs";
import {verifyWaterfallCpuCounter} from "./helpers/arcade-waterfall-cpu-counter.mjs";
import {trialWaterfallSuigetsu} from "./helpers/arcade-waterfall-suigetsu.mjs";
import {trialRooftopShikamaru} from "./helpers/arcade-rooftop-shikamaru.mjs";
import {playWinnerSeries} from "./helpers/arcade-winner-series.mjs";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{const page=await browser.newPage();await page.goto(new URL("assets/stock-arcade/mission.json",url).href);
await page.evaluate("globalThis.playFirstSeries="+playWinnerSeries.toString());
await page.evaluate("globalThis.trialRooftopShikamaru="+trialRooftopShikamaru.toString());
await page.evaluate("globalThis.trialWaterfallSuigetsu="+trialWaterfallSuigetsu.toString());
if(process.env.BVN_WATERFALL_CPU_COUNTER==="1")await page.evaluate("globalThis.verifyWaterfallCpuCounter="+verifyWaterfallCpuCounter.toString());
await page.evaluate("globalThis.trialVillageItachiAssist="+trialVillageItachiAssist.toString());
await page.evaluate("globalThis.trialHotSpringsTsunate="+trialHotSpringsTsunate.toString());
if(process.env.BVN_HOT_SPRINGS_CONTINUE==="1"){await page.exposeFunction("pressHotSpringsContinue",()=>page.keyboard.press("j"));await page.evaluate("globalThis.verifyHotSpringsContinue="+verifyHotSpringsContinue.toString());}
await page.evaluate("globalThis.trialWaterShadowObito="+trialWaterShadowObito.toString());
if(process.env.BVN_FINAL_RIVAL_CPU_COUNTER==="1")await page.evaluate("globalThis.verifyFinalRivalCpuCounter="+verifyFinalRivalCpuCounter.toString());
const seventhLevel=Number(process.env.BVN_WATER_SHADOW_OBITO_LEVEL??0),seventhBad=process.env.BVN_WATER_SHADOW_OBITO_BAD??"",seventhRival=process.env.BVN_WATER_SHADOW_OBITO_RIVAL??"pain",sixthLevel=Number(process.env.BVN_HOT_SPRINGS_TSUNATE_LEVEL??(seventhLevel?1:0)),sixthBad=process.env.BVN_HOT_SPRINGS_TSUNATE_BAD??"",sixthRival=process.env.BVN_HOT_SPRINGS_TSUNATE_RIVAL??"naruto_xianren",fifthLevel=Number(process.env.BVN_VILLAGE_ITACHI_LEVEL??(sixthLevel?1:0)),fifthBad=process.env.BVN_VILLAGE_ITACHI_BAD??"",fourthLevel=Number(process.env.BVN_WATERFALL_SUIGETSU_LEVEL??(fifthLevel?1:0)),fourthBad=process.env.BVN_WATERFALL_SUIGETSU_BAD??"",fourthRival=process.env.BVN_WATERFALL_SUIGETSU_RIVAL??"karin",level=Number(process.env.BVN_ROOFTOP_SHIKAMARU_LEVEL??(fourthLevel?1:0)),bad=process.env.BVN_ROOFTOP_SHIKAMARU_BAD??"",rival=process.env.BVN_ROOFTOP_SHIKAMARU_RIVAL??"temari";
if(level&&!([1,6].includes(level)))throw Error("Expected original AI level 1 or 6");
if(!["gaara","temari","killerbee"].includes(rival))throw Error("Expected original rooftop candidate");
if(bad){
 const path={shikamaru:"stock-shikamaru/actor.png",hit:"stock-catch-hit/catch-hit.wav",roof:"louding/stage.json",bgm:"fight-bgm/naruto.mp3"}[bad];
 if(!path||!level)throw Error("Expected rooftop bad part");
 let block=false;await page.exposeFunction("blockRooftopAsset",()=>{block=true;});
 await page.route("**/assets/"+path,r=>block?r.abort():r.continue());
}
if(fourthLevel)await page.exposeFunction("unlockWaterfallAudio",()=>page.mouse.click(40,40));
if(!["sasuke_xz","karin","juggo"].includes(fourthRival))throw Error("Expected original fourth rival");
if(fourthLevel&&!([1,6].includes(fourthLevel)))throw Error("Expected original fourth AI level");
if(fourthBad){
 const path={jump:"stock-rukia-shikai-jump/jump.json",actor:"stock-suigetsu/actor.png",voice:"stock-ichigo-hurt-voice/hurt-2.wav",map:"pubu/stage.json",bgm:"fight-bgm/sasuke.mp3"}[fourthBad];
 if(!path||!fourthLevel)throw Error("Expected fourth bad part");
 let block=false;await page.exposeFunction("blockWaterfallAsset",()=>{block=true;});
 await page.route("**/assets/"+path,r=>block?r.abort():r.continue());
}
if(fifthBad){
 const path={fighter:"stock-itachi-motion/actor.png",actor:"stock-itachi-assist/actor.png",magic:"stock-light-magic-hit-effects/light-magic-hit.png",fly:"ichigo-zhao3-hurt/fly.wav",map:"yuzhibocun/stage.json",bgm:"fight-bgm/sasuke.mp3"}[fifthBad];
 if(!path||!fifthLevel)throw Error("Expected fifth bad part");
 let block=false;await page.exposeFunction("blockFifthAsset",()=>{block=true;});
 await page.route("**/assets/"+path,r=>block?r.abort():r.continue());
}
if(sixthBad){
 const path={fighter:{"naruto_xianren":"stock-naruto-xianren-motion/actor.png",jiraiya:"stock-jiraiya-motion/actor.png",orochimaru:"stock-orochimaru-motion/actor.png"}[sixthRival],actor:"stock-tsunate-assist/actor.png",fly:"ichigo-zhao3-hurt/fly.wav",map:"wenquan/stage.json",bgm:sixthRival==="naruto_xianren"?"fight-bgm/minren.mp3":"fight-bgm/naruto.mp3"}[sixthBad];
 if(!path||!sixthLevel)throw Error("Expected sixth bad part");
 let block=false;await page.exposeFunction("blockSixthAsset",()=>{block=true;});
 await page.route("**/assets/"+path,r=>block?r.abort():r.continue());
}
const finalObitoStage=process.env.BVN_FINAL_OBITO_STAGE==="1";
 if(finalObitoStage)await page.evaluate(()=>{globalThis.finalObitoStage=true;});
 if(seventhBad){
 const path={fighter:finalObitoStage?"stock-madara-motion/actor.png":{"pain":"stock-pain-motion/actor.png",konan:"stock-konan-motion/actor.png"}[seventhRival],actor:"stock-obito-assist/actor.png",attach:"stock-rukia-fire/fire-73.png",fireAudio:"stock-rukia-fire/fire-hit.wav",voice:"stock-ichigo-hurt-voice/hurt-2.wav",map:finalObitoStage?"senlin/stage.json":"wuyingcun/stage.json",bgm:finalObitoStage?"fight-bgm/narutoboss.mp3":"fight-bgm/naruto.mp3"}[seventhBad];
 if(!path||!seventhLevel)throw Error("Expected seventh bad part");
 let block=false;await page.exposeFunction("blockSeventhAsset",()=>{block=true;});
 await page.route("**/assets/"+path,r=>block?r.abort():r.continue());
}
const results=await page.evaluate(async ({root,level,bad,rival,fourthLevel,fourthBad,fourthRival,fifthLevel,fifthBad,sixthLevel,sixthBad,sixthRival,seventhLevel,seventhBad,seventhRival})=>{
 const load=n=>import(new URL("core/"+n+".mjs",root)),ok=(v,msg)=>{if(!v)throw Error(msg);};
 const [m,e,k,h,death,rr,local,koApi,fxApi,cardApi,settle,flow,pose,stageApi,paint]=await Promise.all([
 "stock-arcade-mission","original-arcade-candidate-entry","stock-arcade-candidate-strike","stock-arcade-candidate-hurt","stock-normal-j-ko",
 "stock-rematch-time-result-runtime","local-duel-state","local-duel-ko-runtime","original-ground-ko-fx","original-ground-ko-art","stock-settlement-stage",
 "local-duel-result-flow","stock-winner-pose","original-mode40-muyecun-resources","stock-arcade-candidate-round-actors"].map(load));
 const [wflows,wloads,lc,con,conArt,conActor,winArt]=await Promise.all(["stock-arcade-winner-flow","stock-arcade-winner-loading","original-loading-catalog","stock-arcade-continue-host","original-arcade-continue","original-continue-ichigo","original-arcade-winner"].map(load));
 const [catalog,geometry,fx,cardArt,lcPack,cpack,ipack,wpack]=await Promise.all([m.loadOriginalArcadeMission(),
  fetch(new URL("assets/muyecun/stage.json",root)).then(r=>r.json()).then(x=>x.geometry),fxApi.loadOriginalGroundKoFx(),cardApi.loadOriginalGroundKoArt(),lc.loadOriginalLoadingCatalog(),conArt.loadOriginalArcadeContinue(),conActor.loadOriginalContinueIchigo(),winArt.loadOriginalArcadeWinner()]);
 const ac=new AudioContext(),canvas=document.createElement("canvas");canvas.width=800;canvas.height=600;document.body.replaceChildren(canvas);const ctx=canvas.getContext("2d",{willReadFrequently:true}),rows=[];
 const emit=b=>{ok(b instanceof AudioBuffer,"sound");const s=ac.createBufferSource();s.buffer=b;s.connect(ac.destination);s.start();};
 for(const [id,roll] of level?[{gaara:["kakashi",0],temari:["lee",.5],killerbee:["neji",.99]}[rival]]:[["kakashi",0],["lee",.5],["neji",.99]]){
  const source=m.createStockSingleArcade(catalog,{comicType:0,p1:"ichigo",assist:"kon"},()=>0),out=await globalThis.playFirstSeries(source,geometry,new URL("core/",root));
  const first=wflows.createArcadeWinnerFlow({mission:source,...out,quotes:wpack.quotes,random:()=>roll});
  for(let i=0;i<91;i++)first.tick();first.goNext();while(first.read().phase==="transition")first.tick();const mission=first.read().next;
  let ms=0;const loader=wloads.createArcadeWinnerLoading({mission,catalog:lcPack,now:()=>ms});
  for(let i=0;i<1100&&loader.read().state.phase!=="ready-boundary"&&!loader.read().boundary;i++){ms+=100;loader.tick();await new Promise(r=>setTimeout(r,10));}
  const ready=loader.takeReady();ok(ready,"forest load "+id+" "+JSON.stringify(loader.read().boundary));
  const {resources,receipts}=ready,entry=resources.p2.stageTwo,map=resources.map,floor=map.stage.floors[1],other={...mission};
  ok(entry.id===id&&wflows.isStockArcadeWinnerNextStage(mission),"signed opponent/mission");
  const actor=(id,pos)=>({id,actorSymbol:({ichigo:642,kakashi:642,lee:472,neji:539})[id],heavy:3,...pos,hp:1000,hpMax:1000,qi:7,energy:87,
    grounded:true,alive:true,pose:"idle",frame:1,actionState:0,vecX:0,vecY:0,child:3,cachedBodyFrame:1,hitGap:0,isTouchSide:false,isTouchBottom:false,inAir:false,platformContact:floor,
    isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0});
  for(const seat of level?[1]:[1,2]){
   const sounds=[],visited=new Set(),children=new Set(),winnerPixels=new Map(),wins=[],cards=new Set();
   const candidateAudio=(b,role)=>{sounds.push([role??"win",b.length]);emit(b);};
   const ko=koApi.createLocalKoRuntime({fx,cardArt,audio:{play:n=>{sounds.push(["global",n]);emit(fx.audio[n]);}},
    candidateEntry:entry,playCandidateBuffer:candidateAudio});
   const host=rr.createStockRematchTimeResult({mode:20,mission,resources,receipts,candidateEntry:entry,arcadeActors:actor,playCandidateBuffer:candidateAudio,ko,
    ending:{core:flow,play:()=>{},paint:()=>null},victory:{pose,camera:settle,play:()=>{}},transition:{core:settle,paint:()=>{}},
    roundUi:{play:()=>{},paint:()=>null},paintWinMarks:m=>m});
   let battle={...local.createLocalDuel({mode:20,stage:map.stage,candidateEntry:entry,createActor:actor}),arcadeMission:mission},receipt=null,oldDeath=null,score=mission.score;
   for(let round=1;round<=2;round++){
    ok(battle.p2.id===id&&battle.p2.hp===1000&&battle.clock.snapshot().round===round,"round spawn");
    if(round===2)ok(battle.p2.x===map.stage.p2pos.x&&battle.p2.y===map.stage.p2pos.y&&battle.p2.energy===87,"authored reset");
    for(let t=0;round===2&&t<250&&!host.read().nextRound?.actionEnabled;t++){
      const w={animation:t%2===1};host.beforeWorld(w,battle);battle=host.afterWorld(battle,w,true,battle);
    }
    ok(round===1||host.read().nextRound?.actionEnabled,"Round 2 F88");
    if(round===2){
      const last=oldDeath.result.loser===1?"p1":"p2",fake={...battle,[last]:{...battle[last],hp:0,alive:false},phase:"ko-result",ko:oldDeath};
      const count=host.read().p1Wins+host.read().p2Wins;
      host.afterWorld(fake,{animation:true},true,battle);
      ok(host.read().p1Wins+host.read().p2Wins===count&&!ko.witness(),"previous round KO replay");
    }
    const aKey=seat===1?"p1":"p2",vKey=seat===1?"p2":"p1";
    let d=null,hits=0;
    while(!d){
      ok(++hits<52,"too many hits");
      const a={...battle[aKey],x:565,y:floor.y,facing:1},v={...battle[vKey],x:586,y:floor.y,facing:-1};
      if(v.hp<=(seat===1?40:id==="kakashi"?30:20)){
        // The contact itself is real; a victim about to leave the platform must not become a grounded corpse.
        const edge= {...v,x:floor.xTo-.1},edgeA={...a,x:edge.x-21};
        const strike=k.openArcadeForestStrike({mission,entry,resources,receipts,seat,attacker:edgeA,input:{attack:true},enabled:true,preempted:false});let eh;
        for(let i=0;i<30&&!eh;i++){strike.step({animationTick:i%2===1,worldRan:true});eh=strike.contact(edge,{hitEnabled:true,simultaneous:false,earlierContact:false});}
        ok(eh&&eh.hpAfter===0&&!death.beginArcadeCandidateGroundKo({mission,entry,resources,receipts,hit:eh,victim:edge,attacker:edgeA,autoEndRoundAble:true,endLocked:false,isTimerOver:false,allowLoseHPBefore:true}),"platform edge was not admitted");
      }
      const attack=k.openArcadeForestStrike({mission,entry,resources,receipts,seat,attacker:a,input:{attack:true},enabled:true,preempted:false});let hit;
      for(let i=0;i<30&&!hit;i++){attack.step({animationTick:i%2===1,worldRan:true});hit=attack.contact(v,{hitEnabled:true,simultaneous:false,earlierContact:false});}
      ok(hit,"real contact");const input={mission,entry,resources,receipts,attacker:a,victim:v,hit,autoEndRoundAble:true,endLocked:false,isTimerOver:false,allowLoseHPBefore:true};
      ok(!death.beginArcadeCandidateGroundKo({...input,hit:{...hit}})&&!death.beginArcadeCandidateGroundKo({...input,mission:other})&&
        !death.beginArcadeCandidateGroundKo({...input,victim:{...v}})&&!death.beginArcadeCandidateGroundKo({...input,endLocked:true})&&!death.beginArcadeCandidateGroundKo({...input,resources:{...resources}})&&!death.beginArcadeCandidateGroundKo({...input,attacker:{...a,heavy:4}}),"forgery");
      d=death.beginArcadeCandidateGroundKo(input);
      if(seat===1)score+=(hit.power+(d?(a.hp===a.hpMax?20000:3000):0))*(mission.keyMode===0?1:.8);
      if(!d){
        ok(hit.hpAfter>0,"fatal denied");ok(k.claimArcadeCandidateHit(hit,mission,entry,v),"consume real surviving strike");
        battle={...battle,[vKey]:{...v,hp:hit.hpAfter}};
      }else{
        ok(!death.beginArcadeCandidateGroundKo(input)&&!death.ownsStockNormalJKo(d,20,other,entry),"replay");
        const before=battle;battle={...battle,[aKey]:a,[vKey]:{...v,hp:0,alive:false,pose:"ko-hurt",actionState:21,frame:d.frame,phase:d.phase,vecX:d.hurtVelocity.x},ko:d,phase:"ko-result"};
        const w={animation:true};host.beforeWorld(w,before);battle=host.afterWorld(battle,w,true,before);
      }
    }
    oldDeath=d;
    ok(hits===(seat===1?25:id==="kakashi"?34:50),"life ledger");ok(!host.claimArcadeSeries(),"early series");
    ok(ko.witness().uiPhase==="delay","real delay");await new Promise(r=>setTimeout(r,525));
    const lost=seat===1?id:"ichigo";let t=0;
    for(;t<1500;t++){
      const before=battle,w={animation:t%2===1};host.beforeWorld(w,battle);battle=host.afterWorld(battle,w,true,before);
      const witness=ko.witness();if(witness){
        if(witness.sourceFrame!==null)cards.add(witness.sourceFrame);
        if(witness.uiPhase==="card"&&witness.sourceFrame===145){ctx.clearRect(0,0,800,600);ok(ko.drawCard(ctx)?.frame===145&&ctx.getImageData(0,0,800,600).data.some((v,i)=>i%4===3&&v),"ko card art");}
        visited.add(battle[vKey].frame);
        if(seat===1){const a=host.drawable(battle.p2,1,v=>v);ctx.clearRect(0,0,800,600);
          ok(paint.drawCandidateRoundActor(entry,ctx,a)&&ctx.getImageData(460,215,250,140).data.some((v,i)=>i%4===3&&v),"candidate death "+a.visualFrame);}
      }
      const s=host.read();if(s.pose?.id===id){
        const a=host.drawable(battle.p2,1,v=>v);ctx.clearRect(0,0,800,600);ok(paint.drawCandidateRoundActor(entry,ctx,a),"winner draw");
        const pix=ctx.getImageData(460,215,250,140).data;ok(pix.some((v,i)=>i%4===3&&v),"visible win");
        if(a.visualFrame===({lee:1180,neji:1172,kakashi:1351})[id]){children.add(a.childFrame);let h=2166136261;for(const v of pix)h=Math.imul(h^v,16777619);winnerPixels.set(a.childFrame,h);}
      }
      receipt=host.claimArcadeSeries();if(receipt||round===1&&battle.clock.snapshot().round===2)break;
    }
    ok(t<1500,"round progression "+JSON.stringify(host.read()));wins.push(hits);
   }
   const flags=host.read(),last=({kakashi:[1164,1171,1193,1200],lee:[987,994,1015,1024],neji:[962,969,990,999]})[id];
   ok(rr.isStockArcadeSeriesExit(receipt,mission)&&!rr.isStockArcadeSeriesExit(receipt,other)&&!host.claimArcadeSeries()&&flags.transitionFrame===26,"real exits");
   ok(cards.has(145)&&cards.has(190)&&flags.winMarks.length===2&&flags.winMarks.every(m=>m.start===(seat===1?10:30)),"card/marks");
   const need=seat===1?last:[777,784,805,814];ok(need.every(f=>visited.has(f)),"KO poses "+[...visited]);
   if(seat===2)ok(children.size===({lee:1,neji:8,kakashi:4})[id]&&new Set(winnerPixels.values()).size>=(id==="lee"?1:2)&&sounds.filter(v=>v[0]==="win").length===(id==="kakashi"?0:2),"authored win pose/sound");
   ok(!sounds.some(v=>v[0]==="global"&&v[1]===1),"no Naruto voice borrowed");
   const dies=sounds.filter(v=>v[0]==="die");ok(dies.length===(seat===1&&id!=="kakashi"?2:0),"native death voice");
   if(seat===1){
    const args={mission,receipt,score,quotes:wpack.quotes,random:()=>roll,...(level?{readConfig:()=>({aiLevel:level,keyMode:mission.keyMode})}:{})};
    ok(!wflows.createArcadeWinnerFlow({...args,mission:other})&&!wflows.createArcadeWinnerFlow({...args,receipt:{...receipt}}),"winner forgery");
    const wf=wflows.createArcadeWinnerFlow(args);ok(wf&&!wflows.createArcadeWinnerFlow(args),"one winner");
    for(let i=0;i<91;i++)wf.tick();ok(wf.read().frame===92&&wpack.paint(ctx,wf.read()),"real F92");
    ok(wf.goNext(),"next input");while(wf.read().phase==="transition")wf.tick();const next=wf.read().next;
    ok(next.index===2&&next.score===score+4000&&next.map==="louding"&&next.p2.assister==="shikamaru"&&next.p2.fighter===({kakashi:"gaara",lee:"temari",neji:"killerbee"})[id]&&!wflows.isStockArcadeWinnerNextStage(next)&&wflows.isStockArcadeWinnerThirdStage(next),"real next stage, not forest");

    if(level){
      if(bad)await globalThis.blockRooftopAsset();
      if(fourthLevel)rows.push(await globalThis.trialWaterfallSuigetsu({next,loads:lcPack,load,canvas,ctx,roll:{sasuke_xz:0,karin:.5,juggo:.99}[fourthRival],level:fourthLevel,bad:fourthBad,fifthLevel,fifthBad,sixthLevel,sixthBad,sixthRoll:{naruto_xianren:0,jiraiya:.5,orochimaru:.99}[sixthRival],seventhLevel,seventhBad,seventhRoll:{pain:0,konan:.99}[seventhRival]}));
      else rows.push(await globalThis.trialRooftopShikamaru({next,loads:lcPack,load,canvas,ctx,roll,level,bad}));
    }else{
      const pending=wloads.createArcadeWinnerLoading({mission:next,catalog:lcPack});ok(pending.read().state.completed===0&&!pending.takeReady(),"no early third-stage resource ownership");pending.dispose();
    }
    wf.dispose();
   }else{
    const args={canvas,pack:cpack,actor:ipack,mission,receipt,score,audioContext:ac,getMusicGain:()=>1,getSfxGain:()=>1,onSelect(){},onLogo(){}};
    ok(!con.mountStockArcadeContinue({...args,mission:other})&&!con.mountStockArcadeContinue({...args,receipt:{...receipt}}),"forged continue");
    const screen=con.mountStockArcadeContinue(args);ok(screen&&screen.read().frame===5&&!con.mountStockArcadeContinue(args),"true Continue");screen.dispose();
   }
   rows.push({id,seat,wins,receipt,marks:flags.winMarks.map(m=>m.start),ko:need,victoryChildren:[...children],sounds:sounds.filter(v=>v[0]!=="global")});
  }
  resources.dispose();loader.dispose();first.dispose();
 }
 await ac.close();wpack.dispose();cpack.dispose();ipack.dispose();return rows;
},{root:url.href,level,bad,rival,fourthLevel,fourthBad,fourthRival,fifthLevel,fifthBad,sixthLevel,sixthBad,sixthRival,seventhLevel,seventhBad,seventhRival});assert.equal(results.length,level?2:6);console.log(JSON.stringify(results));
}finally{await browser.close();}
