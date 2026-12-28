export async function verifyFourTailI({load,grant,mission,state,ok}){
 const [player,strike,cam,action,ai]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-arcade-naruto-four-tail-i","stock-arcade-candidate-ai"].map(load));
 const stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),p=grant.p1.narutoFourI,reports=[];
 for(const facing of [1,-1]){
  let target=lane.beginTarget({x:1000+facing*50,y,facing:-facing,hp:1000});
  let a=player.retainArcadeNarutoGauges(player.beginArcadeNarutoPlayer(mission,{slot:"p1",x:1000,y,facing},1000),mission,{qi:300}),camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,target),ctx={camera,mode:20,stage,resources:grant,receipts:state.completedReceipts,actionEnabled:true};
  for(const which of ["naruto-yw-move","naruto-sw-move"]){a=player.retainArcadeNarutoGauges(a,mission,{qi:300});for(let t=1;t<=620;t++){const r=player.stepArcadeNarutoPlayer(a,mission,target,t===1?{attack:true,jump:true}:{},{...ctx,tick:t,animation:t%2===0});ok(r&&!r.boundary,"owned form");a=r.actor;if(a.active===which)break;}ok(a.active===which,"same form");}
  a=player.retainArcadeNarutoGauges(a,mission,{qi:99});let r=player.stepArcadeNarutoPlayer(a,mission,target,{super:true},{...ctx,tick:1,animation:true});ok(r&&!r.boundary&&r.actor.active==="naruto-sw-move"&&r.actor.qi===99,"99 denied");
  a=r.actor;
  for(const miss of [false,true]){
   if(miss)target=lane.beginTarget({x:a.x-a.facing*350,y,facing:a.facing,hp:1000});
   a=player.retainArcadeNarutoGauges(a,mission,{qi:100});let shots=[],freeze=0,wall=0,animWall=0;const frames=new Set(),casts=[],hits=[],cues=[],caster=new Set(),lastFrames=new Map(),allFrames=new Map(),dir=a.facing;
   for(let t=1;t<900;t++){wall++;if(freeze>0){if(--freeze>0)continue;}
    const animation=++animWall%2===0,wasFrozen=!!a.bishaState?.casterOnly;r=player.stepArcadeNarutoPlayer(a,mission,target,t===1?{super:true}:{},{...ctx,tick:t,animation});ok(r&&!r.boundary,"source I");a=player.captureArcadeNarutoRender(r.actor,mission);
    if(a.active==="naruto-sw-i"){frames.add(a.frame);if(a.bishaState.casterOnly)caster.add(a.frame);if(a.bishaState.cueFrame)cues.push(a.bishaState.cueFrame);}
    if(r.shot){const s=r.shot;ok(s.symbol===1644&&s.hold===3600&&s.left===1&&s.hp===100&&s.x===a.x-30*dir-.75&&s.y===a.y-49.45,"original shot origin");
     ok(!action.spawnFourTailIBullet(p,a,mission)&&!action.isFourTailIBullet({...s},mission),"duplicate / copied shot refused");if(s.originFrame===631){const args={mission,map:grant.map,level:mission.aiLevel,cpu:target,target:a,moveFrame:0,otherTargets:[s],defenseWasHeld:false,rng:()=>.95};const v=ai.sampleArcadeBleachFirstNeutral(args);ok(v&&v.draws.some(x=>x.key==="bulletDefense")&&!ai.sampleArcadeBleachFirstNeutral({...args,otherTargets:[{...s}]}),"AI consumes only signed projectile");}casts.push([s.originFrame,s.sourceId,s.x,s.y]);shots.push(s);allFrames.set(s.originFrame,new Set([1]));}
    if(wasFrozen)continue;
    if(hits.length)target=lane.advance(target,a,{action:"idle",left:false,right:false},{animation,camera,actionEnabled:true,tick:t});
    shots=shots.map(s=>{const next=action.advanceFourTailIBullet(p,s,{animation,stage});if(next){allFrames.get(s.originFrame).add(next.frame);if(s.hold===3600)ok(next.x===s.x+15*dir&&next.vecX===29*dir,"velocity then damping");}else lastFrames.set(s.originFrame,s.frame);return next;}).filter(Boolean);
    if(animation)for(let i=0;i<shots.length;i++){const s=shots[i],hit=lane.sampleShot(a,target,s);if(hit){ok(!lane.sampleShot(a,target,{...s}),"fake bullet refused");target=lane.beginHurt(hit.hit,target);ok(target,"native hurt");shots[i]=hit.shot;allFrames.get(s.originFrame).add(31);hits.push([hit.hit.frame,hit.hit.hitVO.id,hit.hit.power,target.hp,target.actionState,target.vecY]);a=player.retainArcadeNarutoGauges(a,mission,{qi:a.qi+hit.hit.power*.1});target=lane.retainGauges(target,{qi:Math.min(300,target.qi+Math.min(20,hit.hit.power*.08))});freeze=24;break;}}
    if(a.active==="naruto-sw-move"&&frames.size&&!shots.length&&target.active==="move")break;
   }
   const d={facing:dir,miss,frames:frames.size,caster:[...caster],cues,casts,hits,qi:a.qi,targetHp:target.hp,targetQi:target.qi,lastFrames:[...lastFrames],allFrames:[...allFrames].map(([k,v])=>[k,[...v]])};
   ok(frames.size===63&&caster.size===26&&cues.join()==="604,630,631,637,643"&&casts.map(v=>v[0]).join()==="631,637,643"&&a.qi===(miss?0:35)&&target.hp===(miss?1000:650)&&hits.length===(miss?0:3)&&!shots.length,"complete I "+JSON.stringify(d));reports.push(d);
  }
 }return reports;
}
