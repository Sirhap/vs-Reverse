export async function verifyFourTailAirContact({load,grant,mission,state,ok}){
 const [player,strike,cam,J,U,rects]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-arcade-naruto-four-tail-air-j","stock-arcade-naruto-four-tail-air-u","stock-second-j"].map(load));
 const stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),reports=[];
 for(const facing of [1,-1]){
  const spawn={slot:"p1",x:1000,y,facing},target=lane.beginTarget({x:1000+facing*230,y,facing:-facing,hp:1000});
  let a=player.retainArcadeNarutoGauges(player.beginArcadeNarutoPlayer(mission,spawn,1000),mission,{qi:300}),camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,target),ctx={camera,mode:20,stage,resources:grant,receipts:state.completedReceipts,actionEnabled:true,catch1Buffered:false,catch2Buffered:false};
  for(const which of ["naruto-yw-move","naruto-sw-move"]){a=player.retainArcadeNarutoGauges(a,mission,{qi:300});for(let t=1;t<=620;t++){const r=player.stepArcadeNarutoPlayer(a,mission,target,t===1?{attack:true,jump:true}:{},{...ctx,tick:t,animation:t%2===0});ok(r&&!r.boundary,"owned form");a=r.actor;if(a.active===which)break;}ok(a.active===which,"same form");}
  const warm=a;for(const f of [872,877,887,896])ok(!grant.p2.stageTwo.reactions.bodyArea(f,1000,y,facing),"no invented heavy fly body");
  const trial=(kind,height)=>{
   let a=warm,v=lane.beginTarget({x:1000+facing*20,y,facing:-facing,hp:1000}),thrown=false,jumped=false,air=false,maxY=0,landed=false;const hits=[],near=[];let impact=null;
   for(let t=1;t<=350;t++){const animation=t%2===0;const k={};
    if(!thrown){if(t===1)k[facing===1?"right":"left"]=true;if(a.active==="naruto-sw-throw1")thrown=true;}
    if(thrown&&!jumped&&a.active==="naruto-sw-move"){k.jump=true;k[v.x>a.x?"right":"left"]=true;jumped=true;}
    if(jumped&&a.inAir&&a.active==="naruto-sw-jump"&&!air&&a.y<=y-height){k[kind==="air-j"?"attack":"skill"]=true;air=true;}
    if(jumped&&a.inAir&&v.x!==a.x)k[v.x>a.x?"right":"left"]=true;
    const r=player.stepArcadeNarutoPlayer(a,mission,v,k,{...ctx,tick:t,animation,catch1Buffered:t===1,downJTargetBody:lane.body(v)});if(!r||r.boundary)return {invalid:r?.boundary};
    a=player.captureArcadeNarutoRender(r.actor,mission);v=lane.advance(v,a,{action:"idle",left:false,right:false},{...ctx,tick:t,animation});
    if(v.inAir)maxY=Math.max(maxY,y-v.y);
    if(animation){const j=J.readFourTailAirJHit(a,mission)??U.readFourTailAirUHit(a,mission);if(j&&v.inAir&&v.canBeHit){const b=lane.body(v),rect=b&&rects.stockSecondJIntersection(j.rect,b);near.push([a.frame,a.x,a.y,v.active,v.x,v.y,!!rect,b,j.rect]);}
     const h=lane.sample(a,v,{animation,opposingPair:true});if(h){const next=lane.beginHurt(h,v);if(!next)return {invalid:"beginHurt",h};if(h.airborneVictim){ok(a.inAir&&v.inAir&&v.lastHurtId==="sh12"&&v.actionState===21&&h.victimYBefore===v.y&&v.gravity===next.gravity&&next.actionState===21&&next.vecY===(kind==="air-j"?6:5)&&next.vecX===3*facing&&next.hitGap===4&&!lane.beginHurt(h,v),"signed ordinary airborne impulse");impact={frame:h.frame,attackerY:a.y,targetY:v.y,rect:h.hitRect,raw:[next.vecX,next.vecY],gravity:next.gravity};}v=lane.retainGauges(next,{qi:next.qi+h.power*.08});a=player.retainArcadeNarutoGauges(a,mission,{qi:a.qi+h.power*.17});hits.push([h.hitVO.id,h.hpAfter]);}}
    if(impact&&!v.inAir)landed=true;
    if(air&&a.active==="naruto-sw-move"&&v.active==="move")break;
   }
   return {kind,hits,maxY,near,impact,landed,end:[a.frame,v.frame,a.y,v.y,v.hp],qi:a.qi,vqi:v.qi};
  };
  for(const kind of ["air-j","air-u"]){
   const r=trial(kind,kind==="air-j"?10:5);
   ok(r.impact?.frame===(kind==="air-j"?94:111)&&r.hits.map(h=>h[0]).join()==="sh1,sh12,"+(kind==="air-j"?"tk":"tz")&&r.end.join()==="1,1,554,554,"+(kind==="air-j"?910:870)&&r.landed&&Math.abs(r.qi-(kind==="air-j"?25.3:32.1))<1e-7&&Math.abs(r.vqi-(kind==="air-j"?7.2:10.4))<1e-7,"real thrown target airborne contact "+JSON.stringify(r));reports.push({facing,...r});
  }
 }return reports;
}
