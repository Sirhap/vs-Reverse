// Sixth signed queue and CPU heal/strike component after actual signed fifth
// KO series. Reset fixed legal coordinates only; damage consumes real hits.
export async function trialHotSpringsTsunate({fifth,claim,loads,load,canvas,ctx,level=6,bad="",roll=.5,seventhLevel=0,seventhBad="",seventhRoll=.5}){
 const F=Object.freeze,ok=(v,m)=>{if(!v)throw Error(m);};
 const [wl,wf,ex,local,strikes,koLogic,rr,koApi,fxApi,cardApi,flow,pose,settle,guard,hostApi,presentation]=await Promise.all([
  "stock-arcade-winner-loading","stock-arcade-winner-flow","stock-loading-fighter-executor","local-duel-state","stock-arcade-candidate-strike",
  "stock-normal-j-ko","stock-rematch-time-result-runtime","local-duel-ko-runtime","original-ground-ko-fx","original-ground-ko-art",
  "local-duel-result-flow","stock-winner-pose","stock-settlement-stage","stock-guard","stock-arcade-tsunate-host","stock-arcade-tsunate-presentation"].map(load));
 const {resources,receipts}=claim,entry=resources.p2.stageTwo,map=resources.map,y=map.stage.playerBottom;
 const actor=(id,pos)=>({id,actorSymbol:id==="ichigo"?642:566,heavy:id==="ichigo"?3:4,...pos,y,
  hp:1000,hpMax:1000,qi:7,energy:87,grounded:true,alive:true,pose:"idle",frame:1,actionState:0,vecX:0,vecY:0,child:3,cachedBodyFrame:1,hitGap:0,
  isTouchSide:false,isTouchBottom:true,inAir:false,platformContact:null,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0});
 const [fx,cardArt]=await Promise.all([fxApi.loadOriginalGroundKoFx(),cardApi.loadOriginalGroundKoArt()]);
 const ko=koApi.createLocalKoRuntime({fx,cardArt,audio:{play:()=>{}},candidateEntry:entry,playCandidateBuffer:()=>{}});
 const result=rr.createStockRematchTimeResult({mode:20,mission:fifth,resources,receipts,candidateEntry:entry,arcadeActors:actor,playCandidateBuffer:()=>{},ko,
  ending:{core:flow,play:()=>{},paint:()=>null},victory:{pose,camera:settle,play:()=>{}},transition:{core:settle,paint:()=>{}},roundUi:{play:()=>{},paint:()=>null},paintWinMarks:m=>m});
 ok(result,"signed fifth round owner");
 let battle={...local.createLocalDuel({mode:20,stage:map.stage,candidateEntry:entry,createActor:actor}),arcadeMission:fifth},receipt=null,score=fifth.score;
 for(let round=1;round<=2;round++){
  for(let t=0;round===2&&t<250&&!result.read().nextRound?.actionEnabled;t++){
   const w={animation:t%2===1};result.beforeWorld(w,battle);battle=result.afterWorld(battle,w,true,battle);
  }
  ok(round===1||result.read().nextRound?.actionEnabled,"fifth Round2 original intro");
  for(let n=1;n<=25;n++){
   const a={...battle.p1,x:465,y,facing:1},v={...battle.p2,x:486,y,facing:-1};
   const strike=strikes.openArcadeForestStrike({mission:fifth,entry,resources,receipts,seat:1,attacker:a,input:{attack:true},enabled:true,preempted:false});
   ok(strike,"real fifth J");let hit;
   for(let i=0;i<30&&!hit;i++){strike.step({animationTick:i%2===1,worldRan:true});hit=strike.contact(v,{hitEnabled:true,simultaneous:false,earlierContact:false});}
   ok(hit&&hit.hpBefore===1000-(n-1)*40&&hit.hpAfter===1000-n*40,"fifth signed hit ledger");
   score+=32;
   if(n<25){ok(strikes.claimArcadeCandidateHit(hit,fifth,entry,v),"consume true fifth hit");battle={...battle,p2:{...v,hp:hit.hpAfter}};continue;}
   const death=koLogic.beginArcadeCandidateGroundKo({mission:fifth,entry,resources,receipts,hit,victim:v,attacker:a,autoEndRoundAble:true,endLocked:false,isTimerOver:false,allowLoseHPBefore:true});
   ok(death,"true fifth lethal");score+=16000;
   const before=battle;battle={...battle,p1:a,p2:{...v,hp:0,alive:false,pose:"ko-hurt",actionState:21,frame:death.frame,phase:death.phase,vecX:death.hurtVelocity.x},ko:death,phase:"ko-result"};
   const w={animation:true};result.beforeWorld(w,before);battle=result.afterWorld(battle,w,true,before);
  }
  ok(ko.witness().uiPhase==="delay","real fifth delay");await new Promise(r=>setTimeout(r,525));
  for(let t=0;t<1500;t++){
   const prior=battle,w={animation:t%2===1};result.beforeWorld(w,battle);battle=result.afterWorld(battle,w,true,prior);
   receipt=result.claimArcadeSeries();if(receipt||round===1&&battle.clock.snapshot().round===2)break;
  }
 }
 ok(rr.isStockArcadeSeriesExit(receipt,fifth)&&receipt.winner===1&&receipt.p1Wins===2,"true fifth 2:0");
 const winner=wf.createArcadeWinnerFlow({mission:fifth,receipt,score,quotes:["test"],random:()=>roll,readConfig:()=>({aiLevel:level,keyMode:fifth.keyMode})});
 ok(winner,"true fifth Winner");for(let i=0;i<91;i++)winner.tick();winner.goNext();while(winner.read().phase==="transition")winner.tick();
 const sixth=winner.read().next,id=sixth.p2.fighter;
 ok(wf.isStockArcadeWinnerSixthStage(sixth)&&sixth.index===5&&sixth.map==="wenquan"&&sixth.p2.assister==="tsunate"&&sixth.attackRate===1&&sixth.hpRate===1,"true sixth original single mission");
 winner.dispose();
 if(bad)await globalThis.blockSixthAsset();
 let ms=0;const loader=wl.createArcadeWinnerLoading({mission:sixth,catalog:loads,now:()=>ms});ok(loader,"sixth signed loading");
 for(let i=0;i<1100&&!["ready-boundary","failed"].includes(loader.read().state.phase)&&!loader.read().boundary;i++){ms+=100;loader.tick();await new Promise(r=>setTimeout(r,8));}
 const q=loader.takeReady();
 if(bad){const state=loader.read().state;ok(!q&&state.phase==="failed"&&state.completed===({fighter:1,actor:3,fly:3,map:4,bgm:5})[bad],"sixth rejection "+bad+" "+JSON.stringify(loader.read()));loader.dispose();return {failed:bad,completed:state.completed};}
 ok(q,"true sixth exact six resources "+JSON.stringify(loader.read().boundary));const v=q.resources,m=q.receipts,e=v.p2.stageTwo;
 if(seventhLevel){const done=await globalThis.trialWaterShadowObito({sixth,claim:q,loads,load,canvas,ctx,level:seventhLevel,bad:seventhBad,roll:seventhRoll});v.dispose();loader.dispose();return done;}
 ok(m.map(x=>x.id).join()===`ichigo,${id},kon,tsunate,wenquan,`&&v.bgm[1].id===id&&v.bgm[1].url===(id==="naruto_xianren"?"assets/bgm/minren.mp3":"assets/bgm/naruto.mp3")&&
  v.bgm[1].rate===(id==="naruto_xianren"?1:.7)&&v.bgm[2].url==="assets/bgm/water.mp3"&&v.map.scene==="wenquan","sixth exact lineup");
 ok(ex.ownsStockBattleLoadingReceipts(v,m)&&!loader.takeReady()&&!hostApi.createArcadeTsunateHost({resources:{...v},receipts:m}),"one sixth owner");
 if(globalThis.verifyHotSpringsContinue){try{return await globalThis.verifyHotSpringsContinue({resources:v,receipts:m,load,canvas,ctx,catalog:loads});}finally{v.dispose();loader.dispose();}}
 const host=hostApi.createArcadeTsunateHost({resources:v,receipts:m}),show=presentation.createArcadeTsunatePresentation(v.enemyTsunate,{groundU:v.p1.arcadeGroundU});
 ok(host&&show,"sixth signed host/presentation");
 const sounds=[],oldStart=AudioBufferSourceNode.prototype.start;
 AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer)sounds.push(this.buffer.length);return oldStart.apply(this,a);};
 canvas.addEventListener("pointerdown",show.unlock,{once:true});await globalThis.unlockWaterfallAudio();
 const profiles=(await load("stock-walk")).STOCK_WALK_PROFILES;
 const seat=(slot,id,x,facing)=>({slot,id,actorSymbol:profiles[id].sprite,child:3,x,y:v.map.stage.playerBottom,facing,renderX:x,renderY:v.map.stage.playerBottom,grounded:true,alive:true,isFighter:true,isAlive:true,
  inAir:false,isTouchBottom:true,isTouchSide:false,platformContact:null,hp:1000,hpMax:1000,qi:7,fzqi:100,energy:100,frame:1,cachedBodyFrame:1,
  actionLabel:"站立",actionState:0,active:"move",pose:"idle",canBeHit:true,isAllowBeHit:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,
  hitGap:0,vecX:0,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:4,isApplyG:true,currentHurtDamage:0});
 let p1=seat("p1","ichigo",610,1),p2=seat("p2",id,650,-1);
 const strike=strikes.openArcadeForestStrike({mission:sixth,entry:e,resources:v,receipts:m,seat:1,attacker:p1,input:{attack:true},enabled:true,preempted:false});
 ok(strike,"original P1 neutral J starts");let wound;
 for(let i=0;i<30&&!wound;i++){strike.step({animationTick:i%2===1,worldRan:true});wound=strike.contact(p2,{hitEnabled:true,simultaneous:false,earlierContact:false});}
 ok(wound?.hpAfter===960&&strikes.claimArcadeCandidateHit(wound,sixth,e,p2),"genuine owner damage before assist");
 p2={...p2,hp:wound.hpAfter};p1={...p1,x:500,renderX:500,facing:1};
 const defended={...p1,actionState:20,active:"guard",pose:"guard",frame:754,cachedBodyFrame:754,guardProfile:guard.ICHIGO_GUARD_PROFILE,defenseActive:true};
 const samples=[host.sample(p1,0),host.sample(defended,.05),host.sample(defended,.0499)];
 ok(!samples[0].assist&&!samples[1].assist&&samples[2].assist===(level===6),"source sixth updateAssist");
 let freeze=0,events=[],contacts=[],path=[],paint=0,flyPaint=0;
 const clock=(await load("battle-clock")).createBattleClock({fightTime:-1}),camera={zoom:1,targetRect:{x:0,y:0,width:800,height:600}};
 for(let t=0;t<430;t++){
  const lane=host.beginWall({controlsEnabled:true,effectAnimation:t%2===1});
  const running=Math.max(0,freeze-1)===0;if(freeze>0)freeze--;let animation=false;
  if(running){
   animation=clock.tick({p1Hp:p1.hp,p2Hp:p2.hp}).animation;
   p2=lane.afterOwner(lane.beforeOwner(p2),animation);
   if(p1.active==="zhao3-fly")p1=hostApi.stepTsunateAssistVictim(p1,{camera,stage:v.map.stage,animation});
   if(p1.zhao3HurtResume&&animation)p1={...p1,zhao3HurtResume:false,canBeHit:true,isAllowBeHit:true,cachedBodyFrame:p1.frame};
   const pair={p1:{...p1,renderX:p1.x,renderY:p1.y},p2,contacts:[]},c={animation,camera,stage:v.map.stage};
   lane.beforeContacts(pair,c);pair.p2=lane.applyOwnerHeal(pair.p2);
   const hit=lane.afterContacts(pair,c);({p1,p2}=hit);freeze=hit.freeze??freeze;
   contacts.push(...hit.contacts);if(path.at(-1)!==p1.frame)path.push(p1.frame);
  }
  const ev=lane.finish();events.push(...ev.events);show.consume(ev);show.advanceVictim(p1,{animation:t%2===1,worldRan:running});
  ctx.clearRect(0,0,800,600);show.draw(ctx,ev);show.shine(ctx);if(show.drawVictim(ctx,p1))flyPaint++;
  if(ctx.getImageData(100,350,690,245).data.some((n,i)=>i%4===3&&n))paint++;
 }
 if(level===1)ok(!events.length&&!contacts.length&&!paint&&p1.hp===1000&&p2.hp===960,"Lv1 true no Tsunate call");
 else{
  const heals=events.filter(e=>e.type==="heal");
  ok(JSON.stringify(heals.map(e=>[e.frame,e.hpBefore,e.hpAfter]))===JSON.stringify([7,10,13,16,19,22,25,28].map((f,i)=>[f,960+i*5,965+i*5])),"actual P2 heal body ledger "+JSON.stringify(heals));
  ok(contacts.length===1&&contacts[0].sourceFrame===46&&contacts[0].hpAfter===950&&contacts[0].hurtVelocity.x===-15&&p2.hp===1000,"P2 actual reverse heavy strike "+JSON.stringify(contacts));
  ok(events.filter(e=>e.type==="call").length===1&&events.some(e=>e.type==="retire"&&e.frame===78)&&events.some(e=>e.type==="move-target"&&e.frame===39),"sixth FZ/teleport/retire");
  ok(paint>100&&flyPaint>0&&[790,795,805,814,823,1].every(x=>path.includes(x))&&p1.active==="move","P1 original #642 fly/recovery "+JSON.stringify(path));
  await new Promise(r=>setTimeout(r,70));ok([8992,10542,8064,3332,4130,11635,9216,26262,15296].every(n=>sounds.includes(n)),"original audio "+JSON.stringify(sounds));
 }
 const res={mission:sixth,ids:m.map(r=>r.id),tracks:m[5].tracks,wound,samples,events,contacts,path,paint,flyPaint,sounds,hp:[p1.hp,p2.hp],qi:[p1.qi,p2.qi],fz:p2.fzqi};
 AudioBufferSourceNode.prototype.start=oldStart;host.dispose();show.dispose();v.dispose();loader.dispose();ok(!hostApi.createArcadeTsunateHost({resources:v,receipts:m}),"disposed receipt cannot respawn");
 return res;
}
