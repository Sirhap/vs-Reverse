// Seventh signed queue and CPU fire component after actual signed sixth
// KO series. Reset fixed legal coordinates only; damage consumes real hits.
export async function trialWaterShadowObito({sixth,claim,loads,load,canvas,ctx,level=6,bad="",roll=.5,isFinal=false}){
 const F=Object.freeze,ok=(v,m)=>{if(!v)throw Error(m);};
 const [wl,wf,ex,local,strikes,koLogic,rr,koApi,fxApi,cardApi,flow,pose,settle,guard,hostApi,presentation]=await Promise.all([
  "stock-arcade-winner-loading","stock-arcade-winner-flow","stock-loading-fighter-executor","local-duel-state","stock-arcade-candidate-strike",
  "stock-normal-j-ko","stock-rematch-time-result-runtime","local-duel-ko-runtime","original-ground-ko-fx","original-ground-ko-art",
  "local-duel-result-flow","stock-winner-pose","stock-settlement-stage","stock-guard","stock-arcade-obito-host","stock-arcade-obito-presentation"].map(load));
 const {resources,receipts}=claim,entry=resources.p2.stageTwo,map=resources.map,y=map.stage.playerBottom;
 const actor=(id,pos)=>({id,actorSymbol:({ichigo:642,naruto_xianren:539,jiraiya:371,orochimaru:559,pain:622,konan:561})[id],heavy:id==="jiraiya"?4:id==="konan"?1:3,...pos,y,
  hp:1000,hpMax:1000,qi:7,energy:87,grounded:true,alive:true,pose:"idle",frame:1,actionState:0,vecX:0,vecY:0,child:3,cachedBodyFrame:1,hitGap:0,
  isTouchSide:false,isTouchBottom:true,inAir:false,platformContact:null,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0});
 const [fx,cardArt]=await Promise.all([fxApi.loadOriginalGroundKoFx(),cardApi.loadOriginalGroundKoArt()]);
 const ko=koApi.createLocalKoRuntime({fx,cardArt,audio:{play:()=>{}},candidateEntry:entry,playCandidateBuffer:()=>{}});
 const result=rr.createStockRematchTimeResult({mode:20,mission:sixth,resources,receipts,candidateEntry:entry,arcadeActors:actor,playCandidateBuffer:()=>{},ko,
  ending:{core:flow,play:()=>{},paint:()=>null},victory:{pose,camera:settle,play:()=>{}},transition:{core:settle,paint:()=>{}},roundUi:{play:()=>{},paint:()=>null},paintWinMarks:m=>m});
 ok(result,"signed sixth round owner");
 let battle={...local.createLocalDuel({mode:20,stage:map.stage,candidateEntry:entry,createActor:actor}),arcadeMission:sixth},receipt=null,score=sixth.score;
 for(let round=1;round<=2;round++){
  for(let t=0;round===2&&t<250&&!result.read().nextRound?.actionEnabled;t++){
   const w={animation:t%2===1};result.beforeWorld(w,battle);battle=result.afterWorld(battle,w,true,battle);
  }
  ok(round===1||result.read().nextRound?.actionEnabled,"sixth Round2 original intro");
  for(let n=1;n<=25;n++){
   const a={...battle.p1,x:465,y,facing:1},v={...battle.p2,x:486,y,facing:-1};
   const strike=strikes.openArcadeForestStrike({mission:sixth,entry,resources,receipts,seat:1,attacker:a,input:{attack:true},enabled:true,preempted:false});
   ok(strike,"real sixth J");let hit;
   for(let i=0;i<30&&!hit;i++){strike.step({animationTick:i%2===1,worldRan:true});hit=strike.contact(v,{hitEnabled:true,simultaneous:false,earlierContact:false});}
   ok(hit&&hit.hpBefore===1000-(n-1)*40&&hit.hpAfter===1000-n*40,"sixth signed hit ledger");
   score+=32;
   if(n<25){ok(strikes.claimArcadeCandidateHit(hit,sixth,entry,v),"consume true sixth hit");battle={...battle,p2:{...v,hp:hit.hpAfter}};continue;}
   const death=koLogic.beginArcadeCandidateGroundKo({mission:sixth,entry,resources,receipts,hit,victim:v,attacker:a,autoEndRoundAble:true,endLocked:false,isTimerOver:false,allowLoseHPBefore:true});
   ok(death,"true sixth lethal");score+=16000;
   const before=battle;battle={...battle,p1:a,p2:{...v,hp:0,alive:false,pose:"ko-hurt",actionState:21,frame:death.frame,phase:death.phase,vecX:death.hurtVelocity.x},ko:death,phase:"ko-result"};
   const w={animation:true};result.beforeWorld(w,before);battle=result.afterWorld(battle,w,true,before);
  }
  ok(ko.witness().uiPhase==="delay","real sixth delay");await new Promise(r=>setTimeout(r,525));
  for(let t=0;t<1500;t++){
   const prior=battle,w={animation:t%2===1};result.beforeWorld(w,battle);battle=result.afterWorld(battle,w,true,prior);
   receipt=result.claimArcadeSeries();if(receipt||round===1&&battle.clock.snapshot().round===2)break;
  }
 }
 ok(rr.isStockArcadeSeriesExit(receipt,sixth)&&receipt.winner===1&&receipt.p1Wins===2,"true sixth 2:0");
 const winner=wf.createArcadeWinnerFlow({mission:sixth,receipt,score,quotes:["test"],random:()=>roll,readConfig:()=>({aiLevel:level,keyMode:sixth.keyMode})});
 ok(winner,"true sixth Winner");for(let i=0;i<91;i++)winner.tick();winner.goNext();while(winner.read().phase==="transition")winner.tick();
 const seventh=winner.read().next,id=seventh.p2.fighter;
 ok((isFinal?wf.isStockArcadeWinnerEighthStage(seventh)&&seventh.index===7&&seventh.map==="senlin"&&id==="madara":wf.isStockArcadeWinnerSeventhStage(seventh)&&seventh.index===6&&seventh.map==="wuyingcun")&&seventh.p2.assister==="obito"&&seventh.attackRate===1&&seventh.hpRate===1,"true next original single mission");
 winner.dispose();
 const finalFlow=globalThis.finalObitoStage===true;
 if(bad&&(!finalFlow||isFinal))await globalThis.blockSeventhAsset();
 let ms=0;const loader=wl.createArcadeWinnerLoading({mission:seventh,catalog:loads,now:()=>ms});ok(loader,"seventh signed loading");
 for(let i=0;i<1100&&!["ready-boundary","failed"].includes(loader.read().state.phase)&&!loader.read().boundary;i++){ms+=100;loader.tick();await new Promise(r=>setTimeout(r,8));}
 const q=loader.takeReady();
 if(bad&&(!finalFlow||isFinal)){const state=loader.read().state;ok(!q&&state.phase==="failed"&&state.completed===({fighter:1,actor:3,attach:3,fireAudio:3,voice:3,map:4,bgm:5})[bad],"seventh rejection "+bad+" "+JSON.stringify(loader.read()));loader.dispose();return {failed:bad,completed:state.completed};}
 ok(q,"true next exact six resources "+JSON.stringify(loader.read().boundary));const v=q.resources,m=q.receipts,e=v.p2.stageTwo;
 if(finalFlow&&!isFinal){const done=await trialWaterShadowObito({sixth:seventh,claim:q,loads,load,canvas,ctx,level,bad,roll,isFinal:true});v.dispose();loader.dispose();return done;}
 ok(m.map(x=>x.id).join()===`ichigo,${id},kon,obito,${isFinal?"senlin":"wuyingcun"},`&&v.bgm[1].id===id&&v.bgm[1].url===(isFinal?"assets/bgm/narutoboss.mp3":"assets/bgm/naruto.mp3")&&v.bgm[1].rate===(isFinal?1:.7)&&
  v.bgm[2].url===(isFinal?"assets/bgm/wind.mp3":"assets/bgm/village.mp3")&&v.map.scene===(isFinal?"senlin":"wuyingcun"),"seventh exact lineup");
 ok(ex.ownsStockBattleLoadingReceipts(v,m)&&!loader.takeReady()&&!hostApi.createArcadeObitoHost({resources:{...v},receipts:m,clock:{setAnimateFps(){}}}),"one seventh signed owner");
 if(globalThis.verifyFinalRivalCpuCounter){try{return await globalThis.verifyFinalRivalCpuCounter({resources:v,receipts:m,load,canvas,ctx});}finally{v.dispose();loader.dispose();}}
 const clock=(await load("battle-clock")).createBattleClock({fightTime:-1}),host=hostApi.createArcadeObitoHost({resources:v,receipts:m,clock});
 const choice=id==="pain"?.25:.75,draws=[.5,choice],show=presentation.createArcadeObitoPresentation(v.enemyObito,{rng:()=>draws.shift()??.7});
 ok(host&&show,"source seventh Obito host and presentation");
 const sounds=[],oldStart=AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer)sounds.push(this.buffer.length);return oldStart.apply(this,a);};
 canvas.addEventListener("pointerdown",show.unlock,{once:true});await globalThis.unlockWaterfallAudio();
 const profiles=(await load("stock-walk")).STOCK_WALK_PROFILES;
 const seat=(slot,id,x,facing)=>({slot,id,actorSymbol:profiles[id].sprite,child:3,x,y:v.map.stage.playerBottom,facing,renderX:x,renderY:v.map.stage.playerBottom,grounded:true,alive:true,isFighter:true,isAlive:true,
  inAir:false,isTouchBottom:true,isTouchSide:false,platformContact:null,hp:1000,hpMax:1000,qi:7,fzqi:100,energy:100,frame:1,cachedBodyFrame:1,
  actionLabel:"站立",actionState:0,active:"move",pose:"idle",canBeHit:true,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,
  hitGap:0,vecX:0,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:4,isApplyG:true,currentHurtDamage:0});
 let p1=seat("p1","ichigo",734,1),p2=seat("p2",id,997,-1);
 const defended={...p1,actionState:20,active:"guard",pose:"guard",frame:754,cachedBodyFrame:754,guardProfile:guard.ICHIGO_GUARD_PROFILE,defenseActive:true};
 const samples=[host.sample(p1,0),host.sample(defended,.05),host.sample(defended,.0499)];
 ok(!samples[0].assist&&!samples[1].assist&&samples[2].assist===(level===6),"source seventh updateAssist");
 let freeze=0,events=[],contacts=[],path=[],paint=0,tint=0,blackPixels=0,finishSeen=false,slowWalls=0,slowPulses=0,pauseWalls=0;
 const camera={zoom:1,targetRect:{x:350,y:0,width:800,height:600}},[J,RECIP,WALK]=await Promise.all(["original-first-j-pack","original-local-2p-pack","original-walk-pack"].map(load));
 function drawTarget(){
  if(!show.tintActive(p1))return;
  const hurt=p1.active==="obito-hurt",f=p1.frame,pack=hurt?v.p1.reciprocal:v.p1.walk;
  const cell=hurt?RECIP.findOriginalLocal2pCell(pack,"ichigo","hurt",f,p1.childFrame??0):WALK.findOriginalWalkCell(pack,"ichigo","stand",p1.idleFrame??1);
  ok(cell,"original Ichigo tinted source cell "+f);ctx.save();try{ctx.translate(p1.x-350,p1.y);ctx.scale(p1.facing,1);ctx.filter="brightness(0)";
   ctx.drawImage(pack.images.ichigo,cell.sx,cell.sy,cell.sw,cell.sh,cell.x,cell.y,cell.width,cell.height);}finally{ctx.restore();}
  const pixels=ctx.getImageData(Math.max(0,Math.min(750,Math.floor(p1.x-375))),Math.max(0,Math.min(550,Math.floor(p1.y-45))),50,45).data;for(let i=0;i<pixels.length;i+=4)if(pixels[i+3]&&pixels[i]===0&&pixels[i+1]===0&&pixels[i+2]===0)blackPixels++;
  tint++;
 }
 for(let t=0;t<450;t++){
  const lane=host.beginWall({controlsEnabled:true,effectAnimation:t%2===1});
  if(lane.pauseWorld)pauseWalls++;if(lane.speedPlus===1/3){slowWalls++;if(lane.effectAnimation)slowPulses++;}
  const running=!lane.pauseWorld&&Math.max(0,freeze-1)===0;if(freeze>0&&!lane.pauseWorld)freeze--;let animation=false;
  if(running){
   animation=clock.tick({p1Hp:p1.hp,p2Hp:p2.hp}).animation;
   p2=lane.afterOwner(lane.beforeOwner(p2),animation);
   if(p1.active==="obito-hurt")p1=hostApi.stepObitoAssistVictim(p1,{camera,stage:v.map.stage,animation,speedPlus:lane.speedPlus});
   if(p1.obitoResume&&animation)p1={...p1,obitoResume:false,canBeHit:true,isAllowBeHit:true,cachedBodyFrame:p1.frame};
   const pair={p1:{...p1,renderX:p1.x,renderY:p1.y},p2,contacts:[]},c={animation,camera,stage:v.map.stage};
   lane.beforeContacts(pair,c);const hit=lane.afterContacts(pair,c);({p1,p2}=hit);freeze=hit.freeze??freeze;
   contacts.push(...hit.contacts);if(path.at(-1)!==p1.frame)path.push(p1.frame);
  }
  const ev=lane.finish();events.push(...ev.events);show.consume(ev,{battle:{p1,p2},animation:t%2===1,worldRan:running});
  if(show.witness().fire?.finished)finishSeen=true;
  ctx.clearRect(0,0,800,600);drawTarget();ctx.save();ctx.translate(-350,0);show.draw(ctx,ev);ctx.restore();show.shine(ctx);
  if(ctx.getImageData(180,350,620,245).data.some((n,i)=>i%4===3&&n))paint++;
 }
 if(level===1)ok(!events.length&&!contacts.length&&!paint&&!tint&&p1.hp===1000,"Lv1 true no Obito call");
 else{
  ok(contacts.length===1&&contacts[0].sourceFrame===47&&contacts[0].hpAfter===900&&contacts[0].hurtVelocity.x===5&&contacts[0].hurtVelocity.y===5,"P2 actual reverse Type7 "+JSON.stringify(contacts));
  ok(events.filter(e=>e.type==="call").length===1&&events.some(e=>e.type==="retire"&&e.frame===75)&&events.some(e=>e.type==="move-target"&&e.frame===39&&e.direct===1)&&slowWalls===29&&slowPulses>=9&&pauseWalls>=29,"source original bisha/slow/retire");
  ok(paint>100&&tint>10&&blackPixels>0&&finishSeen&&!show.witness().fire&&[777,778,779,780,781,782,783,784,1].every(x=>path.includes(x))&&p1.active==="move","actual source P1 fire tint/recovery "+JSON.stringify(path));
  await new Promise(r=>setTimeout(r,70));const pick=choice<.5?15868:11635;
  ok([8992,13248,4706,6339,32000,51350,pick].every(n=>sounds.includes(n))&&show.witness().voiceDecision.id===(choice<.5?3:2),"authored fire and exact P1 voice "+JSON.stringify(sounds));
 }
 const res={mission:seventh,ids:m.map(r=>r.id),tracks:m[5].tracks,samples,events,contacts,path,paint,tint,blackPixels,finishSeen,slowWalls,slowPulses,pauseWalls,sounds,voiceDecision:show.witness().voiceDecision,hp:[p1.hp,p2.hp],qi:[p1.qi,p2.qi],fz:p2.fzqi};
 AudioBufferSourceNode.prototype.start=oldStart;host.dispose();show.dispose();v.dispose();loader.dispose();ok(!hostApi.createArcadeObitoHost({resources:v,receipts:m,clock}),"disposed original Obito receipt");
 return res;
}
