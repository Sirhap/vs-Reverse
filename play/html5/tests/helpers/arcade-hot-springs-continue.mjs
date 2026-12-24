// True source sixth-stage loss receipt (fixed legal in-range positions),
// actual original Continue movie, same-index choice brand and all six jobs.
export async function verifyHotSpringsContinue({resources,receipts,load,canvas,ctx,catalog}){
 const ok=(v,m)=>{if(!v)throw Error(m);};
 const [local,strikes,koLogic,rr,koApi,fxApi,cardApi,flow,pose,settle,cont,contPack,contActor,transfer,wl,wf]=await Promise.all([
 "local-duel-state","stock-arcade-candidate-strike","stock-normal-j-ko","stock-rematch-time-result-runtime","local-duel-ko-runtime","original-ground-ko-fx",
 "original-ground-ko-art","local-duel-result-flow","stock-winner-pose","stock-settlement-stage","stock-arcade-continue-host","original-arcade-continue",
 "original-continue-ichigo","stock-selection-loading-transfer","stock-arcade-winner-loading","stock-arcade-winner-flow"].map(load));
 const mission=resources.mission,entry=resources.p2.stageTwo,map=resources.map,y=map.stage.playerBottom;
 ok(entry.id==="naruto_xianren"&&mission.index===5&&mission.aiLevel===1,"sixth Sage source continuation fixture");
 const actor=(id,pos)=>({id,actorSymbol:id==="ichigo"?642:539,heavy:3,...pos,y,hp:500,hpMax:500,qi:0,energy:100,grounded:true,alive:true,pose:"idle",frame:1,actionState:0,vecX:0,vecY:0,child:3,cachedBodyFrame:1,hitGap:0,
  isTouchSide:false,isTouchBottom:true,inAir:false,platformContact:null,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0});
 const [fx,cardArt]=await Promise.all([fxApi.loadOriginalGroundKoFx(),cardApi.loadOriginalGroundKoArt()]);
 const ko=koApi.createLocalKoRuntime({fx,cardArt,audio:{play:()=>{}},candidateEntry:entry,playCandidateBuffer:()=>{}});
 const result=rr.createStockRematchTimeResult({mode:20,mission,resources,receipts,candidateEntry:entry,arcadeActors:actor,playCandidateBuffer:()=>{},ko,
  ending:{core:flow,play:()=>{},paint:()=>null},victory:{pose,camera:settle,play:()=>{}},transition:{core:settle,paint:()=>{}},roundUi:{play:()=>{},paint:()=>null},paintWinMarks:m=>m});
 let battle={...local.createLocalDuel({mode:20,stage:map.stage,candidateEntry:entry,createActor:actor}),arcadeMission:mission},receipt=null;
 const kills=[],hits=[];
 for(let round=1;round<=2;round++){
  for(let t=0;round===2&&t<250&&!result.read().nextRound?.actionEnabled;t++){
   const w={animation:t%2===1};result.beforeWorld(w,battle);battle=result.afterWorld(battle,w,true,battle);
  }
  ok(round===1||result.read().nextRound?.actionEnabled,"original round2 start");
  for(let n=1;n<=17;n++){
   const v={...battle.p1,x:520,y,facing:1},a={...battle.p2,x:541,y,facing:-1};
   const strike=strikes.openArcadeForestStrike({mission,entry,resources,receipts,seat:2,attacker:a,input:{attack:true},enabled:true,preempted:false});
   ok(strike,"source sixth enemy J1");let hit;
   for(let i=0;i<30&&!hit;i++){strike.step({animationTick:i%2===1,worldRan:true});hit=strike.contact(v,{hitEnabled:true,simultaneous:false,earlierContact:false});}
   ok(hit&&hit.hpBefore===500-(n-1)*30&&hit.hpAfter===Math.max(0,500-n*30)&&[148,149].includes(hit.frame),"signed sixth hit ledger");
   hits.push([round,hit.frame,hit.hpBefore,hit.hpAfter]);
   if(n<17){ok(strikes.claimArcadeCandidateHit(hit,mission,entry,v),"consume real hit");battle={...battle,p1:{...v,hp:hit.hpAfter}};continue;}
   const death=koLogic.beginArcadeCandidateGroundKo({mission,entry,resources,receipts,hit,victim:v,attacker:a,autoEndRoundAble:true,endLocked:false,isTimerOver:false,allowLoseHPBefore:true});
   ok(death,"real sixth loss KO");kills.push([round,death.frame]);const prior=battle;
   battle={...battle,p2:a,p1:{...v,hp:0,alive:false,pose:"ko-hurt",actionState:21,frame:death.frame,phase:death.phase,vecX:death.hurtVelocity.x},ko:death,phase:"ko-result"};
   const w={animation:true};result.beforeWorld(w,prior);battle=result.afterWorld(battle,w,true,prior);
  }
  ok(ko.witness().uiPhase==="delay","native KO delay");await new Promise(r=>setTimeout(r,525));
  for(let t=0;t<1500;t++){const prior=battle,w={animation:t%2===1};result.beforeWorld(w,battle);battle=result.afterWorld(battle,w,true,prior);receipt=result.claimArcadeSeries();if(receipt||round===1&&battle.clock.snapshot().round===2)break;}
 }
 ok(rr.isStockArcadeSeriesExit(receipt,mission)&&receipt.winner===2&&receipt.p2Wins===2,"actual sixth loss receipt");
 const [pack,loser]=await Promise.all([contPack.loadOriginalArcadeContinue(),contActor.loadOriginalContinueIchigo()]);
 const ac=new AudioContext();let selected=null;
 const screen=cont.mountStockArcadeContinue({canvas,pack,actor:loser,receipt,mission,score:mission.score,audioContext:ac,getMusicGain:()=>0,getSfxGain:()=>0,onSelect:s=>selected=s,onLogo:()=>{}});
 ok(screen&&screen.read().frame===5,"signed original Continue screen");
 const wait=async predicate=>{for(let i=0;i<1000&&!predicate();i++)await new Promise(r=>setTimeout(r,8));ok(predicate(),"source Continue timing");};
 await wait(()=>screen.read().frame===50);await globalThis.pressHotSpringsContinue();
 await wait(()=>!!selected);ok(screen.read().frame===124,"YES actual F124");
 ok(selected.index===5&&selected.score===Math.max(0,mission.score-10000),"actual same-stage penalty");
 let draws=0;const reselected=cont.resumeConfirmedForestChoice(selected,{comicType:0,p1:"ichigo",assist:"kon",aiLevel:1,keyMode:1},()=>{draws++;return .95;});
 ok(draws===1&&wf.isStockArcadeWinnerSixthStage(reselected)&&reselected.index===5&&reselected.p2.fighter==="orochimaru"&&!cont.resumeConfirmedForestChoice(selected,{},()=>{throw Error("spent retry random");}),"one genuine continued sixth reroll");
 const t=transfer.beginStockArcadeLoadingTransfer(transfer.createStockSelectionLoadingTransfer(20),reselected).state;
 ok(t.phase==="to-loading"&&t.choice.mission===reselected,"continued sixth qualifies normal selection transfer");
 let ms=0;const loading=wl.createArcadeWinnerLoading({mission:reselected,catalog,now:()=>ms});ok(loading,"signed continued sixth loader");
 for(let i=0;i<1100&&![ "ready-boundary","failed"].includes(loading.read().state.phase)&&!loading.read().boundary;i++){ms+=100;loading.tick();await new Promise(r=>setTimeout(r,8));}
 const ready=loading.takeReady();ok(ready&&ready.receipts.length===6,"actual continued sixth six loads");
 const ids=ready.receipts.map(x=>x.id);ok(ids.join()==="ichigo,orochimaru,kon,tsunate,wenquan,","exact same-stage reselect lineup");
 const report={continued:true,lost:receipt,wounds:hits.length,kills,from:mission.score,after:selected.score,frame:screen.read().frame,draws,index:reselected.index,ids};
 ready.resources.dispose();loading.dispose();screen.dispose();pack.dispose();loser.dispose();void ac.close();
 return report;
}
