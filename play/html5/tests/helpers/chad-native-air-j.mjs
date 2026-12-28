export async function verifyChadNativeAirJ({load,grant,mission,state,ok}){
 const [player,strike,cam,ai]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-arcade-candidate-ai"].map(load)),stage=grant.map.stage,y=stage.playerBottom,reports=[];
 for(const facing of [1,-1]){
  const lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),pos={slot:"p1",x:1000,y,facing},warmTarget=lane.beginTarget({x:1000+facing*230,y,facing:-facing,hp:1000});
  let a=player.retainArcadeNarutoGauges(player.beginArcadeNarutoPlayer(mission,pos,1000),mission,{qi:300}),camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,warmTarget),ctx={camera,stage,mode:20,resources:grant,receipts:state.completedReceipts,actionEnabled:true,catch1Buffered:false,catch2Buffered:false};
  for(const which of ["naruto-yw-move","naruto-sw-move"]){a=player.retainArcadeNarutoGauges(a,mission,{qi:300});for(let t=1;t<=620;t++){const r=player.stepArcadeNarutoPlayer(a,mission,warmTarget,t===1?{attack:true,jump:true}:{},{...ctx,tick:t,animation:t%2===0});ok(r&&!r.boundary,"owned form");a=r.actor;if(a.active===which)break;}ok(a.active===which,"same form");}
  const warm=a,trace=[];let proof=null;
  for(let gap=40;gap<=120&&!proof;gap+=5)for(const delay of [0,4,8,12,16,20,24]){if(proof)break;
   a=warm;let b=lane.beginTarget({x:a.x+facing*gap,y,facing:-facing,hp:1000}),moveFrame=60,second=false,regrant=-1,hit=null,draws=[],frames=new Set(),minY=y,bMin=y,recovered=false,land=false,airReturn=false,started=0;
   for(let t=1;t<500;t++){
    const animation=t%2===0,j=a.move?.jumpState;let input=t===1?{jump:true}:{};
    if(!second&&j?.inAir&&j.jumpGranted&&j.jumpTimes===1){if(regrant<0)regrant=t;if(t-regrant>=delay){input={jump:true};second=true;}}
    const r=player.stepArcadeNarutoPlayer(a,mission,b,input,{...ctx,tick:t,animation});ok(r&&!r.boundary,"source target "+r?.boundary);a=player.captureArcadeNarutoRender(r.actor,mission);
    let command={action:"idle",left:false,right:false};
    if(b.active!=="native-air-j"&&!hit){command=ai.sampleArcadeBleachFirstNeutral({mission,map:grant.map,level:1,cpu:b,target:a,moveFrame,otherTargets:0,defenseWasHeld:false,rng:()=>b.y-a.y>50?.15:b.active==="native-jump"&&b.y<a.y&&a.inAir?.0499:.95});if(!command)break;moveFrame=command.nextMoveFrame;if(command.action==="attackAIR"){draws.push([t,b.y,a.y,command.draws.find(d=>d.key==="attack"),command.inRange.attackAIR]);started++;}if(!["jump","jump-motion","idle","walk","attackAIR"].includes(command.action))break;}
    const before=b;b=lane.advance(b,a,command,{...ctx,tick:t,animation});if(!b)break;b=lane.capture(b);
    if(b.active==="native-air-j"){frames.add(b.frame);if(!hit&&animation){const h=player.receiveArcadeChadAirJ(a,mission,grant.p2.stageTwo,b,{animation:true});if(h?.boundary)break;if(h?.actor){ok(!player.receiveArcadeChadAirJ(a,mission,grant.p2.stageTwo,{...b},{animation:true}),"cloned source rejected");hit=h.hit;ok(h.actor.hp===930&&h.actor.qi===5.6000000000000005&&h.actor.vecY===3&&h.actor.frame===940&&h.actor.formHurtHold===27,"original positive-air hurt");a=h.actor;ok(!lane.chadAirContact(b,{...h.hit}),"forged hit rejected");const old=b;b=lane.chadAirContact(b,h.hit);ok(!lane.chadAirContact(old,h.hit),"receipt cannot be replayed");ok(b?.nativeAirHit&&b.qi===16.9,"70×.17+5 original qi");}}}
    if(hit){minY=Math.min(minY,a.y);bMin=Math.min(bMin,b.y);recovered||=a.active==="naruto-sw-jump"&&a.inAir;land||=a.move?.evidence?.event==="land";airReturn||=before.active==="native-air-j"&&b.active==="native-jump";if(a.active==="naruto-sw-move"&&b.active==="move"&&b.frame===1){proof={gap,delay,draws,hit,minY,bMin,recovered,land,airReturn,frames:[...frames],end:[a.hp,a.qi,a.y,b.hp,b.qi,b.y]};break;}}
    else if(t>120&&a.active==="naruto-sw-move"&&b.active==="move")break;
   }
   if(started||hit)trace.push({gap,delay,started,draws,hit,frames:[...frames],recovered,land,airReturn});
  }
  ok(proof&&proof.airReturn&&!proof.recovered&&!proof.land&&proof.hit.victimYBefore<y-120&&proof.end[2]===y&&proof.end[5]===y,"true native aerial counter "+JSON.stringify(trace.slice(0,12)));reports.push({facing,...proof});
 }
 return reports;
}
