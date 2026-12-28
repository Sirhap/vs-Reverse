export async function verifyFourTailWJ({load,grant,mission,state,ok}){
 const [player,strike,cam,action]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-arcade-naruto-four-tail-wj"].map(load));
 const stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),reports=[];
 for(const facing of [1,-1]){
  const spawn={slot:"p1",x:1000,y,facing},target=lane.beginTarget({x:1000+facing*55,y,facing:-facing,hp:1000});
  let a=player.retainArcadeNarutoGauges(player.beginArcadeNarutoPlayer(mission,spawn,1000),mission,{qi:300}),camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,target),ctx={camera,mode:20,stage,resources:grant,receipts:state.completedReceipts,actionEnabled:true};
  for(const which of ["naruto-yw-move","naruto-sw-move"]){a=player.retainArcadeNarutoGauges(a,mission,{qi:300});for(let t=1;t<=620;t++){const r=player.stepArcadeNarutoPlayer(a,mission,target,t===1?{attack:true,jump:true}:{},{...ctx,tick:t,animation:t%2===0});ok(r&&!r.boundary,"owned form");a=r.actor;if(a.active===which)break;}ok(a.active===which,"same form");}
  let claw=null,hit=null,v=target;const frames=new Set(),child=[],empty=[];
  for(let t=1;t<180;t++){const animation=t%2===0,r=player.stepArcadeNarutoPlayer(a,mission,v,t===1?{up:true,attack:true}:{},{...ctx,tick:t,animation});ok(r&&!r.boundary,"WJ action");a=player.captureArcadeNarutoRender(r.actor,mission);
   if(a.fourWJSpawn){ok(!claw,"one child");claw=action.spawnFourTailClaw(grant.p1.narutoFourWJ,a,mission,v,grant.p2.stageTwo);ok(claw&&claw.x===target.x,"target snapshot");}
   if(a.active==="naruto-sw-wj")frames.add(a.frame);
   if(hit)v=lane.advance(v,a,{action:"idle",left:false,right:false},{animation,camera,actionEnabled:true,tick:t});
   if(claw){claw=action.stepFourTailClaw(grant.p1.narutoFourWJ,claw,{stage,animation});if(claw){child.push(claw.frame);if(hit&&[6,7,8,9,10,11].includes(claw.frame)&&animation&&!lane.body(v))empty.push([claw.frame,v.frame]);if(!hit&&animation){hit=lane.sampleClone(a,v,claw);if(hit){v=lane.beginHurt(hit,v);ok(v&&v.hp===880&&v.vecY===-16,"authentic claw fly");}}}}
   if(a.active==="naruto-sw-move"&&frames.size&&!claw)break;
  }
  ok(hit&&hit.hitVO.power===120&&frames.size===42&&child.includes(23)&&!claw,"source clock/hit");
  reports.push({facing,hit:hit.frame,hp:v.hp,frames:frames.size,child:[...new Set(child)],empty});
 }return reports;
}
