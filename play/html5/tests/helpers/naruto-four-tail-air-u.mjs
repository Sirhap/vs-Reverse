export async function verifyFourTailAirU({load,grant,mission,state,ok}){
 const [player,strike,cam,J,U,ai]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-arcade-naruto-four-tail-air-j","stock-arcade-naruto-four-tail-air-u","stock-arcade-candidate-ai"].map(load));
 const stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),reports=[];
 for(const facing of [1,-1]){
  const spawn={slot:"p1",x:1000,y,facing},target=lane.beginTarget({x:1000+facing*50,y,facing:-facing,hp:1000});
  let a=player.retainArcadeNarutoGauges(player.beginArcadeNarutoPlayer(mission,spawn,1000),mission,{qi:300}),camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,target),ctx={camera,mode:20,stage,resources:grant,receipts:state.completedReceipts,actionEnabled:true,catch1Buffered:false,catch2Buffered:false};
  for(const which of ["naruto-yw-move","naruto-sw-move"]){a=player.retainArcadeNarutoGauges(a,mission,{qi:300});for(let t=1;t<=620;t++){const r=player.stepArcadeNarutoPlayer(a,mission,target,t===1?{attack:true,jump:true}:{},{...ctx,tick:t,animation:t%2===0});ok(r&&!r.boundary,"owned form");a=r.actor;if(a.active===which)break;}ok(a.active===which,"same form");}
  const warm=a;
  ok(player.stepArcadeNarutoPlayer(warm,mission,target,{skill:true},{...ctx,tick:1,animation:false}).actor.active==="naruto-sw-u","floor U is not air U");
  function trial(mode,gap,height){
   a=warm;let v=lane.beginTarget({x:1000+facing*gap,y,facing:-facing,hp:1000});
   let second=false,jStarted=false,started=false,land=false,denied=false,link=null,minY=y,launch=null,loopCount=0,landFrame=null;const roots=new Set(),jroots=new Set(),cues=[],hits=[],ys=[],raw=[];
   for(let t=1;t<450;t++){
    const animation=t%2===0;let input=t===1?{jump:true}:{};
    if(mode==="miss"&&!second&&a.active==="naruto-sw-jump"&&a.inAir&&a.move.jumpState.jumpGranted&&a.move.jumpState.jumpTimes===1){input={jump:true};second=true;}
    else if(!started&&a.active==="naruto-sw-jump"&&a.inAir&&a.y<=y-height){
     if(mode==="link"&&!jStarted){input={attack:true};jStarted=true;}
     else if(mode!=="link"){input={skill:true};started=true;
      const absent=player.stepArcadeNarutoPlayer(a,mission,v,input,{...ctx,tick:t,animation,resources:{...grant,p1:{...grant.p1,narutoFourAirU:null}}});ok(absent.boundary==="naruto-four-tail-air-u-source","missing U source");
     }
    }else if(mode==="link"&&!started&&a.active==="naruto-sw-air-j"&&a.frame===96&&!denied){input={skill:true};denied=true;}
    else if(mode==="link"&&!started&&J.hasFourTailAirJToUGrant(a,mission)){input={skill:true};started=true;link=a.frame;}
    const r=player.stepArcadeNarutoPlayer(a,mission,v,input,{...ctx,tick:t,animation});if(!r||r.boundary)return {invalid:r?.boundary??"source U"};
    a=player.captureArcadeNarutoRender(r.actor,mission);
    if(a.active==="naruto-sw-air-j")jroots.add(a.frame);
    if(a.active==="naruto-sw-air-u"){
     roots.add(a.frame);if(a.fourAirUState.cue)cues.push(a.frame);if(a.fourAirUState.looped)loopCount++;
     if(a.frame===106||a.frame===107||a.frame===110)raw.push([a.frame,a.vecX*facing,a.vecY]);
     if(a.frame===110)launch=[a.vecX*facing,a.vecY];ok(!U.ownsFourTailAirU({...a},mission),"copied U actor refused");
     if(a.inAir&&v.pose==="idle")ok(ai.sampleArcadeBleachFirstNeutral({mission,map:grant.map,level:mission.aiLevel,cpu:v,target:a,moveFrame:0,otherTargets:[],defenseWasHeld:false,rng:()=>.95}),"signed airborne U target AI");
    }
    if(started&&a.active==="naruto-sw-jump"&&a.move.evidence.event==="land"){land=true;landFrame=[a.frame,a.actionState,a.move.evidence.jumpTimes,a.fourAirSpent,a.y];}
    minY=Math.min(minY,a.y);
    if(hits.length)v=lane.advance(v,a,{action:"idle",left:false,right:false},{...ctx,tick:t,animation});
    if(v.y>y)ys.push(v.y);
    if(animation){const h=lane.sample(a,v,{animation,opposingPair:true});if(h){const incoming=lane.beginHurt(h,v);ok(incoming,"ordinary Type3 hurt");v=incoming;a=player.retainArcadeNarutoGauges(a,mission,{qi:a.qi+h.power*.17});v=lane.retainGauges(v,{qi:v.qi+h.power*.08});hits.push([h.frame,h.hitVO.id,h.hpAfter,v.vecX*facing,v.vecY,v.actionState]);}}
    if((started||jStarted)&&a.active==="naruto-sw-move"&&a.frame===1&&v.active==="move")break;
   }
   return {mode,gap,height,started,land,denied,link,landFrame,launch,minY,loopCount,roots:[...roots],jroots:[...jroots],cues,hits,ys,raw,hp:v.hp,qi:a.qi,vqi:v.qi,end:[a.frame,a.y,a.move?.evidence.jumpTimes,a.fourAirSpent]};
  }
  const directCandidates=[],links=[];
  for(let gap=60;gap<=220;gap+=10){const p=trial("direct",gap,6);directCandidates.push(p);if(p.hits?.length===1&&p.hits[0][1]==="tz")break;}
  const direct=directCandidates.at(-1);
  for(const height of [30,40,50,60,70]){for(let gap=35;gap<=125;gap+=10){const p=trial("link",gap,height);links.push(p);if(p.hits?.map(h=>h[1]).join()==="tk,tz")break;}if(links.at(-1).hits?.map(h=>h[1]).join()==="tk,tz")break;}
  const linked=links.at(-1),far=trial("miss",-330,210);
  for(const p of [direct,linked,far])ok(p.started&&p.land&&p.landFrame?.[1]===11&&p.landFrame?.[2]===2&&!p.landFrame?.[3]&&p.end.join()==="1,554,2,false"&&p.launch?.join()==="20,10"&&p.raw.some(row=>row[2]===-12)&&p.cues.join()==="109","native U clock "+JSON.stringify(p));
  ok(direct.hits?.length===1&&direct.hits[0][1]==="tz"&&direct.hits[0].slice(2).join()==="920,3,5,21"&&Math.abs(direct.qi-13.6)<1e-7&&direct.vqi===6.4,"direct source U "+JSON.stringify(directCandidates));
  ok(linked.link===97&&linked.denied&&linked.hits?.map(h=>h[1]).join()==="tk,tz"&&linked.hits[0].slice(2).join()==="960,3,6,21"&&linked.hits[1].slice(2).join()==="880,3,5,21"&&Math.abs(linked.qi-20.4)<1e-7&&Math.abs(linked.vqi-9.6)<1e-7,"source J→U "+JSON.stringify(links));
  ok(far.hits.length===0&&far.hp===1000&&far.qi===0&&far.loopCount>=1,"real loop whiff "+JSON.stringify(far));reports.push({facing,direct,linked,far});
 }return reports;
}
