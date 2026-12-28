export async function verifyFourTailWU({load,grant,mission,state,ok}){
 const [player,strike,cam,action]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-arcade-naruto-four-tail-wu"].map(load));
 const stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),reports=[];
 for(const facing of [1,-1]){
  const spawn={slot:"p1",x:1000,y,facing},target=lane.beginTarget({x:1000+facing*55,y,facing:-facing,hp:1000});
  let a=player.retainArcadeNarutoGauges(player.beginArcadeNarutoPlayer(mission,spawn,1000),mission,{qi:300}),camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,target),ctx={camera,mode:20,stage,resources:grant,receipts:state.completedReceipts,actionEnabled:true};
  for(const which of ["naruto-yw-move","naruto-sw-move"]){a=player.retainArcadeNarutoGauges(a,mission,{qi:300});for(let t=1;t<=620;t++){const r=player.stepArcadeNarutoPlayer(a,mission,target,t===1?{attack:true,jump:true}:{},{...ctx,tick:t,animation:t%2===0});ok(r&&!r.boundary,"owned form");a=r.actor;if(a.active===which)break;}ok(a.active===which,"same form");}
  const frames=new Set(),hits=[],cues=[];let v=target;
  for(let t=1;t<350;t++){const animation=t%2===0,r=player.stepArcadeNarutoPlayer(a,mission,v,t===1?{up:true,skill:true}:{},{...ctx,tick:t,animation});ok(r&&!r.boundary,"WU action");a=player.captureArcadeNarutoRender(r.actor,mission);
   if(a.active==="naruto-sw-wu"){frames.add(a.frame);if(a.formCue&&animation)cues.push(a.formCue);}
   if(hits.length)v=lane.advance(v,a,{action:"idle",left:false,right:false},{animation,camera,actionEnabled:true,tick:t});
   if(animation){const h=lane.sample(a,v,{animation,opposingPair:true});if(h){v=lane.beginHurt(h,v);ok(v,"source hurt");hits.push([h.frame,h.hitVO.id,h.hpAfter,v.vecY]);}}
   if(a.active==="naruto-sw-move"&&frames.size&&v.active==="move")break;
  }
  ok(frames.size===41&&cues.join()==="446,455,464,473"&&a.qi===10&&hits.length,"source clock");
  reports.push({facing,hits,frames:frames.size,cues,hp:v.hp});
 }return reports;
}
