export async function verifyFourTailDownU({load,grant,mission,state,ok}){
 const [player,strike,cam,action]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-arcade-naruto-four-tail-down-u"].map(load));
 const stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),reports=[];
 for(const facing of [1,-1]){
  const spawn={slot:"p1",x:1000,y,facing},target=lane.beginTarget({x:1000+facing*55,y,facing:-facing,hp:1000});
  let a=player.retainArcadeNarutoGauges(player.beginArcadeNarutoPlayer(mission,spawn,1000),mission,{qi:300}),camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,target),ctx={camera,mode:20,stage,resources:grant,receipts:state.completedReceipts,actionEnabled:true};
  for(const which of ["naruto-yw-move","naruto-sw-move"]){a=player.retainArcadeNarutoGauges(a,mission,{qi:300});for(let t=1;t<=620;t++){const r=player.stepArcadeNarutoPlayer(a,mission,target,t===1?{attack:true,jump:true}:{},{...ctx,tick:t,animation:t%2===0});ok(r&&!r.boundary,"owned form");a=r.actor;if(a.active===which)break;}ok(a.active===which,"same form");}
  let v=target,hit=null;const frames=new Set(),steel=new Set(),cues=[];
  for(let t=1;t<100;t++){const animation=t%2===0,r=player.stepArcadeNarutoPlayer(a,mission,v,t===1?{down:true,skill:true}:{},{...ctx,tick:t,animation});ok(r&&!r.boundary&&Number.isFinite(r.actor.x)&&Number.isFinite(r.actor.y),"four-tail down U finite physics "+JSON.stringify({x:r?.actor?.x,y:r?.actor?.y,vec2X:a.vec2X,vec2Y:a.vec2Y,frame:r?.actor?.frame}));
   a=player.captureArcadeNarutoRender(r.actor,mission);if(a.active==="naruto-sw-down-u"){frames.add(a.frame);if(a.steel)steel.add(a.frame);if(a.formCue)cues.push(a.formCue);}if(animation&&!hit){hit=lane.sample(a,v,{animation,opposingPair:true});if(hit){v=lane.beginHurt(hit,v);ok(v&&v.active==="bisha-fly"&&v.hp===890,"authentic horizontal fly");}}
   if(a.active==="naruto-sw-move"&&frames.size)break;}
  ok(hit&&hit.hitVO.power===110&&hit.hitVO.hurtTime===0&&hit.frame>=409&&hit.frame<=418&&frames.size===23&&steel.size===7&&cues.join()==="409,410"&&a.qi===10,"source frame sequence");
  const chord={down:true,skill:true,attack:true},grantFrames=[];
  for(let t=1;t<220;t++){const animation=t%2===0,r=player.stepArcadeNarutoPlayer(a,mission,target,{attack:true},{...ctx,tick:t,animation});ok(r&&!r.boundary,"ordinary chain before grant");a=r.actor;
   if(a.active==="naruto-sw-j"&&[178,179].includes(a.frame)){const has=action.canEnterFourTailDownU(a,chord,true);grantFrames.push([a.frame,has]);ok(has===(a.frame===179),"original J3 grant frame");}
   if(a.frame===179)break;}
  ok(a.frame===179&&!action.canEnterFourTailDownU(a,chord,false),"no disabled grant");
  const d=player.stepArcadeNarutoPlayer(a,mission,target,chord,{...ctx,tick:300,animation:true});ok(d&&!d.boundary&&d.actor.active==="naruto-sw-down-u"&&d.actor.frame===404,"higher-priority down U authentic grant");
  reports.push({facing,grantFrames,hit:hit.frame,hp:v.hp,frames:frames.size,steel:[...steel],cues,sourceQi:a.qi});
 }return reports;
}
