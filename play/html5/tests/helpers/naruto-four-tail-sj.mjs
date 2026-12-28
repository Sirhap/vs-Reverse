export async function verifyFourTailSJ({load,grant,mission,state,ok}){
 const [player,strike,cam,action]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-arcade-naruto-four-tail-sj"].map(load));
 const stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),reports=[];
 for(const facing of [1,-1]){
  const spawn={slot:"p1",x:1000,y,facing},target=lane.beginTarget({x:1000+facing*55,y,facing:-facing,hp:1000});
  let a=player.retainArcadeNarutoGauges(player.beginArcadeNarutoPlayer(mission,spawn,1000),mission,{qi:300}),camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,target),ctx={camera,mode:20,stage,resources:grant,receipts:state.completedReceipts,actionEnabled:true};
  for(const which of ["naruto-yw-move","naruto-sw-move"]){a=player.retainArcadeNarutoGauges(a,mission,{qi:300});for(let t=1;t<=620;t++){const r=player.stepArcadeNarutoPlayer(a,mission,target,t===1?{attack:true,jump:true}:{},{...ctx,tick:t,animation:t%2===0});ok(r&&!r.boundary,"owned form");a=r.actor;if(a.active===which)break;}ok(a.active===which,"same form");}
  const pack=grant.p1.narutoFourSJ,{createRukiaDownJClock}=await load("stock-rukia-down-j-clock");
  const clock=createRukiaDownJClock(),frames=new Set(),rows=[],hits=[],events=[];let vTarget=target;
  for(let t=1;t<180;t++){const timing=clock.step(t%2===0),r=player.stepArcadeNarutoPlayer(a,mission,vTarget,t===1?{down:true,attack:true}:{},{...ctx,...timing,tick:t});ok(r&&!r.boundary,"owned SJ host");
   a=player.captureArcadeNarutoRender(r.actor,mission);if(a.active==="naruto-sw-sj"){frames.add(a.frame);if(a.sjEvents.length){events.push([a.frame,...a.sjEvents]);if(a.sjEvents.includes("slowDown"))clock.trigger();}
    if(timing.animation)rows.push([a.frame,a.x,a.vecX,a.bodyAvailable,timing.slowLeft]);
    if(timing.animation){const h=action.readFourTailSJHit(a,pack,mission);if(h){ok(!action.readFourTailSJHit({...a},pack,mission),"copied host denied");const collision=lane.sample(a,vTarget,{animation:true,opposingPair:true});if(collision){vTarget=lane.beginHurt(collision,vTarget);ok(vTarget,"native fly");hits.push([h.frame,h.hitVO.power,vTarget.hp,vTarget.vecY]);}}}}
   if(hits.length)vTarget=lane.advance(vTarget,a,{action:"idle",left:false,right:false},{...ctx,...timing,tick:t});
   if(a.active==="naruto-sw-move"&&frames.size&&vTarget.active==="move")break;
  }
  ok(frames.size===35&&a.qi===10&&a.frame===1&&hits.length===1&&hits[0][2]===900&&hits[0][3]===-11&&events.map(v=>v[0]).join()==="312,324,325,333","complete source timing");
  const x=rows.find(r=>r[0]===324)[1];ok(Math.abs(x-(target.x-150*facing))<1e-7,"target snap");
  reports.push({facing,events,hits,rows,frame:a.frame,qi:a.qi,targetPose:vTarget.pose});
 }return reports;
}
