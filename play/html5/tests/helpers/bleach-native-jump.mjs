export async function verifyBleachNativeJump({load,grant,mission,state,ok}){
 const [player,strike,cam,ai,jump]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-arcade-candidate-ai","stock-jump"].map(load));
 const stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),reports=[];
 for(const facing of [1,-1]){
  let a=player.beginArcadeNarutoPlayer(mission,{slot:"p1",x:1000,y,facing},1000),b=lane.beginTarget({x:1000+facing*230,y,facing:-facing,hp:1000});
  const camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,b),ctx={camera,stage,mode:20,resources:grant,receipts:state.completedReceipts,actionEnabled:true},events=[],roots=new Set(),kids=new Set(),draws=[];let min=y,started=false,moveFrame=60;
  for(let t=1;t<500;t++){
   const animation=t%2===0,r=player.stepArcadeNarutoPlayer(a,mission,b,{jump:t===1},{...ctx,animation,tick:t});ok(r&&!r.boundary,"native P1 motion");a=r.actor;
   const params={mission,map:grant.map,level:1,cpu:b,target:a,moveFrame,otherTargets:0,defenseWasHeld:false,rng:()=>!started&&b.y-a.y>50?.15:.95};
   const command=ai.sampleArcadeBleachFirstNeutral(params);ok(command,"source AI");moveFrame=command.nextMoveFrame;
   if(command.action==="jump"){const draw=command.draws.find(x=>x.key==="jump");ok(draw.pass&&draw.threshold===2&&b.y-a.y>50,"real source height");draws.push(draw);started=true;}
   b=lane.advance(b,a,command,{animation,camera,tick:t});ok(b,"signed candidate jump");
   if(b.active==="native-jump"){roots.add(b.frame);kids.add(b.child);min=Math.min(min,b.y);ok(strike.isArcadeBleachNativeJump(b,mission)&&!strike.isArcadeBleachNativeJump({...b},mission),"authentic body state");
    if(b.cachedBodyFrame===b.frame)ok(!!lane.body(b),"original body");if(b.move?.evidence?.event)events.push([b.move.evidence.event,b.frame,b.vecY,b.nativeJump.jumpTimes]);
   }
   if(started&&b.active==="move"&&b.frame===1)break;
  }
  const F=jump.STOCK_JUMP_PROFILES[b.id].frames;ok(started&&events.length===2&&events[0].join()===["launch",F.launch,-15,1].join()&&events[1][0]==="land"&&[F.windup,F.launch,F.midair].every(x=>roots.has(x))&&(roots.has(F.land)||roots.has(F.land+1))&&kids.size>2&&min<y-90&&b.y===y&&b.frame===1&&b.hp===1000&&b.qi===0,"original jump/land "+JSON.stringify({events,roots:[...roots],min,b}));reports.push({facing,id:b.id,events,roots:[...roots],min,y,draws});
 }return reports;
}
