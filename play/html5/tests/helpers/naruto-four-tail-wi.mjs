export async function verifyFourTailWI({load,grant,mission,state,ok}){
 const [player,strike,cam,presentation]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-arcade-naruto-bisha-presentation"].map(load));
 const stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),reports=[];
 for(const facing of [1,-1]){
  const spawn={slot:"p1",x:1000,y,facing};let target=lane.beginTarget({x:1000+facing*55,y,facing:-facing,hp:1000});
  let a=player.retainArcadeNarutoGauges(player.beginArcadeNarutoPlayer(mission,spawn,1000),mission,{qi:300}),camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,target),ctx={camera,mode:20,stage,resources:grant,receipts:state.completedReceipts,actionEnabled:true};
  for(const which of ["naruto-yw-move","naruto-sw-move"]){a=player.retainArcadeNarutoGauges(a,mission,{qi:300});for(let t=1;t<=620;t++){const r=player.stepArcadeNarutoPlayer(a,mission,target,t===1?{attack:true,jump:true}:{},{...ctx,tick:t,animation:t%2===0});ok(r&&!r.boundary,"owned form");a=r.actor;if(a.active===which)break;}ok(a.active===which,"same form");}
  a=player.retainArcadeNarutoGauges(a,mission,{qi:99});let r=player.stepArcadeNarutoPlayer(a,mission,target,{up:true,super:true},{...ctx,tick:1,animation:true});ok(r&&!r.boundary&&r.actor.active==="naruto-sw-move"&&r.actor.qi===99,"99 refused");
  const media=grant.p1,plays=[],present=presentation.createArcadeNarutoBishaPresentation(media.narutoGroundBisha,media.narutoCutIn,grant.kon,b=>plays.push(b.length),media.narutoUpperBisha,media.narutoDownBisha,media.narutoWankai,media.narutoFourTail,media.narutoFourWI),px=new OffscreenCanvas(800,600).getContext("2d",{willReadFrequently:true});ok(present,"source cutin host");let stack=null;
  a=player.retainArcadeNarutoGauges(r.actor,mission,{qi:100});const frames=new Set(),caster=new Set(),cues=[],hits=[],armor=[],targetQi=target.qi;
  for(let t=1;t<600;t++){const animation=t%2===0;r=player.stepArcadeNarutoPlayer(a,mission,target,t===1?{up:true,super:true}:{},{...ctx,tick:t,animation});ok(r&&!r.boundary,"owned upper action");a=player.captureArcadeNarutoRender(r.actor,mission);
   present.advance(animation);if(a.active==="naruto-sw-wi"){present.consume(a,target,camera);if(a.bishaState.cueFrame===748){const vis=present.read().wiShines;px.fillStyle="#808080";px.fillRect(0,0,800,600);present.drawShine(px);stack={vis,pixel:[...px.getImageData(0,0,1,1).data]};}frames.add(a.frame);if(a.bishaState.cueFrame)cues.push(a.bishaState.cueFrame);if(a.bishaState.casterOnly)caster.add(a.frame);if(a.superSteel)armor.push(a.frame);ok(a.qi===0,"100 exactly paid");}
   if(hits.length)target=lane.advance(target,a,{action:"idle",left:false,right:false},{animation,camera,actionEnabled:true,tick:t});
   if(animation){const hit=lane.sample(a,target,{animation,opposingPair:true});if(hit){ok(!player.readArcadeNarutoPlayerJ({...a},mission)&&!player.readArcadeNarutoPlayerJ(player.retainArcadeNarutoGauges(a,mission,{frame:748,cachedBodyFrame:748}),mission),"no copied/retimed WI hit receipt");target=lane.beginHurt(hit,target);ok(target,"source fly");hits.push([hit.frame,hit.hitVO.power,target.hp,target.vecY]);target=lane.retainGauges(target,{qi:Math.min(300,target.qi+Math.min(20,hit.power*.08))});}}
   if(a.active==="naruto-sw-move"&&frames.size&&target.active==="move")break;
  }
  ok(stack&&stack.vis.length===2&&stack.vis[0].blend==="lighter"&&stack.vis[1].blend==="darken"&&stack.vis[1].alpha===16&&stack.pixel[0]>128&&stack.pixel[1]>128&&plays.includes(12691)&&plays.includes(9216),"original stacked flashes");
  ok(frames.size===53&&cues.join()==="719,721,742,747,748"&&caster.size===21&&armor.includes(743)&&armor.includes(761)&&!armor.includes(762)&&a.qi===0&&target.qi===targetQi+20&&hits.length===1&&hits[0][2]===650&&hits[0][3]===-21&&target.pose==="idle","bounded WI");
  const before=a.hp;let armorTarget=lane.beginTarget({x:a.x+facing*33,y,facing:-facing,hp:1000}),steelHit=null,energyBefore=null;
  a=player.retainArcadeNarutoGauges(a,mission,{qi:100});
  for(let t=1;t<150;t++){
   const animation=t%2===0,wasFrozen=!!a.bishaState?.casterOnly;
   r=player.stepArcadeNarutoPlayer(a,mission,armorTarget,t===1?{up:true,super:true}:{},{...ctx,tick:t,animation});ok(r&&!r.boundary,"armor cast");a=player.captureArcadeNarutoRender(r.actor,mission);
   if(!wasFrozen&&!a.bishaState?.casterOnly)armorTarget=lane.advance(armorTarget,a,{action:t===1?"attack":"idle",left:false,right:false},{animation,camera,actionEnabled:true,tick:t});
   if(a.superSteel&&animation&&armorTarget.candidateJ){
    const result=player.receiveArcadeNarutoMelee(a,mission,grant.p2.stageTwo,armorTarget.candidateJ,{animation,attacker:armorTarget});
    if(result){ok(!result.boundary&&result.hit.kind==="steel","real super armor");energyBefore=a.energy;steelHit=result.hit;a=result.actor;break;}
   }
  }
  ok(steelHit&&a.hp===before-6&&a.energy===energyBefore-4&&Math.abs(a.qi-1.6)<1e-7&&a.hitGap===4&&(a.vec2X??0)===0&&a.active==="naruto-sw-wi","super armor 30% hp / 20% energy / no push "+JSON.stringify({steelHit,before,energyBefore,a:{hp:a.hp,qi:a.qi,energy:a.energy,hitGap:a.hitGap,vec2X:a.vec2X,frame:a.frame},target:{frame:armorTarget.frame,x:armorTarget.x},x:a.x}));
  reports.push({facing,steelHit,stack,plays,frames:frames.size,caster:[...caster],cues,armor:[...new Set(armor)],hits,hp:target.hp,qi:0,targetQi:target.qi});
 }return reports;
}
