// Component proof through four genuine signed round exits. Real fifth
// LoadingState receipts; fixed positions for an isolated P2 assist trial.
export async function trialVillageItachiAssist({fourth,claim,loads,load,canvas,ctx,level=6,bad="",sixthLevel=0,sixthBad="",sixthRoll=.5,seventhLevel=0,seventhBad="",seventhRoll=.5}){
 const F=Object.freeze,ok=(v,m)=>{if(!v)throw Error(m);};
 const [wl,wf,ex,local,strikes,koLogic,rr,koApi,fxApi,cardApi,flow,pose,settle,guard,hostApi,presentation,source,fighter]=await Promise.all([
  "stock-arcade-winner-loading","stock-arcade-winner-flow","stock-loading-fighter-executor","local-duel-state","stock-arcade-candidate-strike",
  "stock-normal-j-ko","stock-rematch-time-result-runtime","local-duel-ko-runtime","original-ground-ko-fx","original-ground-ko-art",
  "local-duel-result-flow","stock-winner-pose","stock-settlement-stage","stock-guard","stock-arcade-itachi-assist-host",
  "stock-arcade-itachi-assist-presentation","original-stock-itachi-assist","original-stock-itachi"].map(load));
 const {resources,receipts}=claim,entry=resources.p2.stageTwo,map=resources.map,id=entry.id,y=map.stage.playerBottom;
 const actor=(id,pos)=>({id,actorSymbol:({ichigo:642,karin:425,sasuke_xz:602,juggo:505})[id],heavy:id==="juggo"?5:3,...pos,y,
  hp:1000,hpMax:1000,qi:7,energy:87,grounded:true,alive:true,pose:"idle",frame:1,actionState:0,vecX:0,vecY:0,child:3,cachedBodyFrame:1,hitGap:0,
  isTouchSide:false,isTouchBottom:true,inAir:false,platformContact:null,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0});
 const [fx,cardArt]=await Promise.all([fxApi.loadOriginalGroundKoFx(),cardApi.loadOriginalGroundKoArt()]);
 const ko=koApi.createLocalKoRuntime({fx,cardArt,audio:{play:()=>{}},candidateEntry:entry,playCandidateBuffer:()=>{}});
 const result=rr.createStockRematchTimeResult({mode:20,mission:fourth,resources,receipts,candidateEntry:entry,arcadeActors:actor,playCandidateBuffer:()=>{},ko,
  ending:{core:flow,play:()=>{},paint:()=>null},victory:{pose,camera:settle,play:()=>{}},transition:{core:settle,paint:()=>{}},roundUi:{play:()=>{},paint:()=>null},paintWinMarks:m=>m});
 ok(result,"signed waterfall round owner");
 let battle={...local.createLocalDuel({mode:20,stage:map.stage,candidateEntry:entry,createActor:actor}),arcadeMission:fourth},receipt=null,score=fourth.score;
 for(let round=1;round<=2;round++){
  for(let t=0;round===2&&t<250&&!result.read().nextRound?.actionEnabled;t++){
   const w={animation:t%2===1};result.beforeWorld(w,battle);battle=result.afterWorld(battle,w,true,battle);
  }
  ok(round===1||result.read().nextRound?.actionEnabled,"fourth Round2 original intro");
  for(let n=1;n<=25;n++){
   const a={...battle.p1,x:465,y,facing:1},v={...battle.p2,x:486,y,facing:-1};
   const strike=strikes.openArcadeForestStrike({mission:fourth,entry,resources,receipts,seat:1,attacker:a,input:{attack:true},enabled:true,preempted:false});
   ok(strike,"real waterfall J");let hit;
   for(let i=0;i<30&&!hit;i++){strike.step({animationTick:i%2===1,worldRan:true});hit=strike.contact(v,{hitEnabled:true,simultaneous:false,earlierContact:false});}
   ok(hit&&hit.hpBefore===1000-(n-1)*40&&hit.hpAfter===1000-n*40,"waterfall signed hit ledger");
   score+=32;
   if(n<25){ok(strikes.claimArcadeCandidateHit(hit,fourth,entry,v),"consume true fourth hit");battle={...battle,p2:{...v,hp:hit.hpAfter}};continue;}
   const death=koLogic.beginArcadeCandidateGroundKo({mission:fourth,entry,resources,receipts,hit,victim:v,attacker:a,autoEndRoundAble:true,endLocked:false,isTimerOver:false,allowLoseHPBefore:true});
   ok(death,"true fourth lethal");score+=16000;
   const before=battle;battle={...battle,p1:a,p2:{...v,hp:0,alive:false,pose:"ko-hurt",actionState:21,frame:death.frame,phase:death.phase,vecX:death.hurtVelocity.x},ko:death,phase:"ko-result"};
   const w={animation:true};result.beforeWorld(w,before);battle=result.afterWorld(battle,w,true,before);
  }
  ok(ko.witness().uiPhase==="delay","real fourth delay");await new Promise(r=>setTimeout(r,525));
  for(let t=0;t<1500;t++){
   const prior=battle,w={animation:t%2===1};result.beforeWorld(w,battle);battle=result.afterWorld(battle,w,true,prior);
   receipt=result.claimArcadeSeries();if(receipt||round===1&&battle.clock.snapshot().round===2)break;
  }
 }
 ok(rr.isStockArcadeSeriesExit(receipt,fourth)&&receipt.winner===1&&receipt.p1Wins===2,"true fourth 2:0");
 const winner=wf.createArcadeWinnerFlow({mission:fourth,receipt,score,quotes:["test"],random:()=>.5,readConfig:()=>({aiLevel:level,keyMode:fourth.keyMode})});
 ok(winner,"fourth winner");for(let i=0;i<91;i++)winner.tick();winner.goNext();while(winner.read().phase==="transition")winner.tick();
 const fifth=winner.read().next;
 ok(wf.isStockArcadeWinnerFifthStage(fifth)&&fifth.index===4&&fifth.map==="yuzhibocun"&&fifth.p2.fighter==="itachi"&&fifth.p2.assister==="itachi"&&fifth.attackRate===1&&fifth.hpRate===1,"true fifth original single mission");
 winner.dispose();
 if(bad)await globalThis.blockFifthAsset();
 let ms=0;const loader=wl.createArcadeWinnerLoading({mission:fifth,catalog:loads,now:()=>ms});ok(loader,"fifth signed loading");
 for(let i=0;i<1100&&!["ready-boundary","failed"].includes(loader.read().state.phase)&&!loader.read().boundary;i++){ms+=100;loader.tick();await new Promise(r=>setTimeout(r,8));}
 const q=loader.takeReady();
 if(bad){const state=loader.read().state;ok(!q&&state.phase==="failed"&&state.completed===({fighter:1,actor:3,magic:3,fly:3,map:4,bgm:5})[bad],"fifth rejection "+bad+" "+JSON.stringify(loader.read()));loader.dispose();return {failed:bad,completed:state.completed};}
 ok(q,"true fifth exact six resources "+JSON.stringify(loader.read().boundary));const v=q.resources,m=q.receipts;
 if(sixthLevel){const done=await globalThis.trialHotSpringsTsunate({fifth,claim:q,loads,load,canvas,ctx,level:sixthLevel,bad:sixthBad,roll:sixthRoll,seventhLevel,seventhBad,seventhRoll});v.dispose();loader.dispose();return done;}
 ok(m.map(r=>r.id).join()==="ichigo,itachi,kon,itachi,yuzhibocun,"&&m[1]!==m[3]&&fighter.isOriginalItachiMotion(v.p2.stageTwo.movement)&&
  source.isOriginalItachiAssist(v.enemyItachi.actor)&&!source.isOriginalItachiAssist(v.p2.stageTwo.movement)&&!fighter.isOriginalItachiMotion(v.enemyItachi.actor)&&
  v.bgm[1].id==="itachi"&&v.bgm[1].url==="assets/bgm/sasuke.mp3"&&v.bgm[1].rate===.7&&v.bgm[2].url==="assets/bgm/village.mp3"&&v.bgm[2].rate===1,"same identifier different signed SWFs");
 ok(!loader.takeReady()&&ex.ownsStockBattleLoadingReceipts(v,m)&&!hostApi.createArcadeItachiAssistHost({resources:{...v},receipts:m}),"one fifth owner");
 const host=hostApi.createArcadeItachiAssistHost({resources:v,receipts:m}),show=presentation.createArcadeItachiAssistPresentation(v.enemyItachi,{groundU:v.p1.arcadeGroundU});
 ok(host&&show,"fifth signed host and presentation");
 const sounds=[],oldStart=AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer)sounds.push(this.buffer.length);return oldStart.apply(this,a);};
 canvas.addEventListener("pointerdown",show.unlock,{once:true});await globalThis.unlockWaterfallAudio();
 const seat=(slot,id,x,facing)=>({slot,id,x,y:v.map.stage.playerBottom,facing,renderX:x,renderY:v.map.stage.playerBottom,grounded:true,alive:true,isFighter:true,isAlive:true,
  inAir:false,isTouchBottom:true,platformContact:null,hp:1000,hpMax:1000,qi:7,fzqi:100,energy:100,frame:1,cachedBodyFrame:1,
  actionLabel:"站立",actionState:0,active:"move",pose:"idle",canBeHit:true,isAllowBeHit:true,hitGap:0,vecX:0,vecY:0,vec2X:0,vec2Y:0,
  dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:4,isApplyG:true,currentHurtDamage:0});
 let p1=seat("p1","ichigo",500,-1),p2=seat("p2","itachi",650,-1);
 // Defending sampled by the authentic AI path, then normal fighter released
 // before the first attack marker. No injected hit or invulnerability change.
 const defended={...p1,actionState:20,active:"guard",pose:"guard",frame:754,cachedBodyFrame:754,guardProfile:guard.ICHIGO_GUARD_PROFILE,defenseActive:true};
 const samples=[host.sample(p1,0),host.sample(defended,.05),host.sample(defended,.0499)];
 ok(!samples[0].assist&&!samples[1].assist&&samples[2].assist===(level===6),"fifth original updateAssist");
 let freeze=0,events=[],contacts=[],path=[],paint=0,flyPaint=0,wallPause=0;
 const clock=(await load("battle-clock")).createBattleClock({fightTime:-1}),camera={zoom:1,targetRect:{x:0,y:0,width:800,height:600}};
 for(let t=0;t<530;t++){
  const lane=host.beginWall({controlsEnabled:true,effectAnimation:t%2===1});
  const running=!lane.pauseWorld&&Math.max(0,freeze-1)===0;
  if(lane.pauseWorld)wallPause++;
  if(freeze>0&&!lane.pauseWorld)freeze--;
  let animation=false;
  if(running){
   animation=clock.tick({p1Hp:p1.hp,p2Hp:p2.hp}).animation;
   p2=lane.afterOwner(lane.beforeOwner(p2),animation);
   if(p1.active==="itachi-assist-hurt"||p1.active==="zhao3-fly")p1=hostApi.stepItachiAssistVictim(p1,{camera,stage:v.map.stage,animation});
   if((p1.itachiAssistResume||p1.zhao3HurtResume)&&animation)p1={...p1,itachiAssistResume:false,zhao3HurtResume:false,canBeHit:true,isAllowBeHit:true,cachedBodyFrame:p1.frame};
   const pair={p1:{...p1,renderX:p1.x,renderY:p1.y},p2,contacts:[]},c={animation,camera,stage:v.map.stage};
   lane.beforeContacts(pair,c);const hit=lane.afterContacts(pair,c);({p1,p2}=hit);freeze=hit.freeze??freeze;
   contacts.push(...hit.contacts);if(path.at(-1)!==p1.frame)path.push(p1.frame);
  }
  const ev=lane.finish();events.push(...ev.events);show.consume(ev);show.advanceVictim(p1,{animation:t%2===1,worldRan:running});
  ctx.clearRect(0,0,800,600);show.draw(ctx,ev);show.drawShines(ctx,ev);if(show.drawVictim(ctx,p1))flyPaint++;
  if(ctx.getImageData(300,350,490,245).data.some((n,i)=>i%4===3&&n))paint++;
 }
 if(level===1)ok(!events.length&&!contacts.length&&!paint&&p1.hp===1000,"level1 true zero assist");
 else{
  ok(JSON.stringify(contacts.map(h=>[h.sourceFrame,h.hpBefore,h.hpAfter]))===JSON.stringify([[48,1000,1000],[128,1000,980],[144,980,960],[160,960,940],[176,940,900]]),"fifth source five-hit ledger "+JSON.stringify(contacts));
  ok(events.filter(e=>e.type==="call").length===1&&events.some(e=>e.type==="retire"&&e.frame===198)&&events.some(e=>e.type==="just-hit"&&e.next===92)&&wallPause>40,"cinematic call, low gauge no duplicate, original retirement");
  ok(paint>100&&flyPaint>0&&[790,795,805,814,823,1].every(x=>path.includes(x))&&p1.active==="move"&&p1.hp===900,"P1 #642 fly and recovery "+JSON.stringify(path));
  ok(Math.abs(p1.qi-15)<.001&&Math.abs(p2.qi-22)<.001,"assist owner versus victim qi");
  await new Promise(r=>setTimeout(r,70));ok([8992,13248,42624,4130,7423,16128,11635,26262,15296].every(n=>sounds.includes(n)),"authentic sound "+JSON.stringify(sounds));
 }
 const res={mission:fifth,ids:m.map(r=>r.id),tracks:m[5].tracks,samples,events,contacts,path,paint,flyPaint,sounds,wallPause,hp:p1.hp,qi:[p1.qi,p2.qi],fz:p2.fzqi};
 AudioBufferSourceNode.prototype.start=oldStart;host.dispose();show.dispose();v.dispose();loader.dispose();ok(!hostApi.createArcadeItachiAssistHost({resources:v,receipts:m}),"disposed receipt cannot respawn");
 return res;
}
