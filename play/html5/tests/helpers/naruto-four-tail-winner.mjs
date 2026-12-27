// Six genuine original resource receipts, component fixture only (normal game
// independently earns both 300-qi payments; this low-life fixture never claims a series).
export async function verifyFourTailWinner({load,grant,mission,state,ok,endCut=1}){
 const [player,strike,cam,ko,winner]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-normal-j-ko","stock-arcade-naruto-wankai-winner"].map(load));
 const entry=grant.p2.stageTwo,stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),reports=[];
 for(const facing of [1,-1]){
  const spawn={slot:"p1",x:1000,y,facing},fresh=()=>player.beginArcadeNarutoPlayer(mission,spawn,700),v=lane.beginTarget({x:1000+facing*35,y,facing:-facing,hp:endCut===3?75:25});
  let a=player.retainArcadeNarutoGauges(fresh(),mission,{qi:300,hp:511}),camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,v);
  const ctx={camera,mode:20,stage,resources:grant,receipts:state.completedReceipts,actionEnabled:true};
  for(const which of ["naruto-yw-move","naruto-sw-move"]){a=player.retainArcadeNarutoGauges(a,mission,{qi:300});for(let t=1;t<=620;t++){const r=player.stepArcadeNarutoPlayer(a,mission,v,t===1?{attack:true,jump:true}:{},{...ctx,tick:t,animation:t%2===0});ok(r&&!r.boundary,"authentic transformation");a=r.actor;if(a.active===which)break;}ok(a.active===which,"same form");}
  ok(a.actorSymbol===1858&&a.hp===511&&a.qi===0,"four-tail owned");let target=v,hit=null,damage=[];
  for(let t=1;t<220;t++){
   const animation=t%2===0,r=player.stepArcadeNarutoPlayer(a,mission,target,t===1||endCut===3&&a.frame<173?{attack:true}:{},{...ctx,tick:t,animation});ok(r&&!r.boundary,"four-tail original first J");a=player.captureArcadeNarutoRender(r.actor,mission);target=lane.advance(target,a,{action:"idle",left:false,right:false},{...ctx,tick:t,animation});
   if(animation&&(hit=lane.sample(a,target,{animation,opposingPair:true}))){damage.push([hit.frame,hit.power,hit.hpAfter]);if(hit.hpAfter===0)break;target=lane.beginHurt(hit,target);ok(target,"true prior hit");}
  }
  ok(hit?.hpAfter===0&&(endCut===3?hit.frame>=174&&hit.frame<=176&&hit.hitVO.power===50:hit.frame>=132&&hit.frame<=135&&hit.hitVO.power===25),"signed fourth form contact");
  const args={mission,entry,resources:grant,receipts:state.completedReceipts,hit,attacker:a,victim:target,autoEndRoundAble:true,endLocked:false,isTimerOver:false};
  ok(!ko.beginArcadeBleachGroundKo({...args,hit:{...hit}})&&!ko.beginArcadeBleachGroundKo({...args,attacker:{...a}}),"forged fourth-form KO rejected");
  const death=ko.beginArcadeBleachGroundKo(args);ok(death&&!ko.beginArcadeBleachGroundKo(args),"terminal signed only once");
  const calls=[],adapter=winner.withNarutoFormWinner({pose:{createStockWinnerPose(){throw Error("base winner fallback");},advanceStockWinnerPose(){throw Error("base clock fallback");}}},()=>a,mission,x=>calls.push(x));
  let pose=adapter.pose.createStockWinnerPose("naruto",1);ok(pose.frame===1116,"fourth original winner");const children=new Set();
  for(let i=0;i<50;i++){pose=adapter.pose.advanceStockWinnerPose(pose,true);if(pose.frame===1138)children.add(pose.child);}
  ok(pose.actorSymbol===1858&&pose.frame===1138&&children.size===22&&calls.length===0,"winner root stops, child loops, no authored cue");
  const next=player.retainArcadeNarutoGauges(fresh(),mission,{hp:700,qi:0},a);ok(next.actorSymbol===1858&&next.id==="naruto"&&next.frame===1&&next.heavy===5&&next.hp===700&&player.isArcadeNarutoPlayer(next,mission),"next retains form");
  reports.push({facing,source:hit.frame,damage:hit.hitVO.power,chain:damage,terminal:true,win:pose.frame,children:children.size,sounds:calls.length,next:next.actorSymbol});
 }
 return reports;
}
