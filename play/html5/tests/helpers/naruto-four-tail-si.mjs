export async function verifyFourTailSI({load,grant,mission,state,ok}){
 const [player,strike,cam,action,geom]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-arcade-naruto-four-tail-si","stock-second-j"].map(load));
 const stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),reports=[];
 for(const facing of [1,-1]){
  let target=lane.beginTarget({x:1000+facing*55,y,facing:-facing,hp:1000});
  let a=player.retainArcadeNarutoGauges(player.beginArcadeNarutoPlayer(mission,{slot:"p1",x:1000,y,facing},1000),mission,{qi:300}),camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,target),ctx={camera,mode:20,stage,resources:grant,receipts:state.completedReceipts,actionEnabled:true};
  for(const which of ["naruto-yw-move","naruto-sw-move"]){a=player.retainArcadeNarutoGauges(a,mission,{qi:300});for(let t=1;t<=620;t++){const r=player.stepArcadeNarutoPlayer(a,mission,target,t===1?{attack:true,jump:true}:{},{...ctx,tick:t,animation:t%2===0});ok(r&&!r.boundary,"owned form");a=r.actor;if(a.active===which)break;}ok(a.active===which,"same form");}
  a=player.retainArcadeNarutoGauges(a,mission,{qi:299});let r=player.stepArcadeNarutoPlayer(a,mission,target,{down:true,super:true},{...ctx,tick:1,animation:true});ok(r&&!r.boundary&&r.actor.active==="naruto-sw-move"&&r.actor.qi===299,"299 denied");a=r.actor;
  for(const miss of [false,true]){
   if(miss)target=lane.beginTarget({x:a.x-a.facing*350,y,facing:a.facing,hp:1000});
   a=player.retainArcadeNarutoGauges(a,mission,{qi:300});let freeze=0,animWall=0;const dir=a.facing,frames=new Set(),caster=new Set(),steel=new Set(),cues=[],hits=[],windows=[];
   for(let t=1;t<1200;t++){
    if(freeze>0){if(--freeze>0)continue;}
    const animation=++animWall%2===0,wasFrozen=!!a.bishaState?.casterOnly;r=player.stepArcadeNarutoPlayer(a,mission,target,t===1?{down:true,super:true}:{},{...ctx,tick:t,animation});ok(r&&!r.boundary,"owned SI");a=player.captureArcadeNarutoRender(r.actor,mission);
    if(a.active==="naruto-sw-si"){frames.add(a.frame);if(a.bishaState.casterOnly)caster.add(a.frame);if(a.superSteel)steel.add(a.frame);if(a.bishaState.cueFrame)cues.push(a.bishaState.cueFrame);ok(a.qi===0,"300 paid once");}
    if(wasFrozen)continue;
    if(hits.length)target=lane.advance(target,a,{action:"idle",left:false,right:false},{animation,camera,actionEnabled:true,tick:t});
    if(animation){const marker=action.readFourTailSIHit(a,mission);if(marker){
      ok(!action.readFourTailSIHit({...a},mission),"copied actor refused");const gap=target.hitGap,overlap=!!geom.stockSecondJIntersection(marker.rect,lane.body(target)),hit=lane.sample(a,target,{animation,opposingPair:true});windows.push([a.frame,marker.hitVO.id,gap,overlap,!!hit]);if(hit){
       target=lane.beginHurt(hit,target);ok(target,"native hurt");hits.push([hit.frame,hit.hitVO.id,hit.power,target.hp,target.actionState,target.vecY]);
       target=lane.retainGauges(target,{qi:Math.min(300,target.qi+Math.min(20,hit.power*.08))});freeze=24;
      }else ok(!lane.airborneContact(a,target,[]),"unproven airborne recontact");
    }}
    if(a.active==="naruto-sw-move"&&frames.size&&target.active==="move")break;
   }
   const report={facing:dir,miss,frames:frames.size,caster:[...caster],steel:[...steel],cues,windows,hits,hp:target.hp,qi:a.qi,targetQi:target.qi};
   ok(frames.size===116&&caster.size===68&&steel.size===7&&cues.join()==="787,855,857,859,860,874"&&windows.length===11&&a.qi===0&&target.pose==="idle","native pulse clocks "+JSON.stringify(report));
   ok(miss?hits.length===0&&target.hp===1000&&target.qi===0:hits.map(h=>h[0]).join()==="860,864,868,872,878"&&hits.at(-1)[5]===-26&&target.hp===300&&target.qi===52&&windows.filter(w=>[862,866,870].includes(w[0])).every(w=>w[2]===2&&w[3]&&!w[4]),"contact windows "+JSON.stringify(report));reports.push(report);
  }
  // Independent genuine source J and armor counter, no manually assigned attack frame.
  const armorDir=a.facing;let armorTarget=lane.beginTarget({x:a.x+armorDir*33,y,facing:-armorDir,hp:1000}),steelHit=null,oldHp=a.hp,oldEnergy=0;
  a=player.retainArcadeNarutoGauges(a,mission,{qi:300});
  for(let t=1;t<200;t++){
   const animation=t%2===0,wasFrozen=!!a.bishaState?.casterOnly;r=player.stepArcadeNarutoPlayer(a,mission,armorTarget,t===1?{down:true,super:true}:{},{...ctx,tick:t,animation});ok(r&&!r.boundary,"SI steel cast");a=player.captureArcadeNarutoRender(r.actor,mission);
   if(!wasFrozen&&!a.bishaState?.casterOnly)armorTarget=lane.advance(armorTarget,a,{action:t===1?"attack":"idle",left:false,right:false},{animation,camera,actionEnabled:true,tick:t});
   if(animation&&a.superSteel&&armorTarget.candidateJ){const v=player.receiveArcadeNarutoMelee(a,mission,grant.p2.stageTwo,armorTarget.candidateJ,{animation,attacker:armorTarget});if(v){ok(!v.boundary&&v.hit.kind==="steel","original super steel");steelHit=v.hit;oldEnergy=a.energy;a=v.actor;break;}}
  }
  ok(steelHit&&a.hp===oldHp-6&&a.energy===oldEnergy-4&&Math.abs(a.qi-1.6)<1e-7&&a.hitGap===4&&(a.vec2X??0)===0&&a.active==="naruto-sw-si","actual F856–862 steel impact");
  for(let t=1;t<300&&a.active!=="naruto-sw-move";t++){r=player.stepArcadeNarutoPlayer(a,mission,armorTarget,{},{...ctx,tick:t,animation:t%2===0});ok(r&&!r.boundary,"steel cast recovery");a=r.actor;}
  a=player.retainArcadeNarutoGauges(a,mission,{qi:300});let jGrant=false;
  for(let t=1;t<300;t++){r=player.stepArcadeNarutoPlayer(a,mission,armorTarget,{attack:true},{...ctx,tick:t,animation:t%2===0});ok(r&&!r.boundary,"native J chain");a=r.actor;if(a.active==="naruto-sw-j"&&a.formCut===3&&a.frame===178)ok(!action.canEnterFourTailSI(a,{down:true,super:true},true),"early J3 SI refused");if(a.active==="naruto-sw-j"&&a.formCut===3&&a.frame===179){ok(action.canEnterFourTailSI(a,{down:true,super:true},true),"native F179 SI grant");r=player.stepArcadeNarutoPlayer(a,mission,armorTarget,{down:true,super:true},{...ctx,tick:t+1,animation:true});ok(r&&!r.boundary&&r.actor.active==="naruto-sw-si"&&r.actor.qi===0,"real J3 SI input");jGrant=true;break;}}
  ok(jGrant,"native J3 cancel");reports.push({facing,steelHit,jGrant});
 }return reports;
}
