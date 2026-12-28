export async function verifyFourTailThrow2({load,grant,mission,state,ok}){
 const [player,strike,cam,catcher]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-j-action"].map(load));
 const stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),reports=[];
 for(const facing of [1,-1]){
  const spawn={slot:"p1",x:1000,y,facing},target=lane.beginTarget({x:1000+facing*50,y,facing:-facing,hp:1000});
  let a=player.retainArcadeNarutoGauges(player.beginArcadeNarutoPlayer(mission,spawn,1000),mission,{qi:300}),camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,target),ctx={camera,mode:20,stage,resources:grant,receipts:state.completedReceipts,actionEnabled:true};
  for(const which of ["naruto-yw-move","naruto-sw-move"]){a=player.retainArcadeNarutoGauges(a,mission,{qi:300});for(let t=1;t<=620;t++){const r=player.stepArcadeNarutoPlayer(a,mission,target,t===1?{attack:true,jump:true}:{},{...ctx,tick:t,animation:t%2===0});ok(r&&!r.boundary,"owned form");a=r.actor;if(a.active===which)break;}ok(a.active===which,"same form");}
  const c0={...ctx,tick:1,animation:false,catch2Buffered:true},dir={[facing===1?"right":"left"]:true};
  const rect=b=>b?{x:b.left,y:b.top,width:b.right-b.left,height:b.bottom-b.top}:null;
  let v;for(let d=12;d<70;d++){const b=lane.beginTarget({x:a.x+facing*d,y,facing:-facing,hp:1000});if(catcher.stockJAllowsCatch(a,{attackerBody:rect(player.readArcadeNarutoPlayerBody(a,mission)),targetBody:rect(lane.body(b)),targetY:b.y,targetActionState:b.actionState})){v=b;break;}}
  ok(v,"source body proximity");
  const c={...c0,downJTargetBody:lane.body(v)};
  const priority=player.stepArcadeNarutoPlayer(a,mission,v,dir,{...c,catch1Buffered:true});ok(priority.actor.active==="naruto-sw-throw1","original catch1 priority");
  const heldJ=player.stepArcadeNarutoPlayer(a,mission,v,{...dir,attack:true},{...c,catch1Buffered:false});ok(heldJ.actor.active==="naruto-sw-throw2","expired J buffer cannot supersede U");
  const fake=player.stepArcadeNarutoPlayer(a,mission,{...v},dir,c);ok(fake.boundary==="naruto-four-tail-throw2-source","forged opponent");
  const fakeBody=player.stepArcadeNarutoPlayer(a,mission,v,dir,{...c,downJTargetBody:{...c.downJTargetBody,left:c.downJTargetBody.left+1}});ok(fakeBody.boundary==="naruto-four-tail-throw2-body","forged body bounds");
  const missing=player.stepArcadeNarutoPlayer(a,mission,v,dir,{...c,resources:{...grant,p1:{...grant.p1,narutoFourThrow2:null}}});ok(missing.boundary==="naruto-four-tail-throw2-source","no old throw substitution");
  const noBuffer=player.stepArcadeNarutoPlayer(a,mission,v,dir,{...c,catch2Buffered:false});ok(noBuffer.actor.active!=="naruto-sw-throw2","no buffer no grab");
  const far=player.stepArcadeNarutoPlayer(a,mission,target,dir,{...c,downJTargetBody:lane.body(target)});ok(far.actor.active!=="naruto-sw-throw2","far target does not qualify");
  const farSkill=player.stepArcadeNarutoPlayer(a,mission,target,{...dir,skill:true},{...c,downJTargetBody:lane.body(target)});ok(farSkill.actor.active==="naruto-sw-u","failed native catch falls back to actual held U, not empty source");
  const frames=new Set(),hits=[],held=[],phases=new Set(),floor=[];
  for(let t=1;t<250;t++){const animation=t%2===0,cc={...ctx,tick:t,animation,catch2Buffered:t===1,downJTargetBody:lane.body(v)},r=player.stepArcadeNarutoPlayer(a,mission,v,t===1?dir:{},cc);ok(r&&!r.boundary,"source throw "+r?.boundary);a=player.captureArcadeNarutoRender(r.actor,mission);
   if(a.active==="naruto-sw-throw2")frames.add(a.frame);
   if(hits.length)v=lane.advance(v,a,{action:"idle",left:false,right:false},cc);
   if(v.catchHeld)held.push(v.frame);if(v.flyPhase)phases.add(v.flyPhase);if(v.downJFloorEvents?.length)floor.push(...v.downJFloorEvents);
   if(animation){const h=lane.sample(a,v,{animation,opposingPair:true});if(h){ok(!lane.sample({...a},v,{animation,opposingPair:true})&&!lane.sample(a,{...v},{animation,opposingPair:true}),"signed source pair");v=lane.beginHurt(h,v);ok(v,"source hurt");a=player.retainArcadeNarutoGauges(a,mission,{qi:a.qi+h.power*.17});v=lane.retainGauges(v,{qi:v.qi+h.power*.08});hits.push([h.frame,h.hitVO.id,h.hpAfter,v.vecX*facing,v.vecY,v.actionState]);if(v.flyPhase)phases.add(v.flyPhase);}}
   if(a.active==="naruto-sw-move"&&frames.size&&v.active==="move")break;
  }
  ok(frames.size===19&&v.hp===850&&Math.abs(a.qi-45.5)<1e-8&&v.qi===12&&hits.length===2&&hits[0][0]===566&&hits[1][0]===573&&hits[1][3]===10&&hits[1][4]===0&&hits[1][5]===22&&new Set(held).size===1&&[...phases].join()==="beaten,fly,land,bounce,down,get-up"&&floor.map(e=>e.symbol).join()==="543,261","source catch/forward fly "+JSON.stringify({frames:[...frames],hits,held,phases:[...phases],floor,qi:a.qi,vhp:v.hp,vqi:v.qi}));reports.push({facing,hits,held:[...new Set(held)],phases:[...phases],floor,frames:[...frames]});
 }return reports;
}
