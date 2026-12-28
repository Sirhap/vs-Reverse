export async function verifyFourTailU({load,grant,mission,state,ok}){
 const [player,strike,cam,action]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-arcade-naruto-four-tail-u"].map(load));
 const stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),reports=[];
 for(const facing of [1,-1]){
  const spawn={slot:"p1",x:1000,y,facing},target=lane.beginTarget({x:1000+facing*55,y,facing:-facing,hp:1000});
  let a=player.retainArcadeNarutoGauges(player.beginArcadeNarutoPlayer(mission,spawn,1000),mission,{qi:300}),camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,target),ctx={camera,mode:20,stage,resources:grant,receipts:state.completedReceipts,actionEnabled:true};
  for(const which of ["naruto-yw-move","naruto-sw-move"]){a=player.retainArcadeNarutoGauges(a,mission,{qi:300});for(let t=1;t<=620;t++){const r=player.stepArcadeNarutoPlayer(a,mission,target,t===1?{attack:true,jump:true}:{},{...ctx,tick:t,animation:t%2===0});ok(r&&!r.boundary,"owned form");a=r.actor;if(a.active===which)break;}ok(a.active===which,"same form");}
  let shot=null,hit=null,v=target;const frames=new Set(),vel=[];
  for(let t=1;t<100;t++){const animation=t%2===0,r=player.stepArcadeNarutoPlayer(a,mission,v,t===1?{skill:true}:{},{...ctx,tick:t,animation});ok(r&&!r.boundary,"neutral U action");a=player.captureArcadeNarutoRender(r.actor,mission);
   if(r.shot){ok(!shot,"one bullet");shot=r.shot;ok(!action.advanceFourTailGroundShot(grant.p1.narutoFourU,{...shot},true,stage),"copied shot refused");}
   if(a.active==="naruto-sw-u")frames.add(a.frame);
   if(shot&&!hit){shot=action.advanceFourTailGroundShot(grant.p1.narutoFourU,shot,animation,stage);if(shot){vel.push(Math.abs(shot.vecX));const c=lane.sampleShot(a,v,shot);if(c){hit=c.hit;shot=c.shot;v=lane.beginHurt(hit,v);ok(v&&v.hp===940&&v.vecY===-9,"authentic projectile fly");}}}
   if(a.active==="naruto-sw-move"&&frames.size)break;
  }
  ok(hit&&hit.frame===389&&hit.hitVO.power===60&&frames.size===17&&a.qi===10&&vel[0]===29.5,"source clock/hit");
  const grantFrames=[];
  for(let t=1;t<80;t++){const animation=t%2===0,r=player.stepArcadeNarutoPlayer(a,mission,target,{attack:true},{...ctx,tick:t,animation});ok(r&&!r.boundary,"J1 clock");a=r.actor;
   if(a.frame===135||a.frame===136){const allowed=action.canEnterFourTailU(a,{skill:true},true);ok(allowed===(a.frame===136),"source J1 grant");grantFrames.push([a.frame,allowed]);}if(a.frame===136)break;}
  ok(a.frame===136,"J1 grant entered");
  let farShot=null,farFrames=0;for(let t=1;t<150;t++){const animation=t%2===0,r=player.stepArcadeNarutoPlayer(a,mission,target,t===1?{skill:true}:{},{...ctx,tick:t,animation});ok(r&&!r.boundary,"J1 cancel");a=r.actor;if(r.shot)farShot=r.shot;
   if(farShot){farFrames++;farShot=action.advanceFourTailGroundShot(grant.p1.narutoFourU,farShot,animation,{...stage,right:Infinity,left:-Infinity});}
   if(farFrames&&!farShot&&a.active==="naruto-sw-move")break;}
  ok(farFrames===42&&!farShot&&a.qi===20,"source timeout and grant");
  reports.push({facing,hit:hit.frame,hp:v.hp,frames:frames.size,vel,grantFrames,farFrames});
 }return reports;
}
