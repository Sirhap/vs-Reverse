export async function verifyFourTailAirJ({load,grant,mission,state,ok}){
 const [player,strike,cam,action,ai]=await Promise.all(["stock-arcade-naruto-player","stock-arcade-bleach-naruto-strike","game-camera","stock-arcade-naruto-four-tail-air-j","stock-arcade-candidate-ai"].map(load));
 const stage=grant.map.stage,y=stage.playerBottom,lane=strike.createArcadeBleachNarutoStrike({resources:grant,receipts:state.completedReceipts}),reports=[];
 for(const facing of [1,-1]){
  const spawn={slot:"p1",x:1000,y,facing},target=lane.beginTarget({x:1000+facing*50,y,facing:-facing,hp:1000});
  let a=player.retainArcadeNarutoGauges(player.beginArcadeNarutoPlayer(mission,spawn,1000),mission,{qi:300}),camera=cam.stepBattleCamera(cam.createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:y}),a,target),ctx={camera,mode:20,stage,resources:grant,receipts:state.completedReceipts,actionEnabled:true,catch1Buffered:false,catch2Buffered:false};
  for(const which of ["naruto-yw-move","naruto-sw-move"]){a=player.retainArcadeNarutoGauges(a,mission,{qi:300});for(let t=1;t<=620;t++){const r=player.stepArcadeNarutoPlayer(a,mission,target,t===1?{attack:true,jump:true}:{},{...ctx,tick:t,animation:t%2===0});ok(r&&!r.boundary,"owned form");a=r.actor;if(a.active===which)break;}ok(a.active===which,"same form");}
  const warm=a;
  for(const miss of [false,true]){
   a=warm;let v=miss?lane.beginTarget({x:1000+facing*330,y,facing:-facing,hp:1000}):target;
   let started=false,ended=false,spent=false,firstAir=null,repeat=false,minY=y;const roots=new Set(),falls=new Set(),cues=[],hits=[],grants=new Set(),ys=[];
   for(let t=1;t<400;t++){
    const animation=t%2===0;let input=t===1?{jump:true}:{};
    if(!started&&a.active==="naruto-sw-jump"&&a.inAir&&(!miss||a.y<y-110)){
     firstAir=a;input={attack:true};started=true;
     const absent=player.stepArcadeNarutoPlayer(a,mission,v,input,{...ctx,tick:t,animation,resources:{...grant,p1:{...grant.p1,narutoFourAirJ:null}}});ok(absent.boundary==="naruto-four-tail-air-j-source","no base AirJ fallback");
    }else if(ended&&a.active==="naruto-sw-jump"&&a.inAir&&!repeat){repeat=true;input={attack:true};}
    const r=player.stepArcadeNarutoPlayer(a,mission,v,input,{...ctx,tick:t,animation});ok(r&&!r.boundary,"source AirJ "+r?.boundary);a=player.captureArcadeNarutoRender(r.actor,mission);
    if(a.active==="naruto-sw-air-j"){roots.add(a.frame);if(a.fourAirJState.cue)cues.push(a.frame);if(action.hasFourTailAirJToUGrant(a,mission))grants.add(a.frame);ok(!action.hasFourTailAirJToUGrant({...a},mission),"forged J→U grant");if(a.inAir&&v.pose==="idle")ok(ai.sampleArcadeBleachFirstNeutral({mission,map:grant.map,level:mission.aiLevel,cpu:v,target:a,moveFrame:0,otherTargets:[],defenseWasHeld:false,rng:()=>.95}),"signed airborne J target AI");}
    if(started&&a.active==="naruto-sw-jump"&&a.frame===69){ended=true;falls.add(a.formChild);spent||=a.fourAirSpent;}
    minY=Math.min(minY,a.y);
    if(hits.length)v=lane.advance(v,a,{action:"idle",left:false,right:false},{...ctx,tick:t,animation});
    if(v.y>y)ys.push(v.y);
    if(animation){const h=lane.sample(a,v,{animation,opposingPair:true});if(h){v=lane.beginHurt(h,v);ok(v,"ordinary Type3 hurt");a=player.retainArcadeNarutoGauges(a,mission,{qi:a.qi+h.power*.17});v=lane.retainGauges(v,{qi:v.qi+h.power*.08});hits.push([h.frame,h.hitVO.id,h.hpAfter,v.vecX*facing,v.vecY,v.actionState]);}}
    if(started&&a.active==="naruto-sw-move"&&a.frame===1&&v.active==="move")break;
   }
   ok(started&&ended&&spent&&(roots.has(90)||roots.has(91))&&roots.has(100)&&cues.join()==="92"&&(miss?grants.size===4&&[97,98,99,100].every(n=>grants.has(n)):grants.size===0)&&a.actorSymbol===1858&&a.frame===1&&!a.inAir&&!a.fourAirSpent&&a.move.evidence.jumpTimes===2,"original Air J clock "+JSON.stringify({miss,roots:[...roots],cues,grants:[...grants],falls:[...falls],repeat,minY,ended,spent,a:a.frame,t:a.move?.evidence}));
   ok(miss?hits.length===0&&v.hp===1000&&a.qi===0&&repeat&&falls.size===4:hits.length===1&&hits[0].join()==="94,tk,960,3,6,21"&&Math.abs(a.qi-6.8)<1e-7&&Math.abs(v.qi-3.2)<1e-7&&ys.length,"source contact "+JSON.stringify({hits,ys,miss,qi:a.qi,vhp:v.hp,falls:[...falls],repeat,minY,first:firstAir?.y}));
   reports.push({facing,miss,roots:[...roots],cues,grants:[...grants],falls:[...falls],hits,ys,minY,repeat});
  }
 }return reports;
}
