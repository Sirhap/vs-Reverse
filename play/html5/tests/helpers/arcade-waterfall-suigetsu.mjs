// Start from a real second-stage winner-produced third mission. Spend every HP
// decrement on a signed original strike through two actual Rooftop KO/round
// exits; fixed actor coordinates only, not a claimed normal fourth battle.
export async function trialWaterfallSuigetsu({next,loads,load,canvas,ctx,level=6,roll=.5,bad="",fifthLevel=0,fifthBad="",sixthLevel=0,sixthBad="",sixthRoll=.5,seventhLevel=0,seventhBad="",seventhRoll=.5}){
 const ok=(v,m)=>{if(!v)throw Error(m);},F=Object.freeze;
 const [wl,wf,ex,local,strikes,koLogic,rr,koApi,fxApi,cardApi,flow,pose,settle,guard,hostApi,voiceApi]=await Promise.all([
  "stock-arcade-winner-loading","stock-arcade-winner-flow","stock-loading-fighter-executor","local-duel-state","stock-arcade-candidate-strike",
  "stock-normal-j-ko","stock-rematch-time-result-runtime","local-duel-ko-runtime","original-ground-ko-fx","original-ground-ko-art",
  "local-duel-result-flow","stock-winner-pose","stock-settlement-stage","stock-guard","stock-arcade-suigetsu-host","original-stock-ichigo-hurt-voice"].map(load));
 async function ready(m){
   let ms=0;const loader=wl.createArcadeWinnerLoading({mission:m,catalog:loads,now:()=>ms});ok(loader,"real loading owner");
   for(let i=0;i<1100&&!["ready-boundary","failed"].includes(loader.read().state.phase)&&!loader.read().boundary;i++){
    ms+=100;loader.tick();await new Promise(r=>setTimeout(r,8));
   }
   return {loader,state:loader.read(),claim:loader.takeReady()};
 }
 const third=await ready(next),q=third.claim;ok(q,"signed rooftop third ready");
 const {resources,receipts}=q,entry=resources.p2.stageTwo,map=resources.map,floor=map.stage.floors.find(f=>f.y===115.5),id=entry.id;
 const actor=(id,pos)=>({id,actorSymbol:({ichigo:642,gaara:831,temari:505,killerbee:759})[id],heavy:3,...pos,hp:1000,hpMax:1000,
  qi:7,energy:87,grounded:true,alive:true,pose:"idle",frame:1,actionState:0,vecX:0,vecY:0,child:3,cachedBodyFrame:1,hitGap:0,
  isTouchSide:false,isTouchBottom:false,inAir:false,platformContact:floor,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0});
 const [fx,cardArt]=await Promise.all([fxApi.loadOriginalGroundKoFx(),cardApi.loadOriginalGroundKoArt()]);
 const ko=koApi.createLocalKoRuntime({fx,cardArt,audio:{play:()=>{}},candidateEntry:entry,playCandidateBuffer:()=>{}});
 const result=rr.createStockRematchTimeResult({mode:20,mission:next,resources,receipts,candidateEntry:entry,arcadeActors:actor,playCandidateBuffer:()=>{},ko,
   ending:{core:flow,play:()=>{},paint:()=>null},victory:{pose,camera:settle,play:()=>{}},transition:{core:settle,paint:()=>{}},roundUi:{play:()=>{},paint:()=>null},paintWinMarks:m=>m});
 ok(result,"signed third round owner");
 let battle={...local.createLocalDuel({mode:20,stage:map.stage,candidateEntry:entry,createActor:actor}),arcadeMission:next},receipt=null,score=next.score;
 for(let round=1;round<=2;round++){
  for(let t=0;round===2&&t<250&&!result.read().nextRound?.actionEnabled;t++){
   const w={animation:t%2===1};result.beforeWorld(w,battle);battle=result.afterWorld(battle,w,true,battle);
  }
  ok(round===1||result.read().nextRound?.actionEnabled,"third Round2 original intro");
  for(let n=1;n<=25;n++){
   const a={...battle.p1,x:465,y:floor.y,platformContact:floor,facing:1},v={...battle.p2,x:486,y:floor.y,platformContact:floor,facing:-1};
   const strike=strikes.openArcadeForestStrike({mission:next,entry,resources,receipts,seat:1,attacker:a,input:{attack:true},enabled:true,preempted:false});
   ok(strike,"real rooftop J");let hit;for(let i=0;i<30&&!hit;i++){strike.step({animationTick:i%2===1,worldRan:true});hit=strike.contact(v,{hitEnabled:true,simultaneous:false,earlierContact:false});}
   ok(hit&&hit.hpBefore===1000-(n-1)*40&&hit.hpAfter===1000-n*40,"third signed hit ledger");
   score+=32;
   if(n<25){ok(strikes.claimArcadeCandidateHit(hit,next,entry,v),"consume true third hit");battle={...battle,p2:{...v,hp:hit.hpAfter}};continue;}
   const death=koLogic.beginArcadeCandidateGroundKo({mission:next,entry,resources,receipts,hit,victim:v,attacker:a,autoEndRoundAble:true,endLocked:false,isTimerOver:false,allowLoseHPBefore:true});
   ok(death,"true third lethal");score+=16000;
   const before=battle;battle={...battle,p1:a,p2:{...v,hp:0,alive:false,pose:"ko-hurt",actionState:21,frame:death.frame,phase:death.phase,vecX:death.hurtVelocity.x},ko:death,phase:"ko-result"};
   const w={animation:true};result.beforeWorld(w,before);battle=result.afterWorld(battle,w,true,before);
  }
  ok(ko.witness().uiPhase==="delay","real third delay");await new Promise(r=>setTimeout(r,525));
  for(let t=0;t<1500;t++){
   const prior=battle,w={animation:t%2===1};result.beforeWorld(w,battle);battle=result.afterWorld(battle,w,true,prior);
   receipt=result.claimArcadeSeries();if(receipt||round===1&&battle.clock.snapshot().round===2)break;
  }
 }
 ok(rr.isStockArcadeSeriesExit(receipt,next)&&receipt.winner===1&&receipt.p1Wins===2,"true third 2:0");
 const winner=wf.createArcadeWinnerFlow({mission:next,receipt,score,quotes:["test"],random:()=>roll,readConfig:()=>({aiLevel:level,keyMode:next.keyMode})});
 ok(winner,"third winner flow");for(let i=0;i<91;i++)winner.tick();winner.goNext();while(winner.read().phase==="transition")winner.tick();
 const fourth=winner.read().next;ok(wf.isStockArcadeWinnerFourthStage(fourth)&&fourth.index===3&&fourth.map==="pubu"&&fourth.p2.assister==="suigetsu","actual fourth source mission");
 resources.dispose();third.loader.dispose();winner.dispose();
 if(bad)await globalThis.blockWaterfallAsset();
 const four=await ready(fourth),r=four.claim;
 if(bad){ok(!r&&four.state.state.phase==="failed"&&four.state.state.completed===({jump:0,actor:3,voice:3,map:4,bgm:5})[bad],"fourth rejection "+JSON.stringify(four.state.boundary));four.loader.dispose();return {failed:bad,completed:four.state.state.completed};}
 ok(r,"actual fourth six jobs "+JSON.stringify(four.state.boundary));const v=r.resources,ids=r.receipts.map(x=>x.id);
 if(fifthLevel){const done=await globalThis.trialVillageItachiAssist({fourth,claim:r,loads,load,canvas,ctx,level:fifthLevel,bad:fifthBad,sixthLevel,sixthBad,sixthRoll,seventhLevel,seventhBad,seventhRoll});r.resources.dispose();four.loader.dispose();return done;}
 ok(v.map.scene==="pubu"&&v.p2.stageTwo.id===fourth.p2.fighter&&v.p1.arcadeJumpFx&&v.enemySuigetsu.face("small")&&v.bgm[1].id===fourth.p2.fighter&&v.bgm[1].url==="assets/bgm/sasuke.mp3"&&v.bgm[1].rate===(fourth.p2.fighter==="sasuke_xz"?1:.8)&&v.bgm[2].url==="assets/bgm/pubu.mp3"&&v.bgm[2].rate===1,"four actual signed packs");
 ok(!four.loader.takeReady()&&ex.ownsStockBattleLoadingReceipts(v,r.receipts)&&!hostApi.createArcadeSuigetsuHost({resources:{...v},receipts:r.receipts,clock:{setAnimateFps(){}}}),"one fourth owner");
 if(globalThis.verifyWaterfallCpuCounter){try{return await globalThis.verifyWaterfallCpuCounter({resources:v,receipts:r.receipts,load,canvas,ctx});}finally{v.dispose();four.loader.dispose();}}
 const clock=(await load("battle-clock")).createBattleClock({fightTime:-1}),host=hostApi.createArcadeSuigetsuHost({resources:v,receipts:r.receipts,clock});
 ok(host,"fourth original host");const voicePick=fourth.p2.fighter==="juggo"?.2:.7;
 const show=hostApi.createArcadeSuigetsuPresentation(v.enemySuigetsu,{rng:(()=>{let i=0;return ()=>[.4,.2,voicePick,.3][i++%4];})()});
 ok(show&&voiceApi.isOriginalIchigoHurtVoice(v.enemySuigetsu.voice),"fourth source presentation");
 const sounds=[],oldStart=AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start=function(...args){if(this.buffer)sounds.push(this.buffer.length);return oldStart.apply(this,args);};
 canvas.addEventListener("pointerdown",show.unlock,{once:true});await globalThis.unlockWaterfallAudio();
 const seat=(slot,id,x,y,facing,platformContact=null)=>({slot,id,x,y,facing,renderX:x,renderY:y,grounded:true,alive:true,isFighter:true,isAlive:true,
  inAir:false,isTouchBottom:y===v.map.stage.playerBottom,platformContact,hp:1000,hpMax:1000,qi:7,fzqi:100,energy:100,frame:1,cachedBodyFrame:1,
  actionLabel:"站立",actionState:0,active:"move",pose:"idle",canBeHit:true,isAllowBeHit:true,hitGap:0,vecX:0,vecY:0});
 let p1={...seat("p1","ichigo",500,v.map.stage.playerBottom,1),active:"guard",pose:"guard",actionState:20,actionLabel:"防御",
  frame:754,cachedBodyFrame:754,guardProfile:guard.ICHIGO_GUARD_PROFILE,defenseActive:true,isDefensing:true,defending:true};
 let p2=seat("p2",fourth.p2.fighter,650,v.map.stage.playerBottom,-1);
 const samples=[host.sample({...p1,actionState:0},0),host.sample(p1,.05),host.sample(p1,.0499)];
 ok(!samples[0].assist&&!samples[1].assist&&samples[2].assist===(level===6),"fourth original updateAssist");
 let freeze=0,events=[],contacts=[],paint=0,minY=p1.y,slowWalls=0;
 for(let t=0;t<400;t++){
  const lane=host.beginWall({controlsEnabled:true,effectAnimation:t%2===1});
  if(lane.speedPlus===1/3)slowWalls++;
  const running=!lane.pauseWorld&&Math.max(0,freeze-1)===0;
  if(freeze>0&&!lane.pauseWorld)freeze--;
  let animation=false;
  if(running){
   animation=clock.tick({p1Hp:p1.hp,p2Hp:p2.hp}).animation;
   p2=lane.afterOwner(lane.beforeOwner(p2),animation);
   if(["suigetsu-hurt","suigetsu-fall","suigetsu-land"].includes(p1.active))p1=hostApi.stepSuigetsuVictim(p1,{camera:{zoom:1,targetRect:{x:0,y:0,width:800,height:600}},stage:v.map.stage,animation,speedPlus:lane.speedPlus});
   if(p1.suigetsuResume&&animation)p1={...p1,suigetsuResume:false,canBeHit:true,isAllowBeHit:true};
   const pair={p1:{...p1,renderX:p1.x,renderY:p1.y},p2,contacts:[]},c={animation,stage:v.map.stage};
   lane.beforeContacts(pair,c);const hit=lane.afterContacts(pair,c);({p1,p2}=hit);freeze=hit.freeze??freeze;
   contacts.push(...hit.contacts);minY=Math.min(minY,p1.y);
  }
  const ev=lane.finish();events.push(...ev.events);show.consume(ev,{animation:t%2===1,worldRan:running});
  ctx.clearRect(0,0,800,600);show.draw(ctx,ev);show.drawShines(ctx);if(ctx.getImageData(320,400,400,200).data.some((n,i)=>i%4===3&&n))paint++;
 }
 if(level===1)ok(!events.length&&!contacts.length,"fourth level1 no call");
 else{
  ok(events.some(e=>e.type==="move-to-target")&&events.some(e=>e.type==="retire"&&e.frame===75)&&slowWalls===29,"reverse root lifecycle/slow");
  ok(contacts.length===2&&contacts[0].target==="p1"&&contacts[0].hpAfter===980&&contacts[1].hpAfter===930&&contacts[1].hurtVelocity.y===-11,"original reverse double sword "+JSON.stringify(contacts));
  ok(minY<v.map.stage.playerBottom&&p1.active==="move"&&paint>0,"reverse victim recover/source paint");
 }
 await new Promise(r=>setTimeout(r,70));
 if(level===6){const voiceDecision=show.witness().voiceDecision;
  ok(voiceDecision?.gate===.2&&voiceDecision.choice===voicePick&&voiceDecision.id===(voicePick<.5?3:2),"fourth exact original Ichigo voice selection");
  ok([8992,13248,4130,7423,9024,voicePick<.5?15868:11635].every(n=>sounds.includes(n)),"actual source audio start "+JSON.stringify(sounds));
 }
 AudioBufferSourceNode.prototype.start=oldStart;
 // Independent original spawn fixture: P2 starts on the right platform,
 // target on the left. F35 preserves Y and subsequent source callbacks
 // fall after clearing the cached right floor; no bottom-floor fake.
 let elevated=null;
 host.dispose();show.dispose();
 if(level===6){
  const c2=(await load("battle-clock")).createBattleClock({fightTime:-1}),h2=hostApi.createArcadeSuigetsuHost({resources:v,receipts:r.receipts,clock:c2});
  const left=v.map.stage.floors.find(f=>f.y===478.75),right=v.map.stage.floors.find(f=>f.y===469.75);
  let leftActor={...seat("p1","ichigo",366.1,left.y,1,left),active:"guard",pose:"guard",actionState:20,actionLabel:"防御",frame:754,cachedBodyFrame:754,guardProfile:guard.ICHIGO_GUARD_PROFILE,defenseActive:true},
      rightActor=seat("p2",fourth.p2.fighter,637.1,right.y,-1,right),teleport=null,rootRows=[];
  h2.sample(leftActor,.0499);
  for(let t=0;t<170;t++){
   const lane=h2.beginWall({controlsEnabled:true,effectAnimation:t%2===1});
   if(!lane.pauseWorld){const anim=c2.tick({p1Hp:leftActor.hp,p2Hp:rightActor.hp}).animation;
    rightActor=lane.afterOwner(lane.beforeOwner(rightActor),anim);lane.beforeContacts({p1:leftActor,p2:rightActor},{animation:anim,stage:v.map.stage});}
   const ev=lane.finish();
   if(ev.events.some(e=>e.type==="move-to-target"))teleport=ev.events.find(e=>e.type==="move-to-target");
   if(ev.actor&&ev.actor.frame>=35)rootRows.push({frame:ev.actor.frame,x:ev.actor.x,y:ev.actor.y,inAir:ev.actor.inAir});
  }
  ok(teleport?.x===286.1&&teleport.y===469.75&&rootRows.some(a=>a.inAir&&a.y>470)&&rootRows.some(a=>a.y===v.map.stage.playerBottom),
     "original off-platform root gravity "+JSON.stringify(rootRows.slice(0,9)));
  elevated={teleport,maxY:Math.max(...rootRows.map(a=>a.y)),initial:rootRows.slice(0,3)};h2.dispose();
 }
 const out={ids,level,bgm:v.bgm.map(b=>[b.id,b.url,b.rate]),events:events.map(e=>[e.type,e.frame??null]),contacts,paint,slowWalls,minY,
  voice:v.enemySuigetsu.voice.order.map(id=>v.enemySuigetsu.voice.audio[id].length),samples,sounds,elevated};
 v.dispose();four.loader.dispose();return out;
}
